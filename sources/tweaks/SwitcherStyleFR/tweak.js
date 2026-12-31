// SwitcherStyle FR : version française de SwitcherStyle 1.2, créé par Alaaaya et publié avec son accord (https://github.com/Alaaaya/jinsb).
// Traduction : YV5B0.
// Les réglages sont affichés en français ; le code d'origine reçoit ses propres valeurs.
(() => {
  const lire = pref, valeurs = {"style": {"Atelier": "atelier", "Noir": "noir", "Verre": "glass", "Folio": "folio", "Orbite": "orbit", "Floraison": "bloom", "Terminal": "terminal", "Cobalt": "cobalt", "Argile": "clay", "Contour": "outline"}};
  pref = cle => { const v = lire(cle), t = valeurs[cle]; return t && Object.hasOwn(t, v) ? t[v] : v; };
})();

// SwitcherStyle 1.2 - ten looks for the App Switcher cards (from the SwitcherStyle preview pack):
// card radius, corner curve, surface colour, accent rim, shadow and backdrop tint.
// 1.2: logs which switcher views are found (and whether the script runs at all), rounds the
// page view AND any clipped subview whose layer is already rounded, and keeps every call guarded.

const SS_ID = "alaaya.switcherstyle";
const SS_STYLES = {
  atelier:  { radius: 22, surface: "FAF8F3", ink: "272922", accent: "6A7152", bg: "E7E2D8" },
  noir:     { radius: 16, surface: "252B28", ink: "F0EADB", accent: "CEB77F", bg: "161918" },
  glass:    { radius: 28, surface: "EFFAFFD0", ink: "213F49", accent: "356E80", bg: "CCE3EA" },
  folio:    { radius: 3,  surface: "FFFCF4", ink: "2C2C27", accent: "AD482D", bg: "ECE9DF" },
  orbit:    { radius: 32, surface: "394358", ink: "F2EAD9", accent: "E9BC7B", bg: "252C3A" },
  bloom:    { radius: 42, surface: "FFF1E8", ink: "623F47", accent: "9D4C67", bg: "E9D7D2" },
  terminal: { radius: 0,  surface: "1E3027", ink: "D8F0B7", accent: "B0D982", bg: "13221D" },
  cobalt:   { radius: 8,  surface: "EFEFE7", ink: "172751", accent: "E3EF85", bg: "183DCC" },
  clay:     { radius: 34, surface: "EDD5B8", ink: "5A4734", accent: "5A4734", bg: "B66F50" },
  outline:  { radius: 14, surface: "F5F5ED", ink: "1A6264", accent: "1A6264", bg: "F5F5ED" },
};

function ssOn() {
  try {
    let on = pref("enabled");
    if (on === undefined || on === null) on = true;
    return !!on;
  } catch (e) { return false; }
}
function ssStyle() {
  try {
    const id = String(pref("style") || "atelier");
    const key = id.replace(/^ss:/, "").trim().toLowerCase();
    return { id: SS_STYLES[key] ? key : "atelier", s: SS_STYLES[key] || SS_STYLES.atelier };
  } catch (e) { return { id: "atelier", s: SS_STYLES.atelier }; }
}
function ssNum(key, dflt) {
  try { const v = Number(pref(key)); return Number.isFinite(v) && v > 0 ? v : dflt; } catch (e) { return dflt; }
}

function ssColor(hex, alpha) {
  try {
    const s = String(hex || "202020").replace("#", "");
    const r = parseInt(s.substr(0, 2), 16) / 255, g = parseInt(s.substr(2, 2), 16) / 255, b = parseInt(s.substr(4, 2), 16) / 255;
    const a = s.length >= 8 ? parseInt(s.substr(6, 2), 16) / 255 : (alpha === undefined ? 1 : alpha);
    return cls("UIColor").colorWithRed_green_blue_alpha_(r, g, b, Number.isFinite(a) ? a : 1);
  } catch (e) { return null; }
}

// Card views of the switcher (each one is a UIView).
const SS_PAGE_CLASSES = ["SBAppSwitcherPageView", "SBDeckSwitcherPageView", "SBAppSwitcherPageContentView", "SBFluidSwitcherItemContainer"];
let ssLastFound = "";
let ssErrors = 0;

function ssCards() {
  const out = [];
  const counts = [];
  for (const n of SS_PAGE_CLASSES) {
    let vs = [];
    try { vs = views(n) || []; } catch (e) { vs = []; }
    if (vs.length) counts.push(n + "=" + vs.length);
    for (const v of vs) {
      let dup = false;
      try { for (const k of out) if (v.isEqual_(k)) { dup = true; break; } } catch (e) {}
      if (!dup) out.push(v);
    }
  }
  const line = counts.join(" ") || "none";
  if (line !== ssLastFound) { ssLastFound = line; log("SwitcherStyle: views " + line); }
  return out;
}

// The clipped container views of a card keep their own cornerRadius (continuous corners).
// Round those too, so the card visibly takes the style's radius.
function ssRoundClipped(card, radius) {
  let subs = [];
  try { subs = card.subviews() || []; } catch (e) { return; }
  let n = 0;
  for (const s of subs) {
    let l = null; try { l = s.layer(); } catch (e) { l = null; }
    if (!l) continue;
    let cr = 0; try { cr = Number(l.cornerRadius()); } catch (e) { cr = 0; }
    if (cr > 0.5) {
      try { l.setCornerRadius_(radius); l.setMasksToBounds_(true); l.setCornerCurve_("continuous"); n++; } catch (e) {}
    }
  }
  return n;
}

function ssStyleCard(card, st, radius, accent, shadow, rim) {
  let layer = null;
  try { layer = card.layer(); } catch (e) { layer = null; }
  if (!layer) return;
  let clipped = 0;
  try { if (Math.abs(Number(layer.cornerRadius()) - radius) > 0.01) layer.setCornerRadius_(radius); } catch (e) {}
  try { layer.setCornerCurve_("continuous"); } catch (e) {}
  try { layer.setMasksToBounds_(true); } catch (e) {}
  try { card.setClipsToBounds_(true); } catch (e) {}
  try { clipped = ssRoundClipped(card, radius); } catch (e) {}
  const surface = ssColor(st.surface, 1);
  if (surface) { try { layer.setBackgroundColor_(surface); } catch (e) {} }
  const ac = ssColor(st.accent, 0.85);
  if (ac) {
    try { layer.setBorderColor_(ac); } catch (e) {}
    try { layer.setBorderWidth_(rim ? 1.25 : 0); } catch (e) {}
  }
  try {
    if (shadow) { layer.setShadowColor_(ssColor("000000", 1)); layer.setShadowOpacity_(0.28); layer.setShadowRadius_(18); }
    else layer.setShadowOpacity_(0);
  } catch (e) {}
  try { log("SwitcherStyle: card " + String(card.description()).slice(0, 60) + " r=" + radius + " clipped=" + clipped); } catch (e) {}
}

function ssApply() {
  try {
    const on = ssOn();
    const { s: st } = ssStyle();
    const radius = Math.round(st.radius * ssNum("radiusScale", 100) / 100);
    const shadow = !!pref("shadow"), rim = !!pref("rim");
    const cards = ssCards();
    if (!cards.length) return;
    if (!on) {
      for (const c of cards) {
        try { c.layer().setBorderWidth_(0); c.layer().setShadowOpacity_(0); } catch (e) {}
      }
      return;
    }
    for (const c of cards) ssStyleCard(c, st, radius, ssColor(st.accent, 0.85), shadow, rim);
  } catch (e) { log("SwitcherStyle: apply", e); }
}

// Tint the switcher's backdrop with the style's bg colour.
function ssBackdrop(st) {
  try {
    if (!(pref("tintOn") === undefined || pref("tintOn"))) return;
    const bg = ssColor(st.bg, 1);
    if (!bg) return;
    for (const v of views("SBFluidSwitcherViewController")) {
      try { v.view().setBackgroundColor_(bg); } catch (e) {}
    }
  } catch (e) {}
}

let ssBusy = false;
function ssRefresh() {
  if (ssBusy) return;
  ssBusy = true;
  try { const { s: st } = ssStyle(); ssApply(); ssBackdrop(st); } catch (e) { log("SwitcherStyle: refresh", e); }
  ssBusy = false;
}

// Hook the switcher controller (only viewDidAppear: — layoutSubviews ran too often).
try {
  if (cls("SBFluidSwitcherViewController")) {
    hook("SBFluidSwitcherViewController", "viewDidAppear:", (self, orig, ...a) => {
      const r = orig(...a);
      try { if (typeof after === "function") after(0.05, ssRefresh); else ssRefresh(); } catch (e) {}
      return r;
    });
    log("SwitcherStyle: hooked SBFluidSwitcherViewController viewDidAppear:");
  } else { log("SwitcherStyle: no class SBFluidSwitcherViewController"); }
} catch (e) { log("SwitcherStyle: hook", e); }

try {
  const ssStop = every(1.5, ssRefresh);
  onPrefs(() => { ssRefresh(); });
  onSwitch(() => { ssRefresh(); });
} catch (e) { log("SwitcherStyle: timers", e); }

ssRefresh();
log("SwitcherStyle: on v1.2 style=" + ssStyle().id + " enabled=" + ssOn() + " cards=" + ssCards().length);
