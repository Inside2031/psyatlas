/* PsyAtlas — line icon set (24x24, stroke = currentColor).
   PSY.icon(name, cls) returns an <svg> string. Elements with data-icon="name" are filled on load. */
window.PSY = window.PSY || {};
(function () {
  var I = {
    /* --- topic icons --- */
    logo: '<path d="M12 3c-3.5 0-6 2.6-6 6 0 2.2 1 3.6 2.2 4.7.8.7 1.3 1.6 1.3 2.6V18h5v-1.7c0-1 .5-1.9 1.3-2.6C17 12.6 18 11.2 18 9c0-3.4-2.5-6-6-6z"/><path d="M10 21h4"/><path d="M12 8v4"/><path d="M10 10h4"/>',
    growth: '<path d="M12 21v-8"/><path d="M12 13c0-3.3 2.2-5.5 6.5-5.5 0 3.3-2.2 5.5-6.5 5.5z"/><path d="M12 15.5c0-3-2-5-6-5 0 3 2 5 6 5z"/><path d="M7 21h10"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.8 8.2l-2.2 5.4-5.4 2.2 2.2-5.4z"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 20.5z"/><path d="M4 20.5A2.5 2.5 0 016.5 18H20v3H6.5"/><path d="M8.5 7.5h7"/><path d="M8.5 11h5"/>',
    microscope: '<path d="M6 21h12"/><path d="M9.5 18.5a6 6 0 008.5-5.5"/><path d="M10.5 3l4 2-3.6 7.2-4-2z"/><path d="M8.6 11.4L7 14.5"/><path d="M12 21v-2.5"/>',
    timeline: '<path d="M3 12h18"/><circle cx="6" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="18" cy="12" r="2"/><path d="M6 10V6"/><path d="M12 14v4"/><path d="M18 10V6"/>',
    bulb: '<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 00-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0012 3z"/>',
    puzzle: '<path d="M5 8h3.2a2.2 2.2 0 114.4 0H16v3.4a2.2 2.2 0 110 4.4V19h-3.4a2.2 2.2 0 10-4.4 0H5v-3.2a2.2 2.2 0 100-4.4z"/>',
    hands: '<circle cx="8" cy="6.5" r="2.5"/><path d="M3.5 21v-4a4.5 4.5 0 019 0v4"/><circle cx="17.5" cy="10.5" r="2"/><path d="M14.5 21v-2.5a3 3 0 016 0V21"/><path d="M11 14.5l3.2-1"/>',
    stairs: '<path d="M3 20h4.5v-4h4v-4h4V8h4V4H21"/><path d="M3 20h18"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0112 7a4.3 4.3 0 017.5 2.8C19.5 15.4 12 20 12 20z"/>',
    scales: '<path d="M12 4v16"/><path d="M7.5 20h9"/><path d="M5 7h14"/><path d="M5 7l-2.6 6a2.6 2.6 0 005.2 0z"/><path d="M19 7l-2.6 6a2.6 2.6 0 005.2 0z"/><circle cx="12" cy="4" r="1"/>',
    circles: '<circle cx="12" cy="12" r="2.5"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="9.5"/>',
    kite: '<path d="M12 2.5l6 6.5-6 9-6-9z"/><path d="M6 9h12"/><path d="M12 2.5V18"/><path d="M12 18c-1.5 1.2 1.5 2.3 0 3.5"/>',
    seed: '<path d="M12 3c3.6 0 6.5 5 6.5 10a6.5 6.5 0 01-13 0C5.5 8 8.4 3 12 3z"/><path d="M12 17.5c0-2.6 1.1-4.3 3-5"/><path d="M12 14.5c-.2-1.6-1-2.6-2.4-3"/>',
    baby: '<circle cx="12" cy="9" r="4.5"/><path d="M12 4.5c.9-1.3 2.4-.9 2 .4"/><path d="M10.4 9.2h.01"/><path d="M13.6 9.2h.01"/><path d="M5.5 21c0-3.4 2.9-6 6.5-6s6.5 2.6 6.5 6"/>',
    blocks: '<rect x="3.5" y="13" width="7.5" height="7.5" rx="1.5"/><rect x="13" y="13" width="7.5" height="7.5" rx="1.5"/><rect x="8.2" y="3.5" width="7.5" height="7.5" rx="1.5"/>',
    palette: '<path d="M12 3a9 9 0 100 18c1 0 1.6-.8 1.6-1.6 0-1-.8-1.3-.8-2.2 0-.8.7-1.4 1.5-1.4H17a4 4 0 004-4C21 7.2 17 3 12 3z"/><circle cx="7.5" cy="11.5" r="1"/><circle cx="9.5" cy="7.5" r="1"/><circle cx="14.2" cy="7" r="1"/><circle cx="17.2" cy="10.4" r="1"/>',
    briefcase: '<rect x="3" y="7.5" width="18" height="12.5" rx="2"/><path d="M9 7.5V5.5a1.5 1.5 0 011.5-1.5h3A1.5 1.5 0 0115 5.5v2"/><path d="M3 12.5c5.5 2.6 12.5 2.6 18 0"/><path d="M12 13.2v2"/>',
    backpack: '<path d="M6 10a6 6 0 0112 0v10a1 1 0 01-1 1H7a1 1 0 01-1-1z"/><path d="M9 4.6V3h6v1.6"/><path d="M9 21v-5h6v5"/><path d="M6 12.5h12"/>',
    spark: '<path d="M11 3l1.9 5.3L18 10l-5.1 1.8L11 17l-1.9-5.2L4 10l5.1-1.7z"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
    brain: '<path d="M9.5 4A3 3 0 006.5 7a3 3 0 00-2 5.2A3 3 0 006.5 17a3 3 0 003 3h1V4z"/><path d="M14.5 4a3 3 0 013 3 3 3 0 012 5.2 3 3 0 01-2 4.8 3 3 0 01-3 3h-1V4z"/><path d="M7 10.5h3.5"/><path d="M13.5 13.5H17"/>',
    mask: '<path d="M4 5c5.2 2 10.8 2 16 0v6.5a8 8 0 01-16 0z"/><path d="M8.3 10.2h2.4"/><path d="M13.3 10.2h2.4"/><path d="M9 14.6c1.8 1.4 4.2 1.4 6 0"/>',
    tree: '<path d="M12 22v-7"/><path d="M12 15.5a5 5 0 005-5 5 5 0 00-2-4 3.9 3.9 0 00-6 0 5 5 0 00-2 4 5 5 0 005 5z"/><path d="M9 22h6"/><path d="M12 18l2.5-2"/>',
    rocket: '<path d="M12 2.8c3.2 2.2 5.2 6.4 4.1 11.4L14.2 16H9.8l-1.9-1.8C6.8 9.2 8.8 5 12 2.8z"/><circle cx="12" cy="9.5" r="1.6"/><path d="M9.8 16l-2.3 4.2"/><path d="M14.2 16l2.3 4.2"/><path d="M12 18v3"/>',
    hourglass: '<path d="M6.5 3h11"/><path d="M6.5 21h11"/><path d="M8 3c0 5.2 8 5 8 9s-8 3.8-8 9"/><path d="M16 3c0 5.2-8 5-8 9"/><path d="M16 21c0-2.6-2-3.6-4-4.4-2 .8-4 1.8-4 4.4"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>',
    leaf: '<path d="M5 19C5 10.5 11 5 20 4c-1 9-6.5 15-15 15z"/><path d="M5 19l8.5-8.5"/>',
    people: '<circle cx="9" cy="7.5" r="3"/><path d="M3.5 20v-1.5a5.5 5.5 0 0111 0V20"/><circle cx="17" cy="8.5" r="2.4"/><path d="M15.5 13.6a4.5 4.5 0 016 4.2V20"/>',
    pulse: '<path d="M3 12h4.2l2-5.5 4.2 11 2.2-5.5H21"/>',
    /* --- interface icons --- */
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
    highlighter: '<path d="M14.5 4.5l5 5-8.5 8.5H6v-5z"/><path d="M12 7l5 5"/><path d="M3.5 21h8"/>',
    list: '<path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.6" cy="6.5" r="1"/><circle cx="4.6" cy="12" r="1"/><circle cx="4.6" cy="17.5" r="1"/>',
    glossary: '<path d="M5 4.5A1.5 1.5 0 016.5 3H19v18H6.5A1.5 1.5 0 015 19.5z"/><path d="M9.2 14.5l2.8-7 2.8 7"/><path d="M10.2 12h3.6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><path d="M12 7.6h.01"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    cross: '<path d="M7 7l10 10M17 7L7 17"/>',
    arrowLeft: '<path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/>',
    arrowRight: '<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>',
    quiz: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M8.5 12.5l2 2 4-4.5"/>',
    eraser: '<path d="M8.5 20H20"/><path d="M4.6 14.6l9-9a2 2 0 012.8 0l3 3a2 2 0 010 2.8L12 18.8a4 4 0 01-5.6 0l-1.8-1.6a1.8 1.8 0 010-2.6z"/><path d="M9.5 9.7l5 5"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 00-1.5-1.5H6A1.5 1.5 0 004.5 6v8A1.5 1.5 0 006 15.5h2.5"/>',
    expand: '<path d="M14 4h6v6"/><path d="M10 20H4v-6"/><path d="M20 4l-7 7"/><path d="M4 20l7-7"/>',
    home: '<path d="M4 11l8-6.5 8 6.5"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 01-8 0z"/><path d="M8 6H5a3 3 0 003 4"/><path d="M16 6h3a3 3 0 01-3 4"/><path d="M12 13v4"/><path d="M8.5 20.5h7"/><path d="M9.5 17h5v3.5h-5z"/>',
    chevron: '<path d="M9 6l6 6-6 6"/>',
    trash: '<path d="M4.5 7h15"/><path d="M9.5 7V4.5h5V7"/><path d="M6.5 7l1 13h9l1-13"/>',
    type: '<path d="M4 7V5h10v2"/><path d="M9 5v14"/><path d="M7 19h4"/><path d="M14 12v-1.5h6V12"/><path d="M17 10.5V19"/><path d="M15.5 19h3"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
    refresh: '<path d="M19.5 8.5A8 8 0 006 6.3L4 8.5"/><path d="M4 4v4.5h4.5"/><path d="M4.5 15.5A8 8 0 0018 17.7l2-2.2"/><path d="M20 20v-4.5h-4.5"/>',
    print: '<path d="M7 9V3.5h10V9"/><rect x="3.5" y="9" width="17" height="8" rx="2"/><path d="M7 14h10v6.5H7z"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
    columns: '<path d="M3.5 9L12 4l8.5 5"/><path d="M5 9.5h14"/><path d="M6.5 10v7M10 10v7M14 10v7M17.5 10v7"/><path d="M4.5 20h15"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    neuron: '<circle cx="12" cy="10" r="3"/><path d="M12 13v8M12 21l-3 1.5M12 21l3 1.5"/><path d="M9.5 8.5L5 5M14.5 8.5L19 5M9 10.5H4M15 10.5h5"/>',
    wave: '<path d="M3 12h2l2-5 3 10 3-14 3 13 2-4h3"/>',
    signpost: '<path d="M12 21V3.5"/><path d="M5 5.5h11l3 2.5-3 2.5H5z"/><path d="M19 12.5H8.5l-3 2.5 3 2.5H19z"/>',
    quest: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.5a2.5 2.5 0 114 2c-.9.5-1.6 1-1.6 2v.4"/><path d="M12 16.9h.01"/>',
    layers: '<path d="M12 3.5l8.5 4.5-8.5 4.5L3.5 8z"/><path d="M3.5 12l8.5 4.5 8.5-4.5"/><path d="M3.5 16l8.5 4.5 8.5-4.5"/>',
    chat: '<path d="M4 5.5h16v10H9l-4.5 4v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/>',
    bell: '<path d="M6 16.5V11a6 6 0 0112 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 004 0"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 007 0"/><path d="M9 9.5h.01M15 9.5h.01"/>',
    bolt: '<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>',
    gamepad: '<path d="M7 8h10a4.5 4.5 0 014.4 5.5l-.9 4a2.3 2.3 0 01-3.9 1L14.5 16.5h-5l-2.1 2a2.3 2.3 0 01-3.9-1l-.9-4A4.5 4.5 0 017 8z"/><path d="M8 11v3M6.5 12.5h3M15.5 12h.01M17.5 13.5h.01"/>',
    stop: '<path d="M8.5 3h7L21 8.5v7L15.5 21h-7L3 15.5v-7z"/><path d="M8.5 12h7"/>',
    grid: '<rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16"/>',
    hash: '<path d="M9 4L7.5 20M16.5 4L15 20M4.5 9h16M3.5 15h16"/>',
    user: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20a7.5 7.5 0 0115 0"/>',
    moon: '<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/>',
    focus: '<path d="M4 9V5.5A1.5 1.5 0 015.5 4H9M15 4h3.5A1.5 1.5 0 0120 5.5V9M20 15v3.5a1.5 1.5 0 01-1.5 1.5H15M9 20H5.5A1.5 1.5 0 014 18.5V15"/><path d="M8.5 10h7M8.5 14h5"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8.5 10.5V7.5a3.5 3.5 0 017 0v3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    pencil: '<path d="M4 20l1-4.5L15.5 5a2.1 2.1 0 013 3L8 18.5z"/><path d="M13.5 7l3 3"/>',
    drop: '<path d="M12 3.5s-6 6.4-6 10.5a6 6 0 0012 0c0-4.1-6-10.5-6-10.5z"/>',
    shield: '<path d="M12 3l7 2.8v5.4c0 4.4-3 8.2-7 9.8-4-1.6-7-5.4-7-9.8V5.8z"/><path d="M9 12l2 2 4-4"/>',
    megaphone: '<path d="M4 10v4h3l7 4V6L7 10z"/><path d="M17.5 9a4 4 0 010 6"/><path d="M7 14l1.5 5h2.5l-1-4.5"/>',
    note: '<path d="M5 4h10l4 4v12H5z"/><path d="M15 4v4h4"/><path d="M8.5 12.5h7M8.5 16h5"/>'
  };
  PSY.icons = I;
  PSY.icon = function (name, cls) {
    var body = I[name] || I.book;
    return '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  };
  PSY.fillIcons = function (root) {
    (root || document).querySelectorAll('[data-icon]').forEach(function (el) {
      if (!el.firstChild) el.innerHTML = PSY.icon(el.getAttribute('data-icon'));
    });
  };
})();
