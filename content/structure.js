/* PsyAtlas — site map. Sections -> subsections -> articles.
   To add a section: add an object to PSY.sections with articles listed by id;
   each article lives in content/<section id>/<article id>.js. */
window.PSY = window.PSY || {};
/* Bump after editing articles so browsers reload them. */
PSY.contentVersion = 9;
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
  }
];
