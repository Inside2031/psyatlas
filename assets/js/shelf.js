/* PsyAtlas — the bookshelf on the home page.
   Every section is a book standing spine out on an oak shelf. First click: the book comes off the shelf and shows its cover.
   Second click: it opens, pages turn, and the contents of the section are printed on the spread.
   The boxes are real 3D (CSS transforms), cloth / paper / oak pictures are rendered in Blender (work/shelf/). */
window.PSY = window.PSY || {};
(function () {
  "use strict";
  var IMG = "assets/img/shelf/", V = "?v=1", VS = "?v=2";
  /* section id: height of the book, cloth, ink. A new section without a picture gets a plain cloth book with a printed title. */
  var BOOKS = {
    zagalna: [436, "#2443d8", "#ffffff"], vikova: [450, "#f2b32a", "#17181c"], socialna: [418, "#dd4128", "#ffffff"],
    osobystist: [442, "#1a1b21", "#f3a9c4"], klinichna: [428, "#86c5e6", "#17181c"], kryzova: [404, "#ea7a2a", "#17181c"],
    viyna: [438, "#46573a", "#ffffff"], simeyna: [424, "#f0a3bf", "#17181c"], seksolohiya: [450, "#951c48", "#ffffff"],
    spilkuvannya: [414, "#0d7a63", "#ffffff"], pratsya: [432, "#f3f1ec", "#17181c"], pedahohichna: [444, "#6a4ed0", "#ffffff"],
    psykhofiziolohiya: [410, "#c6d544", "#17181c"]
  };
  var ASPECT = 0.7, PERSP = 1500, CUTS = [0, 40, 92, 308, 360, 400], LEAVES = 3, BEND = 7;
  var calm = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function words(n, f1, f2, f5) { var a = n % 100, b = a % 10; if (a > 10 && a < 20) return f5; if (b > 1 && b < 5) return f2; return b === 1 ? f1 : f5; }
  function count(sec) { return sec.groups.reduce(function (n, g) { return n + g.articles.length; }, 0); }
  function live() { return PSY.sections.filter(function (s) { return !s.soon; }); }
  function info(sec) {
    var b = BOOKS[sec.id], n = count(sec);
    return { sec: sec, id: sec.id, n: n, own: !!b, h: b ? b[0] : 426, bg: b ? b[1] : "#5b6470", ink: b ? b[2] : "#ffffff", t: 50 + n * 3.2 };
  }
  function el(cls, css, html) { var d = document.createElement("div"); d.className = cls; if (css) d.style.cssText = css; if (html) d.innerHTML = html; return d; }
  function px(v) { return Math.round(v * 100) / 100 + "px"; }
  function box(w, h) { return "width:" + px(w) + ";height:" + px(h) + ";left:" + px(-w / 2) + ";top:" + px(-h / 2) + ";"; }

  /* ---------- a book as a 3D box; the origin is its centre, the front cover looks at +z, the spine at −x ---------- */
  function buildBook(b, D, H, T, withCover) {
    var root = el("bk3"), k = H / 440, brd = Math.max(2, 4.5 * k), over = Math.max(3, 6 * k), B = T * 0.17;
    root.style.setProperty("--cloth", b.bg); root.style.setProperty("--ink", b.ink);
    // spine: a real arc made of flat strips; the title sits whole on the wide middle one
    var sp = el("bk-spine", "transform:translateX(" + px(-D / 2) + ") rotateY(-90deg)");
    var R = (T * T / 4 + B * B) / (2 * B), P = [];
    for (var i = 0; i < CUTS.length; i++) { var s = T * (CUTS[i] / 400 - 0.5); P.push([s, Math.sqrt(R * R - s * s) - (R - B)]); }
    sp.appendChild(el("bk-core", box(T, H - 2)));
    for (i = 0; i < CUTS.length - 1; i++) {
      var ds = P[i + 1][0] - P[i][0], dz = P[i + 1][1] - P[i][1], len = Math.hypot(ds, dz), cw = CUTS[i + 1] - CUTS[i];
      // whole pixels inside and a scale outside: otherwise the browser rounds every strip on its own and letters get seams
      sp.appendChild(el("bk-strip", "width:" + (cw + 2) + "px;height:950px;left:0;top:0;transform-origin:0 0;" +
        "transform:translate3d(" + px(P[i][0]) + "," + px(-H / 2) + "," + px(P[i][1]) + ") rotateY(" + (-Math.atan2(dz, ds) * 180 / Math.PI).toFixed(3) + "deg) scale3d(" + (len / cw).toFixed(5) + "," + (H / 950).toFixed(5) + ",1);" +
        (b.own ? "background-image:url(" + IMG + "s-" + b.id + ".webp" + VS + ");" : "") +
        "background-size:400px 950px;background-position:" + -CUTS[i] + "px 0",
        // the number of articles at the foot of the spine; the strip is stretched unevenly, the scale keeps the letters in shape
        i === 2 ? '<span class="bk-cnt" style="transform:translateX(-50%) scaleX(' + ((H / 950) / (len / cw)).toFixed(4) + ')"><b>' + b.n + '</b>' + words(b.n, "стаття", "статті", "статей") + '</span>' : ""));
    }
    if (!b.own) sp.appendChild(el("bk-spine-t", "width:" + px(H) + ";height:" + px(T) + ";left:" + px(-H / 2) + ";top:" + px(-T / 2) + ";font-size:" + px(T * 0.42) + ";transform:translateZ(" + px(B + 1) + ") rotate(-90deg)", esc(b.sec.title)));
    root.appendChild(sp); root.spine = sp;
    // back board and page block
    root.appendChild(el("bk-face bk-back", box(D, H) + "transform:translateZ(" + px(-T / 2) + ") rotateY(180deg)"));
    root.appendChild(el("bk-face bk-inner", box(D, H) + "transform:translateZ(" + px(-T / 2 + brd) + ")"));
    root.appendChild(el("bk-face bk-fore", box(T - 2 * brd, H - 2 * over) + "transform:translateX(" + px(D / 2 - over) + ") rotateY(90deg)"));
    [-1, 1].forEach(function (s) {                                   // top and bottom: paper sunk between the boards
      var rot = "rotateX(" + (s < 0 ? 90 : -90) + "deg)";
      root.appendChild(el("bk-face bk-edge", box(D - over, T - 2 * brd) + "margin-left:" + px(-over / 2) + ";transform:translateY(" + px(s * (H / 2 - over)) + ") " + rot));
      var cap = el("bk-face bk-cap", box(D, T) + "border-width:" + px(brd) + " 0;transform:translateY(" + px(s * (H / 2 - 0.5)) + ") " + rot);
      cap.appendChild(el("bk-arc", "left:" + px(-B) + ";top:" + px(-brd) + ";width:" + px(B + 5 * k) + ";height:" + px(T)));
      root.appendChild(cap);
    });
    if (withCover) {
      var cv = el("bk-cover", "transform:translate3d(" + px(-D / 2) + ",0," + px(T / 2) + ")");
      var at = "width:" + px(D) + ";height:" + px(H) + ";left:0;top:" + px(-H / 2) + ";";
      var out = el("bk-face bk-front", at + (b.own ? "background-image:url(" + IMG + "c-" + b.id + ".webp" + V + ")" : ""), b.own ? "" : "<b>" + esc(b.sec.title) + "</b>");
      cv.appendChild(out);
      cv.appendChild(el("bk-face bk-endpaper", at + "transform:translateZ(" + px(-brd) + ") rotateY(180deg)"));
      cv.appendChild(el("bk-rim", "width:" + px(brd) + ";height:" + px(H) + ";left:" + px(D - brd / 2) + ";top:" + px(-H / 2) + ";transform:translateZ(" + px(-brd / 2) + ") rotateY(90deg)"));
      root.appendChild(cv); root.cover = cv;
    } else root.appendChild(el("bk-face bk-front plain", box(D, H) + "transform:translateZ(" + px(T / 2) + ")"));
    root.dim = { D: D, H: H, T: T, brd: brd, over: over };
    return root;
  }

  /* ---------- the shelf ---------- */
  var host = null, seen = 0, current = null;
  function layout() {
    if (!host) return;
    var cs = getComputedStyle(host), W = host.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); if (!W || W === seen) return; seen = W;
    var list = live().map(info), sum = list.reduce(function (s, b) { return s + b.t + 2; }, 0), rows = 1, k;
    for (; rows < 6; rows++) { k = Math.min(W >= 1000 ? 1.06 : 0.86, (W - 28) / (sum / rows + (rows > 1 ? 52 : 0))); if (k >= (W >= 1000 ? 0.8 : 0.5)) break; }
    var parts = [], left = list.slice(), rest = sum;
    for (var r = 0; r < rows; r++) {
      var want = rest / (rows - r), got = 0, row = [];
      while (left.length && (r === rows - 1 || !row.length || got + left[0].t / 2 < want)) { got += left[0].t + 2; row.push(left.shift()); }
      rest -= got; parts.push(row);
    }
    var mark = bookmark();
    host.innerHTML = ""; host.style.setProperty("--k", k);
    parts.forEach(function (row) {
      var w = row.reduce(function (s, b) { return s + b.t * k + 1.5; }, 0), hMax = 450 * k, D = 312 * k, lip = 40 * k;
      var scene = el("sh-scene", "height:" + px(hMax + 24 * k + 62 * k) + ";perspective:" + PERSP + "px;perspective-origin:50% " + px(-130 * k));
      var base = el("sh-base", "top:" + px(hMax + 24 * k) + ";left:" + px((W - w) / 2));
      var bw = Math.min(W, w + 90 * k), bx = (w - bw) / 2;
      base.appendChild(el("sh-wall", "left:" + px(-10 * k) + ";width:" + px(w + 20 * k) + ";height:" + px(hMax * 0.93) + ";bottom:0;transform:translateZ(" + px(-D - 26 * k) + ")"));
      base.appendChild(el("sh-top", "left:" + px(bx) + ";width:" + px(bw) + ";height:" + px(D + lip + 30 * k) + ";transform:translateZ(" + px(lip) + ") rotateX(-90deg)"));
      base.appendChild(el("sh-front", "left:" + px(bx) + ";width:" + px(bw) + ";height:" + px(34 * k) + ";transform:translateZ(" + px(lip) + ")"));
      base.appendChild(el("sh-under", "left:" + px(bx + 14 * k) + ";width:" + px(bw - 28 * k) + ";height:" + px(26 * k) + ";top:" + px(34 * k) + ";transform:translateZ(" + px(-D) + ")"));
      var x = 0;
      row.forEach(function (b) {
        var T = b.t * k, H = b.h * k;
        var a = document.createElement("a");
        a.className = "bk"; a.href = "#/s/" + b.id; a.draggable = false;
        a.setAttribute("data-book", b.id); a.setAttribute("aria-haspopup", "dialog");
        a.setAttribute("aria-label", b.sec.title + ", " + b.n + " " + words(b.n, "стаття", "статті", "статей") + ". Узяти книжку з полиці");
        a.style.cssText = "left:" + px(x) + ";width:" + px(T) + ";height:" + px(H) + ";";
        var in3 = el("bk-in", "transform-origin:50% 50% " + px(-D / 2));
        var bk = buildBook(b, D * b.h / 450, H, T, false);
        bk.style.transform = "translateZ(" + px(-D * b.h / 900) + ") rotateY(90deg)";
        in3.appendChild(bk); a.appendChild(in3);
        base.appendChild(a);
        if (mark && mark.sec === b.id) {                                 // the bookmark: lies on the board, hangs over its edge and leads to the article
          var mw = 17 * k, mx = x + T * 0.56, far = mx > w * 0.55, m = markLink(mark, "bk-mark");
          m.style.cssText = "left:" + px(mx) + ";width:" + px(mw) + ";--z:" + px(lip + 1);
          m.appendChild(el("bk-ribbon lies", "height:" + px(lip + 1)));
          m.appendChild(el("bk-ribbon"));
          var tag = el("bm-tag", (far ? "right" : "left") + ":" + px(mw + 9) + ";top:" + px(34 * k + 9) + ";max-width:" + px((far ? mx + (W - w) / 2 : W - (W - w) / 2 - mx - mw) - 14), esc(mark.title));
          m.appendChild(tag); base.appendChild(m);
          scene.style.height = px(hMax + 24 * k + Math.max(62 * k, 34 * k + 44)); scene.style.zIndex = 1;      // room for the tag, above the shadow of the next shelf
        }
        x += T + 1.5;
      });
      scene.appendChild(base); host.appendChild(scene);
    });
  }
  /* the article read last: {sec, title, href}; the bookmark stands in its book */
  function bookmark() {
    var m = /^#\/a\/[a-z0-9-]+\/([a-z0-9-]+)/.exec((PSY.progress && PSY.progress.last()) || ""), res = null;
    if (m) live().forEach(function (s) { s.groups.forEach(function (g) { g.articles.forEach(function (x) { if (x.id === m[1]) res = { sec: s.id, title: x.title, href: "#/a/" + s.id + "/" + x.id }; }); }); });
    return res;
  }
  function markLink(mark, cls) {
    var a = document.createElement("a"); a.className = cls; a.href = mark.href; a.draggable = false;
    a.setAttribute("aria-label", "Закладка. Відкрити статтю «" + mark.title + "»"); return a;
  }
  /* a satin ribbon with a slight wave and a cut end */
  function ribbonSvg(w, len) {
    var l = [], r = [], n = 40, amp = w * 0.17;
    for (var i = 0; i <= n; i++) {
      var y = len * i / n, x = 4 + amp + amp * Math.sin(i / n * 7.4 + 0.6);
      l.push(x.toFixed(2) + " " + y.toFixed(1)); r.unshift((x + w).toFixed(2) + " " + y.toFixed(1));
    }
    var e = l[n].split(" "), d = "M" + l.join("L") + "L" + (+e[0] + w / 2).toFixed(2) + " " + (len - w * 0.62).toFixed(1) + "L" + r.join("L") + "Z", W = w + 2 * amp + 12;
    return '<svg width="' + W.toFixed(1) + '" height="' + (len + 6).toFixed(1) + '" aria-hidden="true"><defs>' +
      '<linearGradient id="bmA"><stop offset="0" stop-color="#8f1c10"/><stop offset=".22" stop-color="#c93020"/><stop offset=".5" stop-color="#e2513a"/><stop offset=".8" stop-color="#c02c1b"/><stop offset="1" stop-color="#8a1a0f"/></linearGradient>' +
      '<linearGradient id="bmB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".3"/><stop offset=".05" stop-color="#000" stop-opacity="0"/><stop offset=".3" stop-color="#fff" stop-opacity=".16"/><stop offset=".5" stop-color="#000" stop-opacity=".1"/><stop offset=".74" stop-color="#fff" stop-opacity=".14"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></linearGradient></defs>' +
      '<path d="' + d + '" transform="translate(3.4 2.6)" fill="#2a1c08" opacity=".13"/><path d="' + d + '" transform="translate(1.6 1.2)" fill="#2a1c08" opacity=".24"/>' +
      '<path d="' + d + '" fill="url(#bmA)"/><path d="' + d + '" fill="url(#bmB)"/></svg>';
  }
  function preload(id) { if (BOOKS[id]) { var i = new Image(); i.src = IMG + "c-" + id + ".webp" + V; } }

  /* ---------- contents printed on the pages ---------- */
  /* a finished test: green tick and the best result, as in the menu and on the tests page */
  function passed(q, bare) {
    var best = Math.round(+q.best) || 0;
    return '<span class="pg-n done" title="Тест пройдено. Найкращий результат: ' + best + '%"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="8"/><path d="M4.3 8.3l2.5 2.5 4.9-5.3"/></svg>' + (bare ? "" : '<span class="pg-w">тест </span>') + '<span class="pg-p">' + best + '%</span></span>';
  }
  function headHtml(sec) {
    var all = 0, read = 0, tests = 0, exam = PSY.progress.quiz("exam:" + sec.id);
    sec.groups.forEach(function (g) { g.articles.forEach(function (m) { all++; if (PSY.progress.isRead(m.id)) read++; if (PSY.progress.quiz(m.id)) tests++; }); });
    var done = tests + " " + words(tests, "тест", "тести", "тестів");
    var stat = read ? "Прочитано " + read + " з " + all + (tests ? ", пройдено " + done : "") + "." : tests ? "Пройдено " + done + " з " + all + "." : "";
    return '<h2 id="bookTitle">' + esc(sec.title) + '</h2><p class="pg-tag">' + esc(sec.tagline) + '</p>' +
      (stat ? '<p class="pg-stat">' + stat + '</p>' : '') + '<p class="pg-links"><a href="#/s/' + sec.id + '">Сторінка розділу</a> <span class="pg-exam"><a href="#/q/' + sec.id + '/_all">Підсумковий тест</a>' + (exam ? passed(exam, true) : "") + '</span></p>';
  }
  function groupHtml(sec, g) {
    return '<section class="pg-g"><h3>' + esc(g.title) + '</h3><ul>' + g.articles.map(function (m) {
      var a = PSY.articles && PSY.articles[m.id], r = PSY.progress.isRead(m.id), st = !r && PSY.progress.isStarted(m.id), q = PSY.progress.quiz(m.id);
      return '<li><a href="#/a/' + sec.id + '/' + m.id + '"><span class="pg-t">' + esc(m.title) + '</span><i></i>' +
        (q ? passed(q) : '<span class="pg-n' + (r ? " read" : st ? " started" : "") + '">' + (r ? "прочитано" : st ? "читаю" : a ? a.readMinutes + " хв" : "готується") + '</span>') + '</a></li>';
    }).join("") + '</ul></section>';
  }
  function makePages(sec, w, h, single) {
    var m = el("pg pg-measure", "width:" + px(w) + ";height:" + px(h)), inner = el("pg-in"); m.appendChild(inner); document.body.appendChild(m);
    var gs = sec.groups.map(function (g) { return groupHtml(sec, g); }), res = null;
    function fits(html) { inner.innerHTML = html; return inner.scrollHeight <= inner.clientHeight + 1; }
    if (single) { res = { fs: 15.5, tight: " tight", left: "", right: headHtml(sec) + '<p class="pg-c">Зміст</p>' + gs.join("") }; }
    // small window: smaller letters, then marks without the word «тест», then denser lines; scrolling only after all that
    for (var step = 0; !res && step < 27; step++) {
      var fs = 16.5 - step % 9 * 0.5, tight = ["", " tight", " tight dense"][Math.floor(step / 9)];
      m.style.fontSize = fs + "px"; m.className = "pg pg-measure" + tight;
      var left = headHtml(sec) + '<p class="pg-c">Зміст</p>', i = 0;
      while (i < gs.length - 1 && fits(left + gs[i])) left += gs[i++];
      if (i === 0) left = headHtml(sec);                                 // no room for a whole topic under the title: all contents go to the right
      var right = (i ? "" : '<p class="pg-c">Зміст</p>') + gs.slice(i).join("");
      if (fits(right) || step === 26) res = { fs: fs, left: left, right: right, tight: tight };
    }
    m.remove(); return res;
  }

  /* ---------- the book in the reader's hands ---------- */
  function ease(t) { t = Math.max(0, Math.min(1, t)); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function soft(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function part(t, a, b) { return (t - a) / (b - a); }

  function take(id, instant) {
    if (current) return;
    var sec = PSY.sections.find(function (s) { return s.id === id && !s.soon; }), src = host && host.querySelector('[data-book="' + id + '"]');
    if (!sec || !src) return;
    var b = info(sec), vw = document.documentElement.clientWidth, vh = window.innerHeight, single = vw < 760;
    var D, H;
    if (single) { D = Math.min(vw - 30, 460); H = Math.min(vh - 136, D / 0.62); D = Math.min(D, H * 0.78); }
    else { H = Math.min(vh - 130, 700); D = H * ASPECT; if (D * 2 > vw - 70) { D = (vw - 70) / 2; H = D / ASPECT; } }
    D = Math.round(D); H = Math.round(H);
    var T = Math.max(22, H * b.t / b.h * 0.92);
    var stage = el("bs" + (single ? " single" : "")); stage.setAttribute("role", "dialog"); stage.setAttribute("aria-modal", "true"); stage.setAttribute("aria-label", sec.title);
    var back = el("bs-back"), persp = el("bs-persp", "perspective:" + PERSP + "px"), book = buildBook(b, D, H, T, true), d = book.dim;
    book.classList.add("bs-book");
    book.insertBefore(el("bs-shadow", box(D, H) + "transform:translateZ(" + px(-T / 2 - 1) + ")"), book.firstChild);
    var PW = D - d.over - 3, PH = H - 2 * d.over, pages = makePages(sec, PW, PH, single), zR = T / 2 - d.brd;
    function page(cls, html) { var p = el("pg " + cls + pages.tight, "width:" + px(PW) + ";height:" + px(PH) + ";top:" + px(-PH / 2) + ";font-size:" + pages.fs + "px"); p.appendChild(el("pg-in", "", html)); return p; }
    var right = page("pg-r", pages.right), left = page("pg-l", pages.left);
    right.style.left = px(-D / 2); right.style.transform = "translateZ(" + px(zR) + ")";
    left.style.left = px(-D / 2 - PW); left.style.transform = "translateZ(" + px(zR + 0.4) + ")"; left.style.visibility = "hidden";
    // the board under the right-hand pages: seen as a cloth border once the cover is open
    var lip = el("bk-face bk-lip", "width:" + px(D + 5) + ";height:" + px(H) + ";left:" + px(-D / 2 - 5) + ";top:" + px(-H / 2) + ";transform:translateZ(" + px(zR - 7) + ")");
    book.appendChild(lip); book.appendChild(left); book.appendChild(right);
    // the bookmark lies in the fold of the spread and hangs out below, so it can be pressed on the closed book too
    var mark = bookmark(), bm = null;
    if (mark && mark.sec === id) {
      var bw = Math.max(12, Math.min(17, D * 0.034)), tail = Math.max(24, Math.min(54, (vh - (vh - 62) / 2 - 4 - H / 2) - 64));
      bm = markLink(mark, "bm");
      bm.style.cssText = "left:" + px(-D / 2 + PW * 0.014) + ";top:" + px(-PH / 2) + ";width:" + px(bw + 12) + ";height:" + px(PH + d.over + tail) + ";transform:translateZ(" + px(zR + 0.35) + ")";
      bm.innerHTML = ribbonSvg(bw, PH + d.over + tail);
      bm.appendChild(el("bm-tag", "left:" + px(bw + 20) + ";top:" + px(PH + d.over + 5) + ";max-width:" + px(D * 0.86 - bw - 20), esc(mark.title)));
      book.appendChild(bm);
    }
    // leaves that turn: each is a chain of narrow strips, so the paper really bends
    var leaves = [], sw = PW / BEND;
    for (var i = 0; i < LEAVES; i++) {
      var chain = [], parent = book;
      for (var j = 0; j < BEND; j++) {
        var s = el("lf", "width:" + px(sw + 0.5) + ";height:" + px(PH) + ";" + (j ? "left:" + px(sw) + ";top:0" : "left:" + px(-D / 2) + ";top:" + px(-PH / 2)));
        var fa = el("lf-a"), fb = el("lf-b"); s.appendChild(fa); s.appendChild(fb);
        if (i === LEAVES - 1 && !single) {                              // the last leaf already carries the left page on its back
          var c = page("pg-l pg-copy", pages.left); c.setAttribute("aria-hidden", "true"); c.style.top = "0"; c.style.left = px(-(PW - (j + 1) * sw)); fb.appendChild(c);
          c.querySelectorAll("a,[id]").forEach(function (x) { x.removeAttribute("href"); x.removeAttribute("id"); });
        }
        if (j === 0) { fa.classList.add("gut"); fb.classList.add("gut"); }
        parent.appendChild(s); parent = s; chain.push(s);
      }
      leaves.push(chain);
    }
    persp.appendChild(book); stage.appendChild(back); stage.appendChild(persp);
    var bar = el("bs-bar", "", '<button class="primary-btn" data-bs="open">Відкрити книжку</button><button class="ghost-btn" data-bs="close">Поставити на полицю</button>');
    stage.appendChild(bar); document.body.appendChild(stage);

    var st = current = { id: id, stage: stage, src: src, u: 0, v: 0, open: false, raf: 0, closing: false };
    function from() {                                                     // where the book stands on the shelf right now
      var r = src.getBoundingClientRect(), sc = src.closest(".sh-scene"), q = sc.getBoundingClientRect(), k = parseFloat(host.style.getPropertyValue("--k")) || 1;
      return { x: r.left + r.width / 2, y: r.bottom - src.offsetHeight / 2, s: src.offsetHeight / H, ex: q.left + q.width / 2, ey: q.top - 130 * k };
    }
    var F = from();
    function pose() {
      var u = st.u, v = st.v, out = soft(part(u, 0, 0.42)), go = ease(part(u, 0.26, 1)), op = ease(part(v, 0, 0.5)), dip = Math.sin(Math.PI * soft(v)) * D * 0.55, low = soft(part(v, 0, 0.3));
      var cx = vw / 2, cy = (vh - 62) / 2 + 4, s = mix(F.s, mix(single ? 0.9 : 0.9, 1, op), go);
      var x = mix(F.x, cx + (single ? 0 : op * D / 2), go), y = mix(F.y, cy, go);
      var z = mix(-D * F.s / 2 + out * D * F.s * 1.12, -T * s / 2 * (1 - op) - op * zR - dip, go);
      var ry = mix(90, mix(24, 0, op), go), rx = 7 * Math.sin(Math.PI * go) * (1 - op);
      persp.style.perspectiveOrigin = px(mix(F.ex, cx, go)) + " " + px(mix(F.ey, cy - H * 0.72 * (1 - low), go));   // the closed book is seen a little from above
      book.style.transform = "translate3d(" + px(x) + "," + px(y) + "," + px(z) + ") scale3d(" + s + "," + s + "," + s + ") rotateX(" + rx.toFixed(3) + "deg) rotateY(" + ry.toFixed(3) + "deg)";
      back.style.opacity = Math.min(1, u * 1.5);
      bar.style.opacity = soft(part(u, 0.8, 1));
      var ca = -180 * ease(part(v, 0.03, 0.55));
      var sink = soft(part(v, 0.3, 0.6));                                  // the spine folds back under the open pages
      lip.style.display = v > 0.05 ? "" : "none";
      book.spine.style.transform = "translate3d(" + px(-D / 2) + ",0," + px(-(d.brd + 6) * sink) + ") rotateY(-90deg)";
      book.cover.style.transform = "translate3d(" + px(-D / 2) + ",0," + px(T / 2 - (2 * d.brd + 1.5) * sink) + ") rotateY(" + ca.toFixed(3) + "deg)";
      leaves.forEach(function (ch, i) {
        var t = soft(part(v, 0.24 + i * 0.12, 0.76 + i * 0.12)), done = v >= 1, on = v > 0 && !(done);
        ch[0].style.display = on ? "" : "none"; if (!on) return;
        var A = 15 * Math.sin(2 * Math.PI * t) * (1 - i * 0.12), base = -180 * t, sum = 0, shade = [];
        ch.forEach(function (s, j) {
          var a = j ? -A * 0.42 : base + A * 0.9; sum += a;
          shade.push(0.02 + 0.26 * Math.pow(Math.abs(Math.sin(sum * Math.PI / 180)), 1.3));
          s.style.transform = (j ? "" : "translateZ(" + px(zR + 0.5 * (LEAVES - i) * (1 - t) + 0.2 * i * t) + ") ") + "rotateY(" + a.toFixed(3) + "deg)";
        });
        ch.forEach(function (s, j) {                                       // shade runs smoothly from strip to strip
          s.style.setProperty("--s", ((shade[j] + (j ? shade[j - 1] : shade[j])) / 2).toFixed(3));
          s.style.setProperty("--e", ((shade[j] + (j < BEND - 1 ? shade[j + 1] : shade[j])) / 2).toFixed(3));
        });
      });
      left.style.visibility = v >= 1 && !single ? "" : "hidden";
      right.classList.toggle("on", v >= 1); left.classList.toggle("on", v >= 1);
    }
    function run(key, to, ms, done) {
      cancelAnimationFrame(st.raf);
      var a = st[key], t0 = null; ms *= Math.abs(to - a);
      if (instant || calm.matches || ms < 1) { st[key] = to; pose(); if (done) done(); return; }
      (function step(now) {
        if (current !== st) return;
        if (t0 === null) t0 = now;
        var t = Math.min(1, (now - t0) / ms); st[key] = a + (to - a) * t; pose();
        if (t < 1) st.raf = requestAnimationFrame(step); else if (done) done();
      })(performance.now());
    }
    function buttons() {
      stage.classList.toggle("is-open", st.open);
      bar.querySelector('[data-bs="open"]').textContent = st.open ? "Закрити книжку" : "Відкрити книжку";
    }
    function setHash(h) { try { history.replaceState(null, "", h); } catch (e) { } }
    st.at = function (u, v) { cancelAnimationFrame(st.raf); st.u = u; st.v = v; pose(); };      // one still frame (checks)
    st.show = function () { src.classList.add("away"); run("u", 1, 1050, function () { if (!st.open) focus('[data-bs="open"]'); }); };
    st.toggle = function () {
      if (st.closing) return;
      if (st.u < 1) st.u = 1;
      st.open = !st.open; buttons();
      setHash(st.open ? "#/b/" + id : "#/");
      run("v", st.open ? 1 : 0, st.open ? 1900 : 1300);
    };
    st.close = function () {
      if (st.closing) return; st.closing = true; F = from(); setHash("#/");
      function home() { run("u", 0, 900, function () { src.classList.remove("away"); st.end(); try { src.focus({ preventScroll: true }); } catch (e) { } }); }
      stage.classList.add("bye"); st.open = false; stage.classList.remove("is-open");
      if (st.v > 0) run("v", 0, 1000, home); else home();
    };
    st.end = function () { cancelAnimationFrame(st.raf); stage.remove(); src.classList.remove("away"); document.removeEventListener("keydown", st.key, true); window.removeEventListener("resize", st.size); if (current === st) current = null; };
    st.size = function () { 
      var w = document.documentElement.clientWidth; if (w === vw && (single || window.innerHeight === vh)) return;
      var again = st.open && !st.closing; st.end();
      if (!again) return setHash("#/");
      seen = 0; layout(); take(id, true);                                  // turned phone, changed window: the open book is laid out anew
    };   // the address bar of a phone changes only the height
    st.key = function (e) {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); st.close(); return; }
      if (e.key !== "Tab") return;
      var f = Array.prototype.filter.call(stage.querySelectorAll("a[href],button"), function (x) { return x.offsetParent !== null && getComputedStyle(x).visibility !== "hidden" && (x === bm || x.closest(".bs-bar") || st.open); });
      var i = f.indexOf(document.activeElement); e.preventDefault(); e.stopPropagation();
      (f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length] || f[0]).focus({ preventScroll: true });
    };
    function focus(sel) { var x = stage.querySelector(sel); if (x) x.focus({ preventScroll: true, focusVisible: false }); }
    stage.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-bs]");
      if (btn) { btn.getAttribute("data-bs") === "open" ? st.toggle() : st.close(); return; }
      if (e.target.closest(".pg a[href], .bm")) return;                     // a topic or the bookmark: the link itself opens the article
      if (e.target.closest(".bs-book")) { if (!st.open) st.toggle(); return; }
      if (e.target.closest(".bs-bar")) return;
      st.close();
    });
    stage.addEventListener("wheel", function (e) { var p = e.target.closest(".pg-in"); if (!p || p.scrollHeight <= p.clientHeight + 1) e.preventDefault(); }, { passive: false });
    stage.addEventListener("touchmove", function (e) { var p = e.target.closest(".pg-in"); if (!p || p.scrollHeight <= p.clientHeight + 1) e.preventDefault(); }, { passive: false });
    document.addEventListener("keydown", st.key, true); window.addEventListener("resize", st.size);
    pose();
    if (instant) { src.classList.add("away"); st.u = 1; st.open = true; buttons(); st.v = 1; pose(); setHash("#/b/" + id); instant = false; }
    else st.show();
    return st;
  }

  /* ---------- public ---------- */
  function mount(root, openId) {
    host = root; seen = 0; layout();
    root.addEventListener("click", function (e) {
      var a = e.target.closest("[data-book]"); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault(); take(a.getAttribute("data-book"));
    });
    ["pointerover", "focusin"].forEach(function (ev) {
      root.addEventListener(ev, function (e) { var a = e.target.closest("[data-book]"); if (a && !a.warm) { a.warm = 1; preload(a.getAttribute("data-book")); } });
    });
    if (openId) take(openId, true);
  }
  function stop() { if (current) current.end(); host = null; }
  var rt = 0;
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if (host && !current) layout(); }, 120); });
  PSY.Shelf = { mount: mount, stop: stop, colors: BOOKS, _state: function () { return current; } };
})();
