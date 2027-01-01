// DockBounce : une app du dock sautille quand elle reçoit une notification.
// L'arrivée est repérée par la pastille de l'app, et par le centre de notifications quand iOS le permet.
// Par YV5B0. Licence GPLv3.
const CLE = "yv5b0.saut", ICONE = "SBIconView", CYCLE = 1.6;
let actif = true, avertis = {}, dock = [], tour = 0, essai = null, finEssai = 0;
const connues = {};          // app -> { pastille } au dernier passage
const sauts = {};            // app -> { fin, pastille } ; fin : 0 tant que le dock n'a pas été vu, Infinity jusqu'à l'ouverture
function noter(m) { if (!avertis[m]) { avertis[m] = true; log("DockBounce : " + m); } }
const connait = (o, s) => !!o && !!o.respondsToSelector_(s);

// ======== ce qu'on regarde ========
function listes() {
  if (!dock.length || tour % 10 === 0 || dock.some(l => !l.window()))
    dock = views("SBIconListView").filter(l => /Dock$/.test(String(l.iconLocation() || "")));
  return dock;
}
function icones() {
  const classe = cls(ICONE), sortie = [];
  for (const l of listes()) for (const vue of l.subviews()) {
    if (!vue.isKindOfClass_(classe)) continue;
    const icone = vue.icon();
    if (!icone) continue;
    const app = connait(icone, "application") ? icone.application() : null;
    const id = app ? String(app.bundleIdentifier()) : connait(icone, "displayName") ? "dossier " + icone.displayName() : "";
    if (id) sortie.push({ vue, id, pastille: pastille(icone) });
  }
  return sortie;
}
function pastille(icone) {
  for (const s of ["badgeNumberOrString", "badgeValue"]) if (connait(icone, s)) {
    const t = icone[s](), n = Number(t);
    if (t === null || t === undefined || String(t) === "") return 0;
    return Number.isFinite(n) ? n : 1;                     // un texte, « ! » par exemple, compte pour une notification
  }
  return 0;
}
// L'app ouverte : son identifiant, "" à l'accueil
function devant() {
  const a = cls("UIApplication").sharedApplication();
  const s = ["sb_frontmostApplication", "_accessibilityFrontMostApplication"].find(x => connait(a, x));
  if (!s) { noter("app ouverte inconnue"); return ""; }
  const app = a.call(s), id = app ? String(app.bundleIdentifier()) : "";
  return id === "com.apple.springboard" ? "" : id;
}
function verrouille() {
  const L = cls("SBLockScreenManager");
  const m = connait(L, "sharedInstanceIfExists") ? L.sharedInstanceIfExists() : null;
  return connait(m, "isUILocked") ? !!m.isUILocked() : false;
}

// ======== le saut ========
// Trois rebonds de plus en plus petits, puis une pause : hauteur en fonction du temps
function hauteurs(h) {
  const v = [], bonds = [[0, 0.5, 1], [0.5, 0.84, 0.42], [0.84, 1.04, 0.13]];
  for (let i = 0; i <= 40; i++) {
    const t = i * CYCLE / 40, b = bonds.find(x => t >= x[0] && t < x[1]);
    const u = b ? (t - b[0]) / (b[1] - b[0]) : 0;
    v.push(b ? -h * b[2] * 4 * u * (1 - u) : 0);
  }
  return v;
}
const hauteur = () => Math.min(40, Math.max(6, Number(pref("hauteur")) || 18));
function animer(vue, oui) {
  const calque = vue.layer(), deja = !!calque.animationForKey_(CLE);
  if (oui === deja) return;
  if (!oui) { calque.removeAnimationForKey_(CLE); return; }
  const a = cls("CAKeyframeAnimation").animationWithKeyPath_("transform.translation.y");
  a.setValues_(hauteurs(hauteur()));
  a.setDuration_(CYCLE);
  a.setRepeatCount_(1e9);
  a.setRemovedOnCompletion_(false);
  calque.addAnimation_forKey_(a, CLE);
}
function demander(id, origine) {
  if (!sauts[id]) noter("notification pour " + id + " (" + origine + ")");
  sauts[id] = { fin: 0, pastille: origine === "pastille" };
}
function duree() {
  const n = parseInt(pref("arret"), 10);                   // « 5 sauts », « 10 sauts », ou rien : jusqu'à l'ouverture
  return n > 0 ? n * CYCLE * 1000 : Infinity;
}
function passer() {
  tour++;
  const maintenant = Date.now(), liste = icones(), ouverte = devant(), dockVu = !ouverte && !verrouille();
  for (const { vue, id, pastille: n } of liste) {
    const avant = connues[id];
    connues[id] = { pastille: n };
    if (avant && n > avant.pastille && id !== ouverte) demander(id, "pastille");
    if (id === ouverte || (avant && avant.pastille > 0 && n === 0)) delete sauts[id];       // ouverte ou lue
    if (sauts[id] && sauts[id].pastille && n === 0) delete sauts[id];                         // plus de badge : plus de raison de sauter
    const s = sauts[id];
    if (s && dockVu && !s.fin) s.fin = maintenant + (s.pastille ? duree() : Math.min(duree(), 5 * CYCLE * 1000));                                  // le compte commence quand on voit le dock
    if (s && s.fin && maintenant >= s.fin) delete sauts[id];
    animer(vue, dockVu && (!!sauts[id] || maintenant < finEssai));
  }
}
function suivre() { if (actif) try { passer(); } catch (e) { noter("suivi : " + e); } }
function arreter() {
  for (const id of Object.keys(sauts)) delete sauts[id];
  finEssai = 0;
  try { for (const { vue } of icones()) animer(vue, false); } catch (e) { noter("arrêt : " + e); }
}

// ======== branchements ========
function recente(demande) {
  const d = connait(demande, "timestamp") ? demande.timestamp() : null;
  if (!connait(d, "timeIntervalSinceNow")) { noter("notification sans date, ignorée"); return false; }
  return Math.abs(Number(d.timeIntervalSinceNow())) < 10;
}
function demarrer() {
  essai = !!pref("essai");
  // Certaines apps préviennent sans pastille : le répartiteur d'iOS les donne aussi, mais il renvoie parfois d'anciennes
  // notifications. C'est donc un réglage à part, et seules celles de moins de 10 secondes comptent.
  const R = "NCNotificationDispatcher", S = "postNotificationWithRequest:";
  let direct = false;
  if (cls(R) && cls(R).instancesRespondToSelector_(S)) direct = hook(R, S, (soi, orig, demande) => {
    if (actif && pref("sansBadge")) try {
      const id = connait(demande, "sectionIdentifier") ? String(demande.sectionIdentifier()) : "";
      if (id && connues[id] && recente(demande)) after(0.3, () => { try { if (actif && devant() !== id) demander(id, "notification"); } catch (e) { noter("notification : " + e); } });
    } catch (e) { noter("lecture : " + e); }
    return orig();
  });
  suivre();
  log("DockBounce : apps du dock", Object.keys(connues).join(", ") || "aucune", "- notifications sans pastille :", !!direct);
  every(1, suivre);
}
onPrefs(() => {
  if (!actif) return;
  if (essai !== null && !!pref("essai") !== essai) { essai = !essai; finEssai = Date.now() + 12000; }      // le temps de revenir à l'accueil
  try { for (const { vue } of icones()) animer(vue, false); } catch (e) { noter("réglages : " + e); }     // la nouvelle hauteur est prise au prochain passage
  for (const id of Object.keys(sauts)) sauts[id].fin = 0;
});
onSwitch(etat => { actif = etat; avertis = {}; if (!etat) arreter(); else { for (const id of Object.keys(connues)) delete connues[id]; suivre(); } });
after(3, demarrer);                                       // laisse l'injection se terminer
