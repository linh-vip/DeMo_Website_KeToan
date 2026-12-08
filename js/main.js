document.body.classList.add('js-ready');

/**
 * MK Accounting & Tax Consulting
 * Interactive scripts: sticky header, scroll-spy nav, mobile menu,
 * smooth scroll, billing toggle, reveal observer, counters & form validation.
 */

document.addEventListener('DOMContentLoaded', () => {
  initStickyHeader();
  initMobileMenu();
  initSmoothScrollAndServicePrefill();
  initActiveNavOnScroll();
  initBillingToggle();
  initScrollReveal();
  initTrustCounters();
  initConsultForm();
});

/**
 * Add subtle shadow to sticky header on scroll
 */
function initStickyHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const updateHeaderState = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };

  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });
}

/**
 * Mobile hamburger menu toggle & accessibility state
 */
function initMobileMenu() {
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const mainNav = document.getElementById('mainNav');
  if (!hamburgerBtn || !mainNav) return;

  const setMenuState = (isOpen) => {
    hamburgerBtn.classList.toggle('is-open', isOpen);
    mainNav.classList.toggle('is-open', isOpen);
    hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
    hamburgerBtn.setAttribute('aria-label', isOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng');
  };

  hamburgerBtn.addEventListener('click', () => {
    const isCurrentlyOpen = mainNav.classList.contains('is-open');
    setMenuState(!isCurrentlyOpen);
  });

  mainNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuState(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mainNav.classList.contains('is-open')) {
      setMenuState(false);
    }
  });

  document.addEventListener('click', (event) => {
    if (
      mainNav.classList.contains('is-open') &&
      !mainNav.contains(event.target) &&
      !hamburgerBtn.contains(event.target)
    ) {
      setMenuState(false);
    }
  });
}

/**
 * Smooth scroll for in-page anchor links & service prefill from cards/pricing
 */
function initSmoothScrollAndServicePrefill() {
  const header = document.querySelector('.site-header');
  const serviceSelect = document.getElementById('service');

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      event.preventDefault();

      // Prefill service dropdown if triggered from a service or pricing card CTA
      const selectedService = anchor.dataset.service;
      if (selectedService && serviceSelect) {
        serviceSelect.value = selectedService;
        clearFieldError(serviceSelect);
      }

      const headerOffset = header ? header.offsetHeight : 0;
      const elementTop = targetEl.getBoundingClientRect().top + window.scrollY;

      window.scrollTo({
        top: Math.max(0, elementTop - headerOffset),
        behavior: 'smooth',
      });
    });
  });
}

/**
 * Highlight active nav link based on current scroll section
 */
function initActiveNavOnScroll() {
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  if (!sections.length || !navLinks.length) return;

  const updateActiveLink = () => {
    const scrollPos = window.scrollY + 140;
    let currentId = '';

    sections.forEach((section) => {
      if (scrollPos >= section.offsetTop) {
        currentId = section.getAttribute('id');
      }
    });

    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      link.classList.toggle('is-active', href === `#${currentId}`);
    });
  };

  updateActiveLink();
  window.addEventListener('scroll', updateActiveLink, { passive: true });
}

/**
 * Billing cycle switch (Quarterly vs Yearly -15%) in Pricing section
 */
function initBillingToggle() {
  const buttons = document.querySelectorAll('.billing-btn');
  const priceElements = document.querySelectorAll('.price-amount');
  if (!buttons.length || !priceElements.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.billing;
      buttons.forEach((b) => b.classList.toggle('is-active', b === btn));

      priceElements.forEach((priceEl) => {
        const nextPrice = priceEl.dataset[mode];
        if (nextPrice) {
          priceEl.textContent = nextPrice;
        }
      });
    });
  });
}

/**
 * IntersectionObserver for fade-up reveal animations
 */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal');
  if (!revealElements.length) return;

  if (!('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  revealElements.forEach((el) => observer.observe(el));
}

/**
 * Counter-up animation for Trust Metrics when scrolled into view
 */
function initTrustCounters() {
  const counters = document.querySelectorAll('.counter');
  if (!counters.length) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    counters.forEach((counterEl) => {
      const target = Number(counterEl.dataset.target || 0);
      const suffix = counterEl.dataset.suffix || '';
      counterEl.textContent = `${target}${suffix}`;
    });
    return;
  }

  const animateCounter = (counterEl) => {
    const target = Number(counterEl.dataset.target || 0);
    const suffix = counterEl.dataset.suffix || '';

    if (target === 0) {
      counterEl.textContent = `0${suffix}`;
      return;
    }

    const durationMs = 1400;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const currentValue = Math.round(eased * target);

      counterEl.textContent = `${currentValue}${suffix}`;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        counterEl.textContent = `${target}${suffix}`;
      }
    };

    requestAnimationFrame(step);
  };

  if (!('IntersectionObserver' in window)) {
    counters.forEach(animateCounter);
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  counters.forEach((counter) => observer.observe(counter));
}

/**
 * Lead Form validation & Toast notification
 */
function initConsultForm() {
  const form = document.getElementById('consultForm');
  const toast = document.getElementById('toastNotification');
  const toastCloseBtn = document.getElementById('toastCloseBtn');
  if (!form) return;

  const fields = {
    fullName: document.getElementById('fullName'),
    phone: document.getElementById('phone'),
    companyTax: document.getElementById('companyTax'),
    service: document.getElementById('service'),
  };

  let toastTimer = null;

  const showToast = (title, message) => {
    if (!toast) return;
    const titleEl = document.getElementById('toastTitle');
    const msgEl = document.getElementById('toastMessage');

    if (titleEl) titleEl.textContent = title;
    if (msgEl) msgEl.textContent = message;

    toast.classList.add('is-visible');
    toast.setAttribute('aria-hidden', 'false');

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 5000);
  };

  const hideToast = () => {
    if (!toast) return;
    toast.classList.remove('is-visible');
    toast.setAttribute('aria-hidden', 'true');
  };

  if (toastCloseBtn) {
    toastCloseBtn.addEventListener('click', hideToast);
  }

  Object.values(fields).forEach((input) => {
    if (!input) return;
    const eventName = input.tagName === 'SELECT' ? 'change' : 'input';
    input.addEventListener(eventName, () => clearFieldError(input));
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const isValid = validateConsultForm(fields);
    if (!isValid) return;

    const customerName = fields.fullName.value.trim();
    const chosenService = fields.service.value;

    form.reset();
    showToast(
      'Đăng ký tư vấn thành công!',
      `Cảm ơn ${customerName}. Chuyên viên MK sẽ liên hệ tư vấn "${chosenService}" trong vòng 30 phút.`
    );
  });
}

function setFieldError(input, message) {
  const group = input.closest('.form-group');
  const errorEl = document.getElementById(`${input.id}Error`);
  if (group) group.classList.add('has-error');
  if (errorEl) errorEl.textContent = message;
}

function clearFieldError(input) {
  const group = input.closest('.form-group');
  const errorEl = document.getElementById(`${input.id}Error`);
  if (group) group.classList.remove('has-error');
  if (errorEl) errorEl.textContent = '';
}

function validateConsultForm(fields) {
  let valid = true;

  const fullNameVal = fields.fullName.value.trim();
  if (fullNameVal.length < 2) {
    setFieldError(fields.fullName, 'Vui lòng nhập họ và tên đầy đủ (tối thiểu 2 ký tự).');
    valid = false;
  } else {
    clearFieldError(fields.fullName);
  }

  const normalizedPhone = fields.phone.value.replace(/[\s.-]/g, '');
  const vnPhoneRegex = /^(0|\+84)[35789][0-9]{8}$/;
  if (!vnPhoneRegex.test(normalizedPhone)) {
    setFieldError(fields.phone, 'Vui lòng nhập số điện thoại Việt Nam hợp lệ (10 số, bắt đầu bằng 0 hoặc +84).');
    valid = false;
  } else {
    clearFieldError(fields.phone);
  }

  const companyVal = fields.companyTax.value.trim();
  if (companyVal.length < 3) {
    setFieldError(fields.companyTax, 'Vui lòng nhập tên công ty hoặc mã số thuế.');
    valid = false;
  } else {
    clearFieldError(fields.companyTax);
  }

  if (!fields.service.value) {
    setFieldError(fields.service, 'Vui lòng chọn dịch vụ hoặc gói chi phí quan tâm.');
    valid = false;
  } else {
    clearFieldError(fields.service);
  }

  return valid;
}
