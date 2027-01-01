// iPad Dock : le dock de l'iPad, avec les apps récentes, sur iPhone.
// Adapté pour jinsb par YV5B0 (janvier 2027) depuis « iPad Dock » de Cyanide-terminus (kolbicz),
// https://github.com/kolbicz/Cyanide-terminus, lui-même porté de hxhlb/cyanide (Banana).
// Licence GNU AGPL v3, comme l'original : voir LICENSE dans ce dossier.
let actif = true, pose = null, garde = null, avertis = {};
const portes = [];                                                   // tours « toujours oui », à refermer
const connait = (o, s) => !!o && !!o.respondsToSelector_(s);
const lire = (o, s) => connait(o, s) ? o.call(s) : null;
function noter(m) { if (!avertis[m]) { avertis[m] = true; log("iPad Dock : " + m); } }

function endroit() {
  const app = cls("UIApplication").sharedApplication(), G = lire(app, "windowSceneManager");
  const scene = lire(G, "embeddedDisplayWindowScene") || lire(G, "activeDisplayWindowScene");
  const contexte = lire(lire(scene, "delegate"), "_sbWindowSceneContext");
  const icones = cls("SBIconController").sharedInstance(), gestion = lire(icones, "iconManager");
  const liste = lire(lire(gestion, "rootFolderController"), "dockListView") || lire(gestion, "dockListView") || lire(icones, "dockListView");
  return { app, scene, contexte, icones, origine: lire(liste, "superview") };
}
const vueDe = c => lire(c, "floatingDockViewController") || lire(c, "viewController");
function utilisable(c) { return !!c && !!c.isKindOfClass_(cls("SBFloatingDockController")) && !!vueDe(c); }
// Un dock d'iPad déjà créé dans ce SpringBoard : en refaire un deuxième serait une erreur
function dejaLa(e) {
  if (utilisable(garde)) return garde;
  const c = lire(e.contexte, "floatingDockController");
  if (utilisable(c)) return c;
  const F = cls("SBFloatingDockWindow");
  for (const f of F ? e.app.windows() || [] : []) if (f.isKindOfClass_(F)) {
    const d = lire(lire(f, "rootViewController"), "delegate");
    if (utilisable(d)) return d;
    throw "un dock d'iPad existe déjà mais n'est pas réutilisable : faites un respring";
  }
  return null;
}
function ouvrirPortes() {
  const C = cls("SBFloatingDockController");
  if (portes.length) return;
  for (const s of ["isFloatingDockSupported", "isFloatingDockUtilitiesSupported"]) if (connait(C, s)) {
    const tour = always("+SBFloatingDockController", s, 1);
    if (typeof tour === "function") portes.push(tour);
  }
  if (!C.isFloatingDockSupported()) throw "iOS refuse le dock d'iPad";
}
function fermerPortes() { for (const t of portes.splice(0)) t(false); }

function creer(e) {
  const accueil = lire(e.scene, "homeScreenController"), S = "createFloatingDockControllerForWindowScene:";
  for (const o of [e.icones, accueil]) if (connait(o, S)) return o.call(S, e.scene);
  // iOS 27 : la méthode d'iOS vérifie que l'appareil est un iPad. On fait donc ses étapes nous-mêmes.
  const C = cls("SBFloatingDockController"), I = "initWithWindowScene:homeScreenContextProvider:applicationController:", R = "_configureFloatingDockController:forWindowScene:";
  const apps = cls("SBApplicationController") ? cls("SBApplicationController").sharedInstance() : null;
  if (!apps || !connait(accueil, R) || !C.instancesRespondToSelector_(I)) throw "pas de moyen connu de créer le dock sur cette version d'iOS";
  const c = C.alloc().call(I, e.scene, accueil, apps);
  if (!c) throw "iOS n'a pas créé le dock";
  accueil.call(R, c, e.scene);
  if (connait(accueil, "updateHomeScreenTraitOverridesForWindowScene:")) accueil.updateHomeScreenTraitOverridesForWindowScene_(e.scene);
  return c;
}
// Apps récentes et bibliothèque : les réglages qu'iOS garde pour ce dock
function reglages(c) {
  const v = vueDe(c);
  const d = lire(lire(lire(v, "suggestionsViewController"), "suggestionsModel") || lire(v, "suggestionsModel"), "floatingDockDefaults");
  if (!d) noter("réglages du dock introuvables");
  return d;
}
function regler(c) {
  const d = reglages(c);
  if (!d) return;
  for (const [nom, mettre, voulu] of [["recentsEnabled", "setRecentsEnabled:", !!pref("recentes")], ["appLibraryEnabled", "setAppLibraryEnabled:", !!pref("bibliotheque")]]) {
    if (!connait(d, nom) || !connait(d, mettre)) { noter(nom + " absent"); continue; }
    const avant = !!d.call(nom);
    if (!(nom in pose.avant)) pose.avant[nom] = avant;
    if (avant !== voulu) d.call(mettre, voulu);
  }
}
// Le bouton Bibliothèque a besoin de sa propre bibliothèque d'apps
function bibliotheque(e, c) {
  const v = vueDe(c);
  let m = lire(e.contexte, "modalLibraryController") || lire(e.scene, "modalLibraryController");
  if (!m) {
    const S = "createModalLibraryControllerForWindowScene:", L = S + "withLibraryViewController:", accueil = lire(e.scene, "homeScreenController");
    if (!connait(e.contexte, "setModalLibraryController:")) { noter("bibliothèque impossible ici"); return; }
    const avecVue = connait(e.icones, L), par = avecVue || connait(e.icones, S) ? e.icones : connait(accueil, S) ? accueil : null;
    if (!par) { noter("bibliothèque impossible ici"); return; }
    // Une deuxième bibliothèque redemande un geste déjà pris, et iOS s'arrête : on ignore cette demande pendant l'appel seulement
    const tour = always("SBSystemGestureManager", "addGestureRecognizer:withType:", 0);
    if (typeof tour !== "function") { noter("geste non suspendu, bibliothèque laissée de côté"); return; }
    try { m = avecVue ? par.call(L, e.scene, null) : par.call(S, e.scene); } finally { tour(false); }
    if (!m) { noter("iOS n'a pas créé la bibliothèque du dock"); return; }
    e.contexte.setModalLibraryController_(m);
  }
  pose.modale = m;
  const b = lire(m, "libraryViewController");
  if (b && connait(v, "configureForPresentingLibraryViewController:")) v.configureForPresentingLibraryViewController_(b);
}
function bouton(c, oui) {
  const v = vueDe(c);
  if (connait(v, "setLibraryPodIconEnabled:")) v.setLibraryPodIconEnabled_(oui);
  if (oui && connait(v, "_rebuildLibraryPodIcon")) v.call("_rebuildLibraryPodIcon");
  if (connait(v, "setLibraryPodIconVisible:")) v.setLibraryPodIconVisible_(oui);
}
function ranger(c) {
  const v = vueDe(c);
  if (connait(v, "_resizeDockForChangedNumberOfIconsAnimated:")) v.call("_resizeDockForChangedNumberOfIconsAnimated:", false);
  if (connait(v, "layoutUserControlledIconListsWithAnimationType:forceRelayout:")) v.call("layoutUserControlledIconListsWithAnimationType:forceRelayout:", 0, true);
  const vue = lire(v, "view");
  if (vue) { vue.setNeedsLayout(); vue.layoutIfNeeded(); }
}

// ======== la page Bibliothèque d'apps ========
// Avec le dock d'iPad, ses groupes ne s'ouvraient plus. Tant que cette page est affichée (le dock y est caché),
// iOS retrouve donc ses réponses d'iPhone : pas de dock flottant, pas de bibliothèque à part.
let surPage = false, decrit = false;
function pageVisible() {
  const F = cls("SBFloatingDockWindow"), W = Math.min(device.width, device.height), H = Math.max(device.width, device.height);
  const A = cls("UIApplication").sharedApplication(), devant = lire(A, ["sb_frontmostApplication", "_accessibilityFrontMostApplication"].find(x => connait(A, x)) || "sb_frontmostApplication");
  if (devant && String(devant.bundleIdentifier()) !== "com.apple.springboard") return false;      // une app est ouverte par-dessus
  for (const l of views("SBIconListView")) {
    if (!/^SBIconLocationAppLibrary/.test(String(l.iconLocation() || ""))) continue;
    const f = l.window();
    if (!f || (F && f.isKindOfClass_(F))) continue;
    const c = l.call("convertRect:toView:", l.bounds(), null), x = c[0] + c[2] / 2, y = c[1] + c[3] / 2;
    if (c[2] > 20 && x > W * 0.1 && x < W * 0.9 && y > 0 && y < H) return true;
  }
  return false;
}
function pageBibliotheque(oui) {
  if (!pose || oui === surPage) return;
  surPage = oui;
  for (const t of portes) t(!oui);
  if (pose.modale) pose.e.contexte.setModalLibraryController_(oui ? null : pose.modale);
  noter(oui ? "page Bibliothèque : réponses d'iPhone" : "page quittée : réponses d'iPad");
  if (oui && !decrit) { decrit = true; decrire(); }
}
// Pour corriger la suite si besoin : ce que cette version d'iOS propose pour ouvrir un groupe
function decrire() {
  for (const nom of ["SBLibraryViewController", "SBHLibraryViewController", "SBHLibraryCategoriesRootFolderController", "SBHLibraryPodFolderController", "SBHLibraryCategoryFolderController"]) try {
    const C = cls(nom);
    if (!C) continue;
    const m = [...new Set(String(C._shortMethodDescription()).match(/[\w:]*(?:[Ee]xpand|[Pp]ush|[Oo]penFolder|[Tt]apped)[\w:]*/g) || [])];
    log("iPad Dock : " + nom + " - " + (m.slice(0, 14).join(", ") || "rien"));
  } catch (x) { noter(nom + " : " + x); }
}
function suivre() {
  if (!pose || !actif) return;
  try { pageBibliotheque(!!pref("reparer") && pageVisible()); } catch (x) { noter("page Bibliothèque : " + x); }
}

// ======== poser et retirer ========
function poser() {
  if (pose || !actif) return;
  if (typeof newClass !== "function") { log("iPad Dock : activez « Stay without jinsb » dans les réglages de jinsb, rien n'a été changé"); return; }
  if (Number(cls("UIDevice").currentDevice().userInterfaceIdiom()) === 1) { log("iPad Dock : cet iPad a déjà ce dock"); return; }
  const e = endroit();
  for (const [nom, o] of [["scène", e.scene], ["contexte", e.contexte], ["dock d'origine", e.origine]]) if (!o) throw nom + " introuvable, rien n'a été changé";
  if (!cls("SBFloatingDockController") || !connait(e.contexte, "setFloatingDockController:")) throw "cette version d'iOS n'a pas ce dock, rien n'a été changé";
  pose = { e, controleur: null, avant: {} };
  try {
    ouvrirPortes();
    const trouve = dejaLa(e), c = trouve || creer(e);
    if (!utilisable(c)) throw "le dock créé n'est pas utilisable";
    garde = pose.controleur = c;
    regler(c);
    e.contexte.setFloatingDockController_(c);
    if (pref("bibliotheque")) bibliotheque(e, c);
    bouton(c, !!pref("bibliotheque"));
    e.origine.setHidden_(true);
    e.origine.setNeedsLayout();
    ranger(c);
    log("iPad Dock : en place,", trouve ? "dock réutilisé" : "dock créé", "- récentes", !!pref("recentes"), "- bibliothèque", !!pref("bibliotheque"));
  } catch (x) { retirer(); throw x; }
}
function retirer() {
  const p = pose;
  if (!p) return;
  try { pageBibliotheque(false); } catch (x) { noter("retour : " + x); }
  pose = null;
  const essai = f => { try { f(); } catch (x) { noter("retour : " + x); } };
  essai(() => p.e.origine.setHidden_(false));                         // d'abord le dock d'origine, quoi qu'il arrive
  essai(() => p.e.origine.setNeedsLayout());
  essai(() => { const d = p.controleur && reglages(p.controleur); if (d) for (const [nom, mettre] of [["recentsEnabled", "setRecentsEnabled:"], ["appLibraryEnabled", "setAppLibraryEnabled:"]]) if (nom in p.avant) d.call(mettre, p.avant[nom]); });
  essai(() => p.e.contexte.setFloatingDockController_(null));
  essai(fermerPortes);
}
function essayer() { try { poser(); } catch (x) { log("iPad Dock : " + x); } }
onPrefs(() => {
  if (!pose) return;
  try {
    const c = pose.controleur, b = !!pref("bibliotheque");
    regler(c);
    if (b) bibliotheque(pose.e, c);
    bouton(c, b);
    ranger(c);
  } catch (x) { noter("réglages : " + x); }
});
onSwitch(etat => { actif = etat; avertis = {}; if (etat) essayer(); else { retirer(); log("iPad Dock : dock d'origine remis"); } });
every(0.3, suivre);
after(4, essayer);                                                   // laisse l'injection se terminer
