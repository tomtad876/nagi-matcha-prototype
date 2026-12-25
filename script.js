/* ==========================================================================
   Nagi — prototype interactions
   ========================================================================== */
(() => {
  'use strict';

  const doc = document.documentElement;
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ------------------------------------------------------------------------
     Sticky header state
     ------------------------------------------------------------------------ */
  const header = $('.site-header');
  const updateHeader = () => {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  /* ------------------------------------------------------------------------
     Scroll reveals
     ------------------------------------------------------------------------ */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     Mobile menu (focus trap, escape, scroll lock)
     ------------------------------------------------------------------------ */
  const menu = $('#mobileMenu');
  const menuToggle = $('.menu-toggle');
  const menuClose = $('.menu-close');
  const focusableSelector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  let lastFocused = null;

  const getMenuFocusables = () => $$(focusableSelector, menu).filter((el) => {
    const rects = el.getClientRects();
    return rects.length > 0 && window.getComputedStyle(el).visibility !== 'hidden';
  });

  const onMenuKeydown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu();
      return;
    }
    if (event.key !== 'Tab') return;
    const items = getMenuFocusables();
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey) {
      if (document.activeElement === first || !menu.contains(document.activeElement)) {
        event.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last || !menu.contains(document.activeElement)) {
      event.preventDefault();
      first.focus();
    }
  };

  function openMenu() {
    if (!menu || !menuToggle) return;
    lastFocused = document.activeElement;
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    menuToggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-open');
    document.addEventListener('keydown', onMenuKeydown);
    window.setTimeout(() => { if (menuClose) menuClose.focus(); }, 60);
  }

  function closeMenu({ restoreFocus = true } = {}) {
    if (!menu || !menuToggle) return;
    const wasOpen = menu.classList.contains('is-open');
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
    document.removeEventListener('keydown', onMenuKeydown);
    if (!restoreFocus && menu.contains(document.activeElement)) {
      document.activeElement.blur();
    }
    if (restoreFocus && wasOpen && lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  if (menu && menuToggle && menuClose) {
    menuToggle.addEventListener('click', openMenu);
    menuClose.addEventListener('click', () => closeMenu());
    $$('a', menu).forEach((link) => {
      link.addEventListener('click', () => closeMenu({ restoreFocus: false }));
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 960 && menu.classList.contains('is-open')) {
        closeMenu({ restoreFocus: false });
      }
    });
  }

  /* ------------------------------------------------------------------------
     Nagi One finish picker (Oat / Forest)
     ------------------------------------------------------------------------ */
  const finishBtns = $$('.finish-btn');
  finishBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const finish = btn.dataset.finish === 'forest' ? 'forest' : 'oat';
      doc.dataset.finish = finish;
      finishBtns.forEach((other) => {
        const active = other === btn;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-pressed', String(active));
      });
    });
  });

  /* ------------------------------------------------------------------------
     Plans: billing toggle, team-size finder, recommendation
     ------------------------------------------------------------------------ */
  const PLANS = {
    corner: {
      name: 'The Corner',
      monthly: 349,
      annual: 314,
      bowls: 100,
      meta: 'For up to 15 daily drinkers · Small teams'
    },
    studio: {
      name: 'The Studio',
      monthly: 799,
      annual: 719,
      bowls: 300,
      meta: 'For 16–50 daily drinkers · Most popular'
    },
    campus: {
      name: 'The Campus',
      custom: true,
      meta: 'For 50+ daily drinkers · Tailored rollout'
    }
  };

  const slider = $('#teamSlider');
  const teamCount = $('#teamCount');
  const finder = $('#finderResult');
  const recName = $('#recName');
  const recCopy = $('#recCopy');
  const recMeta = $('#recMeta');
  const billingBtns = $$('.billing-btn');
  const planCards = $$('.plan-card');
  let billing = 'monthly';

  const planForCount = (count) => {
    if (count <= 15) return 'corner';
    if (count <= 50) return 'studio';
    return 'campus';
  };

  const formatMoney = (amount) => `$${amount.toLocaleString('en-US')}`;

  const getRecommendation = (key) => {
    const plan = PLANS[key];
    if (plan.custom) {
      return {
        copy: "Custom volume pricing for 50+ matcha drinkers. We'll design a multi-machine plan around your floors.",
        meta: plan.meta
      };
    }
    const price = billing === 'annual' ? plan.annual : plan.monthly;
    const perBowl = (price / plan.bowls).toFixed(2);
    const cadence = billing === 'annual' ? 'billed annually' : 'billed monthly';
    return {
      copy: `${formatMoney(price)}/mo with ${plan.bowls} ceremonial bowls included — about $${perBowl} per bowl, ${cadence}.`,
      meta: plan.meta
    };
  };

  const refreshPricingText = () => {
    $$('.price-amount').forEach((el) => {
      if (el.dataset[billing] !== undefined) el.textContent = el.dataset[billing];
    });
    $$('.plan-billing').forEach((el) => {
      if (el.dataset[billing] !== undefined) el.textContent = el.dataset[billing];
    });
  };

  const updateFinder = ({ animate = true } = {}) => {
    if (!slider) return;
    const count = Number(slider.value);
    const key = planForCount(count);
    const plan = PLANS[key];
    const rec = getRecommendation(key);

    if (teamCount) teamCount.textContent = String(count);
    if (recName) recName.textContent = plan.name;
    if (recCopy) recCopy.textContent = rec.copy;
    if (recMeta) recMeta.textContent = rec.meta;

    const min = Number(slider.min);
    const max = Number(slider.max);
    const pct = ((count - min) / (max - min)) * 100;
    slider.style.setProperty('--fill', `${pct}%`);
    slider.setAttribute('aria-valuetext', `${count} daily matcha drinkers. Recommended plan: ${plan.name}.`);

    planCards.forEach((card) => {
      const active = card.dataset.plan === key;
      card.classList.toggle('is-recommended', active);
      const chip = $('.rec-chip', card);
      if (chip) chip.textContent = `Recommended for ${count} drinkers`;
    });

    if (animate && finder && !reduceMotion.matches) {
      finder.classList.remove('is-swapping');
      // Force a reflow so the small text swap animation can replay.
      void finder.offsetWidth;
      finder.classList.add('is-swapping');
      const clear = () => {
        finder.classList.remove('is-swapping');
        finder.removeEventListener('animationend', clear);
      };
      finder.addEventListener('animationend', clear);
    }
  };

  if (slider) {
    slider.addEventListener('input', () => updateFinder({ animate: true }));
  }

  billingBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.billing === 'annual' ? 'annual' : 'monthly';
      if (next === billing) return;
      billing = next;
      billingBtns.forEach((other) => {
        const active = other === btn;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-pressed', String(active));
      });
      refreshPricingText();
      updateFinder({ animate: true });
    });
  });

  refreshPricingText();
  updateFinder({ animate: false });

  /* ------------------------------------------------------------------------
     Plan cards → prefill the demo form, then let the anchor scroll
     ------------------------------------------------------------------------ */
  const planSelect = $('#plan');
  $$('.plan-cta').forEach((btn) => {
    btn.addEventListener('click', () => {
      const plan = btn.dataset.plan;
      if (!planSelect || !PLANS[plan]) return;
      planSelect.value = plan;
      planSelect.classList.remove('field-pulse');
      void planSelect.offsetWidth;
      planSelect.classList.add('field-pulse');
      planSelect.addEventListener('animationend', () => planSelect.classList.remove('field-pulse'), { once: true });
      const firstName = $('#firstName');
      // Wait for the smooth scroll to get underway before focusing the first field.
      if (firstName) {
        window.setTimeout(() => {
          if (window.scrollY > window.innerHeight * 0.6 || document.activeElement === document.body) {
            firstName.focus({ preventScroll: true });
          }
        }, 650);
      }
    });
  });

  /* ------------------------------------------------------------------------
     FAQ accordion
     ------------------------------------------------------------------------ */
  const faqItems = $$('.faq-item');
  const setFaqState = (item, open) => {
    const btn = $('.faq-q', item);
    const panel = $('.faq-a', item);
    item.classList.toggle('is-open', open);
    if (btn) btn.setAttribute('aria-expanded', String(open));
    if (panel) panel.inert = !open;
  };

  faqItems.forEach((item) => {
    setFaqState(item, item.classList.contains('is-open'));
    const btn = $('.faq-q', item);
    if (!btn) return;
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');
      if (isOpen) {
        setFaqState(item, false);
        return;
      }
      faqItems.forEach((other) => {
        if (other !== item && other.classList.contains('is-open')) setFaqState(other, false);
      });
      setFaqState(item, true);
    });
  });

  /* ------------------------------------------------------------------------
     Demo form (prototype only — validates and shows a success state in-page)
     ------------------------------------------------------------------------ */
  const form = $('#demoForm');
  const formCard = $('.form-card');
  const formSuccess = $('#formSuccess');
  const successName = $('#successName');
  const successHeading = $('#successHeading');
  const successRecap = $('#successRecap');
  const resetFormBtn = $('#resetFormBtn');

  const TEAM_LABELS = {
    '1-15': 'Team: 1–15 people',
    '16-50': 'Team: 16–50 people',
    '51-200': 'Team: 51–200 people',
    '200+': 'Team: 200+ people'
  };
  const PLAN_LABELS = {
    corner: 'Interested in: The Corner',
    studio: 'Interested in: The Studio',
    campus: 'Interested in: The Campus',
    'not-sure': 'Plan: help me choose'
  };

  const addRecapChip = (text) => {
    if (!successRecap || !text) return;
    const chip = document.createElement('span');
    chip.textContent = text;
    successRecap.appendChild(chip);
  };

  if (form && formSuccess) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const data = new FormData(form);
      const firstName = String(data.get('firstName') || '').trim();
      const teamSize = String(data.get('teamSize') || '');
      const plan = String(data.get('plan') || 'not-sure');

      if (successName) successName.textContent = firstName || 'friend';
      if (successRecap) {
        successRecap.replaceChildren();
        addRecapChip(TEAM_LABELS[teamSize] || '');
        addRecapChip(PLAN_LABELS[plan] || '');
      }

      form.hidden = true;
      formSuccess.hidden = false;

      if (formCard) {
        const rect = formCard.getBoundingClientRect();
        const fullyVisible = rect.top >= 80 && rect.bottom <= window.innerHeight;
        if (!fullyVisible) {
          formCard.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'center' });
        }
      }
      if (successHeading) {
        window.setTimeout(() => successHeading.focus({ preventScroll: true }), 40);
      }
    });
  }

  if (resetFormBtn && form && formSuccess) {
    resetFormBtn.addEventListener('click', () => {
      form.reset();
      formSuccess.hidden = true;
      form.hidden = false;
      if (planSelect) planSelect.value = 'not-sure';
      const firstName = $('#firstName');
      if (firstName) firstName.focus();
    });
  }
})();
