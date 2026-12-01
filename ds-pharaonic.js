(function () {
  "use strict";

  var title = "متجرك الفرعوني الأول";
  var scheduled = false;

  function applyTitle() {
    var path = window.location.pathname;
    if (!/^\/Dollar-Store\/?$/.test(path) && path !== "/") return;

    var heading = document.querySelector(".market-hero-title");
    if (!heading || heading.textContent.trim() === title) return;

    heading.textContent = title;
    heading.setAttribute("dir", "rtl");
    heading.setAttribute("lang", "ar");
  }

  function scheduleTitle() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(function () {
      scheduled = false;
      applyTitle();
    });
  }

  applyTitle();
  new MutationObserver(scheduleTitle).observe(document.documentElement, {
    childList: true,
    subtree: true
  });
})();
