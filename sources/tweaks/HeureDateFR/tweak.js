// Heure et Date FR : la date en français sous l'heure, dans la barre d'état, à taille constante.
let actif = true;
const deja = {};
function noter(message) { if (!deja[message]) { deja[message] = true; log("Heure et Date FR :", message); } }
const limite = (v, min, max, defaut) => Math.min(max, Math.max(min, Number(v) || defaut));

// ======== heure et date ========
const TEXTE = "STUIStatusBarStringView";
const JOURS = ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."];
const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const deux = n => String(n).padStart(2, "0");
let interne = false, minute = -1;
const heureActive = () => actif;
const minuteActuelle = () => Math.floor(Date.now() / 60000);

const estHeure = t => typeof t === "string" && /^\d{1,2}[:.]\d{2}(\s?[AP]\.?M\.?)?$/i.test(t.trim());
const estNotre = t => typeof t === "string" && /^\d{2}:\d{2}\n/.test(t);

function textes() {
  const d = new Date(), jour = JOURS[d.getDay()], j = d.getDate(), m = d.getMonth();
  const date = {
    "jeu. 31/12": jour + " " + deux(j) + "/" + deux(m + 1),
    "31/12/2026": deux(j) + "/" + deux(m + 1) + "/" + d.getFullYear()
  }[pref("format")] || jour + " " + (j === 1 ? "1er" : j) + " " + MOIS[m];
  return [deux(d.getHours()) + ":" + deux(d.getMinutes()), date];
}
// Tout ce que le tweak écrit lui-même passe par ici : les crochets laissent alors faire iOS.
function enInterne(action) {
  const avant = interne;
  interne = true;
  try { return action(); } finally { interne = avant; }
}
function poserHeure(vue) {
  const [heure, date] = textes(), police = cls("UIFont");
  const texte = cls("NSMutableAttributedString").alloc().initWithString_(heure + "\n" + date);
  const mettre = (taille, graisse, debut, longueur) =>
    texte.call("addAttribute:value:range:", "NSFont", police.call("systemFontOfSize:weight:", taille, graisse), [debut, longueur]);
  mettre(limite(pref("tailleHeure"), 8, 20, 15), 0.3, 0, heure.length);
  mettre(limite(pref("tailleDate"), 5, 14, 9), 0.23, heure.length + 1, date.length);
  enInterne(() => {
    vue.setNumberOfLines_(2);
    vue.setTextAlignment_(1);
    vue.setAttributedText_(texte);
  });
}
function rendreHeure(vue) {
  enInterne(() => {
    vue.setNumberOfLines_(1);
    vue.setFont_(cls("UIFont").call("systemFontOfSize:weight:", 17, 0.3));
    vue.setText_(textes()[0]);
  });
}
function toutesLesHeures() {
  minute = minuteActuelle();
  for (const vue of views(TEXTE)) {
    const t = vue.text();
    if (heureActive()) { if (estHeure(t) || estNotre(t)) poserHeure(vue); }
    else if (estNotre(t)) rendreHeure(vue);
  }
}
hook(TEXTE, "setText:", (vue, orig, t) => {
  if (!interne && heureActive() && estHeure(t)) { poserHeure(vue); return; }
  if (!interne && vue.numberOfLines() === 2 && !estNotre(t)) enInterne(() => vue.setNumberOfLines_(1));
  orig();
});
hook(TEXTE, "setAttributedText:", (vue, orig, t) => {
  if (!interne && heureActive() && t && estHeure(t.string())) { poserHeure(vue); return; }
  orig();
});
// iOS remet sa grande police en changeant d'application : on garde ses couleurs, puis on repose nos tailles.
hook(TEXTE, "applyStyleAttributes:", (vue, orig) => {
  if (!heureActive() || !estNotre(vue.text())) { orig(); return; }
  enInterne(orig);
  poserHeure(vue);
});
hook(TEXTE, "setFont:", (vue, orig) => {
  if (!interne && heureActive() && estNotre(vue.text())) return;
  orig();
});

// ======== branchements ========
function tout() {
  for (const cle of Object.keys(deja)) delete deja[cle];
  try { toutesLesHeures(); } catch (e) { noter("heure : " + e); }
}
onPrefs(tout);
onSwitch(etat => { actif = etat; tout(); });
every(5, () => {
  if (heureActive() && minute !== minuteActuelle()) toutesLesHeures();
});
tout();
