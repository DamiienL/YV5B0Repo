// ColorBattery : la batterie de la barre d'état est verte, orange ou rouge selon son niveau, ou des couleurs choisies dans les réglages.
// Pendant la charge et en mode économie d'énergie, iOS garde ses propres couleurs (vert, jaune).
// Par YV5B0. Licence GPLv3.
const CLASSES = ["STUIStatusBarBatteryView", "STUIStatusBarStaticBatteryView"].filter(n => cls(n));
let actif = true, occupe = false, avertis = {}, colorees = 0;
const origines = {};                                       // la couleur d'iOS pour chaque batterie, à lui rendre ensuite
function noter(m) { if (!avertis[m]) { avertis[m] = true; log("ColorBattery : " + m); } }
const connait = (o, s) => !!o && !!o.respondsToSelector_(s);
const adresse = v => (String(v).match(/0x[0-9a-f]+/i) || [])[0] || "";
const rvb = h => cls("UIColor").call("colorWithRed:green:blue:alpha:", parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4), 16) / 255, 1);
const TEINTES = { Green: "30D158", Orange: "FF9F0A", Red: "FF453A", Yellow: "FFD60A", Teal: "40C8E0", Blue: "0A84FF", Purple: "BF5AF2", Pink: "FF375F", White: "FFFFFF", Gray: "8E8E93", Black: "000000" };
const DEPART = ["Green", "Orange", "Red"];
// Les trois couleurs, de la plus haute à la plus basse ; null : celle d'iOS. « Custom » les prend dans l'ordre du champ de texte
let palette = [], lue = "";
function lirePalette() {
  const choix = ["haut", "milieu", "bas"].map(k => String(pref(k))), perso = String(pref("perso") || ""), cle = choix.join() + perso;
  if (cle === lue) return;
  lue = cle;
  const codes = perso.split(/[\s,;]+/).filter(x => x).map(x => x.replace("#", "")).map(x => /^[0-9a-f]{3}$/i.test(x) ? x.replace(/./g, "$&$&") : x);
  palette = choix.map((c, i) => {
    if (c === "iOS color") return null;
    const h = c === "Custom" ? codes[Math.min(i, codes.length - 1)] : TEINTES[c];
    return rvb(/^[0-9a-f]{6}$/i.test(h || "") ? h : TEINTES[DEPART[i]]);
  });
}
const posees = {};                                         // la couleur que nous avons mise sur chaque batterie
const pareil = (a, b) => !!a && !!a.isEqual_(b);

function niveau(b) {
  let n = connait(b, "chargePercent") ? Number(b.chargePercent()) : -1;
  if (!(n >= 0 && n <= 1)) { const a = cls("UIDevice").currentDevice(); a.setBatteryMonitoringEnabled_(true); n = Number(a.batteryLevel()); }
  return n >= 0 ? Math.round(n * 100) : -1;
}
function colorer(b) {
  if (occupe) return;                                      // changer la couleur relance la mise à jour de la batterie
  occupe = true;
  try {
    lirePalette();
    const avant = b.fillColor(), a = adresse(b), notre = pareil(avant, posees[a]) || (!posees[a] && palette.some(c => pareil(avant, c)));
    if (!actif) {
      if (notre) b.setFillColor_(origines[a] || cls("UIColor").labelColor());
      delete origines[a]; delete posees[a];
      return;
    }
    const n = niveau(b);
    if (n < 0) return;
    const voulue = palette[n > 50 ? 0 : n > 20 ? 1 : 2];
    if (!notre && avant) origines[a] = avant;
    if (!voulue) { if (notre) b.setFillColor_(origines[a] || cls("UIColor").labelColor()); delete posees[a]; return; }
    posees[a] = voulue;
    if (!pareil(avant, voulue)) { b.setFillColor_(voulue); colorees++; }
  } catch (e) { noter("couleur : " + e); } finally { occupe = false; }
}
const ours = b => CLASSES.some(n => b.isKindOfClass_(cls(n)));
function toutes() { for (const n of CLASSES) for (const b of views(n)) colorer(b); }

function demarrer() {
  if (!CLASSES.length) { log("ColorBattery : batterie introuvable sur cette version d'iOS"); return; }
  const poses = [];
  // le style change avec le fond, clair ou sombre : iOS remet alors sa couleur
  for (const n of CLASSES) poses.push(!!hook(n, "applyStyleAttributes:", (b, orig) => { const r = orig(); colorer(b); return r; }));
  for (const s of ["setChargePercent:", "setChargingState:", "didMoveToWindow"])
    poses.push(!!hook("_UIBatteryView", s, (b, orig) => { const r = orig(); if (ours(b)) colorer(b); return r; }));
  toutes();
  every(10, () => { if (actif) toutes(); });
  log("ColorBattery : crochets", poses.join(" "), "- batteries colorées", colorees);
}
onPrefs(() => { if (actif) toutes(); });
onSwitch(etat => { actif = etat; avertis = {}; toutes(); });
after(2, demarrer);                                       // laisse l'injection se terminer
