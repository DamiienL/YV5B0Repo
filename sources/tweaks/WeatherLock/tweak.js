// WeatherTime : la météo, la batterie, l'heure et la date, en quatre styles, sur l'écran verrouillé. Aperçu en direct pendant les réglages.
// Par YV5B0. Licence GPLv3. Météo : Open-Meteo.com (CC BY 4.0), à partir de la ville écrite dans les réglages.
const CLASSE = "SBFLockScreenDateView", TAG = 731000;      // le bloc ; ses lignes portent TAG+1 à TAG+6
const W = Math.min(device.width, device.height), H = Math.max(device.width, device.height);
let actif = true, enCours = false, avertis = {}, dernier = "";
const nombre = cle => Number(pref(cle)) || 0;
const connait = (o, s) => !!o && !!o.respondsToSelector_(s);
function noter(m) { if (!avertis[m]) { avertis[m] = true; log("WeatherTime : " + m); } }

// ======== textes ========
// [modèle, jours depuis dimanche, mois] ; noms tirés des données de langue Unicode (CLDR)
const DATES = {
  fr: ["{j} {d} {m}", "dimanche|lundi|mardi|mercredi|jeudi|vendredi|samedi", "janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre"],
  en: ["{j}, {m} {d}", "Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday", "January|February|March|April|May|June|July|August|September|October|November|December"],
  es: ["{j}, {d} de {m}", "domingo|lunes|martes|miércoles|jueves|viernes|sábado", "enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre"],
  de: ["{j}, {d}. {m}", "Sonntag|Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag", "Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember"],
  it: ["{j} {d} {m}", "domenica|lunedì|martedì|mercoledì|giovedì|venerdì|sabato", "gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre"],
  pt: ["{j}, {d} de {m}", "domingo|segunda-feira|terça-feira|quarta-feira|quinta-feira|sexta-feira|sábado", "janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro"],
  nl: ["{j} {d} {m}", "zondag|maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag", "januari|februari|maart|april|mei|juni|juli|augustus|september|oktober|november|december"],
  pl: ["{j}, {d} {m}", "niedziela|poniedziałek|wtorek|środa|czwartek|piątek|sobota", "stycznia|lutego|marca|kwietnia|maja|czerwca|lipca|sierpnia|września|października|listopada|grudnia"],
  tr: ["{d} {m} {j}", "Pazar|Pazartesi|Salı|Çarşamba|Perşembe|Cuma|Cumartesi", "Ocak|Şubat|Mart|Nisan|Mayıs|Haziran|Temmuz|Ağustos|Eylül|Ekim|Kasım|Aralık"],
  ru: ["{j}, {d} {m}", "воскресенье|понедельник|вторник|среда|четверг|пятница|суббота", "января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря"],
  uk: ["{j}, {d} {m}", "неділя|понеділок|вівторок|середа|четвер|пʼятниця|субота", "січня|лютого|березня|квітня|травня|червня|липня|серпня|вересня|жовтня|листопада|грудня"],
  ar: ["{j}، {d} {m}", "الأحد|الاثنين|الثلاثاء|الأربعاء|الخميس|الجمعة|السبت", "يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر"],
  vi: ["{j}, {d} {m}", "Chủ Nhật|Thứ Hai|Thứ Ba|Thứ Tư|Thứ Năm|Thứ Sáu|Thứ Bảy", "tháng 1|tháng 2|tháng 3|tháng 4|tháng 5|tháng 6|tháng 7|tháng 8|tháng 9|tháng 10|tháng 11|tháng 12"],
  zh: ["{m}月{d}日{j}", "星期日|星期一|星期二|星期三|星期四|星期五|星期六", "1|2|3|4|5|6|7|8|9|10|11|12"],
  "zh-Hant": ["{m}月{d}日{j}", "星期日|星期一|星期二|星期三|星期四|星期五|星期六", "1|2|3|4|5|6|7|8|9|10|11|12"],
  ja: ["{m}月{d}日{j}", "日曜日|月曜日|火曜日|水曜日|木曜日|金曜日|土曜日", "1|2|3|4|5|6|7|8|9|10|11|12"],
  ko: ["{m} {d}일 {j}", "일요일|월요일|화요일|수요일|목요일|금요일|토요일", "1월|2월|3월|4월|5월|6월|7월|8월|9월|10월|11월|12월"]
};
const CHOIX = { "Français": "fr", "English": "en", "Español": "es", "Deutsch": "de", "Italiano": "it", "Português": "pt", "Nederlands": "nl", "Polski": "pl", "Türkçe": "tr",
  "Русский": "ru", "Українська": "uk", "العربية": "ar", "Tiếng Việt": "vi", "简体中文": "zh", "繁體中文": "zh-Hant", "日本語": "ja", "한국어": "ko" };
function langue() {
  const choix = CHOIX[pref("langue")];
  if (choix) return choix;
  for (const l of cls("NSLocale").preferredLanguages() || []) {        // celles de l'iPhone, par ordre de préférence
    const t = String(l);
    if (/^zh/.test(t)) return /Hant|TW|HK|MO/.test(t) ? "zh-Hant" : "zh";
    if (DATES[t.slice(0, 2)]) return t.slice(0, 2);
  }
  return "en";
}
function dateEcrite(d) {
  const l = langue(), [modele, jours, mois] = DATES[l], j = d.getDate();
  // anglais hors États-Unis : le jour passe avant le mois
  const sens = l === "en" && !/^en-(US|CA)|^en$/.test(regionAnglaise()) ? "{j} {d} {m}" : modele;
  return sens.replace("{j}", jours.split("|")[d.getDay()]).replace("{d}", l === "fr" && j === 1 ? "1er" : j).replace("{m}", mois.split("|")[d.getMonth()]);
}
function regionAnglaise() {
  for (const t of cls("NSLocale").preferredLanguages() || []) if (/^en/.test(String(t))) return String(t);
  return "en";
}
function texteDate(d) {
  const t = dateEcrite(d);
  return langue() === "tr" ? t : t.charAt(0).toUpperCase() + t.slice(1);
}
const texteHeure = d => String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
function texteBatterie() {
  const a = cls("UIDevice").currentDevice();
  a.setBatteryMonitoringEnabled_(true);
  const n = Math.round(a.batteryLevel() * 100);
  if (n < 0) return "";
  const l = langue();
  return (a.batteryState() >= 2 ? "⚡︎ " : "") + (l === "tr" ? "%" + n : n + (/^(fr|es|de|ru|uk)$/.test(l) ? " %" : "%"));
}
// soleil | nuit claire | éclaircies | couvert | brouillard | pluie | neige | orage
const CIEL = {
  fr: "Ensoleillé|Clair|Éclaircies|Couvert|Brouillard|Pluie|Neige|Orage", en: "Sunny|Clear|Partly Cloudy|Cloudy|Fog|Rain|Snow|Thunderstorm", es: "Soleado|Despejado|Algo nublado|Nublado|Niebla|Lluvia|Nieve|Tormenta",
  de: "Sonnig|Klar|Teils bewölkt|Bewölkt|Nebel|Regen|Schnee|Gewitter", it: "Soleggiato|Sereno|Poco nuvoloso|Nuvoloso|Nebbia|Pioggia|Neve|Temporale", pt: "Ensolarado|Limpo|Pouco nublado|Nublado|Nevoeiro|Chuva|Neve|Trovoada",
  nl: "Zonnig|Helder|Halfbewolkt|Bewolkt|Mist|Regen|Sneeuw|Onweer", pl: "Słonecznie|Bezchmurnie|Małe chmury|Pochmurno|Mgła|Deszcz|Śnieg|Burza", tr: "Güneşli|Açık|Parçalı bulutlu|Bulutlu|Sis|Yağmur|Kar|Fırtına",
  ru: "Солнечно|Ясно|Малооблачно|Облачно|Туман|Дождь|Снег|Гроза", uk: "Сонячно|Ясно|Мінлива хмарність|Хмарно|Туман|Дощ|Сніг|Гроза", ar: "مشمس|صافٍ|غائم جزئيًا|غائم|ضباب|مطر|ثلج|عاصفة رعدية",
  vi: "Nắng|Quang đãng|Ít mây|Nhiều mây|Sương mù|Mưa|Tuyết|Dông", zh: "晴|晴|局部多云|阴|雾|雨|雪|雷暴", "zh-Hant": "晴|晴|局部多雲|陰|霧|雨|雪|雷暴", ja: "晴れ|晴れ|一部曇り|曇り|霧|雨|雪|雷雨", ko: "맑음|맑음|구름 조금|흐림|안개|비|눈|뇌우"
};
const SYMBOLES = ["sun.max.fill", "moon.stars.fill", "cloud.sun.fill", "cloud.fill", "cloud.fog.fill", "cloud.rain.fill", "cloud.snow.fill", "cloud.bolt.rain.fill"];
// codes météo de l'OMM
function genre(code, jour) {
  if (code <= 1) return jour ? 0 : 1;
  if (code === 2) return 2;
  if (code === 3) return 3;
  if (code === 45 || code === 48) return 4;
  if (code >= 95) return 7;
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 6;
  return 5;
}

// ======== météo ========
// La page est lue par une opération d'iOS, hors du fil principal : rien ne se fige en attendant.
let meteo = null, endroit = null, occupe = false, prochaine = 0, file = null;
function telecharger(adresse, suite) {
  const url = cls("NSURL").URLWithString_(adresse);
  const op = cls("NSInvocationOperation").alloc().call("initWithTarget:selector:object:", cls("NSData"), "dataWithContentsOfURL:", url);
  file = file || cls("NSOperationQueue").alloc().init();
  file.addOperation_(op);
  let tours = 0;
  const voir = () => {
    try {
      if (!op.isFinished()) { if (++tours < 70) after(1, voir); else suite(null); return; }
      const d = op.result();
      if (!d || !d.length()) { suite(null); return; }
      suite(JSON.parse(String(cls("NSString").alloc().call("initWithData:encoding:", d, 4))));
    } catch (e) { noter("lecture de la météo : " + e); suite(null); }
  };
  after(1, voir);
}
const ville = () => String(pref("ville") || "").trim();
function fahrenheit() {
  const u = String(pref("unite"));
  return /°F/.test(u) || (!/°C/.test(u) && /US$/.test(String(cls("NSLocale").currentLocale().localeIdentifier())));
}
function echec(m) { occupe = false; prochaine = Date.now() + 300000; noter(m + ", nouvel essai dans 5 minutes"); }
function chercherMeteo() {
  const v = ville();
  if (!actif || occupe || !v || !pref("voirMeteo")) return;
  if (endroit && endroit.demande === v) { lireMeteo(); return; }
  occupe = true;
  telecharger("https://geocoding-api.open-meteo.com/v1/search?count=1&format=json&language=" + langue().slice(0, 2) + "&name=" + encodeURIComponent(v), r => {
    if (!r) { echec("ville non vérifiée, pas de réseau ?"); return; }
    const x = r.results && r.results[0];
    occupe = false;
    if (!x) { prochaine = Date.now() + 3600000; noter("ville introuvable, vérifiez son nom"); return; }
    endroit = { demande: v, lat: Number(x.latitude), lon: Number(x.longitude) };
    lireMeteo();
  });
}
function lireMeteo() {
  if (occupe || !endroit) return;
  occupe = true;
  const pour = endroit.demande;
  telecharger("https://api.open-meteo.com/v1/forecast?latitude=" + endroit.lat.toFixed(2) + "&longitude=" + endroit.lon.toFixed(2) + "&timezone=auto&forecast_days=1&current=temperature_2m,weather_code,is_day,relative_humidity_2m,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset", r => {
    const c = r && r.current;
    if (!c || !Number.isFinite(Number(c.temperature_2m))) { echec("météo non reçue"); return; }
    occupe = false;
    if (pour !== ville()) { prochaine = 0; return; }                // la ville a changé entre-temps
    meteo = { degres: Number(c.temperature_2m), code: Number(c.weather_code), jour: !!Number(c.is_day), plus: details(c, r.daily || {}), lue: Date.now(), ville: pour };
    prochaine = Date.now() + 1800000;
    noter("météo reçue");
    toutAfficher();
  });
}
// max, min, pluie, vent, humidité, lever et coucher ; null pour ce qui manque
function details(c, j) {
  const un = x => x && x.length && Number.isFinite(Number(x[0])) ? Number(x[0]) : null, nb = x => x !== undefined && x !== null && Number.isFinite(Number(x)) ? Number(x) : null;
  const heure = x => x && /T\d\d:\d\d/.test(String(x[0])) ? String(x[0]).slice(11, 16) : null;
  return { max: un(j.temperature_2m_max), min: un(j.temperature_2m_min), pluie: un(j.precipitation_probability_max), vent: nb(c.wind_speed_10m), eau: nb(c.relative_humidity_2m), lever: heure(j.sunrise), coucher: heure(j.sunset) };
}
function textesMeteo(exemple) {
  const m = meteoValable(), d = m ? m.plus : exemple ? { max: 24, min: 15, pluie: 40, vent: 12, eau: 65, lever: "08:42", coucher: "17:05" } : null;
  if (!d || !pref("voirMeteo")) return ["", "", "", "", ""];
  const f = fahrenheit(), deg = x => (Math.round(f ? x * 9 / 5 + 32 : x) || 0) + "°", pc = /^(fr|es|de|ru|uk)$/.test(langue()) ? " %" : "%";
  return [d.max === null || d.min === null ? "" : "↑" + deg(d.max) + " ↓" + deg(d.min), d.pluie === null ? "" : Math.round(d.pluie) + pc, d.vent === null ? "" : Math.round(f ? d.vent * 0.6214 : d.vent) + (f ? " mph" : " km/h"), d.eau === null ? "" : Math.round(d.eau) + pc, d.lever && d.coucher ? d.lever + " – " + d.coucher : ""];
}
const meteoValable = () => meteo && meteo.ville === ville() && Date.now() - meteo.lue < 21600000 ? meteo : null;
// [symbole, température, ciel], ou des vides quand la météo manque ou date de plus de 6 heures
function temps(exemple) {
  let m = meteoValable();
  if (!pref("voirMeteo")) return ["", "", ""];
  if (!m && exemple) m = { degres: 21, code: 1, jour: true };
  if (!m) return ["", "", ""];
  const g = genre(m.code, m.jour), t = Math.round(fahrenheit() ? m.degres * 9 / 5 + 32 : m.degres);
  return [SYMBOLES[g], (t === 0 ? 0 : t) + "°", CIEL[langue()].split("|")[g]];
}
function lignes(exemple) {
  const d = new Date(), t = [...temps(exemple), pref("voirBatterie") ? texteBatterie() : "", texteHeure(d), texteDate(d)], s = style();
  if (s === 3) {
    t[3] = texteBatterie();
    return [...t, 3, enCharge(), lampe() ? 1 : 0, niveau(), ...textesMeteo(exemple)];
  }
  return s ? [...t, s, s === 1 && pref("voirBatterie") ? enCharge() : -1, s === 1 && lampe() ? 1 : 0] : t;
}
// « Classic » (0), « Lines » (1), « Big » (2) ou « Custom » (3)
const style = () => { const s = String(pref("style") || ""); return /^Lines/.test(s) ? 1 : /^Big/.test(s) ? 2 : /^Custom/.test(s) ? 3 : 0; };
// le niveau pendant la charge, -1 sinon
function enCharge() {
  const a = cls("UIDevice").currentDevice();
  a.setBatteryMonitoringEnabled_(true);
  const n = Math.round(a.batteryLevel() * 100);
  return a.batteryState() >= 2 && n >= 0 ? n : -1;
}
const niveau = () => Math.round(cls("UIDevice").currentDevice().batteryLevel() * 100);
function lampe() {
  try { const c = cls("SBUIFlashlightController"), l = c ? c.sharedInstance() : null; return connait(l, "level") && Number(l.level()) > 0; }
  catch (e) { noter("lampe : " + e); return false; }
}

// ======== vues ========
function creerBloc() {
  const bloc = cls("UIView").alloc().init();
  bloc.setTag_(TAG);
  bloc.setUserInteractionEnabled_(false);
  return bloc;
}
const vider = bloc => { for (const v of bloc.subviews()) v.removeFromSuperview(); };
// les six éléments du style Classic
function classique(bloc) {
  for (let i = 1; i <= 6; i++) {
    const v = cls(i === 1 ? "UIImageView" : "UILabel").alloc().init();
    v.setTag_(TAG + i);
    if (i === 1) v.setContentMode_(1); else { v.setAdjustsFontSizeToFitWidth_(true); v.setMinimumScaleFactor_(0.5); }
    bloc.addSubview_(v);
  }
}
function code(cle, secours) { const c = String(pref(cle) || "").replace("#", "").trim(); return /^[0-9a-f]{6}$/i.test(c) ? parseInt(c, 16) : secours; }
function teinte(alpha, autre) {
  const v = autre === undefined ? code("couleur", 0xffffff) : autre;
  return cls("UIColor").call("colorWithRed:green:blue:alpha:", ((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255, alpha);
}
function police(taille, graisse) {
  const f = cls("UIFont").call("systemFontOfSize:weight:", taille, graisse);
  const d = pref("ronde") ? f.fontDescriptor().fontDescriptorWithDesign_("NSCTFontUIFontDesignRounded") : null;
  return d ? cls("UIFont").fontWithDescriptor_size_(d, taille) : f;
}
const hauteurBloc = () => style() === 3 ? H : style() === 1 ? Math.ceil(corps() * 7.4) : style() === 2 ? Math.ceil(nombre("tailleGrand") * 6.6 + corps() * 4.1) : Math.ceil(nombre("taillePetit") * 1.35) * 2 + Math.ceil(nombre("tailleGrand") * 1.2);
// trois rangées : batterie ; température et heure ; ciel et date
function remplir(bloc, t, largeur) {
  if (style()) { vider(bloc); (style() === 3 ? libre : composer)(bloc, t, largeur); return; }
  if (!bloc.viewWithTag_(TAG + 1)) { vider(bloc); classique(bloc); }
  const grand = nombre("tailleGrand"), petit = nombre("taillePetit"), hp = Math.ceil(petit * 1.35), hg = Math.ceil(grand * 1.2);
  const seul = !pref("voirMeteo"), gauche = Math.floor(largeur * 0.44), droite = seul ? largeur : largeur - gauche - 8, meteoADroite = pref("inverser");
  const xM = meteoADroite ? largeur - gauche : 0, xH = meteoADroite ? 0 : largeur - droite, coteM = meteoADroite ? 2 : 0, coteH = seul ? 1 : meteoADroite ? 0 : 2;
  const mettre = (i, texte, x, y, l, h, taille, graisse, cote) => {
    const v = bloc.viewWithTag_(TAG + i);
    v.setHidden_(!texte);
    if (!texte) return;
    v.setText_(texte);
    v.setFont_(police(taille, graisse));
    v.setTextColor_(teinte(1));
    v.setTextAlignment_(cote);
    v.setFrame_([x, y, l, h]);
  };
  mettre(4, t[3], xH, 0, droite, hp, petit, 0, coteH);
  mettre(5, t[4], xH, hp, droite, hg, grand, 0.4, coteH);
  mettre(6, t[5], xH, hp + hg, droite, hp, petit, 0, coteH);
  const image = bloc.viewWithTag_(TAG + 1), cote = t[0] ? Math.round(grand * 0.95) : 0;
  image.setHidden_(!t[0]);
  mettre(2, t[1], 0, hp, gauche, hg, grand, 0.4, 0);
  mettre(3, t[2], xM, hp + hg, gauche, hp, petit, 0, coteM);
  if (!t[0]) return;
  const nom = bloc.viewWithTag_(TAG + 2), l = Math.min(gauche - cote - 6, Math.ceil(nom.intrinsicContentSize()[0]) + 1);
  const debut = meteoADroite ? largeur - l - cote - 6 : 0;
  image.setImage_(cls("UIImage").systemImageNamed_(t[0]));
  image.setTintColor_(teinte(1));
  image.setFrame_([debut, hp + (hg - cote) / 2, cote, cote]);
  nom.setFrame_([debut + cote + 6, hp, l, hg]);
}

// ======== styles Lines et Big ========
// Des rangées de textes, de pastilles et d'icônes. Idée : les horloges à pictogrammes ; dessins et chiffres originaux.
const corps = () => nombre("taillePetit") * 1.55;
const ENCRE = 0x14141c;
const sombre = v => ((v >> 16) & 255) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11 < 128;
const chasse = (taille, graisse) => cls("UIFont").call("monospacedSystemFontOfSize:weight:", taille, graisse);
let regle = null, noms = {};
function largeurDe(texte, police) {
  regle = regle || cls("UILabel").alloc().init();
  regle.setFont_(police); regle.setText_(texte);
  return Math.ceil(regle.intrinsicContentSize()[0]);
}
// noms courts du jour et du mois, dans la langue choisie
function courts(d) {
  const l = langue();
  if (!noms[l]) {
    const [, jours, mois] = DATES[l];
    let j = jours.split("|"), m = mois.split("|");
    try {
      const f = cls("NSDateFormatter").alloc().init();
      f.setLocale_(cls("NSLocale").call("localeWithLocaleIdentifier:", l === "zh" ? "zh-Hans" : l));
      const a = f.shortStandaloneWeekdaySymbols(), b = f.shortStandaloneMonthSymbols();
      if (a && a.length === 7 && b && b.length === 12) { j = a.map(String); m = b.map(String); }
    } catch (e) { noter("noms courts : " + e); }
    noms[l] = [j, m].map(x => x.map(y => y.replace(/\.$/, "").toUpperCase()));
  }
  return [noms[l][0][d.getDay()], String(d.getDate()).padStart(2, "0"), noms[l][1][d.getMonth()]];
}
// [sorte, contenu, en couleur ?] ; sortes : t texte, p pastille pleine, o pastille vide, i icône, b jauge
function rangees(t) {
  const [jour, date, mois] = courts(new Date()), un = style() === 1;
  const r = [[["t", jour], ["p", date], ["o", mois], ...(un ? [["t", t[4]]] : [])]];
  if (t[1]) r.push([...(un ? [["i", "thermometer.medium"], ["t", t[1] + (fahrenheit() ? "F" : "C")], ["i", t[0], 1]] : [["i", t[0], 1], ["t", t[1] + (fahrenheit() ? "F" : "C")]]), ["p", t[2].toUpperCase(), 1]]);
  if (t[7] >= 0) r.push([["i", "bolt.fill", 1], ["t", t[7] + "%"], ["b", t[7]]]);
  if (t[8]) r.push([["i", "flashlight.on.fill", 1], ["o", "ON"]]);
  return r;
}
function mesurer(r, s) {
  const normal = chasse(s, 0), gras = chasse(s * 0.87, 0.3), l = r.map(([k, x]) => k === "t" ? largeurDe(x, normal) : k === "i" ? s * 1.15 : k === "b" ? s * 3.55 : largeurDe(x, gras) + s * 0.72);
  return { l, total: l.reduce((a, b) => a + b, 0) + s * 0.36 * (r.length - 1), normal, gras };
}
function rangee(bloc, r, y, h, largeur) {
  let s = corps(), m = mesurer(r, s);
  if (m.total > largeur) { s *= largeur / m.total * 0.99; m = mesurer(r, s); }      // un mot trop long : la rangée rétrécit
  const encre = code("couleur", 0xffffff), accent = code("accent", 0xffb25c);
  let X = style() === 2 ? (largeur - m.total) / 2 : 0;
  r.forEach(([k, contenu, fort], i) => {
    const c = fort ? accent : encre, l = m.l[i];
    if (k === "b") {
      for (let n = 0; n < 10; n++) {
        const v = cls("UIView").alloc().init();
        v.setBackgroundColor_(teinte(n < Math.round(contenu / 10) ? 1 : 0.28, n < Math.round(contenu / 10) ? accent : encre));
        v.setFrame_([X + n * s * 0.36, y + (h - s * 0.85) / 2, s * 0.26, s * 0.85]);
        v.layer().setCornerRadius_(s * 0.12);
        bloc.addSubview_(v);
      }
    } else if (k === "i") {
      const v = cls("UIImageView").alloc().init();
      v.setContentMode_(1);
      v.setImage_(cls("UIImage").systemImageNamed_(contenu));
      v.setTintColor_(teinte(1, c));
      v.setFrame_([X, y + (h - s * 1.15) / 2, s * 1.15, s * 1.15]);
      bloc.addSubview_(v);
    } else {
      const v = cls("UILabel").alloc().init(), pastille = k !== "t", hp = pastille ? s * 1.28 : h;
      v.setText_(contenu);
      v.setFont_(pastille ? m.gras : m.normal);
      v.setTextAlignment_(1);
      v.setTextColor_(k === "p" ? teinte(1, sombre(c) ? 0xffffff : ENCRE) : teinte(1, c));
      if (pastille) {
        const couche = v.layer();
        couche.setCornerRadius_(s * 0.4);
        if (k === "p") v.setBackgroundColor_(teinte(1, c));
        else { couche.setBorderWidth_(Math.max(1, s * 0.07)); couche.setBorderColor_(teinte(1, c).CGColor()); }
        v.setClipsToBounds_(true);
      }
      v.setFrame_([X, y + (h - hp) / 2, l, hp]);
      bloc.addSubview_(v);
    }
    X += l + s * 0.36;
  });
}
// Les gros chiffres : un seul trait épais et rond, sur une grille de 60 x 90. 2 nombres : aller à ou tracer droit ; 6 : courbe
const CHIFFRES = [
  [[30, 15], [15, 15, 13, 27, 13, 45], [13, 63, 15, 75, 30, 75], [45, 75, 47, 63, 47, 45], [47, 27, 45, 15, 30, 15]],
  [[17, 27], [32, 15], [32, 75]],
  [[15, 27], [15, 10, 45, 10, 45, 29], [45, 45, 15, 54, 15, 75], [46, 75]],
  [[15, 20], [25, 11, 44, 13, 44, 28], [44, 42, 30, 43, 28, 43], [34, 43, 46, 45, 46, 59], [46, 78, 22, 79, 14, 68]],
  [[30, 15], [13, 55], [47, 55], [47, 75], [47, 36]],
  [[43, 15], [18, 15], [16, 41], [30, 32, 46, 38, 46, 55], [46, 79, 16, 79, 14, 65]],
  [[40, 15], [22, 18, 13, 36, 13, 55], [13, 68, 20, 75, 30, 75], [41, 75, 47, 68, 47, 58], [47, 48, 40, 42, 31, 42], [23, 42, 16, 47, 14, 54]],
  [[14, 15], [46, 15], [38, 32, 28, 50, 26, 75]],
  [[30, 15], [40, 15, 44, 21, 44, 28], [44, 36, 38, 42, 30, 43], [20, 44, 13, 50, 13, 59], [13, 69, 20, 75, 30, 75], [40, 75, 47, 69, 47, 59], [47, 50, 40, 44, 30, 43], [22, 42, 16, 36, 16, 28], [16, 21, 20, 15, 30, 15]],
  [[20, 75], [38, 72, 47, 54, 47, 35], [47, 22, 40, 15, 30, 15], [19, 15, 13, 22, 13, 32], [13, 42, 20, 48, 29, 48], [37, 48, 44, 43, 46, 36]]
];
function chiffre(bloc, n, x, y, u, couleur) {
  const p = cls("UIBezierPath").bezierPath();
  CHIFFRES[n].forEach((q, i) => {
    const z = q.map((v, j) => v * u);
    if (q.length === 6) p.addCurveToPoint_controlPoint1_controlPoint2_([z[4], z[5]], [z[0], z[1]], [z[2], z[3]]);
    else if (i) p.addLineToPoint_(z); else p.moveToPoint_(z);
  });
  const v = cls("UIView").alloc().init(), c = cls("CAShapeLayer").layer();
  v.setFrame_([x, y, 60 * u, 90 * u]);
  c.setFrame_([0, 0, 60 * u, 90 * u]);
  c.setContentsScale_(3);
  c.setPath_(p.CGPath());
  c.setFillColor_(null);
  c.setStrokeColor_(couleur.CGColor());
  c.setLineWidth_(22 * u);
  c.setLineCap_("round");
  c.setLineJoin_("round");
  v.layer().addSublayer_(c);
  bloc.addSubview_(v);
}
function composer(bloc, t, largeur) {
  const s = corps(), h = Math.ceil(s * 1.5), pas = h + Math.round(s * 0.35);
  let y = 0;
  if (style() === 2) {
    const u = Math.min(nombre("tailleGrand") * 4.4, largeur) / 120, x = (largeur - 120 * u) / 2;
    [...t[4].replace(/\D/g, "")].forEach((n, i) => chiffre(bloc, Number(n), x + (i % 2) * 60 * u, (i > 1 ? 88 : 0) * u, u, teinte(1, i > 1 ? code("accent", 0xffb25c) : undefined)));
    y = 178 * u + s * 0.5;
  }
  for (const r of rangees(t)) { rangee(bloc, r, y, h, largeur); y += pas; }
}

// ======== style Custom ========
// La mise en page vient d'un code fait avec l'éditeur : https://damiienl.github.io/YV5B0Repo/weathertime/
// WT1|élément,taille,x,y,police ou style,couleur,côté,texte|… ; x et y en % de l'écran, côté : g, c ou d
const DEPART = "WT1|D,20,50,11,s,FFFFFF,c|H,92,50,17.5,r,FFFFFF,c|I,26,41,25,s,FFB25C,c|T,26,55,25,r,FFFFFF,c";
const POLICES = { av: "AvenirNext-Bold", fu: "Futura-Medium", di: "Didot-Bold", ba: "Baskerville-SemiBold", ty: "AmericanTypewriter-Bold", co: "Copperplate-Bold", ch: "Chalkduster", ma: "MarkerFelt-Wide", no: "Noteworthy-Bold", sn: "SnellRoundhand-Bold", br: "BradleyHandITCTT-Bold", dc: "DINCondensed-Bold", he: "HelveticaNeue-UltraLight", op: "Optima-Bold" };
let planLu = "", plan = [];
const decoder = m => { try { return decodeURIComponent(m || "").slice(0, 60); } catch (e) { return ""; } };
function lirePlan() {
  const brut = String(pref("plan") || "").replace(/\s/g, "") || DEPART;
  if (brut === planLu) return plan;
  planLu = brut; plan = [];
  const [tete, ...reste] = brut.split("|");
  if (tete === "WT1") for (const e of reste.slice(0, 40)) {
    const [q, taille, x, y, f, c, cote, mot] = e.split(","), n = [taille, x, y].map(Number);
    if (!/^[HhmDJNMITCBPRKLZQXFGVAO]$/.test(q) || !n.every(Number.isFinite) || !/^[0-9a-f]{6}$/i.test(c || "")) continue;
    plan.push({ q, taille: Math.min(400, Math.max(6, n[0])), x: Math.min(120, Math.max(-20, n[1])), y: Math.min(120, Math.max(-20, n[2])), f, c: parseInt(c, 16), cote: cote === "g" ? 0 : cote === "d" ? 2 : 1, mot: decoder(mot) });
  }
  if (!plan.length) noter("code de mise en page illisible : refaites-le avec l'éditeur");
  return plan;
}
function policeLibre(f, taille) {
  const F = cls("UIFont");
  if (POLICES[f]) { const p = F.fontWithName_size_(POLICES[f], taille); if (p) return p; noter("police absente : " + POLICES[f]); }
  if (f === "m") return chasse(taille, 0.3);
  const p = F.call("systemFontOfSize:weight:", taille, f === "l" ? -0.6 : f === "b" ? 0.56 : 0.3), dessin = f === "r" ? "NSCTFontUIFontDesignRounded" : f === "e" ? "NSCTFontUIFontDesignSerif" : null;
  const d = dessin ? p.fontDescriptor().fontDescriptorWithDesign_(dessin) : null;
  return d ? F.fontWithDescriptor_size_(d, taille) : p;
}
const EMOJIS = ["☀️", "🌙", "⛅️", "☁️", "🌫️", "🌧️", "❄️", "⛈️"];
const SIGNES = { ha: "heart", st: "star", sp: "sparkles", fl: "flame", dr: "drop", um: "umbrella", lo: "location", ca: "calendar", cl: "clock", be: "bell", mu: "music.note", le: "leaf" };
const LUNES = ["new.moon", "waxing.crescent", "first.quarter", "waxing.gibbous", "full.moon", "waning.gibbous", "last.quarter", "waning.crescent"];
// la phase de la lune, comptée depuis la nouvelle lune du 6 janvier 2000
const lune = () => "moonphase." + LUNES[Math.round(((Date.now() - 947182440000) / 2551442877 % 1) * 8) % 8];
// Le nom du symbole à dessiner, ou "" pour ne rien montrer
function signe(e, t) {
  if (e.q === "I") return e.f === "t" ? t[0].replace(/\.fill$/, "") : t[0];
  if (e.q === "R") return t[7] >= 0 ? "bolt.fill" : "";
  if (e.q === "L") return t[8] ? "flashlight.on.fill" : "";
  if (e.q === "K") return "thermometer.medium";
  if (e.q === "Z") return lune();
  return (SIGNES[e.f] || "heart") + (/^(calendar|music\.note|sparkles)$/.test(SIGNES[e.f]) ? "" : ".fill");
}
function boite(bloc, x, y, l, h, couleur, rond) {
  const v = cls("UIView").alloc().init();
  v.setFrame_([x, y, l, h]);
  if (couleur) v.setBackgroundColor_(couleur);
  if (rond) v.layer().setCornerRadius_(rond);
  bloc.addSubview_(v);
  return v;
}
function arc(v, c, rayon, part, epais, couleur) {
  const a = cls("CAShapeLayer").layer(), p = cls("UIBezierPath").bezierPathWithArcCenter_radius_startAngle_endAngle_clockwise_([c, c], rayon, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * part, true);
  a.setFrame_([0, 0, c * 2, c * 2]); a.setContentsScale_(3); a.setPath_(p.CGPath()); a.setFillColor_(null); a.setStrokeColor_(couleur.CGColor()); a.setLineWidth_(epais); a.setLineCap_("round");
  v.layer().addSublayer_(a);
}
// La batterie dessinée : p pile, v pile colorée, a anneau, w anneau coloré, g jauge
const largeurPile = e => e.taille * (e.f === "a" || e.f === "w" ? 1 : e.f === "g" ? 4.1 : 2.1);
function pile(bloc, e, t, x, y) {
  const n = Math.min(100, t[9]), h = e.taille, charge = t[7] >= 0, couleur = e.f === "v" || e.f === "w" ? (charge || n > 50 ? 0x30d158 : n > 20 ? 0xff9f0a : 0xff453a) : e.c;
  if (e.f === "a" || e.f === "w") {
    const v = boite(bloc, x, y, h, h);
    arc(v, h / 2, h * 0.43, 1, h * 0.12, teinte(0.25, e.c));
    if (n > 0) arc(v, h / 2, h * 0.43, n / 100, h * 0.12, teinte(1, couleur));
  } else if (e.f === "g") {
    for (let i = 0; i < 10; i++) boite(bloc, x + i * h * 0.42, y, h * 0.3, h, teinte(i < Math.round(n / 10) ? 1 : 0.28, i < Math.round(n / 10) ? couleur : e.c), h * 0.13);
  } else {
    const c = boite(bloc, x, y, h * 1.9, h, null, h * 0.3).layer(), b = h * 0.08, l = h * 1.9 - b * 4;
    c.setBorderWidth_(b); c.setBorderColor_(teinte(0.6, e.c).CGColor());
    boite(bloc, x + h * 1.96, y + h * 0.32, h * 0.1, h * 0.36, teinte(0.6, e.c), h * 0.05);
    if (n > 0) boite(bloc, x + b * 2, y + b * 2, Math.max(h * 0.12, l * n / 100), h - b * 4, teinte(1, couleur), h * 0.16);
  }
  if (charge && e.f !== "g") symbole(bloc, "bolt.fill", x + (e.f === "a" || e.f === "w" ? h / 2 : h * 0.95) - h * 0.28, y + h * 0.22, h * 0.56, teinte(1, 0xffffff), false);
}
function symbole(bloc, nom, x, y, cote, couleur, multi) {
  const v = cls("UIImageView").alloc().init();
  v.setContentMode_(1);
  v.setImage_(cls("UIImage").systemImageNamed_(nom));
  v.setTintColor_(couleur);
  if (multi) try { v.setPreferredSymbolConfiguration_(cls("UIImageSymbolConfiguration").configurationPreferringMulticolor()); } catch (e) { noter("couleurs d'Apple : " + e); }
  v.setFrame_([x, y, cote, cote]);
  bloc.addSubview_(v);
}
function libre(bloc, t, largeur) {
  const d = new Date(), [jour, date, mois] = courts(d), [h, m] = t[4].split(":");
  const textes = { H: t[4], h, m, D: t[5], J: jour, N: date, M: mois, T: t[1], C: t[2], B: t[3], F: t[10], G: t[11], V: t[12], A: t[13], O: t[14] };
  for (const e of lirePlan()) {
    const x = e.x / 100 * largeur, y = e.y / 100 * H;
    if (e.q === "P") { if (t[9] >= 0) { const l = largeurPile(e); pile(bloc, e, t, x - l * e.cote / 2, y - e.taille / 2); } continue; }
    const emoji = e.q === "I" && e.f === "j";
    if (/[IRLKZQ]/.test(e.q) && !emoji) {
      const nom = signe(e, t), l = e.taille * 1.2;
      if (nom) symbole(bloc, nom, x - l * e.cote / 2, y - l / 2, l, teinte(1, e.c), e.q === "I" && e.f === "k");
      continue;
    }
    const texte = emoji ? EMOJIS[SYMBOLES.indexOf(t[0])] : e.q === "X" ? e.mot : textes[e.q];
    if (!texte) continue;
    const v = cls("UILabel").alloc().init();
    v.setText_(texte); v.setFont_(policeLibre(emoji ? "s" : e.f, e.taille)); v.setTextColor_(teinte(1, e.c)); v.setTextAlignment_(e.cote);
    const n = v.intrinsicContentSize(), l = Math.ceil(n[0]) + 4, haut = Math.ceil(Math.max(n[1], e.taille * 1.3));
    v.setFrame_([x - l * e.cote / 2, y - haut / 2, l, haut]);
    bloc.addSubview_(v);
  }
}
function masquer(hote, oui) {
  for (const v of hote.subviews()) {
    if (v.tag() === TAG || v.isHidden() === oui) continue;
    v.setHidden_(oui);
  }
}
function afficher(hote, t, refaire) {
  let bloc = hote.viewWithTag_(TAG);
  const neuf = !bloc;
  if (neuf) { bloc = creerBloc(); hote.addSubview_(bloc); }
  const parent = hote.superview(), cadre = hote.frame(), largeur = parent ? parent.bounds()[2] : hote.bounds()[2];
  const f = hote.window(), encoche = Math.max(20, f ? f.safeAreaInsets()[0] : 47), marge = nombre("marge");
  const voulu = style() === 3 ? [parent ? -cadre[0] : 0, -cadre[1], largeur, H] : [marge - (parent ? cadre[0] : 0), Math.max(0, encoche + 24 - cadre[1]) + nombre("haut"), Math.max(200, largeur - 2 * marge), hauteurBloc()];
  const a = bloc.frame(), bouge = voulu.some((v, i) => Math.abs(v - a[i]) > 0.5);
  if (bouge) bloc.setFrame_(voulu);
  if (neuf || bouge || refaire) remplir(bloc, t, voulu[2]);
  masquer(hote, true);
  bloc.setAlpha_(hote.timeAlpha());
}
// Où l'afficher : « Lock Screen », « Home Screen » ou « Both »
const surVerrou = () => !/^Home/.test(pref("ou")), surAccueil = () => /^(Home|Both)/.test(pref("ou"));
function toutAfficher() {
  if (!actif) return;
  const t = lignes(false);
  dernier = JSON.stringify(t);
  if (surVerrou()) for (const hote of views(CLASSE)) afficher(hote, t, true); else retirerVerrou();
  accueil(t, true);
}
// La première page de l'accueil, ou toutes : le bloc est posé dedans, sous les icônes, et glisse avec elle
let hautPage = 0;
function accueil(t, refaire) {
  try {
    const pages = views("SBIconListView").filter(l => /^SBIconLocationRoot/.test(String(l.iconLocation() || "")) && !/Dock/.test(String(l.iconLocation())));
    const premiere = actif && surAccueil() ? pages.reduce((a, l) => !a || l.frame()[0] < a.frame()[0] ? l : a, null) : null;
    const partout = /^All/.test(pref("pages"));
    for (const l of pages) {
      let bloc = l.viewWithTag_(TAG);
      if (!premiere || !(partout || l.isEqual_(premiere))) { if (bloc) bloc.removeFromSuperview(); continue; }
      const neuf = !bloc;
      if (neuf) { bloc = creerBloc(); l.insertSubview_atIndex_(bloc, 0); }
      const marge = nombre("marge"), largeur = l.bounds()[2], vu = l.call("convertRect:toView:", l.bounds(), null);
      // pendant un zoom d'iOS (app ouverte, sélecteur), la page n'est pas à sa taille : on garde la dernière bonne mesure
      if (Math.abs(vu[2] - largeur) < 1 && vu[1] >= 0 && vu[1] < 200) hautPage = vu[1];
      const voulu = style() === 3 ? [(largeur - W) / 2, -hautPage, W, H] : [marge, 67 - hautPage + nombre("hautAccueil"), Math.max(200, largeur - 2 * marge), hauteurBloc()];
      const a = bloc.frame(), bouge = voulu.some((v, i) => Math.abs(v - a[i]) > 0.5);
      if (bouge) bloc.setFrame_(voulu);
      if (neuf || bouge || refaire) remplir(bloc, t, voulu[2]);
    }
    if (premiere) noter(partout ? "affiché sur toutes les pages de l'accueil : " + pages.length : "affiché sur la première page de l'accueil");
  } catch (e) { noter("accueil : " + e); }
}
function toutRetirer() { retirerVerrou(); accueil(null, false); }
function retirerVerrou() {
  for (const hote of views(CLASSE)) {
    const b = hote.viewWithTag_(TAG);
    if (b) b.removeFromSuperview();
    masquer(hote, false);
  }
}

// ======== aperçu ========
// Une carte au-dessus des réglages de jinsb, qui suit chaque changement et s'en va 6 secondes après le dernier
let carte = null, finApercu = 0;
function scene() {
  const a = cls("UIApplication").sharedApplication(), G = connait(a, "windowSceneManager") ? a.windowSceneManager() : null;
  const s = connait(G, "activeDisplayWindowScene") ? G.activeDisplayWindowScene() : null;
  if (s) return s;
  const f = a.keyWindow() || (a.windows() || [])[0];
  return f ? f.windowScene() : null;
}
function fermerApercu() { if (carte) { carte.setHidden_(true); carte = null; } }
function apercu() {
  const U = cls("UIColor"), haut = hauteurBloc(), e = Math.min((W - 24) / W, 280 / haut), h = Math.round(haut * e + 52);
  if (!carte) {
    const s = scene();
    if (!s) return;
    carte = cls("UIWindow").alloc().initWithWindowScene_(s);
    carte.setWindowLevel_(9600);
    carte.setUserInteractionEnabled_(false);               // les réglages restent utilisables dessous
    for (const m of ["_setWindowIgnoresHitTest:", "setWindowIgnoresHitTest:"]) if (connait(carte, m)) carte.call(m, true);
    carte.setBackgroundColor_(U.call("colorWithRed:green:blue:alpha:", 0.36, 0.2, 0.5, 1));
    carte.layer().setCornerRadius_(30);
    carte.setClipsToBounds_(true);
    const titre = cls("UILabel").alloc().init();
    titre.setFont_(cls("UIFont").call("systemFontOfSize:weight:", 12, 0.3));
    titre.setTextColor_(U.call("colorWithRed:green:blue:alpha:", 1, 1, 1, 0.7));
    titre.setTextAlignment_(1);
    titre.setFrame_([0, 10, W - 24, 16]);
    titre.setText_(langue() === "fr" ? "Aperçu" : "Preview");
    carte.addSubview_(titre);
    carte.addSubview_(creerBloc());
  }
  carte.setFrame_([12, H - 104 - h, W - 24, h]);
  const b = carte.viewWithTag_(TAG), m = nombre("marge"), l = style() === 3 ? W : Math.max(200, W - 2 * m);
  b.setTransform_([1, 0, 0, 1, 0, 0]);
  b.setFrame_([0, 0, l, haut]);
  remplir(b, lignes(true), l);
  b.setTransform_([e, 0, 0, e, 0, 0]);                     // à l'échelle de l'écran
  b.setCenter_([(W - 24) / 2, 34 + haut * e / 2]);
  carte.setHidden_(false);
  finApercu = Date.now() + 6000;
  after(6.2, () => { if (Date.now() >= finApercu) fermerApercu(); });
}

// ======== branchements ========
hook(CLASSE, "layoutSubviews", (hote, orig) => {
  orig();
  if (!actif || enCours || !surVerrou()) return;
  enCours = true;
  try { const t = lignes(false), x = JSON.stringify(t), change = x !== dernier; dernier = x; afficher(hote, t, change); } catch (e) { noter("affichage : " + e); } finally { enCours = false; }
});
hook(CLASSE, "_updateLabelAlpha", (hote, orig) => {         // fondu quand les notifications passent dessus
  orig();
  const b = actif && hote.viewWithTag_(TAG);
  if (b) b.setAlpha_(hote.timeAlpha());
});
// jinsb n'a pas de lien dans ses réglages : toucher l'interrupteur, dans un sens ou dans l'autre, ouvre l'éditeur dans Safari
let editeurVu = !!pref("editeur");
function ouvrirEditeur() {
  try { cls("UIApplication").sharedApplication().openURL_options_completionHandler_(cls("NSURL").URLWithString_("https://damiienl.github.io/YV5B0Repo/weathertime/"), {}, null); }
  catch (e) { noter("ouverture de l'éditeur : " + e); }
}
let villeVue = ville();
onPrefs(() => {
  if (!!pref("editeur") !== editeurVu) { editeurVu = !editeurVu; ouvrirEditeur(); return; }
  if (!actif) return;
  try { toutAfficher(); if (pref("apercu")) apercu(); else fermerApercu(); } catch (e) { noter("réglages : " + e); }
  const v = ville();
  if (v !== villeVue) { villeVue = v; avertis = {}; after(2.5, () => { if (ville() === v) { prochaine = 0; chercherMeteo(); } }); }      // attend la fin de la saisie
});
onSwitch(etat => { actif = etat; if (etat) { toutAfficher(); prochaine = 0; } else { toutRetirer(); fermerApercu(); } });
every(5, () => {
  if (!actif) return;
  try {
    const t = lignes(false);
    if (JSON.stringify(t) !== dernier) toutAfficher(); else if (surAccueil()) accueil(t, false);      // la page peut avoir été refaite par iOS
    if (ville() && Date.now() >= prochaine) chercherMeteo();
  } catch (e) { noter("suivi : " + e); }
});
toutAfficher();
log("WeatherTime : horloges trouvées", views(CLASSE).length, "- ville", ville() ? "choisie" : "à écrire dans les réglages");
