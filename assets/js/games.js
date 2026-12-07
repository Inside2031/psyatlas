/* PsyAtlas — mini games built on classic psychology tasks: simple reaction time, Go/No-Go, Stroop, Schulte table,
   Corsi blocks, digit span, pairs, 2-back. Each game: intro → play → result (best result kept via PSY.games). */
window.PSY = window.PSY || {};
(function () {
  "use strict";
  var cleanups = [];
  function later(fn, ms) { var t = setTimeout(fn, ms); cleanups.push(function () { clearTimeout(t); }); return t; }
  function onKey(fn) { document.addEventListener("keydown", fn); cleanups.push(function () { document.removeEventListener("keydown", fn); }); }
  function stop() { cleanups.splice(0).forEach(function (f) { try { f(); } catch (e) { } }); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function mean(a) { return a.length ? a.reduce(function (s, x) { return s + x; }, 0) / a.length : 0; }
  function now() { return performance.now(); }
  function tap(el, fn) { el.addEventListener("pointerdown", function (e) { if (e.button > 0) return; e.preventDefault(); fn(e); }); }

  var SKILL = { attention: "Увага", memory: "Пам'ять", reaction: "Реакція", control: "Самоконтроль", speed: "Швидкість" };

  var GAMES = [
    {
      id: "reaction", title: "Реакція", icon: "bolt", tone: "peach", skills: ["reaction"], better: "low",
      short: "Тисніть, щойно поле стане зеленим. Скільки мілісекунд вам потрібно?",
      how: ["Натисніть на поле, щоб почати раунд.", "Чекайте, поки воно стане зеленим, і одразу тисніть (мишкою, пальцем або пробілом).", "Натиснули раніше — раунд повториться. Усього 5 раундів."],
      science: "Це завдання на просту реакцію: від появи сигналу до руху. У молодих дорослих вона зазвичай триває приблизно 200–300 мс і повільнішає з віком, від втоми й недосипу.",
      article: ["zagalna", "brain", "Мозок і нервова система"], fmt: function (v) { return v + " мс"; }, run: runReaction
    },
    {
      id: "gonogo", title: "Стоп-сигнал", icon: "stop", tone: "rose", skills: ["control", "attention"], better: "high",
      short: "Тисніть на зелене коло і стримайтеся, коли з'являється червоне.",
      how: ["Посередині з'являються кола.", "Зелене — якнайшвидше натисніть (мишкою, пальцем або пробілом).", "Червоне — нічого не робіть. 30 кіл, рахується точність."],
      science: "Завдання Go/No-Go перевіряє гальмівний контроль — уміння зупинити звичну дію. Це одна з виконавчих функцій, за які багато в чому відповідає префронтальна кора.",
      article: ["zagalna", "attention", "Увага"], fmt: function (v) { return v + "%"; }, run: runGoNoGo
    },
    {
      id: "stroop", title: "Колір і слово", icon: "palette", tone: "violet", skills: ["attention", "control"], better: "high",
      short: "Назвіть колір, яким написане слово, а не саме слово. Ефект Струпа.",
      how: ["На екрані — назва кольору, надрукована якимось кольором.", "Оберіть колір ФАРБИ, а не те, що написано (або клавішами 1–4).", "У вас 45 секунд. Рахуються правильні відповіді."],
      science: "Читання у дорослих автоматичне, тому слово «заважає» назвати колір. Цей класичний ефект Струпа показує, як контрольована увага бореться з автоматичною обробкою.",
      article: ["zagalna", "attention", "Увага"], fmt: function (v) { return v + " правильних"; }, run: runStroop
    },
    {
      id: "schulte", title: "Таблиця Шульте", icon: "grid", tone: "blue", skills: ["attention", "speed"], better: "low",
      short: "Знайдіть числа від 1 до 25 по порядку якнайшвидше.",
      how: ["У таблиці 5×5 перемішані числа 1–25.", "Натискайте їх по порядку: 1, 2, 3…", "Рахується час. Помилки показуються, але гру не зупиняють."],
      science: "Таблиці Шульте тренують зоровий пошук і стійкість уваги: потрібно швидко переводити погляд і не збиватися з послідовності.",
      article: ["zagalna", "attention", "Увага"], fmt: function (v) { return (v / 10).toFixed(1) + " с"; }, run: runSchulte
    },
    {
      id: "corsi", title: "Послідовність", icon: "pulse", tone: "mint", skills: ["memory"], better: "high",
      short: "Запам'ятайте, у якому порядку спалахують квадрати, і повторіть.",
      how: ["Квадрати по черзі спалахують.", "Коли спалахи закінчаться, натисніть ті самі квадрати в тому самому порядку.", "Щоразу послідовність довшає. Дві помилки на одній довжині — кінець."],
      science: "Це завдання за мотивами блоків Корсі — класичної перевірки зорово-просторової робочої пам'яті. Більшість дорослих утримує приблизно 5–6 позицій.",
      article: ["zagalna", "memory", "Пам'ять"], fmt: function (v) { return v + " " + plural(v, "крок", "кроки", "кроків"); }, run: runCorsi
    },
    {
      id: "digits", title: "Ряд цифр", icon: "hash", tone: "blue", skills: ["memory"], better: "high",
      short: "Запам'ятайте ряд цифр і введіть його. Скільки цифр утримаєте?",
      how: ["Цифри з'являються по одній.", "Потім введіть увесь ряд у тому самому порядку.", "Ряд щоразу довшає на одну цифру. Дві помилки на одній довжині — кінець."],
      science: "Обсяг пам'яті на цифри — один із найстаріших тестів короткочасної пам'яті. Класична оцінка — приблизно 7 ± 2 елементи, хоча сучасні дослідження кажуть про 4 ± 1 «порцію» без повторювання.",
      article: ["zagalna", "memory", "Пам'ять"], fmt: function (v) { return v + " " + plural(v, "цифра", "цифри", "цифр"); }, run: runDigits
    },
    {
      id: "pairs", title: "Пари", icon: "layers", tone: "peach", skills: ["memory", "attention"], better: "low",
      short: "Відкривайте картки й знаходьте однакові пари за якомога менше ходів.",
      how: ["16 карток лежать сорочкою догори.", "Відкрийте дві: однакові залишаються відкритими, різні закриваються.", "Рахуються ходи — менше означає краще."],
      science: "Гра тренує зорову й просторову пам'ять: треба пам'ятати не лише картинку, а й місце, де вона лежала.",
      article: ["zagalna", "memory", "Пам'ять"], fmt: function (v) { return v + " " + plural(v, "хід", "ходи", "ходів"); }, run: runPairs
    },
    {
      id: "nback", title: "Два кроки назад", icon: "refresh", tone: "violet", skills: ["memory", "attention"], better: "high",
      short: "Тисніть «Збіг», коли літера така сама, як дві літери тому.",
      how: ["Літери з'являються по одній.", "Якщо літера збігається з тією, що була ДВІ літери тому, — натисніть «Збіг» (або пробіл).", "Якщо ні — нічого не робіть. Рахується точність."],
      science: "Завдання 2-back — класична перевірка робочої пам'яті: треба весь час оновлювати в голові короткий ряд і порівнювати з ним нове.",
      article: ["zagalna", "memory", "Пам'ять"], fmt: function (v) { return v + "%"; }, run: runNBack
    }
  ];
  function plural(n, f1, f2, f5) { var a = Math.abs(n) % 100, b = a % 10; if (a > 10 && a < 20) return f5; if (b > 1 && b < 5) return f2; if (b === 1) return f1; return f5; }
  function find(id) { return GAMES.find(function (g) { return g.id === id; }); }

  /* ---------- pages ---------- */
  function renderList(el) {
    var chips = '<div class="g-filter"><button class="cf cf-all on" data-s="">Усі</button>' +
      Object.keys(SKILL).map(function (k) { return '<button class="cf" data-s="' + k + '">' + SKILL[k] + '</button>'; }).join("") + '</div>';
    el.innerHTML = '<div class="page-head"><span class="tile tone-rose tile-lg">' + PSY.icon("gamepad") + '</span><div><h1>Ігри для уваги й пам\'яті</h1>' +
      '<p>Короткі ігри на основі класичних психологічних завдань. Кожна займає 1–3 хвилини і зберігає ваш найкращий результат.</p></div></div>' +
      '<div class="callout note g-note"><p><strong>Чесно про користь.</strong> Ігри добре тренують саме те, у що ви граєте, і допомагають на власні очі побачити, як працюють увага й пам\'ять. Але дослідження не підтверджують, що такі вправи помітно підвищують загальний інтелект чи пам\'ять у повсякденному житті — для цього важливіші сон, рух, навчання і спілкування.</p></div>' +
      chips + '<div class="g-grid">' + GAMES.map(function (g) {
        var r = PSY.games.get(g.id);
        return '<a class="g-card" href="#/game/' + g.id + '" data-skills="' + g.skills.join(" ") + '"><div class="g-card-top"><span class="tile tone-' + g.tone + '">' + PSY.icon(g.icon) + '</span>' +
          (r && r.best != null ? '<span class="g-best" title="Найкращий результат">' + PSY.icon("trophy") + esc(g.fmt(r.best)) + '</span>' : '<span class="g-new">нова</span>') + '</div>' +
          '<h3>' + esc(g.title) + '</h3><p>' + esc(g.short) + '</p><div class="g-tags">' + g.skills.map(function (s) { return '<span>' + SKILL[s] + '</span>'; }).join("") + '</div></a>';
      }).join("") + '</div>';
    Array.prototype.forEach.call(el.querySelectorAll(".g-filter .cf"), function (b) {
      b.addEventListener("click", function () {
        var s = b.getAttribute("data-s");
        Array.prototype.forEach.call(el.querySelectorAll(".g-filter .cf"), function (x) { x.classList.toggle("on", x === b); });
        Array.prototype.forEach.call(el.querySelectorAll(".g-card"), function (c) { c.hidden = !!s && c.getAttribute("data-skills").split(" ").indexOf(s) < 0; });
      });
    });
  }

  function renderGame(el, id) {
    var g = find(id); if (!g) return false;
    var r = PSY.games.get(g.id);
    el.innerHTML = '<div class="g-page"><a class="ghost-btn sm g-back" href="#/games">' + PSY.icon("arrowLeft") + 'Усі ігри</a>' +
      '<div class="g-head"><span class="tile tone-' + g.tone + ' tile-lg">' + PSY.icon(g.icon) + '</span><div><h1>' + esc(g.title) + '</h1><div class="g-tags">' +
      g.skills.map(function (s) { return '<span>' + SKILL[s] + '</span>'; }).join("") + '</div></div>' +
      '<div class="g-score"><small>Найкраще</small><b id="gBest">' + (r && r.best != null ? esc(g.fmt(r.best)) : "—") + '</b></div></div>' +
      '<div class="g-stage" id="gStage"></div>' +
      '<details class="g-science"><summary>' + PSY.icon("bulb") + 'Що це тренує</summary><p>' + esc(g.science) + '</p>' +
      '<a href="#/a/' + g.article[0] + '/' + g.article[1] + '">Детальніше у статті «' + esc(g.article[2]) + '»' + PSY.icon("arrowRight") + '</a></details></div>';
    intro(g, el.querySelector("#gStage"));
    return true;
  }

  function intro(g, st) {
    stop();
    st.innerHTML = '<div class="g-intro"><h2>Як грати</h2><ol>' + g.how.map(function (h) { return '<li>' + esc(h) + '</li>'; }).join("") + '</ol>' +
      '<button class="primary-btn" id="gStart">' + PSY.icon("arrowRight") + 'Почати</button></div>';
    st.querySelector("#gStart").addEventListener("click", function () { play(g, st); });
  }
  function play(g, st) {
    stop();
    st.innerHTML = "";
    g.run(st, function (res) { result(g, st, res); });
  }
  function result(g, st, res) {
    stop();
    var rec = PSY.games.record(g.id, res.value, g.better);
    var best = document.getElementById("gBest"); if (best) best.textContent = g.fmt(rec.best);
    st.innerHTML = '<div class="g-result">' + (rec.record && rec.plays > 1 ? '<div class="g-record">' + PSY.icon("trophy") + 'Новий рекорд!</div>' : '') +
      '<div class="g-big">' + esc(g.fmt(res.value)) + '</div>' +
      '<ul class="g-lines">' + (res.lines || []).map(function (l) { return '<li>' + l + '</li>'; }).join("") + '</ul>' +
      (res.tip ? '<p class="g-tip">' + esc(res.tip) + '</p>' : '') +
      '<div class="g-actions"><button class="primary-btn" id="gAgain">' + PSY.icon("refresh") + 'Ще раз</button><a class="ghost-btn" href="#/games">' + PSY.icon("gamepad") + 'Інші ігри</a></div></div>';
    st.querySelector("#gAgain").addEventListener("click", function () { play(g, st); });
  }

  /* ---------- games ---------- */
  function runReaction(st, done) {
    var rounds = 5, times = [], state = "idle", t0 = 0, timer = 0;
    st.innerHTML = '<div class="g-react idle" id="gBox"><b>Натисніть, щоб почати</b><small>раунд 1 з ' + rounds + '</small></div>';
    var box = st.querySelector("#gBox");
    function show(cls, big, small) { box.className = "g-react " + cls; box.innerHTML = "<b>" + big + "</b><small>" + small + "</small>"; }
    function press() {
      if (state === "idle") {
        state = "wait"; show("wait", "Чекайте зеленого…", "раунд " + (times.length + 1) + " з " + rounds);
        timer = later(function () { state = "go"; show("go", "Тисни!", ""); t0 = now(); }, rnd(1500, 4000));
      } else if (state === "wait") {
        clearTimeout(timer); state = "idle"; show("early", "Зарано!", "натисніть, щоб повторити раунд");
      } else if (state === "go") {
        var rt = Math.round(now() - t0); state = "idle";
        if (rt < 100) { show("early", "Зарано!", "так швидко людина відреагувати не може — це вгадування; натисніть, щоб повторити"); return; }
        times.push(rt);
        if (times.length >= rounds) {
          var avg = Math.round(mean(times));
          done({ value: avg, lines: ["Середній час: <b>" + avg + " мс</b>", "Найшвидша спроба: <b>" + Math.min.apply(null, times) + " мс</b>", "Усі спроби: " + times.join(", ") + " мс"],
            tip: avg < 250 ? "Дуже швидко!" : avg < 320 ? "Типовий результат для дорослої людини." : "Спробуйте ще раз, коли будете бадьорішими: втома і недосип помітно сповільнюють реакцію." });
        } else show("done", rt + " мс", "натисніть для раунду " + (times.length + 1) + " з " + rounds);
      }
    }
    tap(box, press);
    onKey(function (e) { if (e.code === "Space" || e.key === "Enter") { e.preventDefault(); press(); } });
  }

  function runGoNoGo(st, done) {
    var n = 30, trials = shuffle(Array.apply(null, Array(n)).map(function (_, i) { return i < 22 ? "go" : "no"; }));
    var i = -1, cur = null, t0 = 0, answered = false, hits = [], misses = 0, fa = 0, cr = 0;
    st.innerHTML = '<div class="g-arena" id="gArena"><div class="g-count" id="gCount">1 / ' + n + '</div><div class="g-fix">+</div><div class="g-circle" id="gCircle" hidden></div></div>' +
      '<p class="g-hint">Зелене — тисни · червоне — стоп</p>';
    var arena = st.querySelector("#gArena"), circle = st.querySelector("#gCircle"), count = st.querySelector("#gCount");
    function flash(ok) { arena.classList.remove("ok", "bad"); void arena.offsetWidth; arena.classList.add(ok ? "ok" : "bad"); }
    function next() {
      i++;
      if (i >= n) {
        var acc = Math.round((hits.length + cr) / n * 100), rt = Math.round(mean(hits));
        done({ value: acc, lines: ["Точність: <b>" + acc + "%</b>", "Середній час на зелене: <b>" + (rt || "—") + " мс</b>", "Пропущено зелених: " + misses + " · натиснуто на червоне: " + fa],
          tip: fa > 2 ? "Натискання на червоне — це саме ті «імпульсивні» помилки, які гальмівний контроль має зупинити. Спробуйте трохи сповільнитися." : misses > 2 ? "Ви часто пропускали зелене — можна реагувати сміливіше." : "Чудовий баланс швидкості й стриманості." });
        return;
      }
      count.textContent = (i + 1) + " / " + n;
      circle.hidden = true; cur = null;
      later(function () {
        cur = trials[i]; answered = false; t0 = now();
        circle.className = "g-circle " + cur; circle.hidden = false;
        later(function () {
          circle.hidden = true;
          if (!answered) { if (cur === "go") { misses++; flash(false); } else cr++; }
          cur = null;
          later(next, 250);
        }, 800);
      }, rnd(600, 1100));
    }
    function press() {
      if (!cur || answered) return;
      answered = true;
      if (cur === "go") { hits.push(now() - t0); flash(true); } else { fa++; flash(false); }
      circle.hidden = true;
    }
    tap(arena, press);
    onKey(function (e) { if (e.code === "Space") { e.preventDefault(); press(); } });
    next();
  }

  function runStroop(st, done) {
    var C = [["червоний", "#f87171"], ["синій", "#60a5fa"], ["зелений", "#4ade80"], ["жовтий", "#facc15"]];
    var dur = 45000, start = now(), correct = 0, wrong = 0, cur = null, t0 = 0, rtc = [], rti = [];
    st.innerHTML = '<div class="g-timebar"><span id="gTime"></span></div><div class="g-stroop" id="gWord"></div>' +
      '<div class="g-choices">' + C.map(function (c, k) { return '<button class="g-choice" data-k="' + k + '"><i style="background:' + c[1] + '"></i>' + c[0] + '<kbd>' + (k + 1) + '</kbd></button>'; }).join("") + '</div>' +
      '<p class="g-hint" id="gStat">Правильно: 0</p>';
    var word = st.querySelector("#gWord"), bar = st.querySelector("#gTime"), stat = st.querySelector("#gStat");
    function next() {
      var w = Math.floor(Math.random() * 4), ink = Math.random() < 0.6 ? (w + 1 + Math.floor(Math.random() * 3)) % 4 : w;
      cur = { w: w, ink: ink }; t0 = now();
      word.textContent = C[w][0].toUpperCase(); word.style.color = C[ink][1];
    }
    function answer(k) {
      if (!cur) return;
      var rt = now() - t0;
      if (k === cur.ink) { correct++; (cur.w === cur.ink ? rtc : rti).push(rt); word.classList.remove("bad"); }
      else { wrong++; word.classList.remove("bad"); void word.offsetWidth; word.classList.add("bad"); }
      stat.textContent = "Правильно: " + correct + (wrong ? " · помилок: " + wrong : "");
      next();
    }
    Array.prototype.forEach.call(st.querySelectorAll(".g-choice"), function (b) { tap(b, function () { answer(+b.getAttribute("data-k")); }); });
    onKey(function (e) { var k = "1234".indexOf(e.key); if (k >= 0) { e.preventDefault(); answer(k); } });
    var iv = setInterval(function () {
      var left = Math.max(0, dur - (now() - start)); bar.style.width = (left / dur * 100) + "%";
      if (!left) {
        clearInterval(iv); cur = null;
        var diff = rtc.length && rti.length ? Math.round(mean(rti) - mean(rtc)) : null, acc = correct + wrong ? Math.round(correct / (correct + wrong) * 100) : 0;
        done({ value: correct, lines: ["Правильних відповідей: <b>" + correct + "</b> · помилок: " + wrong + " (точність " + acc + "%)",
          diff != null ? "Коли слово й колір не збігалися, ви відповідали в середньому на <b>" + diff + " мс</b> повільніше — це і є ефект Струпа." : ""].filter(Boolean),
          tip: "Читання відбувається автоматично, тому мозку доводиться гальмувати слово, щоб назвати колір." });
      }
    }, 100);
    cleanups.push(function () { clearInterval(iv); });
    next();
  }

  function runSchulte(st, done) {
    var nums = shuffle(Array.apply(null, Array(25)).map(function (_, i) { return i + 1; })), want = 1, mistakes = 0, start = 0;
    st.innerHTML = '<div class="g-row"><span>Знайдіть: <b id="gWant">1</b></span><span id="gClock">0.0 с</span></div><div class="g-schulte" id="gGrid">' +
      nums.map(function (n) { return '<button data-n="' + n + '">' + n + '</button>'; }).join("") + '</div><p class="g-hint">Час піде з першого натискання</p>';
    var wantEl = st.querySelector("#gWant"), clock = st.querySelector("#gClock");
    var iv = setInterval(function () { if (start) clock.textContent = ((now() - start) / 1000).toFixed(1) + " с"; }, 100);
    cleanups.push(function () { clearInterval(iv); });
    Array.prototype.forEach.call(st.querySelectorAll(".g-schulte button"), function (b) {
      tap(b, function () {
        if (!start) start = now();
        var n = +b.getAttribute("data-n");
        if (n === want) {
          b.classList.add("found"); want++;
          if (want > 25) {
            var t = Math.round((now() - start) / 100);
            done({ value: t, lines: ["Час: <b>" + (t / 10).toFixed(1) + " с</b>", "Помилок: " + mistakes], tip: t < 300 ? "Дуже уважно й швидко!" : "Порада: дивіться в центр таблиці й намагайтеся бачити її всю, не «бігаючи» очима." });
          } else wantEl.textContent = want;
        } else { mistakes++; b.classList.remove("miss"); void b.offsetWidth; b.classList.add("miss"); }
      });
    });
  }

  function runCorsi(st, done) {
    var len = 2, fails = 0, best = 0, seq = [], pos = 0, input = false;
    st.innerHTML = '<div class="g-row"><span id="gMsg">Дивіться уважно…</span><span>Довжина: <b id="gLen">2</b></span></div><div class="g-corsi" id="gGrid">' +
      Array.apply(null, Array(9)).map(function (_, i) { return '<button data-i="' + i + '" aria-label="Квадрат ' + (i + 1) + '"></button>'; }).join("") + '</div>';
    var cells = st.querySelectorAll(".g-corsi button"), msg = st.querySelector("#gMsg"), lenEl = st.querySelector("#gLen");
    function light(i, ms, cls) { cells[i].classList.add(cls || "lit"); later(function () { cells[i].classList.remove(cls || "lit"); }, ms); }
    function round() {
      input = false; pos = 0; lenEl.textContent = len; msg.textContent = "Дивіться уважно…";
      seq = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, len);
      seq.forEach(function (c, k) { later(function () { light(c, 600); }, 700 + k * 900); });
      later(function () { input = true; msg.textContent = "Повторіть послідовність"; }, 700 + len * 900);
    }
    Array.prototype.forEach.call(cells, function (b) {
      tap(b, function () {
        if (!input) return;
        var i = +b.getAttribute("data-i");
        if (i === seq[pos]) {
          light(i, 250, "ok"); pos++;
          if (pos === seq.length) {
            input = false; best = len; fails = 0; msg.textContent = "Правильно!";
            if (len >= 9) { finish(); return; }
            len++; later(round, 900);
          }
        } else {
          light(i, 400, "bad"); input = false; fails++;
          if (fails >= 2) { later(finish, 600); return; }
          msg.textContent = "Помилка — ще одна спроба цієї ж довжини"; later(round, 1200);
        }
      });
    });
    function finish() {
      done({ value: best, lines: ["Найдовша повторена послідовність: <b>" + best + "</b>"], tip: best >= 6 ? "Вище за типовий результат дорослої людини (близько 5–6)." : best >= 5 ? "Типовий результат для дорослої людини." : "Спробуйте подумки «малювати» шлях між квадратами — так легше утримати порядок." });
    }
    round();
  }

  function runDigits(st, done) {
    var len = 3, fails = 0, best = 0, seq = "";
    st.innerHTML = '<div class="g-row"><span id="gMsg">Запам\'ятовуйте…</span><span>Цифр: <b id="gLen">3</b></span></div><div class="g-digit" id="gShow"></div>' +
      '<form class="g-input" id="gForm" hidden><input id="gIn" inputmode="numeric" autocomplete="off" pattern="[0-9]*" aria-label="Ряд цифр"><button class="primary-btn" type="submit">Готово</button></form>';
    var show = st.querySelector("#gShow"), form = st.querySelector("#gForm"), inp = st.querySelector("#gIn"), msg = st.querySelector("#gMsg"), lenEl = st.querySelector("#gLen");
    function round() {
      lenEl.textContent = len; msg.textContent = "Запам'ятовуйте…"; form.hidden = true; show.hidden = false; show.textContent = "";
      seq = ""; var last = -1;
      for (var k = 0; k < len; k++) { var d; do { d = Math.floor(Math.random() * 10); } while (d === last); last = d; seq += d; }
      seq.split("").forEach(function (d, k) {
        later(function () { show.textContent = d; show.classList.add("on"); }, 600 + k * 1000);
        later(function () { show.classList.remove("on"); show.textContent = ""; }, 600 + k * 1000 + 750);
      });
      later(function () { show.hidden = true; form.hidden = false; inp.value = ""; inp.focus(); msg.textContent = "Введіть ряд"; }, 600 + len * 1000);
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = inp.value.replace(/\D/g, ""); form.hidden = true; show.hidden = false;
      if (v === seq) { best = len; fails = 0; show.textContent = "✓"; msg.textContent = "Правильно!"; len++; later(round, 900); }
      else {
        fails++; show.textContent = seq; msg.textContent = "Було: " + seq;
        if (fails >= 2) { later(function () { done({ value: best, lines: ["Найдовший правильний ряд: <b>" + best + "</b> " + plural(best, "цифра", "цифри", "цифр")], tip: "Порада: групуйте цифри по 2–3, як номер телефону, — це «укрупнення», і воно помітно збільшує обсяг пам'яті." }); }, 1300); }
        else later(round, 1500);
      }
    });
    round();
  }

  function runPairs(st, done) {
    var icons = ["brain", "heart", "puzzle", "bulb", "star", "leaf", "sun", "moon"];
    var deck = shuffle(icons.concat(icons)), open = [], moves = 0, found = 0, start = now(), lock = false;
    st.innerHTML = '<div class="g-row"><span>Ходів: <b id="gMoves">0</b></span><span>Пар: <b id="gFound">0</b> / 8</span></div><div class="g-pairs" id="gGrid">' +
      deck.map(function (ic, i) { return '<button data-i="' + i + '" aria-label="Картка"><span class="g-face">' + PSY.icon(ic) + '</span></button>'; }).join("") + '</div>';
    var cards = st.querySelectorAll(".g-pairs button"), mEl = st.querySelector("#gMoves"), fEl = st.querySelector("#gFound");
    Array.prototype.forEach.call(cards, function (b) {
      tap(b, function () {
        var i = +b.getAttribute("data-i");
        if (lock || b.classList.contains("up")) return;
        b.classList.add("up"); open.push(i);
        if (open.length === 2) {
          moves++; mEl.textContent = moves;
          var a = open[0], c = open[1]; open = [];
          if (deck[a] === deck[c]) {
            cards[a].classList.add("done"); cards[c].classList.add("done"); found++; fEl.textContent = found;
            if (found === 8) later(function () {
              var sec = Math.round((now() - start) / 1000);
              done({ value: moves, lines: ["Ходів: <b>" + moves + "</b> (найменше можливе — 8)", "Час: " + sec + " с"], tip: moves <= 14 ? "Відмінна пам'ять на розташування!" : "Порада: відкриваючи картку, подумки називайте її і місце («сонце — кут зліва»)." });
            }, 500);
          } else { lock = true; later(function () { cards[a].classList.remove("up"); cards[c].classList.remove("up"); lock = false; }, 800); }
        }
      });
    });
  }

  function runNBack(st, done) {
    var L = "АБВГДЕЖКЛМНП".split(""), n = 24, seq = [];
    for (var k = 0; k < n; k++) {
      if (k >= 2 && Math.random() < 0.33) seq.push(seq[k - 2]);
      else { var x; do { x = L[Math.floor(Math.random() * L.length)]; } while (k >= 2 && x === seq[k - 2]); seq.push(x); }
    }
    var i = -1, pressed = false, hits = 0, misses = 0, fa = 0, cr = 0;
    st.innerHTML = '<div class="g-row"><span id="gCount">1 / ' + n + '</span><span>Збіг із літерою <b>2 кроки тому</b></span></div><div class="g-letter" id="gL"></div>' +
      '<button class="primary-btn g-match" id="gMatch">Збіг <kbd>пробіл</kbd></button>';
    var Lel = st.querySelector("#gL"), btn = st.querySelector("#gMatch"), count = st.querySelector("#gCount");
    function judge() {
      if (i < 2) return;
      var target = seq[i] === seq[i - 2];
      if (target && pressed) hits++; else if (target) misses++; else if (pressed) fa++; else cr++;
    }
    function next() {
      judge();
      i++; pressed = false; btn.classList.remove("ok", "bad");
      if (i >= n) {
        var total = n - 2, acc = Math.round((hits + cr) / total * 100);
        done({ value: acc, lines: ["Точність: <b>" + acc + "%</b>", "Знайдено збігів: " + hits + " з " + (hits + misses) + " · зайвих натискань: " + fa], tip: acc >= 90 ? "Сильна робоча пам'ять!" : "Порада: тихо повторюйте про себе дві останні літери, як коротку пісеньку." });
        return;
      }
      count.textContent = (i + 1) + " / " + n;
      Lel.textContent = seq[i]; Lel.classList.add("on");
      later(function () { Lel.classList.remove("on"); Lel.textContent = ""; }, 900);
      later(next, 2500);
    }
    function press() {
      if (i < 0 || pressed) return;
      pressed = true;
      var ok = i >= 2 && seq[i] === seq[i - 2];
      btn.classList.add(ok ? "ok" : "bad");
    }
    tap(btn, press);
    onKey(function (e) { if (e.code === "Space") { e.preventDefault(); press(); } });
    later(next, 800);
  }

  PSY.Games = { list: GAMES, renderList: renderList, renderGame: renderGame, stop: stop, skills: SKILL };
})();
