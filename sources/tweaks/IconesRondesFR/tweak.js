// Icônes Rondes FR : port jinsb de « Circle Icons », de Cyanide (https://github.com/kolbicz/Cyanide-terminus, beta 10,
// Cyanide/tweaks/circleicons.m). Réécrit en JavaScript et traduit en français par YV5B0 le 31/12/2026.
// Licence publique générale GNU Affero v3 : https://www.gnu.org/licenses/agpl-3.0.html
//
// iOS dessine déjà l'icône avec ses coins coupés : il suffit que le calque de son image coupe davantage. La forme
// qu'une app prend en se fermant est réglée à part. iOS jette les icônes des pages cachées et en refait des carrées :
// une « assertion » par page lui demande de toutes les garder.
const HORLOGE = "SBHClockApplicationIconImageView", COIN_IOS = 0.26, COIN_MAX_IOS = 0.28;
let actif = true, coinOrigine = 0, gardees = [], signature = "", avertis = {};
function noter(message) { if (!avertis[message]) { avertis[message] = true; log(message); } }
const connait = (objet, selecteur) => !!objet && !!objet.respondsToSelector_(selecteur);
const fraction = () => Math.min(100, Math.max(60, Number(pref("arrondi")) || 100)) / 200;

const racine = () => cls("SBIconController").sharedInstance().iconManager().rootFolderController();
const pages = () => racine().iconListViews();
const docks = () => views("SBIconListView").filter(l => /^SBIconLocation(Floating)?Dock$/.test(String(l.iconLocation())));

// La forme d'ouverture et de fermeture d'une app : [largeur, hauteur, échelle, rayon]
function formeZoom(objet, part) {
  if (!connait(objet, "iconImageInfo") || !connait(objet, "setIconImageInfo:")) return;
  const info = objet.iconImageInfo();
  if (!Array.isArray(info) || info.length !== 4) return;
  const [largeur, hauteur, echelle, rayon] = info;
  if (!(largeur >= 20 && largeur <= 200 && echelle >= 1 && echelle <= 4)) return;
  const avant = rayon / largeur;
  if (!coinOrigine && avant > 0.05 && avant < COIN_MAX_IOS) coinOrigine = avant;
  const voulu = largeur * (part || coinOrigine || COIN_IOS);
  if (Math.abs(rayon - voulu) > 0.01) objet.setIconImageInfo_([largeur, hauteur, echelle, voulu]);
}
// L'icône Horloge a ses aiguilles et une vue à elle : ce sont les coins d'UIKit qui comptent.
function coinsHorloge(image, part, largeur) {
  if (!connait(image, "setCornerConfiguration:")) return;
  const config = cls("UICornerConfiguration");
  if (!config) return;
  let coins = null;
  if (!part) coins = connait(config, "unspecifiedConfiguration") ? config.unspecifiedConfiguration() : null;
  else if (part === 0.5) coins = connait(config, "capsuleConfiguration") ? config.capsuleConfiguration() : null;
  else if (connait(config, "configurationWithUniformRadius:"))
    coins = config.configurationWithUniformRadius_(cls("UICornerRadius").fixedRadius_(largeur * part));
  if (coins) image.setCornerConfiguration_(coins);        // jamais avec rien : iOS plante
}
// part : rayon en part de la largeur, 0 pour la forme d'iOS
function former(image, part) {
  const largeur = image.bounds()[2], calque = image.layer();
  if (!(largeur >= 20 && largeur <= 200)) return false;
  const horloge = cls(HORLOGE);
  if (horloge && image.isKindOfClass_(horloge)) coinsHorloge(image, part, largeur);
  calque.setCornerRadius_(largeur * part);
  calque.setCornerCurve_(part === 0.5 ? "circular" : "continuous");
  calque.setMasksToBounds_(part > 0);
  if (part) whenGone(calque, "setMasksToBounds:", 0);
  return true;
}
function traiter(liste, part) {
  const plan = connait(liste, "layout") ? liste.layout() : null;
  if (connait(plan, "layoutConfiguration")) formeZoom(plan.layoutConfiguration(), part);
  const classe = cls("SBIconView");
  let total = 0;
  for (const vue of liste.subviews()) {
    if (!vue.isKindOfClass_(classe)) continue;
    const icone = vue.icon();
    if (!icone || icone.isWidgetIcon()) continue;
    const image = vue._iconImageView();
    if (!image || !former(image, part)) continue;
    formeZoom(vue, part);
    total++;
  }
  return total;
}
function relacher() {
  for (const a of gardees) try { a.invalidate(); } catch (e) { noter("page : " + e); }
  gardees = [];
}
function garderIcones(listes) {
  const nouvelles = [];
  for (const liste of listes) {
    if (!connait(liste, "requireAllIconsShownForReason:")) { noter("iOS ne garde pas les icônes des pages cachées"); break; }
    const a = liste.requireAllIconsShownForReason_("Icônes Rondes FR");
    if (connait(a, "invalidate")) { whenGone(a, "invalidate", 0); nouvelles.push(a); }
    if (connait(liste, "layoutIconsIfNeeded")) liste.layoutIconsIfNeeded();
  }
  relacher();                                             // après, pour qu'aucune page ne perde ses icônes entre-temps
  gardees = nouvelles;
}
const releve = listes => listes.map(l => l.model().numberOfIcons()).join();

function essayer(quoi, liste, part) {
  try { return traiter(liste, part); } catch (e) { noter(quoi + " : " + e); return 0; }
}
function appliquer() {
  if (!actif) return;
  const part = fraction(), listes = pages();
  try { garderIcones(listes); } catch (e) { noter("pages : " + e); }
  let total = 0;
  for (const liste of listes) total += essayer("page", liste, part);
  for (const liste of docks()) total += essayer("dock", liste, pref("dock") ? part : 0);
  signature = releve(listes);
  log("icônes arrondies :", total);
}
function retirer() {
  for (const liste of [...pages(), ...docks()]) essayer("retour", liste, 0);
  relacher();
  const vue = connait(racine(), "rootFolderView") ? racine().rootFolderView() : null;
  if (connait(vue, "updateVisibleColumnRange")) vue.updateVisibleColumnRange();
}

// iOS refait parfois la vue de l'horloge, avec sa forme normale.
if (cls(HORLOGE)) hook(HORLOGE, "layoutSubviews", (image, orig) => {
  orig();
  if (!actif) return;
  try {
    const parent = image.superview();
    if (!connait(parent, "iconLocation")) return;
    const lieu = String(parent.iconLocation()), dock = /Dock$/.test(lieu);
    if (!dock && !/^SBIconLocationRoot/.test(lieu)) return;
    const part = dock && !pref("dock") ? 0 : fraction(), largeur = image.bounds()[2];
    if (part && Math.abs(image.layer().cornerRadius() - largeur * part) > 0.1) former(image, part);
  } catch (e) { noter("horloge : " + e); }
});
onPrefs(appliquer);
onSwitch(etat => { actif = etat; avertis = {}; etat ? appliquer() : retirer(); });
// Une app installée, supprimée ou déplacée : quelques questions par minute, pas une surveillance.
every(60, () => { if (actif && releve(pages()) !== signature) appliquer(); });
appliquer();
