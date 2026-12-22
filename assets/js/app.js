/* PsyAtlas — app: content loading, routing, pages, term tooltips, summary drawer, search, settings. */
window.PSY = window.PSY || {};
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var view = $("#view");

  /* ================= content registry ================= */
  PSY.articles = Object.create(null);
  PSY.article = function (a) {
    if (!a || !a.id) return;
    // reading time from the real length (~170 words per minute)
    var n = (a.body || "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
    a.words = n; a.readMinutes = Math.max(1, Math.round(n / 170));
    PSY.articles[a.id] = a;
  };

  var ORDER = [];          // flat list of {section, group, meta}
  var INDEX = Object.create(null);          // article id -> entry
  PSY.sections.forEach(function (sec) {
    (sec.groups || []).forEach(function (g) {
      g.articles.forEach(function (m) {
        var e = { section: sec, group: g, meta: m, i: ORDER.length };
        ORDER.push(e); INDEX[m.id] = e;
      });
    });
  });
  function sectionById(id) { return PSY.sections.find(function (s) { return s.id === id; }); }
  function art(id) { return PSY.articles[id]; }
  function sectionEntries(secId) { return ORDER.filter(function (e) { return e.section.id === secId; }); }

  function loadContent(done) {
    var left = ORDER.length;
    if (!left) return done();
    ORDER.forEach(function (e) {
      var s = document.createElement("script");
      s.src = "content/" + e.section.id + "/" + e.meta.id + ".js?v=" + (PSY.contentVersion || 1);
      s.onload = s.onerror = function () { if (--left === 0) done(); };
      document.head.appendChild(s);
    });
  }

  /* glossary: terms of all articles. content/glossary.js gives each term a general meaning (def) and
     an example per article (ex); extra words (not underlined in the text) can be looked up by selecting them. */
  PSY.glossary = {};
  function buildGlossary() {
    var G = PSY.glossaryData || {}, X = PSY.extraWords || {};
    ORDER.forEach(function (e) {
      var a = art(e.meta.id); if (!a || !a.terms) return;
      Object.keys(a.terms).forEach(function (k) {
        var t = a.terms[k], g = G[k];
        if (!PSY.glossary[k]) PSY.glossary[k] = g ? { key: k, term: g.term || t.term, def: g.def, ex: g.ex || {}, general: true, uses: [] } :
          { key: k, term: t.term, def: t.def, ex: {}, uses: [] };
        PSY.glossary[k].uses.push(e);
      });
    });
    Object.keys(X).forEach(function (k) {
      if (PSY.glossary[k]) return;
      var x = X[k];
      PSY.glossary[k] = { key: k, term: x.term, def: x.def, ex: x.ex || {}, forms: x.forms || [], general: true, extra: true,
        uses: (x.aid || []).map(function (id) { return INDEX[id]; }).filter(Boolean) };
    });
  }
  function termFor(key, aid) {
    var g = PSY.glossary[key], a = aid && art(aid), local = a && a.terms && a.terms[key];
    if (g && g.general) return { key: key, term: g.term, def: g.def, ex: (aid && g.ex[aid]) || null };
    var t = local || g;
    return t ? { key: key, term: t.term, def: t.def, ex: null } : null;
  }
  function firstExample(g) {
    for (var i = 0; i < g.uses.length; i++) { var x = g.ex[g.uses[i].meta.id]; if (x) return x; }
    var k = Object.keys(g.ex || {}); return k.length ? g.ex[k[0]] : "";
  }

  /* ================= helpers ================= */
  function tile(icon, tone, size) {
    return '<span class="tile tone-' + (tone || "blue") + (size ? " tile-" + size : "") + '">' + PSY.icon(icon) + '</span>';
  }
  var GROUP_TONE = { osnovy: "blue", teorii: "violet", dytynstvo: "peach", pidlitky: "rose", doroslist: "mint",
    vstup: "blue", piznannya: "violet", svidomist: "mint", nauchinnya: "peach", motyvatsiya: "rose",
    "s-myslennya": "blue", "s-vplyv": "violet", "s-stosunky": "rose", "s-suspilstvo": "peach",
    "o-osnovy": "blue", "o-teorii": "violet", "o-rysy": "mint", "o-ya": "peach",
    "k-osnovy": "blue", "k-tryvoga": "violet", "k-rozlady": "rose", "k-likuvannya": "mint",
    "kr-osnovy": "blue", "kr-gostri": "rose", "kr-kolektyvni": "peach", "kr-dopomoga": "mint",
    "vn-travma": "violet", "vn-viyskovi": "blue", "vn-tsyvilni": "peach",
    "sm-osnovy": "blue", "sm-para": "rose", "sm-batky": "peach", "sm-pokolinnya": "mint",
    "sx-osnovy": "blue", "sx-stosunky": "rose", "sx-riznomanittya": "violet", "sx-trudnoshchi": "mint", "cm-osnovy": "blue", "cm-navychky": "violet", "cm-lyudy": "rose", "cm-sytuatsiyi": "peach", "wk-vybir": "blue", "wk-motyvatsiya": "violet", "wk-komanda": "peach", "wk-zdorovya": "mint", "wk-zminy": "rose",
    "pd-osnovy": "blue", "pd-navchannya": "violet", "pd-klas": "peach", "pd-riznomanittya": "mint",
    "pf-osnovy": "blue", "pf-khimiya": "violet", "pf-mozok": "mint", "pf-tilo": "rose" };
  function tone(g) { return GROUP_TONE[g && g.id] || "blue"; }
  PSY.groupTone = tone;
  function safeUrl(u) { return /^https?:\/\//i.test(String(u || "")) ? u : "#"; }
  function plain(html) { var d = document.createElement("div"); d.innerHTML = String(html || "").replace(/<\/(p|li|td|th|h\d|tr|dt|dd|div|blockquote|figcaption|caption)>|<br\s*\/?>/gi, "$& "); return d.textContent.replace(/\s+/g, " "); }
  /* lower case with every apostrophe (ʼ ’ `) as ' — one character for one, so positions stay the same */
  function lowA(t) { return String(t).toLowerCase().replace(/[’ʼ`´]/g, "'"); }
  /* first letter of a term, skipping quotes and brackets: «Маленький Альберт» goes under М */
  function firstLetter(t) { var m = String(t).match(/[A-Za-zА-ЯҐЄІЇа-яґєії0-9]/); return (m ? m[0] : String(t)[0]).toUpperCase(); }
  function sortKey(t) { return String(t).replace(/^[^A-Za-zА-ЯҐЄІЇа-яґєії0-9]+/, ""); }
  function words(n, f1, f2, f5) {
    var a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return f5; if (b > 1 && b < 5) return f2; if (b === 1) return f1; return f5;
  }
  function toast(msg, actLabel, act) {
    var t = $("#toast"); t.textContent = msg; t.hidden = false;
    if (actLabel) {
      var b = document.createElement("button"); b.className = "toast-act"; b.textContent = actLabel;
      b.addEventListener("click", function () { t.hidden = true; act(); });
      t.appendChild(b);
    }
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.hidden = true; }, actLabel ? 5000 : 2200);
  }
  PSY.toast = toast;

  /* ================= navigation sidebar ================= */
  // chapters (sections) the reader opened in the sidebar are remembered like the topic groups
  var expandedChapters = new Set(Object.keys(PSY.settings.get("navChapters", {})));
  var lastNavActive = null;
  function renderNav(route) {
    var activeId = route.aid || null, activeSec = route.sec || (activeId && INDEX[activeId] && INDEX[activeId].section.id);
    var html = '<a class="nav-home' + (route.name === "home" ? " active" : "") + '" href="#/">' + PSY.icon("home") + 'Головна</a>';
    html += '<div class="nav-label">Розділи атласу</div>';
    PSY.sections.forEach(function (sec) {
      if (sec.soon) return;
      var current = activeSec === sec.id, open = current || expandedChapters.has(sec.id);
      html += '<div class="chapter' + (current ? ' current' : '') + '">' +
        '<a href="#/s/' + sec.id + '">' + PSY.icon(sec.icon) + esc(sec.title) + '</a>' +
        '<button data-chapter="' + sec.id + '" aria-label="Теми розділу «' + esc(sec.title) + '»" aria-expanded="' + open + '">' + PSY.icon("chevron") + '</button>' +
        '<div class="chapter-topics"' + (open ? '' : ' hidden') + '>';
      sec.groups.forEach(function (g) {
        var navOpen = PSY.settings.get("navOpen", {}), mine = activeId && INDEX[activeId] && INDEX[activeId].group.id === g.id;
        var groupOpen = mine || !!navOpen[g.id];          // collapsed unless it holds the open article or the reader opened it
        html += '<details class="nav-group" data-g="' + g.id + '"' + (groupOpen ? " open" : "") + '><summary>' + '<span class="nav-g-ico tone-' + tone(g) + '">' + PSY.icon(g.icon) + '</span>' + esc(g.title) + PSY.icon("chevron", "chev") + '</summary><ul>';
        g.articles.forEach(function (m) {
          var read = PSY.progress.isRead(m.id), started = PSY.progress.isStarted(m.id), q = PSY.progress.quiz(m.id);
          html += '<li><a href="#/a/' + sec.id + '/' + m.id + '" class="' + (activeId === m.id ? "active" : "") + (art(m.id) ? "" : " missing") + '">' +
            PSY.icon(m.icon) + '<span>' + esc(m.title) + '</span>' +
            (q ? '<em class="nav-score" title="Найкращий результат тесту">' + q.best + '%</em>' :
              read ? '<em class="nav-read" title="Прочитано до кінця — можна проходити тест">' + PSY.icon("check") + '</em>' :
              started ? '<em class="nav-read started" title="Почали читати, але ще не дочитали">' + PSY.icon("check") + '</em>' : '') +
            '</a></li>';
        });
        html += '</ul></details>';
      });
      html += '</div></div>';
    });
    if (PSY.sections.some(function (sec) { return sec.soon; })) {
      html += '<div class="nav-soon"><div class="nav-label">Незабаром</div>';
      PSY.sections.forEach(function (sec) {
        if (!sec.soon) return;
        html += '<div class="soon-item" title="' + esc(sec.tagline) + '">' + PSY.icon(sec.icon) + '<span>' + esc(sec.title) + '</span></div>';
      });
      html += '</div>';
    }
    var nav = $("#nav"), keep = nav.scrollTop;
    nav.classList.add("fresh");                         // no fade-in of open lists on a plain re-render
    nav.innerHTML = html;
    nav.scrollTop = keep;
    // a newly opened article: make its line visible in the sidebar (the list is long once a section is open)
    var act = activeId && nav.querySelector("li a.active");
    if (act && activeId !== lastNavActive) {
      var nr = nav.getBoundingClientRect(), ar = act.getBoundingClientRect();
      if (ar.top < nr.top + 8 || ar.bottom > nr.bottom - 24) nav.scrollTop += ar.top - nr.top - nr.height / 2 + ar.height / 2;
    }
    lastNavActive = activeId;
  }
  function saveChapters() {
    var m = {}; expandedChapters.forEach(function (id) { m[id] = 1; }); PSY.settings.set("navChapters", m);
  }
  // remember which topic groups the reader opened or closed in the sidebar
  $("#nav").addEventListener("click", function (e) {
    this.classList.remove("fresh");                     // lists the reader opens from now on fade in
    var chapter = e.target.closest(".chapter > button");
    if (chapter) {
      var topics = chapter.nextElementSibling;
      topics.hidden = !topics.hidden;
      if (topics.hidden) expandedChapters.delete(chapter.dataset.chapter);
      else expandedChapters.add(chapter.dataset.chapter);
      saveChapters();
      chapter.setAttribute("aria-expanded", String(!topics.hidden));
      return;
    }
    var sum = e.target.closest && e.target.closest(".nav-group > summary"); if (!sum) return;
    var d = sum.parentNode;
    setTimeout(function () { var m = PSY.settings.get("navOpen", {}); m[d.getAttribute("data-g")] = d.open ? 1 : 0; PSY.settings.set("navOpen", m); }, 0);
  });

  // «Перевірити себе» / «Наочно»: lists that open and close; the reader's choice is remembered,
  // and the list holding the current page opens by itself
  var sideGrps = document.querySelectorAll(".side-grp");
  (function () {
    var m = PSY.settings.get("sideOpen", {});
    sideGrps.forEach(function (d) {
      d.open = !!m[d.getAttribute("data-sg")];
      d.querySelector("summary").addEventListener("click", function () {
        setTimeout(function () { var o = PSY.settings.get("sideOpen", {}), k = d.getAttribute("data-sg"); o[k] = d.open ? 1 : 0; PSY.settings.set("sideOpen", o); }, 0);
      });
    });
  })();
  function sideMark() {
    var h = (location.hash || "#/").split("?")[0];
    document.querySelectorAll(".sidebar-foot .side-link").forEach(function (a) {
      var t = a.getAttribute("href"), on = h === t || h.indexOf(t + "/") === 0 ||
        (t === "#/people" && h.indexOf("#/person/") === 0) || (t === "#/demos" && h.indexOf("#/demo/") === 0) || (t === "#/games" && h.indexOf("#/game/") === 0) || (t === "#/paths" && h.indexOf("#/path/") === 0);
      a.classList.toggle("active", on);
      if (on) { var d = a.closest(".side-grp"); if (d && !d.open) d.open = true; }
    });
  }

  function renderCrumbs(parts) {
    $("#crumbs").innerHTML = parts.map(function (p, i) {
      var last = i === parts.length - 1;
      return (i ? PSY.icon("chevron", "crumb-sep") : "") + (p.href && !last ? '<a href="' + esc(p.href) + '">' + esc(p.t) + '</a>' : '<span>' + esc(p.t) + '</span>');
    }).join("");
  }

  /* ================= pages ================= */
  function stats() {
    var a = 0, q = 0;
    Object.keys(PSY.articles).forEach(function (k) { a++; q += (PSY.articles[k].quiz || []).length; });
    return { articles: a, quiz: q, terms: Object.keys(PSY.glossary).length };
  }

  function pageHome() {
    renderCrumbs([{ t: "Головна" }]);
    var st = stats(), last = PSY.progress.last(), first = ORDER[0];
    var lm = /^#\/a\/([a-z0-9-]+)\/([a-z0-9-]+)$/.exec(last || ""), lastEntry = lm && INDEX[lm[2]];
    if (lastEntry) last = "#/a/" + lastEntry.section.id + "/" + lastEntry.meta.id;
    var target = lastEntry ? last : "#/a/" + first.section.id + "/" + first.meta.id;
    var html = '<section class="cover"><div class="cover-copy">' +
      '<div class="kicker">Навчальний атлас</div>' +
      '<h1>Психологія <em>простими словами</em></h1>' +
      '<p>Як ми мислимо, що відчуваємо й чому діємо саме так? Досліджуйте психологію на прикладах із життя.</p>' +
      '<div class="cover-actions"><a class="primary-btn" href="' + target + '">' +
      (lastEntry ? 'Продовжити читання' : 'Почати з основ') + PSY.icon("arrowRight") + '</a>' +
      '<a href="#/about">' + PSY.icon("info") + 'Як користуватися</a></div>' +
      (lastEntry ? '<small class="resume">' + esc(lastEntry.meta.title) + '</small>' : '') +
      '</div><img src="assets/img/mind.svg" width="500" height="430" alt=""></section>' +
      '<div class="numbers">' +
      '<span><b>' + st.articles + '</b> ' + words(st.articles, "стаття", "статті", "статей") + '</span>' +
      '<a href="#/glossary"><b>' + st.terms + '</b> ' + words(st.terms, "термін", "терміни", "термінів") + ' у словнику</a>' +
      '<a href="#/tests"><b>' + st.quiz + '</b> ' + words(st.quiz, "тестове питання", "тестові питання", "тестових питань") + '</a></div>' +
      '<h2 class="section-h">Швидкий старт</h2><div class="shortcuts">' +
      shortcut('paths', 'Маршрути навчання', 'Добірки статей на кожен день', 0) +
      shortcut('tests', 'Тести', 'Перевірте, що запам’ятали', 1) +
      shortcut('games', 'Ігри', 'Тренуйте увагу й пам’ять', 2) + '</div>';

    if (PSY.Study) html += PSY.Study.homeBlock(true);
    var tAll = ORDER.filter(function (e) { return art(e.meta.id); }), tPassed = passedEntries(tAll).length;
    var gDone = 0, gAll = 0;
    PSY.sections.forEach(function (sec) { (sec.groups || []).forEach(function (g) { gAll++; if (PSY.progress.quiz("group:" + g.id)) gDone++; }); });
    var exAll = PSY.sections.filter(function (x) { return !x.soon; }), exDone = exAll.filter(function (x) { return PSY.progress.quiz("exam:" + x.id); }).length;
    if (PSY.Cards) html += '<h2 class="section-h">Повторення</h2>' + PSY.Cards.homeBlock();
    html += '<h2 class="section-h">Тести</h2><a class="tests-home" href="#/tests">' + tile("quiz", "violet", "lg") +
      '<div><h3>Усі тести в одному місці</h3><p>Тести до кожної статті, до кожної теми, підсумковий тест розділу і свій тест із кількох тем. Загальні тести беруть питання лише з того, що ви вже пройшли.</p>' +
      '<div class="tests-stats"><span><b>' + tPassed + '</b> з ' + tAll.length + ' тестів статей</span><span><b>' + gDone + '</b> з ' + gAll + ' тестів тем</span><span><b>' + exDone + '</b> з ' + exAll.length + ' ' + words(exAll.length, "підсумкового", "підсумкових", "підсумкових") + '</span></div></div>' +
      '<span class="primary-btn">До тестів' + PSY.icon("arrowRight") + '</span></a>';
    if (PSY.Applied) html += '<h2 class="section-h">Застосувати знання</h2><div class="g-grid ap-home">' + PSY.Applied.homeCards(visCard) + '</div>';

    var gList = PSY.Games.list.filter(function (g) { return !g.hidden; });
    var played = gList.filter(function (g) { return PSY.games.played(g.id); }).length;
    var ptDone = PSY.PTests.list.filter(function (t) { return PSY.ptests.get(t.id); }).length;
    html += '<h2 class="section-h">Психологічні тести</h2><a class="tests-home pt-home" href="#/ptests">' + tile("mask", "violet", "lg") +
      '<div><h3>Пізнайте себе</h3><p>Науково перевірені опитувальники: «Велика п\'ятірка» рис особистості, тип темпераменту, самооцінка Розенберга, задоволеність життям — і тест логічного мислення.</p>' +
      '<div class="tests-stats"><span><b>' + ptDone + '</b> з ' + PSY.PTests.list.length + ' пройдено</span></div></div>' +
      '<span class="primary-btn">До тестів' + PSY.icon("arrowRight") + '</span></a>';

    html += '<h2 class="section-h">Ігри</h2><a class="tests-home games-home" href="#/games">' + tile("gamepad", "rose", "lg") +
      '<div><h3>Ігри для уваги й пам\'яті</h3><p>' + gList.length + ' коротких ігор на основі класичних психологічних завдань: реакція, ефект Струпа, таблиця Шульте, робоча пам\'ять та інші.</p>' +
      '<div class="tests-stats"><span><b>' + played + '</b> з ' + gList.length + ' ігор зіграно</span></div></div>' +
      '<span class="primary-btn">До ігор' + PSY.icon("arrowRight") + '</span></a>';

    if (PSY.Visual && PSY.Demos && PSY.vis) {
      html += '<h2 class="section-h">Наочно</h2><div class="g-grid vis-home">' +
        visCard("#/timeline", "timeline", "blue", "Стрічка історії", PSY.vis.timeline.length + " подій — від давніх греків до наших днів: школи, відкриття, знамениті досліди.") +
        visCard("#/people", "people", "violet", "Учені", PSY.vis.people.length + " карток: роки життя, головна ідея і статті, де про вченого йдеться.") +
        visCard("#/map", "circles", "mint", "Карта понять", "Як статті пов'язані спільними термінами. Натисніть на статтю — побачите її зв'язки.") +
        visCard("#/demos", "eye", "peach", "Демонстрації", PSY.Demos.list.length + " явищ сприйняття, уваги й пам'яті, які можна побачити на собі.") + '</div>';
    }
    html += '<h2 class="section-h">Розділи</h2><div class="sec-grid">';
    PSY.sections.forEach(function (sec) {
      if (sec.soon) {
        html += '<div class="sec-card soon">' + tile(sec.icon, "slate", "lg") + '<div><h3>' + esc(sec.title) + '</h3><p>' + esc(sec.tagline) + '</p><span class="tag">Незабаром</span></div></div>';
        return;
      }
      var ents = sectionEntries(sec.id), read = ents.filter(function (e) { return PSY.progress.isRead(e.meta.id); }).length;
      html += '<a class="sec-card" href="#/s/' + sec.id + '">' + tile(sec.icon, "blue", "lg") + '<div><h3>' + esc(sec.title) + '</h3><p>' + esc(sec.tagline) + '</p>' +
        '<div class="sec-meta">' + sec.groups.length + ' ' + words(sec.groups.length, "тема", "теми", "тем") + ' · ' + ents.length + ' ' + words(ents.length, "стаття", "статті", "статей") + '</div>' +
        '<div class="meter"><span style="width:' + Math.round(read / ents.length * 100) + '%"></span></div><small class="muted">Прочитано ' + read + ' з ' + ents.length + '</small></div></a>';
    });
    html += '</div>';
    view.innerHTML = html;
  }

  function shortcut(route, title, description, variant) {
    var lines = '';
    for (var i = 0; i < 16; i++) {
      if (variant === 0) lines += '<ellipse cx="50" cy="50" rx="44" ry="18" transform="rotate(' + i * 11.25 + ' 50 50)"/>';
      if (variant === 1) lines += '<rect x="17" y="17" width="66" height="66" rx="6" transform="translate(50 50) rotate(' + i * 4 + ') scale(' + (1 - i * .052) + ') translate(-50 -50)"/>';
      if (variant === 2) lines += '<ellipse cx="50" cy="29" rx="9" ry="24" transform="rotate(' + i * 22.5 + ' 50 50)"/>';
    }
    return '<a href="#/' + route + '"><svg viewBox="0 0 100 100" aria-hidden="true">' + lines + '</svg>' +
      PSY.icon("arrowRight") + '<h3>' + title + '</h3><p>' + description + '</p></a>';
  }
  function visCard(href, icon, t, h, p) {
    return '<a class="g-card" href="' + href + '"><div class="g-card-top">' + tile(icon, t) + '</div><h3>' + h + '</h3><p>' + esc(p) + '</p></a>';
  }
  function pageSection(secId) {
    var sec = sectionById(secId);
    if (!sec || sec.soon) return pageNotFound();
    renderCrumbs([{ t: "Головна", href: "#/" }, { t: sec.title }]);
    var ents = sectionEntries(sec.id), read = ents.filter(function (e) { return PSY.progress.isRead(e.meta.id); }).length;
    var exam = PSY.progress.quiz("exam:" + sec.id);
    var html = '<section class="sec-hero">' + tile(sec.icon, "blue", "xl") +
      '<div><h1>' + esc(sec.title) + '</h1><p>' + esc(sec.tagline) + '</p>' +
      '<div class="sec-hero-meta"><div class="meter wide"><span style="width:' + Math.round(read / ents.length * 100) + '%"></span></div>' +
      '<span class="muted">Прочитано ' + read + ' з ' + ents.length + '</span></div>' +
      '<div class="hero-actions"><a class="primary-btn" href="#/q/' + sec.id + '/_all">' + PSY.icon("trophy") + 'Підсумковий тест розділу' + (exam ? ' · ' + exam.best + '%' : '') + '</a>' +
      '<a class="ghost-btn" href="#/glossary">' + PSY.icon("glossary") + 'Словник</a></div></div></section>';
    sec.groups.forEach(function (g) {
      var gq = PSY.progress.quiz("group:" + g.id);
      html += '<section class="group" id="g-' + g.id + '"><div class="group-head">' + tile(g.icon, tone(g), "lg") +
        '<div><h2>' + esc(g.title) + '</h2><p>' + esc(g.about) + '</p></div>' +
        '<a class="ghost-btn sm" href="#/q/' + sec.id + '/g/' + g.id + '">' + PSY.icon("quiz") + 'Тест з теми' + (gq ? ' · ' + gq.best + '%' : '') + '</a></div><div class="cards">';
      g.articles.forEach(function (m) {
        var a = art(m.id), q = PSY.progress.quiz(m.id), r = PSY.progress.isRead(m.id), st = PSY.progress.isStarted(m.id);
        html += '<a class="card' + (a ? "" : " missing") + '" href="#/a/' + sec.id + '/' + m.id + '">' +
          '<div class="card-top">' + tile(m.icon, tone(g)) + (r ? '<span class="status read">' + PSY.icon("check") + 'Прочитано</span>' : st ? '<span class="status started">' + PSY.icon("check") + 'Читаю</span>' : '') + '</div>' +
          '<h3>' + esc(m.title) + '</h3><p>' + esc(a ? a.lead : "Стаття готується.") + '</p>' +
          '<div class="card-meta">' + (a ? PSY.icon("clock") + a.readMinutes + ' хв' : '') + (q ? '<span class="score">' + PSY.icon("quiz") + q.best + '%</span>' : '') + '</div></a>';
      });
      html += '</div></section>';
    });
    view.innerHTML = html;
  }

  function pageArticle(secId, id) {
    var e = INDEX[id], a = art(id);
    if (!e) return pageNotFound();
    renderCrumbs([{ t: "Головна", href: "#/" }, { t: e.section.title, href: "#/s/" + e.section.id }, { t: e.group.title, href: "#/s/" + e.section.id }, { t: e.meta.title }]);
    if (!a) {
      view.innerHTML = '<div class="empty">' + tile(e.meta.icon, tone(e.group), "xl") + '<h1>' + esc(e.meta.title) + '</h1><p>Ця стаття ще готується.</p><a class="ghost-btn" href="#/s/' + e.section.id + '">До розділу</a></div>';
      return;
    }
    PSY.progress.setLast("#/a/" + e.section.id + "/" + id);
    var q = PSY.progress.quiz(id);
    var prev = ORDER[e.i - 1], next = ORDER[e.i + 1];
    var hint = PSY.settings.get("hintClosed") ? "" :
      '<div class="hint" id="hint">' + PSY.icon("highlighter") + '<p><b>Порада:</b> виділіть будь-який фрагмент тексту й оберіть колір маркера — він одразу з\'явиться у <a href="#" data-open-drawer>вижимці</a>. Наведіть курсор на <dfn class="demo">підкреслений термін</dfn>, щоб побачити пояснення, або виділіть незнайоме слово — сайт покаже його значення.</p><button class="icon-btn" id="hintClose" aria-label="Сховати">' + PSY.icon("close") + '</button></div>';
    var html = '<article class="article">' +
      '<header class="art-head">' +
      '<a class="group-chip tone-' + tone(e.group) + '" href="#/s/' + e.section.id + '">' + PSY.icon(e.group.icon) + esc(e.group.title) + '</a>' +
      '<div class="art-title">' + tile(e.meta.icon, tone(e.group), "lg") + '<h1>' + esc(a.title) + '</h1></div>' +
      '<p class="lead">' + esc(a.lead) + '</p>' +
      '<div class="art-meta"><span>' + PSY.icon("clock") + a.readMinutes + ' хв читання</span>' +
      '<span>' + PSY.icon("link") + (a.sources || []).length + ' ' + words((a.sources || []).length, "джерело", "джерела", "джерел") + '</span>' +
      '<span>' + PSY.icon("quiz") + (a.quiz || []).length + ' ' + words((a.quiz || []).length, "питання", "питання", "питань") + ' у тесті' + (q ? ' · найкраще ' + q.best + '%' : '') + '</span></div>' +
      '<div class="art-actions">' + (PSY.Study ? PSY.Study.favButton(id) : '') +
      '<button class="ghost-btn sm" id="artPrint" title="Надрукувати статтю або зберегти її як PDF">' + PSY.icon("print") + '<span>Друк / PDF</span></button></div>' +
      '<p class="print-only print-src">Психоатлас · ' + esc(e.section.title) + ' · inside2031.github.io/psyatlas/#/a/' + e.section.id + '/' + id + '</p>' +
      '</header>' + hint +
      '<div class="article-body" id="articleBody">' + a.body + '</div>' +
      (PSY.Study ? PSY.Study.articleBlock(id) : '') +
      (PSY.Cards ? PSY.Cards.articleBlock(id) : '') +
      (PSY.Applied ? PSY.Applied.articleBlock(id) : '') +
      (PSY.Visual ? PSY.Visual.articleBlock(id) : '') +
      '<section class="quiz-cta">' + tile("quiz", "violet", "lg") + '<div><h2>Перевірте себе</h2><p>' + (a.quiz || []).length + ' ' + words((a.quiz || []).length, "питання", "питання", "питань") + ' за цією статтею з поясненнями до кожної відповіді.' + (q ? ' Ваш найкращий результат: <b>' + q.best + '%</b>.' : '') + '</p></div>' +
      '<a class="primary-btn" href="#/q/' + e.section.id + '/' + id + '">Пройти тест' + PSY.icon("arrowRight") + '</a></section>' +
      '<section class="sources" id="sources"><h2>' + PSY.icon("link") + 'Джерела</h2><ol>' +
      (a.sources || []).map(function (s, i) {
        return '<li id="src-' + (i + 1) + '"><a href="' + esc(safeUrl(s.url)) + '" target="_blank" rel="noopener noreferrer">' + esc(s.title) + '</a>' +
          '<span class="src-pub">' + esc(s.publisher || "") + (s.year ? ", " + esc(s.year) : "") + '</span></li>';
      }).join("") + '</ol></section>' +
      '<nav class="pager">' +
      (prev ? '<a class="pager-prev" href="#/a/' + prev.section.id + '/' + prev.meta.id + '">' + PSY.icon("arrowLeft") + '<span><small>Попередня</small>' + esc(prev.meta.title) + '</span></a>' : '<span></span>') +
      (next ? '<a class="pager-next" href="#/a/' + next.section.id + '/' + next.meta.id + '"><span><small>Наступна</small>' + esc(next.meta.title) + '</span>' + PSY.icon("arrowRight") + '</a>' : '<span></span>') +
      '</nav></article>';
    view.innerHTML = html;

    var body = $("#articleBody");
    // prepare body: tables scroll on phones, terms focusable, figures zoomable
    $$("table", body).forEach(function (t) { var w = document.createElement("div"); w.className = "table-wrap"; t.parentNode.insertBefore(w, t); w.appendChild(t); });
    $$("dfn[data-t]", body).forEach(function (d) {
      if (termFor(d.getAttribute("data-t"), id)) { d.tabIndex = 0; d.classList.add("term"); }
    });
    $$("figure img", body).forEach(function (img) {
      img.addEventListener("error", function () { var f = img.closest("figure"); if (f) f.classList.add("broken"); });
    });
    // table of contents from the h2 headings (ids do not change the text, so markers stay anchored)
    var heads = $$("h2", body);
    if (heads.length >= 3) {
      var toc = document.createElement("nav");
      toc.className = "toc";
      toc.innerHTML = '<details' + (PSY.settings.get("tocClosed") ? "" : " open") + '><summary>' + PSY.icon("list") + 'Зміст статті<span class="muted"> · ' + heads.length + ' ' + words(heads.length, "розділ", "розділи", "розділів") + '</span>' + PSY.icon("chevron", "chev") + '</summary><ol>' +
        heads.map(function (h, i) { h.id = "part-" + (i + 1); return '<li><a href="#" data-part="' + h.id + '">' + esc(h.textContent) + '</a></li>'; }).join("") + '</ol></details>';
      body.parentNode.insertBefore(toc, body);
      toc.querySelector("details").addEventListener("toggle", function () { var v = this.open ? 0 : 1; if ((PSY.settings.get("tocClosed") ? 1 : 0) !== v) PSY.settings.set("tocClosed", v); });
      $$("a[data-part]", toc).forEach(function (a) {
        a.addEventListener("click", function (ev) {
          ev.preventDefault();
          var h = document.getElementById(a.getAttribute("data-part"));
          if (h) window.scrollTo({ top: h.getBoundingClientRect().top + window.scrollY - 80, behavior: "smooth" });
        });
      });
    }
    PSY.HL.attach(body, id);
    readBlocks = $$("h2,h3,p,li,figure,.table-wrap,.callout,.keypoints", body);
    var pb = $("#artPrint"); if (pb) pb.addEventListener("click", function () { window.print(); });
    var hc = $("#hintClose"); if (hc) hc.addEventListener("click", function () { PSY.settings.set("hintClosed", 1); $("#hint").remove(); });
  }

  function passedEntries(entries) { return entries.filter(function (e) { return art(e.meta.id) && PSY.progress.quiz(e.meta.id); }); }

  function pickQuestions(entries, max, perArticle) {
    var pool = [];
    entries.forEach(function (e) {
      var a = art(e.meta.id); if (!a || !a.quiz) return;
      var qs = PSY.Quiz.shuffle(a.quiz).map(function (q) { return Object.assign({ from: { id: a.id, title: e.meta.title, section: e.section.id }, qid: a.id + ":" + a.quiz.indexOf(q) }, q); });
      pool.push(qs);
    });
    var out = [];
    // first take `perArticle` from each article, then fill randomly
    pool.forEach(function (qs) { out = out.concat(qs.splice(0, perArticle)); });
    var rest = PSY.Quiz.shuffle([].concat.apply([], pool));
    out = PSY.Quiz.shuffle(out);
    while (out.length < max && rest.length) out.push(rest.pop());
    return PSY.Quiz.shuffle(out.slice(0, max));
  }

  function pageQuiz(secId, id, groupId, mixIds, mixN) {
    var sec = sectionById(secId);
    if (!sec) return pageNotFound();
    var opts;
    if (id === "_all") {
      var all = sectionEntries(secId), ents = passedEntries(all);
      renderCrumbs([{ t: "Головна", href: "#/" }, { t: "Тести", href: "#/tests" }, { t: "Підсумковий тест" }]);
      if (!ents.length) return pageLocked("Підсумковий тест: " + sec.title, "Загальний тест збирає питання лише зі статей, тест яких ви вже пройшли. Пройдіть тест хоча б однієї статті.");
      var mk = function () { return pickQuestions(ents, 25, 1); };
      opts = { key: "exam:" + secId, title: "Підсумковий тест: " + sec.title, note: coverNote(ents.length, all.length), questions: mk(), reshuffle: mk, backHref: "#/tests", backLabel: "До тестів" };
    } else if (id === "mix") {
      var ids = (mixIds || "").split(",").filter(function (x) { return INDEX[x] && PSY.progress.quiz(x); });
      var ments = ids.map(function (x) { return INDEX[x]; }), n = Math.max(5, Math.min(40, +mixN || 15));
      renderCrumbs([{ t: "Головна", href: "#/" }, { t: "Тести", href: "#/tests" }, { t: "Свій тест" }]);
      if (!ments.length) return pageLocked("Свій тест", "Оберіть на сторінці тестів статті, тести яких ви вже пройшли.");
      var mm = function () { return pickQuestions(ments, n, 1); };
      opts = { key: "mix:" + secId, title: "Свій тест: " + ments.length + " " + words(ments.length, "стаття", "статті", "статей"), questions: mm(), reshuffle: mm, backHref: "#/tests", backLabel: "До тестів" };
    } else if (groupId) {
      var g = sec.groups.find(function (x) { return x.id === groupId; });
      if (!g) return pageNotFound();
      var gall = sectionEntries(secId).filter(function (e) { return e.group.id === groupId; }), gents = passedEntries(gall);
      renderCrumbs([{ t: "Головна", href: "#/" }, { t: "Тести", href: "#/tests" }, { t: "Тест: " + g.title }]);
      if (!gents.length) return pageLocked("Тест з теми: " + g.title, "Тест з теми збирає питання лише зі статей, тест яких ви вже пройшли. Пройдіть тест хоча б однієї статті цієї теми.");
      var mg = function () { return pickQuestions(gents, 15, 2); };
      opts = { key: "group:" + groupId, title: "Тест з теми: " + g.title, note: coverNote(gents.length, gall.length), questions: mg(), reshuffle: mg, backHref: "#/tests", backLabel: "До тестів" };
    } else {
      var e = INDEX[id], a = art(id);
      if (!e || !a) return pageNotFound();
      renderCrumbs([{ t: "Головна", href: "#/" }, { t: sec.title, href: "#/s/" + secId }, { t: e.meta.title, href: "#/a/" + secId + "/" + id }, { t: "Тест" }]);
      var ma = function () { return PSY.Quiz.shuffle(a.quiz).map(function (q) { return Object.assign({ qid: id + ":" + a.quiz.indexOf(q) }, q); }); };
      opts = { key: id, title: e.meta.title, questions: ma(), reshuffle: ma, backHref: "#/a/" + secId + "/" + id };
    }
    if (!opts.questions.length) { view.innerHTML = '<div class="empty"><h1>Питань поки немає</h1></div>'; return; }
    view.innerHTML = (opts.note ? '<p class="quiz-note">' + PSY.icon("info") + esc(opts.note) + '</p>' : '') + '<div class="quiz" id="quiz"></div>';
    opts.onFinish = function () { renderNav(parseRoute()); };
    PSY.Quiz.run($("#quiz"), opts);
  }

  function examSize(ents) { return Math.min(25, ents.reduce(function (s, e) { var a = art(e.meta.id); return s + (a && a.quiz ? a.quiz.length : 0); }, 0)); }
  function coverNote(n, total) {
    return n < total ? "Питання з " + n + " з " + total + " " + words(total, "статті", "статей", "статей") + " — тих, тест яких ви вже пройшли." : "";
  }
  function pageLocked(title, text) {
    view.innerHTML = '<div class="empty">' + tile("lock", "slate", "xl") + '<h1>' + esc(title) + '</h1><p>' + esc(text) + '</p><a class="primary-btn" href="#/tests">' + PSY.icon("quiz") + 'До тестів</a></div>';
  }

  /* all tests in one place: per article, per topic, the final one and a custom mix */
  function pageTests() {
    renderCrumbs([{ t: "Головна", href: "#/" }, { t: "Тести" }]);
    var html = '<div class="page-head">' + tile("quiz", "violet", "lg") + '<div><h1>Тести</h1><p>Тести до кожної статті, до кожної теми та загальні. Загальні тести і тести з тем збирають питання лише зі статей, тест яких ви вже пройшли.</p></div></div>';
    PSY.sections.forEach(function (sec) {
      if (sec.soon) return;
      var all = sectionEntries(sec.id), passed = passedEntries(all), exam = PSY.progress.quiz("exam:" + sec.id);
      html += '<section class="tests-sec"><div class="tests-final">' + tile("trophy", "peach", "lg") +
        '<div><h2>Підсумковий тест: ' + esc(sec.title) + '</h2><p>' + (passed.length ? examSize(passed) + " " + words(examSize(passed), "питання", "питання", "питань") + " зі статей, тест яких ви вже пройшли (" + passed.length + " з " + all.length + ")." : "Відкриється, коли ви пройдете тест хоча б однієї статті.") + (exam ? ' Найкраще: <b>' + exam.best + '%</b>.' : '') + '</p></div>' +
        (passed.length ? '<a class="primary-btn" href="#/q/' + sec.id + '/_all">' + PSY.icon("trophy") + (exam ? "Ще раз" : "Почати") + '</a>' : '<span class="locked">' + PSY.icon("lock") + 'Закрито</span>') + '</div>';
      // custom mix from passed articles
      html += '<details class="tests-mix" data-sec="' + sec.id + '"' + (passed.length ? "" : " hidden") + '><summary>' + PSY.icon("refresh") + '<b>Свій тест</b><span class="muted"> — оберіть кілька пройдених статей або тем</span>' + PSY.icon("chevron", "chev") + '</summary><div class="mix-body">' +
        sec.groups.map(function (g) {
          var ps = passed.filter(function (e) { return e.group.id === g.id; });
          if (!ps.length) return "";
          return '<div class="mix-group"><label class="mix-g"><input type="checkbox" data-g="' + g.id + '"> ' + esc(g.title) + '</label>' +
            ps.map(function (e) { return '<label class="mix-a"><input type="checkbox" data-a="' + e.meta.id + '" data-in="' + g.id + '"> ' + esc(e.meta.title) + '</label>'; }).join("") + '</div>';
        }).join("") +
        '<div class="mix-foot"><label>Питань: <select class="mix-n"><option>10</option><option selected>15</option><option>25</option><option>40</option></select></label>' +
        '<button class="primary-btn mix-go" disabled>' + PSY.icon("quiz") + 'Почати свій тест</button></div></div></details>';
      sec.groups.forEach(function (g) {
        var gall = all.filter(function (e) { return e.group.id === g.id; }), gp = passedEntries(gall), gq = PSY.progress.quiz("group:" + g.id);
        html += '<div class="tests-group"><div class="tests-ghead">' + tile(g.icon, tone(g)) + '<div><h3>' + esc(g.title) + '</h3><small class="muted">Пройдено ' + gp.length + ' з ' + gall.length + ' тестів статей</small></div>' +
          (gp.length ? '<a class="ghost-btn sm" href="#/q/' + sec.id + '/g/' + g.id + '">' + PSY.icon("quiz") + 'Тест з теми' + (gq ? ' · ' + gq.best + '%' : '') + '</a>' : '<span class="locked" title="Пройдіть тест хоча б однієї статті цієї теми">' + PSY.icon("lock") + 'Тест з теми</span>') + '</div><ul class="tests-list">' +
          gall.map(function (e) {
            var q = PSY.progress.quiz(e.meta.id), a = art(e.meta.id);
            return '<li>' + PSY.icon(e.meta.icon) + '<span class="tl-title">' + esc(e.meta.title) + '</span>' +
              (q ? '<span class="tl-score">' + q.best + '%</span>' : '<span class="tl-none">не пройдено</span>') +
              (a ? '<a class="tl-go" href="#/q/' + sec.id + '/' + e.meta.id + '">' + (q ? "Ще раз" : "Пройти") + PSY.icon("arrowRight") + '</a>' : '') + '</li>';
          }).join("") + '</ul></div>';
      });
      html += '</section>';
    });
    view.innerHTML = html;
    $$(".tests-mix").forEach(function (mix) {
      var go = $(".mix-go", mix), boxes = function () { return $$("input[data-a]", mix); };
      var sync = function () {
        $$("input[data-g]", mix).forEach(function (g) {
          var kids = boxes().filter(function (b) { return b.getAttribute("data-in") === g.getAttribute("data-g"); }), on = kids.filter(function (b) { return b.checked; }).length;
          g.checked = on === kids.length; g.indeterminate = on > 0 && on < kids.length;
        });
        go.disabled = !boxes().some(function (b) { return b.checked; });
      };
      mix.addEventListener("change", function (ev) {
        var g = ev.target.getAttribute("data-g");
        if (g) boxes().forEach(function (b) { if (b.getAttribute("data-in") === g) b.checked = ev.target.checked; });
        sync();
      });
      go.addEventListener("click", function () {
        var ids = boxes().filter(function (b) { return b.checked; }).map(function (b) { return b.getAttribute("data-a"); });
        location.hash = "#/q/" + mix.getAttribute("data-sec") + "/mix?ids=" + ids.join(",") + "&n=" + $(".mix-n", mix).value;
      });
    });
  }

  /* The glossary lays out only the terms near the screen, so heights above are estimates: scroll again until the place stays put. */
  var settleT = 0;
  function settle(el, block) {
    var n = 0, still = 0, bar = $(".gloss-tools"); cancelAnimationFrame(settleT);
    if (bar) el.style.scrollMarginTop = ((parseFloat(getComputedStyle(bar).top) || 0) + bar.offsetHeight + 10) + "px";   // below the sticky letters
    (function go() {
      if (!el.isConnected || n++ > 40) return;
      var was = window.scrollY;
      el.scrollIntoView({ block: block, behavior: "instant" });
      still = Math.abs(window.scrollY - was) < 1 ? still + 1 : 0;
      if (still > 7) return;
      settleT = requestAnimationFrame(go);          // real frames: term heights become known only when drawn
    })();
  }
  ["wheel", "touchstart", "keydown"].forEach(function (n) { window.addEventListener(n, function () { cancelAnimationFrame(settleT); }, { passive: true }); });
  function pageGlossary(focus) {
    renderCrumbs([{ t: "Головна", href: "#/" }, { t: "Словник термінів" }]);
    var list = Object.keys(PSY.glossary).map(function (k) { return PSY.glossary[k]; })
      .sort(function (a, b) { return sortKey(a.term).localeCompare(sortKey(b.term), "uk"); });
    var letters = [];
    list.forEach(function (t) { var L = firstLetter(t.term); if (letters.indexOf(L) < 0) letters.push(L); });
    var back = lastArticle && INDEX[lastArticle.aid] ? '<div class="back-bar"><a class="ghost-btn sm" href="' + esc(lastArticle.hash) + '">' + PSY.icon("arrowLeft") + 'Повернутися до статті «' + esc(INDEX[lastArticle.aid].meta.title) + '»</a></div>' : '';
    view.innerHTML = back + '<div class="page-head">' + tile("glossary", "mint", "lg") + '<div><h1>Словник термінів</h1><p>' + list.length + ' ' + words(list.length, "термін", "терміни", "термінів") + ' з усіх статей: загальне значення, приклад і статті, де слово трапляється.</p></div></div>' +
      '<div class="gloss-tools"><div class="search inline">' + PSY.icon("search") + '<input id="glossFilter" type="search" placeholder="Знайти термін…"></div>' +
      '<div class="letters">' + letters.map(function (L) { return '<a href="#" data-letter="' + L + '">' + L + '</a>'; }).join("") + '</div></div>' +
      '<dl class="gloss" id="gloss">' + list.map(function (t) {
        return '<div class="gloss-item" id="t-' + t.key + '" data-letter="' + firstLetter(t.term) + '">' +
          '<dt>' + esc(t.term) + '</dt><dd><p>' + esc(t.def) + '</p>' + (function (x) { return x ? '<p class="gloss-ex"><b>Приклад:</b> ' + esc(x) + '</p>' : ''; })(firstExample(t)) + '<div class="uses">' + t.uses.map(function (e) {
            return '<a class="chip" href="#/a/' + e.section.id + '/' + e.meta.id + '">' + esc(e.meta.title) + '</a>';
          }).join("") + '</div></dd></div>';
      }).join("") + '</dl><p class="sr-none" id="glossNone" hidden>Нічого не знайдено. Спробуйте інше слово.</p>';
    var gf = $("#glossFilter"), items = $$(".gloss-item"), texts = null;          // same order as list
    gf.addEventListener("input", function () {
      var v = lowA(this.value.trim()), shown = 0;
      if (!texts) texts = list.map(function (t) { return lowA(t.term + " " + t.def); });
      items.forEach(function (it, i) { var h = !!v && texts[i].indexOf(v) < 0; if (it.hidden !== h) it.hidden = h; if (!h) shown++; });
      $("#glossNone").hidden = shown > 0;
    });
    $$(".letters a").forEach(function (a) {
      a.addEventListener("click", function (ev) {
        ev.preventDefault();
        var sel = '.gloss-item[data-letter="' + a.getAttribute("data-letter") + '"]';
        var el = $(sel + ":not([hidden])");
        if (!el && gf.value) { gf.value = ""; gf.dispatchEvent(new Event("input")); el = $(sel); }  // the letter was filtered out: show the whole list again
        if (el) settle(el, "start");
      });
    });
    if (focus) {
      var el = document.getElementById("t-" + focus);
      if (el) { settle(el, "center"); el.classList.add("focus"); }
    }
  }

  function pageSummary() {
    renderCrumbs([{ t: "Головна", href: "#/" }, { t: "Моя вижимка" }]);
    view.innerHTML = '<div class="page-head">' + tile("highlighter", "peach", "lg") + '<div><h1>Моя вижимка</h1><p>Усе, що ви виділили маркерами, зібране в одному місці — у порядку статей.</p></div>' +
      '<div class="page-head-actions"><button class="ghost-btn" id="sumCopy">' + PSY.icon("copy") + 'Копіювати</button><button class="ghost-btn" id="sumPrint">' + PSY.icon("print") + 'Друк</button></div></div>' +
      '<div class="color-filter big" id="pageFilter"></div><div class="summary-page" id="summaryPage"></div>';
    $("#sumCopy").addEventListener("click", function () { copyText(summaryText("all")); });
    $("#sumPrint").addEventListener("click", function () { window.print(); });
    renderSummaryInto($("#summaryPage"), $("#pageFilter"), "all", true);
  }

  function pageAbout() {
    renderCrumbs([{ t: "Головна", href: "#/" }, { t: "Як користуватися" }]);
    view.innerHTML = '<div class="page-head">' + tile("info", "blue", "lg") + '<div><h1>Як користуватися</h1><p>Коротко про можливості сайту і про те, звідки береться інформація.</p></div></div>' +
      '<div class="about">' +
      aboutBlock("highlighter", "peach", "Маркери і вижимка", "<p>Виділіть мишкою (або пальцем на телефоні) будь-який фрагмент статті — з'явиться панель кольорів. Наведіть на колір, щоб побачити його назву, і клацніть — фрагмент одразу потрапить у вижимку. Панель не зникає, тож колір можна одразу змінити. Кнопка <b>«Вижимка»</b> вгорі відкриває вижимку збоку.</p><p>Кольори — це категорії (Головне, Визначення, Приклад, Запам'ятати, Питання). Кнопка <b>+</b> на панелі відкриває вікно кольорів: там можна додати свій колір (з готової палітри або на колі кольорів), перейменувати чи видалити будь-який. Те саме вікно відкриває олівець біля кольору у вижимці. Клацніть по кольору у вижимці — залишаться лише фрагменти цього кольору. Щоб змінити колір або прибрати виділення, клацніть по ньому в тексті. Усе зберігається у вашому браузері.</p>") +
      aboutBlock("glossary", "mint", "Терміни", "<p>Психологічні терміни в тексті підкреслені пунктиром. Наведіть на них курсор (або торкніться на телефоні) — побачите загальне значення слова, а нижче приклад із цієї статті. Значення будь-якого іншого слова можна дізнатися, виділивши його: якщо слово є в нашому словнику, пояснення з'явиться одразу, якщо ні — натисніть «Що це?», і сайт пошукає його у Вікіпедії. Усі терміни зібрані у <a href=\"#/glossary\">словнику</a>.</p>") +
      aboutBlock("quiz", "violet", "Тести", "<p>Після кожної статті є тест на 15 питань. Після відповіді одразу видно, чи вона правильна, і чому. У кінці — розбір помилок. Є також тести з кожної теми, підсумковий тест розділу і «свій тест» з обраних статей — усі вони зібрані на сторінці <a href=\"#/tests\">«Тести»</a>. Загальні тести беруть питання лише зі статей, тест яких ви вже пройшли. Найкращі результати видно в меню.</p><p>Позначки в меню: <b style=\"color:var(--started)\">жовта галочка</b> — статтю почали читати, <b style=\"color:var(--ok)\">зелена</b> — дочитали до кінця, відсотки — тест пройдено (найкращий результат).</p>") +
      aboutBlock("user", "violet", "Обліковий запис", "<p>Кнопка <b>«Увійти»</b> вгорі дозволяє зареєструватися поштою й паролем. Тоді виділення, примітки, кольори, прочитані статті й результати тестів зберігаються в обліковому записі, і ви бачите той самий прогрес на телефоні, планшеті й комп'ютері. Без входу все працює як раніше, але прогрес зберігається лише в цьому браузері.</p>") +
      aboutBlock("mask", "violet", "Психологічні тести", "<p>У розділі <a href=\"#/ptests\">«Психологічні тести»</a> зібрані лише науково перевірені опитувальники, які можна вільно використовувати: «Велика п\'ятірка» (IPIP), тип темпераменту за схемою Айзенка, шкала самооцінки Розенберга, шкала задоволеності життям Дінера. Біля кожного — опис, джерела й обмеження. Тести не ставлять діагнозів.</p>") +
      aboutBlock("gamepad", "rose", "Ігри", "<p>Розділ <a href=\"#/games\">«Ігри»</a> — короткі вправи на увагу, пам\'ять, реакцію і самоконтроль на основі класичних психологічних завдань (ефект Струпа, таблиця Шульте, блоки Корсі, 2-back та інші). Сайт запам\'ятовує ваш найкращий результат у кожній.</p>") +
      aboutBlock("signpost", "peach", "Ситуації з життя і міфи", "<p><a href=\"#/situations\">«Ситуації з життя»</a> — короткі випадки з повсякдення: треба впізнати, яке явище чи теорія пояснює, що відбувається. Під кожною статтею є дві такі ситуації, а на окремій сторінці — серії по 10. Ситуації, у яких ви помилилися, потрапляють у повторення.</p><p><a href=\"#/myths\">«Міфи і факти»</a> — поширені уявлення, про які розповідають статті, і що про них насправді кажуть дослідження, з посиланнями на джерела. Там же гра «Міф чи факт?»: десять тверджень упереміш, частина з них — правдиві, хоч і дивовижні факти.</p>") +
      aboutBlock("layers", "mint", "Повторення", "<p>У розділі <a href=\"#/cards\">«Повторення»</a> — картки з термінами і з питаннями, у яких ви помилилися в тестах. Терміни статті додає кнопка «Додати картки» під статтею або список тем на сторінці повторення; помилки з тестів сайт додає сам. Після кожної картки оцініть, як згадалося: «Не згадав», «Важко», «Добре» чи «Легко». Від цього залежить, коли картка повернеться: щоразу, коли ви її згадали, перерва зростає — від дня до місяців. Щодня додається не більше 15 нових карток (можна змінити). На комп\'ютері зручно клавішами: пробіл — показати відповідь, 1–4 — оцінка.</p>") +
      aboutBlock("eye", "peach", "Наочно", "<p><a href=\"#/timeline\">«Стрічка історії»</a> показує головні події психології від давнини до наших днів. <a href=\"#/people\">«Учені»</a> — картки найвідоміших дослідників: роки життя, головна ідея і статті сайту, де про них ідеться. <a href=\"#/map\">«Карта понять»</a> з\'єднує статті, в яких пояснюються ті самі терміни. <a href=\"#/demos\">«Демонстрації»</a> дають побачити на собі ілюзії, сліпу пляму, сліпоту до змін і хитрощі пам\'яті. Під кожною статтею є блок «Наочно» з ученими й демонстраціями до неї.</p>") +
      aboutBlock("note", "peach", "Примітки", "<p>У вижимці під кожним виділеним фрагментом є кнопка <b>«Додати примітку»</b>: запишіть свою думку, питання чи приклад. Примітка зберігається разом із виділенням, потрапляє в копію вижимки, а в тексті статті видна, якщо навести курсор на виділення.</p>") +
      aboutBlock("focus", "blue", "Режим читання і тема", "<p>Кнопка з рамкою справа вгорі ховає все зайве й залишає лише текст статті; вийти — тією ж кнопкою або клавішею Esc. Кнопка з сонцем / місяцем перемикає денну і нічну тему.</p>") +
      aboutBlock("link", "blue", "Джерела", "<p>Тексти переказані простими словами на основі перевірених джерел: підручників OpenStax, наукових оглядів у базі NCBI/PubMed, матеріалів ВООЗ, CDC, NIH, Американської психологічної асоціації та енциклопедії Britannica. Номер у квадратних дужках веде до джерела внизу статті.</p>") +
      aboutBlock("note", "rose", "Важливо", "<p>Сайт допомагає вчитися, але не ставить діагнозів і не замінює консультації психолога чи лікаря.</p>") +
      '<div class="about-reset"><button class="ghost-btn danger" id="resetProgress">' + PSY.icon("refresh") + 'Скинути прогрес читання і тестів</button></div>' +
      '</div>';
    $("#resetProgress").addEventListener("click", function () {
      if (confirm("Скинути позначки «прочитано» і результати тестів? Виділення маркерами залишаться.")) { PSY.progress.reset(); renderNav(parseRoute()); toast("Прогрес скинуто"); }
    });
  }
  function aboutBlock(icon, t, h, body) { return '<section class="about-block">' + tile(icon, t) + '<div><h2>' + h + '</h2>' + body + '</div></section>'; }

  function pageNotFound() {
    renderCrumbs([{ t: "Головна", href: "#/" }, { t: "Не знайдено" }]);
    view.innerHTML = '<div class="empty"><h1>Сторінку не знайдено</h1><a class="ghost-btn" href="#/">На головну</a></div>';
  }

  /* ================= router ================= */
  function parseRoute() {
    var h = (location.hash || "#/").slice(1).split("?"), p = h[0].split("/").filter(Boolean), qs = {};
    (h[1] || "").split("&").forEach(function (kv) { var x = kv.split("="); if (x[0]) { try { qs[x[0]] = decodeURIComponent(x[1] || ""); } catch (e) { qs[x[0]] = ""; } } });
    if (!p.length) return { name: "home" };
    if (p[0] === "s") return { name: "section", sec: p[1] };
    if (p[0] === "a") return { name: "article", sec: p[1], aid: p[2] };
    if (p[0] === "q" && p[2] === "g") return { name: "quiz", sec: p[1], group: p[3] };
    if (p[0] === "q") return { name: "quiz", sec: p[1], qid: p[2], ids: qs.ids, n: qs.n };
    if (p[0] === "tests") return { name: "tests" };
    if (p[0] === "games") return { name: "games" };
    if (p[0] === "ptests") return { name: "ptests" };
    if (p[0] === "ptest") return { name: "ptest", test: p[1] };
    if (p[0] === "game") return { name: "game", game: p[1] };
    if (p[0] === "glossary") return { name: "glossary", t: qs.t };
    if (p[0] === "summary") return { name: "summary" };
    if (p[0] === "about") return { name: "about" };
    if (p[0] === "situations") return p[1] === "run" ? { name: "sitrun", g: qs.g, a: qs.a, w: qs.w } : { name: "situations" };
    if (p[0] === "myths") return p[1] === "game" ? { name: "mythgame" } : { name: "myths", s: qs.s };
    if (p[0] === "cards") return { name: p[1] === "study" ? "study" : "cards" };
    if (p[0] === "timeline") return { name: "timeline" };
    if (p[0] === "people") return { name: "people" };
    if (p[0] === "person") return { name: "person", id: p[1] };
    if (p[0] === "map") return { name: "map", a: qs.a, t: qs.t };
    if (p[0] === "demos") return { name: "demos" };
    if (p[0] === "demo") return { name: "demo", id: p[1] };
    if (p[0] === "fav") return { name: "fav" };
    if (p[0] === "paths") return { name: "paths" };
    if (p[0] === "path") return { name: "path", id: p[1] };
    return { name: "404" };
  }
  var currentRoute = null, currentHash = null, lastArticle = null, skipRestore = false;
  var pagePos = (function () { try { return JSON.parse(sessionStorage.getItem("psy.pagePos")) || {}; } catch (e) { return {}; } })();
  var glossPos = null;
  function savePagePos() {
    if (!currentRoute || currentRoute.name === "article" || currentRoute.name === "quiz") return;
    pagePos[currentHash] = Math.round(window.scrollY);
    if (currentRoute.name === "glossary") {                      // the first term under the search bar, not pixels
      var it = $$(".gloss-item").find(function (x) { return !x.hidden && x.getBoundingClientRect().bottom > $(".gloss-tools").getBoundingClientRect().bottom + 20; });
      glossPos = it && window.scrollY > 0 ? it.id : null;
    }
    try { sessionStorage.setItem("psy.pagePos", JSON.stringify(pagePos)); } catch (e) { }
  }
  function route() {
    savePagePos();
    var r = parseRoute(), prev = currentRoute;
    currentHash = location.hash || "#/";
    if (prev && prev.name === "article" && r.name !== "article" && INDEX[prev.aid]) lastArticle = { aid: prev.aid, hash: "#/a/" + INDEX[prev.aid].section.id + "/" + prev.aid };
    if (restoreCancel) { restoreCancel(); restoreCancel = null; restoring = false; }
    currentRoute = r;
    PSY.HL.detach(); hideTip(); if (PSY.Games) PSY.Games.stop(); if (PSY.PTests) PSY.PTests.stop(); if (PSY.Demos) PSY.Demos.stop(); if (PSY.Cards) PSY.Cards.stop(); if (PSY.Study) PSY.Study.stop(); if (PSY.Applied) PSY.Applied.stop();
    if (sBox) sBox.hidden = true;
    closeSidebar();
    document.body.dataset.route = r.name;
    sideMark();
    try { renderRoute(r); } catch (err) { if (window.console) console.error(err); pageNotFound(); }
    finishRoute(r, prev);
  }
  function renderRoute(r) {
    switch (r.name) {
      case "home": pageHome(); break;
      case "section": pageSection(r.sec); break;
      case "article": pageArticle(r.sec, r.aid); break;
      case "quiz": pageQuiz(r.sec, r.qid, r.group, r.ids, r.n); break;
      case "tests": pageTests(); break;
      case "ptests": renderCrumbs([{ t: "Головна", href: "#/" }, { t: "Психологічні тести" }]); PSY.PTests.renderList(view); break;
      case "ptest":
        var pt = PSY.PTests.list.find(function (x) { return x.id === r.test; });
        if (!pt) { pageNotFound(); break; }
        renderCrumbs([{ t: "Головна", href: "#/" }, { t: "Психологічні тести", href: "#/ptests" }, { t: pt.title }]);
        PSY.PTests.renderTest(view, r.test); break;
      case "games": renderCrumbs([{ t: "Головна", href: "#/" }, { t: "Ігри" }]); PSY.Games.renderList(view); break;
      case "game":
        var gm = PSY.Games.list.find(function (x) { return x.id === r.game; });
        if (!gm) { pageNotFound(); break; }
        renderCrumbs([{ t: "Головна", href: "#/" }, { t: "Ігри", href: "#/games" }, { t: gm.title }]);
        PSY.Games.renderGame(view, r.game); break;
      case "glossary": pageGlossary(r.t); break;
      case "summary": pageSummary(); break;
      case "about": pageAbout(); break;
      case "situations": renderCrumbs([{ t: "Головна", href: "#/" }, { t: "Ситуації з життя" }]); PSY.Applied.renderSituations(view); break;
      case "sitrun": renderCrumbs([{ t: "Головна", href: "#/" }, { t: "Ситуації з життя", href: "#/situations" }, { t: "Серія" }]); PSY.Applied.renderRun(view, r); break;
      case "myths": renderCrumbs([{ t: "Головна", href: "#/" }, { t: "Міфи і факти" }]); PSY.Applied.renderMyths(view, r); break;
      case "mythgame": renderCrumbs([{ t: "Головна", href: "#/" }, { t: "Міфи і факти", href: "#/myths" }, { t: "Міф чи факт?" }]); PSY.Applied.renderGame(view); break;
      case "cards": renderCrumbs([{ t: "Головна", href: "#/" }, { t: "Повторення" }]); PSY.Cards.renderHome(view); break;
      case "study": renderCrumbs([{ t: "Головна", href: "#/" }, { t: "Повторення", href: "#/cards" }, { t: "Заняття" }]); PSY.Cards.renderStudy(view); break;
      case "timeline": renderCrumbs([{ t: "Головна", href: "#/" }, { t: "Стрічка історії" }]); PSY.Visual.renderTimeline(view); break;
      case "people": renderCrumbs([{ t: "Головна", href: "#/" }, { t: "Учені" }]); PSY.Visual.renderPeople(view); break;
      case "person":
        var pp = PSY.Visual.person(r.id);
        if (!pp) { pageNotFound(); break; }
        renderCrumbs([{ t: "Головна", href: "#/" }, { t: "Учені", href: "#/people" }, { t: pp.name }]);
        PSY.Visual.renderPerson(view, r.id); break;
      case "map":
        var mA = r.a && INDEX[r.a] ? INDEX[r.a].meta.title : null, mT = !mA && r.t && PSY.glossaryData && PSY.glossaryData[r.t] ? PSY.glossaryData[r.t].term : null;
        renderCrumbs([{ t: "Головна", href: "#/" }, { t: "Карта понять", href: "#/map" }].concat(mA || mT ? [{ t: mA || mT }] : []));
        PSY.Visual.renderMap(view, r.a, r.t); break;
      case "fav": renderCrumbs([{ t: "Головна", href: "#/" }, { t: "Обране" }]); PSY.Study.renderFav(view); break;
      case "paths": renderCrumbs([{ t: "Головна", href: "#/" }, { t: "Маршрути навчання" }]); PSY.Study.renderPaths(view); break;
      case "path": {
        var sp = PSY.Study.paths.find(function (x) { return x.id === r.id; });
        renderCrumbs([{ t: "Головна", href: "#/" }, { t: "Маршрути навчання", href: "#/paths" }, { t: sp ? sp.title : "Маршрут" }]);
        PSY.Study.renderPath(view, r.id); break;
      }
      case "demos": renderCrumbs([{ t: "Головна", href: "#/" }, { t: "Демонстрації" }]); PSY.Demos.renderList(view); break;
      case "demo":
        var dm = PSY.Demos.list.find(function (x) { return x.id === r.id; });
        if (!dm) { pageNotFound(); break; }
        renderCrumbs([{ t: "Головна", href: "#/" }, { t: "Демонстрації", href: "#/demos" }, { t: dm.title }]);
        PSY.Demos.renderDemo(view, r.id); break;
      default: pageNotFound();
    }
  }
  function finishRoute(r, prev) {
    renderNav(r);
    if (PSY.Cards) PSY.Cards.badge();
    renderDrawer();
    updateBadge();
    applyFocus();
    if (!(r.name === "glossary" && r.t)) window.scrollTo({ top: 0, behavior: "instant" });
    view.focus({ preventScroll: true });
    if (r.name === "article" && art(r.aid) && !skipRestore) {
      // every article opens where the reader stopped; quietly when coming back from the glossary/summary/test
      var back = prev && prev.name !== "article" && lastArticle && lastArticle.aid === r.aid;
      restorePos(r.aid, !back);
    } else if (r.name !== "article" && r.name !== "quiz" && !(r.name === "glossary" && r.t) && pagePos[currentHash]) {
      var y = pagePos[currentHash], gi = r.name === "glossary" && glossPos && document.getElementById(glossPos);
      if (gi) { settle(gi, "start"); skipRestore = false; onScroll(); return; }
      window.scrollTo({ top: y, behavior: "instant" });
      var h0 = currentHash;
      setTimeout(function () { if (currentHash === h0 && Math.abs(window.scrollY - y) > 2) window.scrollTo({ top: y, behavior: "instant" }); }, 0);
    }
    skipRestore = false;
    onScroll();
  }

  /* ================= reading progress & position ================= */
  var readBlocks = [], LINE = 90, restoring = false;
  function onScroll() {
    var line = $("#readProgress"), body = $("#articleBody");
    if (!body || !currentRoute || currentRoute.name !== "article") { line.style.width = "0"; return; }
    var aid = currentRoute.aid;
    var r = body.getBoundingClientRect(), total = r.height - window.innerHeight * 0.6;
    var p = Math.max(0, Math.min(1, (-r.top + 80) / Math.max(1, total)));
    line.style.width = (p * 100).toFixed(1) + "%";
    if (restoring) return;
    if (p > 0.03 && PSY.progress.markStarted(aid)) renderNav(currentRoute);
    if (r.bottom < window.innerHeight + 40 && !PSY.progress.isRead(aid)) {
      PSY.progress.markRead(aid);
      renderNav(currentRoute);
    }
    // remember where the reader is: the first block crossing the line under the top bar
    if (r.top > LINE) { PSY.progress.setPos(aid, null); return; }
    if (r.bottom < LINE) return;                 // below the text (sources, test): keep the last place in the text
    for (var i = 0; i < readBlocks.length; i++) {
      var b = readBlocks[i].getBoundingClientRect();
      if (b.bottom > LINE) { PSY.progress.setPos(aid, { i: i, d: Math.round(LINE - b.top) }); break; }
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  function scrollToPos(pos) {
    var el = readBlocks[pos.i]; if (!el) return false;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - LINE + (pos.d || 0), behavior: "instant" });
    return true;
  }
  /* jump back to the saved place; repeat once the pictures above it have loaded (they change the height) */
  var restoreCancel = null;
  function restorePos(aid, say) {
    var pos = PSY.progress.pos(aid);
    if (!pos || !readBlocks[pos.i]) return;
    var stop = false;
    restoreCancel = function () { stop = true; };
    restoring = true;
    window.scrollTo({ top: 0, behavior: "instant" });
    scrollToPos(pos);
    var imgs = $$("#articleBody img").filter(function (im) { return !im.complete; });
    var left = imgs.length, done = function () {
      if (stop) { restoring = false; return; }
      scrollToPos(pos); restoring = false; restoreCancel = null;
    };
    if (!left) done();
    else {
      var t = setTimeout(done, 1500);
      imgs.forEach(function (im) { var f = function () { if (--left === 0) { clearTimeout(t); done(); } }; im.addEventListener("load", f); im.addEventListener("error", f); });
    }
    if (say) toast("Продовжуємо з місця, де ви зупинилися", "На початок", function () {
      if (restoreCancel) { restoreCancel(); restoreCancel = null; restoring = false; }
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
  ["wheel", "touchstart", "mousedown", "keydown"].forEach(function (ev) {
    window.addEventListener(ev, function () { if (restoreCancel) { restoreCancel(); restoreCancel = null; restoring = false; } }, { passive: true });
  });

  /* ================= term tooltip ================= */
  var tip = $("#tip"), tipFor = null, tipHide = 0, tipPinned = false;
  var tipSeq = 0;      // grows with every new tooltip, so a late online answer can tell it is stale
  function showTip(d, pin) {
    tipSeq++;
    var key = d.getAttribute("data-t"), aid = currentRoute && currentRoute.aid;
    var t = d.classList.contains("demo") ? { term: "Термін", def: "Так виглядає пояснення терміна: спершу загальне значення, нижче — приклад із цієї статті.", ex: "Наведіть курсор на будь-яке підкреслене слово в тексті." } : termFor(key, aid);
    if (!t) return;
    clearTimeout(tipHide);
    tipFor = d; tipPinned = !!pin;
    tip.innerHTML = tipHtml(t);
    placeTip(d.getBoundingClientRect());
  }
  function tipHtml(t) {
    return '<div class="tip-term">' + PSY.icon("glossary") + esc(t.term) + '</div><p>' + esc(t.def) + '</p>' +
      (t.ex ? '<p class="tip-ex"><b>Приклад:</b> ' + esc(t.ex) + '</p>' : '') +
      (t.key ? '<a class="tip-more" href="#/glossary?t=' + encodeURIComponent(t.key) + '">У словнику' + PSY.icon("arrowRight") + '</a>' : '');
  }
  /* place the tooltip above the target (or below it); `avoid` = a box it must not cover (the marker bar) */
  function placeTip(r, avoid) {
    tip.hidden = false;
    var w = tip.offsetWidth, h = tip.offsetHeight;
    var x = Math.max(10, Math.min(window.innerWidth - w - 10, r.left + r.width / 2 - w / 2));
    var y = r.top - h - 10, below = false;
    if (avoid && PSY.isTouch && PSY.isTouch() && avoid.top >= r.bottom - 2 && avoid.bottom + h + 12 < window.innerHeight) {
      y = avoid.bottom + 10; below = true;                                      // touch: system menu is above the words → under our bar
    } else if (avoid && avoid.bottom <= r.top + 2) y = r.bottom + 10, below = true;   // bar above the words → tooltip below
    else if (avoid && avoid.top >= r.bottom - 2) y = r.top - h - 10;          // bar below → tooltip above
    if (!below && y < 60) { y = (avoid && avoid.top >= r.bottom - 2 ? avoid.bottom : r.bottom) + 10; below = true; }
    tip.style.left = x + "px"; tip.style.top = y + "px";
    tip.classList.toggle("below", below);
    tip.style.setProperty("--ax", Math.max(14, Math.min(w - 14, r.left + r.width / 2 - x)) + "px");
  }
  function hideTip() { tip.hidden = true; tipFor = null; tipPinned = false; tipSeq++; }
  function hideTipSoon() { clearTimeout(tipHide); tipHide = setTimeout(function () { if (!tipPinned) hideTip(); }, 180); }
  document.addEventListener("mouseover", function (e) {
    var d = e.target.closest && e.target.closest("dfn.term, dfn.demo");
    if (d) { if (d !== tipFor || tip.hidden) showTip(d); else clearTimeout(tipHide); return; }
    if (e.target.closest && e.target.closest("#tip")) { clearTimeout(tipHide); return; }
  });
  document.addEventListener("mouseout", function (e) {
    var d = e.target.closest && (e.target.closest("dfn.term, dfn.demo") || e.target.closest("#tip"));
    if (d && !(e.relatedTarget && d.contains(e.relatedTarget))) hideTipSoon();
  });
  document.addEventListener("focusin", function (e) { if (e.target.matches && e.target.matches("dfn.term")) showTip(e.target); });
  document.addEventListener("focusout", function (e) { if (e.target.matches && e.target.matches("dfn.term")) hideTipSoon(); });
  document.addEventListener("click", function (e) {
    var d = e.target.closest && e.target.closest("dfn.term, dfn.demo");
    if (d) {
      var sel = window.getSelection(); if (sel && !sel.isCollapsed) return;
      if (tipFor === d && tipPinned) hideTip(); else showTip(d, true);
      return;
    }
    if (!e.target.closest("#tip, #markerBar")) hideTip();
  });
  window.addEventListener("scroll", function () { if (!tip.hidden) hideTip(); }, { passive: true });

  /* ================= meaning of a selected word ================= */
  var LX = null;
  function normW(t) {
    return String(t).toLowerCase().replace(/[’ʼ`]/g, "'").replace(/[«»"“”„.,:;!?()\[\]…]+/g, " ").replace(/\s[—–-]\s/g, " ").replace(/\s+/g, " ").trim();
  }
  function buildLookup() {
    LX = { exact: {}, list: [] };
    // only = article ids: forms of extra words count only in the articles they were taken from
    function add(f, key, only) {
      f = normW(f); if (!f) return;
      var x = { w: f.split(" "), key: key, only: only || null };
      (LX.exact[f] = LX.exact[f] || []).push(x);
      LX.list.push(x);
    }
    function addTerm(t, key) {
      add(t, key);
      var bare = t.replace(/\(.*?\)/g, " "); if (bare !== t) add(bare, key);
      var par = t.match(/\(([^)]+)\)/); if (par) add(par[1], key);
      if (t.indexOf("/") > 0) t.split("/").forEach(function (x) { add(x, key); });
    }
    Object.keys(PSY.glossary).forEach(function (k) {
      var g = PSY.glossary[k]; addTerm(g.term, k);
      (g.forms || []).forEach(function (f) { add(f, k, g.extra ? g.uses.map(function (e) { return e.meta.id; }) : null); });
    });
    ORDER.forEach(function (e) {
      var a = art(e.meta.id); if (!a) return;
      var re = /<dfn data-t="([^"]+)">([^<]+)<\/dfn>/g, m;
      while ((m = re.exec(a.body))) if (PSY.glossary[m[1]]) add(m[2], m[1]);
    });
  }
  /* same word in another grammatical form: long enough common beginning */
  function wordMatch(a, b) {
    if (a === b) return 1;
    var m = Math.min(a.length, b.length), p = 0;
    while (p < m && a[p] === b[p]) p++;
    var need = m <= 6 ? m - 2 : m <= 9 ? m - 3 : m - 4;
    if (p < 4 || p < need || Math.abs(a.length - b.length) > 4) return 0;
    return p / Math.max(a.length, b.length);
  }
  PSY.lookup = {
    find: function (text) {
      if (!LX) buildLookup();
      var n = normW(text); if (!n) return null;
      var aid = currentRoute && currentRoute.aid;
      var ok = function (x) { return !x.only || x.only.indexOf(aid) >= 0; };
      var ex = (LX.exact[n] || []).filter(ok);
      if (ex.length) return termFor(ex[0].key, aid);
      var w = n.split(" "), best = null, bs = 0;
      LX.list.forEach(function (x) {
        if (x.w.length !== w.length || !ok(x)) return;
        var sc = 0;
        for (var i = 0; i < w.length; i++) { var r = wordMatch(w[i], x.w[i]); if (!r) return; sc += r; }
        sc /= w.length; if (sc > bs) { bs = sc; best = x.key; }
      });
      return best ? termFor(best, aid) : null;
    },
    hide: function () { if (!tipFor) hideTip(); },
    show: function (t, box, avoid) {
      clearTimeout(tipHide); tipFor = null; tipPinned = true; tipSeq++;
      tip.innerHTML = tipHtml(t);
      placeTip(box, avoid);
    },
    /* not in our dictionary: ask the Ukrainian Wikipedia (only when the reader presses the button) */
    online: function (text, box) {
      var bar = $("#markerBar"), avoid = bar && !bar.hidden ? bar.getBoundingClientRect() : null;
      var word = text.trim(), sum = "https://sum.in.ua/?swrd=" + encodeURIComponent(word.toLowerCase());
      var links = function (wiki) {
        if (wiki && !/^https:\/\/uk\.wikipedia\.org\//.test(wiki)) wiki = null;
        return '<div class="tip-links">' + (wiki ? '<a class="tip-more" href="' + esc(wiki) + '" target="_blank" rel="noopener noreferrer">Відкрити у Вікіпедії' + PSY.icon("arrowRight") + '</a>' : '') +
          '<a class="tip-more" href="' + esc(sum) + '" target="_blank" rel="noopener noreferrer">Словник української мови' + PSY.icon("arrowRight") + '</a></div>';
      };
      clearTimeout(tipHide); tipFor = null; tipPinned = true;
      var my = ++tipSeq;
      tip.innerHTML = '<div class="tip-term">' + PSY.icon("glossary") + esc(word) + '</div><p class="tip-wait">Шукаю тлумачення…</p>';
      placeTip(box, avoid);
      var url = "https://uk.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&generator=search&gsrlimit=1&gsrsearch=" +
        encodeURIComponent(word) + "&prop=extracts%7Cinfo&inprop=url&exintro=1&explaintext=1&exsentences=3";
      fetch(url).then(function (r) { return r.json(); }).then(function (d) {
        if (tip.hidden || my !== tipSeq) return;
        var pages = d && d.query && d.query.pages, pg = pages && pages[Object.keys(pages)[0]];
        if (!pg || !pg.extract) {
          tip.innerHTML = '<div class="tip-term">' + PSY.icon("glossary") + esc(word) + '</div><p>Цього слова немає в нашому словнику, і енциклопедія нічого не знайшла.</p>' + links(null);
        } else {
          var ext = pg.extract.replace(/\s+/g, " ").trim(); if (ext.length > 460) ext = ext.slice(0, 450).replace(/\s\S*$/, "") + "…";
          tip.innerHTML = '<div class="tip-term">' + PSY.icon("glossary") + esc(pg.title) + '</div><p>' + esc(ext) + '</p>' +
            '<div class="tip-src">Цього слова немає в нашому словнику. Пояснення з Вікіпедії — вільної енциклопедії; важливе краще перевірити за підручником.</div>' + links(pg.fullurl);
        }
        placeTip(box, avoid);
      }).catch(function () {
        if (tip.hidden || my !== tipSeq) return;
        tip.innerHTML = '<div class="tip-term">' + PSY.icon("glossary") + esc(word) + '</div><p>Не вдалося з\'єднатися з інтернетом, щоб знайти тлумачення.</p>' + links(null);
        placeTip(box, avoid);
      });
    }
  };

  /* citation numbers jump to the source list */
  document.addEventListener("click", function (e) {
    var s = e.target.closest && e.target.closest("sup.src");
    if (!s) return;
    var li = document.getElementById("src-" + s.getAttribute("data-s"));
    if (li) { li.scrollIntoView({ behavior: "smooth", block: "center" }); li.classList.remove("flash"); void li.offsetWidth; li.classList.add("flash"); }
  });

  /* image viewer */
  var lb = $("#lightbox");
  document.addEventListener("click", function (e) {
    var img = e.target.closest && e.target.closest(".article-body figure img");
    if (img) {
      lb.querySelector("img").src = img.src;
      var cap = img.closest("figure").querySelector("figcaption");
      lb.querySelector("p").textContent = cap ? cap.textContent : "";
      lb.hidden = false; return;
    }
    if (e.target.closest("#lightbox")) lb.hidden = true;
  });

  /* ================= summary drawer ================= */
  var drawer = $("#drawer"), scope = "article", colorOnly = null;
  function shown(h) { return !colorOnly || h.c === colorOnly; }
  var drawerFrom = null;
  function openDrawer() {
    PSY.HL.hideBar(); drawerFrom = document.activeElement;
    drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); drawer.inert = false; document.body.classList.add("drawer-open"); renderDrawer();
    var c = drawer.querySelector("button"); if (c) c.focus({ preventScroll: true });
  }
  function closeDrawer() {
    var was = drawer.classList.contains("open");
    PSY.HL.hideBar(); drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); drawer.inert = true; document.body.classList.remove("drawer-open");
    if (was && drawer.contains(document.activeElement) && drawerFrom && document.body.contains(drawerFrom)) drawerFrom.focus({ preventScroll: true });
  }
  drawer.inert = true;
  $("#summaryBtn").addEventListener("click", function () { drawer.classList.contains("open") ? closeDrawer() : openDrawer(); });
  $("#drawerClose").addEventListener("click", closeDrawer);
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("[data-open-drawer]")) { e.preventDefault(); openDrawer(); } });
  $$(".drawer-tabs .tab").forEach(function (b) {
    b.addEventListener("click", function () {
      scope = b.getAttribute("data-scope");
      $$(".drawer-tabs .tab").forEach(function (x) { x.classList.toggle("active", x === b); });
      renderDrawer();
    });
  });
  $("#copySummary").addEventListener("click", function () { copyText(summaryText(effectiveScope())); });

  function effectiveScope() { return scope === "article" && currentRoute && currentRoute.name === "article" && INDEX[currentRoute.aid] ? "article" : "all"; }

  function summaryGroups(sc) {
    var all = PSY.store.allHighlights(), out = [];
    var ids = sc === "article" ? [currentRoute.aid] : ORDER.map(function (e) { return e.meta.id; });
    ids.forEach(function (id) {
      var list = PSY.store.highlights(id);
      if (list.length) out.push({ id: id, entry: INDEX[id], list: list });
    });
    // highlights of articles that are no longer in the structure
    if (sc === "all") Object.keys(all).forEach(function (id) { if (!INDEX[id] && all[id].length) out.push({ id: id, entry: null, list: all[id] }); });
    return out;
  }

  function renderFilter(el, groups) {
    var counts = {}, total = 0;
    groups.forEach(function (g) { g.list.forEach(function (h) { counts[h.c] = (counts[h.c] || 0) + 1; total++; }); });
    if (colorOnly && !PSY.markers.get(colorOnly)) colorOnly = null;
    el.classList.toggle("filtering", !!colorOnly);
    el.innerHTML = '<button class="cf cf-all' + (colorOnly ? "" : " on") + '" data-c="" title="Показати всі кольори"><span class="cf-name">Усі</span><b>' + total + '</b></button>' +
      PSY.MARKERS.map(function (m) {
        return '<button class="cf c-' + m.id + (colorOnly === m.id ? " on" : "") + '" data-c="' + m.id + '" title="Показати лише «' + esc(m.name) + '»">' +
          '<i class="dot dot-' + m.id + '"></i><span class="cf-name">' + esc(m.name) + '</span><b>' + (counts[m.id] || 0) + '</b>' +
          '<span class="cf-edit" data-edit="' + m.id + '" title="Змінити назву або колір" role="button" aria-label="Змінити назву або колір">' + PSY.icon("pencil") + '</span></button>';
      }).join("") +
      '<button class="cf cf-tool" data-tool title="Додати, змінити або видалити кольори">' + PSY.icon("plus") + 'Кольори</button>';
    $$(".cf", el).forEach(function (b) {
      b.addEventListener("click", function (e) {
        var ed = e.target.closest("[data-edit]");
        if (ed) { PSY.Palette.open({ focus: ed.getAttribute("data-edit") }); return; }
        if (b.hasAttribute("data-tool")) { PSY.Palette.open({}); return; }
        var c = b.getAttribute("data-c") || null;
        colorOnly = c && colorOnly !== c ? c : null;
        rerenderSummaries();
      });
    });
  }

  function renderSummaryInto(body, filterEl, sc, big) {
    var groups = summaryGroups(sc);
    renderFilter(filterEl, groups);
    var total = 0;
    var html = groups.map(function (g) {
      var items = g.list.filter(shown);
      if (!items.length) return "";
      total += items.length;
      var title = g.entry ? g.entry.meta.title : (art(g.id) ? art(g.id).title : g.id);
      var head = sc === "all" || big ? '<h3 class="sum-art">' + (g.entry ? '<a href="#/a/' + g.entry.section.id + '/' + g.id + '">' + PSY.icon(g.entry.meta.icon) + esc(title) + '</a>' : esc(title)) + '</h3>' : "";
      return '<div class="sum-group">' + head + items.map(function (h) {
        return '<div class="sum-item c-' + h.c + (h.lost ? " lost" : "") + '" data-aid="' + g.id + '" data-id="' + h.id + '">' +
          '<button class="sum-label sum-recolor" title="Змінити колір і категорію">' + esc(PSY.markerName(h.c)) + PSY.icon("chevron", "sum-chev") + '</button>' +
          '<p>' + esc(h.d || h.t) + '</p>' + (h.lost ? '<small class="muted">Текст статті змінився — фрагмент не знайдено.</small>' : '') +
          '<div class="sum-note">' + (h.n ? '<p class="sum-note-text">' + PSY.icon("note") + '<span>' + esc(h.n) + '</span></p>' : '') +
          '<button class="sum-note-btn">' + PSY.icon(h.n ? "pencil" : "note") + (h.n ? 'Змінити примітку' : 'Додати примітку') + '</button></div>' +
          '<button class="sum-del" title="Прибрати" aria-label="Прибрати">' + PSY.icon("close") + '</button></div>';
      }).join("") + '</div>';
    }).join("");
    if (!total) {
      html = '<div class="sum-empty">' + PSY.icon("highlighter") + '<p>' +
        (colorOnly ? "Кольором «" + esc(PSY.markerName(colorOnly)) + "» тут ще нічого не виділено." : sc === "article" ? "У цій статті ще немає виділень." : "Ви ще нічого не виділили.") +
        '</p><small>Виділіть текст у статті й оберіть колір маркера — фрагмент з\'явиться тут.</small></div>';
    }
    body.innerHTML = html;
    $$(".sum-item", body).forEach(function (it) {
      var aid = it.getAttribute("data-aid"), id = it.getAttribute("data-id");
      it.addEventListener("click", function (e) {
        if (e.target.closest(".sum-del")) { PSY.HL.remove(aid, id); return; }
        if (e.target.closest(".sum-note")) { if (e.target.closest(".sum-note-btn")) editNote(it, aid, id); return; }
        if (e.target.closest(".sum-recolor")) { recolorPicker(it, aid, id); return; }
        if (e.target.closest(".sum-picker")) {
          var pc = e.target.closest("[data-pc]"); if (pc) PSY.store.updateHighlight(aid, id, { c: pc.getAttribute("data-pc") });
          if (e.target.closest("[data-pal]")) PSY.Palette.open({});
          return;
        }
        var en = INDEX[aid]; if (!en) return;
        var go = function () { PSY.HL.flash(id); if (window.innerWidth < 900) closeDrawer(); };
        if (currentRoute.name === "article" && currentRoute.aid === aid) go();
        else { skipRestore = true; location.hash = "#/a/" + en.section.id + "/" + aid; setTimeout(go, 120); }
      });
    });
  }

  /* change a highlight's colour (its category) right in the summary */
  function recolorPicker(it, aid, id) {
    var open = it.querySelector(".sum-picker");
    $$(".sum-picker").forEach(function (p) { p.remove(); });
    if (open) return;
    var h = PSY.store.highlights(aid).find(function (x) { return x.id === id; }); if (!h) return;
    var box = document.createElement("div"); box.className = "sum-picker";
    box.innerHTML = PSY.MARKERS.map(function (m) {
      return '<button class="sum-pc c-' + m.id + (m.id === h.c ? " on" : "") + '" data-pc="' + m.id + '"><i class="dot dot-' + m.id + '"></i>' + esc(m.name) + '</button>';
    }).join("") + '<button class="sum-pc tool" data-pal>' + PSY.icon("plus") + 'Кольори…</button>';
    it.querySelector(".sum-recolor").insertAdjacentElement("afterend", box);
  }

  /* note under a highlight: saved when the field loses focus, Ctrl/Cmd+Enter saves, Esc cancels */
  function editNote(it, aid, id) {
    var h = PSY.store.highlights(aid).find(function (x) { return x.id === id; }); if (!h) return;
    var box = it.querySelector(".sum-note"), cancelled = false, saved = false;
    box.innerHTML = '<textarea class="note-input" rows="3" maxlength="1000" placeholder="Ваша примітка до цього фрагмента…"></textarea>' +
      '<div class="note-actions"><button class="ghost-btn sm" data-save>' + PSY.icon("check") + 'Зберегти</button><button class="ghost-btn sm" data-cancel>Скасувати</button>' +
      (h.n ? '<button class="ghost-btn sm danger" data-clear>' + PSY.icon("trash") + 'Видалити</button>' : '') + '</div>';
    var ta = box.querySelector("textarea");
    ta.value = h.n || ""; ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
    var save = function (v) { if (saved || cancelled) return; saved = true; PSY.store.updateHighlight(aid, id, { n: (v == null ? ta.value : v).trim() }); };
    box.querySelector("[data-cancel]").addEventListener("mousedown", function () { cancelled = true; });
    box.querySelector("[data-cancel]").addEventListener("click", function () { rerenderSummaries(); });
    box.querySelector("[data-save]").addEventListener("click", function () { save(); });
    var clr = box.querySelector("[data-clear]");
    if (clr) clr.addEventListener("mousedown", function (e) { e.preventDefault(); save(""); });
    ta.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); save(); }
      if (e.key === "Escape") { e.stopPropagation(); cancelled = true; rerenderSummaries(); }
    });
    ta.addEventListener("blur", function () { setTimeout(function () { if (!cancelled && document.body.contains(ta)) save(); }, 120); });
  }

  function renderDrawer() {
    var tabs = $(".drawer-tabs");
    var inArticle = currentRoute && currentRoute.name === "article" && art(currentRoute.aid);
    tabs.hidden = !inArticle;
    renderSummaryInto($("#drawerBody"), $("#colorFilter"), effectiveScope(), false);
  }
  function rerenderSummaries() {
    renderDrawer();
    if (currentRoute && currentRoute.name === "summary") renderSummaryInto($("#summaryPage"), $("#pageFilter"), "all", true);
  }
  function updateBadge() {
    var n = currentRoute && currentRoute.name === "article" ? PSY.store.countHighlights(currentRoute.aid) : PSY.store.countHighlights();
    var b = $("#summaryCount"); b.textContent = n; b.classList.toggle("zero", !n);
  }
  document.addEventListener("psy:markers", function () { rerenderSummaries(); });
  /* account copy merged in: redraw what depends on the stored data */
  document.addEventListener("psy:reloaded", function () {
    if (!currentRoute) return;
    applyTheme();
    var f = PSY.settings.get("font"); if (f) document.documentElement.dataset.font = f;
    var sz = PSY.settings.get("size"); if (sz) document.documentElement.style.setProperty("--read-size", sz + "px");
    renderNav(currentRoute); updateBadge();
    var typing = document.activeElement && document.activeElement.classList.contains("note-input");
    if (!typing) rerenderSummaries();
    if (currentRoute.name === "article") PSY.HL.refresh();
    else if (currentRoute.name === "home" || currentRoute.name === "section" || currentRoute.name === "tests") route();
  });
  document.addEventListener("psy:highlights", function () {
    rerenderSummaries(); updateBadge();
    var b = $("#summaryBtn"); b.classList.remove("pulse"); void b.offsetWidth; b.classList.add("pulse");
  });

  function summaryText(sc) {
    var lines = [];
    summaryGroups(sc).forEach(function (g) {
      var items = g.list.filter(shown);
      if (!items.length) return;
      lines.push("## " + (g.entry ? g.entry.meta.title : g.id));
      items.forEach(function (h) {
        lines.push("[" + PSY.markerName(h.c) + "] " + (h.d || h.t).replace(/\n/g, " / "));
        if (h.n) lines.push("    Примітка: " + h.n.replace(/\n/g, " / "));
      });
      lines.push("");
    });
    return lines.join("\n").trim();
  }
  function copyText(txt) {
    if (!txt) { toast("Вижимка порожня"); return; }
    var ok = function () { toast("Вижимку скопійовано"); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(ok, fallback); else fallback();
    function fallback() {
      var ta = document.createElement("textarea"); ta.value = txt; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); ok(); } catch (e) { toast("Не вдалося скопіювати"); }
      ta.remove();
    }
  }

  /* ================= search ================= */
  var sIndex = null;
  function buildSearch() {
    sIndex = [];
    ORDER.forEach(function (e) {
      var a = art(e.meta.id); if (!a) return;
      var text = plain(a.body);
      sIndex.push({ kind: "a", e: e, title: a.title, tl: lowA(a.title + " " + e.meta.title), lead: a.lead, text: text, low: lowA(a.lead + " " + text) });
    });
    Object.keys(PSY.glossary).forEach(function (k) {
      var t = PSY.glossary[k];
      sIndex.push({ kind: "t", t: t, tl: lowA(t.term), low: lowA(t.def) });
    });
  }
  var sInput = $("#searchInput"), sBox = $("#searchResults");
  sInput.addEventListener("input", function () {
    if (!sIndex) buildSearch();
    var v = lowA(sInput.value.trim().replace(/\s+/g, " "));
    if (v.length < 2) { sBox.hidden = true; return; }
    var arts = [], terms = [], ppl = (PSY.vis ? PSY.vis.people : []).filter(function (p) { return lowA(p.name).indexOf(v) >= 0; });
    sIndex.forEach(function (x) {
      var inTitle = x.tl.indexOf(v) >= 0, at = x.low.indexOf(v);
      if (!inTitle && at < 0) return;
      if (x.kind === "a") {
        var snip = "";
        if (at >= 0) {
          var src = (x.lead + " " + x.text), a0 = Math.max(0, at - 40);
          snip = (a0 ? "…" : "") + esc(src.slice(a0, at)) + "<mark>" + esc(src.slice(at, at + v.length)) + "</mark>" + esc(src.slice(at + v.length, at + v.length + 70)) + "…";
        }
        arts.push({ x: x, score: inTitle ? 0 : 1, snip: snip || esc(x.lead) });
      } else terms.push({ x: x, score: inTitle ? 0 : 1 });
    });
    arts.sort(function (a, b) { return a.score - b.score; });
    terms.sort(function (a, b) { return a.score - b.score; });
    var html = "";
    if (arts.length) html += '<div class="sr-h">Статті</div>' + arts.slice(0, 6).map(function (r) {
      return '<a class="sr" href="#/a/' + r.x.e.section.id + '/' + r.x.e.meta.id + '">' + PSY.icon(r.x.e.meta.icon) + '<span><b>' + esc(r.x.title) + '</b><small>' + r.snip + '</small></span></a>';
    }).join("");
    if (terms.length) html += '<div class="sr-h">Терміни</div>' + terms.slice(0, 6).map(function (r) {
      return '<a class="sr" href="#/glossary?t=' + encodeURIComponent(r.x.t.key) + '">' + PSY.icon("glossary") + '<span><b>' + esc(r.x.t.term) + '</b><small>' + esc(r.x.t.def.slice(0, 110)) + (r.x.t.def.length > 110 ? "…" : "") + '</small></span></a>';
    }).join("");
    if (ppl.length) html += '<div class="sr-h">Учені</div>' + ppl.slice(0, 4).map(function (p) {
      return '<a class="sr" href="#/person/' + p.id + '">' + PSY.icon("user") + '<span><b>' + esc(p.name) + ' <span class="muted">' + esc(p.life) + '</span></b><small>' + esc(p.idea) + '</small></span></a>';
    }).join("");
    sBox.innerHTML = html || '<div class="sr-none">Нічого не знайдено</div>';
    sBox.hidden = false;
  });
  sInput.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { sBox.hidden = true; sInput.blur(); }
    if (e.key === "Enter") { var f = $(".sr", sBox); if (f) { var to = f.getAttribute("href"); sBox.hidden = true; sInput.value = ""; if (location.hash === to) route(); else location.hash = to; } }
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest(".search")) sBox.hidden = true;
    if (e.target.closest(".sr")) { sBox.hidden = true; sInput.value = ""; }
  });

  /* ================= sidebar (mobile) & settings ================= */
  function closeSidebar() { document.body.classList.remove("nav-open"); }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#/"]');
    if (!a || a.getAttribute("href") !== location.hash) return;
    closeSidebar();
    if (a.closest("#searchResults")) setTimeout(route, 0);
  });
  $("#menuBtn").addEventListener("click", function () { document.body.classList.toggle("nav-open"); });
  $("#scrim").addEventListener("click", closeSidebar);

  var pop = $("#settingsPop");
  $("#settingsBtn").addEventListener("click", function (e) {
    e.stopPropagation();
    pop.hidden = !pop.hidden;
    var r = this.getBoundingClientRect();
    pop.style.top = (r.bottom + 8) + "px";
    pop.style.right = Math.max(8, window.innerWidth - r.right) + "px";
    syncSettings();
  });
  document.addEventListener("click", function (e) { if (!pop.hidden && !e.target.closest("#settingsPop")) pop.hidden = true; });
  function syncSettings() {
    var f = PSY.settings.get("font", "serif");
    $$("[data-font]", pop).forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-font") === f); });
  }
  $$("[data-size]", pop).forEach(function (b) {
    b.addEventListener("click", function () {
      var s = PSY.settings.get("size", 18) + (b.getAttribute("data-size") === "+1" ? 1 : -1);
      s = Math.max(15, Math.min(23, s));
      keepPlace(function () { PSY.settings.set("size", s); document.documentElement.style.setProperty("--read-size", s + "px"); });
    });
  });
  $$("[data-font]", pop).forEach(function (b) {
    b.addEventListener("click", function () {
      var f = b.getAttribute("data-font");
      keepPlace(function () { PSY.settings.set("font", f); document.documentElement.dataset.font = f; }); syncSettings();
    });
  });

  /* text-only reading mode (article pages only; the choice is remembered) */
  function applyFocus() {
    var on = !!PSY.settings.get("focus") && currentRoute && currentRoute.name === "article";
    document.body.classList.toggle("focus", on);
    var b = $("#focusBtn");
    b.innerHTML = PSY.icon(on ? "close" : "focus");
    b.title = on ? "Вийти з режиму читання (Esc)" : "Режим читання: лише текст";
    b.setAttribute("aria-label", b.title);
    if (on) closeDrawer();
  }
  $("#focusBtn").addEventListener("click", function () { keepPlace(function () { PSY.settings.set("focus", PSY.settings.get("focus") ? 0 : 1); applyFocus(); }); PSY.HL.hideBar(); });
  /* change the layout without losing the line the reader is on */
  function keepPlace(change) {
    var aid = currentRoute && currentRoute.name === "article" && currentRoute.aid, pos = aid && window.scrollY > 0 ? PSY.progress.pos(aid) : null;
    change();
    if (pos) { scrollToPos(pos); setTimeout(function () { scrollToPos(pos); }, 0); }
  }

  /* day / night theme */
  function applyTheme() {
    var light = PSY.settings.get("theme") === "light";
    document.documentElement.dataset.theme = light ? "light" : "dark";
    var b = $("#themeBtn");
    b.innerHTML = PSY.icon(light ? "moon" : "sun");
    b.title = light ? "Нічна тема" : "Денна тема";
    b.setAttribute("aria-label", b.title);
    $$("[data-theme-set]").forEach(function (x) { x.classList.toggle("on", x.getAttribute("data-theme-set") === (light ? "light" : "dark")); });
  }
  $("#themeBtn").addEventListener("click", function () { PSY.settings.set("theme", PSY.settings.get("theme") === "light" ? "dark" : "light"); applyTheme(); });
  $$("[data-theme-set]").forEach(function (b) {
    b.addEventListener("click", function () { PSY.settings.set("theme", b.getAttribute("data-theme-set")); applyTheme(); });
  });
  applyTheme();

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (document.querySelector(".modal:not([hidden])")) return;          // the open window closes itself
    if (e.target.closest && e.target.closest("textarea, input")) return;  // a note or the search field handles its own Esc
    var bar = $("#markerBar");
    if (!lb.hidden) { lb.hidden = true; return; }
    if (!tip.hidden) { hideTip(); return; }
    if (bar && !bar.hidden) { PSY.HL.hideBar(); return; }
    if (!pop.hidden) { pop.hidden = true; return; }
    if (document.body.classList.contains("drawer-open")) { closeDrawer(); return; }
    if (document.body.classList.contains("nav-open")) { closeSidebar(); return; }
    if (document.body.classList.contains("focus")) { keepPlace(function () { PSY.settings.set("focus", 0); applyFocus(); }); }
  });

  /* ================= start ================= */
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  PSY.fillIcons();
  view.innerHTML = '<div class="loading">' + PSY.icon("logo") + '<p>Завантаження…</p></div>';
  loadContent(function () {
    buildGlossary();
    window.addEventListener("hashchange", route);
    route();
  });
})();
