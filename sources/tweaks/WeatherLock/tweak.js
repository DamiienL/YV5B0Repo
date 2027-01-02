// WeatherTime : la météo, la batterie, l'heure et la date, placées librement sur l'écran verrouillé et l'accueil.
// Par YV5B0. Licence GPLv3. Météo : Open-Meteo.com (CC BY 4.0), à partir de la ville écrite dans les réglages.
const CLASSE = "SBFLockScreenDateView", TAG = 731000;      // le bloc qui porte tous les éléments
const W = Math.min(device.width, device.height), H = Math.max(device.width, device.height);
let actif = true, enCours = false, avertis = {}, dernier = "";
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
// sansJour : « 2 janvier » au lieu de « samedi 2 janvier »
function dateEcrite(d, sansJour) {
  const l = langue(), [modele, jours, mois] = DATES[l], j = d.getDate();
  // anglais hors États-Unis : le jour passe avant le mois
  let sens = l === "en" && !/^en-(US|CA)|^en$/.test(regionAnglaise()) ? "{j} {d} {m}" : modele;
  if (sansJour) sens = sens.replace(/[,،]?\s*\{j\}[,،]?\s*/, "");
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
const deux = n => String(n).padStart(2, "0");
// 12 h ou 24 h : le choix des réglages, sinon celui de l'iPhone
function en12h() {
  const v = String(pref("heures"));
  if (/^(12|24)/.test(v)) return /^12/.test(v);
  try { return /a/.test(String(cls("NSDateFormatter").call("dateFormatFromTemplate:options:locale:", "j", 0, cls("NSLocale").currentLocale()))); }
  catch (e) { noter("format de l'heure : " + e); return false; }
}
// « 9:41 » en 12 h, comme sur l'iPhone ; « 09:41 » en 24 h
const ecrireHeure = (h, m) => (en12h() ? h % 12 || 12 : deux(h)) + ":" + deux(m);
const texteHeure = d => ecrireHeure(d.getHours(), d.getMinutes());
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
  if (!actif || occupe || !v || ![false, true].some(a => (a ? surAccueil() : surVerrou()) && /[ITCFGVAOW]/.test(lirePlan(a).map(e => e.q).join("")))) return;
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
  if (!d) return ["", "", "", "", ""];
  const f = fahrenheit(), deg = x => (Math.round(f ? x * 9 / 5 + 32 : x) || 0) + "°", pc = /^(fr|es|de|ru|uk)$/.test(langue()) ? " %" : "%";
  return [d.max === null || d.min === null ? "" : "↑" + deg(d.max) + " ↓" + deg(d.min), d.pluie === null ? "" : Math.round(d.pluie) + pc, d.vent === null ? "" : Math.round(f ? d.vent * 0.6214 : d.vent) + (f ? " mph" : " km/h"), d.eau === null ? "" : Math.round(d.eau) + pc, d.lever && d.coucher ? ecrireHeure(...d.lever.split(":").map(Number)) + " – " + ecrireHeure(...d.coucher.split(":").map(Number)) : ""];
}
const meteoValable = () => meteo && meteo.ville === ville() && Date.now() - meteo.lue < 21600000 ? meteo : null;
// [symbole, température, ciel], ou des vides quand la météo manque ou date de plus de 6 heures
function temps(exemple) {
  let m = meteoValable();
  if (!m && exemple) m = { degres: 21, code: 1, jour: true };
  if (!m) return ["", "", ""];
  const g = genre(m.code, m.jour), t = Math.round(fahrenheit() ? m.degres * 9 / 5 + 32 : m.degres);
  return [SYMBOLES[g], (t === 0 ? 0 : t) + "°", CIEL[langue()].split("|")[g]];
}
// Tout ce qui s'affiche, dans l'ordre : symbole, température, ciel, batterie, heure, date, date courte, charge, lampe, niveau, météo détaillée
function lignes(exemple) {
  const d = new Date();
  return [...temps(exemple), texteBatterie(), texteHeure(d), texteDate(d), dateCourte(d), enCharge(), lampe() ? 1 : 0, niveau(), ...textesMeteo(exemple)];
}
// [aujourd'hui, humidité, batterie, en charge]
const MOTS = {
  fr: "Aujourd'hui|humidité|Batterie|en charge", en: "Today|humidity|Battery|charging", es: "Hoy|humedad|Batería|cargando", de: "Heute|Luftfeuchtigkeit|Akku|wird geladen", it: "Oggi|umidità|Batteria|in carica", pt: "Hoje|umidade|Bateria|carregando",
  nl: "Vandaag|luchtvochtigheid|Batterij|wordt opgeladen", pl: "Dzisiaj|wilgotność|Bateria|ładowanie", tr: "Bugün|nem|Pil|şarj oluyor", ru: "Сегодня|влажность|Батарея|заряжается", uk: "Сьогодні|вологість|Батарея|заряджається", ar: "اليوم|الرطوبة|البطارية|قيد الشحن",
  vi: "Hôm nay|độ ẩm|Pin|đang sạc", zh: "今天|湿度|电池|充电中", "zh-Hant": "今天|濕度|電池|充電中", ja: "今日|湿度|バッテリー|充電中", ko: "오늘|습도|배터리|충전 중"
};
const mots = () => MOTS[langue()].split("|");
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
// L'effet de profondeur d'iOS : le bloc glisse un peu quand on incline l'iPhone. Sans effet si « Réduire les animations » est activé
function profondeur(bloc) {
  try {
    const poses = bloc.motionEffects() || [], voulu = !!pref("profondeur");
    if (voulu === poses.length > 0) return;
    if (!voulu) { for (const e of poses) bloc.removeMotionEffect_(e); return; }
    const axe = (cle, sens, n) => { const e = cls("UIInterpolatingMotionEffect").alloc().initWithKeyPath_type_(cle, sens); e.setMinimumRelativeValue_(-n); e.setMaximumRelativeValue_(n); return e; };
    const g = cls("UIMotionEffectGroup").alloc().init();
    g.setMotionEffects_([axe("center.x", 0, 14), axe("center.y", 1, 14)]);
    bloc.addMotionEffect_(g);
  } catch (e) { noter("profondeur : " + e); }
}
const vider = bloc => { for (const v of bloc.subviews()) v.removeFromSuperview(); };
// Une couleur ou un tracé donné par son adresse (CGColor, CGPath) ne vit pas plus longtemps que son objet : sans cette liste, JavaScript peut le libérer
// juste avant qu'iOS s'en serve, et SpringBoard plante.
const TENUS = [];
const tenir = x => { TENUS.push(x); if (TENUS.length > 400) TENUS.splice(0, 200); return x; };
function teinte(alpha, v) {
  return cls("UIColor").call("colorWithRed:green:blue:alpha:", ((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255, alpha);
}
// ======== textes courts ========
const ENCRE = 0x14141c;
const sombre = v => ((v >> 16) & 255) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11 < 128;
const chasse = (taille, graisse) => cls("UIFont").call("monospacedSystemFontOfSize:weight:", taille, graisse);
let noms = {};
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
// « Ven. 1 janv. »
function dateCourte(d) {
  const l = langue();
  try {
    const f = cls("NSDateFormatter").alloc().init();
    f.setLocale_(cls("NSLocale").call("localeWithLocaleIdentifier:", l === "zh" ? "zh-Hans" : l));
    f.setLocalizedDateFormatFromTemplate_("EEEdMMM");
    const t = String(f.stringFromDate_(cls("NSDate").date()) || "");
    if (t) return t.charAt(0).toUpperCase() + t.slice(1);
  } catch (e) { noter("date courte : " + e); }
  return courts(d).join(" ");
}

// ======== dessins ========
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
// coupe : la version plus large et plus épaisse, dont le bas est tranché
function chiffre(vue, n, x, u, couleur, coupe) {
  const p = cls("UIBezierPath").bezierPath();
  CHIFFRES[n].forEach((q, i) => {
    const z = q.map((v, j) => (coupe ? (j % 2 ? v - 3 : v * 1.3) : v) * u);
    if (q.length === 6) p.addCurveToPoint_controlPoint1_controlPoint2_([z[4], z[5]], [z[0], z[1]], [z[2], z[3]]);
    else if (i) p.addLineToPoint_(z); else p.moveToPoint_(z);
  });
  trait(vue, p, [x, 0, (coupe ? 80 : 60) * u, 90 * u], couleur, (coupe ? 24 : 22) * u);
}
// Les chiffres en ballon : les mêmes tracés, empilés du plus large et sombre au plus fin et clair. Chaque couche glisse un peu plus que celle du dessous
// quand on incline l'iPhone : le relief et les reflets suivent le mouvement
const PENCHE = [-5, 4, -3, 5], COUCHES = 12;
const melange = (a, b, t) => [16, 8, 0].reduce((v, i) => v | Math.round(((a >> i) & 255) * (1 - t) + ((b >> i) & 255) * t) << i, 0);
function glisser(v, x, y) {
  const axe = (cle, sens, n) => { const e = cls("UIInterpolatingMotionEffect").alloc().initWithKeyPath_type_(cle, sens); e.setMinimumRelativeValue_(-n); e.setMaximumRelativeValue_(n); return e; };
  const g = cls("UIMotionEffectGroup").alloc().init();
  g.setMotionEffects_([axe("center.x", 0, x), axe("center.y", 1, y)]);
  v.addMotionEffect_(g);
}
function ballon(bloc, e, texte, largeur) {
  const u = e.taille / 90, pas = c => c === ":" ? 28 : 54, long = [...texte].reduce((a, c) => a + pas(c), 6), l = long * u, h = e.taille, v = vide(bloc, e, l, h, largeur), p = cls("UIBezierPath").bezierPath();
  let x = 0;
  [...texte].forEach((c, i) => {
    const a = PENCHE[i % 4] * Math.PI / 180, co = Math.cos(a), si = Math.sin(a), bas = i % 2 ? 3 : 0;
    const pt = (q, j) => [(x + 30 + (q[j] - 30) * co - (q[j + 1] - 45) * si) * u, (bas + 45 + (q[j] - 30) * si + (q[j + 1] - 45) * co) * u];
    if (c === ":") for (const y of [30, 62]) { p.moveToPoint_([(x + 17) * u, y * u]); p.addLineToPoint_([(x + 17.05) * u, y * u]); }
    else CHIFFRES[Number(c)].forEach((q, n) => { if (q.length === 6) p.addCurveToPoint_controlPoint1_controlPoint2_(pt(q, 4), pt(q, 0), pt(q, 2)); else if (n) p.addLineToPoint_(pt(q, 0)); else p.moveToPoint_(pt(q, 0)); });
    x += pas(c);
  });
  const fonce = melange(e.c, 0, 0.48), clair = melange(e.c, 0xffffff, 0.55), bouge = !!pref("profondeur"), cadre = [0, 0, l, h];
  const couche = (dx, dy, couleur, epais, mx, my) => {
    const w = boite(v, dx * u, dy * u, l, h), c = trait(w, p, cadre, teinte(1, couleur), epais * u);
    if (bouge) try { glisser(w, mx * u, my * u); } catch (x) { noter("ballon : " + x); }
    return c;
  };
  const o = couche(0, 0, fonce, 23, -2, -2);               // elle porte l'ombre
  try { o.setShadowColor_(tenir(teinte(1, 0x101820)).CGColor()); o.setShadowOpacity_(0.34); o.setShadowRadius_(5 * u); o.setShadowOffset_([3 * u, 8 * u]); } catch (x) { noter("ombre : " + x); }
  for (let k = 0; k < COUCHES; k++) {
    const t = k / (COUCHES - 1), a = Math.sin(t * Math.PI / 2) * 5.2;
    couche(-0.45 * a, -0.75 * a, t < 0.55 ? melange(fonce, e.c, t / 0.55) : melange(e.c, clair, (t - 0.55) / 0.45), 24 - t * 19, 0.95 * a, 0.8 * a);
  }
  const r = couche(-3.3, -5.5, 0xffffff, 3.4, 9, 7);       // les reflets : deux petits traits blancs au début de chaque chiffre
  try { r.setLineDashPattern_([24, 36, 9, 430].map(x => x * u)); r.setLineDashPhase_(491 * u); } catch (x) { r.setHidden_(true); noter("reflets : " + x); }
  return v;
}
// Les chiffres hauts et étroits, un sur deux remonté : leurs contours, sur une grille de 51 x 100, en cinquantièmes. Pleins, ou seulement le contour
const HAUTS = ["1261 0 1222 1 1151 6 1056 19 1007 28 954 41 874 65 831 80 784 98 697 139 647 165 607 189 531 240 482 277 448 304 385 362 345 402 307 445 247 520 199 590 167 644 146 682 105 767 80 831 68 864 41 954 21 1042 8 1131 1 1222 0 3739 1 3785 8 3865 17 3931 26 3981 39 4039 52 4088 80 4169 105 4233 128 4282 165 4353 199 4410 230 4456 277 4518 307 4555 345 4598 402 4655 482 4723 537 4765 590 4801 647 4835 718 4872 767 4895 831 4920 912 4948 954 4959 1007 4972 1069 4983 1135 4992 1202 4998 1236 5000 1314 5000 1399 4994 1494 4981 1543 4972 1596 4959 1686 4932 1719 4920 1783 4895 1868 4854 1906 4833 1960 4801 2030 4752 2105 4693 2148 4655 2188 4615 2246 4552 2273 4518 2310 4469 2361 4393 2385 4353 2411 4303 2452 4216 2470 4169 2485 4126 2509 4046 2522 3993 2531 3944 2544 3849 2550 3747 2550 1253 2548 1202 2542 1131 2533 1069 2522 1007 2509 954 2485 874 2470 831 2445 767 2422 718 2385 647 2351 590 2322 548 2286 498 2243 445 2205 402 2148 345 2068 277 2013 235 1960 199 1903 165 1832 128 1783 105 1719 80 1638 52 1596 41 1543 28 1494 19 1394 5 1328 1|1265 665 1323 667 1380 674 1432 685 1495 706 1525 718 1560 735 1600 759 1651 795 1696 833 1740 880 1774 924 1803 970 1834 1030 1855 1087 1872 1148 1882 1209 1885 1265 1885 3735 1882 3791 1872 3850 1862 3891 1844 3945 1826 3986 1799 4037 1774 4076 1742 4118 1696 4167 1665 4194 1626 4224 1583 4252 1536 4276 1487 4297 1432 4315 1385 4325 1337 4332 1285 4335 1227 4333 1165 4325 1118 4315 1055 4294 1025 4282 990 4265 950 4241 899 4205 854 4167 810 4120 776 4076 747 4030 716 3970 695 3913 678 3852 668 3791 665 3735 665 1265 668 1209 678 1150 688 1109 706 1055 724 1014 752 961 780 918 810 880 854 833 885 806 924 776 967 748 1014 724 1063 703 1118 685 1165 675 1213 668", "1353 0 1342 6 327 824 325 828 325 1443 328 1447 334 1444 1206 804 1209 805 1210 808 1210 4995 1211 4998 1215 5000 1870 5000 1873 4998 1875 4995 1875 5 1874 2 1870 0", "864 68 831 80 767 105 718 128 663 156 574 210 531 240 480 278 402 345 345 402 307 445 277 482 240 531 210 574 182 618 154 668 128 718 105 767 80 831 52 912 41 954 26 1019 17 1069 8 1131 1 1222 0 1495 1 1498 5 1500 660 1500 663 1498 665 1495 665 1248 670 1192 678 1148 695 1087 716 1030 748 967 780 918 806 885 833 854 880 810 932 770 990 735 1030 716 1063 703 1128 683 1165 675 1209 668 1248 665 1285 665 1323 667 1358 670 1402 678 1432 685 1495 706 1525 718 1560 735 1618 770 1651 795 1677 816 1696 833 1734 873 1755 899 1780 932 1815 990 1834 1030 1847 1063 1865 1118 1879 1190 1885 1248 1885 1398 1883 1450 1875 1526 1868 1561 1848 1634 1831 1681 1805 1739 1778 1790 1738 1856 1689 1925 1655 1969 1616 2015 1560 2078 1499 2141 1428 2211 1314 2318 1030 2573 880 2712 766 2822 677 2915 632 2963 578 3024 501 3117 450 3183 406 3243 363 3306 315 3380 272 3453 236 3519 200 3592 166 3668 137 3741 109 3817 87 3887 61 3983 46 4048 27 4149 15 4238 7 4329 0 4340 0 4996 5 5000 2547 4999 2550 4995 2550 4340 2547 4335 679 4335 675 4331 677 4306 685 4248 697 4183 710 4130 724 4078 744 4017 778 3928 805 3869 828 3822 878 3735 917 3673 988 3574 1052 3493 1126 3408 1169 3362 1255 3274 1415 3122 1710 2857 1846 2732 1897 2683 2002 2578 2088 2485 2171 2388 2210 2338 2253 2280 2296 2218 2334 2158 2360 2112 2404 2028 2423 1988 2448 1928 2481 1837 2507 1749 2530 1642 2541 1564 2549 1461 2550 1416 2550 1236 2545 1156 2539 1108 2526 1030 2509 954 2485 874 2465 817 2436 748 2396 668 2351 590 2310 531 2258 463 2205 402 2148 345 2087 292 2024 243 1960 199 1882 154 1806 116 1719 80 1638 52 1589 39 1508 21 1419 8 1328 1 1261 0 1178 4 1108 11 1015 27 950 42", "1261 0 1215 1 1131 8 1069 17 1003 29 915 52 864 68 817 85 743 116 682 146 620 181 568 214 498 264 448 304 402 345 345 402 307 445 264 498 225 552 189 607 154 668 123 729 98 784 78 835 52 912 39 961 25 1021 14 1085 6 1151 1 1222 0 1445 1 1448 5 1450 660 1450 663 1448 665 1445 665 1248 668 1209 674 1170 685 1118 703 1063 724 1014 748 967 776 924 810 880 854 833 899 795 950 759 990 735 1039 712 1068 701 1109 688 1150 678 1209 668 1248 665 1302 665 1358 670 1400 678 1432 685 1482 701 1520 716 1564 738 1600 759 1645 790 1677 816 1717 854 1744 885 1770 918 1793 953 1815 990 1834 1030 1847 1063 1862 1109 1872 1148 1879 1190 1883 1227 1885 1265 1884 1700 1879 1740 1872 1774 1860 1810 1841 1850 1818 1886 1790 1922 1764 1948 1730 1975 1692 1998 1664 2012 1625 2027 1583 2037 1557 2040 1527 2042 805 2042 802 2044 800 2048 800 2702 802 2706 805 2708 1527 2708 1567 2711 1602 2717 1630 2725 1664 2738 1692 2752 1727 2773 1750 2790 1768 2806 1798 2838 1818 2864 1838 2894 1848 2913 1860 2942 1876 2993 1882 3025 1885 3056 1885 3752 1882 3791 1875 3835 1865 3882 1852 3923 1832 3975 1803 4030 1780 4068 1748 4111 1717 4146 1677 4184 1632 4220 1600 4241 1560 4265 1513 4287 1473 4302 1422 4317 1360 4329 1323 4333 1265 4335 1213 4332 1148 4322 1087 4305 1030 4284 967 4252 932 4230 905 4210 854 4167 810 4120 776 4076 747 4030 713 3963 695 3913 678 3852 670 3808 666 3761 665 3555 662 3551 3 3551 0 3555 0 3739 1 3785 8 3865 17 3931 26 3981 39 4039 52 4088 80 4169 105 4233 128 4282 165 4353 199 4410 230 4456 277 4518 307 4555 345 4598 402 4655 482 4723 537 4765 590 4801 647 4835 718 4872 767 4895 831 4920 912 4948 954 4959 1007 4972 1069 4983 1135 4992 1202 4998 1236 5000 1314 5000 1399 4994 1494 4981 1543 4972 1596 4959 1686 4932 1719 4920 1783 4895 1868 4854 1906 4833 1960 4801 2030 4752 2105 4693 2148 4655 2188 4615 2246 4552 2273 4518 2310 4469 2361 4393 2385 4353 2411 4303 2452 4216 2470 4169 2485 4126 2509 4046 2530 3953 2542 3869 2549 3778 2550 3060 2547 2991 2542 2942 2526 2852 2507 2780 2483 2710 2456 2645 2425 2583 2389 2521 2349 2463 2313 2417 2281 2380 2279 2373 2317 2328 2359 2273 2391 2225 2425 2167 2456 2105 2483 2040 2507 1970 2522 1912 2533 1863 2541 1811 2549 1720 2550 1253 2548 1202 2542 1131 2533 1069 2522 1007 2509 954 2485 874 2470 831 2445 767 2422 718 2385 647 2351 590 2322 548 2286 498 2243 445 2205 402 2148 345 2068 277 2013 235 1960 199 1903 165 1832 128 1783 105 1719 80 1638 52 1596 41 1543 28 1494 19 1394 5 1328 1", "1279 0 1274 3 1 3522 0 4135 1 4138 5 4140 1396 4140 1400 4145 1400 4995 1401 4998 1405 5000 2060 5000 2063 4998 2065 4995 2065 4145 2066 4142 2070 4140 2545 4140 2548 4139 2550 4135 2550 3480 2549 3477 2545 3475 2070 3475 2065 3471 2065 2255 2064 2252 2060 2250 1405 2250 1401 2252 1400 2255 1400 3470 1398 3474 1395 3475 721 3475 717 3472 722 3454 1973 6 1973 2 1969 0", "53 0 50 5 50 2845 51 2848 55 2850 712 2850 715 2845 715 2757 716 2754 720 2752 743 2752 748 2749 762 2712 779 2677 793 2650 819 2610 838 2584 865 2551 893 2522 925 2494 967 2461 1007 2436 1062 2408 1111 2389 1161 2374 1223 2362 1274 2358 1326 2358 1377 2362 1439 2374 1490 2389 1538 2408 1592 2436 1633 2461 1680 2498 1720 2536 1749 2567 1784 2613 1815 2665 1842 2723 1860 2774 1873 2826 1882 2882 1885 2932 1885 3735 1882 3785 1875 3835 1862 3889 1842 3944 1815 4002 1784 4054 1749 4100 1720 4132 1680 4170 1633 4206 1592 4232 1552 4253 1519 4268 1483 4281 1450 4290 1406 4300 1360 4307 1310 4310 1265 4309 1226 4305 1183 4298 1132 4285 1085 4269 1048 4253 1007 4232 967 4206 925 4174 893 4145 865 4116 838 4084 819 4058 793 4017 772 3977 755 3938 735 3875 725 3835 719 3796 715 3735 715 3555 714 3552 710 3550 55 3550 52 3552 50 3555 50 3747 52 3802 58 3862 67 3930 77 3986 95 4060 115 4123 137 4183 160 4239 186 4292 214 4344 247 4399 295 4469 360 4550 394 4587 438 4630 488 4675 539 4717 629 4780 684 4813 747 4846 793 4868 843 4889 902 4910 965 4930 1032 4946 1093 4958 1155 4967 1223 4973 1278 4975 1353 4974 1400 4971 1463 4965 1526 4955 1600 4939 1640 4928 1698 4910 1758 4888 1814 4865 1881 4832 1936 4801 1994 4765 2061 4717 2112 4675 2162 4631 2211 4581 2264 4521 2305 4469 2352 4400 2388 4341 2421 4278 2457 4199 2480 4139 2499 4080 2512 4031 2530 3946 2540 3888 2548 3802 2550 3747 2549 2890 2545 2825 2537 2759 2530 2717 2514 2643 2497 2582 2471 2506 2443 2436 2414 2376 2388 2327 2352 2267 2305 2198 2264 2146 2211 2087 2162 2037 2112 1992 2061 1950 1994 1902 1934 1865 1881 1836 1814 1803 1758 1779 1714 1763 1665 1747 1600 1729 1526 1713 1463 1703 1395 1696 1322 1692 1247 1693 1178 1698 1095 1709 1039 1720 965 1738 902 1758 843 1779 786 1803 722 1835 716 1834 715 1831 715 670 716 667 720 665 2397 665 2400 660 2400 3 2395 0", "1261 0 1222 1 1151 6 1056 19 1007 28 954 41 874 65 831 80 784 98 697 139 647 165 607 189 531 240 482 277 448 304 385 362 345 402 307 445 247 520 199 590 167 644 146 682 105 767 80 831 68 864 41 954 21 1042 8 1131 1 1222 0 3739 1 3785 8 3865 17 3931 26 3981 39 4039 52 4088 80 4169 105 4233 128 4282 165 4353 199 4410 230 4456 277 4518 307 4555 345 4598 402 4655 482 4723 537 4765 590 4801 647 4835 718 4872 767 4895 831 4920 912 4948 954 4959 1007 4972 1069 4983 1135 4992 1202 4998 1236 5000 1314 5000 1399 4994 1481 4983 1547 4971 1638 4948 1719 4920 1806 4884 1882 4846 1960 4801 2030 4752 2102 4696 2148 4655 2215 4586 2273 4518 2322 4452 2369 4380 2404 4318 2430 4264 2452 4216 2472 4165 2498 4088 2511 4039 2526 3970 2536 3915 2545 3844 2550 3747 2550 2870 2544 2768 2533 2686 2521 2621 2498 2530 2474 2459 2452 2401 2422 2336 2385 2264 2340 2192 2302 2138 2258 2081 2205 2020 2148 1963 2087 1909 2024 1860 1964 1820 1903 1783 1832 1745 1766 1716 1709 1693 1638 1670 1547 1647 1481 1634 1399 1623 1328 1618 1261 1618 1195 1620 1108 1628 1030 1641 954 1658 912 1670 831 1697 767 1723 718 1745 672 1770 667 1770 665 1766 665 1248 668 1209 674 1170 683 1128 695 1087 713 1037 735 990 757 953 780 918 810 880 854 833 885 806 932 770 970 747 1025 718 1068 701 1118 685 1165 675 1222 667 1265 665 1328 667 1360 671 1402 678 1463 695 1520 716 1580 747 1632 780 1681 820 1730 869 1770 918 1802 967 1834 1030 1855 1087 1870 1140 1879 1190 1884 1239 1885 1445 1888 1449 2547 1449 2550 1445 2550 1253 2548 1202 2542 1131 2533 1069 2522 1007 2509 954 2485 874 2470 831 2445 767 2422 718 2385 647 2351 590 2322 548 2286 498 2243 445 2205 402 2148 345 2068 277 2013 235 1960 199 1903 165 1832 128 1783 105 1719 80 1638 52 1596 41 1543 28 1494 19 1394 5 1328 1|1265 2282 1323 2284 1380 2292 1432 2303 1495 2323 1525 2336 1560 2353 1600 2376 1651 2412 1696 2451 1740 2497 1774 2541 1803 2588 1834 2648 1855 2705 1872 2765 1882 2827 1885 2882 1885 3752 1880 3804 1870 3860 1855 3913 1838 3961 1815 4010 1799 4037 1774 4076 1744 4115 1717 4146 1681 4180 1651 4205 1618 4230 1583 4252 1536 4276 1495 4294 1463 4305 1422 4317 1380 4326 1337 4332 1285 4335 1227 4333 1165 4325 1118 4315 1055 4294 1025 4282 990 4265 950 4241 899 4205 854 4167 810 4120 776 4076 747 4030 716 3970 695 3913 678 3852 668 3791 665 3735 665 2865 670 2810 680 2758 695 2705 713 2654 735 2608 752 2578 776 2541 806 2502 833 2472 869 2438 899 2412 932 2388 967 2366 1014 2341 1055 2323 1087 2312 1118 2303 1165 2292 1213 2285", "3 0 0 5 0 660 3 665 1824 665 1828 668 687 4993 688 4998 691 5000 1372 4999 1376 4996 2549 629 2550 3 2545 0", "1254 0 1174 4 1074 17 1020 27 970 39 888 63 830 84 752 118 712 138 674 159 622 190 553 238 484 292 438 335 405 367 338 441 286 509 240 579 192 664 170 710 151 754 123 828 99 910 80 993 73 1034 68 1077 61 1163 61 1534 68 1620 73 1664 83 1715 103 1805 128 1885 144 1927 164 1975 198 2046 219 2084 250 2135 297 2204 352 2273 395 2320 425 2350 426 2355 345 2435 304 2481 247 2552 199 2623 154 2700 116 2776 80 2863 52 2945 35 3011 19 3089 8 3164 2 3234 0 3294 0 3739 1 3785 8 3865 17 3931 26 3981 39 4039 52 4088 80 4169 105 4233 128 4282 165 4353 199 4410 230 4456 277 4518 307 4555 345 4598 402 4655 482 4723 537 4765 590 4801 647 4835 718 4872 767 4895 831 4920 912 4948 954 4959 1007 4972 1069 4983 1135 4992 1202 4998 1236 5000 1314 5000 1399 4994 1465 4986 1531 4974 1596 4959 1676 4935 1733 4915 1806 4884 1882 4846 1960 4801 2006 4770 2068 4723 2125 4675 2165 4638 2215 4586 2272 4520 2310 4469 2348 4414 2385 4353 2422 4282 2445 4233 2470 4169 2498 4088 2509 4046 2523 3985 2533 3931 2542 3869 2549 3778 2550 3285 2548 3234 2542 3164 2533 3101 2521 3036 2508 2982 2485 2907 2470 2863 2436 2781 2404 2715 2374 2661 2340 2607 2302 2552 2268 2508 2215 2446 2165 2395 2124 2355 2125 2350 2171 2303 2212 2257 2252 2204 2300 2135 2331 2084 2352 2046 2372 2005 2406 1927 2427 1870 2451 1788 2472 1691 2485 1597 2488 1550 2490 1503 2490 1194 2487 1123 2477 1034 2457 933 2435 854 2406 770 2365 677 2322 599 2276 526 2214 443 2155 378 2095 319 2047 276 1964 214 1876 159 1798 118 1720 84 1677 68 1620 50 1557 33 1453 13 1350 2|1265 2698 1323 2699 1380 2707 1432 2718 1495 2738 1525 2751 1560 2768 1600 2791 1651 2827 1696 2866 1740 2912 1774 2956 1803 3002 1834 3062 1855 3120 1872 3180 1882 3242 1885 3297 1885 3735 1882 3791 1872 3852 1855 3913 1834 3970 1802 4033 1780 4068 1760 4095 1717 4146 1696 4167 1659 4199 1618 4230 1583 4252 1560 4265 1513 4287 1473 4302 1432 4315 1402 4322 1358 4330 1323 4333 1285 4335 1227 4333 1165 4325 1118 4315 1055 4294 1025 4282 990 4265 950 4241 899 4205 854 4167 810 4120 776 4076 747 4030 716 3970 695 3913 678 3852 668 3791 665 3735 665 3297 668 3242 678 3180 695 3120 716 3062 748 3000 770 2965 790 2937 833 2887 869 2852 899 2827 932 2803 967 2781 990 2768 1039 2745 1077 2730 1118 2718 1150 2710 1196 2702 1227 2699|1266 665 1313 666 1366 672 1425 686 1478 704 1531 728 1573 752 1611 780 1653 815 1691 855 1722 895 1750 937 1777 991 1797 1042 1812 1094 1822 1155 1825 1206 1825 1492 1823 1526 1818 1568 1812 1603 1804 1632 1786 1685 1762 1739 1738 1780 1718 1809 1698 1835 1653 1882 1635 1899 1600 1927 1573 1945 1547 1960 1512 1979 1482 1992 1425 2012 1396 2019 1361 2026 1318 2031 1285 2032 1237 2031 1184 2025 1125 2012 1072 1994 1019 1969 977 1945 939 1918 897 1882 862 1845 829 1804 800 1760 772 1706 753 1656 738 1603 729 1550 725 1492 725 1205 727 1172 732 1129 738 1094 746 1065 764 1012 788 959 812 917 831 890 852 863 897 815 949 772 977 752 1003 737 1038 719 1068 705 1125 686 1154 678 1189 672 1232 667", "1252 0 1150 5 1068 16 1003 29 912 52 830 79 748 113 668 153 606 189 543 230 479 278 413 334 345 402 291 463 239 530 199 590 153 668 127 718 98 783 77 835 52 912 39 960 23 1029 14 1085 5 1150 0 1252 0 2129 5 2231 14 2297 28 2375 51 2467 75 2541 98 2598 127 2664 165 2735 209 2808 247 2862 291 2919 345 2980 402 3037 463 3090 526 3139 585 3180 646 3217 718 3254 783 3284 841 3306 912 3330 1003 3353 1068 3365 1150 3376 1222 3381 1288 3382 1354 3380 1441 3371 1520 3358 1595 3341 1638 3330 1719 3302 1782 3277 1831 3254 1878 3230 1883 3230 1885 3234 1884 3752 1881 3790 1875 3835 1864 3882 1852 3922 1833 3970 1807 4022 1779 4067 1749 4108 1716 4145 1677 4183 1632 4219 1600 4241 1559 4264 1511 4287 1462 4305 1422 4317 1360 4329 1322 4333 1264 4335 1212 4332 1148 4321 1087 4305 1030 4283 967 4251 932 4229 904 4209 854 4166 810 4120 776 4076 746 4030 716 3970 694 3912 678 3852 670 3804 665 3760 665 3555 661 3550 3 3550 0 3555 0 3747 2 3798 8 3868 16 3931 28 3992 40 4045 64 4125 79 4169 105 4232 127 4281 165 4353 199 4409 227 4452 263 4501 306 4554 345 4598 402 4654 481 4723 536 4764 590 4800 646 4834 718 4872 767 4894 830 4920 912 4947 954 4959 1007 4971 1056 4981 1155 4994 1222 4999 1288 5000 1328 4999 1399 4994 1493 4981 1542 4971 1595 4959 1675 4935 1719 4920 1766 4901 1853 4861 1903 4834 1943 4810 2019 4760 2068 4723 2101 4695 2165 4638 2204 4598 2243 4554 2302 4480 2350 4409 2382 4356 2403 4318 2444 4232 2470 4169 2482 4135 2509 4045 2528 3957 2542 3868 2549 3778 2550 1261 2548 1215 2542 1135 2533 1068 2524 1018 2510 960 2497 912 2470 830 2444 767 2422 718 2384 646 2350 590 2319 543 2273 481 2243 445 2204 402 2148 345 2068 276 2013 235 1959 199 1903 165 1831 127 1782 105 1719 79 1638 52 1595 40 1542 28 1493 18 1394 5 1328 0|1264 665 1322 666 1385 675 1432 685 1494 705 1524 718 1559 735 1600 758 1650 794 1695 833 1739 879 1773 923 1803 970 1833 1030 1855 1087 1871 1148 1881 1209 1885 1264 1884 2135 1879 2190 1870 2242 1855 2295 1836 2345 1814 2392 1798 2421 1773 2458 1744 2497 1716 2528 1681 2562 1650 2588 1618 2612 1582 2634 1536 2658 1494 2676 1462 2688 1432 2697 1385 2707 1337 2714 1285 2717 1227 2715 1169 2708 1118 2697 1055 2676 1025 2664 990 2647 950 2623 899 2588 854 2549 810 2502 776 2458 746 2412 716 2352 694 2295 678 2234 668 2173 665 2118 665 1247 670 1195 680 1140 694 1087 712 1038 735 990 750 962 776 923 805 885 833 854 868 820 899 794 932 770 967 748 1013 723 1055 705 1087 694 1128 682 1169 674 1212 668"];
function decale(bloc, e, texte, largeur, contour) {
  const u = e.taille / 100, pas = c => c === ":" ? 22 : 57, l = ([...texte].reduce((a, c) => a + pas(c), 0) - 6) * u, h = 134 * u, v = vide(bloc, e, l, h, largeur), p = cls("UIBezierPath").bezierPath();
  let x = 0, rang = 0;
  const forme = (points, dx, dy) => { points.forEach((q, i) => { const z = [(q[0] + dx) * u, (q[1] + dy) * u]; if (i) p.addLineToPoint_(z); else p.moveToPoint_(z); }); p.closePath(); };
  for (const c of texte) {
    if (c === ":") { for (const y of [52, 82]) forme([[1, 0], [14.3, 0], [14.3, 13.3], [1, 13.3]], x, y); }
    else for (const k of HAUTS[Number(c)].split("|")) { const n = k.split(" ").map(Number), q = []; for (let i = 0; i < n.length; i += 2) q.push([n[i] / 50, n[i + 1] / 50]); forme(q, x, rang % 2 ? 0 : 34); }
    if (c !== ":") rang++;
    x += pas(c);
  }
  const d = trait(v, p, [0, 0, l, h], teinte(1, e.c), 1.9 * u, !contour);
  if (!contour) d.setFillRule_("even-odd");                // les trous du 0, du 6, du 8 et du 9
  return v;
}
function trait(vue, chemin, cadre, couleur, epais, plein) {
  const c = cls("CAShapeLayer").layer();
  c.setFrame_(cadre); c.setContentsScale_(3); c.setPath_(tenir(chemin).CGPath());
  c.setFillColor_(plein ? tenir(couleur).CGColor() : null);
  if (!plein) { c.setStrokeColor_(tenir(couleur).CGColor()); c.setLineWidth_(epais); c.setLineCap_("round"); c.setLineJoin_("round"); }
  vue.layer().addSublayer_(c);
  return c;
}
// ======== la mise en page ========
// La mise en page vient d'un code fait avec l'éditeur : https://damiienl.github.io/YV5B0Repo/weathertime/
// WT1|élément,taille,x,y,police ou style,couleur,côté,texte,rotation,espacement,majuscules,cadre|… ; x et y en % de l'écran, côté : g, c ou d, cadre : p plein, o contour
const DEPART = "WT1|B,18,91.5,9.5,r,FFFFFF,d|I,42,8.5,14,p,FFFFFF,g|T,48,22.5,14,r,FFFFFF,g|H,50,91.5,14,r,FFFFFF,d|C,18,8.5,18.5,r,FFFFFF,g|D,18,91.5,18.5,r,FFFFFF,d";
const POLICES = { av: "AvenirNext-Bold", fu: "Futura-Medium", di: "Didot-Bold", ba: "Baskerville-SemiBold", ty: "AmericanTypewriter-Bold", co: "Copperplate-Bold", ch: "Chalkduster", ma: "MarkerFelt-Wide", no: "Noteworthy-Bold", sn: "SnellRoundhand-Bold", br: "BradleyHandITCTT-Bold", dc: "DINCondensed-Bold", he: "HelveticaNeue-UltraLight", op: "Optima-Bold" };
const PLANS = new Map();                                   // les derniers codes lus : code -> éléments
const decoder = m => { try { return decodeURIComponent(m || "").slice(0, 60); } catch (e) { return ""; } };
// Un code pour l'écran verrouillé, un pour l'accueil ; sans le second, l'accueil reprend le premier
const net = cle => String(pref(cle) || "").replace(/\s/g, "");
const codeDe = chezAccueil => (chezAccueil && net("planAccueil")) || net("plan") || DEPART;
function lirePlan(chezAccueil) {
  const brut = codeDe(chezAccueil);
  if (PLANS.has(brut)) return PLANS.get(brut);
  if (PLANS.size > 8) PLANS.clear();
  const plan = [];
  PLANS.set(brut, plan);
  const [tete, ...reste] = brut.split("|");
  if (tete === "WT1") for (const e of reste.slice(0, 40)) {
    const [q, taille, x, y, f, c, cote, mot, rot, esp, maj, cadre] = e.split(","), n = [taille, x, y].map(Number);
    if (!/^[HhmDJNMITCBPRKLZQXFGVAOSEWYUajnpd]$/.test(q) || !n.every(Number.isFinite) || !/^[0-9a-f]{6}$/i.test(c || "")) continue;
    plan.push({ q, taille: Math.min(400, Math.max(6, n[0])), x: Math.min(120, Math.max(-20, n[1])), y: Math.min(120, Math.max(-20, n[2])), f, c: parseInt(c, 16), cote: cote === "g" ? 0 : cote === "d" ? 2 : 1, mot: decoder(mot), rot: Math.min(180, Math.max(-180, Number(rot) || 0)), esp: Math.min(100, Math.max(0, Number(esp) || 0)), maj: maj === "1", cadre: cadre === "p" || cadre === "o" ? cadre : "" });
  }
  if (!plan.length) noter("code de mise en page illisible : refaites-le avec l'éditeur");
  return plan;
}
function policeLibre(f, taille) {
  const F = cls("UIFont");
  if (POLICES[f]) { const p = F.fontWithName_size_(POLICES[f], taille); if (p) return p; noter("police absente : " + POLICES[f]); }
  if (f === "m") return chasse(taille, 0.3);
  const p = F.call("systemFontOfSize:weight:", taille, f === "l" ? -0.6 : f === "b" || f === "z" ? 0.56 : 0.3), dessin = f === "r" || f === "z" ? "NSCTFontUIFontDesignRounded" : f === "e" ? "NSCTFontUIFontDesignSerif" : null;
  const d = dessin ? p.fontDescriptor().fontDescriptorWithDesign_(dessin) : null;
  return d ? F.fontWithDescriptor_size_(d, taille) : p;
}
const EMOJIS = ["☀️", "🌙", "⛅️", "☁️", "🌫️", "🌧️", "❄️", "⛈️"];
const SIGNES = { ec: "bolt", ha: "heart", st: "star", sp: "sparkles", fl: "flame", dr: "drop", um: "umbrella", lo: "location", ca: "calendar", cl: "clock", be: "bell", mu: "music.note", le: "leaf" };
const LUNES = ["new.moon", "waxing.crescent", "first.quarter", "waxing.gibbous", "full.moon", "waning.gibbous", "last.quarter", "waning.crescent"];
// la phase de la lune, comptée depuis la nouvelle lune du 6 janvier 2000
const age = () => (Date.now() - 947182440000) / 2551442877 % 1;
const lune = () => "moonphase." + LUNES[Math.round(age() * 8) % 8];
// Le nom du symbole à dessiner, ou "" pour ne rien montrer
function signe(e, t) {
  if (e.q === "I") return e.f === "t" ? t[0].replace(/\.fill$/, "") : t[0];
  if (e.q === "R") return t[7] >= 0 ? "bolt.fill" : "";
  if (e.q === "L") return t[8] ? "flashlight.on.fill" : "";
  if (e.q === "K") return "thermometer.medium";
  if (e.q === "Z") return lune();
  return (SIGNES[e.f] || "heart") + (/^(calendar|music\.note|sparkles)$/.test(SIGNES[e.f]) ? "" : ".fill");
}
// Une vue vide, son point d'ancrage en [e.x, e.y] : la rotation tourne autour de lui
function poser(bloc, e, v, l, h, largeur) {
  const a = e.rot * Math.PI / 180, c = Math.cos(a), n = Math.sin(a), d = l * (1 - e.cote) / 2, cx = e.x / 100 * largeur + d * c, cy = e.y / 100 * H + d * n;
  v.setFrame_([cx - l / 2, cy - h / 2, l, h]);
  if (e.rot) v.setTransform_([c, n, -n, c, 0, 0]);
  bloc.addSubview_(v);
  return v;
}
const vide = (bloc, e, l, h, largeur) => poser(bloc, e, cls("UIView").alloc().init(), l, h, largeur);
function boite(vue, x, y, l, h, couleur, rond) {
  const v = cls("UIView").alloc().init();
  v.setFrame_([x, y, l, h]);
  if (couleur) v.setBackgroundColor_(couleur);
  if (rond) v.layer().setCornerRadius_(rond);
  vue.addSubview_(v);
  return v;
}
// de l'angle a à l'angle b, en degrés, 0 en haut
function arc(vue, c, rayon, a, b, epais, couleur) {
  const r = d => (d - 90) * Math.PI / 180;
  trait(vue, cls("UIBezierPath").bezierPathWithArcCenter_radius_startAngle_endAngle_clockwise_([c, c], rayon, r(a), r(b), true), [0, 0, c * 2, c * 2], couleur, epais);
}
// La batterie dessinée : p pile, v pile colorée, a anneau, w anneau coloré, g jauge, c compteur
const largeurPile = e => e.taille * (/[awc]/.test(e.f) ? 1 : e.f === "g" ? 4.1 : 2.1);
function pile(vue, e, t) {
  const n = Math.min(100, t[9]), h = e.taille, charge = t[7] >= 0, rond = /[awc]/.test(e.f), couleur = e.f === "v" || e.f === "w" ? (charge || n > 50 ? 0x30d158 : n > 20 ? 0xff9f0a : 0xff453a) : e.c;
  if (e.f === "c") {
    arc(vue, h / 2, h * 0.43, -120, 120, h * 0.12, teinte(0.25, e.c));
    if (n > 0) arc(vue, h / 2, h * 0.43, -120, -120 + 2.4 * n, h * 0.12, teinte(1, e.c));
    boite(vue, h * 0.39, h * 0.31, h * 0.22, h * 0.31, teinte(1, e.c), h * 0.05);
    const v = cls("UILabel").alloc().init();
    v.setText_(String(n)); v.setFont_(policeLibre("s", h * 0.24)); v.setTextColor_(teinte(1, e.c)); v.setTextAlignment_(1);
    v.setFrame_([0, h * 0.7, h, h * 0.3]);
    vue.addSubview_(v);
    return;
  }
  if (rond) {
    arc(vue, h / 2, h * 0.43, 0, 360, h * 0.12, teinte(0.25, e.c));
    if (n > 0) arc(vue, h / 2, h * 0.43, 0, 3.6 * n, h * 0.12, teinte(1, couleur));
  } else if (e.f === "g") {
    for (let i = 0; i < 10; i++) boite(vue, i * h * 0.42, 0, h * 0.3, h, teinte(i < Math.round(n / 10) ? 1 : 0.28, e.c), h * 0.13);
  } else {
    const c = boite(vue, 0, 0, h * 1.9, h, null, h * 0.3).layer(), b = h * 0.08, l = h * 1.9 - b * 4;
    c.setBorderWidth_(b); c.setBorderColor_(tenir(teinte(0.6, e.c)).CGColor());
    boite(vue, h * 1.96, h * 0.32, h * 0.1, h * 0.36, teinte(0.6, e.c), h * 0.05);
    if (n > 0) boite(vue, b * 2, b * 2, Math.max(h * 0.12, l * n / 100), h - b * 4, teinte(1, couleur), h * 0.16);
  }
  if (charge && e.f !== "g") symbole(vue, "bolt.fill", (rond ? h / 2 : h * 0.95) - h * 0.28, h * 0.22, h * 0.56, teinte(1, 0xffffff), false);
}
// La lune en grand : un disque sombre, quelques mers, et la partie éclairée
function grandeLune(vue, e) {
  const d = e.taille, r = d / 2, p = age(), k = Math.cos(p * 2 * Math.PI), cote = p < 0.5 ? 1 : -1, n = 20, chemin = cls("UIBezierPath").bezierPath();
  boite(vue, 0, 0, d, d, teinte(0.2, e.c), r);
  for (let i = 0; i <= n; i++) { const a = Math.PI * i / n, q = [r + cote * r * Math.sin(a), r - r * Math.cos(a)]; if (i) chemin.addLineToPoint_(q); else chemin.moveToPoint_(q); }
  for (let i = n; i >= 0; i--) { const a = Math.PI * i / n; chemin.addLineToPoint_([r + cote * r * k * Math.sin(a), r - r * Math.cos(a)]); }
  trait(vue, chemin, [0, 0, d, d], teinte(0.95, e.c), 0, true);
  // au-dessus du calque : des vues, donc ajoutées dans une vue de plus
  for (const [x, y, q] of [[0.3, 0.3, 0.24], [0.52, 0.24, 0.14], [0.24, 0.56, 0.17], [0.62, 0.52, 0.2], [0.44, 0.74, 0.12]]) boite(vue, d * (x - q / 2), d * (y - q / 2), d * q, d * q, teinte(0.13, 0), d * q / 2);
}
// L'horloge à aiguilles : s avec la trotteuse, a sans, c avec un cadran en plus
function horloge(vue, e, d) {
  const t = e.taille, c = t / 2, heure = d.getHours() % 12 * 30 + d.getMinutes() / 2, minute = d.getMinutes() * 6;
  const aiguille = (angle, long, queue, epais, couleur) => {
    const a = angle * Math.PI / 180, x = Math.sin(a), y = -Math.cos(a), p = cls("UIBezierPath").bezierPath();
    p.moveToPoint_([c - x * queue * t, c - y * queue * t]); p.addLineToPoint_([c + x * long * t, c + y * long * t]);
    return trait(vue, p, [0, 0, t, t], couleur, Math.max(0.8, epais * t));
  };
  if (e.f === "c") for (let i = 0; i < 12; i++) aiguille(i * 30, 0.49, i % 3 ? -0.46 : -0.43, 0.014, teinte(i % 3 ? 0.45 : 0.9, e.c));
  const k = e.f === "c" ? 0.84 : 1;
  aiguille(heure, 0.327 * k, 0.05, 0.037, teinte(1, e.c));
  aiguille(minute, 0.46 * k, 0.09, 0.037, teinte(0.55, e.c));
  if (e.f === "a") return;
  const rouge = teinte(1, 0xff453a), s = d.getSeconds(), pas = aiguille(0, 0.5 * k, 0.075, 0.009, rouge);
  const point = cls("UIBezierPath").bezierPath();
  point.moveToPoint_([c, c]); point.addLineToPoint_([c, c + 0.01]);
  trait(vue, point, [0, 0, t, t], rouge, 0.03 * t);
  // la trotteuse avance d'un cran par seconde, toute seule ; elle est remise à l'heure chaque minute
  const a = cls("CAKeyframeAnimation").animationWithKeyPath_("transform.rotation.z");
  a.setValues_(Array.from({ length: 60 }, (x, i) => (s + i) * Math.PI / 30));
  a.setCalculationMode_("discrete"); a.setDuration_(60); a.setRepeatCount_(1e9); a.setRemovedOnCompletion_(false);
  a.setTimeOffset_(d.getMilliseconds() / 1000);
  pas.addAnimation_forKey_(a, "trotteuse");
}
// t trait, f flèche, r rond plein, a rond vide, p capsule pleine, o capsule vide, d capsule dégradée ; la taille est leur longueur
function forme(bloc, e, largeur) {
  const l = e.taille, c = teinte(1, e.c);
  if (/^[pod]$/.test(e.f)) {
    const h = l * 0.3, v = vide(bloc, e, l, h, largeur), q = v.layer();
    q.setCornerRadius_(h / 2);
    if (e.f === "o") { q.setBorderWidth_(Math.max(1.5, l * 0.009)); q.setBorderColor_(tenir(c).CGColor()); return; }
    v.setBackgroundColor_(c); v.setClipsToBounds_(true);
    if (e.f === "d") try {
      const g = cls("SBHGradientView").alloc().init(), k = [16, 8, 0].reduce((a, i) => a | Math.round(((e.c >> i) & 255) * 0.8) << i, 0);
      g.setFrame_([0, 0, l, h]); g.setStartPoint_([0, 0.5]); g.setEndPoint_([1, 0.5]); g.setColors_([teinte(1, k), c]);
      v.addSubview_(g);
    } catch (x) { noter("dégradé : " + x); }
    return;
  }
  if (e.f === "r" || e.f === "a") {
    const v = vide(bloc, e, l, l, largeur), q = v.layer();
    q.setCornerRadius_(l / 2);
    if (e.f === "r") v.setBackgroundColor_(c); else { q.setBorderWidth_(Math.max(1.5, l * 0.045)); q.setBorderColor_(tenir(c).CGColor()); }
    return;
  }
  const v = vide(bloc, e, l, 12, largeur), p = cls("UIBezierPath").bezierPath();
  p.moveToPoint_([1, 6]); p.addLineToPoint_([l - 1, 6]);
  if (e.f === "f") { p.moveToPoint_([l - 6, 1]); p.addLineToPoint_([l - 1, 6]); p.addLineToPoint_([l - 6, 11]); }
  trait(v, p, [0, 0, l, 12], c, e.f === "f" ? 1.4 : 2);
}
function symbole(vue, nom, x, y, cote, couleur, multi) {
  const v = cls("UIImageView").alloc().init();
  v.setContentMode_(1);
  v.setImage_(cls("UIImage").systemImageNamed_(nom));
  v.setTintColor_(couleur);
  if (multi) try { v.setPreferredSymbolConfiguration_(cls("UIImageSymbolConfiguration").configurationPreferringMulticolor()); } catch (e) { noter("couleurs d'Apple : " + e); }
  v.setFrame_([x, y, cote, cote]);
  vue.addSubview_(v);
}
// dessine le texte et rend sa vue
function ecrire(bloc, e, texte, f, largeur) {
  if (f === "k" && /^[\d:]+$/.test(texte)) {
    const u = e.taille / 90, pas = c => (c === ":" ? 36 : 80) * u, v = vide(bloc, e, [...texte].reduce((a, c) => a + pas(c), 0), 73 * u, largeur), c = teinte(1, e.c);
    v.setClipsToBounds_(true);
    let x = 0;
    for (const n of texte) {
      if (n === ":") for (const y of [0.3, 0.74]) boite(v, x + 3.5 * u, (90 * y - 17.5) * u, 29 * u, 29 * u, c, 14.5 * u); else chiffre(v, Number(n), x, u, c, true);
      x += pas(n);
    }
    return v;
  }
  // la police Gonflée n'a que des chiffres
  if (f === "g" && /^[\d:]+$/.test(texte)) {
    const u = e.taille / 90, pas = c => (c === ":" ? 30 : 60) * u, v = vide(bloc, e, [...texte].reduce((a, c) => a + pas(c), 0), e.taille, largeur), c = teinte(1, e.c);
    let x = 0;
    for (const n of texte) {
      if (n === ":") for (const y of [0.32, 0.68]) boite(v, x + 4 * u, (90 * y - 11) * u, 22 * u, 22 * u, c, 11 * u); else chiffre(v, Number(n), x, u, c);
      x += pas(n);
    }
    return v;
  }
  if (f === "z" && /^[\d:]+$/.test(texte)) return ballon(bloc, e, texte, largeur);
  if ((f === "n" || f === "o") && /^[\d:]+$/.test(texte)) return decale(bloc, e, texte, largeur, f === "o");
  const v = cls("UILabel").alloc().init();
  let ecrit = false;
  if (e.esp) try { v.setAttributedText_(cls("NSAttributedString").alloc().call("initWithString:attributes:", texte, { NSKern: e.taille * e.esp / 100 })); ecrit = true; } catch (x) { noter("espacement : " + x); }
  if (!ecrit) v.setText_(texte);
  if (texte.includes("\n")) v.setNumberOfLines_(0);
  v.setFont_(policeLibre(f, e.taille)); v.setTextColor_(teinte(1, e.cadre === "p" ? (sombre(e.c) ? 0xffffff : ENCRE) : e.c)); v.setTextAlignment_(e.cadre ? 1 : e.cote);
  const n = v.intrinsicContentSize(), lignes = texte.split("\n").length;
  let l = Math.ceil(n[0]) + 4, h = Math.ceil(Math.max(n[1], e.taille * 1.3 * lignes));
  if (e.cadre) {
    l = Math.ceil(n[0] + e.taille * 0.83); h = e.taille * (1.47 + 1.3 * (lignes - 1));
    const q = v.layer();
    q.setCornerRadius_(e.taille * 0.46);
    if (e.cadre === "p") v.setBackgroundColor_(teinte(1, e.c)); else { q.setBorderWidth_(Math.max(1, e.taille * 0.08)); q.setBorderColor_(tenir(teinte(1, e.c)).CGColor()); }
    v.setClipsToBounds_(true);
  }
  return poser(bloc, e, v, l, h, largeur);
}
// AM ou PM en petit, à droite de l'heure et sur la même ligne ; l'heure se décale si elle touche le bord de l'écran
function matinOuSoir(bloc, e, v, mot, largeur) {
  const s = Math.max(9, e.taille * 0.26), l = v.bounds()[2], a = e.rot * Math.PI / 180, c = Math.cos(a), n = Math.sin(a);
  const loin = l * (1 - e.cote / 2) + e.taille * 0.05, bas = 0.36 * (e.taille - s), x = e.x / 100 * largeur + loin * c - bas * n, y = e.y / 100 * H + loin * n + bas * c;
  const w = ecrire(bloc, { ...e, taille: s, x: x / largeur * 100, y: y / H * 100, cote: 0, esp: 0, cadre: "" }, mot, /^[gkzno]$/.test(e.f) ? "r" : e.f, largeur);
  if (e.rot) return;
  const f = v.frame(), q = w.frame(), trop = Math.min(q[0] + q[2] - largeur + 10, f[0] - 6);
  if (trop > 0) for (const [vue, r] of [[v, f], [w, q]]) vue.setFrame_([r[0] - trop, r[1], r[2], r[3]]);
}
function remplir(bloc, t, largeur, chezAccueil) {
  const plan = lirePlan(chezAccueil);
  vider(bloc);
  profondeur(bloc);
  const d = new Date(), [jour, date, mois] = courts(d), [h, m] = t[4].split(":"), [auj, eau, bat, charge] = mots(), mois2 = deux(d.getMonth() + 1);
  const textes = { H: t[4], h: deux(h), m, p: d.getHours() < 12 ? "AM" : "PM", D: t[5], S: t[6], J: jour, N: date, M: mois, E: auj, T: t[1], C: t[2], B: t[3], F: t[10], G: t[11], V: t[12], A: t[13], O: t[14], j: DATES[langue()][1].split("|")[d.getDay()], n: dateEcrite(d, true), d: (langue() === "en" && /^en-(US|CA)|^en$/.test(regionAnglaise()) ? [mois2, date] : [date, mois2]).join("/"),
    W: t[1] ? t[2] + ", " + t[1] + (t[13] ? "\n" + eau + " " + t[13] : "") : "", Y: t[9] >= 0 ? bat + " " + t[3].replace(/^\S*⚡\S*\s*/, "") + (t[7] >= 0 ? "\n" + charge : "") : "" };
  for (const e of plan) try {
    if (e.q === "P") { if (t[9] >= 0) pile(vide(bloc, e, largeurPile(e), e.taille, largeur), e, t); continue; }
    if (e.q === "a") { horloge(vide(bloc, e, e.taille, e.taille, largeur), e, d); continue; }
    if (e.q === "U") { forme(bloc, e, largeur); continue; }
    if (e.q === "Z" && e.f === "d") { grandeLune(vide(bloc, e, e.taille, e.taille, largeur), e); continue; }
    const emoji = e.q === "I" && e.f === "j";
    if (/[IRLKZQ]/.test(e.q) && !emoji) {
      const nom = signe(e, t), l = e.taille * 1.2;
      if (nom) symbole(vide(bloc, e, l, l, largeur), nom, 0, 0, l, teinte(1, e.c), e.q === "I" && e.f === "k");
      continue;
    }
    const texte = emoji ? EMOJIS[SYMBOLES.indexOf(t[0])] : e.q === "X" ? e.mot : textes[e.q];
    if (!texte) continue;
    const v = ecrire(bloc, e, e.maj ? texte.toUpperCase() : texte, emoji ? "s" : e.f, largeur);
    if (e.q === "H" && /AM/.test(pref("heures")) && !plan.some(z => z.q === "p")) matinOuSoir(bloc, e, v, textes.p, largeur);
  } catch (x) { noter("élément " + e.q + " : " + x); }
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
  const voulu = [parent ? -cadre[0] : 0, -cadre[1], largeur, H];      // tout l'écran
  const a = bloc.frame(), bouge = voulu.some((v, i) => Math.abs(v - a[i]) > 0.5);
  if (bouge) bloc.setFrame_(voulu);
  if (neuf || bouge || refaire) remplir(bloc, t, voulu[2], false);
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
      const largeur = l.bounds()[2], vu = l.call("convertRect:toView:", l.bounds(), null);
      // pendant un zoom d'iOS (app ouverte, sélecteur), la page n'est pas à sa taille : on garde la dernière bonne mesure
      if (Math.abs(vu[2] - largeur) < 1 && vu[1] >= 0 && vu[1] < 200) hautPage = vu[1];
      const voulu = [(largeur - W) / 2, -hautPage, W, H];
      const a = bloc.frame(), bouge = voulu.some((v, i) => Math.abs(v - a[i]) > 0.5);
      if (bouge) bloc.setFrame_(voulu);
      if (neuf || bouge || refaire) remplir(bloc, t, voulu[2], true);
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
// Une fiche monte du bas de l'écran, comme celle des AirPods : l'iPhone y montre chaque changement. Elle repart 7 secondes après le dernier, ou avec OK
let carte = null, fiche = null, telephones = null, finApercu = 0, minis = [], jeton = null, ficheNoire = false, guette = false;   // minis : un iPhone et son titre, pour chaque mise en page ; jeton : retiré quand on touche OK ou la croix
function scene() {
  const a = cls("UIApplication").sharedApplication(), G = connait(a, "windowSceneManager") ? a.windowSceneManager() : null;
  const s = connait(G, "activeDisplayWindowScene") ? G.activeDisplayWindowScene() : null;
  if (s) return s;
  const f = a.keyWindow() || (a.windows() || [])[0];
  return f ? f.windowScene() : null;
}
function fermerApercu(doux) {
  if (!carte) return;
  const c = carte, h = c.bounds()[3];
  if (doux) try { animer(fiche, "transform.translation.y", 0, h, 0.28, true); after(0.26, () => c.setHidden_(true)); } catch (e) { c.setHidden_(true); } else c.setHidden_(true);
  carte = fiche = telephones = jeton = null; minis = []; guette = false;
}
function animer(v, cle, de, a, duree, reste) {
  const m = cls("CABasicAnimation").animationWithKeyPath_(cle);
  m.setFromValue_(de); m.setToValue_(a); m.setDuration_(duree);
  if (reste) { m.setRemovedOnCompletion_(false); m.setFillMode_("forwards"); }
  v.layer().addAnimation_forKey_(m, "wt." + cle);
  return m;
}
// Un bouton qui ferme la fiche : le toucher retire une petite vue invisible, ce que le script remarque aussitôt
function bouton(x, y, l, h, fond, rond) {
  const b = cls("UIButton").buttonWithType_(0);
  b.setFrame_([x, y, l, h]); b.setBackgroundColor_(fond); b.layer().setCornerRadius_(rond);
  b.addTarget_action_forControlEvents_(jeton, "removeFromSuperview", 64);
  fiche.addSubview_(b);
  return b;
}
const TEL = 318;                                           // la hauteur de l'iPhone dans la fiche
function monterFiche() {
  const s = scene();
  if (!s) return false;
  const haut = 62 + TEL + 34 + 50 + 22 + 6;
  carte = cls("UIWindow").alloc().initWithWindowScene_(s);
  carte.setWindowLevel_(9600);
  carte.setFrame_([0, H - haut, W, haut]);
  let noir = true;
  try { noir = carte.traitCollection().userInterfaceStyle() === 2; } catch (e) { noter("apparence : " + e); }
  const l = W - 12, encre = noir ? 0xffffff : 0x000000;
  fiche = boite(carte, 6, 0, l, haut - 6, teinte(1, noir ? 0x2c2c2e : 0xffffff), 40);
  ficheNoire = noir;
  const titre = cls("UILabel").alloc().init();
  titre.setText_("WeatherTime"); titre.setFont_(cls("UIFont").call("systemFontOfSize:weight:", 24, 0.3)); titre.setTextColor_(teinte(1, encre)); titre.setTextAlignment_(1);
  titre.setFrame_([50, 20, l - 100, 32]); fiche.addSubview_(titre);
  telephones = boite(fiche, 0, 62, l, TEL + 34);
  try {
    fiche.layer().setCornerCurve_("continuous");
    fiche.layer().setShadowColor_(tenir(teinte(1, 0x000000)).CGColor()); fiche.layer().setShadowOpacity_(0.45); fiche.layer().setShadowRadius_(24); fiche.layer().setShadowOffset_([0, -2]);
    telephones.layer().setSublayerTransform_([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, -1 / 900, 0, 0, 0, 1]);
    jeton = boite(fiche, 0, 0, 1, 1);
    const ok = bouton(22, 62 + TEL + 34, l - 44, 50, teinte(1, 0x0a84ff), 25);
    ok.setTitle_forState_("OK", 0); ok.titleLabel().setFont_(cls("UIFont").call("systemFontOfSize:weight:", 17, 0.3));
    const x = bouton(l - 48, 18, 30, 30, teinte(0.1, encre), 15);
    x.setImage_forState_(cls("UIImage").call("systemImageNamed:withConfiguration:", "xmark", cls("UIImageSymbolConfiguration").configurationWithPointSize_weight_(12, 7)), 0); x.setTintColor_(teinte(0.6, encre));
  } catch (e) { noter("fiche : " + e); }
  try {
    const m = cls("CASpringAnimation").animationWithKeyPath_("transform.translation.y");
    m.setFromValue_(haut); m.setToValue_(0); m.setStiffness_(190); m.setDamping_(24); m.setDuration_(m.settlingDuration());
    fiche.layer().addAnimation_forKey_(m, "wt.entree");
  } catch (e) { noter("arrivée de la fiche : " + e); }
  return true;
}
// Un iPhone noir, son écran, et la mise en page dedans
function iphone(chezAccueil) {
  const e = (TEL - 10) / H, l = Math.round(W * e), corps = boite(telephones, 0, 0, l + 10, TEL, teinte(1, 0x0b0b0d), 29), ecran = boite(corps, 5, 5, l, TEL - 10, teinte(1, 0x5b33b0), 24), u = l / W;
  try {
    corps.layer().setCornerCurve_("continuous"); ecran.layer().setCornerCurve_("continuous");
    corps.layer().setBorderWidth_(1.5); corps.layer().setBorderColor_(tenir(teinte(1, 0x77777d)).CGColor());
    corps.layer().setShadowColor_(tenir(teinte(1, 0x000000)).CGColor()); corps.layer().setShadowOpacity_(0.28); corps.layer().setShadowRadius_(14); corps.layer().setShadowOffset_([0, 9]);
    const g = cls("SBHGradientView").alloc().init();
    g.setFrame_([0, 0, l, TEL - 10]); g.setStartPoint_([0.5, 0]); g.setEndPoint_([0.5, 1]); g.setColors_([teinte(1, 0x4a2bd8), teinte(1, 0x8b5cf6), teinte(1, 0xe79be0)]);
    ecran.addSubview_(g);
  } catch (x) { noter("iPhone de la fiche : " + x); }
  ecran.setClipsToBounds_(true);
  // ce qu'on trouve sur chaque écran : le dock, ou la lampe et l'appareil photo
  if (chezAccueil) boite(ecran, 13 * u, 816 * u, 402 * u, 97 * u, teinte(0.28, 0xffffff), 36 * u);
  else for (const x of [47, 329]) boite(ecran, x * u, 826 * u, 52 * u, 52 * u, teinte(0.28, 0xffffff), 26 * u);
  boite(ecran, (W / 2 - 52) * u, 0, 104 * u, 24 * u, teinte(1, 0x0b0b0d), 9 * u);
  const bloc = creerBloc(), titre = cls("UILabel").alloc().init();
  ecran.addSubview_(bloc);
  titre.setFont_(cls("UIFont").call("systemFontOfSize:weight:", 13, 0.23)); titre.setTextColor_(teinte(0.55, ficheNoire ? 0xffffff : 0x000000)); titre.setTextAlignment_(1);
  telephones.addSubview_(titre);
  if (pref("profondeur")) try { const m = animer(corps, "transform.rotation.y", -0.3, 0.3, 2.6); m.setAutoreverses_(true); m.setRepeatCount_(1e6); m.setTimingFunction_(cls("CAMediaTimingFunction").functionWithName_("easeInEaseOut")); corps.layer().addAnimation_forKey_(m, "wt.balance"); corps.layer().removeAnimationForKey_("wt.transform.rotation.y"); } catch (x) { noter("balancement : " + x); }
  return { corps, bloc, titre, l: l + 10, e, chezAccueil };
}
function apercu() {
  if (!carte && !monterFiche()) return;
  // deux mises en page différentes : les deux écrans, côte à côte
  const fr = langue() === "fr", deux = surVerrou() && surAccueil() && codeDe(false) !== codeDe(true);
  const ecrans = deux ? [[false, fr ? "Écran verrouillé" : "Lock Screen"], [true, fr ? "Accueil" : "Home Screen"]] : surAccueil() && !surVerrou() ? [[true, fr ? "Accueil" : "Home Screen"]] : [[false, surAccueil() ? (fr ? "Écran verrouillé et accueil" : "Lock Screen and Home Screen") : fr ? "Écran verrouillé" : "Lock Screen"]];
  if (minis.length !== ecrans.length || minis.some((m, i) => m.chezAccueil !== ecrans[i][0])) {
    for (const m of minis) { m.corps.removeFromSuperview(); m.titre.removeFromSuperview(); }
    minis = ecrans.map(x => iphone(x[0]));
  }
  const t = lignes(true), l = W - 12, ecart = 34, tout = minis.reduce((a, m) => a + m.l, 0) + ecart * (minis.length - 1);
  let x = (l - tout) / 2;
  ecrans.forEach(([chezAccueil, nom], i) => {
    const { corps, titre, bloc, e, l: large } = minis[i];
    corps.setCenter_([x + large / 2, TEL / 2]);
    titre.setText_(nom);
    titre.setFrame_([deux ? x - ecart / 2 : 20, TEL + 8, deux ? large + ecart : l - 40, 18]);
    x += large + ecart;
    bloc.setTransform_([1, 0, 0, 1, 0, 0]);
    bloc.setFrame_([0, 0, W, H]);
    remplir(bloc, t, W, chezAccueil);
    try { for (const m of bloc.motionEffects() || []) bloc.removeMotionEffect_(m); } catch (z) { noter("aperçu : " + z); }   // ici, c'est l'iPhone entier qui bouge
    bloc.setTransform_([e, 0, 0, e, 0, 0]);                // à l'échelle de l'écran
    bloc.setCenter_([W * e / 2, H * e / 2]);
  });
  carte.setHidden_(false);
  finApercu = Date.now() + 7000;
  const c = carte;
  const guetter = () => {
    if (!carte || carte !== c) return;
    if (Date.now() >= finApercu || jeton && !jeton.superview()) fermerApercu(true); else after(0.08, guetter);
  };
  if (!guette) { guette = true; after(0.08, guetter); }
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
let villeVue = ville(), accueilVu = net("planAccueil");
onPrefs(() => {
  // un code vient d'être collé pour l'accueil : il doit s'y voir, même si « Show on » est resté sur l'écran verrouillé
  const code = net("planAccueil"), nouveau = code && !accueilVu;
  accueilVu = code;
  if (nouveau && !surAccueil()) { setPref("ou", "Both"); noter("code de l'accueil reçu : affiché aussi sur l'accueil"); }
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
