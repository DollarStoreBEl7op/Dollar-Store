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
    return window.location.pathname === "/";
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

  function rockBreak(event, big) {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (event.button !== undefined && event.button !== 0) return;
    var impact = document.createElement("span");
    impact.className = "ds-pharaonic-impact" + (big ? " ds-impact-big" : "");
    impact.setAttribute("aria-hidden", "true");
    impact.style.left = event.clientX + "px";
    impact.style.top = event.clientY + "px";
    var shards = "";
    var dirs = [[-34,-26],[-14,-38],[12,-40],[34,-24],[40,2],[26,26],[2,38],[-26,28],[-42,4]];
    for (var i = 0; i < dirs.length; i++) {
      shards += '<span class="ds-rock-shard" style="--dx:' + dirs[i][0] + 'px;--dy:' + dirs[i][1] + 'px;--rot:' + (i * 47 % 260 - 130) + 'deg;animation-delay:' + (i * 14) + 'ms"></span>';
    }
    impact.innerHTML =
      '<svg class="ds-pharaonic-impact-ankh" viewBox="0 0 32 32">' +
      '<path d="M16 2c3.6 0 6 2.8 6 6.2 0 3.9-2.7 6.3-6 6.3s-6-2.4-6-6.3C10 4.8 12.4 2 16 2Z" fill="none" stroke="#f5c542" stroke-width="3"/>' +
      '<path d="M16 14.5V30M7 18.5h18" stroke="#f5c542" stroke-linecap="round" stroke-width="3.4"/></svg>' +
      '<svg class="ds-pharaonic-impact-cracks" viewBox="0 0 64 64">' +
      '<path d="M32 31 25 21 28 14M32 31 40 22 38 14M32 31 45 30 53 24M32 31 43 40 49 49M32 31 29 44 22 52M32 31 20 35 11 31M32 31 23 25"/>' +
      '</svg>' + shards;
    document.body.appendChild(impact);
    window.setTimeout(function () { impact.remove(); }, big ? 950 : 700);
  }
  applyTitle();
  prioritizeCategories();
  document.addEventListener("pointerdown", function (e) { rockBreak(e, false); }, { capture: true, passive: true });
  document.addEventListener("dblclick", function (e) { rockBreak(e, true); }, { capture: true, passive: true });
  new MutationObserver(scheduleTitle).observe(document.documentElement, {
    childList: true,
    subtree: true
  });
})();

/* Site rating: stars only */
(function () {
  "use strict";
  var cfg = window.DS_CONFIG || {};
  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) return;
  function token() {
    try {
      var keys = Object.keys(localStorage).filter(function (k) { return /^sb-.*-auth-token$/.test(k); });
      for (var i = 0; i < keys.length; i++) {
        var v = JSON.parse(localStorage.getItem(keys[i]));
        if (v && v.access_token) return v.access_token;
        if (v && v.currentSession && v.currentSession.access_token) return v.currentSession.access_token;
      }
    } catch (e) {}
    return null;
  }
  function rpc(name, body) {
    var t = token();
    return fetch(cfg.supabaseUrl + "/rest/v1/rpc/" + name, {
      method: "POST",
      headers: { apikey: cfg.supabaseAnonKey, Authorization: "Bearer " + (t || cfg.supabaseAnonKey), "Content-Type": "application/json" },
      body: JSON.stringify(body || {})
    }).then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); });
  }
  function mount() {
    if (document.getElementById("ds-site-rating")) return;
    var footer = document.querySelector("footer");
    if (!footer) return;
    var ar = document.documentElement.lang === "ar" || document.documentElement.dir === "rtl";
    var box = document.createElement("div");
    box.id = "ds-site-rating";
    box.style.cssText = "display:flex;align-items:center;gap:8px;justify-content:center;padding:14px 10px;font-size:12px;color:#cfd8d3";
    box.innerHTML = "<span>" + (ar ? "قيّم الموقع" : "Rate the site") + "</span>" +
      [1,2,3,4,5].map(function (n) {
        return '<button type="button" data-stars="' + n + '" aria-label="' + n + '" style="background:none;border:0;cursor:pointer;font-size:20px;line-height:1;color:#5b6a63;padding:2px">★</button>';
      }).join("") + '<span class="ds-site-rating-avg"></span>';
    footer.appendChild(box);
    var avg = box.querySelector(".ds-site-rating-avg");
    var mine = 0;
    function paint() {
      box.querySelectorAll("[data-stars]").forEach(function (b) {
        b.style.color = Number(b.dataset.stars) <= mine ? "#f5c542" : "#5b6a63";
      });
    }
    function load() {
      rpc("get_site_rating").then(function (d) {
        if (d && d.count > 0) avg.textContent = d.average + " / 5 (" + d.count + ")";
        if (d && d.mine) { mine = d.mine; paint(); }
      }).catch(function () {});
    }
    box.querySelectorAll("[data-stars]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (!token()) { window.location.href = "/login"; return; }
        mine = Number(b.dataset.stars); paint();
        rpc("submit_site_rating", { p_stars: mine }).then(load).catch(load);
      });
    });
    load();
  }
  new MutationObserver(mount).observe(document.documentElement, { childList: true, subtree: true });
  mount();
})();

/* How it works video button on homepage */
(function () {
  "use strict";
  function mount() {
    if (window.location.pathname !== "/") return;
    if (!window.__dsHowVideoReady) {
      fetch("/how-it-works.mp4", { method: "HEAD" }).then(function (r) {
        if (r.ok) { window.__dsHowVideoReady = true; mount(); }
      }).catch(function () {});
      return;
    }
    if (document.getElementById("ds-how-video-btn")) return;
    var hero = document.querySelector(".market-hero");
    if (!hero) return;
    var ar = document.documentElement.lang === "ar" || document.documentElement.dir === "rtl";
    var wrap = document.createElement("div");
    wrap.style.cssText = "display:flex;justify-content:center;padding:18px 16px 6px";
    wrap.innerHTML = '<button id="ds-how-video-btn" type="button" style="display:inline-flex;align-items:center;gap:10px;background:linear-gradient(135deg,#f5c542,#d99a16);color:#1a1205;border:0;border-radius:999px;padding:14px 28px;font-size:15px;font-weight:900;cursor:pointer;box-shadow:0 14px 36px -12px rgba(245,197,66,.65)">' +
      '<span style="display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:50%;background:#1a1205;color:#f5c542;font-size:13px">▶</span>' +
      (ar ? "شاهد: إزاي تتعامل في الموقع؟ (أقل من دقيقة)" : "Watch: How it works (under 1 minute)") + "</button>";
    hero.insertAdjacentElement("afterend", wrap);
    wrap.querySelector("button").addEventListener("click", function () {
      var overlay = document.createElement("div");
      overlay.style.cssText = "position:fixed;inset:0;z-index:2147482100;background:rgba(3,8,6,.88);display:flex;align-items:center;justify-content:center;padding:18px";
      overlay.innerHTML = '<div style="width:min(880px,100%)">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;color:#fff;font-weight:800"><span>' +
        (ar ? "إزاي تتعامل في DOLLAR STORE" : "How DOLLAR STORE works") +
        '</span><button type="button" aria-label="close" style="background:#fff;color:#000;border:0;border-radius:999px;width:34px;height:34px;font-weight:900;cursor:pointer">×</button></div>' +
        '<video controls autoplay playsinline style="width:100%;border-radius:18px;background:#000" src="/how-it-works.mp4"></video></div>';
      overlay.addEventListener("click", function (e) { if (e.target === overlay) overlay.remove(); });
      overlay.querySelector("button").addEventListener("click", function () { overlay.remove(); });
      document.body.appendChild(overlay);
    });
  }
  new MutationObserver(mount).observe(document.documentElement, { childList: true, subtree: true });
  mount();
})();

/* Loading fallback overlay (never wipes the app root) */
(function(){
  var tries=0;
  var iv=setInterval(function(){
    tries++;
    var root=document.getElementById('root');
    var ov=document.getElementById('ds-loading-overlay');
    if(root && root.innerHTML.trim().length>=50){ if(ov)ov.remove(); clearInterval(iv); return; }
    if(tries===16 && !ov){
      ov=document.createElement('div'); ov.id='ds-loading-overlay';
      ov.style.cssText='position:fixed;inset:0;z-index:9998;display:grid;place-items:center;text-align:center;padding:24px;color:#f5e6c4;background:rgba(10,8,5,.88)';
      var sb=window.__DS_SUPABASE__||{}; sb={status:(sb.status||'unknown')+' cfg:'+(window.DS_CONFIG?'yes':'no')+' err:'+((window.__dsErrors||[]).join(';').slice(0,200))};
      ov.innerHTML='<div><h1 style="font-size:28px;margin-bottom:12px">DOLLAR STORE</h1><p style="margin-bottom:18px">جاري التحميل… / Loading…</p><p style="font-size:12px;opacity:.8;margin-bottom:14px">status: '+(sb.status||'unknown')+'</p><button onclick="location.reload()" style="background:linear-gradient(180deg,#f5c542,#b8860b);color:#1a1405;border:0;border-radius:999px;padding:12px 28px;font-weight:900;cursor:pointer">إعادة المحاولة / Retry</button></div>';
      document.body.appendChild(ov);
    }
    if(tries>240) clearInterval(iv);
  },500);
})();

/* Profile picture upload (buyer + seller dashboards) */
(function(){
  function session(){ try{ for(var i=0;i<localStorage.length;i++){ var k=localStorage.key(i); if(k&&k.indexOf('sb-')===0&&k.indexOf('-auth-token')>0){ var v=JSON.parse(localStorage.getItem(k)); if(v&&v.access_token) return v; } } }catch(e){} return null; }
  function mount(){
    var p=location.pathname;
    if(!(/^\/(account|seller\/dashboard|admin)/.test(p))) return;
    if(document.getElementById('ds-avatar-widget')) return;
    var s=session(); if(!s||!window.DS_CONFIG) return;
    var main=document.querySelector('main')||document.body;
    var box=document.createElement('div'); box.id='ds-avatar-widget';
    box.innerHTML='<div style="font-size:20px;font-weight:900">📷 صورة البروفايل / Profile picture</div><img alt="" style="display:none"><label style="display:inline-block;margin-top:10px;padding:10px 22px;border:2px solid #f5c542;border-radius:12px;cursor:pointer;background:#241b0c">اختر صورة<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" style="display:none"></label><div class="ds-av-msg" style="margin-top:8px;color:#f3e7c8"></div>';
    main.prepend(box);
    var img=box.querySelector('img'), input=box.querySelector('input'), msg=box.querySelector('.ds-av-msg');
    var uid=s.user&&s.user.id;
    fetch(window.DS_CONFIG.supabaseUrl+'/rest/v1/profiles?id=eq.'+uid+'&select=avatar_url',{headers:{apikey:window.DS_CONFIG.supabaseAnonKey,Authorization:'Bearer '+s.access_token}})
      .then(function(r){return r.json();}).then(function(d){ if(d&&d[0]&&d[0].avatar_url){ img.src=d[0].avatar_url; img.style.display='block'; } }).catch(function(){});
    input.addEventListener('change',function(){
      var f=input.files&&input.files[0]; if(!f) return;
      if(f.size>5*1024*1024){ msg.textContent='الصورة أكبر من 5MB'; return; }
      msg.textContent='جاري الرفع...';
      var ext=(f.name.split('.').pop()||'png').toLowerCase();
      var path=uid+'/'+Date.now()+'.'+ext;
      fetch(window.DS_CONFIG.supabaseUrl+'/storage/v1/object/avatars/'+path,{method:'POST',headers:{apikey:window.DS_CONFIG.supabaseAnonKey,Authorization:'Bearer '+s.access_token,'Content-Type':f.type,'x-upsert':'true'},body:f})
      .then(function(r){ if(!r.ok) throw new Error(r.status);
        var url=window.DS_CONFIG.supabaseUrl+'/storage/v1/object/public/avatars/'+path;
        return fetch(window.DS_CONFIG.supabaseUrl+'/rest/v1/rpc/set_my_avatar',{method:'POST',headers:{apikey:window.DS_CONFIG.supabaseAnonKey,Authorization:'Bearer '+s.access_token,'Content-Type':'application/json'},body:JSON.stringify({p_url:url})}).then(function(r2){ if(!r2.ok) throw new Error(r2.status); img.src=url; img.style.display='block'; msg.textContent='✅ تم حفظ صورة البروفايل'; setTimeout(function(){ box.style.display='none'; },1500); });
      }).catch(function(e){ msg.textContent='حصل خطأ، جرب تاني'; });
    });
  }
  setInterval(mount,1500);
})();

/* Category brand icons */
(function(){
  var icons={netflix:'netflix',league:'leagueoflegends',valorant:'valorant',roblox:'roblox',pubg:'pubg',steam:'steam',xbox:'xboxbadge',duty:'activision',fifa:'ea',نتفليكس:'netflix',ليج:'leagueoflegends',فالورانت:'valorant',روبلوكس:'roblox',ببجي:'pubg',ستيم:'steam',فيفا:'ea'};
  function run(){
    document.querySelectorAll('a[href*="categor"], [class*="categor"]').forEach(function(el){
      if(el.querySelector('.ds-brand-icon')) return;
      var t=(el.textContent||'').toLowerCase();
      for(var k in icons){ if(t.indexOf(k)>=0){
        var img=document.createElement('img'); img.className='ds-brand-icon';
        img.src=icons[k]==='xboxbadge'?'data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="none" stroke="#f5c542" stroke-width="6"/><path d="M28 26 Q50 44 72 26 Q62 50 72 74 Q50 56 28 74 Q38 50 28 26" fill="#f5c542"/></svg>'):'https://cdn.simpleicons.org/'+icons[k]+'/f5c542';
        img.alt=k; img.style.cssText='width:84px;height:84px;display:block;margin:14px auto;filter:drop-shadow(0 4px 8px rgba(0,0,0,.85))'; el.querySelectorAll(':scope > *:not(.ds-brand-icon)').forEach(function(c){c.style.display='none';});;
        var slugs={netflix:'netflix',leagueoflegends:'league-of-legends',valorant:'valorant',roblox:'roblox',pubg:'pubg',steam:'steam',xboxbadge:'xbox',activision:'cod',ea:'fifa'}; var a=document.createElement('a'); a.href='/store?category='+(slugs[icons[k]]||''); a.title=k; a.style.cssText='display:block;cursor:pointer'; a.appendChild(img); el.prepend(a); break;
      } }
    });
  }
  setInterval(run,1500);
})();

/* Category icon manager: preset icons + upload image */
(function(){
  function session(){ try{ for(var i=0;i<localStorage.length;i++){ var k=localStorage.key(i); if(k&&k.indexOf('sb-')===0&&k.indexOf('-auth-token')>0){ var v=JSON.parse(localStorage.getItem(k)); if(v&&v.access_token) return v; } } }catch(e){} return null; }
  var presets={Netflix:'netflix','League of Legends':'leagueoflegends',Valorant:'valorant',Roblox:'roblox',PUBG:'pubg',Steam:'steam',Xbox:'xboxbadge','Call of Duty':'activision',FIFA:'ea',PlayStation:'playstation','Google Play':'googleplay',iTunes:'apple',Discord:'discord',Spotify:'spotify',YouTube:'youtube',Twitch:'twitch'};
  function mount(){
    if(location.pathname.indexOf('/admin/categories')!==0) return;
    if(document.getElementById('ds-cat-icons')) return;
    var s=session(); if(!s||!window.DS_CONFIG) return;
    var main=document.querySelector('main')||document.body;
    var box=document.createElement('div'); box.id='ds-cat-icons';
    box.style.cssText='margin:16px auto;max-width:720px;padding:18px;border:3px solid #7d5f24;border-radius:16px;background:linear-gradient(165deg,#2e2618,#171208);color:#f5c542;text-align:center';
    var opts=Object.keys(presets).map(function(n){return '<button data-icon="'+presets[n]+'" style="margin:4px;padding:8px;border:2px solid #7d5f24;border-radius:12px;background:#241b0c;cursor:pointer"><img src="https://cdn.simpleicons.org/'+presets[n]+'/f5c542" style="width:36px;height:36px" title="'+n+'"></button>';}).join('');
    box.innerHTML='<div style="font-size:20px;font-weight:900">أيقونة القسم: اختر أيقونة معروفة أو ارفع صورة</div><select id="ds-cat-sel" style="margin:12px auto;display:block;padding:10px;border-radius:10px;background:#241b0c;color:#f5c542;border:2px solid #7d5f24"></select><div>'+opts+'</div><label style="display:inline-block;margin-top:12px;padding:10px 22px;border:2px solid #f5c542;border-radius:12px;cursor:pointer;background:#241b0c">📷 ارفع صورة من بره<input type="file" accept="image/*" style="display:none"></label><div class="ds-cat-msg" style="margin-top:8px;color:#f3e7c8"></div>';
    main.prepend(box);
    var sel=box.querySelector('#ds-cat-sel'), msg=box.querySelector('.ds-cat-msg'), input=box.querySelector('input');
    var H={apikey:window.DS_CONFIG.supabaseAnonKey,Authorization:'Bearer '+s.access_token};
    fetch(window.DS_CONFIG.supabaseUrl+'/rest/v1/categories?select=id,name_ar,name_en&order=sort_order',{headers:H})
      .then(function(r){return r.json();}).then(function(d){ sel.innerHTML=d.map(function(c){return '<option value="'+c.id+'">'+(c.name_ar||c.name_en)+'</option>';}).join(''); });
    function save(url){
      fetch(window.DS_CONFIG.supabaseUrl+'/rest/v1/categories?id=eq.'+sel.value,{method:'PATCH',headers:Object.assign({'Content-Type':'application/json',Prefer:'return=minimal'},H),body:JSON.stringify({icon_url:url})})
      .then(function(r){ msg.textContent=r.ok?'✅ تم حفظ أيقونة القسم':'حصل خطأ، جرب تاني'; });
    }
    box.querySelectorAll('[data-icon]').forEach(function(b){ b.addEventListener('click',function(){ save('https://cdn.simpleicons.org/'+b.dataset.icon+'/f5c542'); }); });
    input.addEventListener('change',function(){
      var f=input.files&&input.files[0]; if(!f) return;
      msg.textContent='جاري الرفع...';
      var path=s.user.id+'/cat-'+Date.now()+'.'+(f.name.split('.').pop()||'png').toLowerCase();
      fetch(window.DS_CONFIG.supabaseUrl+'/storage/v1/object/product-images/'+path,{method:'POST',headers:Object.assign({'Content-Type':f.type,'x-upsert':'true'},H),body:f})
      .then(function(r){ if(!r.ok) throw 0; save(window.DS_CONFIG.supabaseUrl+'/storage/v1/object/public/product-images/'+path); })
      .catch(function(){ msg.textContent='حصل خطأ، جرب تاني'; });
    });
  }
  setInterval(mount,1500);
})();

/* Show saved category icon_url */
(function(){
  if(!window.DS_CONFIG) return;
  fetch(window.DS_CONFIG.supabaseUrl+'/rest/v1/categories?select=name_ar,name_en,icon_url',{headers:{apikey:window.DS_CONFIG.supabaseAnonKey,Authorization:'Bearer '+window.DS_CONFIG.supabaseAnonKey}})
  .then(function(r){return r.json();}).then(function(cats){
    setInterval(function(){
      document.querySelectorAll('a[href*="categor"], [class*="categor"]').forEach(function(el){
        if(el.querySelector('.ds-saved-icon')) return;
        var t=el.textContent||'';
        cats.forEach(function(c){ if(c.icon_url && (t.indexOf(c.name_ar)>=0||t.indexOf(c.name_en)>=0)){
          var img=document.createElement('img'); img.className='ds-saved-icon'; img.src=c.icon_url;
          img.style.cssText='width:84px;height:84px;object-fit:contain;display:block;margin:14px auto';
          el.prepend(img);
        }});
      });
    },1500);
  }).catch(function(){});
})();

/* Brand icons inside edit-category icon dropdown */
(function(){
  var brands={Netflix:'netflix','League of Legends':'leagueoflegends',Valorant:'valorant',Roblox:'roblox',PUBG:'pubg',Steam:'steam',Xbox:'xboxbadge','Call of Duty':'activision',FIFA:'ea',PlayStation:'playstation','Google Play':'googleplay',Discord:'discord',Spotify:'spotify',YouTube:'youtube',Twitch:'twitch'};
  function session(){ try{ for(var i=0;i<localStorage.length;i++){ var k=localStorage.key(i); if(k&&k.indexOf('sb-')===0&&k.indexOf('-auth-token')>0){ var v=JSON.parse(localStorage.getItem(k)); if(v&&v.access_token) return v; } } }catch(e){} return null; }
  setInterval(function(){
    document.querySelectorAll('select').forEach(function(sel){
      var vals=[].map.call(sel.options,function(o){return o.value;});
      if(vals.indexOf('Crown')<0 || sel.dataset.dsBrands) return;
      sel.dataset.dsBrands='1';
      Object.keys(brands).forEach(function(n){ var o=document.createElement('option'); o.value='brand:'+brands[n]; o.textContent='⭐ '+n; sel.appendChild(o); });
      sel.addEventListener('change',function(){
        if(sel.value.indexOf('brand:')!==0) return;
        var s=session(); if(!s||!window.DS_CONFIG) return;
        var dlg=sel.closest('[role=dialog]')||document;
        var inputs=dlg.querySelectorAll('input');
        var names=[].map.call(inputs,function(i){return i.value;});
        fetch(window.DS_CONFIG.supabaseUrl+'/rest/v1/categories?select=id,name_ar,name_en',{headers:{apikey:window.DS_CONFIG.supabaseAnonKey,Authorization:'Bearer '+s.access_token}})
        .then(function(r){return r.json();}).then(function(cats){
          var c=cats.find(function(x){return names.indexOf(x.name_ar)>=0||names.indexOf(x.name_en)>=0;});
          if(!c) return;
          fetch(window.DS_CONFIG.supabaseUrl+'/rest/v1/categories?id=eq.'+c.id,{method:'PATCH',headers:{apikey:window.DS_CONFIG.supabaseAnonKey,Authorization:'Bearer '+s.access_token,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({icon_url:'https://cdn.simpleicons.org/'+sel.value.slice(6)+'/f5c542'})});
        });
      });
    });
  },1200);
})();

/* Hide products on homepage only */
setInterval(function(){
  var home = location.pathname==='/' ;
  document.querySelectorAll('.product-card').forEach(function(c){
    var sec=c.closest('section');
    if(sec) sec.style.display=home?'none':'';
  });
},800);

/* Real category buttons grid */
(function(){
  var cats=[
    ['netflix','netflix','نتفليكس'],['league-of-legends','leagueoflegends','ليج'],['valorant','valorant','فالورانت'],
    ['roblox','roblox','روبلوكس'],['pubg','pubg','ببجي'],['steam','steam','ستيم'],
    ['xbox','xboxlogo','إكس بوكس'],['cod','activision','كول أوف ديوتي'],['fifa','ea','فيفا'],['playstation','playstation','بلايستيشن'],['cod6','text:COD 6','كود 6'],['cod7','text:COD 7','كود 7'],['fortnite','fortnite','فورتنايت'],['minecraft','text:MC','ماين كرافت'],['free-fire','text:FF','فري فاير']
  ];
  function iconSrc(s){ return s==='xboxlogo' ? 'data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#f5c542"/><path d="M22 18 Q50 42 78 18 Q60 50 80 82 Q50 60 20 82 Q40 50 22 18" fill="#14100a"/></svg>') : s.indexOf('text:')===0 ? 'data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 60"><text x="60" y="40" font-size="28" font-weight="900" fill="#f5c542" text-anchor="middle" font-family="Arial">'+s.slice(5)+'</text></svg>') : s==='xboxbadge' ? 'data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="none" stroke="#f5c542" stroke-width="6"/><path d="M28 26 Q50 44 72 26 Q62 50 72 74 Q50 56 28 74 Q38 50 28 26" fill="#f5c542"/></svg>') : 'https://cdn.simpleicons.org/'+s+'/f5c542'; }
  setInterval(function(){
    if(location.pathname!=='/' && location.pathname!=='/categories') return;
    if(document.getElementById('ds-cat-grid')) return;
    var heads=[].slice.call(document.querySelectorAll('h2'));
    var h=heads.find(function(x){return /CATEGORY|الكاتيجري|الأقسام/i.test(x.textContent);});
    if(!h) return;
    var grid=document.createElement('div'); grid.id='ds-cat-grid';
    grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:16px;max-width:1100px;margin:24px auto;padding:0 16px';
    grid.innerHTML=cats.map(function(c){
      return '<a href="/store?category='+c[0]+'" title="'+c[2]+'" style="display:block;text-align:center;padding:22px 10px;border:4px solid #8a6a28;outline:2px solid rgba(245,197,66,.45);outline-offset:-9px;border-radius:18px;background:radial-gradient(ellipse at 50% 0%,rgba(255,214,110,.22),transparent 60%),repeating-linear-gradient(112deg,rgba(255,235,190,.06) 0 2px,transparent 2px 8px),linear-gradient(165deg,#4a3d27,#211809 60%,#382b14);box-shadow:inset 0 3px 0 rgba(255,225,150,.5),inset 0 -16px 28px rgba(0,0,0,.8),0 16px 30px -14px rgba(0,0,0,.95);cursor:pointer"><img src="'+iconSrc(c[1])+'" alt="'+c[2]+'" style="width:72px;height:72px;object-fit:contain;filter:drop-shadow(0 3px 0 rgba(0,0,0,.9))"></a>';
    }).join('');
    var sec=h.closest('section')||h.parentElement;
    sec.appendChild(grid);
  },1000);
})();

/* Hide old broken category panel icons, keep new grid */
setInterval(function(){
  document.querySelectorAll('.ds-brand-icon, .ds-saved-icon').forEach(function(img){
    var a=img.closest('a');
    if(!a || a.closest('#ds-cat-grid')) return;
    img.style.display='none';
  });
  document.querySelectorAll('img').forEach(function(img){
    if(img.complete && img.naturalWidth===0 && img.src.indexOf('simpleicons')>=0) img.style.display='none';
  });
},1000);

/* Only new category grid: hide old category cards */
setInterval(function(){
  var grid=document.getElementById('ds-cat-grid'); if(!grid) return;
  var sec=grid.closest('section'); if(!sec) return;
  sec.querySelectorAll(':scope > *:not(#ds-cat-grid)').forEach(function(el){
    if(el.querySelector('#ds-cat-grid')) return;
    if(/CATEGORY|الكاتيجري|الأقسام|BROWSE/i.test(el.textContent||'') && el.querySelectorAll('a').length===0) return;
    el.style.display='none';
  });
},1000);

/* Remove old category panel entirely */
setInterval(function(){
  document.querySelectorAll('.ds-brand-icon, .ds-saved-icon').forEach(function(img){
    if(img.closest('#ds-cat-grid')) return;
    var card=img.closest('a,article,div');
    if(card) card.style.display='none';
  });
},800);

/* Force category grid visible on homepage */
setInterval(function(){
  var grid=document.getElementById('ds-cat-grid'); if(!grid) return;
  grid.style.display='flex'; grid.style.visibility='visible'; grid.style.opacity='1';
  var p=grid.parentElement;
  while(p && p!==document.body){ if(p.style.display==='none') p.style.display=''; p=p.parentElement; }
},500);

/* Labels under category icons + heading */
setInterval(function(){
  var grid=document.getElementById('ds-cat-grid'); if(!grid||grid.dataset.labeled) return;
  grid.dataset.labeled='1';
  var h=document.createElement('h2'); h.textContent='تسوق حسب القسم';
  h.style.cssText='text-align:center;color:#f5c542;font-weight:900;margin:24px 0 8px;width:100%';
  grid.parentElement.insertBefore(h,grid);
  grid.querySelectorAll('a').forEach(function(a){
    var img=a.querySelector('img'); if(img) img.style.width='110px';
    var s=document.createElement('span'); s.textContent=a.title;
    s.style.cssText='display:block;color:#f5c542;font-weight:800;margin-top:6px;font-size:15px';
    a.appendChild(s);
  });
},800);
