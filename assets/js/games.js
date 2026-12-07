/* PsyAtlas — mini games built on classic psychology tasks. The player picks an age group: it sets the difficulty
   (speed, length, size) and the reference values used for the verdict after each game. Reference values are rough
   guides for these games, not test norms. Best results are kept per game and age group (PSY.games). */
window.PSY = window.PSY || {};
(function () {
  "use strict";
  var cleanups = [];
  function later(fn, ms) { var t = setTimeout(fn, ms); cleanups.push(function () { clearTimeout(t); }); return t; }
  function onKey(fn) { document.addEventListener("keydown", fn); cleanups.push(function () { document.removeEventListener("keydown", fn); }); }
  function stop() { cleanups.splice(0).forEach(function (f) { try { f(); } catch (e) { } }); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function mean(a) { return a.length ? a.reduce(function (s, x) { return s + x; }, 0) / a.length : 0; }
  function now() { return performance.now(); }
  function tap(el, fn) { el.addEventListener("pointerdown", function (e) { if (e.button > 0) return; e.preventDefault(); fn(e); }); }
  function plural(n, f1, f2, f5) { var a = Math.abs(n) % 100, b = a % 10; if (a > 10 && a < 20) return f5; if (b > 1 && b < 5) return f2; if (b === 1) return f1; return f5; }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }

  /* ---------- age groups ---------- */
  var AGES = [
    { id: "6-8", label: "6–8 років", short: "6–8" },
    { id: "9-12", label: "9–12 років", short: "9–12" },
    { id: "13-17", label: "13–17 років", short: "13–17" },
    { id: "18-39", label: "18–39 років", short: "18–39" },
    { id: "40-59", label: "40–59 років", short: "40–59" },
    { id: "60+", label: "60 років і старше", short: "60+" }
  ];
  function ageIndex() { var id = PSY.settings.get("gameAge", "18-39"), i = AGES.findIndex(function (a) { return a.id === id; }); return i < 0 ? 3 : i; }
  function age() { return AGES[ageIndex()]; }
  function byAge(list) { return list[ageIndex()]; }
  function key(g) { return g.id + "@" + age().id; }

  var SKILL = { attention: "Увага", memory: "Пам'ять", reaction: "Реакція", control: "Самоконтроль", logic: "Логіка", thinking: "Мислення" };
  var CAVEAT = "Орієнтири приблизні й складені для цих ігор — це не психологічний тест і не діагноз. На результат впливають пристрій, втома, настрій і досвід гри.";
  var TIPS_SLEEP = "Грайте, коли виспалися й не втомлені: недосип сповільнює реакцію і погіршує увагу та пам'ять.";

  var GAMES = [
    {
      id: "reaction", title: "Реакція", icon: "bolt", tone: "peach", skills: ["reaction"], better: "low",
      short: "Тисніть, щойно поле стане зеленим. Скільки мілісекунд вам потрібно?",
      how: function (p) { return ["Натисніть на поле, щоб почати раунд.", "Чекайте, поки воно стане зеленим, і одразу тисніть (мишкою, пальцем або пробілом).", "Натиснули раніше — раунд повториться. Усього " + p.rounds + " раундів, рахується середній час."]; },
      params: function () { return { rounds: byAge([8, 10, 10, 10, 10, 8]) }; },
      norm: function () { return byAge([[420, 560], [360, 460], [300, 380], [290, 370], [320, 410], [370, 480]]); },
      tips: ["Сядьте зручно, тримайте палець над кнопкою або клавішею і дивіться в центр поля.", "Користуйтеся пробілом на клавіатурі або тапом — миша й тачпад додають затримку.", TIPS_SLEEP, "Зробіть кілька пробних спроб як розминку: реакція покращується після «розігріву».", "Регулярний рух і спорт, де треба швидко реагувати (настільний теніс, бадмінтон), тренують швидкість реакції."],
      note: "Браузер і екран додають близько 30–80 мс затримки, тож на різних пристроях результати трохи відрізняються.",
      science: "Це завдання на просту реакцію: від появи сигналу до руху. У молодих дорослих вона зазвичай триває приблизно 200–300 мс, у дітей і з віком — довше; її сповільнюють втома й недосип.",
      article: ["zagalna", "brain", "Мозок і нервова система"], fmt: function (v) { return v + " мс"; }, run: runReaction
    },
    {
      id: "gonogo", title: "Стоп-сигнал", icon: "stop", tone: "rose", skills: ["control", "attention"], better: "high",
      short: "Тисніть на зелене коло і стримайтеся, коли з'являється червоне.",
      how: function (p) { return ["Посередині з'являються кола.", "Зелене — якнайшвидше натисніть (мишкою, пальцем або пробілом).", "Червоне — нічого не робіть. " + p.trials + " кіл. Точність — це середнє з двох частин: скільки зелених ви натиснули і на скількох червоних стрималися."]; },
      params: function () { return { trials: byAge([30, 40, 40, 40, 40, 36]), window: byAge([1150, 950, 800, 800, 850, 1000]) }; },
      norm: function () { return byAge([[80, 66], [84, 72], [88, 77], [89, 78], [88, 77], [86, 75]]); },
      tips: ["Не поспішайте натиснути «про всяк випадок»: краще на мить довше подивитися на колір.", "Тримайте погляд у центрі, де з'являються кола, а не на кнопці.", "Якщо часто пропускаєте зелене — тримайте палець прямо над клавішею, щоб рух був коротшим.", TIPS_SLEEP],
      science: "Завдання Go/No-Go перевіряє гальмівний контроль — уміння зупинити звичну дію. Це одна з виконавчих функцій, за які багато в чому відповідає префронтальна кора; у дітей вона ще дозріває.",
      article: ["zagalna", "attention", "Увага"], fmt: function (v) { return v + "%"; }, run: runGoNoGo
    },
    {
      id: "stroop", title: "Колір і слово", icon: "palette", tone: "violet", skills: ["attention", "control"], better: "high",
      short: "Назвіть колір, яким написане слово, а не саме слово. Ефект Струпа.",
      how: function (p) { return ["На екрані — назва кольору, надрукована якимось кольором.", "Оберіть колір ФАРБИ, а не те, що написано (або клавішами 1–4).", "У вас " + p.seconds + " секунд. Рахуються правильні відповіді."]; },
      params: function () { return { seconds: byAge([45, 60, 60, 60, 60, 60]), incongruent: byAge([0.45, 0.55, 0.6, 0.6, 0.6, 0.55]) }; },
      norm: function () { return byAge([[16, 10], [26, 18], [38, 28], [44, 32], [40, 30], [32, 24]]); },
      tips: ["Дивіться не на слово, а на його «фарбу» — можна трохи примружитися, щоб читати важче.", "Подумки називайте колір, а не читайте: «зелене… синє…».", "Тримайте пальці на клавішах 1–4, щоб не шукати кнопки очима.", "Спершу добийтеся точності, швидкість прийде сама."],
      science: "Читання у дорослих автоматичне, тому слово «заважає» назвати колір. Класичний ефект Струпа показує, як контрольована увага бореться з автоматичною обробкою. У дітей, які щойно навчилися читати, ефект слабший.",
      article: ["zagalna", "attention", "Увага"], fmt: function (v) { return v + " " + plural(v, "правильна", "правильні", "правильних"); }, run: runStroop
    },
    {
      id: "schulte", title: "Таблиця Шульте", icon: "grid", tone: "blue", skills: ["attention"], better: "low",
      short: "Знайдіть числа по порядку якнайшвидше — кілька таблиць поспіль.",
      how: function (p) { return ["У таблиці " + p.size + "×" + p.size + " перемішані числа 1–" + p.size * p.size + ".", "Натискайте їх по порядку: 1, 2, 3…", "Усього " + p.tables + " " + plural(p.tables, "таблиця", "таблиці", "таблиць") + ". Рахується середній час на одну таблицю."]; },
      params: function () { return { size: byAge([4, 5, 5, 5, 5, 5]), tables: byAge([2, 3, 3, 3, 3, 3]) }; },
      norm: function () { return byAge([[30, 45], [40, 55], [32, 45], [30, 42], [35, 48], [42, 58]]).map(function (x) { return x * 10; }); },
      tips: ["Дивіться в центр таблиці й намагайтеся бачити її всю периферійним зором, а не «бігати» очима.", "Поки шукаєте число, вже запам'ятайте, де приблизно лежить наступне.", "Не переводьте погляд на «Знайдіть»: тримайте порядок у голові.", "Кілька таблиць щодня протягом тижня помітно прискорюють пошук."],
      science: "Таблиці Шульте тренують зоровий пошук і стійкість уваги: потрібно швидко переводити погляд і не збиватися з послідовності.",
      article: ["zagalna", "attention", "Увага"], fmt: function (v) { return (v / 10).toFixed(1) + " с"; }, run: runSchulte
    },
    {
      id: "corsi", title: "Послідовність", icon: "pulse", tone: "mint", skills: ["memory"], better: "high",
      short: "Запам'ятайте, у якому порядку спалахують квадрати, і повторіть.",
      how: function (p) { return ["Квадрати по черзі спалахують — починаємо з " + p.start + ".", "Потім натисніть ті самі квадрати в тому самому порядку.", "Щоразу послідовність довшає на один. Дві помилки на одній довжині — кінець."]; },
      params: function () { return { start: byAge([2, 2, 3, 3, 3, 2]), flash: byAge([850, 750, 650, 600, 650, 800]) }; },
      norm: function () { return byAge([[4, 3], [5, 4], [6, 5], [6, 5], [6, 5], [5, 4]]); },
      tips: ["Подумки «малюйте» лінію, що з'єднує квадрати: форму запам'ятати легше, ніж окремі точки.", "Називайте позиції про себе: «верх-ліво, центр, низ…».", "Не поспішайте повторювати — коротка пауза допомагає згадати весь шлях.", TIPS_SLEEP],
      science: "Завдання за мотивами блоків Корсі — класичної перевірки зорово-просторової робочої пам'яті. Більшість дорослих утримує приблизно 5–6 позицій, діти — менше.",
      article: ["zagalna", "memory", "Пам'ять"], fmt: function (v) { return v + " " + plural(v, "крок", "кроки", "кроків"); }, run: runCorsi
    },
    {
      id: "digits", title: "Ряд цифр", icon: "hash", tone: "blue", skills: ["memory"], better: "high",
      short: "Запам'ятайте ряд цифр і введіть його. Скільки цифр утримаєте?",
      how: function (p) { return ["Цифри з'являються по одній — починаємо з " + p.start + ".", "Потім введіть увесь ряд у тому самому порядку.", "Ряд щоразу довшає на одну цифру. Дві помилки на одній довжині — кінець."]; },
      params: function () { return { start: byAge([2, 3, 3, 3, 3, 3]), show: byAge([1200, 1000, 900, 850, 900, 1100]) }; },
      norm: function () { return byAge([[5, 4], [6, 5], [7, 6], [7, 6], [7, 5], [6, 5]]); },
      tips: ["Групуйте цифри по 2–3, як номер телефону: «47-91-3» запам'ятати легше, ніж сім окремих цифр.", "Проговорюйте цифри про себе в ритмі, поки вони з'являються.", "Шукайте знайомі числа: рік, номер будинку, вік.", TIPS_SLEEP],
      science: "Обсяг пам'яті на цифри — один із найстаріших тестів короткочасної пам'яті. Дорослі зазвичай утримують 6–7 цифр у прямому порядку, діти 6–8 років — близько 4–5.",
      article: ["zagalna", "memory", "Пам'ять"], fmt: function (v) { return v + " " + plural(v, "цифра", "цифри", "цифр"); }, run: runDigits
    },
    {
      id: "pairs", title: "Пари", icon: "layers", tone: "peach", skills: ["memory", "attention"], better: "low",
      short: "Відкривайте картки й знаходьте однакові пари за якомога менше ходів.",
      how: function (p) { return [p.pairs * 2 + " карток лежать сорочкою догори.", "Відкрийте дві: однакові залишаються відкритими, різні закриваються.", "Рахуються ходи — менше означає краще (найменше можливе — " + p.pairs + ")."]; },
      params: function () { return { pairs: byAge([6, 8, 10, 10, 10, 8]) }; },
      norm: function (p) { return [Math.round(p.pairs * 1.7), Math.round(p.pairs * 2.3)]; },
      tips: ["Відкриваючи картку, подумки називайте її і місце: «сонце — другий ряд зліва».", "Спершу відкривайте нові картки, а не ті, що вже бачили, — так швидше збирається «карта» поля.", "Йдіть рядами по порядку, а не навмання.", "Запам'ятовуйте пари кольорів чи форм групами по 2–3."],
      science: "Гра тренує зорову й просторову пам'ять: треба пам'ятати не лише картинку, а й місце, де вона лежала.",
      article: ["zagalna", "memory", "Пам'ять"], fmt: function (v) { return v + " " + plural(v, "хід", "ходи", "ходів"); }, run: runPairs
    },
    {
      id: "nback", title: "Крок назад", icon: "refresh", tone: "violet", skills: ["memory", "attention"], better: "high",
      short: "Тисніть «Збіг», коли літера така сама, як кілька літер тому.",
      how: function (p) { return ["Літери з'являються по одній.", p.n === 1 ? "Якщо літера така сама, як ПОПЕРЕДНЯ, — натисніть «Збіг» (або пробіл)." : "Якщо літера збігається з тією, що була ДВІ літери тому, — натисніть «Збіг» (або пробіл).", "Якщо ні — нічого не робіть. " + p.items + " " + plural(p.items, "літера", "літери", "літер") + ". Точність — це середнє з двох частин: скільки збігів ви помітили і скільки разів правильно не натиснули."]; },
      params: function () { return { n: byAge([1, 1, 2, 2, 2, 2]), items: byAge([24, 30, 30, 30, 30, 26]), pace: byAge([3000, 2800, 2500, 2500, 2700, 3000]) }; },
      norm: function () { return byAge([[83, 70], [86, 74], [81, 70], [82, 71], [79, 68], [76, 66]]); },
      tips: ["Тихо повторюйте про себе останні літери, як коротку пісеньку, і щоразу «зсувайте» її.", "Не намагайтеся пам'ятати всі літери — лише останні дві.", "Краще пропустити збіг, ніж натискати навмання: зайві натискання теж знижують точність.", TIPS_SLEEP],
      science: "Завдання n-back — класична перевірка робочої пам'яті: треба весь час оновлювати в голові короткий ряд і порівнювати з ним нове. Для дітей тут спрощений варіант — 1 крок назад.",
      article: ["zagalna", "memory", "Пам'ять"], fmt: function (v) { return v + "%"; }, run: runNBack
    },
    {
      id: "series", title: "Числові ряди", icon: "timeline", tone: "mint", skills: ["logic", "thinking"], better: "high",
      short: "Знайдіть правило і продовжте ряд чисел.",
      how: function (p) { return ["Ви бачите ряд чисел, складений за якимось правилом.", "Оберіть число, яке має бути наступним.", p.rounds + " завдань; після кожного видно правило."]; },
      params: function () { return { rounds: byAge([10, 12, 12, 12, 12, 10]), level: byAge([0, 1, 2, 2, 2, 1]) }; },
      norm: function (p) { return [Math.round(p.rounds * 0.8), Math.round(p.rounds * 0.6)]; },
      tips: ["Порахуйте різницю між сусідніми числами — найчастіше правило ховається саме там.", "Якщо різниці теж змінюються, порахуйте різницю різниць.", "Перевірте множення: чи не більшає кожне число в 2–3 рази?", "Подивіться на числа через одне: іноді це два ряди, перемішані між собою.", "Не вгадуйте: перевірте знайдене правило на всіх числах ряду."],
      science: "Продовження рядів — класичне завдання на індуктивне мислення: з кількох прикладів вивести загальне правило. Схожі завдання є в багатьох тестах інтелекту.",
      article: ["zagalna", "thinking", "Мислення, рішення і творчість"], fmt: function (v) { return v + " " + plural(v, "правильна", "правильні", "правильних"); }, run: runSeries
    },
    {
      id: "matrix", title: "Матриці", icon: "grid", tone: "violet", skills: ["logic", "thinking"], better: "high",
      short: "Знайдіть фігуру, якої бракує в таблиці 3×3.",
      how: function (p) { return ["У таблиці 3×3 фігури змінюються за правилами — по рядках і стовпцях.", "Останньої клітинки бракує: оберіть, яка фігура має там бути.", p.rounds + " завдань; після кожного видно пояснення."]; },
      params: function () { return { rounds: byAge([8, 10, 10, 10, 10, 10]), attrs: byAge([1, 2, 3, 3, 3, 2]) }; },
      norm: function (p) { return [Math.round(p.rounds * 0.8), Math.round(p.rounds * 0.6)]; },
      tips: ["Розбирайте ознаки окремо: спершу форму, потім колір, потім кількість.", "Для кожної ознаки перевірте: вона однакова в рядку? у стовпці? чи в кожному рядку є всі три варіанти?", "Подивіться на третій рядок і спитайте: чого в ньому ще бракує?", "Відкиньте варіанти, що порушують хоча б одне правило."],
      science: "Завдання на матриці (за мотивами прогресивних матриць Равена) перевіряють «рухливий» інтелект — уміння бачити закономірності в новому матеріалі без опори на знання.",
      article: ["zagalna", "intelligence", "Інтелект"], fmt: function (v) { return v + " " + plural(v, "правильна", "правильні", "правильних"); }, run: runMatrix
    },
    {
      id: "logic", title: "Висновки", icon: "scales", tone: "blue", skills: ["logic", "thinking"], better: "high",
      short: "Хто вищий? Що випливає з умов? Задачі на логічні висновки.",
      how: function (p) { return ["Прочитайте умову уважно.", "Оберіть відповідь, яка ТОЧНО випливає з умови, — а не ту, що здається правдоподібною.", p.rounds + " задач; після кожної видно пояснення."]; },
      params: function () { return { rounds: byAge([8, 10, 10, 10, 10, 10]), level: byAge([0, 1, 2, 2, 2, 1]) }; },
      norm: function (p) { return [Math.round(p.rounds * 0.8), Math.round(p.rounds * 0.6)]; },
      tips: ["Не покладайтеся на життєвий досвід: оцінюйте лише те, що сказано в умові.", "У задачах «хто вищий» намалюйте подумки (або на папері) драбинку й розставте людей.", "Пам'ятайте: з «якщо А, то Б» і «Б» не випливає «А» — Б могло статися з іншої причини.", "Шукайте приклад, де умови правдиві, а висновок — ні: якщо він є, висновок не обов'язковий."],
      science: "Дедуктивні висновки — частина логічного мислення. Люди часто помиляються, бо оцінюють правдоподібність висновку, а не логіку; це добре вивчене упередження переконань.",
      article: ["zagalna", "thinking", "Мислення, рішення і творчість"], fmt: function (v) { return v + " " + plural(v, "правильна", "правильні", "правильних"); }, run: runLogic
    },
    {
      id: "hanoi", title: "Ханойська вежа", icon: "stairs", tone: "peach", skills: ["thinking", "logic"], better: "low",
      short: "Перенесіть вежу на інший стрижень за найменшу кількість ходів.",
      how: function (p) { return ["На лівому стрижні — вежа з " + p.disks + " дисків.", "Перенесіть її на правий: за хід береться лише верхній диск, і більший не можна класти на менший.", "Натисніть стрижень, щоб узяти диск, потім інший — щоб покласти. Найменше можливе — " + (Math.pow(2, p.disks) - 1) + " ходів."]; },
      params: function () { return { disks: byAge([3, 3, 4, 4, 4, 3]) }; },
      norm: function (p) { var m = Math.pow(2, p.disks) - 1; return [m + 2, Math.round(m * 1.6)]; },
      tips: ["Думайте від кінця: щоб покласти найбільший диск направо, усі менші мають бути на середньому стрижні.", "Розбийте задачу: спершу перенесіть менші диски, потім найбільший, потім знову менші.", "Найменший диск ходить через хід і завжди в одному напрямку по колу.", "Перед ходом прогляньте 2–3 кроки наперед."],
      science: "Ханойська вежа — класичне завдання на планування: треба розбити ціль на підцілі й тримати план у робочій пам'яті. Її використовують психологи для оцінки виконавчих функцій.",
      article: ["zagalna", "thinking", "Мислення, рішення і творчість"], fmt: function (v) { return v + " " + plural(v, "хід", "ходи", "ходів"); }, run: runHanoi
    }
  ];
  GAMES.push({
    id: "logictest", hidden: true, title: "Тест логічного мислення", icon: "bulb", tone: "rose", skills: ["logic", "thinking"], better: "high",
    short: "Матриці, числові ряди й логічні висновки — 24 завдання.",
    how: function (p) { return ["У тесті " + p.rounds + " " + plural(p.rounds, "завдання", "завдання", "завдань") + " трьох видів: фігури в таблиці 3×3, продовження числових рядів і логічні висновки.", "Оберіть одну відповідь; повернутися назад не можна. Пояснення всіх помилок — у кінці.", "Час не обмежений, але працюйте зосереджено, без підказок і калькулятора."]; },
    params: function () { return { rounds: 24, level: byAge([0, 1, 2, 2, 2, 1]), attrs: byAge([1, 2, 3, 3, 3, 2]), review: true }; },
    norm: function (p) { return [Math.round(p.rounds * 0.75), Math.round(p.rounds * 0.5)]; },
    tips: ["У матрицях розбирайте ознаки окремо: форму, колір, кількість — і для кожної шукайте правило в рядку чи стовпці.", "У числових рядах порахуйте різниці між сусідніми числами, а потім — різниці різниць; перевірте множення.", "У логічних задачах оцінюйте лише те, що сказано в умові, і шукайте приклад, де умови правдиві, а висновок — ні.", "Тренуйтеся в іграх «Матриці», «Числові ряди» та «Висновки»: там після кожного завдання є пояснення.", TIPS_SLEEP],
    note: "Це тест сайту, складений із завдань, подібних до тих, що використовують у тестах інтелекту. Він не стандартизований, тож не дає числа IQ — лише орієнтир для порівняння з собою.",
    science: "Завдання на матриці, ряди й висновки перевіряють «рухливий» інтелект — уміння бачити закономірності й міркувати в новій ситуації. Справжній IQ вимірюють стандартизованими тестами (наприклад, шкалами Векслера) з психологом.",
    article: ["zagalna", "intelligence", "Інтелект"], fmt: function (v) { return v + " з 24"; }, run: runLogicTest
  });
  function find(id) { return GAMES.find(function (g) { return g.id === id; }); }

  /* ---------- verdict ---------- */
  function verdict(g, p, value, norm) {
    var n = norm || g.norm(p), good = n[0], ok = n[1], low = g.better === "low";
    var level = low ? (value <= good ? "great" : value <= ok ? "ok" : "low") : (value >= good ? "great" : value >= ok ? "ok" : "low");
    var ref = low ? "до " + g.fmt(good) + " — дуже добре, до " + g.fmt(ok) + " — звичайно" : "від " + g.fmt(good) + " — дуже добре, від " + g.fmt(ok) + " — звичайно";
    return { level: level, ref: ref };
  }

  /* ---------- pages ---------- */
  function ageChips() {
    return '<div class="g-age"><span>Хто грає:</span>' + AGES.map(function (a, i) {
      return '<button class="cf' + (i === ageIndex() ? " on" : "") + '" data-age="' + a.id + '">' + a.short + '</button>';
    }).join("") + '</div>';
  }
  function bindAge(el, again) {
    each(el.querySelectorAll("[data-age]"), function (b) {
      b.addEventListener("click", function () { PSY.settings.set("gameAge", b.getAttribute("data-age")); again(); });
    });
  }
  function renderList(el) {
    var chips = '<div class="g-filter"><button class="cf cf-all on" data-s="">Усі</button>' +
      Object.keys(SKILL).map(function (k) { return '<button class="cf" data-s="' + k + '">' + SKILL[k] + '</button>'; }).join("") + '</div>';
    el.innerHTML = '<div class="page-head"><span class="tile tone-rose tile-lg">' + PSY.icon("gamepad") + '</span><div><h1>Ігри для уваги, пам\'яті й мислення</h1>' +
      '<p>' + GAMES.filter(function (g) { return !g.hidden; }).length + ' ігор на основі класичних психологічних завдань. Оберіть вік — від нього залежать складність і орієнтири для оцінки результату.</p></div></div>' +
      ageChips() +
      '<div class="callout note g-note"><p><strong>Чесно про користь.</strong> Ігри добре тренують саме те, у що ви граєте, і допомагають на власні очі побачити, як працюють увага, пам\'ять і мислення. Але дослідження не підтверджують, що такі вправи помітно підвищують загальний інтелект чи пам\'ять у повсякденному житті — для цього важливіші сон, рух, навчання і спілкування.</p></div>' +
      chips + '<div class="g-grid">' + GAMES.filter(function (g) { return !g.hidden; }).map(function (g) {
        var r = PSY.games.get(key(g));
        return '<a class="g-card" href="#/game/' + g.id + '" data-skills="' + g.skills.join(" ") + '"><div class="g-card-top"><span class="tile tone-' + g.tone + '">' + PSY.icon(g.icon) + '</span>' +
          (r && r.best != null ? '<span class="g-best" title="Найкращий результат для віку ' + esc(age().label) + '">' + PSY.icon("trophy") + esc(g.fmt(r.best)) + '</span>' : '<span class="g-new">ще не грали</span>') + '</div>' +
          '<h3>' + esc(g.title) + '</h3><p>' + esc(g.short) + '</p><div class="g-tags">' + g.skills.map(function (s) { return '<span>' + SKILL[s] + '</span>'; }).join("") + '</div></a>';
      }).join("") + '</div>';
    bindAge(el, function () { renderList(el); });
    each(el.querySelectorAll(".g-filter .cf"), function (b) {
      b.addEventListener("click", function () {
        var s = b.getAttribute("data-s");
        each(el.querySelectorAll(".g-filter .cf"), function (x) { x.classList.toggle("on", x === b); });
        each(el.querySelectorAll(".g-card"), function (c) { c.hidden = !!s && c.getAttribute("data-skills").split(" ").indexOf(s) < 0; });
      });
    });
  }

  function renderGame(el, id) {
    var g = find(id); if (!g) return false;
    stop();
    var r = PSY.games.get(key(g));
    el.innerHTML = '<div class="g-page"><a class="ghost-btn sm g-back" href="#/games">' + PSY.icon("arrowLeft") + 'Усі ігри</a>' +
      '<div class="g-head"><span class="tile tone-' + g.tone + ' tile-lg">' + PSY.icon(g.icon) + '</span><div><h1>' + esc(g.title) + '</h1><div class="g-tags">' +
      g.skills.map(function (s) { return '<span>' + SKILL[s] + '</span>'; }).join("") + '</div></div>' +
      '<div class="g-score"><small>Найкраще (' + esc(age().short) + ')</small><b id="gBest">' + (r && r.best != null ? esc(g.fmt(r.best)) : "—") + '</b></div></div>' +
      '<div class="g-stage" id="gStage"></div>' +
      '<details class="g-science"><summary>' + PSY.icon("bulb") + 'Що це тренує</summary><p>' + esc(g.science) + '</p>' +
      '<a href="#/a/' + g.article[0] + '/' + g.article[1] + '">Детальніше у статті «' + esc(g.article[2]) + '»' + PSY.icon("arrowRight") + '</a></details></div>';
    intro(g, el.querySelector("#gStage"), el);
    return true;
  }

  function intro(g, st, page) {
    stop();
    var p = g.params();
    st.innerHTML = '<div class="g-intro">' + ageChips() + '<h2>Як грати</h2><ol>' + g.how(p).map(function (h) { return '<li>' + esc(h) + '</li>'; }).join("") + '</ol>' +
      '<button class="primary-btn" id="gStart">' + PSY.icon("arrowRight") + 'Почати</button></div>';
    bindAge(st, function () { renderGame(page, g.id); });
    st.querySelector("#gStart").addEventListener("click", function () { play(g, st); });
  }
  function play(g, st) {
    stop();
    st.innerHTML = "";
    var p = g.params(), at = { key: key(g), age: age(), norm: g.norm(p) };
    g.run(st, p, function (res) { result(g, p, st, res, at); });
  }
  function result(g, p, st, res, at) {
    stop();
    var rec = PSY.games.record(at.key, res.value, g.better);
    var best = document.getElementById("gBest"); if (best) best.textContent = g.fmt(rec.best);
    var v = verdict(g, p, res.value, at.norm);
    var head = { great: ["great", "smile", "Чудовий результат!"], ok: ["ok", "check", "Усе добре — звичайний результат."], low: ["low", "bulb", "Можна краще — і це нормально."] }[v.level];
    var tips = v.level === "low" ? g.tips : v.level === "ok" ? g.tips.slice(0, 2) : [];
    st.innerHTML = '<div class="g-result">' + (rec.record && rec.plays > 1 ? '<div class="g-record">' + PSY.icon("trophy") + 'Новий рекорд!</div>' : '') +
      '<div class="g-big">' + esc(g.fmt(res.value)) + '</div>' +
      '<ul class="g-lines">' + (res.lines || []).map(function (l) { return '<li>' + l + '</li>'; }).join("") + '</ul>' +
      '<div class="g-verdict ' + head[0] + '"><div class="g-v-head">' + PSY.icon(head[1]) + '<b>' + head[2] + '</b></div>' +
      '<p>Для віку ' + esc(at.age.label) + ' орієнтир: ' + esc(v.ref) + '.</p>' +
      (tips.length ? '<p class="g-v-sub">' + (v.level === "low" ? "Як покращити результат:" : "Щоб стало ще краще:") + '</p><ul>' + tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("") + '</ul>' : '<p>Так тримати! Спробуйте побити свій рекорд або зіграйте в іншу гру.</p>') +
      (g.note ? '<p class="g-v-note">' + esc(g.note) + '</p>' : '') +
      (res.extra || '') +
      '<p class="g-v-note">' + esc(CAVEAT) + '</p></div>' +
      '<div class="g-actions"><button class="primary-btn" id="gAgain">' + PSY.icon("refresh") + 'Ще раз</button><a class="ghost-btn" href="#/games">' + PSY.icon("gamepad") + 'Інші ігри</a></div></div>';
    st.querySelector("#gAgain").addEventListener("click", function () { play(g, st); });
  }

  /* ---------- reaction & attention games ---------- */
  function runReaction(st, p, done) {
    var rounds = p.rounds, times = [], state = "idle", t0 = 0, timer = 0;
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
          done({ value: avg, lines: ["Середній час: <b>" + avg + " мс</b>", "Найшвидша спроба: <b>" + Math.min.apply(null, times) + " мс</b>, найповільніша: " + Math.max.apply(null, times) + " мс"] });
        } else show("done", rt + " мс", "натисніть для раунду " + (times.length + 1) + " з " + rounds);
      }
    }
    tap(box, press);
    onKey(function (e) { if (e.code === "Space" || e.key === "Enter") { e.preventDefault(); press(); } });
  }

  function runGoNoGo(st, p, done) {
    var n = p.trials, noGo = Math.round(n * 0.25), trials = shuffle(Array.apply(null, Array(n)).map(function (_, i) { return i < n - noGo ? "go" : "no"; }));
    var i = -1, cur = null, t0 = 0, answered = false, hits = [], misses = 0, fa = 0, cr = 0;
    st.innerHTML = '<div class="g-arena" id="gArena"><div class="g-count" id="gCount">1 / ' + n + '</div><div class="g-fix">+</div><div class="g-circle" id="gCircle" hidden></div></div>' +
      '<p class="g-hint">Зелене — тисни · червоне — стоп</p>';
    var arena = st.querySelector("#gArena"), circle = st.querySelector("#gCircle"), count = st.querySelector("#gCount");
    function flash(ok) { arena.classList.remove("ok", "bad"); void arena.offsetWidth; arena.classList.add(ok ? "ok" : "bad"); }
    function next() {
      i++;
      if (i >= n) {
        var acc = Math.round(((hits.length / Math.max(1, n - noGo)) + (cr / Math.max(1, noGo))) / 2 * 100), rt = Math.round(mean(hits));
        done({ value: acc, lines: ["Точність: <b>" + acc + "%</b>", "Середній час на зелене: <b>" + (rt || "—") + " мс</b>", "Пропущено зелених: " + misses + " · натиснуто на червоне: " + fa + " з " + noGo] });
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
        }, p.window);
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

  function runStroop(st, p, done) {
    var C = [["червоний", "#f87171"], ["синій", "#60a5fa"], ["зелений", "#4ade80"], ["жовтий", "#facc15"]];
    var dur = p.seconds * 1000, start = now(), correct = 0, wrong = 0, cur = null, t0 = 0, rtc = [], rti = [];
    st.innerHTML = '<div class="g-timebar"><span id="gTime"></span></div><div class="g-stroop" id="gWord"></div>' +
      '<div class="g-choices">' + C.map(function (c, k) { return '<button class="g-choice" data-k="' + k + '"><i style="background:' + c[1] + '"></i>' + c[0] + '<kbd>' + (k + 1) + '</kbd></button>'; }).join("") + '</div>' +
      '<p class="g-hint" id="gStat">Правильно: 0</p>';
    var word = st.querySelector("#gWord"), bar = st.querySelector("#gTime"), stat = st.querySelector("#gStat");
    function next() {
      var w = Math.floor(Math.random() * 4), ink = Math.random() < p.incongruent ? (w + 1 + Math.floor(Math.random() * 3)) % 4 : w;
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
    each(st.querySelectorAll(".g-choice"), function (b) { tap(b, function () { answer(+b.getAttribute("data-k")); }); });
    onKey(function (e) { var k = "1234".indexOf(e.key); if (k >= 0) { e.preventDefault(); answer(k); } });
    var iv = setInterval(function () {
      var left = Math.max(0, dur - (now() - start)); bar.style.width = (left / dur * 100) + "%";
      if (!left) {
        clearInterval(iv); cur = null;
        var diff = rtc.length && rti.length ? Math.round(mean(rti) - mean(rtc)) : null, acc = correct + wrong ? Math.round(correct / (correct + wrong) * 100) : 0;
        done({ value: correct, lines: ["Правильних відповідей: <b>" + correct + "</b> · помилок: " + wrong + " (точність " + acc + "%)",
          diff != null && diff > 0 ? "Коли слово й колір не збігалися, ви відповідали в середньому на <b>" + diff + " мс</b> повільніше — це і є ефект Струпа." : ""].filter(Boolean) });
      }
    }, 100);
    cleanups.push(function () { clearInterval(iv); });
    next();
  }

  function runSchulte(st, p, done) {
    var size = p.size, total = size * size, table = 0, times = [], mistakes = 0;
    function newTable() {
      var nums = shuffle(Array.apply(null, Array(total)).map(function (_, i) { return i + 1; })), want = 1, start = 0;
      st.innerHTML = '<div class="g-row"><span>Таблиця ' + (table + 1) + ' з ' + p.tables + ' · знайдіть: <b id="gWant">1</b></span><span id="gClock">0.0 с</span></div>' +
        '<div class="g-schulte" style="grid-template-columns:repeat(' + size + ',1fr)">' + nums.map(function (n) { return '<button data-n="' + n + '">' + n + '</button>'; }).join("") + '</div>' +
        '<p class="g-hint">Час піде з першого натискання</p>';
      var wantEl = st.querySelector("#gWant"), clock = st.querySelector("#gClock");
      var iv = setInterval(function () { if (start) clock.textContent = ((now() - start) / 1000).toFixed(1) + " с"; }, 100);
      cleanups.push(function () { clearInterval(iv); });
      each(st.querySelectorAll(".g-schulte button"), function (b) {
        tap(b, function () {
          if (!start) start = now();
          var n = +b.getAttribute("data-n");
          if (n === want) {
            b.classList.add("found"); want++;
            if (want > total) {
              clearInterval(iv); times.push((now() - start) / 1000); table++;
              if (table >= p.tables) {
                var avg = Math.round(mean(times) * 10);
                done({ value: avg, lines: ["Середній час на таблицю: <b>" + (avg / 10).toFixed(1) + " с</b>", "Таблиці: " + times.map(function (t) { return t.toFixed(1) + " с"; }).join(" · "), "Помилок: " + mistakes] });
              } else { st.innerHTML = '<div class="g-between"><b>' + times[times.length - 1].toFixed(1) + ' с</b><span>Наступна таблиця…</span></div>'; later(newTable, 1200); }
            } else wantEl.textContent = want;
          } else { mistakes++; b.classList.remove("miss"); void b.offsetWidth; b.classList.add("miss"); }
        });
      });
    }
    newTable();
  }

  /* ---------- memory games ---------- */
  function runCorsi(st, p, done) {
    var len = p.start, fails = 0, best = 0, seq = [], pos = 0, input = false, gap = p.flash + 300;
    st.innerHTML = '<div class="g-row"><span id="gMsg">Дивіться уважно…</span><span>Довжина: <b id="gLen">' + len + '</b></span></div><div class="g-corsi">' +
      Array.apply(null, Array(9)).map(function (_, i) { return '<button data-i="' + i + '" aria-label="Квадрат ' + (i + 1) + '"></button>'; }).join("") + '</div>';
    var cells = st.querySelectorAll(".g-corsi button"), msg = st.querySelector("#gMsg"), lenEl = st.querySelector("#gLen");
    function light(i, ms, cls) { cells[i].classList.add(cls || "lit"); later(function () { cells[i].classList.remove(cls || "lit"); }, ms); }
    function round() {
      input = false; pos = 0; lenEl.textContent = len; msg.textContent = "Дивіться уважно…";
      seq = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, len);
      seq.forEach(function (c, k) { later(function () { light(c, p.flash); }, 700 + k * gap); });
      later(function () { input = true; msg.textContent = "Повторіть послідовність"; }, 700 + len * gap);
    }
    function finish() { done({ value: best, lines: ["Найдовша повторена послідовність: <b>" + best + "</b>"] }); }
    each(cells, function (b) {
      tap(b, function () {
        if (!input) return;
        var i = +b.getAttribute("data-i");
        if (i === seq[pos]) {
          light(i, 250, "ok"); pos++;
          if (pos === seq.length) {
            input = false; best = len; fails = 0; msg.textContent = "Правильно!";
            if (len >= 9) { later(finish, 600); return; }
            len++; later(round, 900);
          }
        } else {
          light(i, 400, "bad"); input = false; fails++;
          if (fails >= 2) { later(finish, 600); return; }
          msg.textContent = "Помилка — ще одна спроба цієї ж довжини"; later(round, 1200);
        }
      });
    });
    round();
  }

  function runDigits(st, p, done) {
    var len = p.start, fails = 0, best = 0, seq = "";
    st.innerHTML = '<div class="g-row"><span id="gMsg">Запам\'ятовуйте…</span><span>Цифр: <b id="gLen">' + len + '</b></span></div><div class="g-digit" id="gShow"></div>' +
      '<form class="g-input" id="gForm" hidden><input id="gIn" inputmode="numeric" autocomplete="off" pattern="[0-9]*" aria-label="Ряд цифр"><button class="primary-btn" type="submit">Готово</button></form>';
    var show = st.querySelector("#gShow"), form = st.querySelector("#gForm"), inp = st.querySelector("#gIn"), msg = st.querySelector("#gMsg"), lenEl = st.querySelector("#gLen");
    function round() {
      lenEl.textContent = len; msg.textContent = "Запам'ятовуйте…"; form.hidden = true; show.hidden = false; show.textContent = "";
      seq = ""; var last = -1;
      for (var k = 0; k < len; k++) { var d; do { d = Math.floor(Math.random() * 10); } while (d === last); last = d; seq += d; }
      seq.split("").forEach(function (d, k) {
        later(function () { show.textContent = d; show.classList.add("on"); }, 600 + k * p.show);
        later(function () { show.classList.remove("on"); show.textContent = ""; }, 600 + k * p.show + p.show * 0.75);
      });
      later(function () { show.hidden = true; form.hidden = false; inp.value = ""; inp.focus(); msg.textContent = "Введіть ряд"; }, 600 + len * p.show);
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = inp.value.replace(/\D/g, ""); form.hidden = true; show.hidden = false;
      if (v === seq) { best = len; fails = 0; show.textContent = "✓"; msg.textContent = "Правильно!"; len++; later(round, 900); }
      else {
        fails++; show.textContent = seq; msg.textContent = "Було: " + seq;
        if (fails >= 2) later(function () { done({ value: best, lines: ["Найдовший правильний ряд: <b>" + best + "</b> " + plural(best, "цифра", "цифри", "цифр")] }); }, 1300);
        else later(round, 1500);
      }
    });
    round();
  }

  function runPairs(st, p, done) {
    var all = ["brain", "heart", "puzzle", "bulb", "star", "leaf", "sun", "moon", "kite", "rocket", "seed", "palette"];
    var icons = shuffle(all).slice(0, p.pairs), deck = shuffle(icons.concat(icons)), open = [], moves = 0, found = 0, start = now(), lock = false;
    var cols = p.pairs * 2 === 20 ? 5 : 4;
    st.innerHTML = '<div class="g-row"><span>Ходів: <b id="gMoves">0</b></span><span>Пар: <b id="gFound">0</b> / ' + p.pairs + '</span></div>' +
      '<div class="g-pairs" style="grid-template-columns:repeat(' + cols + ',1fr);max-width:' + (cols * 105) + 'px">' +
      deck.map(function (ic, i) { return '<button data-i="' + i + '" aria-label="Картка"><span class="g-face">' + PSY.icon(ic) + '</span></button>'; }).join("") + '</div>';
    var cards = st.querySelectorAll(".g-pairs button"), mEl = st.querySelector("#gMoves"), fEl = st.querySelector("#gFound");
    each(cards, function (b) {
      tap(b, function () {
        var i = +b.getAttribute("data-i");
        if (lock || b.classList.contains("up")) return;
        b.classList.add("up"); open.push(i);
        if (open.length === 2) {
          moves++; mEl.textContent = moves;
          var a = open[0], c = open[1]; open = [];
          if (deck[a] === deck[c]) {
            cards[a].classList.add("done"); cards[c].classList.add("done"); found++; fEl.textContent = found;
            if (found === p.pairs) later(function () {
              done({ value: moves, lines: ["Ходів: <b>" + moves + "</b> (найменше можливе — " + p.pairs + ")", "Час: " + Math.round((now() - start) / 1000) + " с"] });
            }, 500);
          } else { lock = true; later(function () { cards[a].classList.remove("up"); cards[c].classList.remove("up"); lock = false; }, 800); }
        }
      });
    });
  }

  function runNBack(st, p, done) {
    var L = "АБВГДЕЖКЛМНП".split(""), n = p.items, back = p.n, seq = [];
    for (var k = 0; k < n; k++) {
      if (k >= back && Math.random() < 0.33) seq.push(seq[k - back]);
      else { var x; do { x = pick(L); } while ((k >= back && x === seq[k - back]) || (back === 2 && k >= 1 && x === seq[k - 1] && Math.random() < 0.5)); seq.push(x); }
    }
    var i = -1, pressed = false, hits = 0, misses = 0, fa = 0, cr = 0;
    st.innerHTML = '<div class="g-row"><span id="gCount">1 / ' + n + '</span><span>Збіг із літерою <b>' + (back === 1 ? "перед нею" : "2 кроки тому") + '</b></span></div><div class="g-letter" id="gL"></div>' +
      '<button class="primary-btn g-match" id="gMatch">Збіг <kbd>пробіл</kbd></button>';
    var Lel = st.querySelector("#gL"), btn = st.querySelector("#gMatch"), count = st.querySelector("#gCount");
    function judge() {
      if (i < back) return;
      var target = seq[i] === seq[i - back];
      if (target && pressed) hits++; else if (target) misses++; else if (pressed) fa++; else cr++;
    }
    function next() {
      judge();
      i++; pressed = false; btn.classList.remove("ok", "bad");
      if (i >= n) {
        var acc = Math.round(((hits + misses ? hits / (hits + misses) : 1) + (fa + cr ? cr / (fa + cr) : 1)) / 2 * 100);
        done({ value: acc, lines: ["Точність: <b>" + acc + "%</b>", "Знайдено збігів: " + hits + " з " + (hits + misses) + " · зайвих натискань: " + fa] });
        return;
      }
      count.textContent = (i + 1) + " / " + n;
      Lel.textContent = seq[i]; Lel.classList.add("on");
      later(function () { Lel.classList.remove("on"); Lel.textContent = ""; }, Math.min(1000, p.pace * 0.38));
      later(next, p.pace);
    }
    function press() {
      if (i < 0 || pressed) return;
      pressed = true;
      btn.classList.add(i >= back && seq[i] === seq[i - back] ? "ok" : "bad");
    }
    tap(btn, press);
    onKey(function (e) { if (e.code === "Space") { e.preventDefault(); press(); } });
    later(next, 800);
  }

  /* ---------- logic games: one question at a time with an explanation ---------- */
  function quiz(st, p, makeQ, render, done, unitWord) {
    var r = 0, correct = 0, start = now(), missed = [];
    function ask() {
      if (r >= p.rounds) {
        var sec = Math.round((now() - start) / 1000);
        var res = { value: correct, lines: ["Правильно: <b>" + correct + " з " + p.rounds + "</b>", "Час: " + (sec >= 60 ? Math.floor(sec / 60) + " хв " : "") + sec % 60 + " с"] };
        if (p.review && missed.length) res.extra = '<details class="g-review"><summary>Розбір помилок (' + missed.length + ')</summary><ol>' + missed.map(function (m) { return '<li><b>Завдання ' + m.n + '.</b> ' + esc(m.explain) + '</li>'; }).join("") + '</ol></details>';
        done(res);
        return;
      }
      var q = makeQ(r);
      st.innerHTML = '<div class="g-row"><span>' + unitWord + ' ' + (r + 1) + ' з ' + p.rounds + '</span><span>Правильно: <b>' + correct + '</b></span></div>' +
        '<div class="g-q">' + render(q) + '</div><div class="g-opts' + (q.wide ? " wide" : "") + '">' + q.options.map(function (o, k) {
          return '<button class="g-opt" data-k="' + k + '">' + (q.optHtml ? q.optHtml(o) : esc(o)) + '<kbd>' + (k + 1) + '</kbd></button>';
        }).join("") + '</div><div class="g-explain" id="gEx" hidden></div>';
      var answered = false, shownAt = now();
      function choose(k) {
        if (answered || now() - shownAt < 300) return; answered = true;
        var ok = k === q.answer; if (ok) correct++;
        if (p.review) { if (!ok) missed.push({ n: r + 1, explain: q.explain }); r++; later(ask, 120); return; }
        each(st.querySelectorAll(".g-opt"), function (b, j) { b.disabled = true; if (j === q.answer) b.classList.add("right"); else if (j === k) b.classList.add("wrong"); });
        var ex = st.querySelector("#gEx"); ex.hidden = false; ex.className = "g-explain " + (ok ? "ok" : "bad");
        ex.innerHTML = '<b>' + (ok ? "Правильно!" : "Не зовсім.") + '</b> ' + esc(q.explain) + '<button class="primary-btn" id="gNext">' + (r + 1 >= p.rounds ? "Результат" : "Далі") + PSY.icon("arrowRight") + '</button>';
        st.querySelector("#gNext").addEventListener("click", function () { r++; ask(); });
        st.querySelector("#gNext").focus();
      }
      each(st.querySelectorAll(".g-opt"), function (b) { b.addEventListener("click", function () { choose(+b.getAttribute("data-k")); }); });
      onKey(function (e) { var k = "1234".indexOf(e.key); if (k >= 0 && k < q.options.length && !answered) { e.preventDefault(); if (!e.repeat) choose(k); } });
    }
    ask();
  }
  function options(correct, wrongs) {
    var opts = [correct], seen = {}; seen[correct] = 1;
    wrongs.forEach(function (w) { if (opts.length < 4 && !seen[w] && w > 0) { seen[w] = 1; opts.push(w); } });
    var d = 1; while (opts.length < 4) { var c = correct + (opts.length % 2 ? d : -d); if (!seen[c] && c > 0) { seen[c] = 1; opts.push(c); } d++; }
    opts = shuffle(opts);
    return { options: opts, answer: opts.indexOf(correct) };
  }

  function runSeries(st, p, done) {
    function gen() {
      var L = p.level, kinds = L === 0 ? ["add", "add", "sub", "add2"] : L === 1 ? ["add", "sub", "mul", "alt", "grow", "sq"] : ["mul", "alt", "grow", "sq", "fib", "dbl", "mix", "inter"];
      var kind = pick(kinds), s = [], rule = "", a, b, k;
      switch (kind) {
        case "add": a = ri(1, L ? 30 : 10); k = ri(2, L ? 9 : 5); for (var i = 0; i < 6; i++) s.push(a + k * i); rule = "кожне число більше за попереднє на " + k; break;
        case "add2": a = ri(1, 9); k = ri(1, 3) * 2; for (i = 0; i < 6; i++) s.push(a + k * i); rule = "щоразу додаємо " + k; break;
        case "sub": k = ri(2, L ? 9 : 4); a = k * 6 + ri(1, 20); for (i = 0; i < 6; i++) s.push(a - k * i); rule = "кожне число менше за попереднє на " + k; break;
        case "mul": k = pick([2, 3]); a = ri(1, k === 2 ? 5 : 3); for (i = 0; i < 6; i++) s.push(a * Math.pow(k, i)); rule = "кожне число в " + k + " рази більше за попереднє"; break;
        case "alt": a = ri(1, 20); var x = ri(2, 6), y = ri(1, 4) + 6; s.push(a); for (i = 1; i < 6; i++) s.push(s[i - 1] + (i % 2 ? x : y)); rule = "по черзі додаємо " + x + " і " + y; break;
        case "grow": a = ri(1, 15); k = ri(1, 3); s.push(a); for (i = 1; i < 6; i++) s.push(s[i - 1] + k + i - 1); rule = "щоразу додаємо на 1 більше: +" + k + ", +" + (k + 1) + ", +" + (k + 2) + "…"; break;
        case "sq": a = ri(1, 5); for (i = 0; i < 6; i++) s.push((a + i) * (a + i)); rule = "квадрати чисел підряд: " + a + "², " + (a + 1) + "², " + (a + 2) + "²…"; break;
        case "fib": a = ri(1, 5); b = ri(1, 6); s = [a, b]; for (i = 2; i < 6; i++) s.push(s[i - 1] + s[i - 2]); rule = "кожне число — сума двох попередніх"; break;
        case "dbl": a = ri(1, 20); s.push(a); k = 1; for (i = 1; i < 6; i++) { s.push(s[i - 1] + k); k *= 2; } rule = "різниця щоразу подвоюється: +1, +2, +4, +8…"; break;
        case "mix": a = ri(1, 4); s.push(a); for (i = 1; i < 6; i++) s.push(s[i - 1] * 2 + 1); rule = "кожне наступне = попереднє × 2 + 1"; break;
        case "inter": a = ri(1, 9); b = ri(20, 40); x = ri(2, 5); y = ri(1, 3); for (i = 0; i < 6; i++) s.push(i % 2 ? b - y * ((i - 1) / 2) : a + x * (i / 2)); rule = "два ряди через одне: " + a + ", " + (a + x) + ", " + (a + 2 * x) + "… (+" + x + ") і " + b + ", " + (b - y) + "… (−" + y + ")"; break;
      }
      var ans = s[5], shown = s.slice(0, 5), lastStep = shown[4] - shown[3];
      var wr = rule.indexOf("два ряди") === 0 ? [a + 3 * x, ans - y, ans + y, b - y * 3, ans + 1] : [shown[4] + lastStep, ans + (lastStep || 1), ans - 1, shown[4] * 2, ans + 2];
      var o = options(ans, wr);
      return { shown: shown, options: o.options, answer: o.answer, explain: "Правило: " + rule + (/…$/.test(rule) ? " " : ". ") + "Отже, далі " + ans + "." };
    }
    if (p.capture) return p.capture(gen, function (q) { return '<div class="g-series">' + q.shown.map(function (x) { return '<span>' + x + '</span>'; }).join("") + '<span class="g-qmark">?</span></div>'; });
    quiz(st, p, gen, function (q) { return '<div class="g-series">' + q.shown.map(function (x) { return '<span>' + x + '</span>'; }).join("") + '<span class="g-qmark">?</span></div>'; }, done, "Завдання");
  }

  var SHAPES = ["circle", "square", "triangle"], COLORS = ["#8fb3ff", "#f5a3b8", "#7fd1c7"], CNAMES = ["синій", "рожевий", "бірюзовий"], SNAMES = ["коло", "квадрат", "трикутник"];
  function figSvg(f) {
    var w = 84, h = 64, n = f.count + 1, step = w / (n + 1), out = "";
    for (var i = 0; i < n; i++) {
      var cx = step * (i + 1), cy = h / 2, r = n === 3 ? 11 : 13, c = COLORS[f.color];
      if (f.shape === 0) out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + c + '"/>';
      else if (f.shape === 1) out += '<rect x="' + (cx - r) + '" y="' + (cy - r) + '" width="' + 2 * r + '" height="' + 2 * r + '" rx="3" fill="' + c + '"/>';
      else out += '<path d="M' + cx + ' ' + (cy - r - 1) + 'L' + (cx + r + 1) + ' ' + (cy + r) + 'L' + (cx - r - 1) + ' ' + (cy + r) + 'Z" fill="' + c + '"/>';
    }
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' + out + '</svg>';
  }
  function runMatrix(st, p, done) {
    function gen() {
      var attrs = ["shape", "color", "count"], vary = shuffle(attrs).slice(0, p.attrs), rules = {}, fixed = {}, perm = {};
      attrs.forEach(function (a) {
        perm[a] = shuffle([0, 1, 2]);
        if (vary.indexOf(a) < 0) { fixed[a] = ri(0, 2); return; }
        rules[a] = a === "count" ? pick(["col", "row", "latin"]) : pick(["row", "col", "latin"]);
      });
      if (p.attrs >= 2 && vary.every(function (a) { return rules[a] === rules[vary[0]] && rules[a] !== "latin"; })) rules[vary[1]] = rules[vary[0]] === "row" ? "col" : "row";
      function val(a, r, c) {
        if (fixed[a] != null) return fixed[a];
        var R = rules[a]; return perm[a][R === "row" ? r : R === "col" ? c : (r + c) % 3];
      }
      function cell(r, c) { return { shape: val("shape", r, c), color: val("color", r, c), count: val("count", r, c) }; }
      var grid = [], r, c; for (r = 0; r < 3; r++) for (c = 0; c < 3; c++) grid.push(cell(r, c));
      var ans = grid[8], opts = [ans], keyOf = function (f) { return f.shape + "-" + f.color + "-" + f.count; }, seen = {}; seen[keyOf(ans)] = 1;
      var tries = 0;
      while (opts.length < 4 && tries++ < 50) {
        var f = { shape: ans.shape, color: ans.color, count: ans.count }, a = pick(tries < 20 ? vary : attrs);
        f[a] = (f[a] + ri(1, 2)) % 3;
        if (!seen[keyOf(f)]) { seen[keyOf(f)] = 1; opts.push(f); }
      }
      opts = shuffle(opts);
      var names = { shape: "форма", color: "колір", count: "кількість" }, words = {
        row: "однакова в кожному рядку", col: "однакова в кожному стовпці", latin: "у кожному рядку й стовпці трапляється по одному разу кожен варіант"
      };
      var explain = vary.map(function (a) { return names[a] + " — " + words[rules[a]]; }).join("; ") + ". Тому в порожній клітинці: " +
        SNAMES[ans.shape] + ", " + CNAMES[ans.color] + ", " + (ans.count + 1) + " шт.";
      return { grid: grid, options: opts, answer: opts.indexOf(ans), explain: explain.charAt(0).toUpperCase() + explain.slice(1), optHtml: figSvg, wide: true };
    }
    var renderM = function (q) { return '<div class="g-matrix">' + q.grid.map(function (f, i) { return '<div class="g-cell' + (i === 8 ? " g-blank" : "") + '">' + (i === 8 ? "?" : figSvg(f)) + '</div>'; }).join("") + '</div>'; };
    if (p.capture) return p.capture(gen, renderM);
    quiz(st, p, gen, function (q) {
      return '<div class="g-matrix">' + q.grid.map(function (f, i) { return '<div class="g-cell' + (i === 8 ? " g-blank" : "") + '">' + (i === 8 ? "?" : figSvg(f)) + '</div>'; }).join("") + '</div>';
    }, done, "Завдання");
  }

  var NAMES = ["Оля", "Марко", "Ірина", "Тарас", "Соня", "Денис", "Віра", "Остап", "Ліза", "Богдан"];
  var REL = [
    { more: "вищий", moreF: "вища", top: "найвищий", topF: "найвища", bottom: "найнижчий", bottomF: "найнижча" },
    { more: "старший", moreF: "старша", top: "найстарший", topF: "найстарша", bottom: "наймолодший", bottomF: "наймолодша" },
    { more: "швидший", moreF: "швидша", top: "найшвидший", topF: "найшвидша", bottom: "найповільніший", bottomF: "найповільніша" }
  ];
  var FEM = { "Оля": 1, "Ірина": 1, "Соня": 1, "Віра": 1, "Ліза": 1 };
  var ACC = { "Оля": "Олю", "Марко": "Марка", "Ірина": "Ірину", "Тарас": "Тараса", "Соня": "Соню", "Денис": "Дениса", "Віра": "Віру", "Остап": "Остапа", "Ліза": "Лізу", "Богдан": "Богдана" };
  /* conditional rules: R = the rule, P/Q = facts, NP/NQ = their negations (all whole sentences) */
  var PQ = [
    { R: "Якщо йде дощ, то асфальт мокрий", P: "Йде дощ", Q: "Асфальт мокрий", NP: "Дощу немає", NQ: "Асфальт сухий" },
    { R: "Якщо натиснути вимикач, то лампа світить", P: "Вимикач натиснули", Q: "Лампа світить", NP: "Вимикач не натискали", NQ: "Лампа не світить" },
    { R: "Якщо Ніна виграє турнір, то отримає кубок", P: "Ніна виграла турнір", Q: "Ніна отримала кубок", NP: "Ніна не виграла турнір", NQ: "Ніна не отримала кубка", name: true },
    { R: "Якщо завести будильник, то він задзвонить зранку", P: "Будильник завели", Q: "Будильник задзвонив зранку", NP: "Будильник не заводили", NQ: "Будильник зранку не задзвонив" }
  ];
  function lc(t) { return t.charAt(0).toLowerCase() + t.slice(1); }
  var CONDS = [
    { kind: "if", valid: true, given: "P", concl: "Q", why: "правило прямо каже, що так буде" },
    { kind: "if", valid: false, given: "Q", concl: "P", why: "це могло статися і з іншої причини: з «якщо А, то Б» і «Б» не випливає «А»" },
    { kind: "if", valid: true, given: "NQ", concl: "NP", why: "якби перша умова виконалася, був би й наслідок; наслідку немає — отже, і умови не було" },
    { kind: "if", valid: false, given: "NP", concl: "NQ", why: "наслідок може статися і без цієї умови" },
    { kind: "set", valid: true, text: "Усі {A} — {B}. Усі {B} — {C}. Чи правда, що всі {A} — {C}?", why: "якщо всі {A} входять до {B.g}, а всі {B} — до {C.g}, то й усі {A} входять до {C.g}" },
    { kind: "set", valid: false, text: "Усі {A} — {B}. Деякі {B} — {C}. Чи правда, що деякі {A} — {C}?", why: "ті {B}, які є {C.i}, можуть бути зовсім не {A.i} — з умов це не випливає" },
    { kind: "set", valid: false, text: "Серед {A.g} немає {B.g}. Деякі {B} — {C}. Чи правда, що серед {A.g} немає {C.g}?", why: "деякі {A} можуть бути {C.i} — тими, що не є {B.i}" }
  ];
  /* [називний, родовий, орудний] множини; вигадані слова відмінюються як звичайні */
  var WORDS = [
    [["блімки", "блімок", "блімками"], ["зорки", "зорок", "зорками"], ["тапи", "тапів", "тапами"]],
    [["горобці", "горобців", "горобцями"], ["птахи", "птахів", "птахами"], ["тварини", "тварин", "тваринами"]],
    [["флюби", "флюбів", "флюбами"], ["граки", "граків", "граками"], ["мімзи", "мімз", "мімзами"]],
    [["троянди", "троянд", "трояндами"], ["квіти", "квітів", "квітами"], ["рослини", "рослин", "рослинами"]],
    [["вульки", "вульок", "вульками"], ["пеструни", "пеструнів", "пеструнами"], ["дріми", "дрімів", "дрімами"]]
  ];
  function runLogic(st, p, done) {
    function order() {
      var n = p.level === 0 ? 3 : pick([3, 4]), people = shuffle(NAMES).slice(0, n), rel = pick(REL);
      var facts = [], i; for (i = 0; i < n - 1; i++) facts.push(people[i] + " " + (FEM[people[i]] ? rel.moreF : rel.more) + " за " + ACC[people[i + 1]]);
      var askTop = Math.random() < 0.5, ans = askTop ? people[0] : people[n - 1];
      return { text: shuffle(facts).join(". ") + ". Хто " + (askTop ? rel.top : rel.bottom) + "?", options: shuffle(people), ansName: ans,
        explain: "Розставте всіх по черзі: " + people.join(" → ") + ". Отже, " + (askTop ? (FEM[ans] ? rel.topF : rel.top) : (FEM[ans] ? rel.bottomF : rel.bottom)) + " — " + ans + "." };
    }
    function cond() {
      var pool = p.level === 1 ? CONDS.slice(0, 4) : CONDS, c = pick(pool), opts = ["Так, це точно випливає", "Не обов'язково"], text, why;
      if (c.kind === "if") {
        var pq = pick(PQ);
        text = pq.R + ". " + pq[c.given] + ". Чи можна зробити висновок, що " + (pq.name ? pq[c.concl] : lc(pq[c.concl])) + "?";
        why = c.why;
      } else {
        var w = pick(WORDS);
        var fill = function (t) { return t.replace(/\{([ABC])(?:\.([gi]))?\}/g, function (_, L, f) { return w["ABC".indexOf(L)][f === "g" ? 1 : f === "i" ? 2 : 0]; }); };
        text = fill(c.text); why = fill(c.why);
      }
      return { text: text, options: opts, answer: c.valid ? 0 : 1, explain: (c.valid ? "Випливає: " : "Не випливає: ") + why + "." };
    }
    function gen(r) {
      var q = p.level === 0 || (r % 2 === 0) ? order() : cond();
      if (q.ansName) q.answer = q.options.indexOf(q.ansName);
      return q;
    }
    if (p.capture) return p.capture(gen, function (q) { return '<p class="g-text">' + esc(q.text) + '</p>'; });
    quiz(st, p, gen, function (q) { return '<p class="g-text">' + esc(q.text) + '</p>'; }, done, "Задача");
  }

  function runHanoi(st, p, done) {
    var n = p.disks, pegs = [[], [], []], held = null, moves = 0, min = Math.pow(2, n) - 1, start = now(), i, finished = false;
    for (i = n; i >= 1; i--) pegs[0].push(i);
    st.innerHTML = '<div class="g-row"><span>Ходів: <b id="gMoves">0</b> (найменше — ' + min + ')</span><button class="ghost-btn sm" id="gReset">' + PSY.icon("refresh") + 'Почати спочатку</button></div>' +
      '<div class="g-hanoi" id="gH"></div><p class="g-hint" id="gHint">Натисніть стрижень, щоб узяти верхній диск</p>';
    var H = st.querySelector("#gH"), hint = st.querySelector("#gHint"), mEl = st.querySelector("#gMoves");
    function draw() {
      H.innerHTML = pegs.map(function (peg, k) {
        return '<button class="g-peg' + (held === k ? " held" : "") + '" data-k="' + k + '" aria-label="Стрижень ' + (k + 1) + '"><span class="g-rod"></span>' +
          peg.map(function (d, j) { return '<span class="g-disk d' + d + (held === k && j === peg.length - 1 ? " up" : "") + '" style="width:' + (30 + d * (60 / n)) + '%"></span>'; }).join("") + '</button>';
      }).join("");
      each(H.querySelectorAll(".g-peg"), function (b) { tap(b, function () { click(+b.getAttribute("data-k")); }); });
    }
    function click(k) {
      if (finished) return;
      if (held === null) { if (pegs[k].length) { held = k; hint.textContent = "Тепер натисніть стрижень, куди покласти диск"; } }
      else if (held === k) { held = null; hint.textContent = "Натисніть стрижень, щоб узяти верхній диск"; }
      else {
        var d = pegs[held][pegs[held].length - 1], top = pegs[k][pegs[k].length - 1];
        if (top && top < d) { hint.textContent = "Більший диск не можна класти на менший"; H.classList.remove("bad"); void H.offsetWidth; H.classList.add("bad"); held = null; }
        else { pegs[k].push(pegs[held].pop()); held = null; moves++; mEl.textContent = moves; hint.textContent = "Натисніть стрижень, щоб узяти верхній диск"; }
      }
      draw();
      if (pegs[2].length === n) {
        finished = true;
        var m = moves, sec = Math.round((now() - start) / 1000);
        later(function () { done({ value: m, lines: ["Ходів: <b>" + m + "</b> (найменше можливе — " + min + ")", "Час: " + sec + " с"] }); }, 400);
      }
    }
    st.querySelector("#gReset").addEventListener("click", function () { if (finished) return; pegs = [[], [], []]; for (var j = n; j >= 1; j--) pegs[0].push(j); held = null; moves = 0; mEl.textContent = 0; start = now(); draw(); });
    onKey(function (e) { var k = "123".indexOf(e.key); if (k >= 0) { e.preventDefault(); click(k); } });
    draw();
  }

  /* the logic test mixes the three logic games (their generators below are reused through small adapters) */
  function runLogicTest(st, p, done) {
    var kinds = shuffle([].concat(Array(8).fill("matrix"), Array(8).fill("series"), Array(8).fill("logic")));
    var capture = {};
    ["matrix", "series", "logic"].forEach(function (k) {
      var fake = { querySelector: function () { return null; } };
      capture[k] = null;
      var runner = { matrix: runMatrix, series: runSeries, logic: runLogic }[k];
      runner(fake, { rounds: 0, level: p.level, attrs: p.attrs, capture: function (gen, render) { capture[k] = { gen: gen, render: render }; } }, function () { });
    });
    var names = { matrix: "Матриця", series: "Числовий ряд", logic: "Висновок" };
    quiz(st, p, function (r) { var q = capture[kinds[r]].gen(r); q.kind = kinds[r]; return q; },
      function (q) { return '<div class="g-kind">' + names[q.kind] + '</div>' + capture[q.kind].render(q); }, done, "Завдання");
  }

  PSY.Games = { list: GAMES, renderList: renderList, renderGame: renderGame, stop: stop, skills: SKILL, ages: AGES };
})();
