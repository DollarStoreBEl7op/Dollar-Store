(function () {
  "use strict";

  var title = "متجرك الفرعوني الأول";
  var categoryNames = [
    ["steam", "ستيم"],
    ["xbox", "إكس بوكس", "اكس بوكس"],
    ["roblox", "روبلوكس"],
    ["fortnite", "فورتنايت"],
    ["crossfire", "cross fire", "كروس فاير"],
    ["league of legends", "lol", "ليج اوف ليجندز"],
    ["valorant", "فالورانت"]
  ];
  var scheduled = false;

  function isHome() {
    return /^\/Dollar-Store\/?$/.test(window.location.pathname) || window.location.pathname === "/";
  }

  function applyTitle() {
    if (!isHome()) return;

    var heading = document.querySelector(".market-hero-title");
    if (!heading || heading.textContent.trim() === title) return;

    heading.textContent = title;
    heading.setAttribute("dir", "rtl");
    heading.setAttribute("lang", "ar");
  }

  function categoryRank(card) {
    var titleNode = card.querySelector("h3") || card;
    var label = titleNode.textContent.toLowerCase().replace(/\s+/g, " ").trim();
    for (var i = 0; i < categoryNames.length; i++) {
      for (var j = 0; j < categoryNames[i].length; j++) {
        if (label.indexOf(categoryNames[i][j]) !== -1) return i;
      }
    }
    return categoryNames.length;
  }

  function prioritizeCategories() {
    if (!isHome()) return;

    var cards = document.querySelectorAll(".world-card");
    var groups = [];
    Array.prototype.forEach.call(cards, function (card) {
      var parent = card.parentElement;
      if (!parent) return;
      var group = groups.filter(function (candidate) {
        return candidate.parent === parent;
      })[0];
      if (!group) {
        group = { parent: parent, cards: [] };
        groups.push(group);
      }
      group.cards.push(card);
    });

    groups.forEach(function (group) {
      var children = Array.prototype.slice.call(group.parent.children);
      if (children.length !== group.cards.length ||
          !children.every(function (child) { return child.classList.contains("world-card"); })) return;

      var ranked = group.cards.map(function (card, index) {
        return { card: card, rank: categoryRank(card), index: index };
      });
      if (ranked.filter(function (item) { return item.rank < categoryNames.length; }).length < 2) return;

      ranked.sort(function (a, b) { return a.rank - b.rank || a.index - b.index; });
      var changed = ranked.some(function (item, index) {
        return item.card !== children[index];
      });
      if (changed) {
        ranked.forEach(function (item) { group.parent.appendChild(item.card); });
      }
    });
  }

  function scheduleTitle() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(function () {
      scheduled = false;
      applyTitle();
      prioritizeCategories();
    });
  }

  function hammerStrike(event) {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (event.button !== undefined && event.button !== 0) return;

    var target = event.target && event.target.closest &&
      event.target.closest("a,button,[role=button],[role=tab],summary,input[type=submit],input[type=button],.product-card,.world-card");
    if (!target) return;

    var impact = document.createElement("span");
    impact.className = "ds-pharaonic-impact";
    impact.setAttribute("aria-hidden", "true");
    impact.style.left = event.clientX + "px";
    impact.style.top = event.clientY + "px";
    impact.innerHTML = '<svg class="ds-pharaonic-impact-hammer" viewBox="0 0 32 32">' +
      '<path d="M13 14 24 27" fill="none" stroke="#7b4d25" stroke-linecap="round" stroke-width="4"/>' +
      '<path d="M5 5h20l3 5-3 5H5L2 10z" fill="#c6ced1" stroke="#60472d" stroke-width="1.5"/>' +
      '<path d="M8 7h13" stroke="#fff1cb" stroke-linecap="round" stroke-width="1.5"/>' +
      '</svg><svg class="ds-pharaonic-impact-cracks" viewBox="0 0 64 64">' +
      '<path d="M32 31 25 21 28 14M32 31 40 22 38 14M32 31 45 30 53 24M32 31 43 40 49 49M32 31 29 44 22 52M32 31 20 35 11 31M32 31 23 25"/>' +
      '</svg>';
    document.body.appendChild(impact);
    window.setTimeout(function () { impact.remove(); }, 600);
  }

  applyTitle();
  prioritizeCategories();
  document.addEventListener("pointerdown", hammerStrike, { capture: true, passive: true });
  new MutationObserver(scheduleTitle).observe(document.documentElement, {
    childList: true,
    subtree: true
  });
})();
