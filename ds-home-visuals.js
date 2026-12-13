/* Homepage-only visual refinements. */
(function () {
  'use strict';

  function enhanceHome() {
    var hero = document.querySelector('.market-hero');
    var copy = document.querySelector('.market-hero-copy');
    var heading = document.querySelector('.market-hero-title');
    var visual = document.querySelector('.dsx-hero-visual');

    if (!hero || !copy || !heading || !visual) return;

    if (heading.textContent.trim() !== 'DOLLAR STORE FOR YOU' || !heading.querySelector('span')) {
      heading.innerHTML = 'DOLLAR STORE <span>FOR YOU</span>';
    }
    heading.classList.add('dsx-pixel-title');
    heading.lang = 'en';
    heading.dir = 'ltr';

    if (!hero.querySelector('.dsx-shooting-stars')) {
      var field = document.createElement('div');
      field.className = 'dsx-shooting-stars';
      field.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < 4; i++) {
        var star = document.createElement('span');
        star.className = 'dsx-shooting-star';
        field.appendChild(star);
      }
      hero.insertBefore(field, hero.firstChild);
    }

    if (!visual.querySelector('.dsx-tagline')) {
      var tagline = document.createElement('p');
      tagline.className = 'dsx-tagline';
      tagline.lang = 'ar';
      tagline.dir = 'rtl';
      tagline.textContent = 'لا تقف مكتوف الأيدي، فكل شيء بدأ بفكرة';
      var stage = visual.querySelector('.dsx-stage');
      if (stage) stage.insertAdjacentElement('afterend', tagline);
    }
  }

  enhanceHome();
  new MutationObserver(enhanceHome).observe(document.documentElement, {
    childList: true,
    subtree: true
  });
})();
