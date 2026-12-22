/* PsyAtlas — site map. Sections -> subsections -> articles.
   To add a section: add an object to PSY.sections with articles listed by id;
   each article lives in content/<section id>/<article id>.js. */
window.PSY = window.PSY || {};
/* Bump after editing articles so browsers reload them. */
PSY.contentVersion = 15;
PSY.sections = [
  {
    id: "zagalna",
    title: "Загальна психологія",
    icon: "brain",
    tagline: "Як працює психіка: мозок, відчуття і сприйняття, увага, пам'ять, мислення, научіння, мотивація та емоції.",
    groups: [
      {
        id: "vstup",
        title: "Вступ до психології",
        icon: "columns",
        about: "Що таке психологія, як вона виникла і на якій «залізній» основі тримається психіка — мозку та нервовій системі.",
        articles: [
          { id: "what-is-psychology", title: "Що таке психологія", icon: "book" },
          { id: "history", title: "Історія психології: головні школи", icon: "columns" },
          { id: "brain", title: "Мозок і нервова система", icon: "neuron" }
        ]
      },
      {
        id: "piznannya",
        title: "Пізнавальні процеси",
        icon: "eye",
        about: "Як ми отримуємо інформацію про світ, обираємо головне, запам'ятовуємо, міркуємо й говоримо.",
        articles: [
          { id: "sensation", title: "Відчуття: як органи чуття ловлять світ", icon: "wave" },
          { id: "perception", title: "Сприйняття: як мозок складає картину", icon: "eye" },
          { id: "attention", title: "Увага", icon: "target" },
          { id: "memory", title: "Пам'ять", icon: "layers" },
          { id: "thinking", title: "Мислення, рішення і творчість", icon: "bulb" },
          { id: "language", title: "Мова і мовлення", icon: "chat" },
          { id: "intelligence", title: "Інтелект", icon: "puzzle" }
        ]
      },
      {
        id: "svidomist",
        title: "Свідомість і сон",
        icon: "moon",
        about: "Що таке свідомість, які бувають її стани і навіщо нам сон.",
        articles: [
          { id: "consciousness", title: "Свідомість і її стани", icon: "sun" },
          { id: "sleep", title: "Сон і сновидіння", icon: "moon" }
        ]
      },
      {
        id: "nauchinnya",
        title: "Научіння",
        icon: "bell",
        about: "Як досвід змінює поведінку: асоціації, наслідки вчинків і навчання через спостереження.",
        articles: [
          { id: "classical", title: "Класичне обумовлення", icon: "bell" },
          { id: "operant", title: "Оперантне научіння", icon: "star" },
          { id: "observational", title: "Научіння через спостереження", icon: "people" }
        ]
      },
      {
        id: "motyvatsiya",
        title: "Мотивація, емоції і стрес",
        icon: "smile",
        about: "Що спонукає нас діяти, звідки беруться емоції і як організм реагує на навантаження.",
        articles: [
          { id: "motivation", title: "Мотивація", icon: "rocket" },
          { id: "emotions", title: "Емоції", icon: "smile" },
          { id: "stress", title: "Стрес і як із ним впоратися", icon: "bolt" }
        ]
      }
    ]
  },
  {
    id: "vikova",
    title: "Вікова психологія",
    icon: "growth",
    tagline: "Як людина змінюється від народження до старості: тіло, мислення, почуття і стосунки.",
    groups: [
      {
        id: "osnovy",
        title: "Основи",
        icon: "compass",
        about: "Що вивчає вікова психологія, як вчені досліджують розвиток і на які періоди ділять життя.",
        articles: [
          { id: "intro", title: "Що вивчає вікова психологія", icon: "book" },
          { id: "methods", title: "Як вчені досліджують розвиток", icon: "microscope" },
          { id: "periods", title: "Періоди життя і вікові кризи", icon: "timeline" }
        ]
      },
      {
        id: "teorii",
        title: "Теорії розвитку",
        icon: "bulb",
        about: "Головні теорії, які пояснюють, як і чому ми розвиваємося.",
        articles: [
          { id: "piaget", title: "Жан Піаже: розвиток мислення", icon: "puzzle" },
          { id: "vygotsky", title: "Лев Виготський: розвиток через спілкування", icon: "hands" },
          { id: "erikson", title: "Ерік Еріксон: вісім стадій життя", icon: "stairs" },
          { id: "attachment", title: "Теорія прихильності", icon: "heart" },
          { id: "moral", title: "Моральний розвиток", icon: "scales" },
          { id: "ecological", title: "Екологічна теорія та інші підходи", icon: "circles" }
        ]
      },
      {
        id: "dytynstvo",
        title: "Дитинство",
        icon: "kite",
        about: "Від зачаття до 12 років: найшвидші зміни в житті людини.",
        articles: [
          { id: "prenatal", title: "Пренатальний розвиток і народження", icon: "seed" },
          { id: "infancy", title: "Немовля: перший рік", icon: "baby" },
          { id: "toddler", title: "Раннє дитинство: 1–3 роки", icon: "blocks" },
          { id: "preschool", title: "Дошкільний вік: 3–6 років", icon: "palette" },
          { id: "school-age", title: "Молодший шкільний вік: 6–12 років", icon: "backpack" }
        ]
      },
      {
        id: "pidlitky",
        title: "Підлітковий вік",
        icon: "spark",
        about: "Від 12 до 18 років: дорослішання тіла, мозку і пошук себе.",
        articles: [
          { id: "teen-body-brain", title: "Підліток: тіло і мозок", icon: "brain" },
          { id: "teen-identity", title: "Підліток: ідентичність і стосунки", icon: "mask" }
        ]
      },
      {
        id: "doroslist",
        title: "Дорослість і старіння",
        icon: "tree",
        about: "Рання, середня і пізня дорослість, а також завершення життя.",
        articles: [
          { id: "early-adult", title: "Рання дорослість: 18–40 років", icon: "rocket" },
          { id: "middle-adult", title: "Середня дорослість: 40–65 років", icon: "hourglass" },
          { id: "late-adult", title: "Пізня дорослість: 65+", icon: "sun" },
          { id: "death-grief", title: "Втрата, горе і завершення життя", icon: "leaf" }
        ]
      }
    ]
  },
  {
    id: "socialna",
    title: "Соціальна психологія",
    icon: "people",
    tagline: "Як люди впливають одне на одного: пояснення чужої поведінки, установки, конформізм, групи, стосунки, допомога, агресія, упередження і культура.",
    groups: [
      {
        id: "s-myslennya",
        title: "Соціальне мислення",
        icon: "bulb",
        about: "Як ми пояснюємо поведінку інших і чому ситуація важить більше, ніж здається; що таке установки і як вони змінюються.",
        articles: [
          { id: "social-intro", title: "Що вивчає соціальна психологія", icon: "people" },
          { id: "attribution", title: "Як ми пояснюємо поведінку інших", icon: "eye" },
          { id: "attitudes", title: "Установки і когнітивний дисонанс", icon: "compass" }
        ]
      },
      {
        id: "s-vplyv",
        title: "Соціальний вплив",
        icon: "chat",
        about: "Як нас переконують, чому ми погоджуємося з більшістю і підкоряємося авторитету, що відбувається з людиною в групі.",
        articles: [
          { id: "persuasion", title: "Переконання і вплив", icon: "chat" },
          { id: "conformity", title: "Конформізм і підкорення", icon: "user" },
          { id: "groups", title: "Людина в групі", icon: "circles" }
        ]
      },
      {
        id: "s-stosunky",
        title: "Стосунки між людьми",
        icon: "heart",
        about: "Що зближує людей, чому ми допомагаємо або проходимо повз і звідки береться агресія.",
        articles: [
          { id: "attraction", title: "Симпатія, дружба і кохання", icon: "heart" },
          { id: "prosocial", title: "Допомога, альтруїзм і байдужість", icon: "hands" },
          { id: "aggression", title: "Агресія", icon: "bolt" }
        ]
      },
      {
        id: "s-suspilstvo",
        title: "Групи і суспільство",
        icon: "columns",
        about: "Стереотипи й упередження, конфлікти між групами і шляхи до співпраці, вплив культури і норм на поведінку.",
        articles: [
          { id: "prejudice", title: "Стереотипи, упередження і дискримінація", icon: "scales" },
          { id: "conflict", title: "Конфлікт і співпраця", icon: "puzzle" },
          { id: "culture", title: "Культура, норми і поведінка", icon: "tree" }
        ]
      }
    ]
  },
  {
    id: "osobystist",
    title: "Психологія особистості",
    icon: "mask",
    tagline: "Чим люди відрізняються одне від одного: великі теорії особистості, риси і «Велика п'ятірка», гени і темперамент, самооцінка, самоконтроль і сильні сторони.",
    groups: [
      {
        id: "o-osnovy",
        title: "Основи",
        icon: "user",
        about: "Що таке особистість, які підходи до неї існують і як її вимірюють — від анкет до проєктивних тестів.",
        articles: [
          { id: "personality-intro", title: "Що таке особистість", icon: "user" },
          { id: "assessment", title: "Як вимірюють особистість", icon: "note" }
        ]
      },
      {
        id: "o-teorii",
        title: "Класичні теорії",
        icon: "columns",
        about: "Фрейд і його послідовники, гуманістичний і соціально-когнітивний погляди: що вони пропонували і що з цього підтвердили дослідження.",
        articles: [
          { id: "psychoanalysis", title: "Фрейд і психоаналіз", icon: "moon" },
          { id: "neo-freudians", title: "Послідовники Фрейда: Адлер, Юнг, Горні та інші", icon: "circles" },
          { id: "humanistic", title: "Гуманістичний погляд: Роджерс і Маслоу", icon: "sun" },
          { id: "social-cognitive", title: "Соціально-когнітивний погляд на особистість", icon: "spark" }
        ]
      },
      {
        id: "o-rysy",
        title: "Риси, гени і зміни",
        icon: "grid",
        about: "Риси і «Велика п'ятірка», роль генів і темпераменту, і як особистість змінюється протягом життя.",
        articles: [
          { id: "traits", title: "Риси і «Велика п'ятірка»", icon: "grid" },
          { id: "biology-personality", title: "Гени, мозок і темперамент", icon: "neuron" },
          { id: "personality-change", title: "Чи змінюється особистість", icon: "hourglass" }
        ]
      },
      {
        id: "o-ya",
        title: "Я і характер",
        icon: "star",
        about: "Я-концепція і самооцінка, самоконтроль і сила волі, сильні сторони характеру і позитивна психологія.",
        articles: [
          { id: "self-concept", title: "Я-концепція і самооцінка", icon: "mask" },
          { id: "self-control", title: "Самоконтроль і сила волі", icon: "target" },
          { id: "strengths", title: "Сильні сторони і позитивна психологія", icon: "star" }
        ]
      }
    ]
  },
  {
    id: "klinichna",
    title: "Клінічна психологія",
    icon: "pulse",
    tagline: "Психічне здоров'я і психічні розлади: як їх визначають і діагностують, тривога, депресія, травма, психози, залежності — і які методи допомоги справді працюють.",
    groups: [
      {
        id: "k-osnovy",
        title: "Основи",
        icon: "pulse",
        about: "Що таке психічний розлад і як його діагностують, що таке психічне здоров'я і коли варто звертатися по допомогу.",
        articles: [
          { id: "clinical-intro", title: "Що таке психічний розлад", icon: "book" },
          { id: "mental-health", title: "Психічне здоров'я і коли звертатися по допомогу", icon: "leaf" }
        ]
      },
      {
        id: "k-tryvoga",
        title: "Тривога, настрій і травма",
        icon: "bolt",
        about: "Тривожні розлади, ОКР, реакції на травму і ПТСР, депресія і біполярний розлад.",
        articles: [
          { id: "anxiety", title: "Тривожні розлади", icon: "bolt" },
          { id: "ocd-trauma", title: "ОКР і розлади, пов'язані з травмою", icon: "refresh" },
          { id: "mood", title: "Депресія і біполярний розлад", icon: "moon" }
        ]
      },
      {
        id: "k-rozlady",
        title: "Інші розлади",
        icon: "puzzle",
        about: "Розлади розвитку, психотичні розлади, розлади особистості, харчової поведінки і залежності.",
        articles: [
          { id: "neurodevelopmental", title: "Розлади розвитку: РДУГ, аутизм та інші", icon: "puzzle" },
          { id: "schizophrenia", title: "Шизофренія та інші психотичні розлади", icon: "eye" },
          { id: "personality-disorders", title: "Розлади особистості", icon: "mask" },
          { id: "eating", title: "Розлади харчової поведінки", icon: "drop" },
          { id: "addiction", title: "Залежності", icon: "lock" }
        ]
      },
      {
        id: "k-likuvannya",
        title: "Лікування",
        icon: "hands",
        about: "Які види психотерапії існують і що про їхню дієвість кажуть дослідження; ліки та інші біологічні методи.",
        articles: [
          { id: "psychotherapy", title: "Психотерапія: які підходи працюють", icon: "chat" },
          { id: "biomedical", title: "Ліки та інші біологічні методи", icon: "plus" }
        ]
      }
    ]
  },
  {
    id: "kryzova",
    title: "Кризова психологія",
    icon: "bell",
    tagline: "Усе про кризи: життєві переходи і несподівані удари, гострі кризи і як їх розпізнати, катастрофи, пандемії й економічні потрясіння, перша психологічна допомога, кризове втручання, турбота про себе і відновлення.",
    groups: [
      {
        id: "kr-osnovy",
        title: "Основи",
        icon: "compass",
        about: "Що таке криза і якими бувають кризи; життєві переходи і несподівані удари долі; як працює кризове втручання.",
        articles: [
          { id: "crisis-intro", title: "Що таке криза і кризова психологія", icon: "compass" },
          { id: "life-crises", title: "Життєві кризи: переходи і несподівані удари", icon: "stairs" },
          { id: "crisis-intervention", title: "Кризове втручання: як допомагають фахівці", icon: "chat" }
        ]
      },
      {
        id: "kr-gostri",
        title: "Гострі кризи",
        icon: "bolt",
        about: "Суїцидальна криза і як допомогти, травматичні події мирного часу, домашнє насильство.",
        articles: [
          { id: "suicidal-crisis", title: "Суїцидальна криза: як розпізнати і допомогти", icon: "heart" },
          { id: "acute-trauma", title: "Після травматичної події: аварії, напади, раптові втрати", icon: "pulse" },
          { id: "domestic-violence", title: "Домашнє насильство: криза за зачиненими дверима", icon: "lock" }
        ]
      },
      {
        id: "kr-kolektyvni",
        title: "Колективні кризи",
        icon: "people",
        about: "Як люди поводяться під час катастроф, пандемія як криза цілого суспільства, економічні кризи і безробіття.",
        articles: [
          { id: "disaster-behavior", title: "Як люди поводяться під час катастроф", icon: "people" },
          { id: "pandemic", title: "Пандемія як колективна криза", icon: "circles" },
          { id: "economic-crisis", title: "Економічні кризи і втрата роботи", icon: "scales" }
        ]
      },
      {
        id: "kr-dopomoga",
        title: "Допомога і відновлення",
        icon: "hands",
        about: "Перша психологічна допомога, турбота про себе в тривалій кризі, вигорання тих, хто допомагає, стійкість і посттравматичне зростання.",
        articles: [
          { id: "first-aid", title: "Перша психологічна допомога", icon: "hands" },
          { id: "self-help", title: "Як подбати про себе в тривалій кризі", icon: "leaf" },
          { id: "helpers", title: "Вигорання і вторинна травма в тих, хто допомагає", icon: "heart" },
          { id: "resilience-growth", title: "Стійкість і посттравматичне зростання", icon: "growth" }
        ]
      }
    ]
  },
  {
    id: "viyna",
    title: "Психологія війни",
    icon: "shield",
    tagline: "Як війна впливає на психіку: стрес і травма війни, втрати, бойовий стрес, ветерани і полон, діти, переселенці та інформаційна війна.",
    groups: [
      {
        id: "vn-travma",
        title: "Стрес, травма і втрати",
        icon: "drop",
        about: "Що нормально під час війни, коли реакція переростає в розлад, горе і невизначена втрата.",
        articles: [
          { id: "war-stress", title: "Стрес під час війни: що нормально", icon: "pulse" },
          { id: "trauma-war", title: "Травма війни: від реакції до розладу", icon: "drop" },
          { id: "grief-war", title: "Втрата і горе під час війни", icon: "heart" }
        ]
      },
      {
        id: "vn-viyskovi",
        title: "Військові",
        icon: "shield",
        about: "Бойовий стрес і що допомагає військовим, повернення з полону, повернення з війни і родини.",
        articles: [
          { id: "combat-stress", title: "Психологія бійця: бойовий стрес і згуртованість", icon: "shield" },
          { id: "captivity", title: "Полон і повернення з нього", icon: "lock" },
          { id: "veterans", title: "Повернення з війни: ветерани та їхні родини", icon: "user" }
        ]
      },
      {
        id: "vn-tsyvilni",
        title: "Цивільні і суспільство",
        icon: "people",
        about: "Діти під час війни, вимушене переселення, пропаганда і дезінформація.",
        articles: [
          { id: "children-war", title: "Діти і війна", icon: "baby" },
          { id: "displaced", title: "Вимушене переселення", icon: "signpost" },
          { id: "info-war", title: "Інформаційна війна: пропаганда, фейки і як не піддатися", icon: "megaphone" }
        ]
      }
    ]
  },
  {
    id: "simeyna",
    title: "Сімейна психологія",
    icon: "home",
    tagline: "Сім'я як система, пошук пари і довгі стосунки, сварки і розлучення, батьки і діти, дорослі діти, покоління і різні сім'ї.",
    groups: [
      {
        id: "sm-osnovy",
        title: "Сім'я як система",
        icon: "home",
        about: "Що таке сім'я і як вона влаштована: зв'язки між людьми, етапи життя сім'ї, ролі, правила і межі.",
        articles: [
          { id: "family-intro", title: "Що таке сім'я і сімейна психологія", icon: "home" },
          { id: "family-life-cycle", title: "Життєвий цикл сім'ї", icon: "refresh" },
          { id: "family-roles", title: "Ролі, правила і межі в сім'ї", icon: "grid" }
        ]
      },
      {
        id: "sm-para",
        title: "Пара: пошук і стосунки",
        icon: "heart",
        about: "Як люди знаходять пару, як зрозуміти, що це твоя людина, як зберегти кохання, сваритися без руйнування, пережити ревнощі, зраду і розставання.",
        articles: [
          { id: "finding-partner", title: "Як знайти свою пару", icon: "search" },
          { id: "right-partner", title: "Як зрозуміти, що це твоя людина", icon: "target" },
          { id: "love-couple", title: "Кохання в довгих стосунках", icon: "heart" },
          { id: "couple-conflict", title: "Сварки і спілкування в парі", icon: "chat" },
          { id: "jealousy-infidelity", title: "Ревнощі, довіра і зрада", icon: "lock" },
          { id: "divorce", title: "Розставання і розлучення", icon: "signpost" }
        ]
      },
      {
        id: "sm-batky",
        title: "Батьки і діти",
        icon: "baby",
        about: "Як стати батьками, стилі виховання, розмови з дитиною про емоції й правила, брати і сестри, батьки і підлітки.",
        articles: [
          { id: "becoming-parents", title: "Стати батьками", icon: "baby" },
          { id: "parenting-styles", title: "Стилі виховання", icon: "scales" },
          { id: "talking-to-children", title: "Як говорити з дитиною: емоції, правила, покарання", icon: "smile" },
          { id: "siblings", title: "Брати і сестри", icon: "people" },
          { id: "teens-parents", title: "Батьки і підлітки", icon: "kite" }
        ]
      },
      {
        id: "sm-pokolinnya",
        title: "Покоління і різні сім'ї",
        icon: "tree",
        about: "Дорослі діти і старіючі батьки, бабусі й дідусі, що передається між поколіннями, змішані, прийомні й однобатьківські сім'ї, сімейна і парна терапія.",
        articles: [
          { id: "adult-children", title: "Дорослі діти і їхні батьки", icon: "user" },
          { id: "generations", title: "Бабусі, дідусі і зв'язок поколінь", icon: "tree" },
          { id: "family-forms", title: "Різні сім'ї: змішані, прийомні, з одним із батьків", icon: "layers" },
          { id: "family-therapy", title: "Сімейна і парна терапія: коли і як допомагає", icon: "hands" }
        ]
      }
    ]
  },
  {
    id: "seksolohiya",
    title: "Сексологія",
    icon: "heart",
    tagline: "Сексуальність як частина здоров'я і стосунків: бажання, згода, розмови в парі, розвиток, орієнтація і гендер, труднощі, насильство і допомога.",
    groups: [
      {
        id: "sx-osnovy",
        title: "Основи",
        icon: "compass",
        about: "Що вивчає сексологія, як працюють бажання і збудження і як сексуальність змінюється протягом життя.",
        articles: [
          { id: "sexology-intro", title: "Що вивчає сексологія", icon: "compass" },
          { id: "desire-arousal", title: "Бажання і збудження: як це працює", icon: "pulse" },
          { id: "sexuality-lifespan", title: "Сексуальність протягом життя", icon: "timeline" }
        ]
      },
      {
        id: "sx-stosunky",
        title: "Секс і стосунки",
        icon: "heart",
        about: "Згода, розмови про секс у парі, безпека і спокій щодо здоров'я.",
        articles: [
          { id: "consent", title: "Згода: що це і як вона працює", icon: "hands" },
          { id: "sex-communication", title: "Як говорити про секс у парі", icon: "chat" },
          { id: "sexual-health", title: "Сексуальне здоров'я: безпека, вибір, стосунки з лікарем", icon: "shield" }
        ]
      },
      {
        id: "sx-riznomanittya",
        title: "Стать, гендер, орієнтація",
        icon: "people",
        about: "Чим справді відрізняються чоловіки й жінки, що відомо про орієнтацію та гендерну ідентичність.",
        articles: [
          { id: "sex-differences", title: "Чоловіки і жінки: відмінності та міфи", icon: "scales" },
          { id: "sexual-orientation", title: "Сексуальна орієнтація", icon: "circles" },
          { id: "gender-identity", title: "Стать, гендер і гендерна ідентичність", icon: "user" }
        ]
      },
      {
        id: "sx-trudnoshchi",
        title: "Труднощі й допомога",
        icon: "leaf",
        about: "Сексуальні труднощі, порнографія і нав'язлива поведінка, сексуальне насильство та відновлення.",
        articles: [
          { id: "sexual-difficulties", title: "Сексуальні труднощі: що це і чи можна допомогти", icon: "leaf" },
          { id: "porn-compulsivity", title: "Порнографія і сексуальна поведінка, що вийшла з-під контролю", icon: "eye" },
          { id: "sexual-violence", title: "Сексуальне насильство: наслідки, підтримка, відновлення", icon: "shield" }
        ]
      }
    ]
  },
  {
    id: "spilkuvannya",
    title: "Психологія спілкування",
    icon: "chat",
    tagline: "Як слухати, говорити і розуміти одне одного: мова тіла, межі, критика, складні розмови, сором'язливість, дружба, самотність, маніпуляції, виступи й листування.",
    groups: [
      {
        id: "cm-osnovy",
        title: "Як влаштоване спілкування",
        icon: "chat",
        about: "З чого складається розмова, що означає слухати і що насправді говорить тіло.",
        articles: [
          { id: "comm-intro", title: "Як влаштоване спілкування", icon: "chat" },
          { id: "listening", title: "Уміння слухати", icon: "bell" },
          { id: "nonverbal", title: "Мова тіла: що правда, а що міф", icon: "hands" }
        ]
      },
      {
        id: "cm-navychky",
        title: "Навички розмови",
        icon: "pencil",
        about: "Як казати «ні», давати й приймати критику та вести важкі розмови.",
        articles: [
          { id: "assertiveness", title: "Як казати «ні» і відстоювати себе", icon: "stop" },
          { id: "criticism", title: "Критика, похвала і вибачення", icon: "note" },
          { id: "difficult-talks", title: "Складні розмови", icon: "signpost" }
        ]
      },
      {
        id: "cm-lyudy",
        title: "Ми та інші",
        icon: "people",
        about: "Сором'язливість, дружба в дорослому віці та самотність.",
        articles: [
          { id: "shyness", title: "Сором'язливість і страх спілкування", icon: "mask" },
          { id: "friendship", title: "Дружба: як знайти і зберегти друзів", icon: "people" },
          { id: "loneliness", title: "Самотність", icon: "moon" }
        ]
      },
      {
        id: "cm-sytuatsiyi",
        title: "Особливі ситуації",
        icon: "megaphone",
        about: "Маніпуляції, публічні виступи та спілкування в месенджерах.",
        articles: [
          { id: "manipulation", title: "Маніпуляції: як помітити й відповісти", icon: "puzzle" },
          { id: "public-speaking", title: "Публічний виступ і хвилювання", icon: "megaphone" },
          { id: "online-talk", title: "Спілкування онлайн", icon: "type" }
        ]
      }
    ]
  },
  {
    id: "pratsya",
    title: "Психологія праці",
    icon: "briefcase",
    tagline: "Вибір професії, пошук роботи, мотивація і прокрастинація, команда й керівник, конфлікти та цькування, вигорання, баланс і зміни в кар'єрі.",
    groups: [
      {
        id: "wk-vybir",
        title: "Вибір і початок",
        icon: "signpost",
        about: "Що вивчає психологія праці, як обирати професію і як працюють співбесіди.",
        articles: [
          { id: "work-intro", title: "Що вивчає психологія праці", icon: "briefcase" },
          { id: "career-choice", title: "Як обрати професію", icon: "signpost" },
          { id: "job-search", title: "Пошук роботи і співбесіда", icon: "search" }
        ]
      },
      {
        id: "wk-motyvatsiya",
        title: "Мотивація і продуктивність",
        icon: "bolt",
        about: "Чому робота захоплює або виснажує, звідки береться прокрастинація і як берегти увагу.",
        articles: [
          { id: "work-motivation", title: "Мотивація і задоволення роботою", icon: "spark" },
          { id: "procrastination", title: "Прокрастинація", icon: "hourglass" },
          { id: "productivity", title: "Час, увага і продуктивність", icon: "focus" }
        ]
      },
      {
        id: "wk-komanda",
        title: "Люди на роботі",
        icon: "people",
        about: "Команда, керівник, конфлікти і цькування.",
        articles: [
          { id: "teamwork", title: "Як працює команда", icon: "puzzle" },
          { id: "leadership", title: "Керівництво: яким буває хороший керівник", icon: "compass" },
          { id: "workplace-conflict", title: "Конфлікти, важкий керівник і цькування на роботі", icon: "scales" }
        ]
      },
      {
        id: "wk-zdorovya",
        title: "Здоров'я і баланс",
        icon: "leaf",
        about: "Вигорання на роботі, межі між роботою і життям, дистанційна та змінна праця.",
        articles: [
          { id: "job-burnout", title: "Вигорання на роботі", icon: "drop" },
          { id: "work-life-balance", title: "Робота і життя: як не жити лише роботою", icon: "scales" },
          { id: "remote-work", title: "Дистанційна робота і позмінний графік", icon: "home" }
        ]
      },
      {
        id: "wk-zminy",
        title: "Зміни і рівні можливості",
        icon: "refresh",
        about: "Зміна професії, упередження на роботі та повернення до праці після перерви, служби чи хвороби.",
        articles: [
          { id: "career-change", title: "Зміна професії і кар'єрні переходи", icon: "refresh" },
          { id: "fair-workplace", title: "Рівні можливості й упередження на роботі", icon: "scales" },
          { id: "return-to-work", title: "Повернення до роботи: після служби, хвороби, народження дитини", icon: "kite" }
        ]
      }
    ]
  },
  {
    id: "pedahohichna",
    title: "Педагогічна психологія",
    icon: "backpack",
    tagline: "Як люди вчаться і як навчати: ефективні способи вчитися, пам'ять і навантаження, мотивація, роль учителя, оцінювання, клас як група, різні учні, навчання онлайн і міфи про мозок.",
    groups: [
      {
        id: "pd-osnovy",
        title: "Основи",
        icon: "compass",
        about: "Що вивчає педагогічна психологія і які поширені уявлення про навчання не витримують перевірки.",
        articles: [
          { id: "edu-intro", title: "Що вивчає педагогічна психологія", icon: "backpack" },
          { id: "neuromyths", title: "Міфи про навчання і мозок", icon: "quest" }
        ]
      },
      {
        id: "pd-navchannya",
        title: "Як люди вчаться",
        icon: "brain",
        about: "Способи вчитися, які мають найкращі докази; робоча пам'ять і навантаження; уміння стежити за власним навчанням; мотивація до навчання.",
        articles: [
          { id: "effective-learning", title: "Як вчитися ефективно", icon: "target" },
          { id: "cognitive-load", title: "Робоча пам'ять і когнітивне навантаження", icon: "layers" },
          { id: "metacognition", title: "Метапізнання: як керувати власним навчанням", icon: "eye" },
          { id: "student-motivation", title: "Мотивація до навчання", icon: "rocket" }
        ]
      },
      {
        id: "pd-klas",
        title: "Учитель і клас",
        icon: "people",
        about: "Що робить навчання ефективним, як оцінювати і давати зворотний зв'язок, клімат у класі і булінг.",
        articles: [
          { id: "teaching", title: "Що робить навчання ефективним: роль учителя", icon: "chat" },
          { id: "assessment-feedback", title: "Оцінювання і зворотний зв'язок", icon: "check" },
          { id: "classroom", title: "Клас як група: клімат, дисципліна, булінг", icon: "circles" }
        ]
      },
      {
        id: "pd-riznomanittya",
        title: "Різні учні і нові умови",
        icon: "puzzle",
        about: "Обдарованість і труднощі навчання, інклюзія; навчання онлайн і цифрові технології.",
        articles: [
          { id: "learner-differences", title: "Обдаровані діти і труднощі навчання", icon: "puzzle" },
          { id: "online-learning", title: "Навчання онлайн і цифрові технології", icon: "grid" }
        ]
      }
    ]
  },
  {
    id: "psykhofiziolohiya",
    title: "Психофізіологія",
    icon: "neuron",
    tagline: "Як тіло і мозок пов'язані з психікою: методи досліджень, нейромедіатори і гормони, гени, нейропластичність, біоритми, біль, зв'язок психіки й імунітету, ушкодження мозку.",
    groups: [
      {
        id: "pf-osnovy",
        title: "Основи",
        icon: "microscope",
        about: "Що вивчає психофізіологія і як вимірюють реакції тіла та роботу мозку.",
        articles: [
          { id: "psychophys-intro", title: "Що вивчає психофізіологія і як «зазирають» у мозок", icon: "microscope" }
        ]
      },
      {
        id: "pf-khimiya",
        title: "Хімія і гени",
        icon: "drop",
        about: "Нейромедіатори і гормони докладно; що означає «успадковується» і що таке епігенетика.",
        articles: [
          { id: "neurotransmitters", title: "Нейромедіатори: дофамін, серотонін та інші", icon: "neuron" },
          { id: "hormones", title: "Гормони і поведінка", icon: "drop" },
          { id: "genes-behavior", title: "Гени, середовище і епігенетика", icon: "seed" }
        ]
      },
      {
        id: "pf-mozok",
        title: "Мозок, що змінюється",
        icon: "brain",
        about: "Як мозок змінюється від досвіду і чи можна його натренувати; що відбувається, коли мозок ушкоджено.",
        articles: [
          { id: "plasticity", title: "Нейропластичність: чи можна натренувати мозок", icon: "growth" },
          { id: "neuropsychology", title: "Коли мозок ушкоджено: нейропсихологія", icon: "puzzle" }
        ]
      },
      {
        id: "pf-tilo",
        title: "Тіло і психіка",
        icon: "pulse",
        about: "Внутрішній годинник, біль, плацебо, зв'язок стресу, імунітету і здоров'я.",
        articles: [
          { id: "biorhythms", title: "Біоритми: внутрішній годинник", icon: "clock" },
          { id: "pain", title: "Біль: як мозок його створює", icon: "bolt" },
          { id: "mind-body", title: "Психіка, імунітет і здоров'я", icon: "heart" }
        ]
      }
    ]
  }
];
