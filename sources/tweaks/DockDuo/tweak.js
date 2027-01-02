// DockDuo : le dock à la verticale, sur le bord droit ou gauche, comme sur l'iPhone Duo.
// Le dock reste celui d'iOS : il est placé dans un support tourné, et chaque icône est redressée.
// La grille de l'accueil est resserrée avec les réglages prévus par iOS 27 (les mêmes que dans « home_layout » de Cyanide-terminus).
// Le cercle d'état (batterie, Wi-Fi ou réseau mobile, points de réception) est dessiné ici ; l'idée vient de l'iPhone Duo et de DuoBar (34306), sans reprise de code.
// Par YV5B0. Licence GPLv3.
const W = Math.min(device.width, device.height), H = Math.max(device.width, device.height), MARGE = 10, BORD = 14;
let actif = true, avertis = {}, pose = null, echelles = null;
let redressees = [];                                       // les icônes tournées par nous, pour les remettre si elles quittent le dock
function noter(m) { if (!avertis[m]) { avertis[m] = true; log("DockDuo : " + m); } }
const connait = (o, s) => !!o && !!o.respondsToSelector_(s);
const lire = (o, s) => connait(o, s) ? o.call(s) : null;
const nombre = (cle, bas, haut, defaut) => { const n = Number(pref(cle)); return Math.min(haut, Math.max(bas, Number.isFinite(n) ? n : defaut)); };
const agauche = () => /^Left/.test(pref("cote"));
const proche = (a, b) => !!a && a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) < 0.01);
const DROIT = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

// ======== le dock ========
// Le dock fait un quart de tour : sa gauche va en haut. Chaque icône fait le quart de tour inverse, et reste droite.
const tourne = s => [0, s, -s, 0, 0, 0];
const REDRESSE = [0, -1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
// Le fond du dock dans la vue du dock : c'est lui qu'on aligne
function fondDe(dock) {
  const f = lire(dock, "backgroundView"), r = f ? f.frame() : null, b = dock.bounds();
  return r && r[2] > 100 && r[3] > 30 && r[2] <= b[2] + 1 ? r : [0, 0, b[2], b[3]];
}
function mesurer() {
  const s = nombre("taille", 70, 100, 85) / 100, f = pose.fond, d = pose.cadre, haut = f[2] * s, large = f[3] * s;
  const libre = [(cercleVoulu() ? 62 + CERCLE + ECART : 62) + haut / 2, H - 44 - haut / 2], y = libre[1] > libre[0] ? libre[0] + (libre[1] - libre[0]) * nombre("hauteur", 0, 100, 50) / 100 : H / 2;
  return { s, large, haut, x: agauche() ? MARGE + large / 2 : W - MARGE - large / 2, y, ecart: [f[0] + f[2] / 2 - d[2] / 2, f[1] + f[3] / 2 - d[3] / 2] };
}
function placer() {
  const m = mesurer(), t = tourne(m.s), e = m.ecart;
  pose.support.setTransform_(t);
  pose.support.setBounds_(pose.cadre);
  pose.support.setCenter_([m.x - t[0] * e[0] - t[2] * e[1], m.y - t[1] * e[0] - t[3] * e[1]]);
}
function redresser() {
  const voulu = REDRESSE, garde = [];
  for (const v of redressees) { const p = v.superview(); if (!p || !p.isEqual_(pose.liste)) { v.layer().setSublayerTransform_(DROIT); } else garde.push(v); }
  redressees = garde;
  const C = cls("SBIconView");
  for (const v of pose.liste.subviews()) {
    if (!v.isKindOfClass_(C)) continue;
    const c = v.layer();
    if (!proche(c.sublayerTransform(), voulu)) c.setSublayerTransform_(voulu);
    if (!redressees.some(x => x.isEqual_(v))) redressees.push(v);
  }
}
function trouver() {
  for (const r of views("SBRootFolderView")) {
    if (!r.window()) continue;
    const dock = lire(r, "dockView"), liste = lire(r, "dockListView") || lire(dock, "dockListView");
    if (dock && liste) return { racine: r, dock, liste };
  }
  return null;
}
const genre = v => (String(v).match(/^<([^:;> ]+)/) || [])[1] || "?";
function lignee(v) { const n = []; for (let i = 0; v && i < 8; v = v.superview(), i++) n.push(genre(v)); return n.join(" < "); }
function poser() {
  const t = trouver();
  if (!t) { noter("dock introuvable, nouvel essai dans une seconde"); return; }
  const { racine, dock, liste } = t, cadre = dock.frame(), b = racine.bounds(), parent = dock.superview();
  pose = { parent };
  const enFace = accueilEnFace();
  pose = null;
  if (!enFace) { noter("en attente d'une page d'accueil"); return; }
  if (dock.isHidden()) { noter("le dock d'origine est caché : désactivez iPad Dock, puis faites un respring"); return; }
  // le dock est dans la vue de l'accueil, ou dans une vue plein écran posée dedans (iPhone 14 Plus, iOS 27.0)
  const pb = parent ? parent.bounds() : null;
  if (!pb || Math.abs(pb[2] - b[2]) > 2 || Math.abs(pb[3] - b[3]) > 2 || Math.abs(pb[0]) > 2 || Math.abs(pb[1]) > 2) { noter("le dock est rangé ailleurs (" + String(parent).slice(0, 60) + "), rien n'a été changé"); return; }
  if (!dock.translatesAutoresizingMaskIntoConstraints()) { noter("le dock est attaché par des contraintes, rien n'a été changé"); return; }
  if (b[2] > b[3] || cadre[2] < W * 0.8 || cadre[1] + cadre[3] > H + 2) { noter("dock pas encore en place : " + cadre.map(Math.round)); return; }
  const support = cls("UIView").alloc().init(), rang = parent.subviews().findIndex(v => v.isEqual_(dock));
  pose = { racine, parent, dock, liste, cadre, fond: fondDe(dock), support, rang };
  log("DockDuo : dock", cadre.map(Math.round).join(), "- fond", pose.fond.map(Math.round).join(), "- rang", rang, "sur", parent.subviews().length, "- icônes", liste.subviews().length, "- contenu :", dock.subviews().map(v => genre(v) + (v.isHidden() ? " caché" : "") + " " + v.alpha().toFixed(2)).join(", "));
  log("DockDuo : vues", lignee(dock), "- voisines :", parent.subviews().map(genre).join(", "), "- accueil :", racine.subviews().map(genre).join(", "));
  placer();
  parent.addSubview_(support);                             // au-dessus des pages, pour recevoir les touches
  support.addSubview_(dock);
  redresser();
  grille(true);
  essayerCercle();
}
function retirer() {
  const p = pose;
  pose = null;
  for (const v of redressees) try { v.layer().setSublayerTransform_(DROIT); } catch (e) { noter("icône : " + e); }
  redressees = [];
  if (!p) return;
  const c = p.dock.viewWithTag_(TAG);
  if (c) c.removeFromSuperview();
  cercleFait = "";
  p.parent.insertSubview_atIndex_(p.dock, Math.max(0, p.rang));
  p.dock.setFrame_(p.cadre);
  p.support.removeFromSuperview();
  p.racine.setNeedsLayout();
}

// ======== le cercle d'état ========
const CERCLE = 50, ECART = 14, TAG = 731500;
let cercleFait = "";
const cercleVoulu = () => !!pref("cercle");
const entree = (d, nom) => { const e = lire(d, nom); return e && (!connait(e, "isEnabled") || e.isEnabled()) ? e : null; };
// { avion, wifi : 0 à 3 ou -1, barres : 0 à 4 ou -1, texte : 5G, 4G… }
function reseau() {
  const r = { avion: false, wifi: -1, barres: -1, texte: "" };
  for (const nom of ["STUIStatusBar", "_UIStatusBar"]) for (const b of cls(nom) ? views(nom) : []) {
    const d = lire(b, "currentAggregatedData") || lire(b, "currentData");
    if (!d) continue;
    const a = entree(d, "airplaneModeEntry"), w = entree(d, "wifiEntry"), c = entree(d, "cellularEntry");
    if (a) r.avion = true;
    if (w && connait(w, "displayValue")) r.wifi = Math.max(r.wifi, Number(w.displayValue()));
    if (c && connait(c, "displayValue")) r.barres = Math.max(r.barres, Number(c.displayValue()));
    if (w || c || a) break;
  }
  if (r.wifi <= 0 && !r.avion && cls("STUIStatusBarStringView")) for (const v of views("STUIStatusBarStringView")) {
    const t = String(lire(v, "text") || "").trim();
    if (/^(5G\+?|5G ?UW|5GE|LTE\+?|4G\+?|3G|H\+?|EDGE|E|GPRS)$/.test(t)) { r.texte = t; break; }
  }
  return r;
}
const teinte = (h, a) => cls("UIColor").call("colorWithRed:green:blue:alpha:", (h >> 16) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255, a);
function arc(vue, de, a, epais, couleur) {
  const c = CERCLE / 2, x = d => (d - 90) * Math.PI / 180, l = cls("CAShapeLayer").layer();
  l.setFrame_([0, 0, CERCLE, CERCLE]); l.setContentsScale_(3);
  l.setPath_(cls("UIBezierPath").bezierPathWithArcCenter_radius_startAngle_endAngle_clockwise_([c, c], c - 3, x(de), x(a), true).CGPath());
  l.setFillColor_(null); l.setStrokeColor_(couleur.CGColor()); l.setLineWidth_(epais); l.setLineCap_("round");
  vue.layer().addSublayer_(l);
}
function dessiner(vue, r, charge, branche) {
  const DEBUT = -138, TOUR = 276, niveau = Math.max(0, Math.min(1, charge));
  arc(vue, DEBUT, DEBUT + TOUR, 4, teinte(0xffffff, 0.3));
  if (niveau > 0.01) arc(vue, DEBUT, DEBUT + TOUR * niveau, 4, teinte(branche ? 0x30d158 : niveau <= 0.2 ? 0xff453a : 0xffffff, 1));
  // les quatre points de réception, dans l'ouverture du bas
  for (let i = 0; i < 4; i++) {
    const a = (207 - i * 18) * Math.PI / 180, x = CERCLE / 2 + Math.sin(a) * (CERCLE / 2 - 3), y = CERCLE / 2 - Math.cos(a) * (CERCLE / 2 - 3), p = cls("UIView").alloc().init();
    p.setFrame_([x - 2, y - 2, 4, 4]); p.layer().setCornerRadius_(2); p.setBackgroundColor_(teinte(0xffffff, !r.avion && i < r.barres ? 1 : 0.3));
    vue.addSubview_(p);
  }
  if (r.texte) {
    const e = cls("UILabel").alloc().init();
    e.setFrame_([6, CERCLE / 2 - 9, CERCLE - 12, 18]); e.setText_(r.texte); e.setTextAlignment_(1); e.setTextColor_(teinte(0xffffff, 1));
    e.setFont_(cls("UIFont").call("systemFontOfSize:weight:", r.texte.length > 3 ? 10 : 13, 0.4));
    vue.addSubview_(e);
    return;
  }
  const nom = r.wifi > 0 ? "wifi" : r.avion ? "airplane" : r.barres >= 0 ? "antenna.radiowaves.left.and.right" : "wifi.slash", U = cls("UIImage");
  let image = null;
  if (nom === "wifi") try { image = U.call("systemImageNamed:variableValue:withConfiguration:", nom, Math.min(1, r.wifi / 3), null); } catch (e) { noter("wifi : " + e); }
  image = image || U.systemImageNamed_(nom);
  const v = cls("UIImageView").alloc().init();
  v.setContentMode_(1); v.setImage_(image); v.setTintColor_(teinte(0xffffff, 1)); v.setFrame_([CERCLE / 2 - 10, CERCLE / 2 - 10, 20, 20]);
  vue.addSubview_(v);
}
// Le cercle est rangé dans le dock, pour partir et revenir avec lui ; il est donc redressé et remis à sa taille
function cercle() {
  const ancien = pose.dock.viewWithTag_(TAG);
  if (!cercleVoulu()) { if (ancien) ancien.removeFromSuperview(); cercleFait = ""; return; }
  const a = cls("UIDevice").currentDevice();
  a.setBatteryMonitoringEnabled_(true);
  const r = reseau(), charge = Number(a.batteryLevel()), branche = Number(a.batteryState()) >= 2, m = mesurer(), f = pose.fond;
  const cle = JSON.stringify([r, Math.round(charge * 100), branche, m.s, pose.fond]);
  if (ancien && cle === cercleFait) return;
  cercleFait = cle;
  if (ancien) ancien.removeFromSuperview();
  const v = cls("UIView").alloc().init(), k = 1 / m.s;
  v.setTag_(TAG); v.setUserInteractionEnabled_(false);
  v.setBounds_([0, 0, CERCLE, CERCLE]);
  v.setCenter_([f[0] + f[2] / 2 + (-m.haut / 2 - ECART - CERCLE / 2) * k, f[1] + f[3] / 2]);
  v.setTransform_([0, -k, k, 0, 0, 0]);
  const o = v.layer(); o.setShadowColor_(teinte(0, 1).CGColor()); o.setShadowOpacity_(0.25); o.setShadowRadius_(3); o.setShadowOffset_([0, 0]);
  dessiner(v, r, charge, branche);
  pose.dock.addSubview_(v);
  noter("cercle : " + JSON.stringify(r) + " " + charge);
}
const essayerCercle = () => { try { cercle(); } catch (e) { noter("cercle : " + e); } };

// ======== la grille de l'accueil ========
const marges = {};                                         // les marges d'iOS, par configuration
function grille(vraiment) {
  const m = vraiment ? mesurer() : null;
  let faites = 0;
  for (const l of views("SBIconListView")) try {
    if (!/^SBIconLocationRoot/.test(String(l.iconLocation() || ""))) continue;
    if (!["setAdditionalLayoutInsets:", "additionalLayoutInsets", "setIconContentScale:", "iconContentScale", "layoutIconsNow"].every(s => connait(l, s))) { noter("la grille ne peut pas être resserrée sur cette version d'iOS"); return; }
    let plus = [0, 0, 0, 0], taille = 1;
    if (vraiment) {
      const c = lire(lire(l, "layout"), "layoutConfiguration"), i = c && connait(c, "portraitLayoutInsets") ? c.portraitLayoutInsets() : null;
      if (!i) { noter("marges de la grille introuvables"); return; }
      const g = i[1], d = i[3], place = MARGE + m.large + BORD;                                  // la place du dock
      taille = Math.max(0.6, Math.min(1, (W - place - BORD) / (W - g - d)));
      plus = agauche() ? [0, place - g, 0, BORD - d] : [0, BORD - g, 0, place - d];
      noter("grille : marges d'iOS " + i.map(x => x.toFixed(1)) + " - ajout " + plus.map(x => x.toFixed(1)) + " - taille " + taille.toFixed(3));
    }
    if (proche(l.additionalLayoutInsets(), plus) && Math.abs(l.iconContentScale() - taille) < 0.001) continue;
    l.setAdditionalLayoutInsets_(plus);
    l.setIconContentScale_(taille);
    l.layoutIconsNow();
    faites++;
  } catch (e) { noter("grille : " + e); }
  if (faites) noter("pages resserrées : " + faites);
}

// ======== suivi ========
// iOS pousse le dock sur le côté avec la page Bibliothèque : une fois tourné, il partirait vers le haut ou le bas.
// Sa place de repos est donc celle qu'il a quand une page d'accueil est bien en face ; ailleurs, il s'efface.
function accueilEnFace() {
  for (const l of views("SBIconListView")) {
    if (!/^SBIconLocationRoot/.test(String(l.iconLocation() || "")) || !l.window()) continue;
    const r = l.convertRect_toView_(l.bounds(), pose.parent);
    if (Math.abs(r[0] + r[2] / 2 - W / 2) < 3) return true;
  }
  return false;
}
function suivreAccueil() {
  const f = pose.dock.frame();
  if (proche(f, pose.cadre) || f[1] + f[3] > H + 2 || !accueilEnFace()) return;
  log("DockDuo : place du dock", pose.cadre.map(Math.round).join(), "->", f.map(Math.round).join());
  pose.cadre = f; pose.fond = fondDe(pose.dock);
  placer(); essayerCercle();
}
function effacer() {
  if (!actif || !pose) return;
  try {
    const d = Math.abs(pose.dock.frame()[0] - pose.cadre[0]), a = d < 1 ? 1 : Math.max(0, 1 - d / 140);
    if (Math.abs(pose.support.alpha() - a) > 0.02) pose.support.setAlpha_(a);
  } catch (e) { noter("effacement : " + e); }
}
function suivre() {
  if (!actif) return;
  try {
    if (pose && !pose.dock.window()) { noter("l'accueil a été refait"); const p = pose; pose = null; redressees = []; p.support.removeFromSuperview(); }
    if (!pose) poser();
    if (!pose) return;
    const s = pose.dock.superview();
    if (!s || !s.isEqual_(pose.support)) { noter("iOS a repris le dock"); pose.support.addSubview_(pose.dock); }
    suivreAccueil();
    redresser();
  } catch (e) { noter("suivi : " + e); }
}
function demarrer() {
  // iOS n'agrandit ou ne réduit les icônes d'une page que si cette question répond oui ; à la taille 1 cela ne change rien
  if (cls("SBIconListViewLayoutMetrics")) echelles = always("SBIconListViewLayoutMetrics", "adjustedIconContentScaleToFit", 1);
  suivre();
  every(0.5, suivre);
  every(0.15, effacer);
  every(2, () => { if (actif && pose) { grille(true); essayerCercle(); } });
}
onPrefs(() => { if (actif && pose) try { placer(); redresser(); grille(true); essayerCercle(); } catch (e) { noter("réglages : " + e); } });
onSwitch(etat => {
  actif = etat; avertis = {};
  try { if (etat) { suivre(); if (pose) { grille(true); essayerCercle(); } } else { retirer(); grille(false); log("DockDuo : dock d'origine remis"); } } catch (e) { noter("interrupteur : " + e); }
});
after(4, demarrer);                                       // laisse l'injection se terminer
