/* PsyAtlas — accounts. Sign-up / sign-in through Supabase Auth (its REST API, no third-party script) and a copy
   of the reader's progress in the table public.progress (one row per user, protected by row-level security).
   Local data stays in localStorage; when signed in it is merged with the account copy on load, when the tab
   becomes visible again and a few seconds after every change. Without settings in cloud-config.js the account
   button stays hidden and the site works as before. */
window.PSY = window.PSY || {};
(function () {
  "use strict";
  var C = PSY.CLOUD || {};
  var ON = !!(C.url && C.key && /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(C.url));
  var KEYS = ["psy.progress", "psy.highlights", "psy.markers", "psy.settings", "psy.sync", "psy.games", "psy.ptests", "psy.cards", "psy.applied", "psy.study"];
  var SITE = location.origin + location.pathname;          // where e-mail links bring the reader back
  var session = read("psy.session");
  var busy = false, again = false, timer = 0, lastSync = 0, modal = null, view = "login", note = "";
  var current = Promise.resolve(true), gen = 0;     // the running sync; gen grows on logout so a late answer is ignored

  function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function write(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function toast(t) { if (PSY.toast) PSY.toast(t); }

  /* ---------- Supabase REST ---------- */
  function call(path, method, body, token, extra) {
    var h = { apikey: C.key, "Content-Type": "application/json" };
    if (token) h.Authorization = "Bearer " + token;
    Object.keys(extra || {}).forEach(function (k) { h[k] = extra[k]; });
    return fetch(C.url + path, { method: method || "GET", headers: h, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) {
        return r.text().then(function (t) {
          var d = null; try { d = t ? JSON.parse(t) : null; } catch (e) { d = t; }
          if (!r.ok) { var err = new Error((d && (d.msg || d.error_description || d.message || d.error)) || ("HTTP " + r.status)); err.status = r.status; err.code = d && (d.error_code || d.code); throw err; }
          return d;
        });
      });
  }
  function keep(d) {
    if (!d || !d.access_token) return null;
    session = { access_token: d.access_token, refresh_token: d.refresh_token,
      expires_at: d.expires_at || Math.floor(Date.now() / 1000) + (d.expires_in || 3600),
      user: { id: d.user && d.user.id, email: d.user && d.user.email } };
    write("psy.session", session);
    return session;
  }
  function token(force) {
    if (!session) return Promise.reject(new Error("no session"));
    var stored = read("psy.session");
    if (stored && stored.refresh_token && stored.user && session.user && stored.user.id === session.user.id && (stored.expires_at || 0) > (session.expires_at || 0)) session = stored;
    if (!force && session.expires_at - 60 > Date.now() / 1000) return Promise.resolve(session.access_token);
    return call("/auth/v1/token?grant_type=refresh_token", "POST", { refresh_token: session.refresh_token })
      .then(function (d) { keep(d); return session.access_token; })
      .catch(function (e) { if (e.status === 400 || e.status === 401) { session = null; write("psy.session", null); paint(); } throw e; });
  }
  function human(e) {
    var m = String(e && e.message || ""), c = String(e && e.code || "");
    if (/invalid login credentials/i.test(m) || c === "invalid_credentials") return "Неправильна пошта або пароль.";
    if (/email not confirmed/i.test(m) || c === "email_not_confirmed") return "Спершу підтвердіть пошту: відкрийте посилання з листа, який ми надіслали.";
    if (/already registered|already exists/i.test(m) || c === "user_already_exists") return "Обліковий запис із цією поштою вже існує. Увійдіть або відновіть пароль.";
    if (/rate limit/i.test(m) || e.status === 429) return "Забагато спроб або листів за короткий час. Спробуйте трохи пізніше.";
    if (/password/i.test(m) && /(weak|least|characters|short)/i.test(m)) return "Пароль занадто простий: потрібно щонайменше 8 символів, краще — літери й цифри.";
    if (/invalid.*email|email.*invalid/i.test(m)) return "Перевірте адресу пошти.";
    if (e instanceof TypeError) return "Немає зв'язку з сервером. Перевірте інтернет.";
    return "Не вдалося виконати дію (" + m + ").";
  }

  /* ---------- merging local data with the account copy ---------- */
  function snapshot() { var o = {}; KEYS.forEach(function (k) { o[k] = read(k); }); return o; }
  function newer(map, t) {           // entries of {id: time} changed after time t
    var o = {}; Object.keys(map || {}).forEach(function (k) { if ((map[k] || 0) > t) o[k] = map[k]; }); return o;
  }
  function merge(L, R, first) {
    if (!R) return L;
    var ls = L["psy.sync"] || {}, rs = R["psy.sync"] || {}, sy = { hl: {} }, out = {};
    // highlights: per article, the side changed later wins (so deletions travel too)
    var lh = L["psy.highlights"] || {}, rh = R["psy.highlights"] || {}, hl = {};
    Object.keys(Object.assign({}, lh, rh, ls.hl || {}, rs.hl || {})).forEach(function (a) {
      var tl = (ls.hl || {})[a] || 0, tr = (rs.hl || {})[a] || 0, list;
      if (first || !tl || !tr) {           // first sync of this device with this account, or no change time: keep both
        var seen = {}; list = [];
        (tr > tl ? (rh[a] || []).concat(lh[a] || []) : (lh[a] || []).concat(rh[a] || [])).forEach(function (h) { if (h && !seen[h.id]) { seen[h.id] = 1; list.push(h); } });
      } else list = (tr > tl ? rh : lh)[a];
      if (list && list.length) hl[a] = list;
      sy.hl[a] = Math.max(tl, tr);
    });
    out["psy.highlights"] = hl;
    // markers and settings: the side changed later wins
    var rNew = (rs.markers || 0) > (ls.markers || 0), mBase = rNew ? R["psy.markers"] : (L["psy.markers"] || R["psy.markers"]), mOther = rNew ? L["psy.markers"] : R["psy.markers"];
    out["psy.markers"] = joinMarkers(mBase, mOther, hl, first);
    out["psy.settings"] = (rs.settings || 0) > (ls.settings || 0) ? R["psy.settings"] : (L["psy.settings"] || R["psy.settings"]);
    sy.markers = Math.max(ls.markers || 0, rs.markers || 0);
    sy.settings = Math.max(ls.settings || 0, rs.settings || 0);
    // progress: union (a reset on one device removes what was done before it)
    var lp = L["psy.progress"] || {}, rp = R["psy.progress"] || {}, lr = ls.reset || 0, rr = rs.reset || 0;
    var cutL = rr > lr ? rr : 0, cutR = lr > rr ? lr : 0, p = { read: {}, started: {}, quiz: {}, pos: {}, last: null };
    ["read", "started"].forEach(function (f) {
      var a = newer(lp[f], cutL), b = newer(rp[f], cutR);
      Object.keys(Object.assign({}, a, b)).forEach(function (k) { p[f][k] = Math.min(a[k] || Infinity, b[k] || Infinity); });
    });
    var qa = lp.quiz || {}, qb = rp.quiz || {};
    Object.keys(Object.assign({}, qa, qb)).forEach(function (k) {
      var x = qa[k] && (qa[k].ts || 1) > cutL ? qa[k] : null, y = qb[k] && (qb[k].ts || 1) > cutR ? qb[k] : null;
      if (!x || !y) { if (x || y) p.quiz[k] = x || y; return; }
      var later = (y.ts || 0) > (x.ts || 0) ? y : x;
      p.quiz[k] = { best: Math.max(x.best || 0, y.best || 0), tries: Math.max(x.tries || 0, y.tries || 0), last: later.last, ts: Math.max(x.ts || 0, y.ts || 0) };
    });
    Object.assign(p.pos, rp.pos || {});
    Object.keys(lp.pos || {}).forEach(function (k) { if (lp.pos[k]) p.pos[k] = lp.pos[k]; });
    p.last = lp.last || rp.last || null;
    out["psy.progress"] = p;
    sy.reset = Math.max(lr, rr);
    var lg = L["psy.games"] || {}, rg = R["psy.games"] || {}, gm = {};
    Object.keys(Object.assign({}, lg, rg)).forEach(function (k) {
      var a = lg[k], b = rg[k];
      if (!a || !b) { gm[k] = a || b; return; }
      var low = (a.better || b.better) === "low", pickBest = a.best == null ? b.best : b.best == null ? a.best : (low ? Math.min(a.best, b.best) : Math.max(a.best, b.best));
      var later = (b.ts || 0) > (a.ts || 0) ? b : a;
      gm[k] = { best: pickBest, better: a.better || b.better, plays: Math.max(a.plays || 0, b.plays || 0), last: later.last, ts: Math.max(a.ts || 0, b.ts || 0) };
    });
    out["psy.games"] = gm;
    var lt = L["psy.ptests"] || {}, rt = R["psy.ptests"] || {}, pt = {};
    Object.keys(Object.assign({}, lt, rt)).forEach(function (k) { var a = lt[k], b = rt[k]; pt[k] = !a ? b : !b ? a : ((b.ts || 0) > (a.ts || 0) ? b : a); });
    out["psy.ptests"] = pt;
    /* flashcards: each card from the side that changed it later (a removed card stays removed); settings likewise; daily log: larger count */
    var lc = L["psy.cards"], rc = R["psy.cards"];
    if (lc || rc) {
      lc = lc || {}; rc = rc || {};
      var cc = {}, la = lc.c || {}, ra = rc.c || {}, lgL = lc.log || {}, lgR = rc.log || {}, lgO = {};
      Object.keys(Object.assign({}, la, ra)).forEach(function (k) { var a = la[k], b = ra[k]; cc[k] = !a ? b : !b ? a : ((b.t || 0) > (a.t || 0) ? b : a); });
      Object.keys(Object.assign({}, lgL, lgR)).forEach(function (d) { var a = lgL[d] || {}, b = lgR[d] || {}; lgO[d] = { r: Math.max(a.r || 0, b.r || 0), n: Math.max(a.n || 0, b.n || 0) }; });
      out["psy.cards"] = { c: cc, cfg: ((rc.cfg || {}).t || 0) > ((lc.cfg || {}).t || 0) ? rc.cfg : (lc.cfg || rc.cfg), log: lgO };
    }
    /* situations: per case the later answer wins; myth game: best result and number of games */
    var la2 = L["psy.applied"], ra2 = R["psy.applied"];
    if (la2 || ra2) {
      la2 = la2 || {}; ra2 = ra2 || {};
      var ss = {}, ls2 = la2.s || {}, rs2 = ra2.s || {}, lg2 = la2.g || {}, rg2 = ra2.g || {};
      Object.keys(Object.assign({}, ls2, rs2)).forEach(function (k) { var a = ls2[k], b = rs2[k]; ss[k] = !a ? b : !b ? a : ((b.t || 0) > (a.t || 0) ? b : a); });
      out["psy.applied"] = { s: ss, g: { best: Math.max(lg2.best || 0, rg2.best || 0), tries: Math.max(lg2.tries || 0, rg2.tries || 0), t: Math.max(lg2.t || 0, rg2.t || 0) } };
    }
    /* bookmarks and learning paths: each article's star and each path from the side that changed it later */
    var lsd = L["psy.study"], rsd = R["psy.study"];
    if (lsd || rsd) {
      lsd = lsd || {}; rsd = rsd || {};
      var later = function (x, y) { var o = {}; x = x || {}; y = y || {}; Object.keys(Object.assign({}, x, y)).forEach(function (k) { var a = x[k], b = y[k]; o[k] = !a ? b : !b ? a : ((b.t || 0) > (a.t || 0) ? b : a); }); return o; };
      out["psy.study"] = { f: later(lsd.f, rsd.f), p: later(lsd.p, rsd.p) };
    }
    out["psy.sync"] = sy;
    return out;
  }
  /* colour list of the side changed later; colours still used by highlights (or, on the first sync, any colour)
     that only the other side has are added, so no highlight is left without its colour */
  function joinMarkers(base, other, hl, first) {
    if (!Array.isArray(other) || !other.length) return base;
    var used = {};
    Object.keys(hl).forEach(function (a) { (hl[a] || []).forEach(function (h) { used[h.c] = 1; }); });
    var list = Array.isArray(base) && base.length ? base.slice() : null, have = {};
    (list || []).forEach(function (m) { if (m) have[m.id] = 1; });
    var add = other.filter(function (m) { return m && !have[m.id] && (first || used[m.id]); });
    if (!add.length) return base;
    if (!list) return other;
    return list.concat(add);
  }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

  /* ---------- sync ---------- */
  function sync(retried) {
    if (!ON || !session) return Promise.resolve(false);
    if (busy) { again = true; return current; }
    busy = true; paint("sync");
    var uid = session.user.id, tk, my = gen, first = ((read("psy.sync") || {}).uid !== uid);
    current = token(retried === true).then(function (t) {
      tk = t;
      return call("/rest/v1/progress?select=data&user_id=eq." + encodeURIComponent(uid), "GET", null, tk);
    }).then(function (rows) {
      if (my !== gen || !session || session.user.id !== uid) { var st = new Error("stale"); st.stale = true; throw st; }
      var cloud = rows && rows[0] && rows[0].data || null, local = snapshot(), merged = Object.assign({}, merge(local, cloud, first));
      merged["psy.sync"] = Object.assign({}, merged["psy.sync"] || {}, { uid: uid });
      if (!same(merged, local)) {
        KEYS.forEach(function (k) { write(k, merged[k]); });
        if (PSY.store && PSY.store.reload) PSY.store.reload();
      }
      if (!cloud || !same(merged, cloud)) {
        return call("/rest/v1/progress", "POST", { user_id: uid, data: merged, updated_at: new Date().toISOString() }, tk,
          { Prefer: "resolution=merge-duplicates,return=minimal" });
      }
    }).then(function () {
      lastSync = Date.now(); busy = false;
      if (note && !/^✓/.test(note)) note = "";          // an old error message is no longer true
      paint();
      if (again) { again = false; setTimeout(sync, 300); }
      return true;
    }).catch(function (e) {
      busy = false; again = false;
      if (e && e.stale) { paint(); return false; }
      if (e && e.status === 401 && retried !== true && session) return sync(true);
      paint("error", human(e));
      return false;
    });
    return current;
  }
  /* signed in or out in another tab */
  window.addEventListener("storage", function (e) {
    if (e.storageArea === localStorage && (e.key === "psy.session" || e.key === null)) { session = read("psy.session"); paint(); }
  });
  function soon() { if (!ON || !session) return; clearTimeout(timer); timer = setTimeout(sync, 2500); }
  document.addEventListener("psy:saved", soon);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") sync(); else if (timer) { clearTimeout(timer); sync(); } });

  /* ---------- returning from an e-mail link: #access_token=…&type=signup|recovery ---------- */
  var pending = null;
  (function fromEmail() {
    var h = location.hash.replace(/^#/, "");
    if (!/(^|&)(access_token|error_description)=/.test(h)) return;
    var q = {}; h.split("&").forEach(function (kv) { var x = kv.split("="); q[decodeURIComponent(x[0])] = decodeURIComponent((x[1] || "").replace(/\+/g, " ")); });
    history.replaceState(null, "", location.pathname + location.search + "#/");
    if (!ON) return;
    if (q.error_description) { pending = { error: q.error_description }; return; }
    pending = { type: q.type };
    session = { access_token: q.access_token, refresh_token: q.refresh_token, expires_at: +q.expires_at || Math.floor(Date.now() / 1000) + (+q.expires_in || 3600), user: {} };
    pending.ready = call("/auth/v1/user", "GET", null, q.access_token).then(function (u) {
      session.user = { id: u.id, email: u.email }; write("psy.session", session);
    });
  })();

  /* ---------- UI ---------- */
  function btn() { return document.getElementById("accountBtn"); }
  function paint(state, msg) {
    var b = btn(); if (!b) return;
    b.hidden = !ON;
    if (!ON) return;
    if (session && session.user && session.user.email) {
      b.classList.add("signed");
      b.innerHTML = '<span class="avatar">' + esc(session.user.email[0].toUpperCase()) + '</span>' + (state === "sync" ? '<span class="sync-dot" title="Синхронізація…"></span>' : "");
      b.title = "Обліковий запис: " + session.user.email;
    } else {
      b.classList.remove("signed");
      b.innerHTML = PSY.icon("user") + '<span class="hide-sm">Увійти</span>';
      b.title = "Увійти або зареєструватися";
    }
    if (state === "error") note = msg || "";
    if (modal && !modal.hidden && session && view === "me") render();
  }

  function open(v) { if (!modal) build(); view = v || (session ? "me" : "login"); note = ""; modal.hidden = false; document.body.classList.add("modal-open"); render(); }
  function close() { if (modal) { modal.hidden = true; document.body.classList.remove("modal-open"); } }
  function build() {
    modal = document.createElement("div");
    modal.className = "modal"; modal.id = "accountModal"; modal.hidden = true;
    modal.innerHTML = '<div class="modal-card acc" role="dialog" aria-modal="true" aria-labelledby="accTitle"><div class="modal-head"><h2 id="accTitle"></h2><button class="icon-btn" data-x aria-label="Закрити">' + PSY.icon("close") + '</button></div><div id="accBody"></div></div>';
    document.body.appendChild(modal);
    modal.addEventListener("mousedown", function (e) { if (e.target === modal) close(); });
    modal.querySelector("[data-x]").addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && modal && !modal.hidden) close(); });
  }
  function field(id, label, type, ac, extra) {
    return '<label class="acc-field"><span>' + label + '</span><input id="' + id + '" type="' + type + '" autocomplete="' + ac + '" ' + (extra || "") + ' required></label>';
  }
  function render() {
    var title = modal.querySelector("#accTitle"), body = modal.querySelector("#accBody"), html = "";
    var msg = note ? '<p class="acc-msg' + (/^✓/.test(note) ? " ok" : "") + '">' + esc(note.replace(/^✓\s*/, "")) + '</p>' : "";
    if (view === "me" && session) {
      title.innerHTML = PSY.icon("user") + "Мій обліковий запис";
      html = '<p class="acc-who">' + esc(session.user.email) + '</p>' +
        '<p class="acc-help">Ваші виділення, примітки, кольори, прочитані статті й результати тестів зберігаються в обліковому записі. Увійдіть з будь-якого пристрою — прогрес буде той самий.</p>' +
        '<p class="acc-state">' + (busy ? "Синхронізація…" : lastSync ? "Синхронізовано о " + new Date(lastSync).toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" }) : "Ще не синхронізовано") + '</p>' + msg +
        '<div class="acc-actions"><button class="ghost-btn" data-do="sync">' + PSY.icon("refresh") + 'Синхронізувати зараз</button>' +
        '<button class="ghost-btn" data-go="password">' + PSY.icon("lock") + 'Змінити пароль</button>' +
        '<button class="ghost-btn" data-do="logout">' + PSY.icon("arrowRight") + 'Вийти</button></div>' +
        '<details class="acc-danger"><summary>Видалити обліковий запис</summary><p>Обліковий запис і копія прогресу на сервері будуть видалені назавжди. Прогрес на цьому пристрої залишиться.</p><button class="ghost-btn danger" data-do="delete">' + PSY.icon("trash") + 'Видалити назавжди</button></details>';
    } else if (view === "password" || view === "newpass") {
      title.innerHTML = PSY.icon("lock") + (view === "newpass" ? "Новий пароль" : "Змінити пароль");
      html = '<form id="accForm" novalidate>' + field("accPass", "Новий пароль (щонайменше 8 символів)", "password", "new-password", 'minlength="8"') + msg +
        '<button class="primary-btn wide" type="submit">Зберегти пароль</button></form>';
    } else if (view === "forgot") {
      title.innerHTML = PSY.icon("lock") + "Відновлення пароля";
      html = '<form id="accForm" novalidate><p class="acc-help">Введіть пошту — ми надішлемо посилання, за яким можна задати новий пароль.</p>' + field("accEmail", "Пошта", "email", "email") + msg +
        '<button class="primary-btn wide" type="submit">Надіслати посилання</button><button class="link-btn" type="button" data-go="login">Назад до входу</button></form>';
    } else {
      var reg = view === "register";
      title.innerHTML = PSY.icon("user") + (reg ? "Реєстрація" : "Вхід");
      html = '<div class="seg acc-tabs"><button type="button" data-go="login" class="' + (reg ? "" : "on") + '">Вхід</button><button type="button" data-go="register" class="' + (reg ? "on" : "") + '">Реєстрація</button></div>' +
        '<form id="accForm" novalidate>' + field("accEmail", "Пошта", "email", "email") +
        field("accPass", reg ? "Пароль (щонайменше 8 символів)" : "Пароль", "password", reg ? "new-password" : "current-password", reg ? 'minlength="8"' : "") + msg +
        '<button class="primary-btn wide" type="submit">' + (reg ? "Зареєструватися" : "Увійти") + '</button>' +
        (reg ? "" : '<button class="link-btn" type="button" data-go="forgot">Забули пароль?</button>') + '</form>' +
        '<p class="acc-privacy">' + (reg ? "Після реєстрації на пошту прийде лист із посиланням для підтвердження. " : "") +
        'Обліковий запис потрібен лише для того, щоб зберігати ваш прогрес на сервері (Supabase): пошту, захищений пароль і ваші виділення, примітки й результати тестів. Ми не надсилаємо реклами і нікому не передаємо дані; обліковий запис можна видалити будь-коли.</p>';
    }
    body.innerHTML = html;
    Array.prototype.forEach.call(body.querySelectorAll("[data-go]"), function (b) { b.addEventListener("click", function () { view = b.getAttribute("data-go"); note = ""; render(); }); });
    Array.prototype.forEach.call(body.querySelectorAll("[data-do]"), function (b) { b.addEventListener("click", function () { act(b.getAttribute("data-do"), b); }); });
    var f = body.querySelector("#accForm");
    if (f) {
      f.addEventListener("submit", function (e) { e.preventDefault(); submit(f); });
      var first = f.querySelector("input"); if (first) setTimeout(function () { first.focus(); }, 30);
    }
  }
  function busyBtn(f, on) { var b = f.querySelector("[type=submit]"); if (b) { b.disabled = on; b.classList.toggle("loading", on); } }
  function submit(f) {
    var email = f.querySelector("#accEmail"), pass = f.querySelector("#accPass");
    var em = email ? email.value.trim() : "", pw = pass ? pass.value : "";
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { note = "Перевірте адресу пошти."; render(); return; }
    if (pass && (view === "register" || view === "password" || view === "newpass") && pw.length < 8) { note = "Пароль має містити щонайменше 8 символів."; render(); return; }
    if (pass && !pw) { note = "Введіть пароль."; render(); return; }
    busyBtn(f, true);
    var done = function (m, v) { note = m; if (v) view = v; render(); }, fail = function (e) { busyBtn(f, false); done(human(e)); };
    if (view === "login") {
      call("/auth/v1/token?grant_type=password", "POST", { email: em, password: pw }).then(function (d) {
        keep(d); paint(); view = "me"; note = "✓ Ви увійшли. Об'єдную прогрес цього пристрою з обліковим записом…"; render();
        return sync().then(function (ok) { toast(ok ? "Прогрес синхронізовано" : "Не вдалося синхронізувати прогрес — спробуйте «Синхронізувати зараз»"); });
      }).catch(fail);
    } else if (view === "register") {
      call("/auth/v1/signup?redirect_to=" + encodeURIComponent(SITE), "POST", { email: em, password: pw }).then(function (d) {
        if (d && d.access_token) { keep(d); paint(); view = "me"; note = "✓ Обліковий запис створено."; render(); return sync(); }
        done("✓ Майже готово! Ми надіслали лист на " + em + ". Відкрийте посилання з листа, щоб підтвердити пошту, і вас буде автоматично введено. Якщо листа немає кілька хвилин — перевірте «Спам».");
      }).catch(fail);
    } else if (view === "forgot") {
      call("/auth/v1/recover?redirect_to=" + encodeURIComponent(SITE), "POST", { email: em }).then(function () {
        done("✓ Якщо така пошта зареєстрована, ми надіслали на неї посилання для нового пароля.");
      }).catch(fail);
    } else if (view === "password" || view === "newpass") {
      token().then(function (t) { return call("/auth/v1/user", "PUT", { password: pw }, t); }).then(function () {
        done("✓ Пароль змінено.", "me");
      }).catch(fail);
    }
  }
  function act(what, b) {
    if (what === "sync") { sync().then(function () { render(); }); return; }
    if (what === "logout") {
      if (!confirm("Вийти з облікового запису? Прогрес залишиться в обліковому записі, а з цього пристрою буде прибраний, щоб його не бачили інші люди.")) return;
      clearTimeout(timer);
      b.disabled = true;
      (busy ? current.then(function () { return sync(); }) : sync()).then(function (ok) {
        b.disabled = false;
        if (!session) return;
        if (!ok && !confirm("Не вдалося зберегти останні зміни в обліковому записі (можливо, немає інтернету). Якщо вийти зараз, ще не збережені зміни з цього пристрою буде втрачено. Усе одно вийти?")) return;
        gen++;
        var tk = session.access_token;
        if (tk) call("/auth/v1/logout", "POST", {}, tk).catch(function () { });
        session = null; write("psy.session", null);
        ["psy.progress", "psy.highlights", "psy.markers", "psy.sync", "psy.games", "psy.ptests", "psy.cards", "psy.applied", "psy.study"].forEach(function (k) { write(k, null); });
        if (PSY.store && PSY.store.reload) PSY.store.reload();
        close(); paint(); toast("Ви вийшли з облікового запису");
      });
      return;
    }
    if (what === "delete") {
      if (!confirm("Видалити обліковий запис і копію прогресу на сервері назавжди? Це не можна скасувати.")) return;
      b.disabled = true;
      token().then(function (t) { return call("/rest/v1/rpc/delete_my_account", "POST", {}, t); }).then(function () {
        session = null; write("psy.session", null); close(); paint(); toast("Обліковий запис видалено");
      }).catch(function (e) { b.disabled = false; note = human(e); render(); });
    }
  }

  PSY.account = { open: open, sync: sync, enabled: function () { return ON; }, signedIn: function () { return !!session; }, _merge: merge };

  document.addEventListener("DOMContentLoaded", init);
  if (document.readyState !== "loading") init();
  var inited = false;
  function init() {
    if (inited) return; inited = true;
    var b = btn(); if (!b) return;
    b.addEventListener("click", function () { open(); });
    paint();
    if (!ON) return;
    if (pending) {
      if (pending.error) { setTimeout(function () { open("login"); note = "Посилання з листа не спрацювало: " + pending.error + ". Спробуйте ще раз."; render(); }, 300); return; }
      pending.ready.then(function () {
        paint();
        if (pending.type === "recovery") { open("newpass"); note = "✓ Пошту підтверджено. Задайте новий пароль."; render(); }
        else { toast("Пошту підтверджено — ви увійшли"); }
        sync();
      }).catch(function (e) { session = null; write("psy.session", null); paint(); open("login"); note = human(e); render(); });
      return;
    }
    if (session) sync();
  }
})();
