/* PsyAtlas — flashcards with spaced repetition.
   Cards: glossary terms (term -> meaning, optionally meaning -> term) and test questions answered wrongly.
   Each card returns when it is about to be forgotten: the gap grows after every successful recall.
   Stored in localStorage "psy.cards" (synced with the account by account.js):
   { c: { id: { a: articleId, due: day, iv: days, ef: ease, n: reviews, l: lapses, st: "new"|"learn"|"rev", t: changedMs, add: addedMs, k?: question text, del?: 1 } },
     cfg: { np: new per day, rev: reverse cards, t }, log: { day: { r: ratings, n: new cards seen } } } */
window.PSY = window.PSY || {};
(function () {
  var KEY = "psy.cards", REV_LIMIT = 100, MASTER = 21;
  function $(s, r) { return (r || document).querySelector(s); }
  function each(l, f) { Array.prototype.forEach.call(l, f); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function words(n, f1, f2, f5) { var a = Math.abs(n) % 100, b = a % 10; if (a > 10 && a < 20) return f5; if (b > 1 && b < 5) return f2; if (b === 1) return f1; return f5; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function obj(v) { return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }
  /* local calendar day as a number, so "today" changes at local midnight */
  function today() { var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); }

  function clean(raw) {
    raw = obj(raw);
    var c = {}, rc = obj(raw.c);
    Object.keys(rc).forEach(function (id) {
      var x = rc[id];
      if (!x || typeof x !== "object" || !/^(t|r|q|s):[a-z0-9:-]{1,80}$/.test(id)) return;
      if (x.del) { c[id] = { del: 1, t: +x.t || 0 }; return; }
      c[id] = { a: typeof x.a === "string" ? x.a : "", due: isFinite(x.due) ? +x.due : today(), iv: isFinite(x.iv) ? Math.max(0, +x.iv) : 0,
        ef: isFinite(x.ef) ? Math.min(3.2, Math.max(1.3, +x.ef)) : 2.5, n: +x.n || 0, l: +x.l || 0,
        st: x.st === "rev" || x.st === "learn" ? x.st : "new", t: +x.t || 0, add: +x.add || 0 };
      if (typeof x.k === "string") c[id].k = x.k.slice(0, 80);
    });
    var cfg = obj(raw.cfg), log = {}, rl = obj(raw.log);
    Object.keys(rl).forEach(function (d) { if (/^\d+$/.test(d)) log[d] = { r: +obj(rl[d]).r || 0, n: +obj(rl[d]).n || 0 }; });
    return { c: c, cfg: { np: [10, 15, 20, 30].indexOf(+cfg.np) >= 0 ? +cfg.np : 15, rev: !!cfg.rev, t: +cfg.t || 0 }, log: log };
  }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  var D = clean(load());
  function save() {
    var cut = today() - 400;                                  // keep a bit more than a year of the daily log
    Object.keys(D.log).forEach(function (d) { if (+d < cut) delete D.log[d]; });
    try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { /* storage full */ }
    document.dispatchEvent(new CustomEvent("psy:saved", { detail: { key: KEY } }));
    badge();
  }
  document.addEventListener("psy:reloaded", function () { D = clean(load()); badge(); });

  /* ---------- what a card shows ---------- */
  var ART = null;
  function arts() {
    if (ART) return ART;
    ART = {}; var i = 0;
    PSY.sections.forEach(function (sec) { if (sec.soon) return; (sec.groups || []).forEach(function (g) { (g.articles || []).forEach(function (m) { ART[m.id] = { sec: sec, group: g, meta: m, i: i++ }; }); }); });
    return ART;
  }
  function artHref(aid) { var e = arts()[aid]; return e ? "#/a/" + e.sec.id + "/" + aid : "#/"; }
  function gl(k) { return PSY.glossaryData && Object.prototype.hasOwnProperty.call(PSY.glossaryData, k) ? PSY.glossaryData[k] : null; }
  function question(id, x) {                                   // the test question behind a card (found again by its text if the order changed)
    var p = id.split(":"), a = PSY.articles && PSY.articles[p[1]], idx = +p[2];
    if (!a || !a.quiz) return null;
    var q = a.quiz[idx];
    if (q && (!x || !x.k || q.q.slice(0, 80) === x.k)) return q;
    if (x && x.k) for (var i = 0; i < a.quiz.length; i++) if (a.quiz[i].q.slice(0, 80) === x.k) return a.quiz[i];
    return null;
  }
  function valid(id) {
    var x = D.c[id]; if (!x || x.del) return false;
    var p = id.split(":");
    if (p[0] === "q") return !!question(id, x);
    if (p[0] === "s") return !!(PSY.Applied && PSY.Applied.situation(p[1]));
    return !!gl(p[1]);
  }
  function mask(text, term) {                                  // hide the term itself in its explanation (reverse cards)
    var base = term.replace(/[«»"()]/g, "").split(/\s+/).filter(function (w) { return w.length > 3; });
    var out = text;
    base.forEach(function (w) {
      var stem = w.slice(0, Math.max(4, w.length - 2)).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      out = out.replace(new RegExp("(^|[^А-Яа-яҐЄІЇґєії'A-Za-z])(" + stem + "[А-Яа-яҐЄІЇґєії'’A-Za-z-]*)", "gi"), "$1…");
    });
    return out;
  }
  function view(id) {
    var x = D.c[id], p = id.split(":"), e = arts()[x.a], topic = e ? e.group.title : "", aTitle = e ? e.meta.title : "";
    var link = e ? '<a class="cd-link" href="' + artHref(x.a) + '">' + PSY.icon("book") + esc(aTitle) + '</a>' : "";
    if (p[0] === "s") {
      var s = PSY.Applied.situation(p[1]);
      return { kind: "Ситуація з життя", topic: topic,
        front: '<p class="cd-case-t">' + esc(s.title) + '</p><p class="cd-case">' + esc(s.text) + '</p><p class="cd-q">' + esc(s.q) + '</p><ol class="cd-opts">' + s.options.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join("") + '</ol><p class="cd-hint">Згадайте правильну відповідь</p>',
        back: '<p class="cd-ans">' + PSY.icon("check") + esc(s.options[s.answer]) + '</p><p class="cd-def">' + esc(s.explain) + '</p>' + link };
    }
    if (p[0] === "q") {
      var q = question(id, x);
      return { kind: "Питання, у якому ви помилилися", topic: topic,
        front: '<p class="cd-q">' + esc(q.q) + '</p><ol class="cd-opts">' + q.options.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join("") + '</ol><p class="cd-hint">Згадайте правильну відповідь</p>',
        back: '<p class="cd-ans">' + PSY.icon("check") + esc(q.options[q.answer]) + '</p>' + (q.explain ? '<p class="cd-def">' + esc(q.explain) + '</p>' : '') + link };
    }
    var g = gl(p[1]), ex = g.ex && (g.ex[x.a] || g.ex[Object.keys(g.ex)[0]]);
    var more = (ex ? '<p class="cd-ex"><b>Приклад' + (g.ex[x.a] && aTitle ? ' зі статті' : '') + ':</b> ' + esc(ex) + '</p>' : '') +
      '<div class="cd-links">' + link + '<a class="cd-link" href="#/glossary?t=' + encodeURIComponent(p[1]) + '">' + PSY.icon("glossary") + 'У словнику</a></div>';
    if (p[0] === "r") return { kind: "Який це термін?", topic: topic,
      front: '<p class="cd-def big">' + esc(mask(g.def, g.term)) + '</p><p class="cd-hint">Згадайте термін</p>',
      back: '<p class="cd-term">' + esc(g.term) + '</p>' + more };
    return { kind: "Термін", topic: topic,
      front: '<p class="cd-term">' + esc(g.term) + '</p><p class="cd-hint">Згадайте, що він означає</p>',
      back: '<p class="cd-def">' + esc(g.def) + '</p>' + more };
  }

  /* ---------- adding and removing ---------- */
  function termsOf(aid) {                                      // terms marked in the article text
    var a = PSY.articles && PSY.articles[aid], out = [], seen = {};
    if (!a || !a.body) return out;
    var re = /<dfn data-t="([^"]+)"/g, m;
    while ((m = re.exec(a.body))) if (!seen[m[1]] && gl(m[1])) { seen[m[1]] = 1; out.push(m[1]); }
    return out;
  }
  function has(id) { return !!(D.c[id] && !D.c[id].del); }
  function fresh(aid, extra) { var now = Date.now(); return Object.assign({ a: aid, due: today(), iv: 0, ef: 2.5, n: 0, l: 0, st: "new", t: now, add: now }, extra || {}); }
  function addTerms(aids, noSave) {
    var added = 0;
    aids.forEach(function (aid) {
      termsOf(aid).forEach(function (k) {
        if (!has("t:" + k)) { D.c["t:" + k] = fresh(aid); added++; }
        if (D.cfg.rev && !has("r:" + k)) { D.c["r:" + k] = fresh(aid); added++; }
      });
    });
    if (added && !noSave) save();
    return added;
  }
  function countIn(aids) {
    var total = 0, inside = 0, seen = {};
    aids.forEach(function (aid) { termsOf(aid).forEach(function (k) { if (seen[k]) return; seen[k] = 1; total++; if (has("t:" + k)) inside++; }); });
    return { total: total, inside: inside };
  }
  /* a wrong answer in a test: new card, or an old one goes back to the start */
  function addMistake(qid) {
    if (/^s:/.test(String(qid))) {                             // a situation answered wrongly
      var sid = String(qid).slice(2), s = PSY.Applied && PSY.Applied.situation(sid), y = D.c[qid];
      if (!s) return false;
      if (y && !y.del) Object.assign(y, { iv: 0, st: "learn", due: today() + 1, l: y.st === "new" ? y.l : y.l + 1, ef: y.st === "new" ? y.ef : Math.max(1.3, y.ef - 0.2), t: Date.now() });
      else D.c[qid] = fresh(s.aid, { st: "learn", due: today() + 1 });
      return true;
    }
    var p = String(qid || "").split(":"), a = PSY.articles && PSY.articles[p[0]], idx = +p[1];
    if (!a || !a.quiz || !a.quiz[idx]) return false;
    var id = "q:" + p[0] + ":" + idx, x = D.c[id], k = a.quiz[idx].q.slice(0, 80);
    /* the right answer was just shown in the review, so the first repeat is tomorrow, outside the daily limit for new cards */
    if (x && !x.del) Object.assign(x, { iv: 0, st: "learn", due: today() + 1, l: x.st === "new" ? x.l : x.l + 1, ef: x.st === "new" ? x.ef : Math.max(1.3, x.ef - 0.2), t: Date.now(), k: k });
    else D.c[id] = fresh(p[0], { k: k, st: "learn", due: today() + 1 });
    return true;
  }
  function remove(id) { D.c[id] = { del: 1, t: Date.now() }; save(); }

  /* ---------- the schedule ---------- */
  function fuzz(iv) { return iv < 5 ? iv : Math.round(iv * (0.95 + Math.random() * 0.1)); }
  /* grade: 0 = not recalled, 1 = hard, 2 = good, 3 = easy. Returns the new state without saving. */
  function next(x, grade, noFuzz) {
    var y = Object.assign({}, x), t = today();
    if (grade === 0) {
      if (x.st === "rev") { y.l = x.l + 1; y.ef = Math.max(1.3, x.ef - 0.2); }
      y.iv = 0; y.st = "learn"; y.due = t;
      return y;
    }
    var iv;
    if (x.st === "new") iv = [0, 1, 2, 4][grade];
    else if (x.st === "learn") iv = [0, 1, 1, 3][grade];
    else {
      var late = Math.max(0, t - x.due), base = x.iv + late * [0, 0.25, 0.5, 1][grade];
      if (grade === 1) { iv = Math.max(x.iv + 1, Math.round(base * 1.2)); y.ef = Math.max(1.3, x.ef - 0.15); }
      else if (grade === 2) iv = Math.max(x.iv + 1, Math.round(base * x.ef));
      else { iv = Math.max(x.iv + 2, Math.round(base * x.ef * 1.3)); y.ef = Math.min(3.2, x.ef + 0.15); }
    }
    iv = Math.min(365, noFuzz ? iv : fuzz(iv));
    y.iv = iv; y.st = "rev"; y.due = t + iv;
    return y;
  }
  function rate(id, grade) {
    var x = D.c[id]; if (!x || x.del) return;
    var t = today(), lg = D.log[t] = D.log[t] || { r: 0, n: 0 };
    lg.r++; if (x.st === "new") lg.n++;
    var y = next(x, grade);
    y.n = x.n + 1; y.t = Date.now();
    D.c[id] = y;
    save();
  }
  function label(days) {
    if (days <= 0) return "сьогодні";
    if (days < 14) return days + " д";
    if (days < 60) return Math.round(days / 7) + " тиж";
    if (days < 365) return Math.round(days / 30) + " міс";
    return "1 р";
  }

  /* what is waiting today: due reviews (limited) and new cards (limited), mixed */
  function live() { return Object.keys(D.c).filter(valid); }
  function plan() {
    var t = today(), lg = D.log[t] || { r: 0, n: 0 }, ids = live();
    var due = shuffle(ids.filter(function (id) { return D.c[id].st !== "new" && D.c[id].due <= t; }))
      .sort(function (a, b) { return (D.c[a].st === "learn" ? -1 : 0) - (D.c[b].st === "learn" ? -1 : 0); });
    var newOnes = ids.filter(function (id) { return D.c[id].st === "new"; }).sort(function (a, b) { return D.c[a].add - D.c[b].add || (a < b ? -1 : 1); });
    var revLeft = Math.max(0, REV_LIMIT - (lg.r - lg.n)), newLeft = Math.max(0, D.cfg.np - lg.n);
    return { due: due.slice(0, revLeft), dueAll: due.length, fresh: shuffle(newOnes.slice(0, newLeft)), freshAll: newOnes.length };
  }
  function todayCount() { var p = plan(); return p.due.length + p.fresh.length; }
  function badge() {
    var b = document.getElementById("cardsBadge"); if (!b) return;
    var n = Object.keys(D.c).length ? todayCount() : 0;
    b.textContent = n; b.hidden = !n;
    var s = document.getElementById("cardsBadgeSum"); if (s) { s.textContent = n; s.hidden = !n; }
  }
  function streak() {
    var t = today(), d = (D.log[t] && D.log[t].r) ? t : t - 1, n = 0;
    while (D.log[d] && D.log[d].r) { n++; d--; }
    return n;
  }

  /* ================= pages ================= */
  function ring(p) { return '<div class="ring cd-ring" style="--p:' + p + '"><span>' + p + '%</span></div>'; }
  function renderHome(el) {
    var ids = live(), p = plan(), t = today();
    var mastered = ids.filter(function (id) { return D.c[id].iv >= MASTER; }).length;
    var seen = ids.filter(function (id) { return D.c[id].st !== "new"; }).length, st = streak(), lg = D.log[t] || { r: 0, n: 0 };
    var nToday = p.due.length + p.fresh.length;
    var head = '<div class="page-head"><span class="tile tone-mint tile-lg">' + PSY.icon("layers") + '</span><div><h1>Повторення</h1>' +
      '<p>Картки з термінами і з питаннями, у яких ви помилилися. Кожна картка повертається тоді, коли починає забуватися: щоразу, коли ви її згадали, перерва зростає — від дня до місяців.</p></div></div>';
    var today_ = !ids.length ? '<section class="cd-empty">' + PSY.icon("layers") + '<div><h2>Карток поки немає</h2><p>Додайте терміни прочитаних статей — кнопкою під статтею або нижче на цій сторінці, за темами. Питання, у яких ви помилитеся в тестах, сайт додасть сам.</p></div></section>' :
      '<section class="cd-today"><div class="cd-today-main"><small class="muted">На сьогодні</small><b>' + nToday + '</b><span>' + words(nToday, "картка", "картки", "карток") +
      (nToday ? ': ' + [p.due.length ? p.due.length + ' на повторення' : '', p.fresh.length ? p.fresh.length + ' ' + words(p.fresh.length, "нова", "нові", "нових") : ''].filter(Boolean).join(', ') : '') + '</span>' +
      (nToday ? '<a class="primary-btn" href="#/cards/study">' + PSY.icon("eye") + 'Почати</a>' : '<p class="muted">На сьогодні все. ' + (p.freshAll ? 'Нові картки відкриються завтра (до ' + D.cfg.np + ' на день).' : '') + '</p>') + '</div>' +
      '<div class="cd-stats"><div><b>' + ids.length + '</b><span>' + words(ids.length, "картка", "картки", "карток") + ' усього</span></div>' +
      '<div><b>' + mastered + '</b><span>засвоєно</span></div><div><b>' + st + '</b><span>' + words(st, "день", "дні", "днів") + ' поспіль</span></div>' +
      '<div><b>' + lg.r + '</b><span>' + words(lg.r, "відповідь", "відповіді", "відповідей") + ' сьогодні</span></div></div></section>';
    var html = head + today_;
    if (ids.length) {
      /* next 7 days */
      var fc = []; for (var i = 0; i < 7; i++) fc.push(0);
      if (seen) {
      ids.forEach(function (id) { var x = D.c[id]; if (x.st === "new") return; var d = Math.max(0, x.due - t); if (d < 7) fc[d]++; });
      var mx = Math.max.apply(null, fc.concat([1])), dn = ["нд", "пн", "вт", "ср", "чт", "пт", "сб"];
      html += '<section class="cd-sec"><h2>Скільки карток чекає найближчими днями</h2><div class="cd-fc">' + fc.map(function (n, i) {
        var d = new Date(Date.now() + i * 86400000);
        return '<div class="cd-fcd"><small>' + n + '</small><span style="height:' + Math.round(n / mx * 100) + '%"></span><em>' + (i === 0 ? "сьогодні" : dn[d.getDay()]) + '</em></div>';
      }).join("") + '</div><p class="muted cd-note">Без нових карток. Повторень на день — не більше ' + REV_LIMIT + ': якщо назбиралося більше, решта переходить на наступні дні.</p></section>';
      }
      /* by topic */
      var byG = {};
      ids.forEach(function (id) { var e = arts()[D.c[id].a]; var g = e ? e.group : { id: "x", title: "Інше" }; var r = byG[g.id] = byG[g.id] || { g: g, n: 0, m: 0, s: e ? e.i : 999 }; r.n++; if (D.c[id].iv >= MASTER) r.m++; });
      html += '<section class="cd-sec"><h2>Засвоєння за темами</h2><div class="cd-topics">' + Object.keys(byG).map(function (k) { return byG[k]; }).sort(function (a, b) { return a.s - b.s; }).map(function (r) {
        var pct = Math.round(r.m / r.n * 100);
        return '<div class="cd-topic"><span>' + esc(r.g.title) + '</span><div class="meter"><span style="width:' + pct + '%"></span></div><small class="muted">' + r.m + ' з ' + r.n + '</small></div>';
      }).join("") + '</div><p class="muted cd-note">Засвоєна картка — та, що повертається не раніше ніж за 3 тижні.</p></section>';
      /* hardest */
      var hard = ids.filter(function (id) { return D.c[id].l > 0; }).sort(function (a, b) { return D.c[b].l - D.c[a].l; }).slice(0, 8);
      if (hard.length) html += '<section class="cd-sec"><h2>Найважчі картки</h2><ul class="cd-hard">' + hard.map(function (id) {
        var v = view(id), x = D.c[id], p2 = id.split(":"), title = p2[0] === "q" ? question(id, x).q : gl(p2[1]).term;
        return '<li><div><b>' + esc(title) + '</b><small class="muted">' + esc(v.kind) + ' · не згадали ' + x.l + ' ' + words(x.l, "раз", "рази", "разів") + '</small></div>' +
          '<a class="ghost-btn sm" href="' + artHref(x.a) + '">' + PSY.icon("book") + 'Перечитати</a><button class="icon-btn" data-del="' + esc(id) + '" title="Прибрати картку" aria-label="Прибрати картку">' + PSY.icon("trash") + '</button></li>';
      }).join("") + '</ul></section>';
    }
    /* add by topic */
    html += '<section class="cd-sec" id="cdAdd"><h2>Додати картки за темами</h2><p class="muted cd-note">Терміни, які пояснюються в статтях теми. Вони не з\'являться всі одразу: щодня додається не більше ' + D.cfg.np + ' нових.</p>' + addList() + '</section>';
    /* settings */
    html += '<section class="cd-sec"><h2>Налаштування</h2><div class="cd-set"><span>Нових карток на день</span><div class="seg" id="cdNp">' + [10, 15, 20, 30].map(function (n) {
      return '<button data-np="' + n + '"' + (D.cfg.np === n ? ' class="on"' : '') + '>' + n + '</button>'; }).join("") + '</div></div>' +
      '<label class="cd-set cd-check"><input type="checkbox" id="cdRev"' + (D.cfg.rev ? " checked" : "") + '><span>Також картки навпаки: за поясненням згадати термін. Складніше, але запам\'ятовується міцніше.</span></label>' +
      (ids.length ? '<div class="cd-set"><button class="ghost-btn danger sm" id="cdReset">' + PSY.icon("trash") + 'Видалити всі картки</button></div>' : '') + '</section>';
    el.innerHTML = html;
    bindAdd(el, function () { renderHome(el); });
    each(el.querySelectorAll("[data-del]"), function (b) { b.addEventListener("click", function () { remove(b.getAttribute("data-del")); renderHome(el); }); });
    each(el.querySelectorAll("#cdNp [data-np]"), function (b) { b.addEventListener("click", function () { D.cfg.np = +b.getAttribute("data-np"); D.cfg.t = Date.now(); save(); renderHome(el); }); });
    $("#cdRev", el).addEventListener("change", function (e) {
      D.cfg.rev = e.target.checked; D.cfg.t = Date.now();
      Object.keys(D.c).forEach(function (id) {
        if (id.indexOf("t:") !== 0 || D.c[id].del) return;
        var r = "r:" + id.slice(2);
        if (D.cfg.rev && !has(r)) D.c[r] = fresh(D.c[id].a);
        if (!D.cfg.rev && has(r) && D.c[r].st === "new") D.c[r] = { del: 1, t: Date.now() };
      });
      save(); renderHome(el);
    });
    var rs = $("#cdReset", el);
    if (rs) rs.addEventListener("click", function () {
      if (!confirm("Видалити всі картки разом з історією повторень? Це не можна скасувати.")) return;
      var now = Date.now(); Object.keys(D.c).forEach(function (id) { D.c[id] = { del: 1, t: now }; }); D.log = {}; save(); renderHome(el);
    });
  }
  function addList() {
    return PSY.sections.filter(function (s) { return !s.soon; }).map(function (sec) {
      return '<h3 class="cd-sech">' + esc(sec.title) + '</h3><div class="cd-groups">' + sec.groups.map(function (g) {
        var aids = g.articles.map(function (m) { return m.id; }), c = countIn(aids);
        return '<details class="cd-group"><summary><span class="cd-gt"><b>' + esc(g.title) + '</b><small class="muted">' + c.total + ' ' + words(c.total, "термін", "терміни", "термінів") + ' · у повторенні ' + c.inside + '</small></span>' +
          (c.inside < c.total ? '<button class="ghost-btn sm" data-add="' + aids.join(",") + '">' + PSY.icon("plus") + 'Додати ' + (c.total - c.inside) + '</button>' : '<span class="cd-done">' + PSY.icon("check") + 'Усі додано</span>') + '</summary>' +
          '<ul>' + g.articles.map(function (m) {
            var ca = countIn([m.id]);
            return '<li><span>' + esc(m.title) + ' <small class="muted">' + ca.inside + ' з ' + ca.total + '</small></span>' +
              (ca.inside < ca.total ? '<button class="ghost-btn sm" data-add="' + m.id + '">' + PSY.icon("plus") + 'Додати ' + (ca.total - ca.inside) + '</button>' : '<span class="cd-done">' + PSY.icon("check") + '</span>') + '</li>';
          }).join("") + '</ul></details>';
      }).join("") + '</div>';
    }).join("");
  }
  function bindAdd(el, again) {
    each(el.querySelectorAll("[data-add]"), function (b) {
      b.addEventListener("click", function (e) {
        e.preventDefault(); e.stopPropagation();
        var open = []; each(el.querySelectorAll("details.cd-group[open]"), function (d, i) { open.push(Array.prototype.indexOf.call(el.querySelectorAll("details.cd-group"), d)); });
        var n = addTerms(b.getAttribute("data-add").split(","));
        PSY.toast(n ? "Додано " + n + " " + words(n, "картку", "картки", "карток") + " до повторення" : "Ці терміни вже в повторенні");
        var y = window.scrollY; again(); window.scrollTo(0, y);
        var all = el.querySelectorAll("details.cd-group"); open.forEach(function (i) { if (all[i]) all[i].open = true; });
      });
    });
  }

  /* ---------- the session ---------- */
  var keyH = null;
  function stop() { if (keyH) { document.removeEventListener("keydown", keyH); keyH = null; } }
  function renderStudy(el) {
    stop();
    var p = plan(), q = [], dueQ = p.due.slice(), newQ = p.fresh.slice();
    while (dueQ.length || newQ.length) {                       // one new card after every two reviews
      if (dueQ.length) q.push(dueQ.shift());
      if (dueQ.length) q.push(dueQ.shift());
      if (newQ.length) q.push(newQ.shift());
    }
    var total = q.length, done = 0, again = 0, seenIds = {}, cur = null, shown = false, t0 = 0;
    if (!total) { location.replace("#/cards"); return; }
    function draw() {
      cur = q.shift(); shown = false;
      if (!cur) return finish();
      if (!valid(cur)) return draw();
      var v = view(cur), x = D.c[cur];
      el.innerHTML = '<div class="cd-page"><div class="cd-top"><a class="ghost-btn sm" href="#/cards">' + PSY.icon("arrowLeft") + 'Завершити</a>' +
        '<span class="muted">' + done + ' з ' + total + (again ? ' · повторно ' + again : '') + '</span></div>' +
        '<div class="quiz-bar"><span style="width:' + Math.round(done / Math.max(1, total) * 100) + '%"></span></div>' +
        '<article class="cd-card"><div class="cd-meta"><span class="cd-kind">' + esc(v.kind) + (x.st === "new" ? ' · нова' : '') + '</span><span class="muted">' + esc(v.topic) + '</span></div>' +
        '<div class="cd-front">' + v.front + '</div><div class="cd-back" hidden>' + v.back + '</div></article>' +
        '<div class="cd-actions" id="cdAct"><button class="primary-btn cd-show" id="cdShow">Показати відповідь <kbd>пробіл</kbd></button></div>' +
        '<div class="cd-foot"><button class="cd-remove" id="cdRm">' + PSY.icon("trash") + 'Прибрати цю картку</button></div></div>';
      t0 = Date.now();
      $("#cdShow", el).addEventListener("click", show);
      $("#cdRm", el).addEventListener("click", function () { if (confirm("Прибрати цю картку з повторення?")) { remove(cur); total = Math.max(done, total - 1); draw(); } });
    }
    function show() {
      if (shown || Date.now() - t0 < 200) return;
      shown = true;
      $(".cd-back", el).hidden = false; $(".cd-card", el).classList.add("open");
      var x = D.c[cur], names = ["Не згадав", "Важко", "Добре", "Легко"];
      $("#cdAct", el).innerHTML = '<div class="cd-grades">' + names.map(function (n, g) {
        var y = next(x, g, true);
        return '<button class="cd-g g' + g + '" data-g="' + g + '"><b>' + n + '</b><small>' + (g === 0 ? "ще раз сьогодні" : label(y.iv)) + '</small><kbd>' + (g + 1) + '</kbd></button>';
      }).join("") + '</div>';
      each(el.querySelectorAll(".cd-g"), function (b) { b.addEventListener("click", function () { grade(+b.getAttribute("data-g")); }); });
    }
    function grade(g) {
      if (!shown) return;
      rate(cur, g);
      if (!seenIds[cur]) { seenIds[cur] = 1; done++; }
      if (g === 0) { again++; q.splice(Math.min(q.length, 3), 0, cur); }      // comes back in a few cards
      draw();
    }
    function finish() {
      stop();
      var tomorrow = live().filter(function (id) { return D.c[id].st !== "new" && D.c[id].due === today() + 1; }).length;
      el.innerHTML = '<div class="cd-page cd-end">' + PSY.icon("trophy") + '<h1>На сьогодні все!</h1>' +
        '<p>Пройдено ' + done + ' ' + words(done, "картку", "картки", "карток") + (again ? ', ' + again + ' ' + words(again, "раз", "рази", "разів") + ' повторювали одразу, бо не згадали' : '') + '.</p>' +
        '<p class="muted">Завтра чекатиме ' + tomorrow + ' ' + words(tomorrow, "картка", "картки", "карток") + ' на повторення' + (plan().freshAll ? ' і кілька нових' : '') + '. Найкраще повертатися щодня — навіть 5 хвилин дають більше, ніж година раз на тиждень.</p>' +
        '<div class="dm-btns center"><a class="primary-btn" href="#/cards">' + PSY.icon("layers") + 'До повторення</a></div></div>';
    }
    keyH = function (e) {
      if (e.target.closest && e.target.closest("input, textarea, [contenteditable]")) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (!shown && (e.key === " " || e.key === "Enter")) { e.preventDefault(); show(); }
      else if (shown && /^[1-4]$/.test(e.key)) { e.preventDefault(); grade(+e.key - 1); }
    };
    document.addEventListener("keydown", keyH);
    draw();
  }

  /* ---------- block under an article ---------- */
  function articleBlock(aid) {
    var c = countIn([aid]); if (!c.total) return "";
    var left = c.total - c.inside;
    return '<section class="cards-cta" id="cardsCta">' + '<span class="tile tone-mint tile-lg">' + PSY.icon("layers") + '</span><div><h2>Картки для повторення</h2><p>' +
      (left ? (c.inside ? 'У повторенні ' + c.inside + ' з ' + c.total + ' термінів статті.' : c.total + ' ' + words(c.total, "термін", "терміни", "термінів") + ' цієї статті.') + ' Додайте їх — і сайт нагадуватиме повторити кожен саме тоді, коли він почне забуватися.' :
        'Усі ' + c.total + ' ' + words(c.total, "термін", "терміни", "термінів") + ' статті вже в повторенні.') + '</p></div>' +
      (left ? '<button class="primary-btn" data-cards-add="' + aid + '">' + PSY.icon("plus") + 'Додати ' + left + ' ' + words(left, "картку", "картки", "карток") + '</button>' :
        '<a class="ghost-btn" href="#/cards">' + PSY.icon("layers") + 'До повторення</a>') + '</section>';
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-cards-add]"); if (!b) return;
    var aid = b.getAttribute("data-cards-add"), n = addTerms([aid]);
    PSY.toast(n ? "Додано " + n + " " + words(n, "картку", "картки", "карток") + ". Перші нові з'являться в «Повторенні» сьогодні" : "Ці терміни вже в повторенні");
    var box = document.getElementById("cardsCta"); if (box) box.outerHTML = articleBlock(aid);
  });

  /* card on the home page */
  function homeBlock() {
    var ids = live();
    if (!ids.length) return '<a class="tests-home cards-home" href="#/cards">' + '<span class="tile tone-mint tile-lg">' + PSY.icon("layers") + '</span>' +
      '<div><h3>Картки для повторення</h3><p>Терміни й питання, у яких ви помилилися, повертаються саме тоді, коли починають забуватися. 5–10 хвилин на день — і вивчене не зникає.</p></div><span class="primary-btn">Як це працює' + PSY.icon("arrowRight") + '</span></a>';
    var n = todayCount(), st = streak();
    return '<a class="tests-home cards-home" href="' + (n ? "#/cards/study" : "#/cards") + '">' + '<span class="tile tone-mint tile-lg">' + PSY.icon("layers") + '</span>' +
      '<div><h3>' + (n ? 'На сьогодні ' + n + ' ' + words(n, "картка", "картки", "карток") : 'На сьогодні повторення завершено') + '</h3><p>' + ids.length + ' ' + words(ids.length, "картка", "картки", "карток") + ' у повторенні' + (st ? ' · ' + st + ' ' + words(st, "день", "дні", "днів") + ' поспіль' : '') + '.</p></div>' +
      '<span class="primary-btn">' + (n ? 'Почати' : 'Відкрити') + PSY.icon("arrowRight") + '</span></a>';
  }

  PSY.Cards = { today: function () { return live().length ? todayCount() : 0; }, renderHome: renderHome, renderStudy: renderStudy, stop: stop, articleBlock: articleBlock, homeBlock: homeBlock,
    addMistake: function (qid) { var ok = addMistake(qid); return ok; }, saveNow: save, badge: badge, addTerms: addTerms,
    _next: next, _plan: plan, _data: function () { return D; }, _today: today, _label: label };
})();
