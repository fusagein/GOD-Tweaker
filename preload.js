// GOD Tweaker — synchronous pre-paint setup (prevents black/unstyled flash)
(function () {
  try {
    const raw = localStorage.getItem("gt_snap");
    if (raw) {
      const s = JSON.parse(raw);
      document.documentElement.dataset.theme = s.theme || "dark";
      document.documentElement.style.setProperty("--fx-duration", (s.effectDuration ?? 0.7) + "s");
    } else {
      document.documentElement.dataset.theme = "dark";
    }
  } catch {
    document.documentElement.dataset.theme = "dark";
  }
})();
