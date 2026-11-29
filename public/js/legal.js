// legal.js — shared JS for privacy.html, terms.html and legal.html
// No inline JS in HTML; all logic lives here.
(function () {
  'use strict';

  // ── i18n ──────────────────────────────────────────────────────────────────
  const DEFAULT_LANG = 'fr';
  const store = window.i18nStore || {};

  function t(key, replacements) {
    const lang = document.documentElement.lang || DEFAULT_LANG;
    const locale = store[lang] || store[DEFAULT_LANG] || {};
    const parts = key.split('.');
    let val = locale;
    for (const p of parts) {
      val = val && val[p];
      if (val === undefined) break;
    }
    let str = (val !== undefined && val !== null) ? String(val) : key;
    if (replacements) {
      for (const [k, v] of Object.entries(replacements)) {
        str = str.replace(new RegExp('{' + k + '}', 'g'), v);
      }
    }
    return str;
  }

  function applyI18n() {
    const lang = document.documentElement.lang || DEFAULT_LANG;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      const key = el.getAttribute('data-i18n');
      el.textContent = t(key);
    });
    // RTL
    if (lang === 'ar') {
      document.documentElement.setAttribute('dir', 'rtl');
    } else {
      document.documentElement.setAttribute('dir', 'ltr');
    }
  }

  // ── Storage helpers ───────────────────────────────────────────────────────
  function getSavedLang() {
    try {
      const saved = localStorage.getItem('sd_lang') || localStorage.getItem('lang');
      if (saved && (store[saved] || ['fr', 'en', 'ar'].indexOf(saved) !== -1)) {
        return saved;
      }
    } catch (e) {}
    return DEFAULT_LANG;
  }

  function saveLang(lang) {
    try {
      localStorage.setItem('sd_lang', lang);
    } catch (e) {}
  }

  // ── Language switcher ─────────────────────────────────────────────────────
  function setLang(lang) {
    const targetLang = (store[lang] || ['fr', 'en', 'ar'].indexOf(lang) !== -1) ? lang : DEFAULT_LANG;
    document.documentElement.lang = targetLang;
    saveLang(targetLang);
    const switcher = document.getElementById('langSwitcher');
    if (switcher && switcher.value !== targetLang) {
      switcher.value = targetLang;
    }
    applyI18n();
    // Re-run dynamic content after language change
    populateDynamic();
  }

  // ── Page detection helper ─────────────────────────────────────────────────
  function detectPageType() {
    const pageAttr = (document.body && document.body.getAttribute('data-page')) || '';
    if (pageAttr === 'privacy' || pageAttr === 'terms' || pageAttr === 'legal') {
      return pageAttr;
    }
    const path = (window.location && window.location.pathname) || '';
    if (path.indexOf('privacy') !== -1) return 'privacy';
    if (path.indexOf('terms') !== -1) return 'terms';
    if (path.indexOf('legal') !== -1) return 'legal';
    return 'legal';
  }

  // ── Shared: populate shop name from settings & legal config ───────────────
  function populateDynamic() {
    const cfg = window.LEGAL_CONFIG || {};
    const s = window.__shopSettings || {};
    const days = cfg.returnDays || 7;

    const contactStr = (cfg.contactEmail && cfg.contactEmail.trim()) ||
      s.orderEmail ||
      (cfg.phone && cfg.phone.trim()) ||
      s.phone ||
      t('legal.tContactFallback');

    // ── Terms: Prices body ──────────────────────────────────────────────────
    const pricesEl = document.getElementById('tPricesBody');
    if (pricesEl) {
      const taxIncluded = cfg.pricesIncludeTax !== false;
      pricesEl.textContent = t(taxIncluded ? 'legal.tPricesTaxIncluded' : 'legal.tPricesTaxExcluded');
    }

    // ── Terms: Delivery body ────────────────────────────────────────────────
    const deliveryEl = document.getElementById('tDeliveryBody');
    if (deliveryEl) {
      const delTime = (cfg.deliveryTime && cfg.deliveryTime.trim())
        ? cfg.deliveryTime.trim()
        : t('legal.tDeliveryDefaultTime');
      deliveryEl.textContent = t('legal.tSection5Body', { deliveryTime: delTime });
    }

    // ── Terms: Returns body ─────────────────────────────────────────────────
    const returnsEl = document.getElementById('tReturnsBody');
    if (returnsEl) {
      const exclusions = (cfg.returnExclusions && cfg.returnExclusions.trim())
        ? (' ' + t('legal.tReturnsExclusions', { exclusions: cfg.returnExclusions.trim() }))
        : '';
      returnsEl.textContent = t('legal.tSection6Body', {
        days: days,
        exclusions: exclusions,
        contact: contactStr
      });
    }

    // ── Terms: After-sales body ─────────────────────────────────────────────
    const afterSalesEl = document.getElementById('tAfterSalesBody');
    if (afterSalesEl) {
      afterSalesEl.textContent = t('legal.tSectionAfterSalesBody', { contact: contactStr });
    }

    // ── Privacy: Data controller body ────────────────────────────────────────
    const controllerEl = document.getElementById('pControllerBody');
    if (controllerEl) {
      const shopDisplay = (s.siteName && s.siteName !== '[Shop Name]') ? s.siteName : '';
      const legalDisplay = (cfg.legalName && cfg.legalName.trim()) ? (' (' + cfg.legalName.trim() + ')') : '';
      const emailVal = (cfg.contactEmail && cfg.contactEmail.trim()) || s.orderEmail || '';
      const emailDisplay = emailVal ? t('legal.pControllerEmail', { email: emailVal }) : '';
      controllerEl.textContent = t('legal.pSectionControllerBody', {
        shop: shopDisplay,
        legalName: legalDisplay,
        email: emailDisplay
      });
    }

    // ── Privacy: Data hosting body ───────────────────────────────────────────
    const hostingEl = document.getElementById('pHostingBody');
    if (hostingEl) {
      const isAbroad = cfg.dataHostedAbroad !== false;
      const hostName = (cfg.hostName && cfg.hostName.trim()) ? cfg.hostName.trim() : t('legal.pHostDefault');
      hostingEl.textContent = t(isAbroad ? 'legal.pSectionHostingAbroad' : 'legal.pSectionHostingLocal', {
        hostName: hostName
      });
    }

    // ── Privacy: Rights body ─────────────────────────────────────────────────
    const rightsEl = document.getElementById('pRightsBody');
    if (rightsEl) {
      rightsEl.textContent = t('legal.pSection5Body', { contact: contactStr });
    }

    // Shop name in nav + footer
    const rawShopName = s.siteName || '';
    const cleanShop = (rawShopName && typeof rawShopName === 'string' && rawShopName.trim() && rawShopName.trim() !== '[Shop Name]')
      ? rawShopName.trim()
      : '';
    document.querySelectorAll('#navShopName, #footerShopName').forEach(function (el) {
      el.textContent = cleanShop;
    });

    // shopNameLine under title
    const shopLine = document.getElementById('shopNameLine');
    if (shopLine) shopLine.textContent = cleanShop;

    // Contact email (privacy & terms)
    const emailEls = document.querySelectorAll('#contactEmail');
    emailEls.forEach(function (el) {
      if (cfg.contactEmail) {
        el.textContent = cfg.contactEmail;
      } else if (s.orderEmail) {
        el.textContent = s.orderEmail;
      } else {
        el.textContent = '';
      }
    });

    // Terms only: phone + address
    const phoneEl = document.getElementById('contactPhone');
    if (phoneEl) {
      phoneEl.textContent = (cfg.phone && cfg.phone.trim()) || s.phone || '';
    }
    const addrEl = document.getElementById('contactAddress');
    if (addrEl) {
      addrEl.textContent = (cfg.address && cfg.address.trim()) || s.address || '';
    }

    // CNDP (privacy & legal)
    const cndpSection = document.getElementById('cndpSection');
    const cndpRef = document.getElementById('cndpRef');
    if (cndpSection && cndpRef) {
      if (cfg.cndpReference && String(cfg.cndpReference).trim()) {
        cndpRef.textContent = String(cfg.cndpReference).trim();
        cndpSection.style.display = '';
      } else {
        cndpSection.style.display = 'none';
      }
    }

    // Terms legal info block
    const legalInfoSection = document.getElementById('legalInfoSection');
    if (legalInfoSection) {
      let anyVisible = false;
      function showTermsRow(rowId, valId, value) {
        const row = document.getElementById(rowId);
        const valEl = document.getElementById(valId);
        if (row && valEl) {
          if (value && String(value).trim()) {
            valEl.textContent = String(value).trim();
            row.style.display = '';
            anyVisible = true;
          } else {
            row.style.display = 'none';
          }
        }
      }
      showTermsRow('legalNameRow', 'legalNameVal', cfg.legalName);
      showTermsRow('iceRow', 'iceVal', cfg.ice);
      showTermsRow('rcRow', 'rcVal', cfg.rc);
      legalInfoSection.style.display = anyVisible ? '' : 'none';
    }

    // ── Legal Notice (legal.html) specific dynamic content ───────────────────
    const pubSection = document.getElementById('publisherSection');
    const hostSection = document.getElementById('hostSection');
    const legalEmptyNotice = document.getElementById('legalEmptyNotice');

    if (pubSection || hostSection || legalEmptyNotice) {
      const effAddr = (cfg.address && cfg.address.trim()) || s.address || '';
      const effPhone = (cfg.phone && cfg.phone.trim()) || s.phone || '';
      const effEmail = (cfg.contactEmail && cfg.contactEmail.trim()) || s.orderEmail || '';

      // Check if user provided any custom legal config
      const hasLegalConfig = Boolean(
        cfg.legalName || cfg.legalForm || cfg.capital || cfg.ice || cfg.rc ||
        cfg.publicationDirector || cfg.hostName || cfg.hostAddress || cfg.hostPhone ||
        cfg.cndpReference || (cfg.address && cfg.address.trim()) || (cfg.phone && cfg.phone.trim()) ||
        (cfg.contactEmail && cfg.contactEmail.trim())
      );

      let pubVisible = false;
      function setPubRow(rowId, valId, val) {
        const row = document.getElementById(rowId);
        const valEl = document.getElementById(valId);
        if (row && valEl) {
          if (val && String(val).trim()) {
            valEl.textContent = String(val).trim();
            row.style.display = '';
            pubVisible = true;
          } else {
            row.style.display = 'none';
          }
        }
      }

      if (hasLegalConfig) {
        setPubRow('pubShopRow', 'pubShopVal', cleanShop);
        setPubRow('pubNameRow', 'pubNameVal', cfg.legalName);
        setPubRow('pubFormRow', 'pubFormVal', cfg.legalForm);
        setPubRow('pubCapitalRow', 'pubCapitalVal', cfg.capital);
        setPubRow('pubAddressRow', 'pubAddressVal', effAddr);
        setPubRow('pubPhoneRow', 'pubPhoneVal', effPhone);
        setPubRow('pubEmailRow', 'pubEmailVal', effEmail);
        setPubRow('pubICERow', 'pubICEVal', cfg.ice);
        setPubRow('pubRCRow', 'pubRCVal', cfg.rc);
        setPubRow('pubDirectorRow', 'pubDirectorVal', cfg.publicationDirector);
      }

      if (pubSection) {
        pubSection.style.display = (hasLegalConfig && pubVisible) ? '' : 'none';
      }

      let hostVisible = false;
      function setHostRow(rowId, valId, val) {
        const row = document.getElementById(rowId);
        const valEl = document.getElementById(valId);
        if (row && valEl) {
          if (val && String(val).trim()) {
            valEl.textContent = String(val).trim();
            row.style.display = '';
            hostVisible = true;
          } else {
            row.style.display = 'none';
          }
        }
      }

      if (hasLegalConfig) {
        setHostRow('hostNameRow', 'hostNameVal', cfg.hostName);
        setHostRow('hostAddressRow', 'hostAddressVal', cfg.hostAddress);
        setHostRow('hostPhoneRow', 'hostPhoneVal', cfg.hostPhone);
      }

      if (hostSection) {
        hostSection.style.display = (hasLegalConfig && hostVisible) ? '' : 'none';
      }

      if (legalEmptyNotice) {
        const anyFilled = hasLegalConfig && (pubVisible || hostVisible || (cfg.cndpReference && String(cfg.cndpReference).trim()));
        legalEmptyNotice.style.display = anyFilled ? 'none' : '';
      }
    }

    // Page title (set document.title according to page type and current language)
    const pageType = detectPageType();
    const titleKey = pageType === 'privacy'
      ? 'legal.privacyTitle'
      : (pageType === 'terms' ? 'legal.termsTitle' : 'legal.legalTitle');
    const pageTitle = t(titleKey);
    document.title = cleanShop ? (pageTitle + ' — ' + cleanShop) : pageTitle;

    // Footer copyright (textContent only)
    const year = new Date().getFullYear();
    const rightsMap = {
      fr: 'Tous droits réservés',
      en: 'All rights reserved',
      ar: 'جميع الحقوق محفوظة'
    };
    const currentLang = document.documentElement.lang || DEFAULT_LANG;
    const rights = rightsMap[currentLang] || rightsMap.fr;
    const footerText = cleanShop ? `© ${year} ${cleanShop} — ${rights}` : `© ${year} — ${rights}`;
    document.querySelectorAll('[data-i18n="footer.copy"]').forEach(function (el) {
      el.textContent = footerText;
    });
  }

  // ── Init ──────────────────────────────────────────────────────────────────
  const initialLang = getSavedLang();
  document.documentElement.lang = initialLang;
  if (initialLang === 'ar') {
    document.documentElement.setAttribute('dir', 'rtl');
  } else {
    document.documentElement.setAttribute('dir', 'ltr');
  }

  const switcher = document.getElementById('langSwitcher');
  if (switcher) {
    switcher.value = initialLang;
    switcher.addEventListener('change', function () {
      setLang(this.value);
    });
  }

  applyI18n();
  populateDynamic();

  // Fetch public settings
  fetch('/api/settings/public')
    .then(function (r) { return r.json(); })
    .then(function (data) {
      window.__shopSettings = data;
      populateDynamic();
    })
    .catch(function () {
      window.__shopSettings = {};
      populateDynamic();
    });
})();
