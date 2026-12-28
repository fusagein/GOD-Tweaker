// GOD Tweaker — custom glass dropdown enhancer (replaces native Chrome <select> popup)
(function () {
  function closeAll(except) {
    document.querySelectorAll(".gt-dd.open").forEach((el) => {
      if (el !== except) el.classList.remove("open");
    });
  }

  function enhance(select) {
    if (select.dataset.gtEnhanced) return;
    select.dataset.gtEnhanced = "1";

    const wrap = document.createElement("div");
    wrap.className = "gt-dd";
    select.parentNode.insertBefore(wrap, select);
    wrap.appendChild(select);
    select.classList.add("gt-dd-native");

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "gt-dd-btn";
    wrap.appendChild(btn);

    const list = document.createElement("div");
    list.className = "gt-dd-list";
    wrap.appendChild(list);

    function syncLabel() {
      const opt = select.options[select.selectedIndex];
      btn.innerHTML = `<span>${opt ? opt.textContent : ""}</span><svg class="lucide" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>`;
      list.querySelectorAll(".gt-dd-opt").forEach((item, i) => {
        item.classList.toggle("active", i === select.selectedIndex);
      });
    }

    function buildOptions() {
      list.innerHTML = "";
      Array.from(select.options).forEach((opt, i) => {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "gt-dd-opt" + (i === select.selectedIndex ? " active" : "");
        item.textContent = opt.textContent;
        item.addEventListener("click", (e) => {
          e.stopPropagation();
          select.selectedIndex = i;
          select.dispatchEvent(new Event("change", { bubbles: true }));
          syncLabel();
          wrap.classList.remove("open");
        });
        list.appendChild(item);
      });
      syncLabel();
    }

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !wrap.classList.contains("open");
      closeAll(wrap);
      wrap.classList.toggle("open", willOpen);
    });

    select.addEventListener("change", syncLabel);
    buildOptions();
    select._gtSync = syncLabel;
  }

  function init() {
    document.querySelectorAll("select").forEach(enhance);
  }

  document.addEventListener("click", () => closeAll(null));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAll(null);
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
  window.addEventListener("godtweaker:settingsopen", () => {
    setTimeout(() => {
      document.querySelectorAll("select").forEach((s) => s._gtSync && s._gtSync());
    }, 50);
  });
})();
