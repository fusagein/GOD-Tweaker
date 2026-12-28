// GOD Tweaker — real @ybouane/liquidglass WebGL shader engine (100% offline, bundled locally)
import { LiquidGlass } from "./vendor/liquidglass.js";

let lgInstance = null;

function mapConfig(cfg = {}) {
  return {
    blurAmount: Number(cfg.blur ?? 0),
    refraction: Number(cfg.refract ?? 0.69),
    chromAberration: Number(cfg.chrom ?? 0.3),
    edgeHighlight: Number(cfg.edge ?? 0.05),
    specular: Number(cfg.spec ?? 0),
    fresnel: Number(cfg.fresnel ?? 0.36),
    distortion: Number(cfg.distort ?? 0),
    cornerRadius: Number(cfg.radius ?? 40),
    zRadius: Number(cfg.zRadius ?? 40),
    opacity: Number(cfg.opacity ?? 1),
    saturation: Number(cfg.sat ?? 0),
    brightness: Number(cfg.bright ?? 0),
    shadowOpacity: Number(cfg.shadow ?? 0.3),
    shadowSpread: Number(cfg.shadowSpread ?? 10),
    bevelMode: Number(cfg.bevel ?? 0)
  };
}

function getTargets() {
  return [
    document.getElementById("searchForm"),
    ...Array.from(document.querySelectorAll("#links .link-chip"))
  ].filter(Boolean);
}

async function apply(enabled, cfg) {
  const targets = getTargets();
  const mapped = mapConfig(cfg);

  if (!enabled) {
    if (lgInstance) {
      try { lgInstance.destroy(); } catch {}
      lgInstance = null;
    }
    return;
  }

  const json = JSON.stringify(mapped);
  targets.forEach((el) => {
    el.dataset.config = json;
  });

  if (lgInstance) {
    try { lgInstance.markChanged(); } catch {}
    return;
  }

  const root = document.body;
  try {
    lgInstance = await LiquidGlass.init({
      root,
      glassElements: targets,
      defaults: mapped
    });
  } catch (err) {
    console.warn("GOD Tweaker LiquidGlass init failed:", err);
  }
}

window.addEventListener("godtweaker:lg", (e) => {
  const { enabled, config } = e.detail || {};
  apply(!!enabled, config);
});
