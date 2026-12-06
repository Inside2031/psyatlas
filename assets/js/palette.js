/* PsyAtlas — marker colour manager: rename, recolour, add (ready palette or colour wheel), delete. */
window.PSY = window.PSY || {};
(function () {
  "use strict";
  var modal = null, sel = null, opts = {}, created = null, drawnL = -1;
  var HUES = [0, 15, 30, 42, 54, 70, 95, 125, 150, 170, 188, 202, 216, 232, 250, 270, 290, 312, 332, 348];
  var LIGHTS = [86, 77, 68, 59, 50];

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function hsl2hex(h, s, l) {
    s /= 100; l /= 100;
    var k = function (n) { return (n + h / 30) % 12; }, a = s * Math.min(l, 1 - l);
    var f = function (n) { return l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); };
    return "#" + [f(0), f(8), f(4)].map(function (x) { return ("0" + Math.round(x * 255).toString(16)).slice(-2); }).join("");
  }
  function hex2hsl(hex) {
    var c = PSY.hexRgb(hex).map(function (x) { return x / 255; }), r = c[0], g = c[1], b = c[2];
    var max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, h = 0, s = 0, d = max - min;
    if (d) {
      s = d / (1 - Math.abs(2 * l - 1));
      h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h = (h * 60 + 360) % 360;
    }
    return { h: h, s: s * 100, l: l * 100 };
  }
  function validHex(v) { return /^#?[0-9a-f]{6}$/i.test(v) ? "#" + v.replace("#", "").toLowerCase() : null; }

  function build() {
    modal = document.createElement("div");
    modal.className = "modal"; modal.id = "paletteModal"; modal.hidden = true;
    modal.innerHTML =
      '<div class="modal-card pal" role="dialog" aria-modal="true" aria-labelledby="palTitle">' +
      '<div class="modal-head"><h2 id="palTitle">' + PSY.icon("drop") + 'Кольори маркерів</h2><button class="icon-btn" data-x aria-label="Закрити">' + PSY.icon("close") + '</button></div>' +
      '<p class="pal-help">Клацніть по кольору у списку, щоб змінити його назву чи відтінок. Назва — це категорія, яку ви бачите у вижимці.</p>' +
      '<div class="pal-list" id="palList"></div>' +
      '<div class="pal-edit" id="palEdit">' +
      '<div class="pal-col"><div class="pal-h">Готова палітра</div><div class="pal-grid" id="palGrid"></div></div>' +
      '<div class="pal-col pal-own"><div class="pal-h">Свій колір</div>' +
      '<div class="wheel-wrap"><canvas class="wheel" id="palWheel" width="180" height="180" aria-label="Коло кольорів"></canvas><span class="wheel-dot" id="palDot"></span></div>' +
      '<label class="pal-light">Яскравість<input type="range" id="palLight" min="30" max="90" step="1"></label>' +
      '<label class="pal-hexrow">Код кольору<input id="palHex" maxlength="7" spellcheck="false"></label>' +
      '</div></div>' +
      '<div class="pal-preview" id="palPreview">Так виглядатиме <mark class="hl" id="palSample">виділення маркером</mark> у тексті.</div>' +
      '<div class="modal-foot"><button class="primary-btn" id="palDone">Готово</button></div>' +
      '</div>';
    document.body.appendChild(modal);
    modal.addEventListener("mousedown", function (e) { if (e.target === modal) close(); });
    modal.querySelector("[data-x]").addEventListener("click", close);
    modal.querySelector("#palDone").addEventListener("click", function () {
      var cb = opts.onApply, id = created;
      close();
      if (cb && id && PSY.markers.get(id)) cb(id);
    });
    // ready-made palette
    var grid = "";
    LIGHTS.forEach(function (l) {
      HUES.forEach(function (h) { var c = hsl2hex(h, l > 80 ? 95 : 88, l); grid += '<button class="pal-sw" data-hex="' + c + '" style="background:' + c + '" title="' + c + '"></button>'; });
    });
    var grid2 = "";
    [92, 80, 68].forEach(function (l) { grid2 += '<button class="pal-sw" data-hex="' + hsl2hex(220, 14, l) + '" style="background:' + hsl2hex(220, 14, l) + '"></button>'; });
    modal.querySelector("#palGrid").innerHTML = grid + grid2;
    modal.querySelector("#palGrid").addEventListener("click", function (e) {
      var b = e.target.closest(".pal-sw"); if (b) setColor(b.getAttribute("data-hex"));
    });
    // colour wheel: angle = hue, distance from the centre = saturation; the slider sets brightness
    var wheel = modal.querySelector("#palWheel"), dragging = false;
    function pick(ev) {
      var r = wheel.getBoundingClientRect(), R = r.width / 2;
      var x = ev.clientX - r.left - R, y = ev.clientY - r.top - R;
      var d = Math.min(1, Math.sqrt(x * x + y * y) / R);
      var h = (Math.atan2(y, x) * 180 / Math.PI + 450) % 360;
      setColor(hsl2hex(h, d * 100, +modal.querySelector("#palLight").value), true);
    }
    wheel.addEventListener("pointerdown", function (ev) { dragging = true; wheel.setPointerCapture(ev.pointerId); pick(ev); });
    wheel.addEventListener("pointermove", function (ev) { if (dragging) pick(ev); });
    wheel.addEventListener("pointerup", function () { dragging = false; });
    modal.querySelector("#palLight").addEventListener("input", function () {
      var m = PSY.markers.get(sel); if (!m) return;
      var c = hex2hsl(m.color);
      setColor(hsl2hex(c.h, c.s, +this.value), true);
    });
    modal.querySelector("#palHex").addEventListener("input", function () { var v = validHex(this.value.trim()); if (v) setColor(v, false, true); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) close(); });
  }

  function drawWheel(l) {
    if (l === drawnL) return;
    drawnL = l;
    var cv = modal.querySelector("#palWheel"), ctx = cv.getContext("2d"), W = cv.width, R = W / 2;
    var img = ctx.createImageData(W, W), d = img.data;
    for (var y = 0; y < W; y++) for (var x = 0; x < W; x++) {
      var dx = x - R + .5, dy = y - R + .5, r = Math.sqrt(dx * dx + dy * dy), i = (y * W + x) * 4;
      if (r > R) { d[i + 3] = 0; continue; }
      var hex = hsl2hex((Math.atan2(dy, dx) * 180 / Math.PI + 450) % 360, r / R * 100, l), c = PSY.hexRgb(hex);
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = r > R - 1 ? Math.round((R - r) * 255) : 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function setColor(hex, fromWheel, fromHex) {
    if (!sel) return;
    PSY.markers.update(sel, { color: hex });
    syncEditor(fromWheel, fromHex);
    renderList();
  }

  function syncEditor(keepWheel, keepHex) {
    var m = PSY.markers.get(sel); if (!m) return;
    var c = hex2hsl(m.color), L = Math.round(Math.max(30, Math.min(90, c.l)));
    var light = modal.querySelector("#palLight");
    if (!keepWheel) light.value = L;
    light.style.setProperty("--lo", hsl2hex(c.h, c.s, 30));
    light.style.setProperty("--hi", hsl2hex(c.h, c.s, 90));
    drawWheel(+light.value);
    var dot = modal.querySelector("#palDot"), R = 90, a = (c.h - 90) * Math.PI / 180, r = c.s / 100 * (R - 6);
    dot.style.left = (R + Math.cos(a) * r) + "px"; dot.style.top = (R + Math.sin(a) * r) + "px";
    dot.style.background = m.color;
    if (!keepHex) modal.querySelector("#palHex").value = m.color;
    modal.querySelector("#palSample").className = "hl hl-" + m.id;
    Array.prototype.forEach.call(modal.querySelectorAll(".pal-sw"), function (b) { b.classList.toggle("on", b.getAttribute("data-hex") === m.color); });
  }

  function renderList() {
    var list = modal.querySelector("#palList"), M = PSY.markers.list();
    var focused = document.activeElement && document.activeElement.classList.contains("pal-name") ? document.activeElement.closest(".pal-row").getAttribute("data-id") : null;
    list.innerHTML = M.map(function (m) {
      var n = PSY.markers.count(m.id);
      return '<div class="pal-row' + (m.id === sel ? " sel" : "") + '" data-id="' + m.id + '">' +
        '<button class="pal-dot dot-' + m.id + '" aria-label="Змінити відтінок"></button>' +
        '<input class="pal-name" value="' + esc(m.name) + '" maxlength="24" aria-label="Назва кольору">' +
        '<span class="pal-count" title="Скільки фрагментів виділено цим кольором">' + n + '</span>' +
        '<button class="pal-del" ' + (M.length < 2 ? "disabled " : "") + 'title="Видалити колір" aria-label="Видалити колір">' + PSY.icon("trash") + '</button></div>';
    }).join("") + '<button class="pal-add" id="palAdd">' + PSY.icon("plus") + 'Новий колір</button>';
    Array.prototype.forEach.call(list.querySelectorAll(".pal-row"), function (row) {
      var id = row.getAttribute("data-id"), inp = row.querySelector(".pal-name");
      row.addEventListener("mousedown", function (e) { if (!e.target.closest(".pal-del")) select(id, false); });
      inp.addEventListener("change", function () { PSY.markers.update(id, { name: inp.value }); });
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") inp.blur(); });
      row.querySelector(".pal-del").addEventListener("click", function () { del(id); });
      if (id === focused) { inp.focus(); }
    });
    list.querySelector("#palAdd").addEventListener("click", addNew);
  }

  function select(id, focusName) {
    if (sel === id) return;
    sel = id;
    Array.prototype.forEach.call(modal.querySelectorAll(".pal-row"), function (r) { r.classList.toggle("sel", r.getAttribute("data-id") === id); });
    syncEditor();
    if (focusName) { var inp = modal.querySelector('.pal-row[data-id="' + id + '"] .pal-name'); if (inp) { inp.focus(); inp.select(); } }
  }

  function addNew() {
    var used = PSY.markers.list().map(function (m) { return m.color; });
    var free = HUES.map(function (h) { return hsl2hex(h, 88, 68); }).filter(function (c) { return used.indexOf(c) < 0; });
    var id = PSY.markers.add(free[0] || "#ffb37a", "Новий колір");
    created = id;
    sel = null; renderList(); select(id, true);
    updateDone();
  }

  function del(id) {
    var m = PSY.markers.get(id), n = PSY.markers.count(id);
    if (!m || PSY.markers.list().length < 2) return;
    if (n && !confirm("Колір «" + m.name + "» використано у " + n + " виділен" + (n === 1 ? "ні" : "нях") + ". Видалити колір разом із цими виділеннями? Це не можна скасувати.")) return;
    PSY.markers.remove(id);
    if (created === id) created = null;
    if (sel === id) sel = PSY.markers.list()[0].id;
    renderList(); syncEditor(); updateDone();
    if (PSY.toast) PSY.toast("Колір «" + m.name + "» видалено");
  }

  function updateDone() {
    modal.querySelector("#palDone").textContent = created && opts.onApply ? "Виділити цим кольором" : "Готово";
  }

  function open(o) {
    if (!modal) build();
    opts = o || {}; created = null; sel = null;
    modal.hidden = false;
    document.body.classList.add("modal-open");
    renderList();
    if (opts.addNew) addNew();
    else select(opts.focus && PSY.markers.get(opts.focus) ? opts.focus : PSY.markers.list()[0].id, !!opts.focus);
    updateDone();
  }
  function close() {
    if (!modal || modal.hidden) return;
    var a = document.activeElement; if (a && a.classList.contains("pal-name")) a.blur();   // saves a typed name
    modal.hidden = true; document.body.classList.remove("modal-open");
  }

  PSY.Palette = { open: open, close: close };
})();
