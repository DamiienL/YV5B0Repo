// Horloge FR : date, heure et batterie en français sur l'écran verrouillé.
const CLASSE = "SBFLockScreenDateView";
const TAG = 730200;            // le bloc ; ses trois lignes portent TAG+1, TAG+2, TAG+3
let actif = true, enCours = false, dernierTexte = "", derniereMinute = 0;

const nombre = cle => Number(pref(cle)) || 0;
const minuteActuelle = () => Math.floor(Date.now() / 60000);

// ---- textes ----
const JOURS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
function texteDate(d) {
  const j = d.getDate();
  return JOURS[d.getDay()] + " " + (j === 1 ? "1er" : j) + " " + MOIS[d.getMonth()];
}
const texteHeure = d => String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
function texteBatterie() {
  const appareil = cls("UIDevice").currentDevice();
  appareil.setBatteryMonitoringEnabled_(true);
  const niveau = appareil.batteryLevel(), etat = appareil.batteryState();
  if (niveau < 0) return "";
  const mot = etat === 3 ? "Chargée" : etat === 2 ? "En charge" : "Batterie";
  return mot + " " + Math.round(niveau * 100) + " %";
}
function lignes() {
  const d = new Date();
  return [pref("voirDate") ? texteDate(d) : "", texteHeure(d), pref("voirBatterie") ? texteBatterie() : ""];
}

// ---- vues ----
function creerPile(hote) {
  const pile = cls("UIView").alloc().init();
  pile.setTag_(TAG);
  pile.setUserInteractionEnabled_(false);
  for (let i = 1; i <= 3; i++) {
    const ligne = cls("UILabel").alloc().init();
    ligne.setTag_(TAG + i);
    ligne.setAdjustsFontSizeToFitWidth_(true);
    pile.addSubview_(ligne);
  }
  whenGone(pile, "removeFromSuperview", 0);   // si jinsb se ferme, l'horloge d'iOS revient
  hote.addSubview_(pile);
  return pile;
}
function masquerOriginal(hote, masquer) {
  for (const vue of hote.subviews()) {
    if (vue.tag() === TAG || vue.isHidden() === masquer) continue;
    if (masquer) whenGone(vue, "setHidden:", 0);
    vue.setHidden_(masquer);
  }
}
function teinte(alpha) {
  const code = String(pref("couleur") || "").replace("#", "").trim();
  const v = /^[0-9a-f]{6}$/i.test(code) ? parseInt(code, 16) : 0xffffff;
  return cls("UIColor").call("colorWithRed:green:blue:alpha:", ((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255, alpha);
}
function placer(hote, pile, textes) {
  const parent = hote.superview(), cadre = hote.frame();
  const largeur = parent ? parent.bounds()[2] : hote.bounds()[2];
  const fenetre = hote.window(), encoche = Math.max(20, fenetre ? fenetre.safeAreaInsets()[0] : 47);
  const marge = nombre("marge");
  let hauteur = 0;
  textes.forEach((t, i) => { if (t) hauteur += Math.ceil(nombre(i === 1 ? "tailleHeure" : "tailleTexte") * 1.25); });
  const voulu = [marge - (parent ? cadre[0] : 0), Math.max(0, encoche + 20 - cadre[1]) + nombre("haut"), Math.max(80, largeur - 2 * marge), hauteur];
  const actuel = pile.frame();
  if (!voulu.some((v, i) => Math.abs(v - actuel[i]) > 0.5)) return false;
  pile.setFrame_(voulu);
  return true;
}
function remplir(pile, textes) {
  const alignement = Math.max(0, ["Gauche", "Centre", "Droite"].indexOf(pref("position")));
  const alpha = nombre("opacite") / 100, largeur = pile.bounds()[2];
  let y = 0, centreHeure = largeur / 2;
  textes.forEach((texte, i) => {
    const ligne = pile.viewWithTag_(TAG + 1 + i), heure = i === 1;
    ligne.setText_(texte);
    ligne.setHidden_(!texte);
    ligne.setTextAlignment_(alignement);
    ligne.setFont_(cls("UIFont").call("systemFontOfSize:weight:", nombre(heure ? "tailleHeure" : "tailleTexte"), heure ? 0.4 : 0.23));
    ligne.setTextColor_(teinte(heure ? alpha : alpha * 0.75));
    if (!texte) return;
    // chaque ligne a la largeur exacte de son texte, pour connaître le milieu de l'heure
    const l = Math.min(largeur, Math.ceil(ligne.intrinsicContentSize()[0]) + 1);
    const h = Math.ceil(nombre(heure ? "tailleHeure" : "tailleTexte") * 1.25);
    let x = (largeur - l) * alignement / 2;
    if (heure) centreHeure = x + l / 2;
    if (i === 2 && pref("batterieCentree")) x = Math.min(Math.max(0, centreHeure - l / 2), largeur - l);
    ligne.setFrame_([x, y, l, h]);
    y += h;
  });
}
function suivreFondu(hote, pile) { pile.setAlpha_(hote.timeAlpha()); }

function afficher(hote, textes, toutRefaire) {
  let pile = hote.viewWithTag_(TAG);
  const neuve = !pile;
  if (neuve) pile = creerPile(hote);
  const deplacee = placer(hote, pile, textes);
  if (neuve || toutRefaire || deplacee) remplir(pile, textes);
  masquerOriginal(hote, true);
  suivreFondu(hote, pile);
}
function toutAfficher() {
  if (!actif) return;
  const textes = lignes();
  dernierTexte = JSON.stringify(textes); derniereMinute = minuteActuelle();
  for (const hote of views(CLASSE)) afficher(hote, textes, true);
}
function toutRetirer() {
  for (const hote of views(CLASSE)) {
    const pile = hote.viewWithTag_(TAG);
    if (pile) pile.removeFromSuperview();
    masquerOriginal(hote, false);
  }
}

// ---- branchements ----
hook(CLASSE, "layoutSubviews", (hote, orig) => {
  orig();
  if (!actif || enCours) return;
  enCours = true;
  try {
    const change = !dernierTexte || derniereMinute !== minuteActuelle();
    if (change) { dernierTexte = JSON.stringify(lignes()); derniereMinute = minuteActuelle(); }
    afficher(hote, JSON.parse(dernierTexte), change);
  } finally { enCours = false; }
});
hook(CLASSE, "_updateLabelAlpha", (hote, orig) => {   // fondu quand les notifications passent dessus
  orig();
  const pile = actif && hote.viewWithTag_(TAG);
  if (pile) suivreFondu(hote, pile);
});
onPrefs(toutAfficher);
onSwitch(etat => { actif = etat; etat ? toutAfficher() : toutRetirer(); });
every(5, () => { if (actif && JSON.stringify(lignes()) !== dernierTexte) toutAfficher(); });
toutAfficher();
log("Horloge FR : horloges trouvées", views(CLASSE).length);
