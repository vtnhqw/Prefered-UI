(function() {
  'use strict';

  function initLanguage() {
    const enBtns = document.querySelectorAll('.lang-en-btn');
    const esBtns = document.querySelectorAll('.lang-es-btn');
    const gliders = document.querySelectorAll('.lang-glider');

    // Retrieve language selection from localStorage, default to English ('en')
    const currentLang = localStorage.getItem('lang') || 'en';

    function updateLangUI(lang, animate = true) {
      const isEnglish = lang === 'en';

      // 1. Translate all data-en / data-es tags
      document.querySelectorAll('[data-en][data-es]').forEach((el) => {
        const text = isEnglish ? el.getAttribute('data-en') : el.getAttribute('data-es');
        if (text !== null && el.textContent !== text) {
          el.textContent = text;
        }
      });

      // 2. Slide the glider background
      gliders.forEach((glider) => {
        if (!animate) glider.style.transition = 'none';
        glider.style.transform = isEnglish ? 'translateX(0)' : 'translateX(100%)';
        if (!animate) {
          // Force layout reflow to skip animation
          glider.offsetHeight;
          glider.style.transition = '';
        }
      });

      // 3. Toggle visual active state classes on buttons
      enBtns.forEach((btn) => btn.classList.toggle('active', isEnglish));
      esBtns.forEach((btn) => btn.classList.toggle('active', !isEnglish));

      [...enBtns, ...esBtns].forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn.classList.contains('active')));
      });

      // 4. Save state and set HTML root attributes
      document.documentElement.lang = isEnglish ? 'en' : 'es';
      localStorage.setItem('lang', lang);
    }

    // Attach click events
    enBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        updateLangUI('en');
      });
    });

    esBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        updateLangUI('es');
      });
    });

    // Run immediately on page load (without slider transition glide)
    updateLangUI(currentLang, false);
  }

  document.addEventListener('DOMContentLoaded', initLanguage);
})();
