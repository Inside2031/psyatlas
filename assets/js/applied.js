/* PsyAtlas — «Ситуації з життя» and «Міфи і факти».
   Situations (content/applied.js, PSY.situations): an everyday case + "which idea explains this?", run through the test engine.
   Myths: gathered from the «Міф / Насправді» boxes of the articles (already sourced there); facts (PSY.facts) are true but
   surprising statements from the articles, mixed with myths in the game «Міф чи факт?».
   Stored in localStorage "psy.applied" (synced by account.js): { s: { situationId: { ok, n, w, t } }, g: { best, tries, t } } */
window.PSY = window.PSY || {};
(function () {
  var KEY = "psy.applied", GAME_N = 10;
  function $(s, r) { return (r || document).querySelector(s); }
  function each(l, f) { Array.prototype.forEach.call(l, f); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function words(n, f1, f2, f5) { var a = Math.abs(n) % 100, b = a % 10; if (a > 10 && a < 20) return f5; if (b > 1 && b < 5) return f2; if (b === 1) return f1; return f5; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function obj(v) { return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }

  /* ---------- storage ---------- */
  function clean(raw) {
    raw = obj(raw);
    var s = {}, rs = obj(raw.s), g = obj(raw.g);
    Object.keys(rs).forEach(function (k) {
      var x = rs[k]; if (!/^[a-z0-9-]{1,60}$/.test(k) || !x || typeof x !== "object") return;
      s[k] = { ok: !!x.ok, n: +x.n || 0, w: +x.w || 0, t: +x.t || 0 };
    });
    return { s: s, g: { best: Math.min(GAME_N, +g.best || 0), tries: +g.tries || 0, t: +g.t || 0 } };
  }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  var A = clean(load());
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(A)); } catch (e) { /* storage full */ }
    document.dispatchEvent(new CustomEvent("psy:saved", { detail: { key: KEY } }));
  }
  document.addEventListener("psy:reloaded", function () { A = clean(load()); });

  /* ---------- articles ---------- */
  var ART = null;
  function arts() {
    if (ART) return ART;
    ART = {}; var i = 0;
    PSY.sections.forEach(function (sec) { if (sec.soon) return; (sec.groups || []).forEach(function (g) { (g.articles || []).forEach(function (m) { ART[m.id] = { sec: sec, group: g, meta: m, i: i++ }; }); }); });
    return ART;
  }
  function artHref(aid) { var e = arts()[aid]; return e ? "#/a/" + e.sec.id + "/" + aid : "#/"; }
  function artLink(aid) { var e = arts()[aid]; return e ? '<a class="cd-link" href="' + artHref(aid) + '">' + PSY.icon("book") + esc(e.meta.title) + '</a>' : ""; }
  function sections() { return PSY.sections.filter(function (s) { return !s.soon; }); }

  /* ================= situations ================= */
  function sits() { return (PSY.situations || []).filter(function (s) { return arts()[s.aid]; }); }
  function sit(id) { var l = sits(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function sitStats(list) {
    var seen = 0, ok = 0;
    list.forEach(function (s) { var r = A.s[s.id]; if (r) { seen++; if (r.ok) ok++; } });
    return { total: list.length, seen: seen, ok: ok, wrong: seen - ok };
  }
  function toQuestion(s) {
    var e = arts()[s.aid];
    return { q: s.q, options: s.options, answer: s.answer, explain: s.explain, caseTitle: s.title, case: s.text,
      from: { id: s.aid, title: e.meta.title, section: e.sec.id }, qid: "s:" + s.id, sid: s.id };
  }
  function dots(list) {
    return '<span class="ap-dots">' + list.map(function (s) { var r = A.s[s.id]; return '<i class="' + (!r ? "" : r.ok ? "ok" : "bad") + '" title="' + esc(s.title) + '"></i>'; }).join("") + '</span>';
  }
  function renderSituations(el) {
    var all = sits(), st = sitStats(all);
    var html = '<div class="page-head"><span class="tile tone-peach tile-lg">' + PSY.icon("signpost") + '</span><div><h1>Ситуації з життя</h1>' +
      '<p>Короткі випадки з повсякдення. Треба впізнати, яке явище чи теорія пояснює те, що відбувається. Так перевіряється розуміння, а не лише пам\'ять: знати визначення і впізнати явище в житті — різні речі.</p></div></div>';
    html += '<section class="ap-top"><div class="ap-top-main"><small class="muted">Розв\'язано правильно</small><b>' + st.ok + '<span> з ' + st.total + '</span></b>' +
      '<div class="meter"><span style="width:' + Math.round(st.ok / Math.max(1, st.total) * 100) + '%"></span></div>' +
      '<div class="ap-btns"><a class="primary-btn" href="#/situations/run">' + PSY.icon("signpost") + (st.seen ? 'Нова серія з ' : 'Почати: серія з ') + Math.min(10, st.total) + '</a>' +
      (st.wrong ? '<a class="ghost-btn" href="#/situations/run?w=1">' + PSY.icon("refresh") + 'Ще раз ті, де помилилися (' + st.wrong + ')</a>' : '') + '</div></div>' +
      '<p class="muted ap-note">У серію спершу потрапляють ситуації, яких ви ще не бачили. Ситуації, у яких ви помилилися, сайт також додає до <a href="#/cards">повторення</a>.</p></section>';
    sections().forEach(function (sec) {
      var groups = (sec.groups || []).map(function (g) {
        var aids = g.articles.map(function (m) { return m.id; }), list = all.filter(function (s) { return aids.indexOf(s.aid) >= 0; });
        return { g: g, list: list };
      }).filter(function (x) { return x.list.length; });
      if (!groups.length) return;
      html += '<h2 class="section-h">' + esc(sec.title) + '</h2><div class="ap-groups">' + groups.map(function (x) {
        var s2 = sitStats(x.list);
        return '<div class="ap-group"><div class="ap-gt"><b>' + esc(x.g.title) + '</b><small class="muted">' + s2.total + ' ' + words(s2.total, "ситуація", "ситуації", "ситуацій") +
          (s2.seen ? ' · правильно ' + s2.ok + ' з ' + s2.total : '') + '</small>' + dots(x.list) + '</div>' +
          '<a class="ghost-btn sm" href="#/situations/run?g=' + encodeURIComponent(x.g.id) + '">' + (s2.seen === s2.total ? PSY.icon("refresh") + 'Ще раз' : PSY.icon("arrowRight") + 'Розв\'язати') + '</a></div>';
      }).join("") + '</div>';
    });
    el.innerHTML = html;
  }
  /* r: { g: group id | a: article id | w: "1" (only the ones answered wrongly) } */
  function pickSituations(r) {
    var all = sits(), list, title = "Ситуації з життя";
    if (r.a) { list = all.filter(function (s) { return s.aid === r.a; }); var e = arts()[r.a]; if (e) title = "Ситуації: " + e.meta.title; }
    else if (r.g) {
      var grp = null; sections().forEach(function (sec) { (sec.groups || []).forEach(function (g) { if (g.id === r.g) grp = g; }); });
      var aids = grp ? grp.articles.map(function (m) { return m.id; }) : [];
      list = all.filter(function (s) { return aids.indexOf(s.aid) >= 0; }); if (grp) title = "Ситуації: " + grp.title;
    }
    else if (r.w) { list = all.filter(function (s) { return A.s[s.id] && !A.s[s.id].ok; }); title = "Ситуації, де ви помилилися"; }
    else {                                                     // unseen first, then the ones answered wrongly, then the rest
      var rank = function (s) { var x = A.s[s.id]; return !x ? 0 : !x.ok ? 1 : 2; };
      list = shuffle(all).sort(function (a, b) { return rank(a) - rank(b); }).slice(0, 10);
    }
    return { list: shuffle(list), title: title };
  }
  function renderRun(el, r) {
    var p = pickSituations(r);
    if (!p.list.length) { location.replace("#/situations"); return; }
    var run = function (list) {
      PSY.Quiz.run(el, {
        title: p.title, noSave: true, questions: list.map(toQuestion), backHref: "#/situations", backLabel: "До ситуацій",
        reshuffle: function () { return shuffle(p.list).map(toQuestion); },
        onResult: function (res) {
          var now = Date.now();
          res.forEach(function (x) {
            if (!x.src.sid) return;
            var o = A.s[x.src.sid] || { ok: false, n: 0, w: 0, t: 0 };
            o.n++; if (!x.ok) o.w++; o.ok = x.ok; o.t = now; A.s[x.src.sid] = o;
          });
          save();
        }
      });
    };
    run(p.list);
  }

  /* ================= myths ================= */
  var MY = null;
  function cap(t) { return t.replace(/^([«"„(\s]*)(\S)/, function (m, a, b) { return a + b.toUpperCase(); }); }
  function srcRefs(html, a) {                                 // <sup data-s="N"> -> numbered references with the source in a tooltip
    var used = [];
    var out = html.replace(/<sup class="src" data-s="(\d+)"><\/sup>/g, function (m, n) {
      var s = a.sources && a.sources[+n - 1]; if (!s) return "";
      if (used.indexOf(+n) < 0) used.push(+n);
      return '<sup class="ap-ref" title="' + esc(s.title + (s.publisher ? " — " + s.publisher : "") + (s.year ? ", " + s.year : "")) + '">' + n + '</sup>';
    });
    return { html: out, used: used.sort(function (x, y) { return x - y; }) };
  }
  function srcList(used, a) {
    if (!used.length) return "";
    return '<ol class="ap-srcs">' + used.map(function (n) {
      var s = a.sources[n - 1];
      return '<li value="' + n + '">' + (s.url ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.title) + '</a>' : esc(s.title)) +
        (s.publisher ? ' — ' + esc(s.publisher) : '') + (s.year ? ', ' + s.year : '') + '</li>';
    }).join("") + '</ol>';
  }
  function myths() {
    if (MY) return MY;
    MY = [];
    sections().forEach(function (sec) { (sec.groups || []).forEach(function (g) { (g.articles || []).forEach(function (m) {
      var a = PSY.articles && PSY.articles[m.id]; if (!a || !a.body) return;
      var re = /<div class="callout myth">([\s\S]*?)<\/div>/g, mm, k = 0;
      while ((mm = re.exec(a.body))) {
        var parts = mm[1].split(/<strong>\s*Насправді:?\s*<\/strong>/);
        if (parts.length < 2) continue;
        var claim = parts[0].replace(/<strong>\s*Міф:?\s*<\/strong>/, "").replace(/<br\s*\/?>/g, " ").replace(/<sup[^>]*><\/sup>/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
        var fact = parts[1].replace(/^\s*(<br\s*\/?>)?\s*/, "").replace(/<\/p>\s*$/, "").replace(/<\/?p>/g, " ").trim();
        if (!claim) continue;
        claim = cap(claim); if (!/[.!?…»]$/.test(claim)) claim += ".";
        var r = srcRefs(fact, a);
        MY.push({ id: m.id + "-" + (++k), aid: m.id, sec: sec, group: g, claim: claim, fact: r.html, used: r.used });
      }
    }); }); });
    return MY;
  }
  function renderMyths(el, r) {
    var list = myths(), secs = sections(), only = r && r.s, g = A.g;
    var html = '<div class="page-head"><span class="tile tone-rose tile-lg">' + PSY.icon("quest") + '</span><div><h1>Міфи і факти</h1>' +
      '<p>Поширені уявлення про психіку, розвиток і навчання — і що про них насправді кажуть дослідження. Пояснення взято зі статей сайту, з посиланнями на джерела. Спершу спробуйте самі відповісти, чому це міф, а потім розгорніть пояснення.</p></div></div>';
    html += '<section class="ap-top ap-game-box"><div class="ap-top-main"><small class="muted">Гра</small><h2>Міф чи факт?</h2>' +
      '<p>' + GAME_N + ' тверджень упереміш: частина — міфи, частина — правдиві, хоч і дивовижні факти. Вирішіть, де що.' + (g.tries ? ' Ваш найкращий результат: <b>' + g.best + ' з ' + GAME_N + '</b>.' : '') + '</p>' +
      '<div class="ap-btns"><a class="primary-btn" href="#/myths/game">' + PSY.icon("quest") + (g.tries ? 'Грати ще' : 'Грати') + '</a></div></div></section>';
    html += '<div class="ap-bar"><div class="g-filter vis-filter" id="apSec"><button class="cf' + (!only ? ' on' : '') + '" data-s="">Усі · ' + list.length + '</button>' + secs.map(function (s) {
      var n = list.filter(function (x) { return x.sec.id === s.id; }).length;
      return n ? '<button class="cf' + (only === s.id ? ' on' : '') + '" data-s="' + s.id + '">' + esc(s.title) + ' · ' + n + '</button>' : '';
    }).join("") + '</div><button class="ghost-btn sm" id="apAll">' + PSY.icon("expand") + '<span>Розгорнути всі</span></button></div>';
    var cur = null;
    list.forEach(function (x) {
      if (only && x.sec.id !== only) return;
      if (cur !== x.group.id) { html += (cur ? '</div>' : '') + '<h3 class="ap-gh">' + esc(x.group.title) + '<small class="muted">' + esc(x.sec.title) + '</small></h3><div class="ap-myths">'; cur = x.group.id; }
      var a = PSY.articles[x.aid];
      html += '<details class="ap-myth" id="m-' + x.id + '"><summary><span class="ap-tag myth">Міф</span><span class="ap-claim">' + esc(x.claim) + '</span>' + PSY.icon("chevron", "ap-chev") + '</summary>' +
        '<div class="ap-fact"><p><span class="ap-tag fact">Насправді</span> ' + x.fact + '</p>' + srcList(x.used, a) + '<div class="cd-links">' + artLink(x.aid) + '</div></div></details>';
    });
    if (cur) html += '</div>';
    el.innerHTML = html;
    each(el.querySelectorAll("#apSec [data-s]"), function (b) { b.addEventListener("click", function () { var s = b.getAttribute("data-s"); location.replace("#/myths" + (s ? "?s=" + s : "")); }); });
    var allBtn = $("#apAll", el);
    allBtn.addEventListener("click", function () {
      var ds = el.querySelectorAll("details.ap-myth"), open = Array.prototype.some.call(ds, function (d) { return !d.open; });
      each(ds, function (d) { d.open = open; });
      allBtn.querySelector("span").textContent = open ? "Згорнути всі" : "Розгорнути всі";
    });
  }

  /* ---------- the game ---------- */
  var keyH = null;
  function stop() { if (keyH) { document.removeEventListener("keydown", keyH); keyH = null; } }
  function factItems() {
    return (PSY.facts || []).filter(function (f) { return arts()[f.aid] && PSY.articles[f.aid]; }).map(function (f, i) {
      var a = PSY.articles[f.aid], used = (f.s || []).filter(function (n) { return a.sources && a.sources[n - 1]; });
      return { kind: "fact", id: "f" + i, aid: f.aid, text: f.text, explain: esc(f.explain) + used.map(function (n) { var s = a.sources[n - 1]; return '<sup class="ap-ref" title="' + esc(s.title + (s.publisher ? " — " + s.publisher : "") + (s.year ? ", " + s.year : "")) + '">' + n + '</sup>'; }).join(""), used: used };
    });
  }
  function renderGame(el) {
    stop();
    var my = shuffle(myths()), fa = shuffle(factItems());
    var nf = Math.min(fa.length, Math.round(GAME_N * (0.35 + Math.random() * 0.2))), nm = Math.min(my.length, GAME_N - nf);
    var items = shuffle(fa.slice(0, nf).concat(my.slice(0, nm).map(function (x) { return { kind: "myth", id: x.id, aid: x.aid, text: x.claim, explain: x.fact, used: x.used }; })));
    if (!items.length) { location.replace("#/myths"); return; }
    var i = 0, score = 0, res = [], answered = false;
    function draw() {
      answered = false;
      var it = items[i];
      el.innerHTML = '<div class="cd-page"><div class="quiz-head"><div class="quiz-title">' + PSY.icon("quest") + '<span>Міф чи факт?</span></div><div class="quiz-count">' + (i + 1) + ' / ' + items.length + '</div></div>' +
        '<div class="quiz-bar"><span style="width:' + Math.round(i / items.length * 100) + '%"></span></div>' +
        '<article class="cd-card ap-stmt"><div class="cd-meta"><span class="cd-kind">Твердження</span><span class="muted">' + esc(arts()[it.aid].group.title) + '</span></div>' +
        '<div class="cd-front"><p class="ap-say">' + esc(it.text) + '</p><p class="cd-hint">Як думаєте, це правда?</p></div><div class="cd-back" hidden></div></article>' +
        '<div class="cd-actions" id="apAct"><div class="ap-choice"><button class="ap-pick myth" data-k="myth"><b>Міф</b><kbd>1</kbd></button><button class="ap-pick fact" data-k="fact"><b>Факт</b><kbd>2</kbd></button></div></div></div>';
      each(el.querySelectorAll(".ap-pick"), function (b) { b.addEventListener("click", function () { choose(b.getAttribute("data-k")); }); });
    }
    function choose(k) {
      if (answered) return; answered = true;
      var it = items[i], ok = k === it.kind; if (ok) score++;
      res.push({ it: it, ok: ok });
      var back = $(".cd-back", el), a = PSY.articles[it.aid];
      back.hidden = false; $(".cd-card", el).classList.add("open", ok ? "right" : "wrong");
      back.innerHTML = '<p class="ap-verdict ' + (ok ? "ok" : "bad") + '">' + PSY.icon(ok ? "check" : "cross") + (ok ? "Правильно! " : "Ні. ") + (it.kind === "myth" ? "Це міф." : "Це факт.") + '</p>' +
        '<p class="cd-def">' + (it.kind === "myth" ? '<b>Насправді:</b> ' : '') + it.explain + '</p>' + srcList(it.used, a) + '<div class="cd-links">' + artLink(it.aid) + '</div>';
      $("#apAct", el).innerHTML = '<button class="primary-btn cd-show" id="apNext">' + (i === items.length - 1 ? 'Показати результат' : 'Далі') + PSY.icon("arrowRight") + '<kbd>Enter</kbd></button>';
      $("#apNext", el).addEventListener("click", next);
    }
    function next() { if (!answered) return; i++; if (i < items.length) draw(); else finish(); }
    function finish() {
      stop();
      A.g.tries++; A.g.best = Math.max(A.g.best, Math.round(score / items.length * GAME_N)); A.g.t = Date.now(); save();
      var wrong = res.filter(function (x) { return !x.ok; }), pct = Math.round(score / items.length * 100);
      el.innerHTML = '<div class="quiz-result"><div class="ring" style="--p:' + pct + '"><span>' + score + '/' + items.length + '</span></div>' +
        '<h2>' + (pct === 100 ? 'Жодної помилки!' : pct >= 70 ? 'Добре розрізняєте міфи і факти' : pct >= 50 ? 'Непогано' : 'Міфи бувають дуже переконливими') + '</h2>' +
        '<p class="muted">Правильно ' + score + ' з ' + items.length + '. Найкращий результат: ' + A.g.best + ' з ' + GAME_N + '.</p>' +
        '<div class="quiz-actions"><button class="primary-btn" id="apAgain">' + PSY.icon("refresh") + 'Ще раз</button><a class="ghost-btn" href="#/myths">' + PSY.icon("quest") + 'До міфів</a></div></div>' +
        (wrong.length ? '<div class="review"><h3>Де ви помилилися</h3>' + wrong.map(function (x) {
          return '<div class="review-item"><p class="rq">' + esc(x.it.text) + '</p><p class="ra ' + (x.it.kind === "myth" ? "bad" : "ok") + '">' + PSY.icon(x.it.kind === "myth" ? "cross" : "check") + (x.it.kind === "myth" ? "Це міф" : "Це факт") + '</p>' +
            '<p class="rx">' + (x.it.kind === "myth" ? '<b>Насправді:</b> ' : '') + x.it.explain + '</p><div class="cd-links">' + artLink(x.it.aid) + '</div></div>';
        }).join("") + '</div>' : '');
      $("#apAgain", el).addEventListener("click", function () { renderGame(el); });
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    keyH = function (e) {
      if (e.target.closest && e.target.closest("input, textarea, [contenteditable]")) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (!answered && (e.key === "1" || e.key === "2")) { e.preventDefault(); choose(e.key === "1" ? "myth" : "fact"); }
      else if (answered && e.key === "Enter" && !(e.target.closest && e.target.closest("button, a"))) { e.preventDefault(); next(); }
    };
    document.addEventListener("keydown", keyH);
    draw();
  }

  /* ---------- blocks for other pages ---------- */
  function articleBlock(aid) {
    var list = sits().filter(function (s) { return s.aid === aid; }); if (!list.length) return "";
    var st = sitStats(list);
    return '<section class="cards-cta ap-cta"><span class="tile tone-peach tile-lg">' + PSY.icon("signpost") + '</span><div><h2>Ситуації з життя</h2><p>' +
      list.length + ' ' + words(list.length, "випадок", "випадки", "випадків") + ' з повсякдення до цієї статті: впізнайте, яке явище за ними стоїть.' +
      (st.seen ? ' Правильно: ' + st.ok + ' з ' + st.total + '.' : '') + '</p></div>' +
      '<a class="' + (st.seen === st.total ? 'ghost-btn' : 'primary-btn') + '" href="#/situations/run?a=' + encodeURIComponent(aid) + '">' + (st.seen === st.total ? PSY.icon("refresh") + 'Ще раз' : PSY.icon("arrowRight") + 'Розв\'язати') + '</a></section>';
  }
  function homeCards(card) {
    var st = sitStats(sits()), my = myths().length;
    return card("#/situations", "signpost", "peach", "Ситуації з життя", st.total + " випадків з повсякдення: впізнайте, яке явище чи теорія за ними стоїть." + (st.seen ? " Правильно: " + st.ok + " з " + st.total + "." : "")) +
      card("#/myths", "quest", "rose", "Міфи і факти", my + " поширених міфів і що кажуть дослідження. Плюс гра «Міф чи факт?»" + (A.g.tries ? " — ваш рекорд " + A.g.best + " з " + GAME_N + "." : "."));
  }

  PSY.Applied = { renderSituations: renderSituations, renderRun: renderRun, renderMyths: renderMyths, renderGame: renderGame, stop: stop,
    articleBlock: articleBlock, homeCards: homeCards, situation: sit, myths: myths, _data: function () { return A; } };
})();
