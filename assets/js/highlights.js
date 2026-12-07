/* PsyAtlas — text markers.
   Highlights are stored as character ranges of the article body text, kept non-overlapping:
   painting over text replaces whatever colour was there; touching pieces of one colour merge. */
window.PSY = window.PSY || {};
(function () {
  var root = null, aid = null, bar = null, pending = null, mouseDown = false, selTimer = 0;

  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function fullText() { return root ? root.textContent : ""; }

  /* ---------- DOM <-> offsets ---------- */
  function offsetOf(node, off) {
    var r = document.createRange();
    r.setStart(root, 0);
    r.setEnd(node, off);
    return r.toString().length;
  }
  function rangeToOffsets(range) {
    var s, e;
    var start = document.createRange(); start.selectNodeContents(root);
    // clamp to the article body
    if (range.compareBoundaryPoints(Range.START_TO_START, start) < 0) s = 0;
    else s = offsetOf(range.startContainer, range.startOffset);
    if (range.compareBoundaryPoints(Range.END_TO_END, start) > 0) e = fullText().length;
    else e = offsetOf(range.endContainer, range.endOffset);
    var txt = fullText();
    while (s < e && /\s/.test(txt[s])) s++;
    while (e > s && /\s/.test(txt[e - 1])) e--;
    return e > s ? { s: s, e: e } : null;
  }

  function textNodes() {
    var out = [], w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, p = 0;
    while ((n = w.nextNode())) { out.push({ n: n, p: p }); p += n.data.length; }
    return out;
  }

  function wrap(h) {
    var jobs = [];
    textNodes().forEach(function (x) {
      var len = x.n.data.length, os = Math.max(h.s, x.p), oe = Math.min(h.e, x.p + len);
      if (os < oe) jobs.push([x.n, os - x.p, oe - x.p]);
    });
    jobs.forEach(function (j) {
      var node = j[0], a = j[1], b = j[2];
      if (/^\s*$/.test(node.data.slice(a, b))) return;
      if (a > 0) { node = node.splitText(a); b -= a; }
      if (b < node.data.length) node.splitText(b);
      var m = document.createElement("mark");
      m.className = "hl hl-" + h.c;
      m.setAttribute("data-hl", h.id);
      if (h.n) { m.classList.add("has-note"); m.title = "Примітка: " + h.n; }
      node.parentNode.insertBefore(m, node);
      m.appendChild(node);
    });
  }

  function unwrapAll() {
    root.querySelectorAll("mark.hl").forEach(function (m) {
      var p = m.parentNode;
      while (m.firstChild) p.insertBefore(m.firstChild, m);
      p.removeChild(m);
    });
    root.normalize();
  }

  function render() {
    if (!root) return;
    unwrapAll();
    PSY.store.highlights(aid).forEach(function (h) { if (!h.lost) wrap(h); });
  }

  /* Re-anchor stored highlights if the article text changed since they were made. */
  function verify(list) {
    var txt = fullText(), changed = false;
    list.forEach(function (h) {
      if (txt.slice(h.s, h.e) === h.t) { if (h.lost) { delete h.lost; changed = true; } return; }
      var best = -1, from = 0, i;
      while ((i = txt.indexOf(h.t, from)) !== -1) {
        if (best === -1 || Math.abs(i - h.s) < Math.abs(best - h.s)) best = i;
        from = i + 1;
      }
      if (best >= 0) { h.e = best + h.t.length; h.s = best; delete h.lost; }
      else h.lost = true;
      changed = true;
    });
    // two highlights must not overlap: one that overlaps an earlier-kept one waits as "lost"
    var kept = [];
    list.slice().sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); }).forEach(function (h) {
      if (h.lost) return;
      if (kept.some(function (k) { return h.s < k.e && h.e > k.s; })) { h.lost = true; changed = true; } else kept.push(h);
    });
    return changed;
  }

  /* ---------- interval operations ---------- */
  function cut(list, s, e) {
    var out = [];
    list.forEach(function (h) {
      if (h.e <= s || h.s >= e || h.lost) { out.push(h); return; }
      if (h.s < s) out.push(Object.assign({}, h, { e: s }));
      if (h.e > e) { var right = Object.assign({}, h, { s: e, id: uid() }); if (h.s < s) delete right.n; out.push(right); }
    });
    return out;
  }
  function normalize(list) {
    var txt = fullText();
    list.sort(function (a, b) { return a.s - b.s; });
    var out = [];
    list.forEach(function (h) {
      var prev = out[out.length - 1];
      if (prev && !prev.lost && !h.lost && prev.c === h.c && h.s <= prev.e + 1 && /^\s*$/.test(txt.slice(prev.e, h.s))) {
        prev.e = Math.max(prev.e, h.e);
        if (h.n) prev.n = prev.n && prev.n !== h.n ? prev.n + "\n" + h.n : h.n;   // keep both notes
      } else out.push(h);
    });
    return out.filter(function (h) {
      if (h.lost) return true;
      while (h.s < h.e && /\s/.test(txt[h.s])) h.s++;
      while (h.e > h.s && /\s/.test(txt[h.e - 1])) h.e--;
      h.t = txt.slice(h.s, h.e);
      h.d = displayText(h.s, h.e);
      return h.t.length > 0;
    });
  }
  /* Readable text for the summary: adds line breaks / spaces where the range crosses blocks. */
  var BLOCK = "p,li,td,th,h2,h3,figcaption,dt,dd,blockquote,div";
  function displayText(s, e) {
    var out = "", prevBlock = null;
    textNodes().forEach(function (x) {
      var len = x.n.data.length, os = Math.max(s, x.p), oe = Math.min(e, x.p + len);
      if (os >= oe) return;
      var piece = x.n.data.slice(os - x.p, oe - x.p);
      var block = x.n.parentNode.closest(BLOCK);
      if (prevBlock && block !== prevBlock && out && /\S/.test(piece)) {
        var cell = block && /^T[DH]$/.test(block.tagName) && prevBlock && /^T[DH]$/.test(prevBlock.tagName) && block.parentNode === prevBlock.parentNode;
        out = out.replace(/\s+$/, "") + (cell ? " — " : "\n");
        piece = piece.replace(/^\s+/, "");
      }
      if (/\S/.test(piece)) prevBlock = block;
      out += piece;
    });
    return out.replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
  }
  function paint(s, e, c) {
    var list = cut(PSY.store.highlights(aid), s, e);
    list.push({ id: uid(), s: s, e: e, c: c, ts: Date.now() });
    commit(normalize(list));
  }
  function erase(s, e) { commit(normalize(cut(PSY.store.highlights(aid), s, e))); }
  function recolor(id, c) {
    var list = PSY.store.highlights(aid);
    list.forEach(function (h) { if (h.id === id) h.c = c; });
    commit(normalize(list));
  }
  function remove(id) {
    commit(PSY.store.highlights(aid).filter(function (h) { return h.id !== id; }));
  }
  function commit(list) {
    PSY.store.setHighlights(aid, list);
    render();
  }

  /* ---------- floating toolbar ---------- */
  function clearSel() { var sel = window.getSelection(); if (sel) sel.removeAllRanges(); }
  function at(s) { return PSY.store.highlights(aid).find(function (h) { return !h.lost && h.s <= s && s < h.e; }); }
  /* after painting / recolouring keep the bar open on the highlight, so the colour can still be changed */
  function reselect(s) {
    var h = at(s), m = h && root.querySelector('mark[data-hl="' + h.id + '"]');
    if (!m) { hideBar(); return; }
    pending = { id: h.id, s: h.s, aid: aid };
    showBar(m.getBoundingClientRect(), "existing", h.c);
  }
  function applyTo(p, c) {
    if (!root || p.aid !== aid) return;
    if (p.id) { var h = PSY.store.highlights(aid).find(function (x) { return x.id === p.id; }); if (h) { recolor(p.id, c); reselect(h.s); } }
    else { paint(p.s, p.e, c); reselect(p.s); }
  }
  function buildBar() {
    bar = document.getElementById("markerBar");
    bar.addEventListener("mousedown", function (e) { e.preventDefault(); }); // keep the selection
    bar.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b || !pending) return;
      var act = b.getAttribute("data-act"), c = b.getAttribute("data-c");
      if (act === "add") {
        var p = pending; hideBar(); clearSel();
        if (PSY.Palette) PSY.Palette.open({ addNew: true, onApply: function (id) { applyTo(p, id); } });
        return;
      }
      if (act === "lookup") { if (PSY.lookup) PSY.lookup.online(pending.text, pending.rect); return; }
      if (pending.id) {                      // an existing highlight
        if (act === "del") { remove(pending.id); hideBar(); return; }
        if (c) { var s0 = pending.s; recolor(pending.id, c); reselect(s0); }
      } else {
        if (act === "erase") { erase(pending.s, pending.e); clearSel(); hideBar(); return; }
        if (c) { var s1 = pending.s; paint(pending.s, pending.e, c); clearSel(); reselect(s1); }
      }
    });
  }
  function showBar(rect, mode, current, opts) {
    opts = opts || {};
    var html = PSY.MARKERS.map(function (m) {
      return '<button class="mk mk-' + m.id + (current === m.id ? ' on' : '') + '" data-c="' + m.id + '" data-name="' + esc(m.name) + '" aria-label="Маркер: ' + esc(m.name) + '"></button>';
    }).join("");
    html += '<button class="mk-add" data-act="add" data-name="Додати колір" aria-label="Додати колір">' + PSY.icon("plus") + '</button>';
    if (opts.lookup) html += '<span class="sep"></span><button class="mk-act mk-look" data-act="lookup" title="Знайти тлумачення слова">' + PSY.icon("glossary") + '<span>Що це?</span></button>';
    if (mode === "existing") html += '<span class="sep"></span><button class="mk-act" data-act="del" title="Прибрати виділення">' + PSY.icon("trash") + '</button>';
    else if (mode === "overlap") html += '<span class="sep"></span><button class="mk-act" data-act="erase" title="Стерти маркер">' + PSY.icon("eraser") + '</button>';
    bar.innerHTML = html;
    bar.hidden = false;
    placeBar(rect, opts.end);
  }
  function placeBar(rect, endRect) {
    var bw = bar.offsetWidth, bh = bar.offsetHeight;
    var x = rect.left + rect.width / 2 - bw / 2, y;
    if (touchMode) {
      // phones/tablets: the system copy menu sits above the selection, so our bar goes under it,
      // below the selection handles; if there is no room, above the system menu
      var end = endRect || rect;
      x = end.left + end.width / 2 - bw / 2;
      y = end.bottom + 34;
      if (y + bh > window.innerHeight - 12) y = Math.max(64, rect.top - bh - 72);
    } else {
      y = rect.top - bh - 10;
      if (y < 64) y = rect.bottom + 10;
    }
    x = Math.max(8, Math.min(window.innerWidth - bw - 8, x));
    y = Math.max(64, Math.min(window.innerHeight - bh - 10, y));   // keep it on screen even when the selection runs off it
    bar.style.left = x + "px";
    bar.style.top = y + "px";
    bar.classList.toggle("names-below", y < 110);   // colour names show under the swatches near the top
  }
  function hideBar() { if (bar) bar.hidden = true; pending = null; }
  /* touch or stylus in use (the last pointer was not a mouse) */
  var touchMode = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  document.addEventListener("pointerdown", function (e) { touchMode = e.pointerType !== "mouse"; }, true);
  PSY.isTouch = function () { return touchMode; };
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function onSelection() {
    if (!root || mouseDown) return;
    var sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) { if (pending && !pending.id) hideBar(); return; }
    var range = sel.getRangeAt(0);
    if (!root.contains(range.commonAncestorContainer) && !range.intersectsNode(root)) { hideBar(); return; }
    var off = rangeToOffsets(range);
    if (!off) { hideBar(); return; }
    if (pending && !pending.id && pending.s === off.s && pending.e === off.e && !bar.hidden) { reposition(); return; } // same selection
    var text = fullText().slice(off.s, off.e), box = range.getBoundingClientRect();
    pending = { s: off.s, e: off.e, aid: aid, text: text, rect: box };
    var overlap = PSY.store.highlights(aid).some(function (h) { return !h.lost && h.s < off.e && h.e > off.s; });
    var rects = range.getClientRects();
    var rect = rects.length ? rects[0] : box;
    // short selection: show its meaning right away if we know the word, otherwise offer to look it up
    var short = text.length <= 60 && text.split(/\s+/).length <= 5 && /[A-Za-zА-Яа-яІіЇїЄєҐґ]/.test(text), found = null;
    if (short && PSY.lookup) found = PSY.lookup.find(text);
    showBar(rect, overlap ? "overlap" : "new", null, { lookup: short && !found, end: rects.length ? rects[rects.length - 1] : box });
    if (found) PSY.lookup.show(found, box, bar.getBoundingClientRect());
    else if (PSY.lookup) PSY.lookup.hide();
  }

  document.addEventListener("mousedown", function (e) {
    if (bar && bar.contains(e.target)) return;
    mouseDown = true;
    if (!e.target.closest || !e.target.closest("mark.hl, #tip")) hideBar();
  });
  document.addEventListener("mouseup", function () {
    mouseDown = false;
    clearTimeout(selTimer); selTimer = setTimeout(onSelection, 10);
  });
  document.addEventListener("selectionchange", function () {
    clearTimeout(selTimer); selTimer = setTimeout(onSelection, 350); // touch devices
  });
  document.addEventListener("click", function (e) {
    if (!root) return;
    var m = e.target.closest && e.target.closest("mark.hl");
    if (!m || !root.contains(m)) return;
    var sel = window.getSelection();
    if (sel && !sel.isCollapsed) return;
    if (e.target.closest("dfn")) return;      // term tooltip has priority
    var id = m.getAttribute("data-hl");
    var h = PSY.store.highlights(aid).find(function (x) { return x.id === id; });
    if (!h) return;
    pending = { id: id, s: h.s, aid: aid };
    showBar(m.getBoundingClientRect(), "existing", h.c);
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") hideBar(); });
  /* while the page scrolls (e.g. a long selection on a tablet) the bar follows the selection instead of disappearing */
  var scrollT = 0;
  window.addEventListener("scroll", function () {
    if (!pending || !bar || bar.hidden) return;
    clearTimeout(scrollT); scrollT = setTimeout(reposition, 60);
  }, { passive: true });
  function reposition() {
    if (!pending || !bar || bar.hidden || !root) return;
    var rect, end;
    if (pending.id) {
      var ms = root.querySelectorAll('mark[data-hl="' + pending.id + '"]');
      if (!ms.length) { hideBar(); return; }
      rect = ms[0].getBoundingClientRect(); end = ms[ms.length - 1].getBoundingClientRect();
    } else {
      var sel = window.getSelection();
      if (!sel || !sel.rangeCount || sel.isCollapsed) { hideBar(); return; }
      var range = sel.getRangeAt(0), rects = range.getClientRects();
      rect = rects.length ? rects[0] : range.getBoundingClientRect(); end = rects.length ? rects[rects.length - 1] : rect;
      pending.rect = range.getBoundingClientRect();
    }
    placeBar(rect, end);
  }
  var lastW = window.innerWidth;
  window.addEventListener("resize", function () { if (window.innerWidth !== lastW) { lastW = window.innerWidth; hideBar(); } });
  document.addEventListener("psy:highlights", function (e) {
    if (root && e.detail && (e.detail.all || (e.detail.note && e.detail.aid === aid))) { if (e.detail.all) hideBar(); render(); }
  });
  document.addEventListener("psy:markers", function () { hideBar(); });

  PSY.HL = {
    attach: function (el, articleId) {
      if (!bar) buildBar();
      root = el; aid = articleId;
      var list = PSY.store.highlights(aid);
      if (list.length && (verify(list) | list.some(function (h) { return !h.d && !h.lost; }))) PSY.store.setHighlights(aid, normalize(list));
      render();
    },
    detach: function () { root = null; aid = null; hideBar(); },
    flash: function (id) {
      if (!root) return false;
      var m = root.querySelector('mark[data-hl="' + id + '"]');
      if (!m) return false;
      m.scrollIntoView({ behavior: "smooth", block: "center" });
      root.querySelectorAll('mark[data-hl="' + id + '"]').forEach(function (x) {
        x.classList.remove("flash"); void x.offsetWidth; x.classList.add("flash");
      });
      return true;
    },
    remove: function (articleId, id) {
      if (articleId === aid && root) { remove(id); return; }
      var list = PSY.store.highlights(articleId).filter(function (h) { return h.id !== id; });
      PSY.store.setHighlights(articleId, list);
    },
    current: function () { return aid; },
    refresh: function () { if (root) render(); },
    hideBar: hideBar
  };
})();
