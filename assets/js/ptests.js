/* PsyAtlas — psychological self-report tests. Only validated instruments that may be used freely:
   IPIP Big-Five Factor Markers (Goldberg, public domain), a temperament view built on the IPIP Extraversion and
   Emotional Stability scales (Eysenck's two-dimension scheme), Rosenberg Self-Esteem Scale (public domain),
   Satisfaction With Life Scale (Diener et al. 1985; free for educational use with citation).
   Translations are the site's own; results are for self-knowledge, not a diagnosis. */
window.PSY = window.PSY || {};
(function () {
  "use strict";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function each(l, f) { Array.prototype.forEach.call(l, f); }
  var keyHandler = null;
  function stop() { if (keyHandler) { document.removeEventListener("keydown", keyHandler); keyHandler = null; } }

  var IPIP_SCALE = ["Зовсім не про мене", "Скоріше не про мене", "Ні те, ні се", "Скоріше про мене", "Точно про мене"];
  /* IPIP Big-Five Factor Markers, 50 items (ipip.ori.org). s = scale, k = +1 / -1 keyed */
  var BF = {
    E: [["Я — душа компанії.", 1], ["Мені комфортно серед людей.", 1], ["Розмову зазвичай починаю я.", 1], ["На вечірках я спілкуюся з багатьма різними людьми.", 1], ["Я не проти бути в центрі уваги.", 1],
      ["Я мало говорю.", -1], ["Я тримаюся в тіні.", -1], ["Мені зазвичай мало що сказати.", -1], ["Я не люблю привертати до себе увагу.", -1], ["Серед незнайомих людей я переважно мовчу.", -1]],
    A: [["Мені цікаві люди.", 1], ["Я співчуваю почуттям інших.", 1], ["У мене м'яке серце.", 1], ["Я знаходжу час для інших.", 1], ["Я відчуваю емоції інших людей.", 1], ["Поруч зі мною людям спокійно й легко.", 1],
      ["Інші люди мене не дуже цікавлять.", -1], ["Я ображаю людей.", -1], ["Мене не цікавлять чужі проблеми.", -1], ["Мене мало хвилює, що відбувається з іншими.", -1]],
    C: [["Я завжди заздалегідь готуюся.", 1], ["Я звертаю увагу на деталі.", 1], ["Хатні справи я роблю одразу, не відкладаючи.", 1], ["Я люблю порядок.", 1], ["Я дотримуюся розкладу.", 1], ["Я ретельно й вимогливо ставлюся до своєї роботи.", 1],
      ["Я залишаю свої речі де завгодно.", -1], ["У мене часто все йде шкереберть.", -1], ["Я часто забуваю покласти речі на місце.", -1], ["Я ухиляюся від своїх обов'язків.", -1]],
    S: [["Більшість часу я почуваюся спокійно й розслаблено.", 1], ["Мені рідко буває сумно.", 1],
      ["Я легко піддаюся стресу.", -1], ["Я багато про що хвилююся.", -1], ["Мене легко вивести з рівноваги.", -1], ["Я легко засмучуюся.", -1], ["Мій настрій часто змінюється.", -1],
      ["У мене бувають часті перепади настрою.", -1], ["Я легко дратуюся.", -1], ["Мені часто буває сумно.", -1]],
    O: [["У мене багатий словниковий запас.", 1], ["У мене яскрава уява.", 1], ["У мене бувають чудові ідеї.", 1], ["Я швидко все розумію.", 1], ["Я вживаю складні слова.", 1], ["Я люблю поміркувати над різними речами.", 1], ["У мене безліч ідей.", 1],
      ["Мені важко розуміти абстрактні ідеї.", -1], ["Абстрактні ідеї мене не цікавлять.", -1], ["У мене не дуже добра уява.", -1]]
  };
  function interleave(keys) {
    var out = [], i;
    for (i = 0; i < 10; i++) keys.forEach(function (s) { var it = BF[s][i]; out.push({ t: it[0], k: it[1], s: s }); });
    return out;
  }
  var FACTORS = {
    E: { name: "Екстраверсія", hi: "Ви енергійні в товаристві, легко знайомитеся, любите бути серед людей і заряджаєтеся від спілкування.", lo: "Ви стриманіші в товаристві, цінуєте спокій і час наодинці, краще почуваєтеся в невеликому колі. Це не те саме, що сором'язливість." },
    A: { name: "Доброзичливість", hi: "Вам властиві співчуття, довіра й готовність допомогти; ви цінуєте гармонію у стосунках.", lo: "Ви прямолінійніші й критичніші, менше зважаєте на чужі почуття, частіше обстоюєте власну позицію." },
    C: { name: "Сумлінність", hi: "Ви організовані, плануєте справи й доводите їх до кінця, дбаєте про порядок і якість.", lo: "Ви гнучкіші й спонтанніші, менше любите розклади і правила; іноді важче доводити справи до кінця." },
    S: { name: "Емоційна стабільність", hi: "Ви зазвичай спокійні, рідко засмучуєтеся і досить легко переживаєте стрес.", lo: "Ви емоційно чутливіші: частіше хвилюєтеся, засмучуєтеся, настрій змінюється. Протилежний полюс психологи називають нейротизмом." },
    O: { name: "Інтелект і уява", hi: "Вам цікаві ідеї, нове й складне; у вас багата уява і ви любите міркувати. В інших моделях цю рису називають відкритістю досвіду.", lo: "Ви практичніші, віддаєте перевагу знайомому й конкретному, менше цікавитеся абстрактними ідеями." }
  };
  function band(m) { return m >= 3.5 ? "high" : m <= 2.5 ? "low" : "mid"; }
  var BAND_NAME = { high: "високий", mid: "середній", low: "низький" };

  var TESTS = [
    {
      id: "bigfive", title: "Велика п'ятірка", icon: "mask", tone: "violet", minutes: 8,
      short: "П'ять основних рис особистості: екстраверсія, доброзичливість, сумлінність, емоційна стабільність, інтелект і уява.",
      about: "Модель «Великої п'ятірки» — найбільш визнаний у сучасній психології опис особистості. Тут використано 50 тверджень із Міжнародного банку пунктів особистості (IPIP), які розробив психолог Льюїс Голдберг як відкриті маркери п'яти факторів. Надійність шкал в оригінальних дослідженнях — від 0.79 до 0.87 (альфа Кронбаха).",
      instr: "Оцініть, наскільки кожне твердження описує вас — такими, якими ви є зазвичай зараз, а не якими хотіли б бути. Чесні відповіді важливіші за «правильні».",
      scale: IPIP_SCALE, items: function () { return interleave(["E", "A", "C", "S", "O"]); }, score: scoreBigFive, render: renderBigFive,
      notes: ["Переклад тверджень українською зроблено для цього сайту; окремої наукової перевірки української версії саме цього набору немає.", "Рівні «низький / середній / високий» показують вашу відповідь відносно середини шкали, а не порівняння з іншими людьми: українських норм для цього тесту немає."],
      sources: [["IPIP: Big-Five Factor Markers (ключ і надійність шкал)", "https://ipip.ori.org/newBigFive5broadKey.htm"], ["IPIP: про банк пунктів і вільне використання", "https://ipip.ori.org/"], ["Модель «Великої п'ятірки» (OpenStax Psychology 2e, 11.7)", "https://openstax.org/books/psychology-2e/pages/11-7-trait-theorists"]]
    },
    {
      id: "temperament", title: "Тип темпераменту", icon: "pulse", tone: "peach", minutes: 4,
      short: "Сангвінік, холерик, флегматик чи меланхолік — за двома рисами: екстраверсією та емоційною стабільністю.",
      about: "Ганс Айзенк показав, що чотири класичні темпераменти можна описати двома вимірами: екстраверсія — інтроверсія та емоційна стабільність — нестабільність (нейротизм). Тут ці виміри вимірюються 20 перевіреними твердженнями IPIP (по 10 на кожен), і результат позначається на «колі темпераментів» Айзенка.",
      instr: "Оцініть, наскільки кожне твердження описує вас зазвичай. Відповідайте першим, що спадає на думку.",
      scale: IPIP_SCALE, items: function () { return interleave(["E", "S"]); }, score: scoreTemperament, render: renderTemperament,
      notes: ["Це не оригінальний опитувальник Айзенка (EPI захищений авторським правом), а ті самі два виміри, виміряні відкритими шкалами IPIP.", "Чотири темпераменти — спрощена модель: у реальних людей риси виражені різною мірою, тож ваша позиція на колі важливіша за назву типу.", "Межа між типами проведена по середині шкали, а не за нормами популяції."],
      sources: [["IPIP: Big-Five Factor Markers (шкали екстраверсії та емоційної стабільності)", "https://ipip.ori.org/newBigFive5broadKey.htm"], ["Теорія особистості Айзенка (OpenStax Psychology 2e, 11.7)", "https://openstax.org/books/psychology-2e/pages/11-7-trait-theorists"]]
    },
    {
      id: "rosenberg", title: "Самооцінка (шкала Розенберга)", icon: "star", tone: "mint", minutes: 2,
      short: "10 тверджень про ставлення до себе — найвідоміший у світі опитувальник загальної самооцінки.",
      about: "Шкалу самооцінки Морріса Розенберга (1965) використовують у тисячах досліджень. Її надійність висока (альфа Кронбаха зазвичай 0.77–0.88, повторна перевірка 0.82–0.88). 2025 року шкалу адаптували для України: в українській вибірці (537 осіб віком 11–45 років) альфа становила 0.88, а середній бал — 28.3 зі стандартним відхиленням 5.5.",
      instr: "Нижче — твердження про ваші загальні почуття щодо себе. Оберіть, наскільки ви з кожним погоджуєтеся.",
      scale: ["Повністю не погоджуюся", "Не погоджуюся", "Погоджуюся", "Повністю погоджуюся"],
      items: function () {
        return [["Я відчуваю, що я цінна людина, принаймні не менше за інших.", 1], ["Я відчуваю, що маю чимало хороших якостей.", 1], ["Загалом мені здається, що я невдаха.", -1],
          ["Я можу робити справи не гірше, ніж більшість людей.", 1], ["Мені здається, що я не маю особливих підстав пишатися собою.", -1], ["Я ставлюся до себе позитивно.", 1],
          ["Загалом я задоволений (задоволена) собою.", 1], ["Мені хотілося б більше поважати себе.", -1], ["Часом я почуваюся непотрібним (непотрібною).", -1], ["Іноді мені здається, що я ні на що не годжуся.", -1]
        ].map(function (x) { return { t: x[0], k: x[1] }; });
      },
      score: scoreRosenberg, render: renderRosenberg,
      notes: ["Переклад тверджень зроблено для цього сайту за оригіналом; науково адаптована українська версія опублікована окремо (посилання нижче) і може трохи відрізнятися формулюваннями.", "Порівняння з середнім балом українського дослідження — орієнтир, а не точна норма: вибірка складалася переважно з молоді."],
      sources: [["Rosenberg Self-Esteem Scale: опис, оцінювання, вільне використання (University of Maryland)", "https://socy.umd.edu/about-us/using-rosenberg-self-esteem-scale"], ["Вельдбрехт О., Зінченко Н., Тавровецька Н. Шкала самооцінки Розенберга: українська адаптація (2025)", "https://www.insight.journal.kspu.edu/index.php/insight/uk/article/view/292"]]
    },
    {
      id: "swls", title: "Задоволеність життям", icon: "sun", tone: "blue", minutes: 1,
      short: "5 тверджень шкали Едварда Дінера — як ви загалом оцінюєте своє життя.",
      about: "Шкалу задоволеності життям (SWLS) запропонували Ед Дінер і колеги 1985 року; це один із найпоширеніших інструментів вимірювання суб'єктивного благополуччя, перевірений у десятках країн. 2024 року її адаптували для україномовних респондентів.",
      instr: "Оцініть, наскільки ви погоджуєтеся з кожним твердженням. Відповідайте відверто.",
      scale: ["Зовсім не погоджуюся", "Не погоджуюся", "Скоріше не погоджуюся", "Ні так, ні ні", "Скоріше погоджуюся", "Погоджуюся", "Повністю погоджуюся"],
      items: function () {
        return ["Здебільшого моє життя близьке до мого ідеалу.", "Умови мого життя чудові.", "Я задоволений (задоволена) своїм життям.", "Досі я отримував (отримувала) від життя те, що для мене важливо.", "Якби я міг (могла) прожити життя заново, я майже нічого не змінив (змінила) б."].map(function (t) { return { t: t, k: 1 }; });
      },
      score: scoreSwls, render: renderSwls,
      notes: ["Шкала використана з навчальною метою з посиланням на авторів (Diener, Emmons, Larsen, Griffin, 1985). Переклад — сайту; українська адаптація опублікована окремо.", "Задоволеність життям змінюється разом з обставинами — це знімок теперішнього стану, а не риса назавжди."],
      sources: [["Diener E. та ін. The Satisfaction With Life Scale (1985) — бланк і умови використання (UNC SABI)", "https://sabi.unc.edu/pdf/SWLS_Diener.pdf"], ["Олефір В., Боснюк В. Адаптація україномовної версії шкали задоволеності життям Е. Дінера (2024)", "https://www.scienceandeducation.pdpu.edu.ua/en/articles/2024-2-doc/2024-2-11-en"]]
    }
  ];
  function find(id) { return TESTS.find(function (t) { return t.id === id; }); }

  /* ---------- scoring ---------- */
  function scoreBigFive(items, ans) {
    var sum = {}, n = {};
    items.forEach(function (it, i) { var v = it.k > 0 ? ans[i] : 6 - ans[i]; sum[it.s] = (sum[it.s] || 0) + v; n[it.s] = (n[it.s] || 0) + 1; });
    var out = {}; Object.keys(sum).forEach(function (s) { out[s] = Math.round(sum[s] / n[s] * 100) / 100; });
    return out;
  }
  function scoreTemperament(items, ans) { var r = scoreBigFive(items, ans); return { E: r.E, S: r.S }; }
  function scoreRosenberg(items, ans) { var t = 0; items.forEach(function (it, i) { t += it.k > 0 ? ans[i] : 5 - ans[i]; }); return { total: t }; }
  function scoreSwls(items, ans) { var t = 0; ans.forEach(function (v) { t += v; }); return { total: t }; }

  /* ---------- results ---------- */
  function bar(label, mean, extra) {
    var pct = Math.round((mean - 1) / 4 * 100), b = band(mean);
    return '<div class="pt-bar"><div class="pt-bar-head"><b>' + esc(label) + '</b><span class="pt-band ' + b + '">' + BAND_NAME[b] + '</span></div>' +
      '<div class="pt-track"><span style="width:' + pct + '%"></span><i style="left:50%"></i></div>' + (extra ? '<p>' + extra + '</p>' : '') + '</div>';
  }
  function renderBigFive(r) {
    return '<h2>Ваш профіль</h2>' + ["E", "A", "C", "S", "O"].map(function (s) {
      var f = FACTORS[s], b = band(r[s]);
      return bar(f.name, r[s], esc(b === "high" ? f.hi : b === "low" ? f.lo : "Ця риса у вас виражена помірно — залежно від ситуації ви можете проявляти обидва її полюси.") + ' <small>(середній бал ' + r[s].toFixed(1) + ' з 5)</small>');
    }).join("") + '<p class="pt-note">Жоден полюс не є «кращим»: кожна риса має свої сильні сторони. Риси відносно стабільні, але з віком і досвідом поступово змінюються.</p>';
  }
  var TEMPS = {
    sang: { name: "Сангвінік", text: "Екстравертований і емоційно стабільний: товариський, життєрадісний, легко пристосовується, швидко відновлюється після невдач.", tip: "Ваша сила — енергія й оптимізм. Варто стежити, щоб не братися за забагато справ одразу." },
    chol: { name: "Холерик", text: "Екстравертований і емоційно чутливий: активний, енергійний, захоплений, але може бути запальним і нетерплячим.", tip: "Ваша сила — ініціатива й пристрасть. Допомагає пауза перед реакцією в напружених ситуаціях." },
    phleg: { name: "Флегматик", text: "Інтровертований і емоційно стабільний: спокійний, врівноважений, надійний, послідовний.", tip: "Ваша сила — витримка й надійність. Іноді варто сміливіше висловлювати свої ідеї." },
    mel: { name: "Меланхолік", text: "Інтровертований і емоційно чутливий: глибоко переживає, вдумливий, уважний до деталей, але схильний до хвилювань.", tip: "Ваша сила — глибина й чуйність. Допомагають турбота про себе, відпочинок і підтримка близьких." }
  };
  function renderTemperament(r) {
    var x = r.E, y = r.S, key = x >= 3 ? (y >= 3 ? "sang" : "chol") : (y >= 3 ? "phleg" : "mel"), t = TEMPS[key];
    var near = Math.abs(x - 3) < 0.3 || Math.abs(y - 3) < 0.3;
    var px = 20 + (x - 1) / 4 * 260, py = 20 + (5 - y) / 4 * 260;
    var svg = '<svg class="pt-circle" viewBox="0 0 300 300" role="img" aria-label="Коло темпераментів"><circle cx="150" cy="150" r="130" fill="none" stroke="var(--line)" stroke-width="2"/>' +
      '<line x1="20" y1="150" x2="280" y2="150" stroke="var(--line)"/><line x1="150" y1="20" x2="150" y2="280" stroke="var(--line)"/>' +
      '<text x="215" y="95" class="q">сангвінік</text><text x="85" y="95" class="q">флегматик</text><text x="215" y="215" class="q">холерик</text><text x="85" y="215" class="q">меланхолік</text>' +
      '<text x="150" y="14" class="ax">стабільність</text><text x="150" y="296" class="ax">чутливість</text><text x="6" y="146" class="ax l">інтроверсія</text><text x="294" y="146" class="ax r">екстраверсія</text>' +
      '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="9" class="me"/></svg>';
    return '<h2>Ваш темперамент: ' + t.name + '</h2><div class="pt-temp">' + svg + '<div><p>' + esc(t.text) + '</p>' +
      (near ? '<p class="pt-note">Ваша точка близько до межі між типами, тож у вас помітні риси і сусіднього темпераменту.</p>' : '') +
      '<p>' + esc(t.tip) + '</p>' + bar("Екстраверсія", x) + bar("Емоційна стабільність", y) + '</div></div>';
  }
  function renderRosenberg(r) {
    var t = r.total, m = 28.26, sd = 5.49, lvl = t < m - sd ? "low" : t > m + sd ? "high" : "mid";
    var text = { low: "Ваш бал нижчий, ніж у більшості учасників українського дослідження. Часом це відображає складний період, втому чи надмірну самокритику.", mid: "Ваш бал у межах, типових для більшості учасників українського дослідження.", high: "Ваш бал вищий, ніж у більшості учасників українського дослідження: ви загалом добре ставитеся до себе." }[lvl];
    return '<h2>Ваша самооцінка: ' + t + ' з 40</h2>' +
      '<div class="pt-scale"><div class="pt-track wide"><span style="width:' + Math.round((t - 10) / 30 * 100) + '%"></span><i style="left:' + Math.round((m - 10) / 30 * 100) + '%" title="Середній бал в українському дослідженні"></i></div><div class="pt-scale-lbl"><span>10</span><span>середнє в Україні ≈ 28</span><span>40</span></div></div>' +
      '<p>' + esc(text) + '</p>' +
      (lvl === "low" ? '<p>Що може допомогти: помічати власні досягнення, навіть дрібні; ставитися до себе так, як до близького друга; обговорити свої думки з людьми, яким довіряєте. Якщо почуття власної непотрібності тримається довго або заважає жити — варто звернутися до психолога.</p>' : '') +
      '<p class="pt-note">Дуже висока самооцінка сама собою не гарантує успіху, а середня — цілком здорова. Важливіше, щоб ставлення до себе було стійким і реалістичним.</p>';
  }
  function renderSwls(r) {
    var t = r.total, bands = [[31, "Дуже високий рівень задоволеності", "Ви дуже задоволені своїм життям і відчуваєте, що воно складається добре. Це не означає відсутність цілей — розвиток часто і є частиною задоволення."],
      [26, "Високий рівень задоволеності", "Ви задоволені своїм життям: у важливих сферах усе загалом гаразд, хоча щось завжди можна покращити."],
      [21, "Середній рівень", "Ви загалом задоволені, але бачите сфери, які хотіли б змінити. Такий результат — найпоширеніший серед людей у розвинених країнах."],
      [20, "Нейтральний рівень", "Ви приблизно однаково задоволені й незадоволені. Корисно подумати, які сфери тягнуть оцінку вниз."],
      [15, "Трохи нижче середнього", "У кількох важливих сферах є труднощі. Часто це пов'язано з тимчасовими подіями; варто подумати, що можна змінити."],
      [10, "Низький рівень задоволеності", "Ви суттєво незадоволені своїм життям. Якщо це триває довго, корисно поговорити з близькими або фахівцем."],
      [5, "Дуже низький рівень задоволеності", "Ви дуже незадоволені життям. Це може бути пов'язано з важкою подією або з тривалими труднощами — підтримка близьких і психолога тут справді допомагає."]];
    var b = bands.find(function (x) { return t >= x[0]; });
    return '<h2>Ваш бал: ' + t + ' з 35</h2><div class="pt-scale"><div class="pt-track wide"><span style="width:' + Math.round((t - 5) / 30 * 100) + '%"></span></div><div class="pt-scale-lbl"><span>5</span><span>20 — нейтрально</span><span>35</span></div></div>' +
      '<h3>' + b[1] + '</h3><p>' + esc(b[2]) + '</p><p class="pt-note">Межі рівнів — за інтерпретацією авторів шкали (Павот і Дінер).</p>';
  }

  /* ---------- pages ---------- */
  function saved(id) { var a = PSY.ptests.get(id); return a; }
  function renderList(el) {
    stop();
    el.innerHTML = '<div class="page-head"><span class="tile tone-violet tile-lg">' + PSY.icon("mask") + '</span><div><h1>Психологічні тести</h1>' +
      '<p>Науково перевірені опитувальники для самопізнання: риси особистості, темперамент, самооцінка, задоволеність життям — і тест логічного мислення.</p></div></div>' +
      '<div class="callout note"><p><strong>Важливо.</strong> Ці тести допомагають краще зрозуміти себе, але не ставлять діагнозів і не замінюють консультації психолога. Відповіді й результати зберігаються лише у вашому браузері (або у вашому обліковому записі, якщо ви ввійшли).</p></div>' +
      '<div class="g-grid">' + TESTS.map(function (t) {
        var s = saved(t.id);
        return '<a class="g-card" href="#/ptest/' + t.id + '"><div class="g-card-top"><span class="tile tone-' + t.tone + '">' + PSY.icon(t.icon) + '</span>' +
          (s ? '<span class="g-best">' + PSY.icon("check") + 'пройдено</span>' : '<span class="g-new">' + t.items().length + ' питань · ' + t.minutes + ' хв</span>') + '</div>' +
          '<h3>' + esc(t.title) + '</h3><p>' + esc(t.short) + '</p></a>';
      }).join("") +
      '<a class="g-card" href="#/game/logictest"><div class="g-card-top"><span class="tile tone-rose">' + PSY.icon("bulb") + '</span><span class="g-new">24 завдання · ~15 хв</span></div>' +
      '<h3>Тест логічного мислення</h3><p>Матриці, числові ряди й логічні висновки з оцінкою відносно віку. Це не IQ-тест: справжній IQ вимірюють лише стандартизованими тестами з психологом.</p></a>' +
      '</div><p class="pt-why">Чому тут немає тестів на акцентуації характеру та IQ? Популярний опитувальник акцентуацій Леонгарда–Шмішека в наукових перевірках показав ненадійні шкали, а справжні IQ-тести захищені авторським правом і проводяться тільки фахівцем. Ми додаємо лише інструменти з доведеною надійністю.</p>';
  }

  function renderTest(el, id) {
    var t = find(id); if (!t) return false;
    stop();
    var s = saved(id);
    el.innerHTML = '<div class="g-page pt-page"><a class="ghost-btn sm g-back" href="#/ptests">' + PSY.icon("arrowLeft") + 'Усі тести</a>' +
      '<div class="g-head"><span class="tile tone-' + t.tone + ' tile-lg">' + PSY.icon(t.icon) + '</span><div><h1>' + esc(t.title) + '</h1><div class="g-tags"><span>' + t.items().length + ' питань</span><span>≈ ' + t.minutes + ' хв</span></div></div></div>' +
      '<div class="g-stage" id="ptStage"></div></div>';
    var st = el.querySelector("#ptStage");
    if (s && s.result && !draft(t)) showResult(t, st, s.result, s.ts); else intro(t, st);
    return true;
  }
  function intro(t, st) {
    stop();
    var dr = draft(t);
    st.innerHTML = '<div class="pt-intro"><p>' + esc(t.about) + '</p><h3>Як відповідати</h3><p>' + esc(t.instr) + '</p>' +
      '<ul class="pt-notes">' + t.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join("") + '</ul>' +
      (dr ? '<div class="g-actions"><button class="primary-btn" id="ptResume">' + PSY.icon("arrowRight") + 'Продовжити з питання ' + (dr.i + 1) + '</button><button class="ghost-btn" id="ptStart">' + PSY.icon("refresh") + 'Почати спочатку</button></div>'
        : '<button class="primary-btn" id="ptStart">' + PSY.icon("arrowRight") + 'Почати тест</button>') + sources(t) + '</div>';
    st.querySelector("#ptStart").addEventListener("click", function () { keepDraft(t, 0); run(t, st); });
    if (dr) st.querySelector("#ptResume").addEventListener("click", function () { run(t, st, draft(t)); });
  }
  function sources(t) {
    return '<div class="pt-sources"><b>Джерела:</b><ul>' + t.sources.map(function (s) { return '<li><a href="' + esc(s[1]) + '" target="_blank" rel="noopener noreferrer">' + esc(s[0]) + '</a></li>'; }).join("") + '</ul></div>';
  }
  /* answers of an unfinished test, kept for this browser session (leaving the page does not lose them) */
  function draftKey(t) { return "psy.ptDraft." + t.id; }
  function draft(t) { try { var d = JSON.parse(sessionStorage.getItem(draftKey(t))); return d && Array.isArray(d.ans) && d.i > 0 && d.i < t.items().length ? d : null; } catch (e) { return null; } }
  function keepDraft(t, i, ans) { try { if (i > 0) sessionStorage.setItem(draftKey(t), JSON.stringify({ i: i, ans: ans })); else sessionStorage.removeItem(draftKey(t)); } catch (e) { } }
  function run(t, st, resume) {
    stop();
    var items = t.items(), ans = resume ? resume.ans.slice() : [], i = resume ? resume.i : 0, shownAt = 0;
    function show() {
      var it = items[i]; shownAt = Date.now(); keepDraft(t, i, ans);
      st.innerHTML = '<div class="pt-q"><div class="pt-progress"><span style="width:' + Math.round(i / items.length * 100) + '%"></span></div>' +
        '<div class="g-row"><span>Питання ' + (i + 1) + ' з ' + items.length + '</span>' + (i ? '<button class="link-btn" id="ptBack">' + PSY.icon("arrowLeft") + 'Назад</button>' : '<span></span>') + '</div>' +
        '<p class="pt-stmt">' + esc(it.t) + '</p><div class="pt-opts n' + t.scale.length + '">' + t.scale.map(function (lbl, k) {
          return '<button class="pt-opt' + (ans[i] === k + 1 ? " on" : "") + '" data-v="' + (k + 1) + '"><b>' + (k + 1) + '</b><span>' + esc(lbl) + '</span></button>';
        }).join("") + '</div></div>';
      each(st.querySelectorAll(".pt-opt"), function (b) { b.addEventListener("click", function () { choose(+b.getAttribute("data-v")); }); });
      var back = st.querySelector("#ptBack"); if (back) back.addEventListener("click", function () { i--; show(); });
    }
    function choose(v) {
      if (Date.now() - shownAt < 300) return;          // the second click of a double click
      ans[i] = v; i++;
      if (i < items.length) show();
      else { keepDraft(t, 0); var r = t.score(items, ans); var ts = Date.now(); PSY.ptests.save(t.id, r, ts); showResult(t, st, r, ts); }
    }
    stop();
    keyHandler = function (e) { var v = parseInt(e.key, 10); if (v >= 1 && v <= t.scale.length && st.querySelector(".pt-opt")) { e.preventDefault(); if (!e.repeat) choose(v); } };
    document.addEventListener("keydown", keyHandler);
    show();
  }
  function showResult(t, st, r, ts) {
    stop();
    st.innerHTML = '<div class="pt-result">' + t.render(r) +
      (ts ? '<p class="pt-date">Пройдено ' + new Date(ts).toLocaleDateString("uk-UA", { day: "numeric", month: "long", year: "numeric" }) + '</p>' : '') +
      '<div class="callout note"><p><strong>Пам\'ятайте.</strong> Результат самоопитувальника залежить від того, як ви бачите себе сьогодні. Це не діагноз і не «вирок»: використовуйте його як привід поміркувати.</p></div>' +
      '<div class="g-actions"><button class="primary-btn" id="ptAgain">' + PSY.icon("refresh") + 'Пройти ще раз</button><a class="ghost-btn" href="#/ptests">' + PSY.icon("mask") + 'Інші тести</a></div>' +
      sources(t) + '</div>';
    st.querySelector("#ptAgain").addEventListener("click", function () { run(t, st); });
  }

  PSY.PTests = { list: TESTS, renderList: renderList, renderTest: renderTest, stop: stop };
})();
