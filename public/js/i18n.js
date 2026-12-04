function getFooterCopy(lang) {
  const year = new Date().getFullYear();
  const settings = (typeof window !== 'undefined' && (window.shopSettings || window.__shopSettings)) || {};
  let rawName = settings.siteName || '';
  if (typeof rawName === 'string') {
    rawName = rawName.trim();
    if (rawName === '[Shop Name]') rawName = '';
  } else {
    rawName = '';
  }

  const rightsMap = {
    fr: 'Tous droits réservés',
    en: 'All rights reserved',
    ar: 'جميع الحقوق محفوظة'
  };
  const rights = rightsMap[lang] || rightsMap.fr;

  return rawName ? `© ${year} ${rawName} — ${rights}` : `© ${year} — ${rights}`;
}

function updateFooterCopyElements() {
  if (typeof document === 'undefined') return;
  const lang = document.documentElement.lang || (typeof currentLang !== 'undefined' ? currentLang : '') || 'fr';
  const text = getFooterCopy(lang);
  document.querySelectorAll('[data-i18n="footer.copy"]').forEach(function (el) {
    el.textContent = text;
  });
}

function getAboutDesc(lang) {
  const settings = (typeof window !== 'undefined' && (window.shopSettings || window.__shopSettings)) || {};
  let rawName = settings.siteName || '';
  if (typeof rawName === 'string') {
    rawName = rawName.trim();
    if (rawName === '[Shop Name]') rawName = '';
  } else {
    rawName = '';
  }

  if (settings.description && typeof settings.description === 'string' && settings.description.trim()) {
    return settings.description.trim();
  }

  if (lang === 'en') {
    return rawName
      ? `${rawName} was born from a passion for authenticity and quality. Every item is carefully selected to meet your needs. Our mission is simple: to bring you the best, straight to your door.`
      : "Our shop was born from a passion for authenticity and quality. Every item is carefully selected to meet your needs. Our mission is simple: to bring you the best, straight to your door.";
  }
  if (lang === 'ar') {
    return rawName
      ? `وُلدت ${rawName} من شغف حقيقي بالأصالة والجودة. كل منتج مختار بعناية فائقة لتلبية احتياجاتك. مهمتنا بسيطة: تقديم الأفضل لك، مباشرة إلى باب بيتك.`
      : "متجرنا نابع من شغف حقيقي بالأصالة والجودة. كل منتج مختار بعناية فائقة لتلبية احتياجاتك. مهمتنا بسيطة: تقديم الأفضل لك، مباشرة إلى باب بيتك.";
  }
  // Default: French
  return rawName
    ? `${rawName} est née d'une véritable passion pour l'authenticité et la qualité. Chaque article est sélectionné avec le plus grand soin pour répondre à vos besoins. Notre mission est simple : vous offrir le meilleur, directement chez vous.`
    : "Notre boutique est née d'une véritable passion pour l'authenticité et la qualité. Chaque article est sélectionné avec le plus grand soin pour répondre à vos besoins. Notre mission est simple : vous offrir le meilleur, directement chez vous.";
}

function updateAboutDescElements() {
  if (typeof document === 'undefined') return;
  const lang = document.documentElement.lang || (typeof currentLang !== 'undefined' ? currentLang : '') || 'fr';
  const text = getAboutDesc(lang);
  document.querySelectorAll('[data-i18n="about.desc"]').forEach(function (el) {
    el.textContent = text;
  });
}

const i18n = {
  fr: {
    nav: { home: "Accueil", menu: "Boutique", about: "À Propos", contact: "Contact", admin: "Admin" },
    hero: {
      badge: "🌿 Sélection authentique",
      title1: "Qualité & authenticité,",
      title2: "livrées chez vous",
      subtitle: "Une sélection soignée de produits authentiques — choisis avec exigence pour votre quotidien.",
      btnPrimary: "Découvrir la boutique",
      btnSecondary: "Notre Histoire",
      s1: "Authentique",
      s2: "Qualité artisanale",
      s3: "Livraison partout au Maroc"
    },
    featured: { badge: "⭐ Coups de cœur", title: "Produits vedettes", subtitle: "Nos produits les plus appréciés, sélectionnés pour vous" },
    menu: { badge: "🛒 Notre boutique", title: "Tous nos produits", subtitle: "Découvrez notre sélection de produits de qualité", all: "🛍️ Tous les produits" },
    empty: { title: "Aucun produit trouvé", subtitle: "Essayez une autre catégorie" },
    about: {
      badge: "🏠 Notre Histoire",
      title: "Notre Histoire",
      get desc() { return getAboutDesc('fr'); },
      f1: "Authenticité", f1desc: "Des articles soigneusement vérifiés pour leur qualité et leur finition.",
      f2: "Qualité", f2desc: "Des produits authentiques, sélectionnés avec attention.",
      f3: "Artisanal", f3desc: "Fabriqué selon des méthodes authentiques transmises avec passion.",
      f4: "Livré avec soin", f4desc: "Emballé avec attention pour arriver en parfait état chez vous.",
      boxTitle: "Directement chez vous",
      boxDesc: "Chaque produit est sélectionné avec le plus grand soin"
    },
    values: {
      title: "Pourquoi nous choisir ?",
      v1Title: "Qualité garantie",
      v1Desc: "Des produits rigoureusement sélectionnés pour leur excellence et leur durabilité.",
      v2Title: "Savoir-faire",
      v2Desc: "Une attention particulière portée aux détails et aux finitions.",
      v3Title: "Commande simple",
      v3Desc: "Confirmation rapide et accompagnement personnalisé à chaque étape.",
      v4Title: "Livré avec soin",
      v4Desc: "Chaque commande est emballée avec attention pour arriver en parfait état."
    },
    promise: {
      quote: "\"L'exigence de la qualité, directement chez vous\"",
      stats: "Qualité garantie · Commande sécurisée · Livraison partout au Maroc",
      cta: "Commander maintenant →"
    },
    contact: {
      badge: "📞 Contactez-nous",
      title: "Contactez-nous",
      intro: "Vous avez une question sur un produit, une commande ou une livraison ? Nous sommes là pour vous aider.",
      c1Title: "Téléphone", c1Desc: "+212 6 00 00 00 00",
      c2Title: "Adresse", c2Desc: "Your Street, Your City,<br>Your Country",
      c3Title: "Instagram", c3Desc: "@yourshop",
      hoursTitle: "Horaires d'ouverture", hoursDesc: "Lundi – Samedi: 9h00 – 20h00 / Dimanche: 10h00 – 18h00",
      c4Title: "WhatsApp", c4Desc: "Écrire sur WhatsApp"
    },
    footer: {
      desc: "📸 @yourshop &nbsp;|&nbsp; 📞 +212 6 00 00 00 00<br>📍 Your Street, Your City",
      get copy() { return getFooterCopy('fr'); }
    },
    cart: {
      title: "🛒 Mon Panier",
      empty: "Votre panier est vide. Découvrez notre sélection de produits.",
      total: "Total :",
      shipping: "Livraison gratuite à Marrakech — livraison nationale disponible",
      btn: "Passer la commande",
      storeClosed: "Boutique fermée",
      minOrder: "Min. commande: {min} MAD"
    },
    product: {
      addToCart: "Ajouter au panier",
      unavailable: "Indisponible",
      trust1: "✨ Qualité garantie",
      trust2: "✅ Commande sécurisée",
      trust3: "📦 Livraison partout au Maroc"
    },
    checkout: {
      title: "📝 Finaliser ma commande",
      name: "Nom complet *",
      namePh: "Votre nom complet",
      phone: "Téléphone *",
      phonePh: "+212 600-000000",
      city: "Ville *",
      cityPh: "Marrakech",
      email: "Gmail / Email (Optionnel)",
      emailPh: "exemple@gmail.com",
      address: "Adresse complète *",
      addressPh: "Votre adresse complète",
      notes: "Notes de commande (optionnel)",
      notesPh: "Informations supplémentaires...",
      otp: "Code de vérification *",
      btn: "Confirmer ma commande",
      codNotice: "Paiement à la livraison — Marrakech uniquement",
      zoneNotice: "Prépayé — virement bancaire — Livraison nationale"
    },
    success: {
      title: "Merci pour votre commande !",
      p1: "Un membre de notre équipe vous contactera bientôt pour confirmer.",
      btn: "Continuer mes achats",
      total: "Montant total :"
    },
    js: {
      addedToCart: "ajouté au panier !",
      inCart: "✓ Au panier",
      addBtn: "+ Ajouter",
      phoneReq: "Le numéro de téléphone est requis.",
      sendingVcode: "Envoi en cours...",
      vcodeSent: "Code de vérification envoyé !",
      vcodeErr: "Échec de l'envoi du code.",
      verifyBtn: "Vérifier et confirmer",
      placingOrder: "Confirmation en cours...",
      orderErr: "Échec de la commande",
      stockErr: "Stock insuffisant pour \"{name}\" (disponible : {available})",
      orderTryAgain: "Échec de la commande. Veuillez réessayer.",
      orderTimeout: "Problème de connexion, votre commande n'a peut-être pas été envoyée. Veuillez réessayer ou nous contacter sur WhatsApp.",
      orderPrefix: "Commande n°",
      promoPh: "Code promo (optionnel)",
      promoApply: "Appliquer"
    },
    legal: {
      privacyTitle: "Politique de confidentialité",
      termsTitle: "Conditions générales de vente",
      legalTitle: "Mentions légales",
      privacyLink: "Confidentialité",
      termsLink: "CGV",
      legalLink: "Mentions légales",
      disclaimer: "Ces pages sont des modèles types fournis à titre indicatif et ne constituent pas un conseil juridique. Elles doivent être examinées et adaptées par un avocat qualifié.",
      emptyNotice: "Les mentions légales de cette boutique sont en cours de mise à jour. Pour toute information, veuillez nous contacter directement.",
      publisherTitle: "Éditeur du site",
      publisherShop: "Nom commercial :",
      publisherName: "Raison sociale :",
      publisherForm: "Forme juridique :",
      publisherCapital: "Capital social :",
      publisherAddress: "Adresse du siège :",
      publisherPhone: "Téléphone :",
      publisherEmail: "Email :",
      publisherICE: "ICE :",
      publisherRC: "Registre du Commerce :",
      publisherDirector: "Directeur de la publication :",
      hostTitle: "Hébergement du site",
      hostName: "Hébergeur :",
      hostAddress: "Adresse :",
      hostPhone: "Téléphone :",
      cndpSectionTitle: "Déclaration CNDP",
      cndpDeclarationNotice: "Conformément à la loi n° 09-08, les traitements de données à caractère personnel mis en œuvre sur ce site font l'objet d'une déclaration préalable auprès de la CNDP.",
      ipTitle: "Propriété intellectuelle",
      ipBody: "L'ensemble des éléments constituant ce site (textes, graphismes, logiciels, photographies, images, logos, marques) relève des législations marocaine et internationale sur le droit d'auteur et la propriété intellectuelle. Toute reproduction est interdite sans autorisation.",
      linksTitle: "Politiques et conditions",
      linksIntro: "Pour plus d'informations, vous pouvez consulter notre",
      checkoutNotice: "En passant votre commande, vous acceptez nos",
      checkoutAnd: "et notre",
      // Privacy page
      pSectionController: "Responsable du traitement",
      pSectionControllerBody: "Le responsable du traitement des données personnelles collectées sur ce site est la boutique {shop}{legalName}{email}.",
      pControllerEmail: ", joignable à l'adresse {email}",
      pSection1: "Données collectées",
      pSection1Body: "Nous collectons uniquement les informations nécessaires au traitement de votre commande : nom, prénom, numéro de téléphone, adresse de livraison, et éventuellement votre adresse e-mail.",
      pSection2: "Finalité",
      pSection2Body: "Vos données personnelles sont utilisées exclusivement pour : le traitement et la livraison de vos commandes, vous contacter en cas de besoin concernant votre commande.",
      pSection3: "Destinataires",
      pSection3Body: "Vos données ne sont jamais vendues ni partagées avec des tiers à des fins commerciales. Elles peuvent être transmises à nos prestataires logistiques uniquement dans le cadre de la livraison.",
      pSection4: "Conservation",
      pSection4Body: "Vos données sont conservées pendant la durée légale applicable, puis supprimées de manière sécurisée.",
      pSectionHosting: "Hébergement des données",
      pSectionHostingAbroad: "Les données personnelles collectées sont stockées sur les serveurs sécurisés de notre hébergeur ({hostName}) pouvant être situés en dehors du Maroc. Ce transfert s'effectue dans le respect des dispositions de la loi n° 09-08.",
      pSectionHostingLocal: "Les données personnelles collectées sont stockées sur des serveurs sécurisés situés au Maroc.",
      pHostDefault: "notre prestataire d'hébergement",
      pSection5: "Vos droits",
      pSection5Body: "Conformément à la loi marocaine n° 09-08 relative à la protection des personnes physiques à l'égard du traitement des données à caractère personnel, vous disposez d'un droit d'accès, de rectification, d'opposition et de suppression de vos données personnelles. Pour exercer ces droits, vous pouvez nous contacter directement ({contact}).",
      pSection6: "Cookies et stockage local",
      pSection6Body: "Ce site n'utilise aucun cookie publicitaire, aucun traceur et aucun outil d'analyse d'audience (analytics). Le stockage local du navigateur (localStorage) est strictement utilisé pour conserver votre panier d'achat, votre choix de langue et les informations de commande nécessaires au bon fonctionnement du site.",
      pCNDP: "Référence CNDP :",
      pContact: "Contact",
      // Terms page
      tSection1: "Objet",
      tSection1Body: "Les présentes conditions générales de vente régissent les relations contractuelles entre la boutique et tout client passant une commande en ligne.",
      tSection2: "Produits et prix",
      tPricesTaxIncluded: "Les prix de nos produits sont indiqués en dirhams marocains (MAD) toutes taxes comprises (TTC). Les frais de livraison applicables sont précisés lors de la commande avant validation.",
      tPricesTaxExcluded: "Les prix de nos produits sont indiqués en dirhams marocains (MAD) hors taxes. Les taxes applicables ainsi que les frais de livraison sont calculés et ajoutés lors de la validation du panier.",
      tSection3: "Commande",
      tSection3Body: "Toute commande passée sur le site implique l'acceptation des présentes CGV. La commande est confirmée après validation par notre équipe, généralement par téléphone ou WhatsApp.",
      tSection4: "Paiement",
      tSection4Body: "Le paiement s'effectue à la livraison (espèces) pour les commandes locales, ou par virement bancaire pour les livraisons nationales.",
      tSection5: "Livraison",
      tDeliveryDefaultTime: "le délai annoncé lors de la confirmation de la commande",
      tSection5Body: "Les commandes sont livrées dans un délai indicatif de {deliveryTime}. Les frais de livraison applicables sont indiqués lors de la commande avant validation. Notre équipe confirme chaque commande par téléphone ou via WhatsApp avant expédition.",
      tSection6: "Droit de rétractation et retours",
      tReturnsExclusions: "Sont exclus du droit de retour : {exclusions}.",
      tSection6Body: "Conformément à la loi marocaine n° 31-08 édictant des mesures de protection du consommateur, vous disposez d'un délai de {days} jours à compter de la réception de votre commande pour exercer votre droit de rétractation. Les retours s'effectuent en nous contactant ({contact}). Le produit doit être retourné intact dans son emballage d'origine. Le remboursement intervient après réception et vérification de l'état du produit.{exclusions}",
      tSectionAfterSales: "Service après-vente et réclamations",
      tSectionAfterSalesBody: "Pour toute question, réclamation ou demande d'assistance après votre commande, notre service client est joignable ({contact}). Nous nous engageons à traiter chaque demande dans les meilleurs délais.",
      tContactFallback: "via nos coordonnées indiquées ci-dessous",
      tSection7: "Droit applicable",
      tSection7Body: "Les présentes CGV sont soumises au droit marocain. Tout litige sera soumis aux juridictions compétentes.",
      tContact: "Contact",
      tLegalInfo: "Informations légales",
      tLegalName: "Raison sociale :",
      tICE: "ICE :",
      tRC: "RC :"
    }
  },
  en: {
    nav: { home: "Home", menu: "Shop", about: "About", contact: "Contact", admin: "Admin" },
    hero: {
      badge: "🌿 Authentic selection",
      title1: "Quality & authenticity,",
      title2: "delivered to you",
      subtitle: "A curated selection of authentic products — carefully chosen for your everyday life.",
      btnPrimary: "Discover the shop",
      btnSecondary: "Our Story",
      s1: "Authentic",
      s2: "Artisan quality",
      s3: "Delivery across Morocco"
    },
    featured: { badge: "⭐ Customer favorites", title: "Featured products", subtitle: "Our most appreciated products, selected for you" },
    menu: { badge: "🛒 Our shop", title: "All products", subtitle: "Discover our selection of quality products", all: "🛍️ All products" },
    empty: { title: "No products found", subtitle: "Try a different category" },
    about: {
      badge: "🏠 Our Story",
      title: "Our Story",
      get desc() { return getAboutDesc('en'); },
      f1: "Authenticity", f1desc: "Carefully checked items for lasting quality and craftsmanship.",
      f2: "Quality", f2desc: "Authentic products, selected with care.",
      f3: "Artisan", f3desc: "Made using authentic methods passed down with passion.",
      f4: "Delivered with care", f4desc: "Carefully packaged to arrive in perfect condition.",
      boxTitle: "Straight to your door",
      boxDesc: "Every product is carefully selected for you"
    },
    values: {
      title: "Why choose us?",
      v1Title: "Guaranteed quality",
      v1Desc: "Products carefully selected for their excellence and durability.",
      v2Title: "Craftsmanship",
      v2Desc: "Special attention paid to every detail and finish.",
      v3Title: "Easy ordering",
      v3Desc: "Fast confirmation and personalized support at every step.",
      v4Title: "Delivered with care",
      v4Desc: "Every order is carefully packaged to arrive in perfect condition."
    },
    promise: {
      quote: "\"Excellence in quality, straight to your door\"",
      stats: "Guaranteed quality · Secure ordering · Delivery across Morocco",
      cta: "Order now →"
    },
    contact: {
      badge: "📞 Contact us",
      title: "Contact us",
      intro: "Have a question about a product, an order or delivery? We are here to help.",
      c1Title: "Phone", c1Desc: "+212 6 00 00 00 00",
      c2Title: "Address", c2Desc: "Your Street, Your City,<br>Your Country",
      c3Title: "Instagram", c3Desc: "@yourshop",
      hoursTitle: "Open Hours", hoursDesc: "Monday – Saturday: 9:00 AM – 8:00 PM / Sunday: 10:00 AM – 6:00 PM",
      c4Title: "WhatsApp", c4Desc: "Message on WhatsApp"
    },
    footer: {
      desc: "📸 @yourshop &nbsp;|&nbsp; 📞 +212 6 00 00 00 00<br>📍 Your Street, Your City",
      get copy() { return getFooterCopy('en'); }
    },
    cart: {
      title: "🛒 My Cart",
      empty: "Your cart is empty. Discover our selection of products.",
      total: "Total:",
      shipping: "Free delivery in Marrakech — nationwide delivery available",
      btn: "Place order",
      storeClosed: "Store closed",
      minOrder: "Min. order: {min} MAD"
    },
    product: {
      addToCart: "Add to cart",
      unavailable: "Unavailable",
      trust1: "✨ Guaranteed quality",
      trust2: "✅ Secure order",
      trust3: "📦 Delivery across Morocco"
    },
    checkout: {
      title: "📝 Complete my order",
      name: "Full Name *",
      namePh: "Your full name",
      phone: "Phone *",
      phonePh: "+212 600-000000",
      city: "City *",
      cityPh: "Marrakech",
      email: "Gmail / Email (Optional)",
      emailPh: "example@gmail.com",
      address: "Full Address *",
      addressPh: "Your full address",
      notes: "Order notes (optional)",
      notesPh: "Additional information...",
      otp: "Verification code *",
      btn: "Confirm my order",
      codNotice: "Cash on delivery — Marrakech only",
      zoneNotice: "Prepaid — bank transfer — Nationwide delivery"
    },
    success: {
      title: "Thank you for your order!",
      p1: "A member of our team will contact you soon to confirm.",
      btn: "Continue shopping",
      total: "Order total:"
    },
    js: {
      addedToCart: "added to cart!",
      inCart: "✓ In Cart",
      addBtn: "+ Add",
      phoneReq: "Phone number is required.",
      sendingVcode: "Sending verification...",
      vcodeSent: "Verification code sent!",
      vcodeErr: "Failed to send verification code.",
      verifyBtn: "Verify & Place Order",
      placingOrder: "Placing order...",
      orderErr: "Failed to place order",
      stockErr: "Not enough stock for \"{name}\" (available: {available})",
      orderTryAgain: "Failed to place order. Try again.",
      orderTimeout: "Connection problem, your order may not have been sent. Please try again or contact us on WhatsApp.",
      orderPrefix: "Order #",
      promoPh: "Promo code (optional)",
      promoApply: "Apply"
    },
    legal: {
      privacyTitle: "Privacy Policy",
      termsTitle: "Terms of Sale",
      legalTitle: "Legal Notice",
      privacyLink: "Privacy",
      termsLink: "Terms",
      legalLink: "Legal Notice",
      disclaimer: "These pages are standard templates provided for information purposes only and do not constitute legal advice. They should be reviewed and tailored by a qualified lawyer.",
      emptyNotice: "The legal notice for this store is currently being updated. For any inquiries, please contact us directly.",
      publisherTitle: "Website Publisher",
      publisherShop: "Trade name:",
      publisherName: "Legal company name:",
      publisherForm: "Legal form:",
      publisherCapital: "Share capital:",
      publisherAddress: "Registered address:",
      publisherPhone: "Phone:",
      publisherEmail: "Email:",
      publisherICE: "ICE:",
      publisherRC: "Trade Register (RC):",
      publisherDirector: "Publication director:",
      hostTitle: "Web Hosting",
      hostName: "Hosting provider:",
      hostAddress: "Host address:",
      hostPhone: "Host phone:",
      cndpSectionTitle: "CNDP Declaration",
      cndpDeclarationNotice: "In accordance with Moroccan Law No. 09-08, personal data processing implemented on this site is subject to prior declaration to the CNDP.",
      ipTitle: "Intellectual Property",
      ipBody: "All elements of this site (texts, graphics, software, photographs, images, logos, brands) are protected by Moroccan and international copyright and intellectual property laws. Any reproduction without authorization is prohibited.",
      linksTitle: "Policies and Terms",
      linksIntro: "For more information, please review our",
      checkoutNotice: "By placing your order you accept our",
      checkoutAnd: "and our",
      // Privacy page
      pSectionController: "Data Controller",
      pSectionControllerBody: "The data controller responsible for the personal data collected on this site is {shop}{legalName}{email}.",
      pControllerEmail: ", reachable at {email}",
      pSection1: "Data collected",
      pSection1Body: "We only collect the information necessary to process your order: name, phone number, delivery address, and optionally your email address.",
      pSection2: "Purpose",
      pSection2Body: "Your personal data is used exclusively to process and deliver your orders, and to contact you if needed regarding your order.",
      pSection3: "Recipients",
      pSection3Body: "Your data is never sold or shared with third parties for commercial purposes. It may be passed to our logistics partners solely for delivery purposes.",
      pSection4: "Retention",
      pSection4Body: "Your data is kept for the applicable legal period, then securely deleted.",
      pSectionHosting: "Data Hosting",
      pSectionHostingAbroad: "Collected personal data is stored on secure servers of our hosting provider ({hostName}) which may be located outside Morocco. This transfer is conducted in compliance with Moroccan Law No. 09-08.",
      pSectionHostingLocal: "Collected personal data is stored on secure servers located in Morocco.",
      pHostDefault: "our hosting provider",
      pSection5: "Your Rights",
      pSection5Body: "In accordance with Moroccan Law No. 09-08 on the protection of personal data, you have the right to access, rectify, object to, and delete your personal data. To exercise these rights, you may contact us directly ({contact}).",
      pSection6: "Cookies and Local Storage",
      pSection6Body: "This website uses no advertising cookies, no tracking tools, and no third-party web analytics. The browser's local storage (localStorage) is strictly used to maintain your shopping cart, your language preference, and the order form details required for the site to function properly.",
      pCNDP: "CNDP Reference:",
      pContact: "Contact",
      // Terms page
      tSection1: "Purpose",
      tSection1Body: "These terms of sale govern the contractual relationship between the shop and any customer placing an online order.",
      tSection2: "Products and prices",
      tPricesTaxIncluded: "Product prices are displayed in Moroccan dirhams (MAD) inclusive of all applicable taxes. Any shipping fees are specified during checkout prior to validation.",
      tPricesTaxExcluded: "Product prices are displayed in Moroccan dirhams (MAD) exclusive of taxes. Applicable taxes and shipping fees are calculated and added at checkout.",
      tSection3: "Order",
      tSection3Body: "Placing an order on the site implies acceptance of these terms. The order is confirmed after validation by our team, usually by phone or WhatsApp.",
      tSection4: "Payment",
      tSection4Body: "Payment is made on delivery (cash) for local orders, or by bank transfer for nationwide deliveries.",
      tSection5: "Delivery",
      tDeliveryDefaultTime: "the timeframe announced upon order confirmation",
      tSection5Body: "Orders are delivered within an estimated timeframe of {deliveryTime}. Applicable delivery fees are shown during checkout prior to validation. Our team confirms each order by phone or WhatsApp before dispatch.",
      tSection6: "Right of withdrawal and returns",
      tReturnsExclusions: "The following are excluded from returns: {exclusions}.",
      tSection6Body: "In accordance with Moroccan Law No. 31-08 on consumer protection, you have a period of {days} days from the receipt of your order to exercise your right of withdrawal. Returns may be requested by contacting us ({contact}). The product must be returned intact in its original packaging. Refunds are processed after receipt and inspection of the product.{exclusions}",
      tSectionAfterSales: "After-sales service and complaints",
      tSectionAfterSalesBody: "For any questions, complaints, or post-order assistance, our customer service can be reached ({contact}). We are committed to responding to every inquiry as quickly as possible.",
      tContactFallback: "using our contact details provided below",
      tSection7: "Governing law",
      tSection7Body: "These terms are governed by Moroccan law. Any dispute will be submitted to the competent courts.",
      tContact: "Contact",
      tLegalInfo: "Legal information",
      tLegalName: "Company name:",
      tICE: "ICE:",
      tRC: "RC:"
    }
  },
  ar: {
    nav: { home: "الرئيسية", menu: "المتجر", about: "من نحن", contact: "اتصل بنا", admin: "لوحة التحكم" },
    hero: {
      badge: "🌿 منتجات مختارة بعناية",
      title1: "الجودة والأصالة،",
      title2: "توصيل إلى بابك",
      subtitle: "تشكيلة مختارة من المنتجات الأصيلة — منتقاة بعناية لتلبية احتياجاتك اليومية.",
      btnPrimary: "اكتشف المتجر",
      btnSecondary: "قصتنا",
      s1: "أصلي 100%",
      s2: "جودة وحرفية",
      s3: "توصيل في جميع أنحاء المغرب"
    },
    featured: { badge: "⭐ الأكثر مبيعاً", title: "منتجات مميزة", subtitle: "أكثر منتجاتنا تقديراً، مختارة لك" },
    menu: { badge: "🛒 متجرنا", title: "جميع المنتجات", subtitle: "اكتشف مجموعتنا المميزة من المنتجات عالية الجودة", all: "🛍️ جميع المنتجات" },
    empty: { title: "لا توجد منتجات", subtitle: "جرب فئة مختلفة" },
    about: {
      badge: "🏠 قصتنا",
      title: "قصتنا",
      get desc() { return getAboutDesc('ar'); },
      f1: "الأصالة", f1desc: "منتجات مختارة بعناية لضمان الجودة والإتقان في كل تفصيل.",
      f2: "جودة", f2desc: "منتجات أصلية، مختارة بعناية.",
      f3: "حرفي", f3desc: "مصنوع بأساليب أصيلة متوارثة بكل شغف.",
      f4: "توصيل بعناية", f4desc: "معبأ باهتمام ليصلك في أفضل حال.",
      boxTitle: "مباشرة إلى باب بيتك",
      boxDesc: "كل منتج مختار بعناية من أجلك"
    },
    values: {
      title: "لماذا تختارنا؟",
      v1Title: "جودة مضمونة",
      v1Desc: "منتجات مختارة بدقة لضمان التميز والمتانة.",
      v2Title: "حرفية وإتقان",
      v2Desc: "اهتمام خاص بكل التفاصيل وجودة الصنع.",
      v3Title: "طلب سهل وآمن",
      v3Desc: "تأكيد سريع ومرافقة شخصية في كل خطوة.",
      v4Title: "توصيل بعناية",
      v4Desc: "يتم تغليف كل طلب بعناية ليصل إليك في أفضل حال."
    },
    promise: {
      quote: "\"معايير الجودة والأصالة، مباشرة إلى باب بيتك\"",
      stats: "جودة مضمونة · طلب آمن · توصيل في جميع أنحاء المغرب",
      cta: "اطلب الآن ←"
    },
    contact: {
      badge: "📞 تواصل معنا",
      title: "تواصل معنا",
      intro: "هل لديك سؤال حول منتج أو طلب أو توصيل؟ نحن هنا للمساعدة.",
      c1Title: "الهاتف", c1Desc: "00 00 00 0 212+",
      c2Title: "العنوان", c2Desc: "Your Street, Your City,<br>Your Country",
      c3Title: "إنستغرام", c3Desc: "@yourshop",
      hoursTitle: "أوقات العمل", hoursDesc: "الافتتاح: الإثنين – السبت: 9:00 ص – 8:00 م / الأحد: 10:00 ص – 6:00 م",
      c4Title: "واتساب", c4Desc: "راسلنا على واتساب"
    },
    footer: {
      desc: "📸 @yourshop &nbsp;|&nbsp; 📞 00 00 00 0 212+<br>📍 Your Street, Your City",
      get copy() { return getFooterCopy('ar'); }
    },
    cart: {
      title: "🛒 سلة التسوق",
      empty: "سلة التسوق فارغة. اكتشف تشكيلتنا من المنتجات.",
      total: "المجموع :",
      shipping: "توصيل مجاني في مراكش — التوصيل الوطني متاح",
      btn: "تأكيد الطلب",
      storeClosed: "المحل مغلق",
      minOrder: "الحد الأدنى للطلب: {min} د.م."
    },
    product: {
      addToCart: "أضف إلى السلة",
      unavailable: "غير متوفر",
      trust1: "✨ جودة مضمونة",
      trust2: "✅ طلب آمن",
      trust3: "📦 توصيل في جميع أنحاء المغرب"
    },
    checkout: {
      title: "📝 إتمام طلبي",
      name: "الاسم الكامل *",
      namePh: "اسمك الكامل",
      phone: "الهاتف *",
      phonePh: "0600000000",
      city: "المدينة *",
      cityPh: "مراكش",
      email: "البريد الإلكتروني / Gmail (اختياري)",
      emailPh: "example@gmail.com",
      address: "العنوان الكامل *",
      addressPh: "عنوانك الكامل",
      notes: "ملاحظات الطلب (اختياري)",
      notesPh: "معلومات إضافية...",
      otp: "رمز التحقق *",
      btn: "تأكيد طلبي",
      codNotice: "الدفع عند الاستلام — مراكش فقط",
      zoneNotice: "الدفع المسبق — تحويل بنكي — التوصيل الوطني"
    },
    success: {
      title: "شكراً على طلبك!",
      p1: "سيتصل بك أحد أعضاء فريقنا قريباً لتأكيد طلبك.",
      btn: "مواصلة التسوق",
      total: "المبلغ الإجمالي:"
    },
    js: {
      addedToCart: "أضيف إلى السلة!",
      inCart: "✓ في السلة",
      addBtn: "+ أضف",
      phoneReq: "رقم الهاتف مطلوب.",
      sendingVcode: "جاري الإرسال...",
      vcodeSent: "تم إرسال رمز التحقق!",
      vcodeErr: "فشل إرسال الرمز.",
      verifyBtn: "تحقق وتأكيد الطلب",
      placingOrder: "جاري التأكيد...",
      orderErr: "فشل إتمام الطلب",
      stockErr: "المخزون غير كافٍ لـ \"{name}\" (المتوفر: {available})",
      orderTryAgain: "فشل إتمام الطلب. يرجى المحاولة مرة أخرى.",
      orderTimeout: "مشكلة في الاتصال، قد لا يكون طلبك قد أُرسل. يرجى المحاولة مرة أخرى أو التواصل معنا عبر واتساب.",
      orderPrefix: "طلب #",
      promoPh: "رمز الترقية (اختياري)",
      promoApply: "تطبيق"
    },
    legal: {
      privacyTitle: "سياسة الخصوصية",
      termsTitle: "شروط البيع",
      legalTitle: "إشعار قانوني",
      privacyLink: "الخصوصية",
      termsLink: "الشروط",
      legalLink: "إشعار قانوني",
      disclaimer: "هذه الصفحات عبارة عن نماذج إرشادية ولا تُعد استشارة قانونية. يجب مراجعتها وتعديلها من قِبل محامٍ مؤهل.",
      emptyNotice: "يجري حالياً تحديث البيانات القانونية لهذا المتجر. لأي استفسار، يرجى التواصل معنا مباشرة.",
      publisherTitle: "الجهة الناشرة للموقع",
      publisherShop: "الاسم التجاري:",
      publisherName: "الاسم القانوني للشركة:",
      publisherForm: "الشكل القانوني:",
      publisherCapital: "رأس المال:",
      publisherAddress: "عنوان المقر الاجتماعي:",
      publisherPhone: "الهاتف:",
      publisherEmail: "البريد الإلكتروني:",
      publisherICE: "التعريف الموحد للمقاولة (ICE):",
      publisherRC: "السجل التجاري (RC):",
      publisherDirector: "مدير النشر:",
      hostTitle: "استضافة الموقع",
      hostName: "جهة الاستضافة:",
      hostAddress: "عنوان جهة الاستضافة:",
      hostPhone: "هاتف جهة الاستضافة:",
      cndpSectionTitle: "تصريح اللجنة الوطنية (CNDP)",
      cndpDeclarationNotice: "وفقاً للقانون المغربي رقم 09-08، تخضع معالجة البيانات الشخصية المطبقة في هذا الموقع لتصريح مسبق لدى اللجنة الوطنية (CNDP).",
      ipTitle: "الملكية الفكرية",
      ipBody: "تخضع جميع عناصر هذا الموقع (النصوص، والرسومات، والبرمجيات، والصور، والشعارات، والعلامات التجارية) للتشريعات المغربية والدولية المتعلقة بحقوق النشر والملكية الفكرية. يُحظر أي نسخ أو استخدام دون إذن مسبق.",
      linksTitle: "السياسات والشروط",
      linksIntro: "لمزيد من المعلومات، يرجى الاطلاع على",
      checkoutNotice: "بتأكيد طلبك فإنك توافق على",
      checkoutAnd: "و",
      // Privacy page
      pSectionController: "المسؤول عن معالجة البيانات",
      pSectionControllerBody: "المسؤول عن معالجة البيانات الشخصية المجمعة في هذا الموقع هو متجر {shop}{legalName}{email}.",
      pControllerEmail: "، ويمكن التواصل معه عبر البريد الإلكتروني {email}",
      pSection1: "البيانات المجمّعة",
      pSection1Body: "نجمع فقط المعلومات الضرورية لمعالجة طلبك: الاسم، رقم الهاتف، عنوان التوصيل، وعنوان البريد الإلكتروني اختياريًا.",
      pSection2: "الغرض",
      pSection2Body: "تُستخدم بياناتك الشخصية حصرًا لمعالجة طلباتك وتوصيلها، والتواصل معك إذا لزم الأمر بشأن طلبك.",
      pSection3: "المستلمون",
      pSection3Body: "لا تُباع بياناتك ولا تُشارك مع أطراف ثالثة لأغراض تجارية. قد تُنقل إلى شركاء الخدمات اللوجستية فقط لأغراض التوصيل.",
      pSection4: "الاحتفاظ",
      pSection4Body: "تُحتفظ ببياناتك للمدة القانونية المعمول بها، ثم تُحذف بشكل آمن.",
      pSectionHosting: "استضافة البيانات",
      pSectionHostingAbroad: "تُحفظ البيانات الشخصية المجمعة على خوادم آمنة تابعة لجهة الاستضافة ({hostName}) والتي قد تكون موجودة خارج المغرب. ويتم هذا النقل وفقاً لأحكام القانون رقم 09-08.",
      pSectionHostingLocal: "تُحفظ البيانات الشخصية المجمعة على خوادم آمنة موجودة داخل المغرب.",
      pHostDefault: "جهة الاستضافة المعتمدة",
      pSection5: "حقوقك",
      pSection5Body: "وفقاً للقانون المغربي رقم 09-08 المتعلق بحماية الأشخاص الذاتيين تجاه معالجة المعطيات ذات الطابع الشخصي، يحق لك الوصول إلى بياناتك الشخصية وتصحيحها والاعتراض على معالجتها وحذفها. لممارسة هذه الحقوق، يمكنك التواصل معنا مباشرة ({contact}).",
      pSection6: "ملفات تعريف الارتباط والتخزين المحلي",
      pSection6Body: "لا يستخدم هذا الموقع أي ملفات تعريف ارتباط إعلانية، ولا أي أدوات تتبع أو تحليلات زوار. يُستخدم التخزين المحلي للمتصفح (localStorage) حصرياً لحفظ سلة التسوق الخاصة بك، واختيارك للغة، وتفاصيل نموذج الطلب الضرورية لتشغيل الموقع بشكل صحيح.",
      pCNDP: "مرجع CNDP:",
      pContact: "التواصل",
      // Terms page
      tSection1: "الموضوع",
      tSection1Body: "تحكم هذه الشروط العلاقة التعاقدية بين المتجر وأي عميل يضع طلبًا عبر الإنترنت.",
      tSection2: "المنتجات والأسعار",
      tPricesTaxIncluded: "تُعرض أسعار منتجاتنا بالدرهم المغربي (MAD) شاملة جميع الضرائب. وتُحدد رسوم التوصيل المطبقة أثناء إتمام الطلب قبل التحقق.",
      tPricesTaxExcluded: "تُعرض أسعار منتجاتنا بالدرهم المغربي (MAD) دون احتساب الضرائب. تُحسب وتُضاف الضرائب ورسوم التوصيل عند تأكيد سلة التسوق.",
      tSection3: "الطلب",
      tSection3Body: "يستلزم تقديم أي طلب على الموقع قبول هذه الشروط. يتم تأكيد الطلب بعد مراجعته من قِبل فريقنا، عادةً عبر الهاتف أو واتساب.",
      tSection4: "الدفع",
      tSection4Body: "يتم الدفع عند الاستلام (نقدًا) للطلبات المحلية، أو عبر التحويل البنكي للتوصيل الوطني.",
      tSection5: "التوصيل",
      tDeliveryDefaultTime: "المدة المحددة عند تأكيد الطلب",
      tSection5Body: "يتم توصيل الطلبات خلال مدة تقديرية تبلغ {deliveryTime}. تُعرض رسوم التوصيل المطبقة أثناء إتمام الطلب قبل التحقق. يؤكد فريقنا كل طلب عبر الهاتف أو واتساب قبل الشحن.",
      tSection6: "حق التراجع والإرجاع",
      tReturnsExclusions: "يُستثنى من حق الإرجاع: {exclusions}.",
      tSection6Body: "وفقاً للقانون المغربي رقم 31-08 القاضي بتحديد تدابير لحماية المستهلك، يحق لك ممارسة حق التراجع خلال {days} أيام من تاريخ استلام طلبك. لطلب الإرجاع، يرجى التواصل معنا ({contact}). يجب إعادة المنتج سليماً وفي تغليفه الأصلي. يتم الاسترداد بعد استلام المنتج وفحصه.{exclusions}",
      tSectionAfterSales: "خدمة ما بعد البيع والشكاوى",
      tSectionAfterSalesBody: "لأي استفسار أو شكوى أو طلب مساعدة بعد الطلب، يمكنكم التواصل مع خدمة العملاء ({contact}). ونلتزم بمعالجة كل طلب في أقرب وقت ممكن.",
      tContactFallback: "من خلال بيانات التواصل الموضحة أدناه",
      tSection7: "القانون المطبق",
      tSection7Body: "تخضع هذه الشروط للقانون المغربي. يُحال أي نزاع إلى المحاكم المختصة.",
      tContact: "التواصل",
      tLegalInfo: "المعلومات القانونية",
      tLegalName: "الاسم التجاري:",
      tICE: "ICE:",
      tRC: "السجل التجاري:"
    }
  }
};
window.i18nStore = i18n;

// Ensure footer copy updates reactively when shop settings are loaded or assigned
if (typeof window !== 'undefined') {
  let _shopSettings = window.shopSettings || {};
  let _legalShopSettings = window.__shopSettings || {};

  try {
    Object.defineProperty(window, 'shopSettings', {
      configurable: true,
      enumerable: true,
      get: function () {
        return _shopSettings;
      },
      set: function (val) {
        _shopSettings = val || {};
        updateFooterCopyElements();
        updateAboutDescElements();
      }
    });
  } catch (e) {}

  try {
    Object.defineProperty(window, '__shopSettings', {
      configurable: true,
      enumerable: true,
      get: function () {
        return _legalShopSettings;
      },
      set: function (val) {
        _legalShopSettings = val || {};
        updateFooterCopyElements();
        updateAboutDescElements();
      }
    });
  } catch (e) {}

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () {
        updateFooterCopyElements();
        updateAboutDescElements();
      });
    } else {
      updateFooterCopyElements();
      updateAboutDescElements();
    }
  }
}
