/* PsyAtlas — visual pages: timeline of the history of psychology, scientists' cards, concept map.
   Data: content/people.js (PSY.vis), the glossary (terms used in each article) and the site map (PSY.sections). */
window.PSY = window.PSY || {};
(function () {
  var V = PSY.vis || { cats: [], people: [], timeline: [], short: {} };
  function $(s, r) { return (r || document).querySelector(s); }
  function each(l, f) { Array.prototype.forEach.call(l, f); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function words(n, f1, f2, f5) { var a = Math.abs(n) % 100, b = a % 10; if (a > 10 && a < 20) return f5; if (b > 1 && b < 5) return f2; if (b === 1) return f1; return f5; }
  function low(t) { return String(t).toLowerCase().replace(/[’ʼ`´]/g, "'"); }
  var CAT = {}; V.cats.forEach(function (c) { CAT[c.id] = c.t; });
  var PEOPLE = {}; V.people.forEach(function (p) { PEOPLE[p.id] = p; });
  var BY_TIME = V.people.slice().sort(function (a, b) { return a.born - b.born; });

  /* articles of the site map: id -> {sec, group, meta, i} */
  var ART = null;
  function arts() {
    if (ART) return ART;
    ART = {}; var i = 0;
    PSY.sections.forEach(function (sec) {
      if (sec.soon) return;
      (sec.groups || []).forEach(function (g) { (g.articles || []).forEach(function (a) { ART[a.id] = { sec: sec, group: g, meta: a, i: i++ }; }); });
    });
    return ART;
  }
  function artHref(aid) { var e = arts()[aid]; return e ? "#/a/" + e.sec.id + "/" + aid : "#/"; }
  function artLink(aid) {
    var e = arts()[aid]; if (!e) return "";
    return '<a class="vis-art" href="' + artHref(aid) + '">' + PSY.icon(e.meta.icon) + '<span>' + esc(e.meta.title) + '</span></a>';
  }
  function tone(aid) { var e = arts()[aid]; return PSY.groupTone ? PSY.groupTone(e && e.group) : "blue"; }
  function head(icon, t, h, p) {
    return '<div class="page-head"><span class="tile tone-' + t + ' tile-lg">' + PSY.icon(icon) + '</span><div><h1>' + h + '</h1><p>' + p + '</p></div></div>';
  }

  /* ---------- people helpers ---------- */
  function initials(name) {
    var w = name.split(/\s+/).filter(function (x) { return x && x !== "фон"; });
    return (w.length > 1 ? w[0][0] + w[w.length - 1][0] : w[0][0]).toUpperCase();
  }
  function surname(p) { var w = p.name.split(/\s+/); return w[w.length - 1]; }
  function ava(p, size) { return '<span class="vis-ava cat-' + p.cat + (size ? " " + size : "") + '" aria-hidden="true">' + esc(initials(p.name)) + '</span>'; }
  function chip(p) {
    if (!p) return "";
    return '<a class="vis-person" href="#/person/' + p.id + '">' + ava(p, "sm") + '<span>' + esc(p.name) + '</span></a>';
  }
  function catChip(c) { return '<span class="vis-cat cat-' + c + '"><i class="vis-dot"></i>' + esc(CAT[c]) + '</span>'; }
  function filterChips(used) {
    return '<div class="g-filter vis-filter"><button class="cf on" data-c="">Усі</button>' +
      V.cats.filter(function (c) { return used[c.id]; }).map(function (c) {
        return '<button class="cf cat-' + c.id + '" data-c="' + c.id + '"><i class="vis-dot"></i>' + esc(c.t) + '</button>';
      }).join("") + '</div>';
  }
  function bindFilter(el, apply) {
    each(el.querySelectorAll(".vis-filter .cf"), function (b) {
      b.addEventListener("click", function () {
        each(el.querySelectorAll(".vis-filter .cf"), function (x) { x.classList.toggle("on", x === b); });
        apply(b.getAttribute("data-c"));
      });
    });
  }

  /* ================= timeline ================= */
  var ERAS = [
    { to: 1800, t: "Філософське коріння", d: "Від давніх греків до мислителів Нового часу: що таке душа і звідки беруться знання" },
    { to: 1879, t: "Від фізіології до психології", d: "Вчені вимірюють відчуття і знаходять у мозку ділянки, потрібні для мови" },
    { to: 1913, t: "Перші школи", d: "Лабораторія Вундта, функціоналізм, психоаналіз, перші тести інтелекту, гештальт" },
    { to: 1956, t: "Доба біхевіоризму", d: "Психологія вивчає поведінку і научіння; з'являються великі теорії розвитку" },
    { to: 1980, t: "Когнітивна революція", d: "Психіку розглядають як обробку інформації: пам'ять, увага, мова, рішення" },
    { to: 1e9, t: "Ближче до нашого часу", d: "Інтелект, стрес, увага і помилки мислення" }
  ];
  function eraOf(v) { var k = 0; while (v >= ERAS[k].to) k++; return k; }
  function renderTimeline(el) {
    var used = {}; V.timeline.forEach(function (e) { used[e.cat] = 1; });
    var html = "", era = -1, jump = [];
    V.timeline.forEach(function (e) {
      var k = eraOf(e.v);
      if (k !== era) {
        if (era >= 0) html += '</ol></section>';
        era = k; jump.push(k);
        html += '<section class="tl-era" id="era-' + k + '"><h2 class="tl-era-h"><span>' + esc(ERAS[k].t) + '</span><small>' + esc(ERAS[k].d) + '</small></h2><ol class="tl">';
      }
      html += '<li class="tl-item cat-' + e.cat + '" data-c="' + e.cat + '"><div class="tl-year">' + esc(e.y) + '</div><div class="tl-dot"></div>' +
        '<div class="tl-card"><span class="tl-cat">' + esc(CAT[e.cat]) + '</span><h3>' + esc(e.t) + '</h3><p>' + esc(e.d) + '</p>' +
        '<div class="tl-links">' + e.p.map(function (id) { return chip(PEOPLE[id]); }).join("") + artLink(e.a) + '</div></div></li>';
    });
    html += '</ol></section>';
    el.innerHTML = head("timeline", "blue", "Стрічка історії психології",
      V.timeline.length + ' ' + words(V.timeline.length, "подія", "події", "подій") + ' — від давніх греків до наших днів. Натисніть на ім\'я, щоб відкрити картку вченого, або на назву статті, щоб прочитати докладніше.') +
      filterChips(used) +
      '<nav class="tl-jump" aria-label="Періоди">' + jump.map(function (k) { return '<button class="ghost-btn sm" data-era="' + k + '">' + esc(ERAS[k].t) + '</button>'; }).join("") + '</nav>' +
      '<div class="tl-wrap">' + html + '</div>';
    bindFilter(el, function (c) {
      each(el.querySelectorAll(".tl-item"), function (li) { li.hidden = !!c && li.getAttribute("data-c") !== c; });
      each(el.querySelectorAll(".tl-era"), function (s) {
        var any = Array.prototype.some.call(s.querySelectorAll(".tl-item"), function (li) { return !li.hidden; });
        s.hidden = !any;
        var b = el.querySelector('.tl-jump [data-era="' + s.id.slice(4) + '"]'); if (b) b.hidden = !any;
      });
    });
    each(el.querySelectorAll(".tl-jump button"), function (b) {
      b.addEventListener("click", function () { var s = document.getElementById("era-" + b.getAttribute("data-era")); if (s) s.scrollIntoView({ behavior: "smooth", block: "start" }); });
    });
  }

  /* ================= scientists ================= */
  var pState = { c: "", q: "", sort: "time" };
  function renderPeople(el) {
    var used = {}; V.people.forEach(function (p) { used[p.cat] = 1; });
    el.innerHTML = head("people", "violet", "Учені",
      V.people.length + ' ' + words(V.people.length, "людина", "людини", "людей") + ', які найбільше вплинули на психологію: роки життя, головна ідея і статті сайту, де про них ідеться.') +
      filterChips(used) +
      '<div class="vis-tools"><div class="vis-search">' + PSY.icon("search") + '<input type="search" id="pplSearch" placeholder="Знайти за іменем…" autocomplete="off" value="' + esc(pState.q) + '"></div>' +
      '<div class="seg vis-sort"><button data-sort="time"' + (pState.sort === "time" ? ' class="on"' : '') + '>За часом</button><button data-sort="abc"' + (pState.sort === "abc" ? ' class="on"' : '') + '>За абеткою</button></div></div>' +
      '<div class="vis-pgrid" id="pplGrid"></div><p class="muted vis-none" id="pplNone" hidden>Нікого не знайдено.</p>';
    function draw() {
      var q = low(pState.q.trim()), list = pState.sort === "abc" ?
        V.people.slice().sort(function (a, b) { return surname(a).localeCompare(surname(b), "uk"); }) : BY_TIME;
      list = list.filter(function (p) { return (!pState.c || p.cat === pState.c) && (!q || low(p.name).indexOf(q) >= 0); });
      $("#pplGrid", el).innerHTML = list.map(function (p) {
        var ev = V.timeline.filter(function (e) { return e.p.indexOf(p.id) >= 0; }).length;
        return '<a class="vis-pcard" href="#/person/' + p.id + '">' + ava(p) + '<div><h3>' + esc(p.name) + '</h3><span class="vis-life">' + esc(p.life) + ' · ' + esc(p.country) + '</span>' +
          (p.short ? '<p class="vis-short">' + esc(p.short) + '</p>' : '') + '<p>' + esc(p.idea) + '</p>' +
          '<div class="vis-pfoot">' + catChip(p.cat) + '<span class="vis-count">' + PSY.icon("book") + p.articles.length + ' ' + words(p.articles.length, "стаття", "статті", "статей") + '</span>' +
          (ev ? '<span class="vis-count">' + PSY.icon("timeline") + ev + ' ' + words(ev, "подія", "події", "подій") + '</span>' : '') + '</div></div></a>';
      }).join("");
      $("#pplNone", el).hidden = list.length > 0;
    }
    draw();
    if (pState.c) each(el.querySelectorAll(".vis-filter .cf"), function (x) { x.classList.toggle("on", x.getAttribute("data-c") === pState.c); });
    bindFilter(el, function (c) { pState.c = c; draw(); });
    $("#pplSearch", el).addEventListener("input", function (e) { pState.q = e.target.value; draw(); });
    each(el.querySelectorAll(".vis-sort button"), function (b) {
      b.addEventListener("click", function () {
        pState.sort = b.getAttribute("data-sort");
        each(el.querySelectorAll(".vis-sort button"), function (x) { x.classList.toggle("on", x === b); });
        draw();
      });
    });
  }

  function renderPerson(el, id) {
    var p = PEOPLE[id]; if (!p) return false;
    var i = BY_TIME.indexOf(p), prev = BY_TIME[i - 1], next = BY_TIME[i + 1];
    var events = V.timeline.filter(function (e) { return e.p.indexOf(id) >= 0; });
    var linked = {}; (p.links || []).forEach(function (l) { linked[l.id] = 1; });
    var same = BY_TIME.filter(function (x) { return x.cat === p.cat && x !== p && !linked[x.id]; });
    var G = PSY.glossaryData || {}, A = arts();
    var REL = { "учитель": "Учитель", "учень": "Учень", "колега": "Колега", "співавтор": "Співавтор", "опонент": "Опонент", "вплинув на": "Вплинув на", "під впливом": "Під впливом" };
    function sec(icon, title, body, cls) { return '<section class="vis-sec' + (cls ? " " + cls : "") + '"><h2>' + PSY.icon(icon) + title + '</h2>' + body + '</section>'; }
    function quote(aid) {
      var q = p.snip && p.snip[aid]; if (!q) return "";
      if (typeof q === "string") return '<p class="vis-quote">' + esc(q) + '</p>';
      var t = q[0], a = q[1], b = q[2];
      return '<p class="vis-quote">' + esc(t.slice(0, a)) + '<mark>' + esc(t.slice(a, b)) + '</mark>' + esc(t.slice(b)) + '</p>';
    }
    function artItem(aid) {
      var e = A[aid]; if (!e) return "";
      return '<li><a class="vis-aref" href="' + artHref(aid) + '">' + PSY.icon(e.meta.icon) + '<span><b>' + esc(e.meta.title) + '</b><small>' + esc(e.sec.title) + "</small></span></a>" + quote(aid) + '</li>';
    }
    var arts6 = p.articles.slice(0, 6), artsRest = p.articles.slice(6);
    var html = '<div class="vis-person-page"><a class="ghost-btn sm g-back" href="#/people">' + PSY.icon("arrowLeft") + 'Усі вчені</a>' +
      '<header class="vis-phead">' + ava(p, "xl") + '<div><h1>' + esc(p.name) + '</h1>' +
      '<div class="vis-pmeta"><span>' + PSY.icon("clock") + esc(p.life) + '</span><span>' + PSY.icon("compass") + esc(p.country) + '</span>' + catChip(p.cat) + '</div></div></header>' +
      '<p class="lead vis-idea">' + esc(p.idea) + '</p>' +
      (p.short ? '<p class="vis-known-line"><b>Чим відомий:</b> ' + esc(p.short) + '</p>' : '') +
      '<div class="vis-stats"><span>' + PSY.icon("book") + '<b>' + p.articles.length + '</b> ' + words(p.articles.length, "стаття", "статті", "статей") + ' на сайті</span>' +
      (events.length ? '<span>' + PSY.icon("timeline") + '<b>' + events.length + '</b> ' + words(events.length, "подія", "події", "подій") + ' на стрічці</span>' : '') +
      ((p.concepts || []).length ? '<span>' + PSY.icon("glossary") + '<b>' + p.concepts.length + '</b> ' + words(p.concepts.length, "поняття", "поняття", "понять") + '</span>' : '') + '</div>';
    if (p.bio && p.bio.length) html += sec("user", "Життєвий шлях", '<div class="vis-bio">' + p.bio.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join("") + '</div>');
    if (p.known && p.known.length) html += sec("bulb", "Чим відомий", '<div class="vis-known">' + p.known.map(function (k) { return '<div class="vis-kcard"><h3>' + esc(k.t) + '</h3><p>' + esc(k.d) + '</p></div>'; }).join("") + '</div>');
    else html += sec("bulb", "Головне", '<ul class="vis-facts">' + p.facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join("") + '</ul>');
    if (p.works && p.works.length) html += sec("note", "Головні праці і дослідження", '<ol class="vis-works">' + p.works.map(function (w) { return '<li><span class="vis-wy">' + esc(w.y) + '</span><div><b>' + esc(w.t) + '</b><p>' + esc(w.d) + '</p></div></li>'; }).join("") + '</ol>');
    var cs = (p.concepts || []).filter(function (k) { return G[k]; });
    if (cs.length) html += sec("glossary", "Поняття на сайті", '<div class="vis-chips">' + cs.map(function (k) { return '<a class="vis-term" href="#/glossary?t=' + encodeURIComponent(k) + '" title="' + esc((G[k].def || "").slice(0, 160)) + '">' + esc(G[k].term) + '</a>'; }).join("") + '</div>');
    if (p.articles.length) html += sec("book", "Про це в статтях сайту", '<ul class="vis-arefs">' + arts6.map(artItem).join("") + '</ul>' +
      (artsRest.length ? '<ul class="vis-arefs" id="pArtsMore" hidden>' + artsRest.map(artItem).join("") + '</ul><button class="ghost-btn sm" id="pArtsBtn">Ще ' + artsRest.length + ' ' + words(artsRest.length, "стаття", "статті", "статей") + PSY.icon("chevron") + '</button>' : ''));
    if (events.length) html += sec("timeline", "На стрічці історії", '<ol class="vis-events">' + events.map(function (e) {
      return '<li><b>' + esc(e.y) + '</b><span>' + esc(e.t) + (e.a && A[e.a] ? ' · <a href="' + artHref(e.a) + '">' + esc(A[e.a].meta.title) + '</a>' : '') + '</span></li>';
    }).join("") + '</ol><a class="ghost-btn sm" href="#/timeline">Уся стрічка' + PSY.icon("arrowRight") + '</a>');
    var links = (p.links || []).filter(function (l) { return PEOPLE[l.id]; });
    if (links.length) html += sec("people", "Пов'язані вчені", '<ul class="vis-links">' + links.map(function (l) {
      return '<li><span class="vis-rel">' + esc(REL[l.rel] || l.rel) + '</span>' + chip(PEOPLE[l.id]) + (l.note ? '<small>' + esc(l.note) + '</small>' : '') + '</li>';
    }).join("") + '</ul>');
    if (p.legacy) html += sec("growth", "Що лишилося сьогодні", '<p class="vis-text">' + esc(p.legacy) + '</p>');
    if (p.fun && p.fun.length) html += sec("spark", "Цікаво", '<ul class="vis-fun">' + p.fun.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join("") + '</ul>');
    if (same.length) html += sec("circles", "Той самий напрям", '<div class="vis-chips">' + same.map(chip).join("") + '</div>');
    if (p.sources && p.sources.length) html += sec("link", "Джерела", '<ol class="vis-src">' + p.sources.map(function (x) {
      return '<li><a href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(x.title) + '</a><small>' + esc(x.publisher) + (x.year ? ", " + esc(x.year) : "") + '</small></li>';
    }).join("") + '</ol>');
    html += '<nav class="pager">' +
      (prev ? '<a class="pager-prev" href="#/person/' + prev.id + '">' + PSY.icon("arrowLeft") + '<span><small>Раніше</small>' + esc(prev.name) + '</span></a>' : '<span></span>') +
      (next ? '<a class="pager-next" href="#/person/' + next.id + '"><span><small>Пізніше</small>' + esc(next.name) + '</span>' + PSY.icon("arrowRight") + '</a>' : '<span></span>') +
      '</nav></div>';
    el.innerHTML = html;
    var mb = $("#pArtsBtn", el);
    if (mb) mb.addEventListener("click", function () { $("#pArtsMore", el).hidden = false; mb.remove(); });
    return p;
  }

  /* ================= concept map ================= */
  /* two articles are linked when the same term is explained in both (or, optionally, the same scientist appears) */
  var MD = null;
  function mapData() {
    if (MD) return MD;
    var A = arts(), G = PSY.glossaryData || {}, tArts = {}, aTerms = {}, pair = {}, ppair = {};
    Object.keys(A).forEach(function (a) { aTerms[a] = []; });
    function used(a) {                       // terms marked in the article text (falls back to the glossary examples)
      var x = PSY.articles && PSY.articles[a];
      if (!x || !x.body) return null;
      var out = {}, re = /<dfn data-t="([^"]+)"/g, m;
      while ((m = re.exec(x.body))) out[m[1]] = 1;
      return out;
    }
    var marked = {}; Object.keys(A).forEach(function (a) { marked[a] = used(a); });
    Object.keys(G).forEach(function (k) {
      var list = Object.keys(A).filter(function (a) { return marked[a] ? marked[a][k] : (G[k].ex && G[k].ex[a]); });
      if (!list.length) return;
      tArts[k] = list;
      list.forEach(function (a) { aTerms[a].push(k); });
      for (var i = 0; i < list.length; i++) for (var j = i + 1; j < list.length; j++) {
        var key = list[i] < list[j] ? list[i] + "|" + list[j] : list[j] + "|" + list[i];
        (pair[key] = pair[key] || []).push(k);
      }
    });
    V.people.forEach(function (p) {
      var l = p.articles.filter(function (a) { return A[a]; });
      for (var i = 0; i < l.length; i++) for (var j = i + 1; j < l.length; j++) {
        var key = l[i] < l[j] ? l[i] + "|" + l[j] : l[j] + "|" + l[i];
        (ppair[key] = ppair[key] || []).push(p.id);
      }
    });
    var nb = {}; Object.keys(A).forEach(function (a) { nb[a] = {}; });
    function add(key, kind, list) {
      var ab = key.split("|");
      [[ab[0], ab[1]], [ab[1], ab[0]]].forEach(function (x) { var r = nb[x[0]][x[1]] = nb[x[0]][x[1]] || { a: x[1], t: [], p: [] }; r[kind] = list; });
    }
    Object.keys(pair).forEach(function (k) { add(k, "t", pair[k]); });
    Object.keys(ppair).forEach(function (k) { add(k, "p", ppair[k]); });
    MD = { tArts: tArts, aTerms: aTerms, pair: pair, ppair: ppair, nb: nb };
    return MD;
  }
  function neighbours(aid, withPeople) {
    var n = mapData().nb[aid] || {};
    return Object.keys(n).map(function (k) { return n[k]; }).filter(function (r) { return r.t.length || (withPeople && r.p.length); })
      .sort(function (x, y) { return (y.t.length * 2 + (withPeople ? y.p.length : 0)) - (x.t.length * 2 + (withPeople ? x.p.length : 0)) || arts()[x.a].i - arts()[y.a].i; });
  }
  function termName(k) { var g = PSY.glossaryData && PSY.glossaryData[k]; return g ? g.term : k; }

  /* fixed layout: sections split between a left and a right arc (balanced by size); each section starts with its name,
     each topic with its title; labels stand outside the arcs, links bend through the middle */
  function sideLists() {
    var A = arts(), bySec = [], idx = {};
    Object.keys(A).sort(function (a, b) { return A[a].i - A[b].i; }).forEach(function (a) {
      var e = A[a];
      if (!(e.sec.id in idx)) { idx[e.sec.id] = bySec.length; bySec.push({ sec: e.sec, items: [] }); }
      var L = bySec[idx[e.sec.id]].items;
      if (!L.length || L[L.length - 1].g !== e.group) L.push({ head: e.group, g: e.group });
      L.push({ a: a, g: e.group });
    });
    var sides = [[], []];
    bySec.forEach(function (x, k) {                               // first two sections keep left/right, the rest go to the shorter side
      var si = k < 2 ? k : (sides[0].length <= sides[1].length ? 0 : 1);
      sides[si].push({ sec: x.sec }); x.items.forEach(function (it) { sides[si].push(it); });
    });
    return sides;
  }
  function mapHeight(narrow) {
    var n = Math.max.apply(null, sideLists().map(function (l) { return l.length; }));
    return Math.max(narrow ? 1000 : 900, Math.round(n * (narrow ? 34 : 25) / 0.92));
  }
  var LAYOUT = {};
  function layout(W, H) {
    var key = W + "x" + H;
    if (LAYOUT[key]) return LAYOUT[key];
    var sides = sideLists();
    var narrow = W < H * 0.9 && W < 700, cx = W / 2, cy = H / 2, Rx = W * (narrow ? 0.05 : 0.2), Ry = H / 2 - 40, pos = {}, heads = [], secs = [];
    sides.forEach(function (list, si) {
      var dir = si ? 1 : -1, n = list.length, span = 1.25;                 // the arc in radians above and below the middle
      list.forEach(function (it, i) {
        var f = n === 1 ? 0 : i / (n - 1) * 2 - 1;                      // -1 at the top, 1 at the bottom
        var x = narrow ? cx + dir * Rx * (1 + 0.3 * (1 - Math.abs(f))) : cx + dir * Math.sqrt(1 - Math.pow(f * Math.sin(span), 2)) * Rx,
          y = cy + f * Ry;                                              // even rows, so labels never overlap
        if (it.sec) secs.push({ s: it.sec, x: x + dir * 2, y: y + 6, ox: dir });
        else if (it.head) heads.push({ g: it.head, x: x + dir * 2, y: y + 4, ox: dir });
        else pos[it.a] = { x: x, y: y, ox: dir, oy: 0 };
      });
    });
    LAYOUT[key] = { pos: pos, groups: heads, secs: secs, cx: cx, cy: cy };
    return LAYOUT[key];
  }
  function curve(p, q, cx, cy) {                                  // a line bent towards the middle of the map
    var mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2, k = 0.45;
    return "M" + p.x.toFixed(1) + " " + p.y.toFixed(1) + "Q" + (mx + (cx - mx) * k).toFixed(1) + " " + (my + (cy - my) * k).toFixed(1) + " " + q.x.toFixed(1) + " " + q.y.toFixed(1);
  }
  function sideText(x, y, ox, oy, r, label, cls) {
    var tx = x + ox * (r + 7), ty = y + oy * (r + 7) + 5, anchor = ox > 0.35 ? "start" : ox < -0.35 ? "end" : "middle";
    if (anchor === "middle") ty += oy > 0 ? 9 : -4;
    return '<text class="' + (cls || "") + '" x="' + tx.toFixed(1) + '" y="' + ty.toFixed(1) + '" text-anchor="' + anchor + '">' + esc(label) + '</text>';
  }

  function svgText(x, y, label, cls) {
    var lines = [label];
    if (label.length > 17 && label.indexOf(" ") > 0) {           // two lines, split near the middle
      var mid = label.length / 2, best = -1;
      label.replace(/ /g, function (m, i) { if (best < 0 || Math.abs(i - mid) < Math.abs(best - mid)) best = i; return m; });
      lines = [label.slice(0, best), label.slice(best + 1)];
    }
    return '<text class="' + (cls || "") + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="middle">' + lines.map(function (l, i) {
      return '<tspan x="' + x.toFixed(1) + '" dy="' + (i ? "1.15em" : "0") + '">' + esc(l) + '</tspan>';
    }).join("") + '</text>';
  }

  var mState = { people: false, sel: null };
  function mapSearch() {
    return '<div class="vis-search cm-search">' + PSY.icon("search") + '<input type="search" id="cmFind" placeholder="Знайти статтю або термін…" autocomplete="off">' +
      '<div class="search-results cm-results" id="cmResults" hidden></div></div>';
  }
  function bindSearch(el) {
    var inp = $("#cmFind", el), box = $("#cmResults", el); if (!inp) return;
    inp.addEventListener("input", function () {
      var q = low(inp.value.trim()); if (q.length < 2) { box.hidden = true; return; }
      var A = arts(), out = [];
      Object.keys(A).forEach(function (a) { if (low(A[a].meta.title).indexOf(q) >= 0 || low(V.short[a] || "").indexOf(q) >= 0) out.push('<a href="#/map?a=' + a + '"><span class="sr-kind">Стаття</span>' + esc(A[a].meta.title) + '</a>'); });
      var md = mapData(), n = 0;
      Object.keys(md.tArts).forEach(function (k) {
        if (n < 8 && low(termName(k)).indexOf(q) >= 0) { n++; out.push('<a href="#/map?t=' + encodeURIComponent(k) + '"><span class="sr-kind">Термін</span>' + esc(termName(k)) + '</a>'); }
      });
      box.innerHTML = out.length ? out.slice(0, 12).join("") : '<p class="muted">Нічого не знайдено</p>';
      box.hidden = false;
    });
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { var a = box.querySelector("a"); if (a) location.hash = a.getAttribute("href"); } });
    document.addEventListener("click", function off(e) {
      if (!document.body.contains(inp)) { document.removeEventListener("click", off); return; }
      if (!e.target.closest(".cm-search")) box.hidden = true;
    });
  }
  function renderMap(el, qa, qt) {
    var A = arts();
    if (qa && !A[qa]) qa = null;
    if (qt && !mapData().tArts[qt]) qt = null;
    var intro = head("circles", "mint", "Карта понять",
      'Як статті пов\'язані між собою. Дві статті з\'єднані лінією, якщо в обох пояснюється той самий термін; чим товща лінія, тим більше спільних термінів. Натисніть на статтю, щоб побачити її зв\'язки.');
    if (qt) return mapTerm(el, qt, intro);
    if (qa) return mapArticle(el, qa, intro);
    mapOverview(el, intro);
  }

  function mapOverview(el, intro) {
    var narrow = (el.clientWidth || window.innerWidth) < 620, W = narrow ? 640 : 1000, H = mapHeight(narrow);
    var A = arts(), ids = Object.keys(A), L = layout(W, H), pos = L.pos, md = mapData();
    var deg = {}; ids.forEach(function (a) { deg[a] = neighbours(a, mState.people).length; });
    var lines = "";
    Object.keys(md.pair).forEach(function (k) {
      var ab = k.split("|"), n = md.pair[k].length;
      lines += '<path class="cm-l' + (n < 2 ? ' weak' : '') + '" data-a="' + ab[0] + '" data-b="' + ab[1] + '" d="' + curve(pos[ab[0]], pos[ab[1]], L.cx, L.cy) + '" stroke-width="' + Math.min(6, 0.8 + n * 0.8).toFixed(1) + '"/>';
    });
    if (mState.people) Object.keys(md.ppair).forEach(function (k) {
      var ab = k.split("|"); if (md.pair[k]) return;
      lines += '<path class="cm-l cm-lp" data-a="' + ab[0] + '" data-b="' + ab[1] + '" d="' + curve(pos[ab[0]], pos[ab[1]], L.cx, L.cy) + '"/>';
    });
    var labels = L.groups.map(function (g) {
      return '<text class="cm-g" x="' + g.x.toFixed(1) + '" y="' + g.y.toFixed(1) + '" text-anchor="' + (g.ox < 0 ? "end" : "start") + '">' + esc(g.g.title) + '</text>';
    }).join("");
    var nodes = ids.map(function (a) {
      var p = pos[a], r = 6 + Math.min(7, deg[a] * 0.45);
      return '<g class="cm-n tone-' + tone(a) + '" data-a="' + a + '" tabindex="0" role="button" aria-label="' + esc(A[a].meta.title) + '">' +
        '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="' + r.toFixed(1) + '"/>' + sideText(p.x, p.y, p.ox, p.oy, r, V.short[a] || A[a].meta.title) + '</g>';
    }).join("");
    el.innerHTML = intro +
      '<div class="cm-bar">' + mapSearch() + '<label class="cm-toggle"><input type="checkbox" id="cmPeople"' + (mState.people ? " checked" : "") + '> Також зв\'язки через учених</label></div>' +
      '<div class="cm-wrap"><svg class="cmap' + (narrow ? ' narrow' : '') + '" id="cmap" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Карта зв\'язків між статтями">' +
      L.secs.map(function (x) { return '<text class="cm-sec" x="' + x.x.toFixed(1) + '" y="' + x.y.toFixed(1) + '" text-anchor="' + (x.ox < 0 ? "end" : "start") + '">' + esc(x.s.title) + '</text>'; }).join("") +
      '<g class="cm-ls">' + lines + '</g>' + labels + '<g>' + nodes + '</g></svg></div>' +
      '<div class="cm-panel" id="cmPanel"></div>';
    var svg = $("#cmap", el), panel = $("#cmPanel", el);
    function mark(aid) {
      svg.classList.toggle("has-sel", !!aid);
      var near = {}; if (aid) { near[aid] = 1; neighbours(aid, mState.people).forEach(function (r) { near[r.a] = 1; }); }
      each(svg.querySelectorAll(".cm-n"), function (g) { var a = g.getAttribute("data-a"); g.classList.toggle("on", a === aid); g.classList.toggle("near", !!near[a] && a !== aid); });
      each(svg.querySelectorAll(".cm-l"), function (l) { l.classList.toggle("on", !!aid && (l.getAttribute("data-a") === aid || l.getAttribute("data-b") === aid)); });
    }
    function select(aid) {
      mState.sel = aid; mark(aid);
      if (!aid) { panel.innerHTML = '<p class="muted cm-hint">' + PSY.icon("info") + 'Натисніть на будь-яку статтю на карті.</p>'; return; }
      var nb = neighbours(aid, mState.people);
      panel.innerHTML = '<div class="cm-ph"><span class="tile tone-' + tone(aid) + '">' + PSY.icon(A[aid].meta.icon) + '</span><div><small class="muted">' + esc(A[aid].group.title) + '</small><h2>' + esc(A[aid].meta.title) + '</h2></div></div>' +
        '<div class="cm-actions"><a class="primary-btn" href="#/map?a=' + aid + '">' + PSY.icon("circles") + 'Зв\'язки ближче</a><a class="ghost-btn" href="' + artHref(aid) + '">' + PSY.icon("book") + 'Читати статтю</a></div>' +
        (nb.length ? '<h3>Пов\'язані статті: ' + nb.length + '</h3><ul class="cm-nb">' + nb.slice(0, 12).map(function (r) {
          return '<li><a href="#/map?a=' + r.a + '" data-sel="' + r.a + '">' + esc(A[r.a].meta.title) + '</a><span class="muted">' +
            (r.t.length ? r.t.slice(0, 4).map(termName).map(esc).join(", ") + (r.t.length > 4 ? " та ще " + (r.t.length - 4) : "") : "") +
            (mState.people && r.p.length ? (r.t.length ? " · " : "") + r.p.map(function (id) { return esc(PEOPLE[id].name); }).join(", ") : "") + '</span></li>';
        }).join("") + '</ul>' : '<p class="muted">Спільних термінів з іншими статтями немає.</p>');
      each(panel.querySelectorAll("[data-sel]"), function (a) {
        a.addEventListener("click", function (e) { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); select(a.getAttribute("data-sel")); scrollIntoViewIfNeeded(); });
      });
    }
    function scrollIntoViewIfNeeded() { var r = svg.getBoundingClientRect(); if (r.top < 0) svg.scrollIntoView({ behavior: "smooth", block: "start" }); }
    each(svg.querySelectorAll(".cm-n"), function (g) {
      var a = g.getAttribute("data-a");
      g.addEventListener("click", function () { select(mState.sel === a ? null : a); });
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(a); } });
      g.addEventListener("mouseenter", function () { if (!mState.sel) mark(a); });
      g.addEventListener("mouseleave", function () { if (!mState.sel) mark(null); });
    });
    svg.addEventListener("click", function (e) { if (!e.target.closest(".cm-n")) select(null); });
    $("#cmPeople", el).addEventListener("change", function (e) { mState.people = e.target.checked; mapOverview(el, intro); });
    select(mState.sel && A[mState.sel] ? mState.sel : null);
    bindSearch(el);
  }

  /* one article in the middle, related articles around it, the shared terms between them */
  function mapArticle(el, aid, intro) {
    var narrow = (el.clientWidth || window.innerWidth) < 620;
    var A = arts(), W = narrow ? 700 : 1000, H = narrow ? 940 : 760, cx = W / 2, cy = H / 2;
    var RX2 = narrow ? 245 : 390, RY2 = narrow ? 390 : 285, RX1 = narrow ? 125 : 206, RY1 = narrow ? 200 : 165;
    var nb = neighbours(aid, true).slice(0, 12);
    if (!nb.length) nb = [];
    /* order around the circle by topic so related topics sit side by side */
    nb.sort(function (x, y) { return A[x.a].i - A[y.a].i; });
    var ang = {}, out = "";
    nb.forEach(function (r, i) { ang[r.a] = -Math.PI / 2 + i / nb.length * Math.PI * 2; });
    var tmap = {};
    nb.forEach(function (r) { r.t.forEach(function (k) { (tmap[k] = tmap[k] || []).push(r.a); }); });
    var terms = Object.keys(tmap).sort(function (a, b) { return tmap[b].length - tmap[a].length || termName(a).localeCompare(termName(b), "uk"); }).slice(0, narrow ? 9 : 14);
    var tAng = terms.map(function (k) {
      var sx = 0, sy = 0; tmap[k].forEach(function (a) { sx += Math.cos(ang[a]); sy += Math.sin(ang[a]); });
      return { k: k, a: Math.atan2(sy, sx) };
    }).sort(function (x, y) { return x.a - y.a; });
    var gap = Math.min(0.42, Math.PI * 2 / Math.max(1, tAng.length));       // keep term labels apart
    for (var it = 0; it < 60; it++) for (var i = 0; i < tAng.length; i++) {
      var a = tAng[i], b = tAng[(i + 1) % tAng.length], d = b.a - a.a; if (i === tAng.length - 1) d += Math.PI * 2;
      if (tAng.length > 1 && d < gap) { var m = (gap - d) / 2; a.a -= m; b.a += m; }
    }
    var tPos = {}; tAng.forEach(function (t) { tPos[t.k] = { x: cx + Math.cos(t.a) * RX1, y: cy + Math.sin(t.a) * RY1 }; });
    var aPos = {}; nb.forEach(function (r) { aPos[r.a] = { x: cx + Math.cos(ang[r.a]) * RX2, y: cy + Math.sin(ang[r.a]) * RY2 }; });
    nb.forEach(function (r) {
      var via = r.t.filter(function (k) { return tPos[k]; });
      if (!via.length) out += '<line class="cm-l ' + (r.t.length ? "" : "cm-lp") + '" x1="' + cx + '" y1="' + cy + '" x2="' + aPos[r.a].x.toFixed(1) + '" y2="' + aPos[r.a].y.toFixed(1) + '"/>';
      via.forEach(function (k) { out += '<line class="cm-l" x1="' + tPos[k].x.toFixed(1) + '" y1="' + tPos[k].y.toFixed(1) + '" x2="' + aPos[r.a].x.toFixed(1) + '" y2="' + aPos[r.a].y.toFixed(1) + '"/>'; });
    });
    terms.forEach(function (k) { out += '<line class="cm-l cm-lc" x1="' + cx + '" y1="' + cy + '" x2="' + tPos[k].x.toFixed(1) + '" y2="' + tPos[k].y.toFixed(1) + '"/>'; });
    var nodes = '<g class="cm-n cm-center tone-' + tone(aid) + '" transform="translate(' + cx + ',' + cy + ')"><circle r="26"/>' + svgText(0, 46, V.short[aid] || A[aid].meta.title, "cm-big") + '</g>';
    terms.forEach(function (k) {
      nodes += '<a href="#/map?t=' + encodeURIComponent(k) + '" class="cm-t"><g transform="translate(' + tPos[k].x.toFixed(1) + ',' + tPos[k].y.toFixed(1) + ')"><rect x="-6" y="-6" width="12" height="12" rx="2"/>' +
        svgText(0, 19, termName(k), "cm-tl") + '<title>Термін: ' + esc(termName(k)) + '</title></g></a>';
    });
    nb.forEach(function (r) {
      nodes += '<a href="#/map?a=' + r.a + '" class="cm-n tone-' + tone(r.a) + '"><g transform="translate(' + aPos[r.a].x.toFixed(1) + ',' + aPos[r.a].y.toFixed(1) + ')"><circle r="12"/>' +
        svgText(0, 28, V.short[r.a] || A[r.a].meta.title) + '<title>' + esc(A[r.a].meta.title) + '</title></g></a>';
    });
    var own = mapData().aTerms[aid] || [];
    var ppl = V.people.filter(function (p) { return p.articles.indexOf(aid) >= 0; });
    el.innerHTML = intro +
      '<div class="cm-bar"><a class="ghost-btn sm" href="#/map">' + PSY.icon("arrowLeft") + 'Уся карта</a>' + mapSearch() + '</div>' +
      '<div class="cm-wrap cm-ego"><svg class="cmap" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Зв\'язки статті «' + esc(A[aid].meta.title) + '»"><g class="cm-ls">' + out + '</g><g>' + nodes + '</g></svg></div>' +
      '<p class="muted cm-note">Кола — статті, квадрати — спільні терміни. Натисніть на коло, щоб перейти до зв\'язків іншої статті, або на квадрат — щоб побачити, де ще пояснюється термін.' + (nb.some(function (r) { return !r.t.length; }) ? ' Пунктир — статті, пов\'язані лише спільними вченими.' : '') + '</p>' +
      '<div class="cm-panel"><div class="cm-ph"><span class="tile tone-' + tone(aid) + '">' + PSY.icon(A[aid].meta.icon) + '</span><div><small class="muted">' + esc(A[aid].group.title) + '</small><h2>' + esc(A[aid].meta.title) + '</h2></div></div>' +
      '<div class="cm-actions"><a class="primary-btn" href="' + artHref(aid) + '">' + PSY.icon("book") + 'Читати статтю</a></div>' +
      (nb.length ? '<h3>Пов\'язані статті</h3><ul class="cm-nb">' + neighbours(aid, true).map(function (r) {
        return '<li><a href="#/map?a=' + r.a + '">' + esc(A[r.a].meta.title) + '</a><span class="muted">' +
          (r.t.length ? 'Терміни: ' + r.t.map(termName).map(esc).join(", ") : "") + (r.p.length ? (r.t.length ? ". " : "") + 'Учені: ' + r.p.map(function (id) { return esc(PEOPLE[id].name); }).join(", ") : "") + '</span></li>';
      }).join("") + '</ul>' : '') +
      (ppl.length ? '<h3>Учені в статті</h3><div class="vis-chips">' + ppl.map(chip).join("") + '</div>' : '') +
      '<h3>Усі терміни статті: ' + own.length + '</h3><div class="cm-terms">' + own.slice().sort(function (a, b) { return termName(a).localeCompare(termName(b), "uk"); }).map(function (k) {
        return '<a href="#/map?t=' + encodeURIComponent(k) + '"' + (mapData().tArts[k].length > 1 ? ' class="multi" title="Пояснюється в кількох статтях"' : '') + '>' + esc(termName(k)) + '</a>';
      }).join("") + '</div></div>';
    bindSearch(el);
  }

  /* one term in the middle, the articles that explain it around */
  function mapTerm(el, k, intro) {
    var A = arts(), G = PSY.glossaryData[k], list = mapData().tArts[k].slice().sort(function (a, b) { return A[a].i - A[b].i; });
    var narrow = (el.clientWidth || window.innerWidth) < 620;
    var W = narrow ? 700 : 1000, H = narrow ? (list.length > 6 ? 900 : 700) : (list.length > 6 ? 700 : 560), cx = W / 2, cy = H / 2, R = list.length > 1 ? Math.min(narrow ? 330 : 250, H / 2 - 70) : 0, KX = narrow ? 0.7 : 1.45;
    var out = "", nodes = "";
    list.forEach(function (a, i) {
      var t = -Math.PI / 2 + i / list.length * Math.PI * 2, x = cx + Math.cos(t) * R * KX, y = cy + Math.sin(t) * R;
      if (list.length === 1) { x = cx; y = cy + 170; }
      out += '<line class="cm-l" x1="' + cx + '" y1="' + cy + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '"/>';
      nodes += '<a href="#/map?a=' + a + '" class="cm-n tone-' + tone(a) + '"><g transform="translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ')"><circle r="14"/>' +
        svgText(0, 32, V.short[a] || A[a].meta.title) + '<title>' + esc(A[a].meta.title) + '</title></g></a>';
    });
    nodes = '<g class="cm-t cm-center"><g transform="translate(' + cx + ',' + cy + ')"><rect x="-13" y="-13" width="26" height="26" rx="5"/>' + svgText(0, 36, G.term, "cm-big") + '</g></g>' + nodes;
    el.innerHTML = intro +
      '<div class="cm-bar"><a class="ghost-btn sm" href="#/map">' + PSY.icon("arrowLeft") + 'Уся карта</a>' + mapSearch() + '</div>' +
      '<div class="cm-wrap cm-ego"><svg class="cmap" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Статті, де пояснюється термін «' + esc(G.term) + '»"><g class="cm-ls">' + out + '</g><g>' + nodes + '</g></svg></div>' +
      '<div class="cm-panel"><small class="muted">Термін</small><h2>' + esc(G.term) + '</h2><p>' + esc(G.def) + '</p>' +
      '<div class="cm-actions"><a class="ghost-btn" href="#/glossary?t=' + encodeURIComponent(k) + '">' + PSY.icon("glossary") + 'У словнику</a></div>' +
      '<h3>' + (list.length > 1 ? 'Пояснюється в ' + list.length + ' ' + words(list.length, "статті", "статтях", "статтях") : 'Пояснюється в одній статті') + '</h3><ul class="cm-nb">' + list.map(function (a) {
        return '<li><a href="#/map?a=' + a + '">' + esc(A[a].meta.title) + '</a>' + (G.ex && G.ex[a] ? '<span class="muted">' + esc(G.ex[a]) + '</span>' : '') + '</li>';
      }).join("") + '</ul></div>';
    bindSearch(el);
  }

  /* ================= block under an article ================= */
  function articleBlock(aid) {
    var ppl = BY_TIME.filter(function (p) { return p.articles.indexOf(aid) >= 0; });
    var ev = V.timeline.filter(function (e) { return e.a === aid; });
    var demos = PSY.Demos ? PSY.Demos.forArticle(aid) : [];
    var n = neighbours(aid, false).length;
    var html = '<section class="vis-block"><h2>' + PSY.icon("eye") + 'Наочно</h2>';
    if (demos.length) html += '<h3>Спробуйте самі</h3><div class="vis-demos">' + demos.map(function (d) {
      return '<a class="vis-demo-link" href="#/demo/' + d.id + '"><span class="tile tone-' + d.tone + '">' + PSY.icon(d.icon) + '</span><span><b>' + esc(d.title) + '</b><small>' + esc(d.short) + '</small></span></a>';
    }).join("") + '</div>';
    if (ppl.length) html += '<h3>Учені в цій статті</h3><div class="vis-chips">' + ppl.map(chip).join("") + '</div>';
    if (ev.length) html += '<h3>На стрічці історії</h3><ol class="vis-events">' + ev.map(function (e) { return '<li><b>' + esc(e.y) + '</b><span>' + esc(e.t) + '</span></li>'; }).join("") + '</ol>';
    html += '<div class="vis-actions"><a class="ghost-btn sm" href="#/map?a=' + aid + '">' + PSY.icon("circles") + 'Зв\'язки на карті понять' + (n ? ' · ' + n : '') + '</a>' +
      (ev.length ? '<a class="ghost-btn sm" href="#/timeline">' + PSY.icon("timeline") + 'Стрічка історії</a>' : '') + '</div></section>';
    return html;
  }

  PSY.Visual = {
    renderTimeline: renderTimeline, renderPeople: renderPeople, renderPerson: renderPerson, renderMap: renderMap,
    articleBlock: articleBlock, people: V.people, person: function (id) { return PEOPLE[id] || null; }, _mapData: mapData, _neighbours: neighbours
  };
})();
