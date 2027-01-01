// Opening hours as OpenStreetMap writes them ("Mo-Fr 09:00-18:00; Jul-Aug Sa off; easter +1 day 10:00-17:00"): open now, until when, and a readable list.
// Anything this does not fully understand gives null: then the ticket shows the hours and no verdict.
const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"], MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], DAY = 1440, WEEK = 7 * DAY, MORNING = 360;
const T = {
  nl: { d: ["zo", "ma", "di", "wo", "do", "vr", "za"], m: ["jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"], every: "elke dag", ph: "feestdagen", sh: "schoolvakantie", off: "gesloten", open: "open", unknown: "uren onbekend", always: "dag en nacht open", from: (h) => `vanaf ${h}`, later: " of later", sunrise: "zonsopgang", sunset: "zonsondergang", last: "laatste", nth: (n) => `${n}e`, ofMonth: "van de maand", or: "of ",
    easter: { 0: "Pasen", 1: "paasmaandag", 39: "Hemelvaart", 49: "Pinksteren", 50: "pinkstermaandag" }, after: (n) => `${Math.abs(n)} ${Math.abs(n) === 1 ? "dag" : "dagen"} ${n < 0 ? "voor" : "na"} Pasen` },
  en: { d: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], m: MONTHS, every: "every day", ph: "holidays", sh: "school holidays", off: "closed", open: "open", unknown: "hours unknown", always: "open day and night", from: (h) => `from ${h}`, later: " or later", sunrise: "sunrise", sunset: "sunset", last: "last", nth: (n) => `${n}${["st", "nd", "rd"][n - 1] || "th"}`, ofMonth: "of the month", or: "or ",
    easter: { 0: "Easter", 1: "Easter Monday", 39: "Ascension Day", 49: "Whit Sunday", 50: "Whit Monday" }, after: (n) => `${Math.abs(n)} ${Math.abs(n) === 1 ? "day" : "days"} ${n < 0 ? "before" : "after"} Easter` },
  fr: { d: ["dim", "lun", "mar", "mer", "jeu", "ven", "sam"], m: ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."], every: "tous les jours", ph: "jours fériés", sh: "vacances scolaires", off: "fermé", open: "ouvert", unknown: "horaires inconnus", always: "ouvert jour et nuit", from: (h) => `dès ${h}`, later: " ou plus tard", sunrise: "lever du soleil", sunset: "coucher du soleil", last: "dernier", nth: (n) => (n === 1 ? "1er" : `${n}e`), ofMonth: "du mois", or: "ou ",
    easter: { 0: "Pâques", 1: "lundi de Pâques", 39: "Ascension", 49: "Pentecôte", 50: "lundi de Pentecôte" }, after: (n) => `${Math.abs(n)} ${Math.abs(n) === 1 ? "jour" : "jours"} ${n < 0 ? "avant" : "après"} Pâques` },
};
// remarks that mappers write often: [pattern, nl, en, fr]; any other remark is shown as it was written
const NOTES = [
  [/^as written/i, "", "", ""],
  [/^(groups by appointment)$/i, "groepen op afspraak", "groups by appointment", "groupes sur rendez-vous"],
  [/^(by app?oin?te?ment|(of )?op afspraak|sur rendez-vous|on appointment)( only)?$/i, "op afspraak", "by appointment", "sur rendez-vous"], [/^enkel op afspraak$/i, "enkel op afspraak", "by appointment only", "uniquement sur rendez-vous"],
  [/^by appointment on other days$/i, "andere dagen op afspraak", "other days by appointment", "autres jours sur rendez-vous"], [/^on mondays and by appointment$/i, "op maandag en op afspraak", "on Mondays and by appointment", "le lundi et sur rendez-vous"], [/^saturday by appointment$/i, "zaterdag op afspraak", "Saturday by appointment", "samedi sur rendez-vous"], [/^op afspraak, periodieke openingen$/i, "op afspraak, soms open", "by appointment, open now and then", "sur rendez-vous, ouvertures ponctuelles"],
  [/^mo-tu: op afspraak$/i, "ma, di op afspraak", "Mon, Tue by appointment", "lun, mar sur rendez-vous"], [/zaterdag en dinsdag namiddag$/i, "zaterdag en dinsdagnamiddag op afspraak", "Saturday and Tuesday afternoon by appointment", "samedi et mardi après-midi sur rendez-vous"], [/^by appointment on we-fr 11:00-18:00$/i, "wo-vr 11:00-18:00 op afspraak", "Wed-Fri 11:00-18:00 by appointment", "mer-ven 11:00-18:00 sur rendez-vous"],
  [/^na telefonische afspraak$/i, "na telefonische afspraak", "by phone appointment", "sur rendez-vous téléphonique"], [/^(reserv(ations|aties)|sur réservation)$/i, "met reservatie", "with a booking", "sur réservation"], [/^op aanvraag$/i, "op aanvraag", "on request", "sur demande"], [/only open upon reservation/i, "enkel na reservatie", "with a booking only", "uniquement sur réservation"], [/^reservation only \(groups/i, "enkel na reservatie, voor groepen vanaf 15 personen of in de pauze van een voorstelling", "with a booking only, for groups of 15 or more or in the interval of a show", "uniquement sur réservation, groupes dès 15 personnes ou à l'entracte"],
  [/^closed for renovation$/i, "wegens renovatie", "for renovation", "pour rénovation"], [/^not open to the public$/i, "niet voor het publiek", "not open to the public", "pas ouvert au public"], [/^closed until early 2027$/i, "tot begin 2027", "until early 2027", "jusqu'au début de 2027"], [/^the bakery is temporarily closed/i, "tijdelijk gesloten", "temporarily closed", "fermé temporairement"],
  [/^enkel groepen$/i, "enkel groepen", "groups only", "groupes uniquement"], [/^beschikbaar voor groepen/i, "voor groepen en events", "for groups and events", "pour groupes et événements"], [/^enkel afhalen/i, "enkel bestellingen afhalen", "order pick-up only", "retrait de commandes uniquement"], [/^(keuken|cuisine|kitchen)$/i, "keuken", "kitchen", "cuisine"], [/^brunch$/i, "brunch", "brunch", "brunch"], [/^bakkerij$/i, "bakkerij", "bakery", "boulangerie"], [/^bistro$/i, "bistro", "bistro", "bistro"], [/^bakkerij\+bistro$/i, "bakkerij en bistro", "bakery and bistro", "boulangerie et bistro"],
  [/^sans permanence$/i, "zonder onthaal", "no staff", "sans permanence"], [/^avec permanence$/i, "met onthaal", "with staff", "avec permanence"], [/^ground floor/i, "gelijkvloers (galerij)", "ground floor (gallery)", "rez-de-chaussée (galerie)"], [/^upper floor$/i, "bovenverdieping", "upper floor", "étage"], [/^boulderzaal gesloten/i, "boulderzaal gesloten", "no bouldering", "pas de bloc"], [/^in even weeks$/i, "in even weken", "in even weeks", "semaines paires"], [/^if fine weather$/i, "bij mooi weer", "in fine weather", "par beau temps"], [/^buiten schoolperiode/i, "buiten schoolperiodes", "outside school terms", "hors périodes scolaires"],
  [/^eerste zondag van de maand$/i, "", "", ""], [/^check instagram$/i, "zie Instagram", "see Instagram", "voir Instagram"], [/^call us$/i, "bel vooraf", "call ahead", "appelez d'abord"], [/^until 22:00$/i, "tot 22:00", "until 22:00", "jusqu'à 22:00"], [/^seizoensgebonden$/i, "volgens het seizoen", "depends on the season", "selon la saison"],
  [/^school holidays: tue-sun/i, "schoolvakantie: di-zo 10:00-18:00", "school holidays: Tue-Sun 10:00-18:00", "vacances scolaires : mar-dim 10:00-18:00"], [/^deze winkel sluit per/i, "sluit definitief op 23 dec", "closes for good on 23 Dec", "fermeture définitive le 23 déc."], [/^deze winkel opent op 22 november/i, "opent op 22 nov", "opens on 22 Nov", "ouvre le 22 nov."], [/^te verhuizen filiaal/i, "verhuist, opent op 11 dec om 10:00", "moving, opens on 11 Dec at 10:00", "déménage, ouvre le 11 déc. à 10:00"],
  [/^the smaller daily market/i, "kleine markt: di-za 06:30-13:00, ook op maandag als het een feestdag is; grote markt: zo 06:30-13:00", "small market: Tue-Sat 06:30-13:00, also on Mondays that are a public holiday; big market: Sun 06:30-13:00", "petit marché : mar-sam 06:30-13:00, aussi les lundis fériés ; grand marché : dim 06:30-13:00"],
];
// a remark that only names a part of the house does not make its hours uncertain
const PART = /^(keuken|cuisine|kitchen|brunch|bakkerij|bistro|bakkerij\+bistro)$/i;
/** Belgian clock, wherever the visitor is. */
export function brussels(at = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Brussels", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(at).map((x) => [x.type, +x.value]));
  return { y: p.year, m: p.month, d: p.day, day: new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay(), min: p.hour * 60 + p.minute };
}
/** Days since Easter Sunday of the same year. */
function sinceEaster(y, m, d) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, e = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, f = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - e - (c % 4)) % 7, g = Math.floor((a + 11 * e + 22 * f) / 451), n = e + f - 7 * g + 114, easter = Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1);
  return Math.round((Date.UTC(y, m - 1, d) - easter) / 864e5);
}
export function holiday(y, m, d) { return ["1-1", "5-1", "7-21", "8-15", "11-1", "11-11", "12-25"].includes(`${m}-${d}`) || [1, 39, 50].includes(sinceEaster(y, m, d)); }
/** Sunrise and sunset in the middle of Belgium, in minutes of the Belgian clock. The four cities differ by two minutes at most. */
function sun(y, m, d) {
  const noon = Date.UTC(y, m - 1, d, 12), rad = Math.PI / 180, n = noon / 864e5 - 10957 - 4.35 / 360, M = (357.5291 + 0.98560028 * n) % 360, C = 1.9148 * Math.sin(M * rad) + 0.02 * Math.sin(2 * M * rad), L = (M + C + 282.9372) % 360;
  const top = 720 - 4 * 4.35 + 1440 * (0.0053 * Math.sin(M * rad) - 0.0069 * Math.sin(2 * L * rad)), dec = Math.asin(Math.sin(L * rad) * Math.sin(23.44 * rad)), half = Math.acos((Math.sin(-0.833 * rad) - Math.sin(51 * rad) * Math.sin(dec)) / (Math.cos(51 * rad) * Math.cos(dec))) / rad * 4, zone = brussels(new Date(noon)).min - 720;
  return { sunrise: Math.round(top - half + zone), sunset: Math.round(top + half + zone) };
}
const WD = "(?:Mo|Tu|We|Th|Fr|Sa|Su)", MON = `(?:${MONTHS.join("|")})`, HM = "(?:\\d{1,2}:\\d{2}|sunrise|sunset)", NTH = "\\[-?\\d(?:-\\d)?(?:,-?\\d(?:-\\d)?)*\\]", WHEN = `(?:${WD}(?:-${WD}|${NTH})?|PH|SH)`;
const START = new RegExp(`^(?:${WD}|PH|SH|${MON}|easter|\\d{4} )`), LIST = new RegExp(`^${WHEN}(?:,${WHEN})*(?![a-z])`), END = /(?:\d:\d\d\+?|sunrise|sunset|off|closed|open|unknown|§\d+§)$/;
const SPAN = `${HM}(?:-${HM})?\\+?`, TAIL = new RegExp(`^(${SPAN}(?:,${SPAN})*|24/7)? ?(off|closed|open|unknown)? ?(?:§(\\d+)§)?$`), DATE = new RegExp(`^(?:easter(?: ?([+-]\\d+) days?)?|(${MON})(?: (\\d{1,2})(?![:\\d]))?(?:-(${MON})?(?: ?(\\d{1,2})(?![:\\d]))?)?|(\\d{1,2})(?![:\\d])(?:-(\\d{1,2})(?![:\\d]))?)`);
/** The dates at the start of a rule: [{ easter } or { a, b }] with a and b as month * 100 + day. */
function dates(s) {
  const list = []; let rest = s, month = 0, year;
  for (;;) {
    const y = rest.match(/^(\d{4}) (?=[A-Z])/); if (y) { year = +y[1]; rest = rest.slice(5); }
    const m = rest.match(DATE); if (!m || (m[6] && !month)) return list.length ? null : { list, rest };
    const [all, east, m1, d1, m2, d2, d3, d4] = m;
    if (all.startsWith("easter")) list.push({ easter: +(east || 0), year });
    else {
      const from = m1 ? MONTHS.indexOf(m1) + 1 : month, to = m2 ? MONTHS.indexOf(m2) + 1 : from, a = d1 || d3, b = d2 || d4; month = a ? to : 0;
      if (all.endsWith("-") || (a && m2 && !b) || (!a && b) || a > 31 || b > 31) return null;
      list.push({ a: from * 100 + +(a || 1), b: to * 100 + +(b || (a ? a : 31)), year });
    }
    rest = rest.slice(all.length); if (!/^,(?:\d|[A-Z][a-z]{2}|easter)/.test(rest)) break; rest = rest.slice(1);
  }
  return { list, rest: rest.trim() };
}
/** The days at the start of a rule: [{ from, to, nth } or { ph } or { sh }]. */
const weekdays = (s) => s.split(/,(?=[A-Z])/).map((k) => (k === "PH" ? { ph: 1 } : k === "SH" ? { sh: 1 } : { from: DAYS.indexOf(k.slice(0, 2)), to: DAYS.indexOf(k[2] === "-" ? k.slice(3, 5) : k.slice(0, 2)), nth: k[2] === "[" ? k.slice(3, -1).split(",").map((n) => n.match(/^(-?\d)(?:-(\d))?$/)).map(([, a, b]) => [+a, +(b || a)]) : null }));
function one(raw, sep, before, notes) {
  const head = dates(raw); if (!head) return null; let { list, rest } = head, days = [], special = [], m = rest.match(LIST), key = raw.slice(0, raw.length - rest.length).trim();
  if (m) { days = weekdays(m[0]); rest = rest.slice(m[0].length).trim(); key += m[0]; if (days.every((x) => x.ph || x.sh) && (m = rest.match(LIST))) { special = days; days = weekdays(m[0]); rest = rest.slice(m[0].length).trim(); key += ` ${m[0]}`; } }
  const t = rest.match(TAIL); if (!t) return null; const note = t[3] === undefined ? "" : notes[t[3]];
  if (before && !key) ({ dates: list, days, special, key } = before); // 10:00-12:00 "by appointment", 12:00-18:00: still the same days
  const times = !t[1] ? [] : t[1] === "24/7" ? [{ a: 0, b: DAY, always: true }] : t[1].split(",").map((x) => { const plus = x.endsWith("+"), [a, b] = x.replace("+", "").split("-").map((h) => (/^s/.test(h) ? h : h.split(":").reduce((p, q) => p * 60 + +q, 0))); return { a, b: typeof a === "number" && typeof b === "number" && b <= a ? b + DAY : b, plus }; });
  if (times.some(({ a, b, plus }) => a > DAY || b > 2 * DAY || (b === undefined && !plus))) return null;
  const word = t[2] === "closed" ? "off" : t[2] || ""; if (word === "off" && times.length) return null;
  return { dates: list, days, special, times, word, note, key, sep };
}
/** Every rule of the text, and whether all of it was understood well enough for a verdict. */
function read(text) {
  const notes = [], rules = []; let sure = true;
  const s = (text || "").trim().replace(/"([^"]*)"/g, (_, n) => ` §${notes.push(n.trim()) - 1}§ `).replace(/\s+/g, " ").replace(/easter ?([+-]) ?(?=\d)/g, "easter $1").replace(/ ?- ?(?=[A-Z\ds])/g, (x, i, all) => (/easter $/.test(all.slice(0, i + 1)) ? x : "-")).replace(/ ?, ?/g, ",").replace(/([a-z\]]):(?=[A-Z\d ])|(\d) ?: (?=[A-Z\d])/g, "$1$2 ").replace(/\s+/g, " ").trim();
  for (const [i, half] of s.split("||").entries()) for (const [j, x] of half.split(";").entries()) {
    if (i && j && x.trim()) sure = false; // two timetables in one text
    let part = "", before = null; const bits = x.trim().split(",");
    for (const [n, bit] of bits.entries()) {
      part += (part ? "," : "") + bit; const next = bits[n + 1]; if (next !== undefined && !(END.test(part) && (START.test(next) || part.endsWith("§")))) continue;
      if (!part.trim()) { part = ""; continue; }
      const r = one(part.trim(), before ? "," : i && !j ? "||" : ";", before, notes);
      if (!r || (!r.key && !r.times.length && !r.word && r.sep !== "||")) { sure = false; rules.push({ text: r ? r.note : part.replace(/§(\d+)§/g, (_, k) => notes[k]).trim() }); } else rules.push(before = r);
      part = "";
    }
  }
  return { rules, sure: sure && rules.length > 0 };
}
/** The rules, or null when a part of the text has no certain meaning. */
export function parse(text) { const { rules, sure } = read(text); return sure ? { rules } : null; }

const single = (x) => x.easter !== undefined || x.a === x.b;
/** How strongly a rule speaks about a day: undefined = not at all, 0 a weekday or a season, 1 public or school holidays, 2 that very date. */
function weight(r, t, school) {
  const md = t.m * 100 + t.d, hit = r.dates.filter((x) => (x.year === undefined || x.year === t.y) && (x.easter !== undefined ? x.easter === t.easter : x.a <= x.b ? md >= x.a && md <= x.b : md >= x.a || md <= x.b));
  if (r.dates.length && !hit.length) return undefined;
  const size = new Date(Date.UTC(t.y, t.m, 0)).getUTCDate(), isPart = (x) => (x.ph ? t.free : x.sh ? school : (x.from <= x.to ? t.day >= x.from && t.day <= x.to : t.day >= x.from || t.day <= x.to) && (!x.nth || x.nth.some(([a, b]) => (a < 0 ? -Math.ceil((size - t.d + 1) / 7) === a : Math.ceil(t.d / 7) >= a && Math.ceil(t.d / 7) <= b))));
  if (r.special.length && !r.special.some(isPart)) return undefined; const on = r.days.filter(isPart); if (r.days.length && !on.length) return undefined;
  return hit.some(single) || (hit.length && r.word === "off") ? 2 : r.special.length || on.some((x) => x.ph || x.sh) ? 1 : 0;
}
/** One date: o = surely open, u = cannot be told, both as [from, to] in minutes; w = the strongest rule that spoke. */
function onDay(rules, t, school) {
  let now = { o: [], u: [], w: -1 }; const same = (a, b) => JSON.stringify([a.o, a.u]) === JSON.stringify([b.o, b.u]), all = { o: [], u: [[0, DAY]] };
  for (const r of rules) {
    const w = weight(r, t, school); if (w === undefined) continue;
    const v = { o: [], u: [], w, key: r.key, always: r.times.some((x) => x.always), only: r.special.length > 0 || (r.days.length > 0 && r.days.every((x) => x.ph || x.sh)), off: r.word === "off" && !/until|\btot\b|jusqu/i.test(r.note) };
    if (!v.off) {
      const vague = r.word === "unknown" || (r.note && !PART.test(r.note) && !/^as written|^eerste zondag/i.test(r.note));
      if (!r.times.length) v.u = [[0, DAY, !!r.note]]; // true: a remark such as "by appointment", so the door does close
      for (const x of r.times) { // "17:00+" is open at 17:00 and has no known end: nothing is said until the next morning
        const a = t.sun[x.a] ?? x.a, b = x.b === undefined ? a + 1 : t.sun[x.b] ?? x.b; if (b <= a) continue; (vague ? v.u : v.o).push(vague ? [a, b, !!r.note] : [a, b]); if (x.plus) v.u.push([b, DAY + MORNING]);
      }
    }
    if (r.sep === "||") { now = { ...now, o: [...now.o, ...v.o], u: [...now.u, ...v.u] }; continue; }
    if (w < now.w) { if (!now.off && !now.only && !same(v, now)) now = { ...now, ...all }; continue; } // a general rule after a special one: closed stays closed, other differences stay open questions
    if (r.sep === "," && !v.off) { const cut = r.dates.length && v.o.some(([a, b]) => now.o.some(([c, d]) => a < d && c < b && (a !== c || b !== d))); now = cut ? { ...v, ...all } : { ...v, o: [...now.o, ...v.o], u: [...now.u, ...v.u] }; continue; }
    now = r.key && r.key === now.key && !same(v, now) ? { ...v, ...all } : v; // the same days twice, with other hours
  }
  return now;
}
const join = (list) => { const out = []; for (const x of [...list].sort((a, b) => a[0] - b[0])) { const l = out.at(-1); if (l && x[0] <= l[1]) l[1] = Math.max(l[1], x[1]); else out.push([...x]); } return out; };
function verdict(rules, now, school) {
  const open = [], maybe = []; let unsure = false; const doubt = [];
  for (let i = -1; i <= 7; i++) {
    const x = new Date(Date.UTC(now.y, now.m - 1, now.d + i)), t = { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate(), day: x.getUTCDay() };
    Object.assign(t, { free: holiday(t.y, t.m, t.d), easter: sinceEaster(t.y, t.m, t.d), sun: rules.some((r) => r.times.some((s) => typeof s.a === "string" || typeof s.b === "string")) ? sun(t.y, t.m, t.d) : {} });
    const day = onDay(rules, t, school), move = (l) => l.map(([a, b, note]) => [a + i * DAY, b + i * DAY, note]); open.push(...move(day.o)); maybe.push(...move(day.u));
    if (t.free && day.w < 1 && !day.always) { doubt.push(i); if (!i) unsure = true; }
  }
  const spans = join(open), vague = join(maybe), here = spans.find(([a, b]) => a <= now.min && now.min < b); if (!here && vague.some(([a, b]) => a <= now.min && now.min < b)) return null;
  const next = here ? here[1] : spans.find(([a]) => a > now.min)?.[0], dim = here ? maybe.some(([a, b, note]) => !note && a <= next && next < b) : vague.some(([a]) => a > now.min && a < next);
  const at = next === undefined || dim || next - now.min >= WEEK - DAY || (!here && next >= DAY && doubt.includes(Math.floor(next / DAY))) ? undefined : next;
  return { open: !!here, holiday: unsure, ...(at === undefined ? {} : { at: ((at % DAY) + DAY) % DAY, day: (now.day + Math.floor(at / DAY) + 7) % 7, later: at >= DAY && !(here && at < DAY + 720) }) };
}
/** { open, at: minutes of the day it changes, day: 0-6 of that change, later: on another day, holiday: hours may differ } or null when it cannot be told. */
export function state(text, now = brussels()) {
  const p = parse(text); if (!p) return null; const term = verdict(p.rules, now, false); if (!p.rules.some((r) => [...r.days, ...r.special].some((x) => x.sh))) return term;
  const free = verdict(p.rules, now, true); if (!term || !free || term.open !== free.open) return null; // nobody tells this page when school is out: only what holds either way
  return JSON.stringify(term) === JSON.stringify(free) ? term : { open: term.open, holiday: term.holiday || free.holiday };
}
export const time = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
export const dayName = (i, lang) => T[lang].d[i];

const ORDER = [1, 2, 3, 4, 5, 6, 0];
/** "ma-vr, zo, feestdagen" for the slots of a week: 0-6 from Monday, then whole words. */
function span(slots, t) {
  const nums = slots.filter((x) => typeof x === "number").sort((a, b) => a - b), out = []; if (nums.length === 7) out.push(t.every); else for (let i = 0; i < nums.length; ) { let j = i; while (nums[j + 1] === nums[j] + 1) j++; const n = (k) => t.d[ORDER[nums[k]]]; if (j - i > 1) out.push(`${n(i)}-${n(j)}`); else for (let k = i; k <= j; k++) out.push(n(k)); i = j + 1; }
  return [...out, ...slots.filter((x) => typeof x === "string")].join(", ");
}
function dateName(x, t) {
  const y = x.year ? ` ${x.year}` : "", [m1, d1, m2, d2] = [Math.floor(x.a / 100), x.a % 100, Math.floor(x.b / 100), x.b % 100]; if (x.easter !== undefined) return (t.easter[x.easter] || t.after(x.easter)) + y;
  const last = d2 === 31 || d2 === new Date(Date.UTC(2023, m2, 0)).getUTCDate() || (m2 === 2 && d2 === 29), name = (m) => t.m[m - 1], day = (d) => (t === T.fr && d === 1 ? "1er" : d);
  if (d1 === 1 && last) return (m1 === m2 ? name(m1) : `${name(m1)}-${name(m2)}`) + y; if (x.a === x.b) return `${day(d1)} ${name(m1)}${y}`;
  return (m1 === m2 ? `${day(d1)}-${d2} ${name(m1)}` : `${day(d1)} ${name(m1)} - ${d2} ${name(m2)}`) + y;
}
function noteText(n, lang) { const hit = NOTES.find(([re]) => re.test(n)); return hit ? hit[["nl", "en", "fr"].indexOf(lang) + 1] : n; }
/** Short lines for the ticket: equal days together, seasons and dates by name, no codes. */
const RAW = /\b(off|PH|SH|sunset|sunrise)\b|\[|\b(Mo|Tu|We|Th|Fr|Sa|Su|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/i;
export function readable(text, lang = "nl") {
  const t = T[lang]; if ((text || "").trim() === "24/7") return [t.always];
  const weeks = new Map(), closed = new Map(), tail = [], clock = (h) => (typeof h === "string" ? t[h] : h === DAY ? "24:00" : time(h));
  const words = (r) => { const n = noteText(r.note, lang), h = r.times.map((x) => (x.b === undefined ? t.from(clock(x.a)) : `${clock(x.a)}-${clock(x.b)}${x.plus ? t.later : ""}`)).join(", "), w = r.word === "off" ? t.off : h || (r.word === "unknown" ? (n ? "" : t.unknown) : r.word === "open" || !n ? t.open : ""); return w && n ? `${w} (${n})` : w || n; };
  const nthName = (x) => `${x.nth.map(([a, b]) => (a < 0 ? (a === -1 ? t.last : `${t.nth(-a)} ${t.last}`) : a === b ? t.nth(a) : `${t.nth(a)}-${t.nth(b)}`)).join(", ")} ${t.d[x.from]} ${t.ofMonth}`;
  for (const r of read(text).rules) {
    if (r.text !== undefined || (!r.key && !r.times.length && !r.word)) { const n = noteText(r.text ?? r.note, lang); if (RAW.test(n)) { tail.push({ nl: "met uitzonderingen", en: "with exceptions", fr: "avec exceptions" }[lang]); continue; } if (n) tail.push(r.sep === "||" ? t.or + n : n); continue; }
    const v = words(r), when = r.dates.map((x) => dateName(x, t)).join(", "), plain = r.special.length === 0;
    if (r.dates.length && !r.days.length) { closed.set(v, [...(closed.get(v) || []), ...r.dates]); continue; }
    const only = plain && r.days.length && r.days.every((x) => x.sh), name = [when, ...(only ? [t.sh] : r.special.map((x) => (x.ph ? t.ph : t.sh)))].filter(Boolean).join(", "); if (!weeks.has(name)) weeks.set(name, new Map()); const week = weeks.get(name);
    const slots = only ? [""] : !r.days.length ? [0, 1, 2, 3, 4, 5, 6] : r.days.flatMap((x) => { if (x.ph) return [t.ph]; if (x.sh) return [t.sh]; if (x.nth) return [nthName(x)]; const o = []; for (let i = x.from; ; i = (i + 1) % 7) { o.push(ORDER.indexOf(i)); if (i === x.to) return o; } });
    for (const s of slots) { const old = week.get(s), add = old && (r.sep !== ";" || old.key === r.key) && r.word !== "off"; week.set(s, { key: r.key, v: add ? [...new Set([...old.v.filter((x) => x !== t.off), v])] : [v] }); }
  }
  const lines = [], byWeek = new Map();
  for (const [name, week] of weeks) {
    const groups = new Map(), rank = (s) => (typeof s === "number" ? s : 9); for (const [s, { v }] of [...week].sort((a, b) => rank(a[0]) - rank(b[0]))) { const k = v.join(", "); groups.set(k, [...(groups.get(k) || []), s]); }
    const say = [...groups].map(([v, s]) => `${span(s.filter((x) => x !== ""), t)} ${v}`.trim()); if (!name) lines.push(...say); else { const k = say.join("; "); byWeek.set(k, [...(byWeek.get(k) || []), name]); }
  }
  const colon = lang === "fr" ? " : " : ": ", at = (x) => (x.easter === undefined ? Math.floor(x.a / 100) * 31 + (x.a % 100) : 132 + x.easter);
  for (const [v, names] of byWeek) lines.push(names.join(", ") + colon + v);
  for (const [v, list] of closed) { const l = list.every(single) ? [...list].sort((a, b) => (a.year || 0) - (b.year || 0) || at(a) - at(b)) : list; lines.push(`${[...new Set(l.map((x) => dateName(x, t)))].join(", ")} ${v}`); }
  return [...new Set([...lines, ...tail])];
}
