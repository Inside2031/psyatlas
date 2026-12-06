/* PsyAtlas — apply reading settings (font, size, theme) before the page is painted. */
try {
  var s = JSON.parse(localStorage.getItem("psy.settings") || "{}");
  if (s.font === "sans" || s.font === "serif") document.documentElement.dataset.font = s.font;
  var size = parseInt(s.size, 10);
  if (size >= 15 && size <= 23) document.documentElement.style.setProperty("--read-size", size + "px");
  document.documentElement.dataset.theme = s.theme === "light" ? "light" : "dark";
} catch (e) { document.documentElement.dataset.theme = "dark"; }
