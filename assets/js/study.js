/* PsyAtlas — «Обране» (bookmarks) and «Маршрути навчання» (learning paths: one article a day with ticks).
   Stored in localStorage "psy.study" (synced by account.js):
   { f: { articleId: { on: 1|0, t } },
     p: { pathId: { on: 1|0, s: startTime, d: { articleId: time | 0 }, t } } }
   A path day is done when ticked by hand (d = time) or when the article was read to the end after the path was started;
   d = 0 means the reader took the tick off by hand (wins over the reading rule). */
window.PSY = window.PSY || {};
(function () {
  var KEY = "psy.study";
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function words(n, f1, f2, f5) { var a = Math.abs(n) % 100, b = a % 10; if (a > 10 && a < 20) return f5; if (b > 1 && b < 5) return f2; if (b === 1) return f1; return f5; }
  function obj(v) { return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }
  var ID = /^[a-z0-9-]{1,60}$/;

  /* ---------- learning paths (article order = day order) ---------- */
  var PATHS = [
    { id: "osnovy", title: "Основи психології за 2 тижні", icon: "compass", tone: "blue", who: "Для тих, хто починає з нуля",
      about: "Найважливіше із загальної психології: що вивчає психологія, як працюють мозок, сприйняття, увага і пам'ять, як ми вчимося, що нами рухає, а наприкінці — перший погляд на особистість і на людину серед інших.",
      ids: ["what-is-psychology", "history", "brain", "perception", "attention", "memory", "thinking", "classical", "operant", "motivation", "emotions", "stress", "personality-intro", "social-intro"] },
    { id: "vikova-exam", title: "Перед іспитом з вікової психології", icon: "trophy", tone: "violet", who: "Для студентів",
      about: "Увесь розділ у порядку, зручному для підготовки: спершу предмет і методи, потім головні теорії (Піаже, Виготський, Еріксон, прихильність, моральний розвиток), далі — вікові періоди від народження до пізньої дорослості. Після кожної статті варто пройти її тест, а наприкінці — підсумковий тест розділу.",
      ids: ["intro", "methods", "periods", "piaget", "vygotsky", "erikson", "attachment", "moral", "ecological", "prenatal", "infancy", "toddler", "preschool", "school-age", "teen-body-brain", "teen-identity", "early-adult", "middle-adult", "late-adult", "death-grief"] },
    { id: "batky", title: "Для батьків", icon: "baby", tone: "peach", who: "Для батьків і тих, хто працює з дітьми",
      about: "Як розвивається дитина від вагітності до підліткового віку: прихильність, перші роки, мислення і спілкування, школа, моральні уявлення, підліткові зміни — і що відомо про РДУГ та аутизм.",
      ids: ["attachment", "prenatal", "infancy", "toddler", "preschool", "piaget", "vygotsky", "school-age", "moral", "teen-body-brain", "teen-identity", "neurodevelopmental"] },
    { id: "sebe", title: "Пізнати себе", icon: "user", tone: "mint", who: "Для всіх, кому цікаво, як влаштована особистість",
      about: "Що таке особистість і риси, що в ній від генів, як ми бачимо себе, звідки сила волі, як працюють емоції і стрес, чи можна змінитися і коли варто звернутися по допомогу.",
      ids: ["personality-intro", "traits", "biology-personality", "self-concept", "self-control", "strengths", "emotions", "stress", "personality-change", "mental-health"] },
    { id: "lyudy", title: "Люди навколо нас", icon: "people", tone: "rose", who: "Для тих, хто хоче краще розуміти інших",
      about: "Соціальна психологія в повсякденні: як ми пояснюємо чужі вчинки, звідки установки, як на нас впливають і чому ми підкоряємося групі, що зближує людей, коли ми допомагаємо, звідки упередження і як долати конфлікти.",
      ids: ["social-intro", "attribution", "attitudes", "persuasion", "conformity", "groups", "attraction", "prosocial", "prejudice", "conflict"] },
    { id: "zdorovya", title: "Психічне здоров'я: основи", icon: "heart", tone: "violet", who: "Щоб розуміти себе і близьких",
      about: "Що таке психічне здоров'я і розлад, як відрізнити звичайний стрес від проблеми, що відомо про тривогу, депресію, травму, залежності і розлади харчування — і які методи лікування справді допомагають. Статті пояснюють, але не ставлять діагнозу.",
      ids: ["mental-health", "stress", "clinical-intro", "anxiety", "mood", "ocd-trauma", "addiction", "eating", "psychotherapy", "biomedical"] },
    { id: "teorii", title: "Великі теорії психології", icon: "bulb", tone: "blue", who: "Для тих, хто любить історію ідей",
      about: "Головні школи і теорії, які змінили психологію: від перших лабораторій і психоаналізу до біхевіоризму, гуманістичного погляду і теорій розвитку.",
      ids: ["history", "psychoanalysis", "neo-freudians", "humanistic", "classical", "operant", "observational", "social-cognitive", "piaget", "vygotsky", "erikson"] }
  ];

  /* ---------- storage ---------- */
  function clean(raw) {
    raw = obj(raw);
    var f = {}, p = {}, rf = obj(raw.f), rp = obj(raw.p);
    Object.keys(rf).forEach(function (k) { var x = rf[k]; if (ID.test(k) && x && typeof x === "object") f[k] = { on: x.on ? 1 : 0, t: +x.t || 0 }; });
    Object.keys(rp).forEach(function (k) {
      var x = rp[k]; if (!ID.test(k) || !x || typeof x !== "object") return;
      var d = {}; Object.keys(obj(x.d)).forEach(function (a) { if (ID.test(a)) d[a] = +x.d[a] || 0; });
      p[k] = { on: x.on ? 1 : 0, s: +x.s || 0, d: d, t: +x.t || 0 };
    });
    return { f: f, p: p };
  }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  var D = clean(load());
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { /* storage full */ }
    document.dispatchEvent(new CustomEvent("psy:saved", { detail: { key: KEY } }));
  }
  document.addEventListener("psy:reloaded", function () { D = clean(load()); badge(); });

  /* ---------- articles ---------- */
  var ART = null;
  function arts() {
    if (ART) return ART;
    ART = {}; var i = 0;
    PSY.sections.forEach(function (sec) { if (sec.soon) return; (sec.groups || []).forEach(function (g) { (g.articles || []).forEach(function (m) { ART[m.id] = { sec: sec, group: g, meta: m, i: i++ }; }); }); });
    return ART;
  }
  function href(aid) { var e = arts()[aid]; return e ? "#/a/" + e.sec.id + "/" + aid : "#/"; }
  function title(aid) { var e = arts()[aid]; return e ? e.meta.title : aid; }
  function article(aid) { return (PSY.articles && PSY.articles[aid]) || null; }
  function minutes(aid) { var a = article(aid); return a && a.readMinutes ? a.readMinutes : 0; }
  function tile(icon, tone, size) { return '<span class="tile tone-' + tone + (size ? ' tile-' + size : '') + '">' + PSY.icon(icon) + '</span>'; }
  function day(t) { return new Date(t).toLocaleDateString("uk-UA", { day: "numeric", month: "long" }); }

  /* ---------- bookmarks ---------- */
  function isFav(aid) { return !!(D.f[aid] && D.f[aid].on); }
  function favList() { return Object.keys(D.f).filter(function (k) { return D.f[k].on && arts()[k]; }).sort(function (a, b) { return D.f[b].t - D.f[a].t; }); }
  function setFav(aid, on) { D.f[aid] = { on: on ? 1 : 0, t: Date.now() }; save(); badge(); }
  function badge() {
    var b = document.getElementById("favBadge"); if (!b) return;
    var n = favList().length; b.textContent = n; b.hidden = !n;
  }
  function favButton(aid) {
    var on = isFav(aid);
    return '<button class="ghost-btn sm fav-btn' + (on ? ' on' : '') + '" data-fav="' + esc(aid) + '" aria-pressed="' + on + '" title="' + (on ? 'Прибрати з обраного' : 'Зберегти статтю в обране') + '">' +
      PSY.icon("star") + '<span>' + (on ? 'В обраному' : 'В обране') + '</span></button>';
  }
  function refreshFavButtons(aid) {
    Array.prototype.forEach.call(document.querySelectorAll('.fav-btn[data-fav="' + aid + '"]'), function (b) {
      var tmp = document.createElement("div"); tmp.innerHTML = favButton(aid); b.replaceWith(tmp.firstChild);
    });
  }

  function renderFav(view) {
    var list = favList();
    var html = '<div class="page-head">' + tile("star", "peach", "lg") + '<div><h1>Обране</h1><p class="muted">Статті, які ви зберегли, щоб повернутися до них пізніше. Зірочка «В обране» є на початку кожної статті.</p></div></div>';
    if (!list.length) {
      html += '<div class="st-empty">' + PSY.icon("star") + '<p>Тут поки порожньо. Відкрийте будь-яку статтю і натисніть <b>«В обране»</b> під її назвою — стаття з\'явиться в цьому списку.</p></div>';
    } else {
      html += '<p class="muted st-count">' + list.length + ' ' + words(list.length, "стаття", "статті", "статей") + ' · спершу збережені останніми</p><div class="st-list">';
      list.forEach(function (aid) {
        var e = arts()[aid], a = article(aid), read = PSY.progress.isRead(aid), q = PSY.progress.quiz(aid);
        html += '<div class="st-item"><a class="st-main" href="' + href(aid) + '">' +
          '<small class="muted">' + esc(e.sec.title) + ' · ' + esc(e.group.title) + '</small><b>' + esc(e.meta.title) + '</b>' +
          (a ? '<span class="st-lead">' + esc(a.lead) + '</span>' : '') +
          '<span class="st-meta">' + (minutes(aid) ? PSY.icon("clock") + minutes(aid) + ' хв' : '') +
          (read ? '<span class="st-ok">' + PSY.icon("check") + 'Прочитано</span>' : '') + (q ? '<span>' + PSY.icon("quiz") + q.best + '%</span>' : '') +
          '<span class="muted">збережено ' + day(D.f[aid].t) + '</span></span></a>' +
          '<button class="icon-btn st-remove" data-unfav="' + esc(aid) + '" title="Прибрати з обраного" aria-label="Прибрати з обраного">' + PSY.icon("close") + '</button></div>';
      });
      html += '</div>';
    }
    view.innerHTML = html;
    current = function () { renderFav(view); };
  }

  /* ---------- paths ---------- */
  function pathById(id) { return PATHS.find(function (p) { return p.id === id; }) || null; }
  function readTime(aid) { return PSY.progress.readTime ? PSY.progress.readTime(aid) : 0; }
  function state(p) {
    var st = D.p[p.id], started = !!(st && st.on), done = {}, n = 0, next = null;
    p.ids.forEach(function (aid) {
      var ok = false;
      if (started) {
        var d = st.d[aid];
        ok = d > 0 || (d !== 0 && readTime(aid) >= st.s);
      }
      if (ok) { done[aid] = 1; n++; } else if (!next && started) next = aid;
    });
    return { started: started, st: st, done: done, n: n, total: p.ids.length, next: next, finished: started && n === p.ids.length };
  }
  function startPath(id) { D.p[id] = { on: 1, s: Date.now(), d: {}, t: Date.now() }; save(); }
  function stopPath(id) { var st = D.p[id]; if (st) { st.on = 0; st.t = Date.now(); save(); } }
  function tick(id, aid) {
    var p = pathById(id), st = D.p[id]; if (!p || !st || !st.on) return;
    var s = state(p);
    st.d[aid] = s.done[aid] ? 0 : Date.now(); st.t = Date.now(); save();
  }
  function meter(n, total) { return '<div class="meter"><span style="width:' + Math.round(n / total * 100) + '%"></span></div>'; }
  function finishDate(s) {
    var left = s.total - s.n; if (!left) return "";
    var t = new Date(); t.setDate(t.getDate() + left - 1);
    return day(t.getTime());
  }

  function renderPaths(view) {
    var html = '<div class="page-head">' + tile("compass", "blue", "lg") + '<div><h1>Маршрути навчання</h1><p class="muted">Готові добірки статей у продуманому порядку: одна стаття на день. ' +
      'Відмітка ставиться сама, коли ви дочитали статтю до кінця, або вручну. Можна вести кілька маршрутів одночасно.</p></div></div><div class="st-paths">';
    PATHS.forEach(function (p) {
      var s = state(p), mins = p.ids.reduce(function (a, id) { return a + minutes(id); }, 0);
      html += '<a class="st-path" href="#/path/' + p.id + '"><div class="st-path-top">' + tile(p.icon, p.tone) +
        (s.finished ? '<span class="status read">' + PSY.icon("check") + 'Пройдено</span>' : s.started ? '<span class="status started">День ' + (p.ids.indexOf(s.next) + 1) + ' з ' + s.total + '</span>' : '') + '</div>' +
        '<h3>' + esc(p.title) + '</h3><small class="muted">' + esc(p.who) + '</small><p>' + esc(p.about) + '</p>' +
        '<div class="st-path-meta">' + PSY.icon("book") + s.total + ' ' + words(s.total, "день", "дні", "днів") + (mins ? ' · ' + PSY.icon("clock") + 'близько ' + Math.round(mins / 60) + ' год читання' : '') + '</div>' +
        (s.started ? meter(s.n, s.total) : '') + '</a>';
    });
    view.innerHTML = html + '</div>';
    current = function () { renderPaths(view); };
  }

  function renderPath(view, id) {
    var p = pathById(id);
    if (!p) { view.innerHTML = '<div class="empty"><h1>Маршрут не знайдено</h1><a class="ghost-btn" href="#/paths">Усі маршрути</a></div>'; return false; }
    var s = state(p);
    var html = '<div class="page-head">' + tile(p.icon, p.tone, "lg") + '<div><h1>' + esc(p.title) + '</h1><p class="muted">' + esc(p.who) + '</p></div></div>' +
      '<p class="st-about">' + esc(p.about) + '</p><div class="st-path-head">';
    if (!s.started) {
      html += '<div><b>' + s.total + ' ' + words(s.total, "день", "дні", "днів") + '</b> — по одній статті на день. Почніть маршрут, і сайт вестиме відмітки: стаття позначається сама, коли ви дочитаєте її до кінця.</div>' +
        '<button class="primary-btn" data-pstart="' + p.id + '">' + PSY.icon("arrowRight") + 'Почати маршрут</button>';
    } else {
      html += '<div class="st-prog"><b>' + (s.finished ? 'Маршрут пройдено!' : 'Пройдено ' + s.n + ' з ' + s.total) + '</b>' + meter(s.n, s.total) +
        '<small class="muted">Розпочато ' + day(s.st.s) + (s.finished ? '' : ' · якщо читати щодня, завершите ' + finishDate(s)) + '</small></div>' +
        (s.next ? '<a class="primary-btn" href="' + href(s.next) + '">' + PSY.icon("book") + 'Сьогодні: ' + esc(title(s.next)) + '</a>' : '') +
        '<div class="st-path-btns"><button class="ghost-btn sm" data-prestart="' + p.id + '">' + PSY.icon("refresh") + 'Почати заново</button>' +
        '<button class="ghost-btn sm" data-pstop="' + p.id + '">' + PSY.icon("stop") + 'Зупинити</button></div>';
    }
    html += '</div><ol class="st-days">';
    p.ids.forEach(function (aid, i) {
      var ok = !!s.done[aid], today = aid === s.next, a = article(aid), e = arts()[aid];
      html += '<li class="st-day' + (ok ? ' done' : '') + (today ? ' today' : '') + '">' +
        (s.started ? '<button class="st-tick" data-ptick="' + p.id + '" data-aid="' + aid + '" aria-pressed="' + ok + '" title="' + (ok ? 'Зняти відмітку' : 'Позначити пройденим') + '" aria-label="' + (ok ? 'Зняти відмітку' : 'Позначити пройденим') + '">' + (ok ? PSY.icon("check") : '') + '</button>' : '<span class="st-tick off"></span>') +
        '<div class="st-day-n">День ' + (i + 1) + (today ? '<span class="st-today">Сьогодні</span>' : '') + '</div>' +
        '<a href="' + href(aid) + '"><b>' + esc(title(aid)) + '</b><small class="muted">' + (e ? esc(e.sec.title) : '') + (minutes(aid) ? ' · ' + minutes(aid) + ' хв' : '') + '</small>' +
        (a && today ? '<span class="st-lead">' + esc(a.lead) + '</span>' : '') + '</a></li>';
    });
    view.innerHTML = html + '</ol>';
    current = function () { renderPath(view, id); };
    return true;
  }

  /* block under an article that belongs to a started path */
  function articleBlock(aid) {
    var out = "";
    blockSig = "";
    PATHS.forEach(function (p) {
      var i = p.ids.indexOf(aid); if (i < 0) return;
      var s = state(p); if (!s.started) return;
      var ok = !!s.done[aid], nextAid = s.next && s.next !== aid ? s.next : null;
      out += '<section class="cards-cta st-cta" data-pblock="' + p.id + '">' + tile(p.icon, p.tone, "lg") +
        '<div><h2>Маршрут «' + esc(p.title) + '»</h2><p>День ' + (i + 1) + ' з ' + s.total + '. ' +
        (ok ? 'Цю статтю позначено пройденою.' : 'Стаття позначиться сама, коли ви дочитаєте її до кінця, або позначте вручну.') +
        ' Пройдено ' + s.n + ' з ' + s.total + '.</p></div><div class="st-cta-btns">' +
        '<button class="' + (ok ? 'ghost-btn' : 'primary-btn') + '" data-ptick="' + p.id + '" data-aid="' + aid + '">' + PSY.icon("check") + (ok ? 'Пройдено' : 'Позначити пройденою') + '</button>' +
        (ok && nextAid ? '<a class="ghost-btn" href="' + href(nextAid) + '">Далі: ' + esc(title(nextAid)) + PSY.icon("arrowRight") + '</a>' : '<a class="ghost-btn" href="#/path/' + p.id + '">До маршруту</a>') +
        '</div></section>';
    });
    blockSig = out;
    return out;
  }
  function refreshArticleBlocks(aid) {
    Array.prototype.forEach.call(document.querySelectorAll("[data-pblock]"), function (b) { b.remove(); });
    var body = document.getElementById("articleBody"); if (!body) return;
    var html = articleBlock(aid); if (!html) return;
    body.insertAdjacentHTML("afterend", html);
  }

  /* home: started paths with today's article, or an invitation */
  function homeBlock(activeOnly) {
    var active = PATHS.map(function (p) { return { p: p, s: state(p) }; }).filter(function (x) { return x.s.started && !x.s.finished; })
      .sort(function (a, b) { return (b.s.st.t || 0) - (a.s.st.t || 0); }).slice(0, 2);
    if (!active.length) {
      if (activeOnly) return '';
      return '<a class="tests-home st-home" href="#/paths">' + tile("compass", "blue", "lg") +
        '<div><h3>Маршрути навчання</h3><p>' + PATHS.length + ' готових добірок: «Основи психології за 2 тижні», «Перед іспитом з вікової психології», «Для батьків» та інші. По одній статті на день, з відмітками «пройдено».</p></div>' +
        '<span class="primary-btn">Обрати маршрут' + PSY.icon("arrowRight") + '</span></a>';
    }
    return '<div class="st-home-list">' + active.map(function (x) {
      return '<div class="tests-home st-home">' + tile(x.p.icon, x.p.tone, "lg") +
        '<div><h3><a href="#/path/' + x.p.id + '">' + esc(x.p.title) + '</a></h3><p>День ' + (x.p.ids.indexOf(x.s.next) + 1) + ' з ' + x.s.total + ' · пройдено ' + x.s.n + ' · сьогодні: <b>' + esc(title(x.s.next)) + '</b></p>' + meter(x.s.n, x.s.total) + '</div>' +
        '<a class="primary-btn" href="' + href(x.s.next) + '">Читати' + PSY.icon("arrowRight") + '</a></div>';
    }).join("") + '<a class="st-home-all" href="#/paths">Усі маршрути</a></div>';
  }

  /* ---------- clicks ---------- */
  var current = null;
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-fav],[data-unfav],[data-pstart],[data-prestart],[data-pstop],[data-ptick]");
    if (!t) return;
    e.preventDefault();
    if (t.hasAttribute("data-fav")) { var a = t.getAttribute("data-fav"); setFav(a, !isFav(a)); refreshFavButtons(a); return; }
    if (t.hasAttribute("data-unfav")) { setFav(t.getAttribute("data-unfav"), false); if (current) current(); return; }
    if (t.hasAttribute("data-pstart")) { startPath(t.getAttribute("data-pstart")); if (current) current(); return; }
    if (t.hasAttribute("data-prestart")) {
      if (!window.confirm("Почати маршрут заново? Усі відмітки цього маршруту буде знято.")) return;
      startPath(t.getAttribute("data-prestart")); if (current) current(); return;
    }
    if (t.hasAttribute("data-pstop")) {
      if (!window.confirm("Зупинити маршрут? Його можна буде почати знову пізніше.")) return;
      stopPath(t.getAttribute("data-pstop")); if (current) current(); return;
    }
    if (t.hasAttribute("data-ptick")) {
      var aid = t.getAttribute("data-aid");
      tick(t.getAttribute("data-ptick"), aid);
      if (t.closest("[data-pblock]")) refreshArticleBlocks(aid); else if (current) current();
    }
  });
  /* the article was read to the end while its block is on screen: show the new state (only when it changed;
     reading position is saved in the same key while scrolling) */
  var blockSig = "";
  document.addEventListener("psy:saved", function (e) {
    if (!e.detail || e.detail.key !== "psy.progress" || !document.querySelector("[data-pblock]")) return;
    var m = location.hash.match(/^#\/a\/[^/]+\/([a-z0-9-]+)/); if (!m) return;
    var html = articleBlock(m[1]); if (html === blockSig) return;
    blockSig = html; refreshArticleBlocks(m[1]);
  });

  function stop() { current = null; }
  badge();

  PSY.Study = { paths: PATHS, renderFav: renderFav, renderPaths: renderPaths, renderPath: renderPath, favButton: favButton,
    articleBlock: articleBlock, homeBlock: homeBlock, stop: stop, badge: badge, _data: function () { return D; } };
})();
