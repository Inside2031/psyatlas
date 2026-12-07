/* PsyAtlas — tests. One question at a time, instant feedback with explanation, result with review. */
window.PSY = window.PSY || {};
(function () {
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* questions: [{q, options, answer, explain, from:{id,title}}] */
  PSY.Quiz = {
    run: function (el, opts) {
      var qs = opts.questions.map(function (q) {
        var order = shuffle(q.options.map(function (_, i) { return i; }));
        return { src: q, order: order };
      });
      var i = 0, answers = [];

      function header() {
        var pct = Math.round(i / qs.length * 100);
        return '<div class="quiz-head"><div class="quiz-title">' + PSY.icon("quiz") + '<span>' + esc(opts.title) + '</span></div>' +
          '<div class="quiz-count">' + Math.min(i + 1, qs.length) + ' / ' + qs.length + '</div></div>' +
          '<div class="quiz-bar"><span style="width:' + pct + '%"></span></div>';
      }

      function show() {
        var item = qs[i], q = item.src;
        el.innerHTML = header() +
          '<div class="quiz-card">' +
          (q.from ? '<div class="quiz-from">' + esc(q.from.title) + '</div>' : '') +
          (q.case ? '<div class="quiz-case">' + (q.caseTitle ? '<b>' + esc(q.caseTitle) + '</b>' : '') + '<p>' + esc(q.case) + '</p></div>' : '') +
          '<h2 class="quiz-q">' + esc(q.q) + '</h2>' +
          '<div class="quiz-options">' + item.order.map(function (oi, k) {
            return '<button class="opt" data-oi="' + oi + '"><span class="opt-key">' + "АБВГДЕ"[k] + '</span><span>' + esc(q.options[oi]) + '</span></button>';
          }).join("") + '</div>' +
          '<div class="quiz-explain" hidden></div>' +
          '<div class="quiz-nav"><button class="primary-btn" id="qNext" hidden>' + (i === qs.length - 1 ? 'Показати результат' : 'Далі') + PSY.icon("arrowRight") + '</button></div>' +
          '</div>';
        el.querySelectorAll(".opt").forEach(function (b) {
          b.addEventListener("click", function () { choose(+b.getAttribute("data-oi")); });
        });
        el.querySelector("#qNext").addEventListener("click", function () { i++; if (i < qs.length) show(); else finish(); });
      }

      function choose(oi) {
        var q = qs[i].src, ok = oi === q.answer;
        answers[i] = { chosen: oi, ok: ok };
        el.querySelectorAll(".opt").forEach(function (b) {
          var v = +b.getAttribute("data-oi");
          b.disabled = true;
          if (v === q.answer) b.classList.add("right");
          else if (v === oi) b.classList.add("wrong");
        });
        var ex = el.querySelector(".quiz-explain");
        ex.hidden = false;
        ex.className = "quiz-explain " + (ok ? "ok" : "bad");
        ex.innerHTML = '<strong>' + (ok ? PSY.icon("check") + 'Правильно!' : PSY.icon("cross") + 'Не зовсім.') + '</strong> ' + esc(q.explain || "");
        var n = el.querySelector("#qNext"); n.hidden = false; n.focus();
      }

      function finish() {
        var right = answers.filter(function (a) { return a.ok; }).length;
        var rec = opts.noSave ? { tries: 1, best: Math.round(right / qs.length * 100) } : PSY.progress.saveQuiz(opts.key, right, qs.length);
        if (opts.onResult) opts.onResult(qs.map(function (item, k) { return { src: item.src, ok: !!(answers[k] && answers[k].ok) }; }));
        var pct = Math.round(right / qs.length * 100);
        var verdict = pct >= 90 ? "Відмінно! Ви добре засвоїли матеріал." :
          pct >= 70 ? "Добре! Перегляньте помилки нижче — і буде відмінно." :
          pct >= 50 ? "Непогано, але варто ще раз перечитати статтю." :
          "Поки складно — перечитайте статтю і спробуйте знову.";
        var wrong = qs.map(function (item, k) { return { item: item, a: answers[k] }; }).filter(function (x) { return !x.a.ok; });
        var weak = {};
        wrong.forEach(function (x) { if (x.item.src.from) weak[x.item.src.from.id] = x.item.src.from; });
        /* wrong answers become flashcards, so they come back later */
        var carded = 0;
        if (PSY.Cards) { wrong.forEach(function (x) { if (x.item.src.qid && PSY.Cards.addMistake(x.item.src.qid)) carded++; }); if (carded) PSY.Cards.saveNow(); }
        el.innerHTML =
          '<div class="quiz-result">' +
          '<div class="ring" style="--p:' + pct + '"><span>' + pct + '%</span></div>' +
          '<h2>' + right + ' з ' + qs.length + ' правильних</h2>' +
          '<p class="muted">' + verdict + (rec.tries > 1 ? ' Найкращий результат: ' + rec.best + '%.' : '') + '</p>' +
          '<div class="quiz-actions">' +
          '<button class="primary-btn" id="qAgain">' + PSY.icon("refresh") + 'Пройти ще раз</button>' +
          (opts.backHref ? '<a class="ghost-btn" href="' + esc(opts.backHref) + '">' + PSY.icon("book") + esc(opts.backLabel || 'До статті') + '</a>' : '') +
          '</div></div>' +
          (Object.keys(weak).length ? '<div class="weak"><h3>Варто повторити</h3>' + Object.keys(weak).map(function (k) {
            return '<a class="chip" href="#/a/' + weak[k].section + '/' + k + '">' + PSY.icon("book") + esc(weak[k].title) + '</a>';
          }).join("") + '</div>' : '') +
          (carded ? '<p class="quiz-carded">' + PSY.icon("layers") + '<span>' + (wrong[0].item.src.sid ? (carded === 1 ? 'Ситуацію з помилкою додано' : 'Ситуації з помилками (' + carded + ') додано') : (carded === 1 ? 'Питання з помилкою додано' : 'Питання з помилками (' + carded + ') додано')) + ' до <a href="#/cards">повторення</a>. Сайт покаже ' + (carded === 1 ? 'його' : 'їх') + ' завтра, а потім — з дедалі більшими перервами, доки не запам\'ятаються.</span></p>' : '') +
          (wrong.length ? '<div class="review"><h3>Розбір помилок</h3>' + wrong.map(function (x) {
            var q = x.item.src;
            return '<div class="review-item">' + (q.caseTitle ? '<p class="rcase">' + esc(q.caseTitle) + '</p>' : '') + '<p class="rq">' + esc(q.q) + '</p>' +
              '<p class="ra bad">' + PSY.icon("cross") + 'Ваша відповідь: ' + esc(q.options[x.a.chosen]) + '</p>' +
              '<p class="ra ok">' + PSY.icon("check") + 'Правильно: ' + esc(q.options[q.answer]) + '</p>' +
              (q.explain ? '<p class="rx">' + esc(q.explain) + '</p>' : '') + '</div>';
          }).join("") + '</div>' : '<p class="all-right">' + PSY.icon("trophy") + 'Жодної помилки!</p>');
        el.querySelector("#qAgain").addEventListener("click", function () {
          PSY.Quiz.run(el, Object.assign({}, opts, { questions: opts.reshuffle ? opts.reshuffle() : opts.questions }));
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
        if (opts.onFinish) opts.onFinish(pct);
      }

      show();
    },
    shuffle: shuffle
  };
})();
