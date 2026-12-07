/* PsyAtlas — site map. Sections -> subsections -> articles.
   To add a section: add an object to PSY.sections with articles listed by id;
   each article lives in content/<section id>/<article id>.js. */
window.PSY = window.PSY || {};
/* Bump after editing articles so browsers reload them. */
PSY.contentVersion = 6;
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
  /* Planned sections (shown as "незабаром"). */
  { id: "socialna", title: "Соціальна психологія", icon: "people", tagline: "Як люди впливають одне на одного: групи, установки, конформізм.", soon: true, groups: [] },
  { id: "osobystist", title: "Психологія особистості", icon: "mask", tagline: "Риси, характер, темперамент і теорії особистості.", soon: true, groups: [] },
  { id: "klinichna", title: "Клінічна психологія", icon: "pulse", tagline: "Психічне здоров'я, розлади, діагностика і допомога.", soon: true, groups: [] }
];
