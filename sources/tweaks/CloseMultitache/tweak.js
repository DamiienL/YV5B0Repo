// CloseMultitâche : un bouton dans le sélecteur d'apps, qui ferme toutes les apps d'un coup.
// Le bouton a sa propre petite fenêtre, montrée seulement quand le sélecteur est ouvert. Licence GPLv3.
const ETIQUETTE = 730600, CARTE = "SBFluidSwitcherItemContainer";
let actif = true, fenetre = null, bouton = null, visible = false, vus = 0, attente = 0, occupe = false, cartes = [], avertis = {};
function noter(m) { if (!avertis[m]) { avertis[m] = true; log("CloseMultitâche : " + m); } }
const connait = (o, s) => !!o && !!o.respondsToSelector_(s);
const app = () => cls("UIApplication").sharedApplication();
const simple = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const W = Math.min(device.width, device.height), H = Math.max(device.width, device.height);

// ======== le sélecteur d'apps d'iOS ========
let chef = null;
function selecteur() {
  if (chef) return chef;
  for (const nom of ["SBMainSwitcherControllerCoordinator", "SBMainSwitcherViewController"]) {
    const c = cls(nom);
    if (!c) continue;
    // « IfExists » d'abord : l'autre peut lancer une longue préparation
    for (const s of ["sharedInstanceIfExists", "sharedInstance"]) if (connait(c, s)) { chef = c.call(s); if (chef) return chef; break; }
  }
  return null;
}
// Ce que dit iOS : true, false, ou null s'il ne répond pas à cette question
function annonce() {
  const s = selecteur();
  for (const q of ["isAnySwitcherVisible", "isMainSwitcherVisible", "isSwitcherVisible"]) if (connait(s, q)) return !!s.call(q);
  return null;
}
// Ce que montrent les cartes : une app ouverte remplit l'écran, une carte du sélecteur est plus petite
function page(carte) {
  let etage = [carte];
  for (let i = 0; i < 3; i++) {
    const suite = [];
    for (const v of etage) for (const e of v.subviews()) { if (/PageView/.test(String(e))) return e; suite.push(e); }
    etage = suite.slice(0, 12);
  }
  return carte;
}
function regard() {
  cartes = cartes.filter(c => !!c.vue.window());
  if (!cartes.length) return null;
  for (const c of cartes.slice(-5)) {
    if (!c.page) c.page = page(c.vue);
    const b = c.page.bounds(), r = c.page.convertRect_toView_(b, null), large = Math.min(r[2], r[3]), part = large / W;
    if (!(part > 0.25 && part < 0.96)) continue;
    if (r[0] + r[2] < 20 || r[0] > H || r[1] + r[3] < 20 || r[1] > H) continue;
    let v = c.vue, montre = true;
    for (let i = 0; v && i < 12 && montre; i++, v = v.superview()) if (v.isHidden() || v.alpha() < 0.05) montre = false;
    if (montre) return true;
  }
  return false;
}
function ouvert() {
  const a = annonce();
  if (a === false) return false;
  const r = regard();
  if (a && r === false) noter("iOS dit ouvert, les cartes disent non");
  return a === null ? r === true : r !== false;
}

// ======== fermer ========
function nomDe(id) {
  const c = cls("SBApplicationController");
  const a = connait(c, "sharedInstance") ? c.sharedInstance().applicationWithBundleIdentifier_(id) : null;
  return a && connait(a, "displayName") ? String(a.displayName() || "") : "";
}
function enLecture() {
  const c = cls("SBMediaController");
  if (!connait(c, "sharedInstance")) return "";
  const m = c.sharedInstance(), a = connait(m, "nowPlayingApplication") ? m.nowPlayingApplication() : null;
  return a ? String(a.bundleIdentifier()) : "";
}
function identifiants() {
  const s = selecteur(), ids = [];
  const piles = connait(s, "recentAppLayouts") ? s.recentAppLayouts() : cartes.filter(c => connait(c.vue, "appLayout")).map(c => c.vue.appLayout());
  for (const pile of piles || []) {
    if (!connait(pile, "allItems")) continue;
    for (const e of pile.allItems() || []) {
      const id = connait(e, "bundleIdentifier") ? String(e.bundleIdentifier() || "") : "";
      if (id && !ids.includes(id)) ids.push(id);
    }
  }
  return ids;
}
function vibrer(type) {
  if (!pref("vibration")) return;
  const g = cls("UINotificationFeedbackGenerator");
  if (g) g.alloc().init().notificationOccurred_(type);        // 0 : réussi, 1 : attention
}
function toutFermer() {
  const s = selecteur();
  if (!connait(s, "_deleteAppLayoutsMatchingBundleIdentifier:")) { noter("cette version d'iOS ne permet pas de fermer les apps ainsi"); vibrer(1); return; }
  const musique = pref("musique") ? enLecture() : "", gardes = String(pref("garder") || "").split(",").map(simple).filter(Boolean);
  const file = identifiants().filter(id => {
    if (id === musique) return false;
    const nom = simple(nomDe(id));
    return !(pref("outils") && /jinsb|cyanide/i.test(nom + " " + id)) && !gardes.includes(nom);
  });
  log("CloseMultitâche : " + file.length + " app(s) à fermer");
  vibrer(file.length ? 0 : 1);
  if (!file.length) return;
  occupe = true;
  const suite = () => {                                        // l'une après l'autre, pour voir partir les cartes
    const id = file.shift();
    if (!id) { occupe = false; return; }
    s.call("_deleteAppLayoutsMatchingBundleIdentifier:", id);
    after(0.06, suite);
  };
  suite();
}
function toucher() {
  if (!actif || !visible || occupe) return;
  if (pref("confirmer") && Date.now() > attente) {
    attente = Date.now() + 2500;
    habiller(true); placer();
    after(2.6, () => { if (Date.now() >= attente) { habiller(); placer(); } });
    return;
  }
  attente = 0;
  habiller(); placer();
  toutFermer();
}

// ======== langues ========
// [bouton, confirmation]
const LANGUES = {
  fr: ["Tout fermer", "Confirmer ?"], en: ["Close All", "Confirm?"], es: ["Cerrar todo", "¿Confirmar?"], de: ["Alle schließen", "Bestätigen?"],
  it: ["Chiudi tutto", "Confermi?"], pt: ["Fechar tudo", "Confirmar?"], nl: ["Sluit alles", "Bevestigen?"], pl: ["Zamknij wszystko", "Potwierdzić?"],
  tr: ["Tümünü kapat", "Onayla?"], ru: ["Закрыть все", "Подтвердить?"], uk: ["Закрити все", "Підтвердити?"], ar: ["إغلاق الكل", "تأكيد؟"], vi: ["Đóng tất cả", "Xác nhận?"],
  zh: ["全部关闭", "确认？"], "zh-Hant": ["全部關閉", "確認？"], ja: ["すべて閉じる", "確認しますか？"], ko: ["모두 닫기", "확인할까요?"]
};
const CHOIX = { "Français": "fr", "English": "en", "Español": "es", "Deutsch": "de", "Italiano": "it", "Português": "pt", "Nederlands": "nl", "Polski": "pl", "Türkçe": "tr",
  "Русский": "ru", "Українська": "uk", "العربية": "ar", "Tiếng Việt": "vi", "简体中文": "zh", "繁體中文": "zh-Hant", "日本語": "ja", "한국어": "ko" };
function langue() {
  const choix = CHOIX[pref("langue")];
  if (choix) return choix;
  for (const l of cls("NSLocale").preferredLanguages() || []) {        // celles de l'iPhone, par ordre de préférence
    const t = String(l);
    if (/^zh/.test(t)) return /Hant|TW|HK|MO/.test(t) ? "zh-Hant" : "zh";
    if (LANGUES[t.slice(0, 2)]) return t.slice(0, 2);
  }
  return "en";
}
const largeur = t => Math.round(Math.min(300, Math.max(140, 66 + Array.from(t).reduce((n, c) => n + (c.charCodeAt(0) > 0x2E00 ? 17.5 : 9.3), 0))));

// ======== le bouton ========
function scene() {
  const a = app();
  if (connait(a, "windowSceneManager")) {
    const g = a.windowSceneManager(), s = connait(g, "activeDisplayWindowScene") ? g.activeDisplayWindowScene() : null;
    if (s) return s;
  }
  const f = a.keyWindow() || (a.windows() || [])[0];
  return f ? f.windowScene() : null;
}
const ROND = 58;
let TAILLE = [168, 48];
const rond = () => /^Ro[nu]/.test(pref("forme"));
function habiller(demande) {
  if (!bouton) return;
  const C = cls("UIButtonConfiguration"), U = cls("UIColor"), rouge = /rouge|red/i.test(pref("style")) || !!demande, mots = LANGUES[langue()];
  const mot = demande ? mots[1] : String(pref("texte") || "").trim() || mots[0];
  const sorte = (rouge ? ["prominentGlassButtonConfiguration"] : ["glassButtonConfiguration"]).concat("grayButtonConfiguration").find(s => connait(C, s));
  const c = C.call(sorte);
  if (rond()) {                                                 // comme la lampe et l'appareil photo de l'écran verrouillé
    TAILLE = [ROND, ROND];
    c.setImage_(cls("UIImage").systemImageNamed_(demande ? "checkmark" : "trash.fill"));
    c.setPreferredSymbolConfigurationForImage_(cls("UIImageSymbolConfiguration").call("configurationWithPointSize:weight:", 23, 5));
    c.setContentInsets_([0, 0, 0, 0]);
  } else {
    TAILLE = [largeur(mot), 48];
    c.setTitle_(mot);
    c.setImage_(cls("UIImage").systemImageNamed_(demande ? "exclamationmark" : "xmark"));
    c.setImagePadding_(8);
  }
  c.setCornerStyle_(4);                                        // en gélule
  c.setBaseForegroundColor_(U.whiteColor());
  if (rouge) c.setBaseBackgroundColor_(U.systemRedColor());
  bouton.setConfiguration_(c);
  bouton.setAccessibilityLabel_(mot);
}
function construire() {
  if (fenetre) return true;
  const s = scene();
  if (!s) return false;
  for (const f of views("UIWindow")) if (f.tag() === ETIQUETTE) f.setHidden_(true);
  const f = cls("UIWindow").alloc().initWithWindowScene_(s);
  f.setTag_(ETIQUETTE);
  f.setWindowLevel_(9000);
  f.setBackgroundColor_(cls("UIColor").clearColor());
  f.setOpaque_(false);
  f.setOverrideUserInterfaceStyle_(2);
  bouton = cls("UIButton").buttonWithType_(0);
  bouton.setTag_(ETIQUETTE);
  // L'action ne fait rien d'elle-même : c'est son passage que le crochet plus bas remarque.
  bouton.addTarget_action_forControlEvents_(bouton, "setNeedsLayout", 64);
  f.addSubview_(bouton);
  whenGone(f, "setHidden:", 1);
  fenetre = f;
  habiller();
  return true;
}
function orientation() {
  const a = app(), o = connait(a, "activeInterfaceOrientation") ? Number(a.activeInterfaceOrientation()) : 1;
  return o >= 1 && o <= 4 ? o : 1;
}
function placer() {
  const o = orientation(), cote = o >= 3, haut = /haut|top/i.test(pref("position")), d = haut ? (cote ? 36 : 78) : (cote ? 44 : rond() ? 87 : 76);
  const loin = (cote ? W : H) / 2 - d, dy = haut ? -loin : loin;          // du centre de l'écran, dans le sens de l'interface
  const [l, h] = TAILLE, [a, b] = cote ? [h, l] : [l, h], angle = [0, 0, Math.PI, Math.PI / 2, -Math.PI / 2][o], c = Math.cos(angle), s = Math.sin(angle);
  const bord = (cote ? H : W) / 2 - (rond() ? 83 : l / 2 + 24), dx = /gauche|left/.test(pref("position")) ? -bord : /droite|right/.test(pref("position")) ? bord : 0;
  const x = W / 2 + dx * c - dy * s, y = H / 2 + dx * s + dy * c;
  fenetre.setFrame_([x - a / 2, y - b / 2, a, b]);
  bouton.setTransform_([1, 0, 0, 1, 0, 0]);
  bouton.setBounds_([0, 0, l, h]);
  bouton.setCenter_([a / 2, b / 2]);
  bouton.setTransform_([c, s, -s, c, 0, 0]);
}
function fondu(vers) {
  const V = cls("UIView");
  V.beginAnimations_context_(null, null);
  V.setAnimationDuration_(0.22);
  fenetre.setAlpha_(vers);
  V.commitAnimations();
}
function montrer(oui) {
  if (oui === visible) return;
  if (oui) {
    if (!construire()) { noter("pas encore d'écran où poser le bouton"); return; }
    visible = true;
    attente = 0;
    habiller(); placer();
    fenetre.setAlpha_(0);
    fenetre.setHidden_(false);
    fondu(1);
    noter("sélecteur ouvert, bouton affiché");
  } else {
    visible = false;
    fondu(0);
    after(0.25, () => { if (!visible) fenetre.setHidden_(true); });
  }
}

// ======== surveillance ========
function verifier() {
  if (!actif) return;
  try {
    const o = ouvert();
    vus = o ? vus + 1 : 0;
    if (!o) montrer(false); else if (vus >= 2) montrer(true);          // deux fois de suite : pas pendant un simple retour à l'accueil
  } catch (e) { noter("surveillance : " + e); }
}
let regle = false;
function demarrer() {
  if (regle) return;
  regle = true;
  const retenir = vue => { if (!cartes.some(c => c.vue.isEqual_(vue))) cartes.push({ vue, page: null }); if (cartes.length > 40) cartes.shift(); };
  for (const v of views(CARTE)) retenir(v);
  const a = hook(CARTE, "didMoveToWindow", (vue, orig) => { orig(); after(0, () => { try { if (vue.window()) retenir(vue); } catch (e) { noter("carte : " + e); } }); });
  const b = hook("UIControl", "sendAction:to:forEvent:", (c, orig, action, cible, evenement) => {
    if (c.tag() === ETIQUETTE) after(0, () => { try { toucher(); } catch (e) { occupe = false; noter("fermeture : " + e); } });
    return orig();
  });
  const s = selecteur();
  log("CloseMultitâche : crochets", a, b, "- sélecteur", s ? String(s).slice(0, 48) : "introuvable", "- visible :", annonce(), "- liste :", connait(s, "recentAppLayouts"), "- langue :", langue(), "- fermeture :", connait(s, "_deleteAppLayoutsMatchingBundleIdentifier:"));
  every(0.35, verifier);
}
onPrefs(() => { if (fenetre) { habiller(); placer(); } });
onSwitch(etat => { actif = etat; avertis = {}; if (!etat && visible) montrer(false); });
after(3, demarrer);
