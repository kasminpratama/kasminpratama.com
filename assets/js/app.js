/* ==========================================================================
   KASMINPRATAMA.COM — shared behaviour for the 4 public static pages
   1. Mobile navigation toggle (aria-expanded + Esc + link-click + resize)
   2. Active in-page link highlighting (IntersectionObserver, progressive)
   3. Copy-to-clipboard buttons ([data-copy])
   No dependencies, no external requests.
   ========================================================================== */
(() => {
  'use strict';

  /* 1 · Mobile navigation ------------------------------------------------ */
  const nav = document.querySelector('nav[aria-label="Primary navigation"]');
  const menuButton = document.querySelector('.menu-btn');
  const navLinks = document.getElementById('mobile-navigation');

  if (nav && menuButton && navLinks) {
    const MOBILE_BREAKPOINT = 900;

    const setMenuState = (open) => {
      nav.classList.toggle('nav-open', open);
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute(
        'aria-label',
        open ? 'Close navigation menu' : 'Open navigation menu'
      );
    };

    const closeMenu = () => {
      if (nav.classList.contains('nav-open')) setMenuState(false);
    };

    menuButton.addEventListener('click', () => {
      setMenuState(!nav.classList.contains('nav-open'));
    });

    navLinks.addEventListener('click', (event) => {
      if (event.target.closest('a')) closeMenu();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > MOBILE_BREAKPOINT) closeMenu();
    });
  }

  /* 2 · Active in-page link highlighting --------------------------------- */
  const inPageLinks = Array.from(
    document.querySelectorAll('.nav-links a[href^="#"], .mobile-nav-links a[href^="#"]')
  ).filter((link) => link.getAttribute('href').length > 1);

  if (inPageLinks.length && 'IntersectionObserver' in window) {
    const linkById = new Map();

    inPageLinks.forEach((link) => {
      const id = link.getAttribute('href').slice(1);
      const section = document.getElementById(id);
      if (section) linkById.set(id, link);
    });

    if (linkById.size) {
      const setCurrent = (id) => {
        linkById.forEach((link, key) => {
          if (key === id) {
            link.setAttribute('aria-current', 'true');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      };

      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

          if (visible) setCurrent(visible.target.id);
        },
        { rootMargin: `-${72}px 0px -55% 0px`, threshold: [0.15, 0.4, 0.75] }
      );

      linkById.forEach((link, id) => {
        const section = document.getElementById(id);
        if (section) observer.observe(section);
      });
    }
  }

  /* 3 · Copy-to-clipboard ------------------------------------------------ */
  const copyButtons = document.querySelectorAll('[data-copy]');

  copyButtons.forEach((button) => {
    const original = button.textContent;

    const confirm = (copied) => {
      if (!copied) return;
      button.classList.add('is-copied');
      button.textContent = 'Copied';
      window.setTimeout(() => {
        button.classList.remove('is-copied');
        button.textContent = original;
      }, 1600);
    };

    button.addEventListener('click', async () => {
      const value = button.getAttribute('data-copy') || '';

      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(value);
          confirm(true);
          return;
        }
      } catch (error) {
        /* fall through to the legacy path below */
      }

      const helper = document.createElement('textarea');
      helper.value = value;
      helper.setAttribute('readonly', '');
      helper.style.position = 'fixed';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.select();

      let copied = false;
      try {
        copied = document.execCommand('copy');
      } catch (error) {
        copied = false;
      }

      document.body.removeChild(helper);
      confirm(copied);
    });
  });
})();
