// GOD Tweaker — content script
// Injects custom font, accent color and line-height styles into every web page.
// Runs at document_start so styles apply before first paint (no flash).

const STYLE_ID = "god-tweaker-style";

function buildCSS(s) {
  const parts = [];

  // ---- 1) Custom font (bundled Inter) ----
  if (s.font && s.font.enabled) {
    const base = chrome.runtime.getURL("fonts/");
    const weights = [400, 500, 600, 700];
    for (const w of weights) {
      parts.push(`
@font-face {
  font-family: 'GOD Inter';
  src: url('${base}inter-latin-${w}-normal.woff2') format('woff2');
  font-weight: ${w};
  font-style: normal;
  font-display: swap;
}`);
    }
    const family =
      s.font.family === "Inter"
        ? "'GOD Inter', 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
        : `'${s.font.family}', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`;

    // Exclude common icon-font elements so icons don't break
    parts.push(`
html, body, body *:not([class*="fa-"]):not([class*="icon"]):not([class*="material"]):not([class*="ionicon"]):not([class*="feather"]):not([class*="bootstrap-icons"]) {
  font-family: ${family} !important;
}
body {
  font-size: ${s.font.size}px !important;
}`);
  }

  // ---- 2) Line height + letter spacing ----
  if (s.lineHeight && s.lineHeight.enabled) {
    parts.push(`
body, body p, body h1, body h2, body h3, body h4, body h5, body h6,
body li, body span, body div, body a, body td, body th, body label {
  line-height: ${s.lineHeight.value} !important;
  letter-spacing: ${s.lineHeight.letterSpacing}px !important;
}`);
  }

  // ---- 3) Accent color ----
  if (s.accent && s.accent.enabled) {
    const c = s.accent.color;
    parts.push(`
:root { --god-accent: ${c}; }
a { color: ${c} !important; }
::selection { background: ${c} !important; color: #101010 !important; }
:focus-visible { outline: 2px solid ${c} !important; outline-offset: 2px; }
::-webkit-scrollbar { width: 10px; height: 10px; }
::-webkit-scrollbar-thumb { background: ${c}; border-radius: 8px; }
::-webkit-scrollbar-track { background: transparent; }
input[type="checkbox"]:checked, input[type="radio"]:checked { accent-color: ${c} !important; }`);
  }

  return parts.join("\n");
}

async function apply() {
  const settings = await chrome.storage.sync.get(null);
  let el = document.getElementById(STYLE_ID);
  if (!el) {
    el = document.createElement("style");
    el.id = STYLE_ID;
    (document.head || document.documentElement).appendChild(el);
  }
  el.textContent = buildCSS(settings);
}

apply();

// Live-update when settings change (no page reload needed)
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync") apply();
});
