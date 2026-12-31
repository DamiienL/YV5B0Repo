// Badges Couleur FR : chaque badge de notification prend la couleur de son app.
// Une pastille colorée est glissée entre le fond rouge d'iOS et le chiffre, puis retirée quand on désactive.
// Licence GPLv3.
const CONNUES = {
  "com.apple.mobilephone": "30D158", "com.apple.MobileSMS": "30D158", "com.apple.facetime": "30D158", "com.apple.mobilemail": "1E8DF5",
  "com.apple.AppStore": "1E8DF5", "com.apple.Preferences": "8E8E93", "com.apple.reminders": "FF9500", "com.apple.mobilecal": "FF3B30",
  "com.apple.Health": "FF2D55", "com.apple.Home": "FF9500", "com.apple.Passbook": "3A3A3C", "com.apple.mobileslideshow": "BF5AF2",
  "net.whatsapp.WhatsApp": "25D366", "net.whatsapp.WhatsAppSMB": "25D366", "com.facebook.Facebook": "1877F2", "com.facebook.Messenger": "0A7CFF",
  "com.burbn.instagram": "E1306C", "com.google.ios.youtube": "FF0033", "com.google.ios.youtubemusic": "FF0033", "com.zhiliaoapp.musically": "111111",
  "com.atebits.Tweetie2": "1C1C1E", "com.toyopagroup.picaboo": "FFD500", "ph.telegra.Telegraph": "2AABEE", "com.hammerandchisel.discord": "5865F2",
  "com.reddit.Reddit": "FF4500", "com.google.Gmail": "EA4335", "com.google.Maps": "34A853", "com.google.chrome.ios": "4285F4", "com.spotify.client": "1DB954",
  "com.netflix.Netflix": "E50914", "com.amazon.Amazon": "FF9900", "com.openai.chat": "10A37F", "com.anthropic.claude": "D97757", "tv.twitch": "9146FF",
  "com.waze.iphone": "33CCFF", "com.linkedin.LinkedIn": "0A66C2", "ch.protonmail.protonmail": "6D4AFF", "com.github.stormbreaker.prod": "24292F"
};
const PASTILLE = 730400;
let actif = true, enCours = false, avertis = {};
const couleurs = {};                 // identifiant -> [r, v, b] de 0 à 1, ou null si inconnue
function noter(m) { if (!avertis[m]) { avertis[m] = true; log(m); } }
const connait = (o, s) => !!o && !!o.respondsToSelector_(s);
const rvb = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

// ======== lire une petite image PNG ========
function depuisBase64(t) {
  const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/", s = [];
  let n = 0, b = 0;
  for (const c of t) {
    const v = A.indexOf(c);
    if (v < 0) continue;
    n = (n << 6) | v; b += 6;
    if (b >= 8) { b -= 8; s.push((n >> b) & 255); n &= (1 << b) - 1; }
  }
  return s;
}
// Décompression « deflate » (RFC 1951)
function decompresser(d, p) {
  const s = [];
  let bit = 0;
  const lire = n => { let v = 0; for (let i = 0; i < n; i++) { if (p >= d.length) throw Error("PNG coupé"); v |= ((d[p] >> bit) & 1) << i; if (++bit === 8) { bit = 0; p++; } } return v; };
  const table = longueurs => {
    const nb = Array(16).fill(0), debut = Array(16).fill(0), t = {};
    for (const l of longueurs) if (l) nb[l]++;
    for (let i = 1, c = 0; i < 16; i++) { c = (c + (i > 1 ? nb[i - 1] : 0)) << 1; debut[i] = c; }
    longueurs.forEach((l, i) => { if (l) t[l * 65536 + debut[l]++] = i; });
    return t;
  };
  const symbole = t => { let c = 0; for (let l = 1; l < 16; l++) { c = (c << 1) | lire(1); const v = t[l * 65536 + c]; if (v !== undefined) return v; } throw Error("PNG illisible"); };
  const LB = [3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258], LE = [0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];
  const DB = [1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577];
  let fin = 0;
  while (!fin) {
    fin = lire(1);
    const type = lire(2);
    if (type === 0) {
      if (bit) { bit = 0; p++; }
      const n = d[p] | (d[p + 1] << 8);
      p += 4;
      for (let i = 0; i < n; i++) s.push(d[p++]);
      continue;
    }
    let tl, td;
    if (type === 1) {
      tl = table([...Array(144).fill(8), ...Array(112).fill(9), ...Array(24).fill(7), ...Array(8).fill(8)]);
      td = table(Array(30).fill(5));
    } else if (type === 2) {
      const nl = lire(5) + 257, nd = lire(5) + 1, nc = lire(4) + 4, cl = Array(19).fill(0), l = [];
      for (let i = 0; i < nc; i++) cl[[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15][i]] = lire(3);
      const tc = table(cl);
      while (l.length < nl + nd) {
        const v = symbole(tc);
        if (v < 16) l.push(v);
        else { const x = v === 16 ? l[l.length - 1] : 0, n = v === 16 ? 3 + lire(2) : v === 17 ? 3 + lire(3) : 11 + lire(7); for (let i = 0; i < n; i++) l.push(x); }
      }
      tl = table(l.slice(0, nl)); td = table(l.slice(nl));
    } else throw Error("PNG illisible");
    for (;;) {
      const v = symbole(tl);
      if (v === 256) break;
      if (v < 256) { s.push(v); continue; }
      const n = LB[v - 257] + lire(LE[v - 257]), x = symbole(td), recul = DB[x] + lire(x < 4 ? 0 : (x >> 1) - 1);
      for (let i = 0; i < n; i++) s.push(s[s.length - recul]);
    }
  }
  return s;
}
// Les points [r, v, b, opacité] de 0 à 255 du premier PNG trouvé dans `d`
function pointsPNG(d) {
  let i = 0;
  while (i < d.length && !(d[i] === 137 && d[i + 1] === 80 && d[i + 2] === 78 && d[i + 3] === 71)) i++;
  if (i >= d.length) throw Error("pas de PNG");
  i += 8;
  const nombre = a => d[a] * 16777216 + d[a + 1] * 65536 + d[a + 2] * 256 + d[a + 3];
  let l = 0, h = 0, prof = 0, type = 0, palette = [], z = [];
  while (i + 8 <= d.length) {
    const n = nombre(i), nom = String.fromCharCode(d[i + 4], d[i + 5], d[i + 6], d[i + 7]), a = i + 8;
    if (nom === "IHDR") { l = nombre(a); h = nombre(a + 4); prof = d[a + 8]; type = d[a + 9]; if (d[a + 12]) throw Error("PNG entrelacé"); }
    if (nom === "PLTE") palette = d.slice(a, a + n);
    if (nom === "IDAT") z = z.concat(d.slice(a, a + n));
    if (nom === "IEND") break;
    i = a + n + 4;
  }
  const canaux = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[type];
  if (!canaux || (prof !== 8 && prof !== 16) || l * h > 4096) throw Error("PNG non pris en charge");
  const brut = decompresser(z, 2), o = prof / 8, pas = canaux * o, ligne = l * pas, sortie = [];
  let avant = Array(ligne).fill(0);
  for (let y = 0, p = 0; y < h; y++) {
    const f = brut[p++], c = brut.slice(p, p + ligne);
    p += ligne;
    for (let x = 0; x < ligne; x++) {
      const a = x >= pas ? c[x - pas] : 0, b = avant[x], e = x >= pas ? avant[x - pas] : 0;
      let v = 0;
      if (f === 1) v = a; else if (f === 2) v = b; else if (f === 3) v = (a + b) >> 1;
      else if (f === 4) { const q = a + b - e, A = Math.abs(q - a), B = Math.abs(q - b), E = Math.abs(q - e); v = A <= B && A <= E ? a : B <= E ? b : e; }
      c[x] = (c[x] + v) & 255;
    }
    for (let x = 0; x < l; x++) {
      const v = k => c[x * pas + k * o];
      if (type === 3) { const k = v(0) * 3; sortie.push([palette[k], palette[k + 1], palette[k + 2], 255]); }
      else if (type === 0 || type === 4) sortie.push([v(0), v(0), v(0), type === 4 ? v(1) : 255]);
      else sortie.push([v(0), v(1), v(2), type === 6 ? v(3) : 255]);
    }
    avant = c;
  }
  return sortie;
}

// ======== choisir la couleur ========
// La teinte la plus présente, en comptant davantage les couleurs vives ; le gris foncé si l'icône n'en a pas.
function dominante(points) {
  const cases = Array.from({ length: 12 }, () => [0, 0, 0, 0]);
  let gris = 0, sombre = 0;
  for (const [R, V, B, op] of points) {
    if (op < 128) continue;
    const r = R / 255, v = V / 255, b = B / 255, haut = Math.max(r, v, b), bas = Math.min(r, v, b), e = haut - bas, sat = haut ? e / haut : 0;
    if (sat < 0.25 || haut < 0.2) { gris++; if (haut < 0.35) sombre++; continue; }
    const t = haut === r ? ((v - b) / e + 6) % 6 : haut === v ? (b - r) / e + 2 : (r - v) / e + 4;
    const poids = sat * sat * haut, k = cases[Math.round(t * 2) % 12];
    k[0] += r * poids; k[1] += v * poids; k[2] += b * poids; k[3] += poids;
  }
  const k = cases.reduce((a, b) => b[3] > a[3] ? b : a), total = points.length || 1;
  if (k[3] > total * 0.03) return [k[0] / k[3], k[1] / k[3], k[2] / k[3]];
  return gris ? (sombre * 2 > gris ? [0.17, 0.17, 0.18] : [0.42, 0.42, 0.45]) : null;
}
function lisible(c) {
  if (!pref("lisible")) return c;
  const lin = x => x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  for (let i = 0; i < 30 && 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]) > 0.36; i++) c = c.map(x => x * 0.96);
  return c;
}
function imageDe(vue, icone) {
  for (const s of ["iconImageWithInfo:traitCollection:options:", "generateIconImageWithInfo:"]) try {
    if (!connait(icone, s)) continue;
    const info = [60, 60, 2, 13], im = s[0] === "i" ? icone.call(s, info, vue.traitCollection(), 0) : icone.call(s, info);
    if (im) return im;
  } catch (e) { noter("image " + s + " " + e); }
  const v = vue._iconImageView();
  for (const s of ["contentsImage", "displayedImage", "image"]) if (connait(v, s)) { const im = v[s](); if (im) return im; }
  return null;
}
function calculer(vue, icone, id) {
  const image = imageDe(vue, icone);
  if (!connait(image, "imageByPreparingThumbnailOfSize:")) { noter("pas d'image pour " + id); return null; }
  const petite = image.imageByPreparingThumbnailOfSize_([16, 16]);
  const archive = petite && cls("NSKeyedArchiver").call("archivedDataWithRootObject:requiringSecureCoding:error:", petite, false, 0);
  if (!archive || archive.length() > 40000) { noter("image illisible pour " + id); return null; }
  const c = dominante(pointsPNG(depuisBase64(archive.base64EncodedStringWithOptions_(0))));
  log("couleur de " + id + " : " + (c ? c.map(x => Math.round(x * 255).toString(16).padStart(2, "0")).join("") : "aucune"));
  return c;
}

// ======== badges ========
function enlever(badge) { const v = badge.viewWithTag_(PASTILLE); if (v) v.removeFromSuperview(); }
function vueIcone(badge) {
  let v = badge.superview();
  const classe = cls("SBIconView");
  for (let i = 0; v && i < 5; i++, v = v.superview()) if (v.isKindOfClass_(classe)) return v;
  return null;
}
function hexa(cle) { const h = String(pref(cle) || "").replace("#", "").trim(); return /^[0-9a-f]{6}$/i.test(h) ? rvb(h) : null; }
// undefined : à calculer plus tard ; null : garder le rouge
function couleurPour(vue, calcul) {
  const icone = vue.icon(), app = connait(icone, "application") ? icone.application() : null;
  if (!app) return pref("dossiers") && icone ? hexa("couleurDossiers") : null;
  const id = String(app.bundleIdentifier());
  const connue = CONNUES[id] || CONNUES[Object.keys(CONNUES).find(k => id.startsWith(k + "."))];
  if (connue) return rvb(connue);
  if (!pref("auto")) return null;
  if (id in couleurs) return couleurs[id];
  if (!calcul) return undefined;
  couleurs[id] = null;
  try { couleurs[id] = calculer(vue, icone, id); } catch (e) { noter(id + " : " + e); }
  return couleurs[id];
}
function colorer(badge, calcul) {
  const vue = vueIcone(badge), c0 = vue ? couleurPour(vue, calcul) : null;
  if (c0 === undefined) return false;
  if (!c0) { enlever(badge); return true; }
  const c = lisible(c0), b = badge.bounds();
  if (!(b[2] > 4 && b[3] > 4)) return true;
  let p = badge.viewWithTag_(PASTILLE);
  if (!p) {
    const dedans = badge.subviews();
    noter("vues d'un badge : " + dedans.map(v => String(v.class())).join(", "));
    if (dedans.length < 2) { noter("badge dessiné d'un seul bloc : laissé en rouge"); return true; }     // la pastille cacherait le chiffre
    p = cls("UIView").alloc().init();
    p.setTag_(PASTILLE);
    p.setUserInteractionEnabled_(false);
    whenGone(p, "removeFromSuperview", 0);
    badge.insertSubview_atIndex_(p, 1);                 // au-dessus du fond rouge, sous le chiffre
  }
  const cadre = [-0.4, -0.4, b[2] + 0.8, b[3] + 0.8], actuel = p.frame();
  if (cadre.some((v, i) => Math.abs(v - actuel[i]) > 0.1)) {
    p.setFrame_(cadre);
    p.layer().setCornerRadius_(Math.min(cadre[2], cadre[3]) / 2);
  }
  const cle = c.map(x => Math.round(x * 255)).join();
  if (String(p.accessibilityIdentifier()) !== cle) {
    p.setBackgroundColor_(cls("UIColor").call("colorWithRed:green:blue:alpha:", c[0], c[1], c[2], 1));
    p.setAccessibilityIdentifier_(cle);
  }
  return true;
}
function essayer(badge, calcul) {
  if (enCours) return true;                             // ajouter la pastille relance la mise en place du badge
  enCours = true;
  try { return colorer(badge, calcul); } catch (e) { noter("badge : " + e); return true; } finally { enCours = false; }
}
function tout() { if (actif) for (const badge of views("SBIconBadgeView")) essayer(badge, true); }

function crochet(badge, orig) {
  orig();
  if (actif && !essayer(badge, false)) after(0.1, () => { if (actif) essayer(badge, true); });
}
hook("SBIconBadgeView", "layoutSubviews", crochet);
hook("SBIconBadgeView", "didMoveToWindow", crochet);
onPrefs(tout);
onSwitch(etat => {
  actif = etat; avertis = {};
  if (etat) tout(); else for (const badge of views("SBIconBadgeView")) try { enlever(badge); } catch (e) { noter("retour : " + e); }
});
tout();
log("badges trouvés :", views("SBIconBadgeView").length);
