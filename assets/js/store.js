/* PsyAtlas — local storage: highlights, reading/quiz progress, settings.
   Everything lives in the browser (localStorage). If the reader signs in (account.js), the same data is also
   copied to their account; psy.sync keeps a change time per part so two devices can be merged. */
window.PSY = window.PSY || {};
(function () {
  function load(key, def) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? def : v; } catch (e) { return def; }
  }
  function obj(v) { return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }
  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined; }
  var ID = /^[a-z0-9]{1,32}$/;
  /* stored highlights checked before use: a damaged or foreign entry is dropped instead of breaking the page */
  function cleanHL(raw) {
    var out = {}; raw = obj(raw);
    Object.keys(raw).forEach(function (k) {
      if (!Array.isArray(raw[k])) return;
      var list = raw[k].filter(function (h) {
        return h && typeof h === "object" && ID.test(h.id) && ID.test(h.c) && isFinite(h.s) && isFinite(h.e) && h.e > h.s && (h.t == null || typeof h.t === "string");
      });
      if (list.length) out[k] = list;
    });
    return out;
  }
  function cleanP(raw) {
    var p = obj(raw);
    ["read", "quiz", "started", "pos"].forEach(function (f) { p[f] = obj(p[f]); });
    if (typeof p.last !== "string") p.last = null;
    return p;
  }
  function save(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* storage full or blocked */ }
    if (key !== "psy.sync") document.dispatchEvent(new CustomEvent("psy:saved", { detail: { key: key } }));
  }
  /* change times for merging with the account copy: highlights per article, markers, settings, progress reset */
  var SY = obj(load("psy.sync", {}));
  function stamp(part, aid) {
    SY.hl = SY.hl || {};
    if (part === "hl") SY.hl[aid] = Date.now(); else SY[part] = Date.now();
    save("psy.sync", SY);
  }

  /* Marker colours: user-editable list [{id, color, name}]; highlights refer to the id. */
  var DEFAULT_MARKERS = [
    { id: "yellow", color: "#ffd666", name: "Головне" },
    { id: "green", color: "#7ed696", name: "Визначення" },
    { id: "blue", color: "#6eaaff", name: "Приклад" },
    { id: "pink", color: "#f587af", name: "Запам'ятати" },
    { id: "violet", color: "#b291ff", name: "Питання" }
  ];
  function cleanMarkers(raw) {
    var list = raw;
    if (!Array.isArray(list) || !list.length) {
      var oldLabels = load("psy.markerLabels", {});   // names renamed in v0.1
      list = DEFAULT_MARKERS.map(function (m) { return { id: m.id, color: m.color, name: oldLabels[m.id] || m.name }; });
    }
    list = list.filter(function (m) { return m && /^[a-z0-9]{1,24}$/.test(m.id); }).map(function (m) {
      return { id: m.id, color: /^#[0-9a-f]{6}$/i.test(m.color) ? m.color.toLowerCase() : "#9fb0cc", name: String(m.name || "Без назви").slice(0, 24) };
    });
    return list.length ? list : DEFAULT_MARKERS.map(function (m) { return { id: m.id, color: m.color, name: m.name }; });
  }
  var M = cleanMarkers(load("psy.markers", null));
  PSY.MARKERS = M;
  function hexRgb(hex) {
    var h = String(hex || "").replace("#", "");
    if (h.length === 3) h = h.replace(/./g, "$&$&");
    var n = parseInt(h, 16) || 0;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  PSY.hexRgb = hexRgb;
  function markerStyles() {
    var el = document.getElementById("markerStyles");
    if (!el) { el = document.createElement("style"); el.id = "markerStyles"; document.head.appendChild(el); }
    el.textContent = M.map(function (m) {
      var c = hexRgb(m.color).join(",");
      return ".hl-" + m.id + ",.mk-" + m.id + ",.dot-" + m.id + ",.c-" + m.id + "{--hl:" + m.color + ";--hl-rgb:" + c + "}";
    }).join("\n");
  }
  function saveMarkers() {
    save("psy.markers", M); stamp("markers"); markerStyles();
    document.dispatchEvent(new CustomEvent("psy:markers"));
  }
  function find(id) { return M.find(function (x) { return x.id === id; }); }
  PSY.markerName = function (id) { var m = find(id); return m ? m.name : "Без назви"; };
  PSY.markerColor = function (id) { var m = find(id); return m ? m.color : "#9fb0cc"; };
  PSY.setMarkerName = function (id, name) {
    var m = find(id); if (!m) return;
    m.name = (name || "").trim().slice(0, 24) || m.name; saveMarkers();
  };
  PSY.markers = {
    list: function () { return M; },
    get: find,
    add: function (color, name) {
      var id = "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      M.push({ id: id, color: color, name: (name || "Новий колір").slice(0, 24) }); saveMarkers(); return id;
    },
    update: function (id, patch) {
      var m = find(id); if (!m) return;
      if (patch.color && /^#[0-9a-f]{6}$/i.test(patch.color)) m.color = patch.color.toLowerCase();
      if (patch.name != null) m.name = String(patch.name).trim().slice(0, 24) || m.name;
      saveMarkers();
    },
    remove: function (id) {
      if (M.length < 2) return false;
      var i = M.findIndex(function (x) { return x.id === id; }); if (i < 0) return false;
      M.splice(i, 1); saveMarkers();
      PSY.store.removeColor(id);
      return true;
    },
    count: function (id) {
      var n = 0; Object.keys(HL).forEach(function (k) { HL[k].forEach(function (h) { if (h.c === id) n++; }); }); return n;
    }
  };
  markerStyles();

  /* Highlights: { articleId: [ {id, s, e, c, t, ts} ] }  (s/e = character offsets in the article body text) */
  var HL = cleanHL(load("psy.highlights", {}));
  PSY.store = {
    highlights: function (aid) { return (own(HL, aid) || []).slice().sort(function (a, b) { return a.s - b.s; }); },
    allHighlights: function () { return HL; },
    setHighlights: function (aid, list) {
      if (list.length) HL[aid] = list; else delete HL[aid];
      save("psy.highlights", HL); stamp("hl", aid);
      document.dispatchEvent(new CustomEvent("psy:highlights", { detail: { aid: aid } }));
    },
    /* change one highlight (e.g. its note) without touching the others */
    updateHighlight: function (aid, id, patch) {
      var h = (HL[aid] || []).find(function (x) { return x.id === id; }); if (!h) return;
      Object.keys(patch).forEach(function (k) { if (patch[k] == null || patch[k] === "") delete h[k]; else h[k] = patch[k]; });
      save("psy.highlights", HL); stamp("hl", aid);
      document.dispatchEvent(new CustomEvent("psy:highlights", { detail: { aid: aid, note: true } }));
    },
    removeColor: function (c) {
      Object.keys(HL).forEach(function (k) {
        var n = HL[k].length; HL[k] = HL[k].filter(function (h) { return h.c !== c; });
        if (HL[k].length !== n) stamp("hl", k);
        if (!HL[k].length) delete HL[k];
      });
      save("psy.highlights", HL);
      document.dispatchEvent(new CustomEvent("psy:highlights", { detail: { all: true } }));
    },
    countHighlights: function (aid) {
      if (aid) return (own(HL, aid) || []).length;
      var n = 0; Object.keys(HL).forEach(function (k) { n += HL[k].length; }); return n;
    }
  };

  /* Progress: read articles and quiz results */
  var P = cleanP(load("psy.progress", null));
  var posTimer = 0;
  PSY.progress = {
    markRead: function (aid) { if (!P.read[aid]) { P.read[aid] = Date.now(); save("psy.progress", P); } },
    isRead: function (aid) { return !!own(P.read, aid); },
    readTime: function (aid) { var v = own(P.read, aid); return typeof v === "number" ? v : 0; },
    markStarted: function (aid) { if (!P.started[aid]) { P.started[aid] = Date.now(); save("psy.progress", P); return true; } return false; },
    isStarted: function (aid) { return !!own(P.started, aid) || !!own(P.read, aid); },
    /* reading position: index of the first visible block in the article body + pixels into it */
    setPos: function (aid, pos) { P.pos[aid] = pos; clearTimeout(posTimer); posTimer = setTimeout(function () { save("psy.progress", P); }, 400); },
    pos: function (aid) { return own(P.pos, aid) || null; },
    setLast: function (route) { P.last = route; save("psy.progress", P); },
    last: function () { return P.last; },
    saveQuiz: function (key, correct, total) {
      var q = own(P.quiz, key) || { best: 0, tries: 0 };
      var pct = Math.round(correct / total * 100);
      q.tries++; q.last = pct; q.best = Math.max(q.best, pct); q.ts = Date.now();
      P.quiz[key] = q; save("psy.progress", P);
      return q;
    },
    quiz: function (key) { var q = own(P.quiz, key); return q && typeof q === "object" ? q : null; },
    readCount: function () { return Object.keys(P.read).length; },
    reset: function () { P = { read: {}, quiz: {}, last: null, started: {}, pos: {} }; save("psy.progress", P); stamp("reset"); }
  };

  /* Reading settings */
  var S = obj(load("psy.settings", {}));
  PSY.settings = {
    get: function (k, d) { return S[k] == null ? d : S[k]; },
    set: function (k, v) { if (S[k] === v) return; S[k] = v; save("psy.settings", S); stamp("settings"); }
  };

  /* Mini games: best result per game {best, better: "low"|"high", plays, last, ts} */
  var G = obj(load("psy.games", {}));
  PSY.games = {
    get: function (id) { return own(G, id) || null; },
    all: function () { return G; },
    /* played at least once, in any age group (results are kept as "game@age") */
    played: function (id) { return Object.keys(G).some(function (k) { return k.indexOf(id + "@") === 0 && G[k] && G[k].best != null; }); },
    record: function (id, value, better) {
      var g = own(G, id) || { plays: 0 };
      var rec = g.best == null || (better === "low" ? value < g.best : value > g.best);
      if (rec) g.best = value;
      g.better = better; g.plays = (g.plays || 0) + 1; g.last = value; g.ts = Date.now();
      G[id] = g; save("psy.games", G);
      return { best: g.best, record: rec, plays: g.plays };
    }
  };

  /* Psychological tests: last result per test {result, ts} */
  var PT = obj(load("psy.ptests", {}));
  PSY.ptests = {
    get: function (id) { return own(PT, id) || null; },
    save: function (id, result, ts) { PT[id] = { result: result, ts: ts || Date.now() }; save("psy.ptests", PT); }
  };

  /* read everything again from localStorage (after the account copy was merged in) */
  PSY.store.reload = function () {
    HL = cleanHL(load("psy.highlights", {}));
    P = cleanP(load("psy.progress", null));
    S = obj(load("psy.settings", {}));
    SY = obj(load("psy.sync", {}));
    G = obj(load("psy.games", {}));
    PT = obj(load("psy.ptests", {}));
    var fresh = cleanMarkers(load("psy.markers", null));
    M.splice.apply(M, [0, M.length].concat(fresh));     // keep the same array (PSY.MARKERS)
    markerStyles();
    document.dispatchEvent(new CustomEvent("psy:reloaded"));
  };

  /* the site open in two tabs: when one tab saves, the other reads the new data instead of later overwriting it */
  var otherT = 0;
  window.addEventListener("storage", function (e) {
    if (e.storageArea !== localStorage || (e.key && (!/^psy\./.test(e.key) || e.key === "psy.session"))) return;
    clearTimeout(otherT); otherT = setTimeout(function () { clearTimeout(posTimer); PSY.store.reload(); }, 150);
  });
})();
