/* PsyAtlas — demonstrations: classic effects of perception, attention and memory that the reader tries on themself.
   Each demo: what to do -> the effect -> «Що сталося» (explanation) -> the article to read. Nothing is saved. */
window.PSY = window.PSY || {};
(function () {
  function $(s, r) { return (r || document).querySelector(s); }
  function each(l, f) { Array.prototype.forEach.call(l, f); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function low(t) { return String(t).toLowerCase().replace(/[’ʼ`´]/g, "'").replace(/ё/g, "е").trim(); }
  var timers = [], live = 0;
  function later(f, ms) { var my = live; var t = setTimeout(function () { if (my === live) f(); }, ms); timers.push(t); return t; }
  function stop() { live++; timers.forEach(clearTimeout); timers = []; }

  var DEMOS = [
    { id: "size", title: "Ілюзії розміру", icon: "eye", tone: "blue", kind: "Сприйняття", articles: ["perception"],
      short: "Зробіть дві лінії чи два кола однаковими — і перевірте, наскільки помилилося око." },
    { id: "blindspot", title: "Сліпа пляма", icon: "target", tone: "violet", kind: "Сприйняття", articles: ["sensation", "perception"],
      short: "Знайдіть місце, де ви нічого не бачите, — і подивіться, як мозок його «зафарбовує»." },
    { id: "afterimage", title: "Прапор, якого немає", icon: "sun", tone: "peach", kind: "Відчуття", articles: ["sensation", "perception"],
      short: "Подивіться 20 секунд на прапор дивних кольорів — і побачите на білому справжній." },
    { id: "gestalt", title: "Мозок групує і добудовує", icon: "grid", tone: "mint", kind: "Сприйняття", articles: ["perception", "history"],
      short: "Рядки чи стовпці, трикутник, якого немає, куб, що перевертається." },
    { id: "change", title: "Сліпота до змін", icon: "refresh", tone: "rose", kind: "Увага", articles: ["attention", "perception"],
      short: "Дві картинки чергуються, і одна деталь на них різна. Чи швидко ви її знайдете?" },
    { id: "serial", title: "Початок і кінець списку", icon: "list", tone: "blue", kind: "Пам'ять", articles: ["memory"],
      short: "Запам'ятайте 15 слів і подивіться, які з них пам'ять утримує найкраще." },
    { id: "drm", title: "Хибні спогади", icon: "layers", tone: "violet", kind: "Пам'ять", articles: ["memory"],
      short: "Прочитайте кілька списків слів — і перевірте, чи не «згадаєте» те, чого не було." }
  ];
  function find(id) { return DEMOS.find(function (d) { return d.id === id; }); }
  function artLink(aid) {
    var out = ""; PSY.sections.forEach(function (s) { (s.groups || []).forEach(function (g) { (g.articles || []).forEach(function (a) { if (a.id === aid) out = '<a class="vis-art" href="#/a/' + s.id + '/' + a.id + '">' + PSY.icon(a.icon) + '<span>' + esc(a.title) + '</span></a>'; }); }); });
    return out;
  }
  function explain(d, html) {
    return '<section class="dm-explain"><h2>' + PSY.icon("bulb") + 'Що сталося</h2>' + html +
      '<div class="dm-read"><span class="muted">Докладніше:</span>' + d.articles.map(artLink).join("") + '</div></section>';
  }

  function renderList(el) {
    el.innerHTML = '<div class="page-head"><span class="tile tone-peach tile-lg">' + PSY.icon("eye") + '</span><div><h1>Демонстрації</h1>' +
      '<p>Класичні явища сприйняття, уваги й пам\'яті, які можна побачити на собі. Кожна займає одну-дві хвилини і закінчується поясненням, що сталося.</p></div></div>' +
      '<div class="g-grid">' + DEMOS.map(function (d) {
        return '<a class="g-card" href="#/demo/' + d.id + '"><div class="g-card-top"><span class="tile tone-' + d.tone + '">' + PSY.icon(d.icon) + '</span><span class="g-new">' + esc(d.kind) + '</span></div>' +
          '<h3>' + esc(d.title) + '</h3><p>' + esc(d.short) + '</p></a>';
      }).join("") + '</div>';
  }

  function renderDemo(el, id) {
    var d = find(id); if (!d) return false;
    stop();
    el.innerHTML = '<div class="g-page dm-page"><a class="ghost-btn sm g-back" href="#/demos">' + PSY.icon("arrowLeft") + 'Усі демонстрації</a>' +
      '<header class="g-head"><span class="tile tone-' + d.tone + ' tile-lg">' + PSY.icon(d.icon) + '</span><div><small class="muted">' + esc(d.kind) + '</small><h1>' + esc(d.title) + '</h1></div></header>' +
      '<div id="dmBody"></div></div>';
    RUN[id]($("#dmBody", el), d);
    return d;
  }

  var RUN = {};

  /* ---------- size illusions: the reader matches two figures, the error is measured ---------- */
  RUN.size = function (box, d) {
    var KINDS = [
      { id: "ml", t: "Мюллер-Лаєр", ask: "Посуньте повзунок, щоб нижня лінія (зі стрілками) стала такої самої довжини, як верхня." },
      { id: "eb", t: "Еббінгауз", ask: "Посуньте повзунок, щоб помаранчеве коло ліворуч стало такого самого розміру, як праворуч." },
      { id: "po", t: "Понцо", ask: "Посуньте повзунок, щоб нижня смужка стала такої самої довжини, як верхня." }
    ];
    var cur = 0, val = 1, bare = false, done = {};
    function svg(k, v, plain) {
      var s = "";
      if (k === "ml") {
        var L = 260, y1 = 70, y2 = 170, x0 = 220 - L / 2, x1 = 220 + L / 2, L2 = L * v, a0 = 220 - L2 / 2, a1 = 220 + L2 / 2, f = 26;
        s += '<line x1="' + x0 + '" y1="' + y1 + '" x2="' + x1 + '" y2="' + y1 + '"/>';
        if (!plain) s += '<path d="M' + (x0 - f) + ' ' + (y1 - f) + 'L' + x0 + ' ' + y1 + 'L' + (x0 - f) + ' ' + (y1 + f) + 'M' + (x1 + f) + ' ' + (y1 - f) + 'L' + x1 + ' ' + y1 + 'L' + (x1 + f) + ' ' + (y1 + f) + '"/>';
        s += '<line class="adj" x1="' + a0 + '" y1="' + y2 + '" x2="' + a1 + '" y2="' + y2 + '"/>';
        if (!plain) s += '<path class="adj" d="M' + (a0 + f) + ' ' + (y2 - f) + 'L' + a0 + ' ' + y2 + 'L' + (a0 + f) + ' ' + (y2 + f) + 'M' + (a1 - f) + ' ' + (y2 - f) + 'L' + a1 + ' ' + y2 + 'L' + (a1 - f) + ' ' + (y2 + f) + '"/>';
        return '<svg class="dm-fig" viewBox="0 0 440 240">' + s + '</svg>';
      }
      if (k === "eb") {
        var r = 26, rl = r * v, cxL = 120, cxR = 330, cy = 120;
        if (!plain) for (var i = 0; i < 6; i++) { var t = i / 6 * Math.PI * 2; s += '<circle class="ring" cx="' + (cxL + Math.cos(t) * 88).toFixed(1) + '" cy="' + (cy + Math.sin(t) * 88).toFixed(1) + '" r="32"/>'; }
        if (!plain) for (var j = 0; j < 8; j++) { var u = j / 8 * Math.PI * 2; s += '<circle class="ring" cx="' + (cxR + Math.cos(u) * 46).toFixed(1) + '" cy="' + (cy + Math.sin(u) * 46).toFixed(1) + '" r="10"/>'; }
        s += '<circle class="core adj" cx="' + cxL + '" cy="' + cy + '" r="' + rl.toFixed(1) + '"/><circle class="core" cx="' + cxR + '" cy="' + cy + '" r="' + r + '"/>';
        return '<svg class="dm-fig" viewBox="0 0 450 240">' + s + '</svg>';
      }
      var B = 110, top = 70, bot = 190, w2 = B * v;
      if (!plain) s += '<line x1="60" y1="235" x2="180" y2="5"/><line x1="380" y1="235" x2="260" y2="5"/>';
      s += '<line class="bar" x1="' + (220 - B / 2) + '" y1="' + top + '" x2="' + (220 + B / 2) + '" y2="' + top + '"/>';
      s += '<line class="bar adj" x1="' + (220 - w2 / 2) + '" y1="' + bot + '" x2="' + (220 + w2 / 2) + '" y2="' + bot + '"/>';
      return '<svg class="dm-fig" viewBox="0 0 440 240">' + s + '</svg>';
    }
    function start() {
      var k = KINDS[cur];
      val = 0.8 + Math.random() * 0.4; if (Math.abs(val - 1) < 0.07) val += 0.12;
      bare = false;
      box.innerHTML = '<div class="g-filter dm-tabs">' + KINDS.map(function (x, i) { return '<button class="cf' + (i === cur ? " on" : "") + '" data-i="' + i + '">' + esc(x.t) + (done[x.id] != null ? ' ✓' : '') + '</button>'; }).join("") + '</div>' +
        '<p class="dm-ask">' + esc(k.ask) + '</p><div class="dm-stage" id="szFig">' + svg(k.id, val, false) + '</div>' +
        '<input class="dm-range" type="range" id="szR" min="600" max="1400" step="1" value="' + Math.round(val * 1000) + '" aria-label="Розмір">' +
        '<div class="dm-btns"><button class="primary-btn" id="szCheck">' + PSY.icon("check") + 'Готово, перевірити</button></div><div id="szOut"></div>';
      each(box.querySelectorAll(".dm-tabs .cf"), function (b) { b.addEventListener("click", function () { cur = +b.getAttribute("data-i"); start(); }); });
      $("#szR", box).addEventListener("input", function (e) { val = e.target.value / 1000; $("#szFig", box).innerHTML = svg(k.id, val, bare); });
      $("#szCheck", box).addEventListener("click", function () {
        var err = Math.round((val - 1) * 100); done[k.id] = err;
        $("#szR", box).disabled = true; this.remove();
        var what = k.id === "eb" ? "коло" : (k.id === "ml" ? "лінію" : "смужку");
        var verdict = Math.abs(err) <= 2 ? 'Майже точно: різниця лише ' + Math.abs(err) + '%. Можливо, ви вже знали цю ілюзію і зважали на неї.' :
          'Ви зробили ' + what + ' на <b>' + Math.abs(err) + '% ' + (err > 0 ? 'більшою' : 'меншою') + '</b>, ніж треба. ' +
          (err > 0 ? 'Саме в цей бік ілюзія і «тягне» більшість людей.' : 'Цікаво: ілюзія зазвичай тягне в інший бік — у різних людей вона різна за силою.');
        $("#szOut", box).innerHTML = '<div class="dm-result">' + verdict + '</div>' +
          '<div class="dm-btns"><button class="ghost-btn" id="szBare">' + PSY.icon("eye") + 'Прибрати оточення</button>' +
          (cur < KINDS.length - 1 ? '<button class="primary-btn" id="szNext">Наступна ілюзія' + PSY.icon("arrowRight") + '</button>' : '<button class="ghost-btn" id="szAgain">' + PSY.icon("refresh") + 'Ще раз</button>') + '</div>' +
          explain(d, '<p>Обидві фігури ви бачите однаково чітко, але мозок оцінює розмір не «лінійкою», а з урахуванням оточення. ' +
            (k.id === "ml" ? 'Стрілки на кінцях нагадують кути будівель: «хвости» — як внутрішній кут кімнати, що віддаляється від нас, а «стрілки» — як зовнішній кут, що наближається. Тому лінія з «хвостами» здається довшою.' :
              k.id === "eb" ? 'Коло серед великих кіл здається меншим, а серед маленьких — більшим: мозок порівнює предмет із сусідами.' :
                'Лінії, що сходяться, мозок сприймає як рейки, що йдуть удалечінь. Верхня смужка ніби далі, а однаковий на сітківці предмет, який далі, має бути більшим — тож вона здається довшою.') +
            '</p><p>Натисніть «Прибрати оточення»: без нього видно, якого розміру насправді вийшла ваша фігура.</p>');
        $("#szBare", box).addEventListener("click", function () { bare = !bare; this.innerHTML = PSY.icon("eye") + (bare ? "Повернути оточення" : "Прибрати оточення"); $("#szFig", box).innerHTML = svg(k.id, val, bare); });
        var nx = $("#szNext", box); if (nx) nx.addEventListener("click", function () { cur++; start(); });
        var ag = $("#szAgain", box); if (ag) ag.addEventListener("click", function () { cur = 0; done = {}; start(); });
      });
    }
    start();
  };

  /* ---------- blind spot ---------- */
  RUN.blindspot = function (box, d) {
    var step = 0;
    function draw() {
      var fill = step === 1;
      box.innerHTML = '<div class="g-filter dm-tabs"><button class="cf' + (step === 0 ? " on" : "") + '" data-s="0">1. Зникаюча крапка</button><button class="cf' + (step === 1 ? " on" : "") + '" data-s="1">2. Мозок дофарбовує</button></div>' +
        '<ol class="dm-steps"><li>Закрийте <b>ліве</b> око (можна прикрити долонею).</li><li>Правим оком дивіться <b>лише на хрестик</b>, не відводячи погляду.</li>' +
        '<li>Повільно наближайте обличчя до екрана або віддаляйте його (на телефоні — приблизно від 15 до 30 см, на комп\'ютері — від 25 до 50 см).</li><li>На певній відстані ' + (fill ? 'розрив у лінії зникне — лінія здасться суцільною.' : 'червона крапка праворуч зникне.') + '</li></ol>' +
        '<div class="dm-stage dm-bs"><svg class="dm-fig" viewBox="0 0 600 160">' +
        '<path class="bs-cross" d="M80 66v28M66 80h28"/>' +
        (fill ? '<line class="bs-line" x1="20" y1="80" x2="398" y2="80"/><line class="bs-line" x1="442" y1="80" x2="590" y2="80"/>' : '<circle class="bs-dot" cx="420" cy="80" r="14"/>') +
        '</svg></div>' +
        '<div class="dm-btns"><button class="primary-btn" id="bsSeen">' + PSY.icon("check") + (fill ? 'Розрив зник' : 'Крапка зникла') + '</button>' +
        (fill ? '' : '<button class="ghost-btn" id="bsNext">Далі: друга частина' + PSY.icon("arrowRight") + '</button>') + '</div><div id="bsOut"></div>';
      each(box.querySelectorAll(".dm-tabs .cf"), function (b) { b.addEventListener("click", function () { step = +b.getAttribute("data-s"); draw(); }); });
      var nx = $("#bsNext", box); if (nx) nx.addEventListener("click", function () { step = 1; draw(); });
      $("#bsSeen", box).addEventListener("click", function () {
        this.remove(); if (nx) nx.remove();
        $("#bsOut", box).innerHTML = (fill ? '' : '<div class="dm-btns"><button class="primary-btn" id="bsNext2">Друга частина' + PSY.icon("arrowRight") + '</button></div>') +
          explain(d, '<p>У кожному оці є місце, де зоровий нерв виходить з ока. Там немає ні паличок, ні колбочок, тож світло, яке туди потрапляє, нічого не «повідомляє» мозку. Це і є сліпа пляма. Вона розташована збоку від центру погляду, тому крапка зникає, лише коли опиняється точно на ній.</p>' +
            '<p>У житті ми плями не помічаємо: два ока закривають сліпі місця одне одного, очі постійно рухаються, а мозок <b>заповнює</b> прогалину тим, що навколо. Тому лінія з розривом і здається суцільною — мозок «домальовує» те, чого око не бачило.</p>');
        var n2 = $("#bsNext2", box); if (n2) n2.addEventListener("click", function () { step = 1; draw(); });
      });
    }
    draw();
  };

  /* ---------- negative afterimage: a flag in opposite colours, then a white field ---------- */
  RUN.afterimage = function (box, d) {
    var SEC = 20;
    function intro() {
      box.innerHTML = '<ol class="dm-steps"><li>Натисніть «Почати». З\'явиться прапор у незвичних кольорах з чорною крапкою посередині.</li>' +
        '<li>' + SEC + ' секунд дивіться <b>лише на крапку</b>, намагаючись не кліпати й не відводити погляду.</li><li>Прапор зникне, лишиться біле поле. Дивіться на крапку далі.</li></ol>' +
        '<div class="dm-btns"><button class="primary-btn" id="aiGo">' + PSY.icon("eye") + 'Почати</button></div>';
      $("#aiGo", box).addEventListener("click", run);
    }
    function run() {
      var left = SEC;
      box.innerHTML = '<div class="dm-stage ai-stage"><div class="ai-flag"><i></i><i></i></div><span class="ai-dot"></span></div>' +
        '<div class="dm-count"><span id="aiLeft">' + left + '</span> с — дивіться на крапку</div>';
      (function tick() {
        later(function () {
          left--;
          var l = $("#aiLeft", box); if (l) l.textContent = left;
          if (left > 0) return tick();
          var st = $(".ai-stage", box); st.classList.add("white"); $(".dm-count", box).textContent = "Дивіться на крапку далі… Що ви бачите?";
          later(function () {
            box.insertAdjacentHTML("beforeend", '<div class="dm-btns"><button class="ghost-btn" id="aiAgain">' + PSY.icon("refresh") + 'Ще раз</button></div>' +
              explain(d, '<p>Більшість людей на білому полі на кілька секунд бачать <b>синьо-жовтий прапор</b>, хоча на екрані нічого немає. Це послідовний образ.</p>' +
                '<p>Поки ви дивилися на помаранчевий і насичено-синій, клітини, що реагують на ці кольори, «втомилися» — їхня відповідь ослабла. Коли з\'явилося біле, протилежні їм сигнали тимчасово переважили, і з\'явилися протилежні кольори: замість синього — жовтий, замість помаранчевого — блакитно-синій.</p>' +
                '<p>Це добре узгоджується з <b>теорією опонентних процесів</b>: колір кодується протилежними парами — жовтий і синій, червоний і зелений, чорний і білий.</p>'));
            $("#aiAgain", box).addEventListener("click", intro);
          }, 2500);
        }, 1000);
      })();
    }
    intro();
  };

  /* ---------- Gestalt: proximity, similarity, illusory contour, reversible cube ---------- */
  RUN.gestalt = function (box, d) {
    var tab = 0, gap = 0.5, colour = false;
    var TABS = ["Близькість", "Схожість", "Трикутник, якого немає", "Куб, що перевертається"];
    function dots() {
      var s = "", n = 6, dx = 24 + gap * 44, dy = 68 - gap * 44, w = dx * (n - 1), h = dy * (n - 1), ox = 200 - w / 2, oy = 130 - h / 2;
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
        var cls = tab === 1 && colour && r % 2 ? "dot alt" : "dot";
        if (tab === 1) s += '<circle class="' + (colour && r % 2 ? "dot alt" : "dot") + '" cx="' + (130 + c * 28) + '" cy="' + (60 + r * 28) + '" r="9"/>';
        else s += '<circle class="' + cls + '" cx="' + (ox + c * dx).toFixed(1) + '" cy="' + (oy + r * dy).toFixed(1) + '" r="9"/>';
      }
      return '<svg class="dm-fig" viewBox="0 0 400 260">' + s + '</svg>';
    }
    function kanizsa(real) {
      /* three full circles; a triangle in the background colour covers a wedge of each — the triangle itself is not drawn */
      var P = [[200, 52], [92, 238], [308, 238]];
      return '<svg class="dm-fig" viewBox="0 0 400 270">' + P.map(function (p) { return '<circle class="pac" cx="' + p[0] + '" cy="' + p[1] + '" r="48"/>'; }).join("") +
        (real ? '' : '<polygon class="kz-cover" points="' + P.map(function (p) { return p.join(","); }).join(" ") + '"/>') + '</svg>';
    }
    function cube() {
      return '<svg class="dm-fig dm-cube" viewBox="0 0 400 260"><g transform="translate(120 50)">' +
        '<rect x="0" y="50" width="120" height="120"/><rect x="50" y="0" width="120" height="120"/>' +
        '<line x1="0" y1="50" x2="50" y2="0"/><line x1="120" y1="50" x2="170" y2="0"/><line x1="0" y1="170" x2="50" y2="120"/><line x1="120" y1="170" x2="170" y2="120"/></g></svg>';
    }
    function draw() {
      var body = "", text = "";
      if (tab === 0) {
        body = '<div class="dm-stage">' + dots() + '</div><input class="dm-range" type="range" min="0" max="1000" value="' + Math.round(gap * 1000) + '" id="gsR" aria-label="Відстані між крапками"><div class="dm-range-l"><span>Рядки</span><span>Стовпці</span></div>';
        text = '<p>Крапки однакові, змінюються лише відстані. Коли вони ближчі по горизонталі, ви бачите <b>рядки</b>, коли ближчі по вертикалі — <b>стовпці</b>. Посередині картина «вагається». Це принцип <b>близькості</b>: те, що поруч, мозок об\'єднує в групу.</p>';
      } else if (tab === 1) {
        body = '<div class="dm-stage">' + dots() + '</div><div class="dm-btns"><button class="ghost-btn" id="gsC">' + PSY.icon("palette") + (colour ? 'Зробити однаковими' : 'Пофарбувати через рядок') + '</button></div>';
        text = '<p>Відстані між крапками всюди однакові. Але щойно кожен другий рядок має інший колір, сітка розпадається на <b>рядки</b>. Це принцип <b>схожості</b>: подібне за кольором, формою чи розміром ми сприймаємо разом.</p>';
      } else if (tab === 2) {
        body = '<div class="dm-stage kz" id="gsK">' + kanizsa(false) + '</div><div class="dm-btns"><button class="ghost-btn" id="gsK2">' + PSY.icon("eye") + 'Показати, що там насправді</button></div>';
        text = '<p>Більшість людей бачить білий трикутник, який лежить поверх трьох кіл і навіть здається яскравішим за фон. Але трикутника немає — є лише три кола з вирізаними кутами (фігура Каніци). Мозок шукає найпростіше пояснення побаченому і <b>домальовує</b> контури, яких немає. Це принцип <b>замкненості</b>.</p>';
      } else {
        body = '<div class="dm-stage">' + cube() + '</div>';
        text = '<p>Подивіться на куб кілька секунд. Спершу ближчою здається одна грань, потім — раптом інша: куб ніби перевертається сам. Малюнок не змінюється, змінюється <b>тлумачення</b>. Плаский малюнок можна однаково добре пояснити двома способами, і мозок перемикається між ними (куб Неккера). Так видно, що сприйняття — це не фотографія, а активна побудова.</p>';
      }
      box.innerHTML = '<div class="g-filter dm-tabs">' + TABS.map(function (t, i) { return '<button class="cf' + (i === tab ? " on" : "") + '" data-t="' + i + '">' + esc(t) + '</button>'; }).join("") + '</div>' +
        body + explain(d, text + '<p>Ці закономірності описали гештальтпсихологи на початку XX століття. Їхня головна думка: ціле ми сприймаємо інакше, ніж суму окремих частин.</p>');
      each(box.querySelectorAll(".dm-tabs .cf"), function (b) { b.addEventListener("click", function () { tab = +b.getAttribute("data-t"); draw(); }); });
      var r = $("#gsR", box); if (r) r.addEventListener("input", function (e) { gap = e.target.value / 1000; $(".dm-stage", box).innerHTML = dots(); });
      var c = $("#gsC", box); if (c) c.addEventListener("click", function () { colour = !colour; draw(); });
      var k = $("#gsK2", box), real = false;
      if (k) k.addEventListener("click", function () { real = !real; $("#gsK", box).innerHTML = kanizsa(real); k.innerHTML = PSY.icon("eye") + (real ? "Повернути вирізи" : "Показати, що там насправді"); });
    }
    draw();
  };

  /* ---------- change blindness: flicker between two scenes that differ in one object ---------- */
  RUN.change = function (box, d) {
    var ICONS = ["sun", "moon", "star", "heart", "leaf", "bell", "bulb", "book", "kite", "tree", "rocket", "trophy", "seed", "drop", "puzzle", "palette", "clock", "hourglass", "chat", "lock"];
    var COLS = ["#ffd666", "#7ed696", "#6eaaff", "#f587af", "#b291ff", "#ffb36b", "#7fd1c7"];
    var ROUNDS = 5, round = 0, times = [];
    function scene() {
      var n = 18, cells = shuffle(Array.apply(null, Array(30)).map(function (_, i) { return i; })).slice(0, n), items = [];
      var icons = shuffle(ICONS);
      cells.forEach(function (c, i) {
        items.push({ x: 8 + (c % 6) * 16.2 + Math.random() * 4, y: 10 + Math.floor(c / 6) * 18 + Math.random() * 4, ic: icons[i % icons.length], col: COLS[Math.floor(Math.random() * COLS.length)], s: 0.9 + Math.random() * 0.5 });
      });
      var k = Math.floor(Math.random() * n), kind = Math.floor(Math.random() * 3), b = items.map(function (x) { return Object.assign({}, x); });
      if (kind === 0) { var others = COLS.filter(function (c) { return c !== items[k].col; }); b[k].col = others[Math.floor(Math.random() * others.length)]; }
      else if (kind === 1) b[k].gone = true;
      else { var spare = icons.filter(function (ic) { return !items.some(function (x) { return x.ic === ic; }); }); b[k].ic = spare[0] || "star"; }
      return { a: items, b: b, k: k, kind: kind };
    }
    function paint(list, k) {
      return list.map(function (x, i) {
        return '<button class="cb-item' + (x.gone ? " gone" : "") + '" data-i="' + i + '" style="left:' + x.x.toFixed(1) + '%;top:' + x.y.toFixed(1) + '%;color:' + x.col + ';--s:' + x.s.toFixed(2) + '" aria-label="Предмет ' + (i + 1) + '">' + PSY.icon(x.ic) + '</button>';
      }).join("");
    }
    function intro() {
      box.innerHTML = '<p class="dm-ask">Дві майже однакові картинки швидко чергуються, між ними на мить з\'являється сірий екран. Одна деталь змінюється: колір, предмет або вона зникає. Натисніть на неї, щойно знайдете.</p>' +
        '<p class="muted">' + ROUNDS + ' спроб. В останній сірого екрана не буде — порівняйте, наскільки легше.</p>' +
        '<div class="dm-btns"><button class="primary-btn" id="cbGo">' + PSY.icon("eye") + 'Почати</button></div>';
      $("#cbGo", box).addEventListener("click", function () { round = 0; times = []; play(); });
    }
    function play() {
      var sc = scene(), noBlank = round === ROUNDS - 1, t0 = 0, showB = false, found = false;
      box.innerHTML = '<div class="dm-count">Спроба ' + (round + 1) + ' з ' + ROUNDS + (noBlank ? ' · без сірого екрана' : '') + ' · <span id="cbT">0</span> с</div>' +
        '<div class="cb-stage" id="cbStage"><div class="cb-layer" id="cbL">' + paint(sc.a) + '</div><div class="cb-blank" id="cbBlank" hidden></div></div>' +
        '<div class="dm-btns"><button class="ghost-btn sm" id="cbGive">Здаюся, покажіть</button></div><div id="cbMsg" class="dm-result" hidden></div>';
      var layer = $("#cbL", box), blank = $("#cbBlank", box), tEl = $("#cbT", box);
      function frame() {
        if (found) return;
        showB = !showB;
        layer.innerHTML = paint(showB ? sc.b : sc.a);
        bindItems();
        later(function () {
          if (found) return;
          if (!noBlank) { blank.hidden = false; later(function () { blank.hidden = true; frame(); }, 80); }
          else frame();
        }, noBlank ? 320 : 240);
      }
      function finish(ok) {
        found = true; stop();
        var sec = (performance.now() - t0) / 1000;
        layer.innerHTML = paint(sc.a); bindItems(true);
        var el = layer.querySelector('[data-i="' + sc.k + '"]'); if (el) el.classList.add("hit");
        var what = ["змінювався колір", "предмет зникав", "предмет змінювався на інший"][sc.kind];
        if (ok) times.push({ s: sec, noBlank: noBlank });
        var m = $("#cbMsg", box); m.hidden = false;
        m.innerHTML = (ok ? 'Знайдено за <b>' + sec.toFixed(1) + ' с</b>.' : 'Виділений предмет: тут ' + what + '.') + (ok ? ' Тут ' + what + '.' : '');
        $("#cbGive", box).outerHTML = round < ROUNDS - 1 ? '<button class="primary-btn" id="cbNext">Наступна спроба' + PSY.icon("arrowRight") + '</button>' : '<button class="primary-btn" id="cbNext">Результат' + PSY.icon("arrowRight") + '</button>';
        $("#cbNext", box).addEventListener("click", function () { round++; if (round < ROUNDS) play(); else result(); });
      }
      function bindItems(off) {
        each(layer.querySelectorAll(".cb-item"), function (b) {
          if (off) { b.disabled = true; return; }
          b.addEventListener("click", function () {
            if (+b.getAttribute("data-i") === sc.k) finish(true);
            else { b.classList.add("miss"); setTimeout(function () { b.classList.remove("miss"); }, 350); }
          });
        });
      }
      bindItems();
      $("#cbGive", box).addEventListener("click", function () { finish(false); });
      t0 = performance.now();
      (function clock() { later(function () { if (found) return; tEl.textContent = Math.floor((performance.now() - t0) / 1000); clock(); }, 250); })();
      later(frame, 600);
    }
    function result() {
      var fl = times.filter(function (t) { return !t.noBlank; }), nb = times.filter(function (t) { return t.noBlank; });
      var avg = fl.length ? fl.reduce(function (s, t) { return s + t.s; }, 0) / fl.length : null;
      box.innerHTML = '<div class="dm-result">' +
        (avg != null ? 'З сірим екраном ви знаходили зміну в середньому за <b>' + avg.toFixed(1) + ' с</b>. ' : 'Цього разу з сірим екраном ви не знайшли зміну жодного разу — для цього завдання це звична річ. ') +
        (nb.length ? 'Без нього — за <b>' + nb[0].s.toFixed(1) + ' с</b>.' : '') + '</div>' +
        '<div class="dm-btns"><button class="ghost-btn" id="cbAgain">' + PSY.icon("refresh") + 'Ще раз</button></div>' +
        explain(d, '<p>Зміна весь час відбувається у вас перед очима, але помітити її важко. Зазвичай мозок помічає зміну завдяки руху або спалаху на тому місці. Сірий екран між картинками дає такий спалах усій картинці одразу, і «сигнал зміни» губиться. Залишається перевіряти предмети по черзі, а поза увагою ми тримаємо в пам\'яті дуже мало деталей.</p>' +
          '<p>Це явище називають <b>сліпотою до змін</b>. Воно показує, що ми бачимо не всю картину в деталях, як на фото: детально бачимо лише те, на що зараз спрямована увага. У житті це пояснює, наприклад, чому водій може не помітити, як змінилася ситуація на дорозі, коли кліпнув чи глянув у дзеркало.</p>');
      $("#cbAgain", box).addEventListener("click", intro);
    }
    intro();
  };

  /* ---------- serial position: recall of a 15-word list by position ---------- */
  var SERIAL_WORDS = ["яблуко", "човен", "лампа", "сокира", "дзеркало", "кішка", "парасолька", "хмара", "ключ", "гітара", "молоток", "лимон", "вікно", "черепаха", "свічка", "шарф", "годинник", "міст", "ведмідь", "скрипка",
    "олівець", "капуста", "корабель", "подушка", "ялинка", "компас", "трамвай", "чашка", "метелик", "барабан", "цибуля", "рукавиця", "сова", "вулкан", "ножиці", "кошик", "фонтан", "корова", "глечик", "ракета",
    "морква", "драбина", "пензель", "орел", "мішок", "лелека", "троянда", "відро", "картина", "сани"];
  var serialHist = null;           // recall by position over this visit
  RUN.serial = function (box, d) {
    if (!serialHist) serialHist = { tries: 0, hit: Array(15).fill(0) };
    var N = 15, list = [];
    function intro() {
      box.innerHTML = '<ol class="dm-steps"><li>На екрані по одному з\'являться 15 слів, кожне на 1,5 секунди.</li><li>Намагайтеся запам\'ятати якомога більше.</li><li>Потім напишіть усі слова, які згадаєте, у будь-якому порядку.</li></ol>' +
        (serialHist.tries ? '<p class="muted">Ви вже пройшли ' + serialHist.tries + ' ' + (serialHist.tries === 1 ? 'спробу' : serialHist.tries < 5 ? 'спроби' : 'спроб') + '. Що більше спроб, то чіткіше видно закономірність на графіку.</p>' : '') +
        '<div class="dm-btns"><button class="primary-btn" id="spGo">' + PSY.icon("eye") + 'Почати</button></div>';
      $("#spGo", box).addEventListener("click", show);
    }
    function show() {
      list = shuffle(SERIAL_WORDS).slice(0, N);
      var i = 0;
      box.innerHTML = '<div class="dm-stage sp-stage"><div class="sp-word" id="spW"></div></div><div class="dm-count" id="spN"></div>';
      (function next() {
        if (i >= N) { $("#spW", box).textContent = ""; later(recall, 400); return; }
        $("#spW", box).textContent = list[i]; $("#spN", box).textContent = (i + 1) + " з " + N;
        i++;
        later(function () { $("#spW", box).textContent = ""; later(next, 250); }, 1250);
      })();
    }
    function recall() {
      var got = [];
      box.innerHTML = '<p class="dm-ask">Напишіть слова, які пам\'ятаєте. Після кожного натискайте Enter (або кому).</p>' +
        '<div class="sp-input"><input type="text" id="spIn" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="слово…"><button class="ghost-btn" id="spAdd">Додати</button></div>' +
        '<div class="sp-chips" id="spChips"></div><div class="dm-btns"><button class="primary-btn" id="spDone">' + PSY.icon("check") + 'Більше не пам\'ятаю</button></div>';
      var inp = $("#spIn", box); inp.focus();
      function add() {
        inp.value.split(/[,\s]+/).map(low).filter(Boolean).forEach(function (w) { if (got.indexOf(w) < 0) got.push(w); });
        inp.value = ""; inp.focus();
        $("#spChips", box).innerHTML = got.map(function (w) { return '<span>' + esc(w) + '</span>'; }).join("");
      }
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(); } });
      $("#spAdd", box).addEventListener("click", add);
      $("#spDone", box).addEventListener("click", function () { add(); score(got); });
    }
    function near(a, b) {                           // a small typo still counts: one letter different, missing or extra
      if (a === b) return true;
      if (Math.abs(a.length - b.length) > 1 || b.length < 4) return false;
      var i = 0, j = 0, diff = 0;
      while (i < a.length && j < b.length) {
        if (a[i] === b[j]) { i++; j++; continue; }
        if (++diff > 1) return false;
        if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
      }
      return diff + (a.length - i) + (b.length - j) <= 1;
    }
    function score(got) {
      var hit = list.map(function (w) { return got.some(function (g) { return near(g, w); }); });
      serialHist.tries++; hit.forEach(function (h, i) { if (h) serialHist.hit[i]++; });
      var n = hit.filter(Boolean).length, extra = got.filter(function (g) { return !list.some(function (w) { return near(g, w); }); });
      var first = hit.slice(0, 5).filter(Boolean).length, mid = hit.slice(5, 10).filter(Boolean).length, last = hit.slice(10).filter(Boolean).length;
      var mx = Math.max(1, serialHist.tries);
      box.innerHTML = '<div class="dm-result">Ви згадали <b>' + n + ' з ' + N + '</b>: з перших п\'яти — ' + first + ', із середніх — ' + mid + ', з останніх — ' + last + '.' +
        (extra.length ? ' Слів, яких не було: ' + extra.map(esc).join(", ") + '.' : '') + '</div>' +
        '<ol class="sp-list">' + list.map(function (w, i) { return '<li class="' + (hit[i] ? "ok" : "") + '"><small>' + (i + 1) + '</small>' + esc(w) + '</li>'; }).join("") + '</ol>' +
        '<h3 class="dm-h">Як часто ви згадували слово на кожному місці' + (serialHist.tries > 1 ? ' (усі ' + serialHist.tries + ' спроби)' : '') + '</h3>' +
        '<div class="sp-chart">' + serialHist.hit.map(function (h, i) {
          return '<div class="sp-bar"><span style="height:' + Math.round(h / mx * 100) + '%"></span><small>' + (i + 1) + '</small></div>';
        }).join("") + '</div><div class="dm-range-l"><span>початок списку</span><span>кінець списку</span></div>' +
        '<div class="dm-btns"><button class="primary-btn" id="spAgain">' + PSY.icon("refresh") + 'Ще спроба</button></div>' +
        explain(d, '<p>У великих дослідах, де люди згадують списки слів у будь-якому порядку, найкраще пам\'ятаються <b>перші</b> і <b>останні</b> слова, а середні — найгірше. Графік має форму літери U. Це називають <b>ефектом позиції в списку</b>. За одну-дві спроби картина може бути нечіткою — повторіть кілька разів.</p>' +
          '<ul><li><b>Ефект первинності.</b> Перші слова ви встигаєте подумки повторити кілька разів, поки список ще короткий, тож вони краще переходять у довготривалу пам\'ять.</li>' +
          '<li><b>Ефект недавності.</b> Останні слова ще «лежать» у короткочасній пам\'яті, коли ви починаєте згадувати, тому їх легко назвати першими.</li></ul>' +
          '<p>Якщо після списку пів хвилини відволіктися (наприклад, рахувати назад), ефект недавності зникає, а первинності — лишається. Саме такі досліди підтримали ідею, що короткочасна і довготривала пам\'ять — різні сховища.</p>');
      $("#spAgain", box).addEventListener("click", show);
    }
    intro();
  };

  /* ---------- false memories (Deese–Roediger–McDermott): related words without the key word ---------- */
  var DRM = [
    { lure: "сон", words: ["ліжко", "відпочинок", "втома", "ніч", "подушка", "ковдра", "дрімота", "хропіння", "позіхати", "будильник", "піжама", "тиша"] },
    { lure: "солодкий", words: ["цукерка", "цукор", "гіркий", "кислий", "мед", "торт", "шоколад", "смак", "зуб", "варення", "пиріг", "десерт"] },
    { lure: "голка", words: ["нитка", "шпилька", "вушко", "гострий", "шити", "наперсток", "укол", "шприц", "тканина", "дірка", "біль", "кравець"] },
    { lure: "лікар", words: ["медсестра", "хворий", "хірург", "пацієнт", "поліклініка", "рецепт", "халат", "стетоскоп", "температура", "пігулка", "діагноз", "огляд"] }
  ];
  var DRM_NEW = ["трактор", "олень", "парасолька", "вітрило", "конверт", "каструля"];
  RUN.drm = function (box, d) {
    var sets = [];
    function intro() {
      box.innerHTML = '<ol class="dm-steps"><li>Ви побачите три короткі списки слів, кожне слово — на секунду.</li><li>Просто уважно читайте і намагайтеся запам\'ятати.</li><li>Потім будуть слова для перевірки: треба відповісти, чи було слово у списках.</li></ol>' +
        '<div class="dm-btns"><button class="primary-btn" id="drGo">' + PSY.icon("eye") + 'Почати</button></div>';
      $("#drGo", box).addEventListener("click", show);
    }
    function show() {
      sets = shuffle(DRM).slice(0, 3);
      var seq = []; sets.forEach(function (s, si) { seq.push({ head: "Список " + (si + 1) }); s.words.forEach(function (w) { seq.push({ w: w }); }); });
      var i = 0;
      box.innerHTML = '<div class="dm-stage sp-stage"><div class="sp-word" id="drW"></div></div><div class="dm-count" id="drN"></div>';
      (function next() {
        if (i >= seq.length) { $("#drW", box).textContent = ""; later(test, 500); return; }
        var x = seq[i++], w = $("#drW", box);
        w.className = "sp-word" + (x.head ? " head" : ""); w.textContent = x.head || x.w;
        later(function () { w.textContent = ""; later(next, 200); }, x.head ? 1200 : 900);
      })();
    }
    function test() {
      var items = [];
      sets.forEach(function (s) {
        items.push({ w: s.lure, type: "lure" });
        shuffle(s.words.slice(2, 10)).slice(0, 2).forEach(function (w) { items.push({ w: w, type: "old" }); });
      });
      shuffle(DRM_NEW).slice(0, 3).forEach(function (w) { items.push({ w: w, type: "new" }); });
      items = shuffle(items);
      var k = 0;
      (function ask() {
        if (k >= items.length) return result(items);
        var it = items[k];
        box.innerHTML = '<div class="dm-count">Слово ' + (k + 1) + ' з ' + items.length + '</div><div class="dm-stage sp-stage"><div class="sp-word">' + esc(it.w) + '</div></div>' +
          '<p class="dm-ask center">Чи було це слово в списках?</p><div class="dm-btns center"><button class="primary-btn" data-a="1">Так, було</button><button class="ghost-btn" data-a="0">Ні, не було</button></div>';
        var shown = Date.now();
        each(box.querySelectorAll("[data-a]"), function (b) {
          b.addEventListener("click", function () { if (Date.now() - shown < 250) return; it.yes = b.getAttribute("data-a") === "1"; k++; ask(); });
        });
      })();
    }
    function result(items) {
      var lures = items.filter(function (x) { return x.type === "lure"; }), lureYes = lures.filter(function (x) { return x.yes; });
      var old = items.filter(function (x) { return x.type === "old"; }), oldYes = old.filter(function (x) { return x.yes; });
      var fresh = items.filter(function (x) { return x.type === "new"; }), freshYes = fresh.filter(function (x) { return x.yes; });
      box.innerHTML = '<div class="dm-result">' +
        (lureYes.length ? 'Ви «впізнали» <b>' + lureYes.length + ' з ' + lures.length + '</b> слів, яких у списках не було: <b>' + lureYes.map(function (x) { return esc(x.w); }).join(", ") + '</b>.' :
          'Жодне з «пасток» ви не прийняли за бачене — це вдається меншості людей.') +
        ' Справжні слова зі списків ви впізнали: ' + oldYes.length + ' з ' + old.length + '. Зовсім нові слова прийняли за бачені: ' + freshYes.length + ' з ' + fresh.length + '.</div>' +
        '<h3 class="dm-h">Усі слова перевірки</h3><ul class="dr-list">' + items.map(function (x) {
          var lab = x.type === "lure" ? "не було — «пастка»" : x.type === "old" ? "було" : "не було";
          return '<li class="' + x.type + '"><b>' + esc(x.w) + '</b><span>' + lab + '</span><span>ваша відповідь: ' + (x.yes ? "було" : "не було") + '</span></li>';
        }).join("") + '</ul>' +
        '<h3 class="dm-h">Самі списки</h3><div class="dr-sets">' + sets.map(function (s) {
          return '<p><b>Без слова «' + esc(s.lure) + '»:</b> ' + s.words.map(esc).join(", ") + '</p>';
        }).join("") + '</div>' +
        '<div class="dm-btns"><button class="ghost-btn" id="drAgain">' + PSY.icon("refresh") + 'Ще раз</button></div>' +
        explain(d, '<p>Кожен список складався зі слів, тісно пов\'язаних з одним «головним» словом, але самого цього слова в ньому не було. Читаючи «ліжко, подушка, ковдра, ніч…», мозок раз у раз згадує слово «сон», і згодом важко відрізнити, чи ви його бачили, чи лише про нього подумали.</p>' +
          '<p>У класичному досліді (Редігер і Макдермотт, 1995) люди «впізнавали» такі слова-пастки майже так само часто, як справжні, і часто були впевнені, що чітко пам\'ятають їх. Пам\'ять не записує події, як відео, а <b>відтворює</b> їх щоразу заново зі змісту і зв\'язків — тому в спогад легко потрапляє те, що пасує за змістом.</p>');
      $("#drAgain", box).addEventListener("click", intro);
    }
    intro();
  };

  function forArticle(aid) { return DEMOS.filter(function (x) { return x.articles.indexOf(aid) >= 0; }); }
  PSY.Demos = { list: DEMOS, renderList: renderList, renderDemo: renderDemo, stop: stop, forArticle: forArticle };
})();
