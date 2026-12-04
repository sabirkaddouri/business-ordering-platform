const express = require('express');
const rateLimit = require('express-rate-limit');
const { authenticateToken } = require('../middleware/auth');
const { validate, z, idParamSchema } = require('../middleware/validate');
const { sendOrderAlert } = require('../services/mailer');
const { pick } = require('../utils/columns');


// Strict per-IP limiters to prevent spam and SMS abuse
const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // max 5 OTP requests per IP per 15 min
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many verification code requests from this IP. Please try again after 15 minutes.' }
});

const orderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // max 10 orders per IP per 15 min
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many orders placed from this IP. Please try again after 15 minutes.' }
});
const sendOtpSchema = z.object({
  phone: z.string().trim().regex(/^[\+]?[0-9\s\-\./()]{8,25}$/, 'Invalid phone number format')
}).strict();

const createOrderSchema = z.object({
  customer_name: z.string().trim().min(1, 'Name is required').max(100),
  customer_phone: z.string().trim().regex(/^[\+]?[0-9\s\-\./()]{8,25}$/, 'Invalid phone number format'),
  customer_email: z.string().trim().max(100).optional().nullable().refine(val => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), { message: 'Invalid email address format' }),
  customer_city: z.string().trim().max(100).optional().default(''),
  customer_address: z.string().trim().min(1, 'Address is required').max(300),
  notes: z.string().trim().max(500).optional().default(''),
  promoCode: z.string().trim().max(50).nullable().optional(),
  otp: z.string().trim().max(10).optional(),
  items: z.array(
    z.object({
      product_id: z.coerce.number().int().positive(),
      quantity: z.coerce.number().int().positive().max(1000)
    }).strict()
  ).min(1, 'At least one item is required').max(50)
}).strict();

const updateStatusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'])
}).strict();

const updateAdminNoteSchema = z.object({
  admin_note: z.string().max(1000).optional()
}).strict();

const whatsappLogSchema = z.object({
  templateType: z.string().max(50),
  messagePreview: z.string().max(200).optional()
}).strict();
const listOrdersQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  from: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid from date format (YYYY-MM-DD)').optional(),
  to: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid to date format (YYYY-MM-DD)').optional(),
  status: z.enum(['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled', '']).optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(50)
}).strict();
function createOrderRoutes(db) {
  const router = express.Router();
  const otpStore = new Map();

  // POST /api/orders/send-otp (mock SMS agent)
  router.post('/send-otp', otpLimiter, validate({ body: sendOtpSchema }), async (req, res) => {
    const { phone } = req.body;
    if (!phone) return res.status(400).json({ error: 'Phone is required.' });
    
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    otpStore.set(phone, {
      code,
      expires: Date.now() + 5 * 60 * 1000 // 5 minutes
    });

    console.log(`[OTP] Verification code sent to phone ending ...${phone.slice(-4)}`);
    res.json({ message: 'OTP sent successfully.' });
  });

  // GET /api/orders/stats/summary — dashboard stats (admin only)
  router.get('/stats/summary', authenticateToken, async (req, res) => {
    try {
      const totalOrders = await db.get('SELECT COUNT(*) as count FROM orders');
      const pendingOrders = await db.get("SELECT COUNT(*) as count FROM orders WHERE status = 'pending'");
      const totalRevenue = await db.get('SELECT COALESCE(SUM(total), 0) as sum FROM orders');
      const totalProducts = await db.get('SELECT COUNT(*) as count FROM products');
      
      // Changed date('now') to CURRENT_DATE for Postgres compatibility
      const todayOrders = await db.get(
        "SELECT COUNT(*) as count FROM orders WHERE DATE(created_at) = CURRENT_DATE"
      );

      res.json({
        totalOrders: parseInt(totalOrders.count),
        pendingOrders: parseInt(pendingOrders.count),
        totalRevenue: Math.round(totalRevenue.sum * 100) / 100,
        totalProducts: parseInt(totalProducts.count),
        todayOrders: parseInt(todayOrders.count)
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error.' });
    }
  });

  function maskIp(ip) {
    if (!ip) return 'unknown';
    const clean = String(ip).replace(/^::ffff:/, '');
    if (clean.includes('.')) {
      const parts = clean.split('.');
      if (parts.length === 4) return `${parts[0]}.${parts[1]}.${parts[2]}.*`;
    }
    if (clean.includes(':')) {
      const parts = clean.split(':').filter(Boolean);
      return parts.slice(0, 3).join(':') + ':*';
    }
    return 'unknown';
  }

  // POST /api/orders — place order (public)
  router.post('/', orderLimiter, validate({ body: createOrderSchema }), async (req, res) => {
    const startMs = Date.now();
    const itemCount = Array.isArray(req.body && req.body.items) ? req.body.items.length : 0;
    console.log(`[order] start ip=${maskIp(req.ip)} items=${itemCount}`);

    const failOrder = (status, payload, reason) => {
      console.error(`[order] failed ${reason || (payload && payload.error) || status} ms=${Date.now() - startMs}`);
      if (res.headersSent) return;
      return res.status(status).json(payload);
    };

    try {
      const { customer_name, customer_phone, customer_email, customer_address, customer_city, notes, items, otp, promoCode } = req.body;

      const nameClean = customer_name ? customer_name.trim() : '';
      const phoneClean = customer_phone ? customer_phone.trim() : '';
      const emailClean = customer_email ? customer_email.trim().toLowerCase() : '';
      const addressClean = customer_address ? customer_address.trim() : '';
      const cityClean = customer_city ? customer_city.trim() : '';
      const notesClean = notes ? notes.trim() : '';

      if (!nameClean || !phoneClean || !addressClean) {
        return failOrder(400, { error: 'Name, phone, and address are required.' });
      }

      if (emailClean && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailClean)) {
        return failOrder(400, { error: 'Invalid email address format.' });
      }

      // Validate OTP if required by environment or if OTP code is supplied
      if (process.env.ENFORCE_OTP === 'true' || otp !== undefined) {
        const stored = otpStore.get(phoneClean);
        if (!stored || stored.code !== otp || Date.now() > stored.expires) {
          return failOrder(400, { error: 'Invalid or expired verification code.' });
        }
      }

      if (!items || !Array.isArray(items) || items.length === 0) {
        return failOrder(400, { error: 'At least one item is required.' });
      }

      // Validate all items and calculate subtotal
      let subtotal = 0;
      const validatedItems = [];

      for (const item of items) {
        const product = await db.get('SELECT * FROM products WHERE id = ? AND available = 1', [parseInt(item.product_id)]);
        if (!product) {
          return failOrder(400, { error: `Product not found or unavailable: ID ${item.product_id}` });
        }
        const qty = parseInt(item.quantity) || 1;
        subtotal += product.price * qty;
        validatedItems.push({
          product_id: product.id,
          product_name: product.name,
          quantity: qty,
          price: product.price,
          trackStock: Number(pick(product, 'trackStock', 0)) || 0
        });
      }

      // Apply Settings to Total
      const settingsRow = (await db.get('SELECT * FROM settings ORDER BY id DESC LIMIT 1')) || {};

      // 1. Store Open check
      const storeOpenVal = pick(settingsRow, 'storeOpen');
      if (storeOpenVal !== undefined && Number(storeOpenVal) === 0) {
        const closedMsg = (pick(settingsRow, 'storeClosedMessage') || '').trim();
        return failOrder(400, { error: closedMsg || 'The store is currently closed.' });
      }

      // 2. Minimum Order check
      const minOrder = Number(pick(settingsRow, 'minOrderAmount', 0)) || 0;
      if (minOrder > 0 && subtotal < minOrder) {
        return failOrder(400, { error: `Minimum order amount is ${minOrder} MAD.` });
      }

      // 3. Delivery Fee & Free Delivery Threshold
      let finalDeliveryFee = Number(pick(settingsRow, 'deliveryFee', 0)) || 0;
      const freeThreshold = pick(settingsRow, 'freeDeliveryThreshold');
      if (freeThreshold !== null && freeThreshold !== undefined && freeThreshold !== '') {
        const thresholdNum = Number(freeThreshold);
        if (thresholdNum > 0 && subtotal >= thresholdNum) {
          finalDeliveryFee = 0;
        }
      }

      let finalTotal = subtotal + finalDeliveryFee;

      // 4. Tax
      let taxAmount = 0;
      const taxEnabledVal = Number(pick(settingsRow, 'taxEnabled', 0));
      const taxRateVal = Number(pick(settingsRow, 'taxRate', 0)) || 0;
      if (taxEnabledVal === 1 && taxRateVal > 0) {
        taxAmount = finalTotal * (taxRateVal / 100);
        finalTotal += taxAmount;
      }

      // 5. Promo Code
      let appliedPromo = null;
      let discountAmount = 0;
      if (promoCode) {
        const promo = await db.get(
          'SELECT * FROM promotions WHERE LOWER(code) = LOWER(?)',
          [promoCode.trim()]
        );
        if (promo) {
          const promoActive = Number(pick(promo, 'active', 0)) === 1 || pick(promo, 'active') === true;
          const expiryDateVal = pick(promo, 'expiryDate');
          const notExpired = !expiryDateVal || new Date(expiryDateVal) >= new Date();
          const minPromoOrder = Number(pick(promo, 'minimumOrder', 0)) || 0;
          const meetsMin = minPromoOrder === 0 || subtotal >= minPromoOrder;

          if (promoActive && notExpired && meetsMin) {
            const promoType = pick(promo, 'type');
            const promoVal = Number(pick(promo, 'value', 0)) || 0;
            if (promoType === 'percentage') {
              discountAmount = finalTotal * (promoVal / 100);
            } else {
              discountAmount = Math.min(promoVal, finalTotal);
            }
            finalTotal = Math.max(0, finalTotal - discountAmount);
            appliedPromo = promo;
          }
        }
      }

      const total = Math.round(finalTotal * 100) / 100;

      // Execute order insertion, stock updates, promo count, and notification in an atomic transaction
      const createdOrder = await db.transaction(async (tx) => {
        // Insert order using cleaned inputs
        const orderResult = await tx.run(
          'INSERT INTO orders (customer_name, customer_phone, customer_email, customer_address, customer_city, notes, total) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [nameClean, phoneClean, emailClean, addressClean, cityClean, notesClean, total]
        );

        const orderId = orderResult.lastInsertRowid;

        // Insert order items & atomically update tracked stock
        for (const item of validatedItems) {
          await tx.run(
            'INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (?, ?, ?, ?, ?)',
            [orderId, item.product_id, item.product_name, item.quantity, item.price]
          );

          // Decrement stock if trackStock is enabled
          if (item.trackStock === 1) {
            const updateResult = await tx.run(
              'UPDATE products SET stock = stock - ? WHERE id = ? AND trackStock = 1 AND stock >= ?',
              [item.quantity, item.product_id, item.quantity]
            );

            if (updateResult.changes === 0) {
              const currentProd = await tx.get('SELECT stock, name FROM products WHERE id = ?', [item.product_id]);
              const available = (currentProd && currentProd.stock != null) ? Math.max(0, currentProd.stock) : 0;
              const prodName = (currentProd && currentProd.name) || item.product_name;
              const stockErr = new Error(`Not enough stock for "${prodName}"`);
              stockErr.status = 409;
              stockErr.stockPayload = {
                error: `Not enough stock for "${prodName}"`,
                productId: item.product_id,
                available
              };
              throw stockErr;
            }
          }
        }

        // Increment promo usage count if a promo was applied
        if (appliedPromo) {
          await tx.run('UPDATE promotions SET usageCount = usageCount + 1 WHERE id = ?', [appliedPromo.id]);
        }

        // Create notification for new order
        const notifMsg = `Nouvelle commande #${orderId} de ${nameClean} — ${total} MAD`;
        await tx.run(
          'INSERT INTO notifications (type, message, orderId) VALUES (?, ?, ?)',
          ['new_order', notifMsg, orderId]
        );

        const order = await tx.get('SELECT *, whatsapplog AS "whatsappLog" FROM orders WHERE id = ?', [orderId]);
        const orderItems = await tx.all('SELECT oi.*, p.image FROM order_items oi LEFT JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?', [orderId]);

        return { ...order, items: orderItems };
      });

      otpStore.delete(phoneClean);
      console.log(`[order] created id=${createdOrder.id} total=${createdOrder.total} ms=${Date.now() - startMs}`);
      if (!res.headersSent) {
        res.status(201).json(createdOrder);
      }

      // Fire-and-forget email alert to shop owner (never block or roll back order)
      try {
        sendOrderAlert({
          ...createdOrder,
          subtotal: Math.round(subtotal * 100) / 100,
          delivery_fee: Math.round(finalDeliveryFee * 100) / 100,
          discount: Math.round(discountAmount * 100) / 100,
          tax: Math.round(taxAmount * 100) / 100,
          total
        }).catch(err => {
          console.error('Order email alert failed:', err && err.message ? err.message : 'Unknown error');
        });
      } catch (err) {
        console.error('Order email alert failed:', err && err.message ? err.message : 'Unknown error');
      }
    } catch (err) {
      const ms = Date.now() - startMs;
      const errMsg = err && err.message ? err.message : 'Unknown error';
      console.error(`[order] failed ${errMsg} ms=${ms}`);
      if (res.headersSent) return;
      if (err.status === 409 && err.stockPayload) {
        return failOrder(409, err.stockPayload);
      }
      console.error(err);
      res.status(500).json({ error: 'Server error.' });
    }
  });

  // GET /api/orders — list all orders (admin only)
  router.get('/', authenticateToken, validate({ query: listOrdersQuerySchema }), async (req, res) => {
    try {
      const { q, from, to, status, page, limit } = req.query;
      const conditions = [];
      const params = [];

      if (status && status.length > 0) {
        conditions.push('status = ?');
        params.push(status);
      }

      if (q && q.trim().length > 0) {
        const cleanQ = q.trim();
        const escapedQ = cleanQ.replace(/[%_\\]/g, '\\$&');
        conditions.push(`(customer_name ILIKE ? ESCAPE '\\' OR customer_phone ILIKE ? ESCAPE '\\' OR CAST(id AS TEXT) ILIKE ? ESCAPE '\\')`);
        const searchPattern = `%${escapedQ}%`;
        params.push(searchPattern, searchPattern, searchPattern);
      }

      if (from) {
        conditions.push('created_at >= ?');
        params.push(`${from} 00:00:00`);
      }

      if (to) {
        conditions.push('created_at <= ?');
        params.push(`${to} 23:59:59.999`);
      }

      const whereClause = conditions.length > 0 ? ` WHERE ${conditions.join(' AND ')}` : '';

      // Count totals with the same filters
      const countSql = `SELECT COUNT(*) as total FROM orders${whereClause}`;
      const countResult = await db.get(countSql, params);
      const total = parseInt(countResult.total, 10);

      // Fetch paginated orders
      const offset = (page - 1) * limit;
      const sql = `SELECT *, whatsapplog AS "whatsappLog" FROM orders${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`;
      const queryParams = [...params, limit, offset];
      const orders = await db.all(sql, queryParams);

      // Attach items to each order
      const ordersWithItems = [];
      for (const order of orders) {
        const items = await db.all('SELECT oi.*, p.image FROM order_items oi LEFT JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?', [order.id]);
        ordersWithItems.push({
          ...order,
          items
        });
      }

      res.json({
        orders: ordersWithItems,
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error.' });
    }
  });

  // GET /api/orders/:id — single order (admin only)
  router.get('/:id', authenticateToken, validate({ params: idParamSchema }), async (req, res) => {
    try {
      const order = await db.get('SELECT *, whatsapplog AS "whatsappLog" FROM orders WHERE id = ?', [parseInt(req.params.id)]);
      if (!order) return res.status(404).json({ error: 'Order not found.' });

      const items = await db.all('SELECT oi.*, p.image FROM order_items oi LEFT JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?', [order.id]);
      res.json({ ...order, items });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error.' });
    }
  });

  // PUT /api/orders/:id/status — update order status (admin only)
  router.put('/:id/status', authenticateToken, validate({ params: idParamSchema, body: updateStatusSchema }), async (req, res) => {
    try {
      const { status } = req.body;
      const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'];

      if (!status || !validStatuses.includes(status)) {
        return res.status(400).json({ error: `Status must be one of: ${validStatuses.join(', ')}` });
      }

      const existing = await db.get('SELECT *, whatsapplog AS "whatsappLog" FROM orders WHERE id = ?', [parseInt(req.params.id)]);
      if (!existing) return res.status(404).json({ error: 'Order not found.' });

      await db.run('UPDATE orders SET status = ? WHERE id = ?', [status, parseInt(req.params.id)]);
      const updated = await db.get('SELECT *, whatsapplog AS "whatsappLog" FROM orders WHERE id = ?', [parseInt(req.params.id)]);
      const items = await db.all('SELECT oi.*, p.image FROM order_items oi LEFT JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?', [updated.id]);

      res.json({ ...updated, items });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error.' });
    }
  });

  // PUT /api/orders/:id/admin-note — update admin note (admin only)
  router.put('/:id/admin-note', authenticateToken, validate({ params: idParamSchema, body: updateAdminNoteSchema }), async (req, res) => {
    try {
      const { admin_note } = req.body;
      const existing = await db.get('SELECT *, whatsapplog AS "whatsappLog" FROM orders WHERE id = ?', [parseInt(req.params.id)]);
      if (!existing) return res.status(404).json({ error: 'Order not found.' });

      await db.run('UPDATE orders SET admin_note = ? WHERE id = ?', [admin_note || '', parseInt(req.params.id)]);
      const updated = await db.get('SELECT *, whatsapplog AS "whatsappLog" FROM orders WHERE id = ?', [parseInt(req.params.id)]);
      const items = await db.all('SELECT oi.*, p.image FROM order_items oi LEFT JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?', [updated.id]);

      res.json({ ...updated, items });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error.' });
    }
  });

  // DELETE /api/orders/:id — delete order (admin only)
  router.delete('/:id', authenticateToken, validate({ params: idParamSchema }), async (req, res) => {
    try {
      const existing = await db.get('SELECT *, whatsapplog AS "whatsappLog" FROM orders WHERE id = ?', [parseInt(req.params.id)]);
      if (!existing) return res.status(404).json({ error: 'Order not found.' });

      await db.run('DELETE FROM order_items WHERE order_id = ?', [parseInt(req.params.id)]);
      await db.run('DELETE FROM orders WHERE id = ?', [parseInt(req.params.id)]);
      res.json({ message: 'Order deleted.' });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error.' });
    }
  });


  // POST /api/orders/:id/whatsapp-log - Add to whatsapp log
  router.post('/:id/whatsapp-log', authenticateToken, validate({ params: idParamSchema, body: whatsappLogSchema }), async (req, res) => {
    try {
      const { templateType, messagePreview } = req.body;
      const existing = await db.get('SELECT *, whatsapplog AS "whatsappLog" FROM orders WHERE id = ?', [parseInt(req.params.id)]);
      if (!existing) return res.status(404).json({ error: 'Order not found.' });

      let log = [];
      try {
        log = JSON.parse(existing.whatsappLog || '[]');
      } catch (e) {
        log = [];
      }

      log.push({
        timestamp: new Date().toISOString(),
        templateType,
        messagePreview: messagePreview ? messagePreview.substring(0, 100) : ''
      });

      await db.run('UPDATE orders SET whatsappLog = ? WHERE id = ?', [JSON.stringify(log), parseInt(req.params.id)]);
      res.json({ message: 'Log added' });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error.' });
    }
  });

  return router;

}

module.exports = createOrderRoutes;
