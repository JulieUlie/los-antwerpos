// Opening hours as OpenStreetMap writes them ("Mo-Fr 09:00-18:00; Sa 10:00-17:00; PH off"): open now, until when, and a readable list.
// Anything this does not fully understand gives null: then the ticket shows the hours and no verdict.
const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"], WEEK = 7 * 1440;
const T = { nl: { d: ["zo", "ma", "di", "wo", "do", "vr", "za"], ph: "feestdagen", sh: "schoolvakantie", off: "gesloten", always: "dag en nacht open" }, en: { d: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], ph: "holidays", sh: "school holidays", off: "closed", always: "open day and night" }, fr: { d: ["dim", "lun", "mar", "mer", "jeu", "ven", "sam"], ph: "jours fériés", sh: "vacances scolaires", off: "fermé", always: "ouvert jour et nuit" } };
/** Belgian clock, wherever the visitor is. */
export function brussels(at = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Brussels", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(at).map((x) => [x.type, +x.value]));
  return { y: p.year, m: p.month, d: p.day, day: new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay(), min: p.hour * 60 + p.minute };
}
export function holiday(y, m, d) {
  if (["1-1", "5-1", "7-21", "8-15", "11-1", "11-11", "12-25"].includes(`${m}-${d}`)) return true;
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, e = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, f = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - e - (c % 4)) % 7, g = Math.floor((a + 11 * e + 22 * f) / 451), n = e + f - 7 * g + 114, easter = Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1);
  return [1, 39, 50].includes(Math.round((Date.UTC(y, m - 1, d) - easter) / 864e5));
}
const clock = (s) => { const [h, m] = s.split(":"); return +h * 60 + +m; };
/** { week: seven lists of [from, to] in minutes, ph: a list or undefined } or null. */
export function parse(text) {
  const s = (text || "").trim(); if (!s) return null; if (s === "24/7") return { week: DAYS.map(() => [[0, 1440]]), ph: [[0, 1440]] };
  const week = DAYS.map(() => []); let ph, some = false;
  // "Mo-Fr 9-18, Sa 10-17": a comma before a day adds a rule, a semicolon replaces
  const rules = s.split(";").flatMap((x) => x.split(/(?<=\d{2}\+?|off|closed)\s*,\s*(?=(?:Mo|Tu|We|Th|Fr|Sa|Su|PH|SH)\b)/).map((r, i) => [r, i > 0]));
  for (const [raw, more] of rules) {
    const r = raw.trim().replace(/\s*-\s*/g, "-").replace(/\s*,\s*/g, ","); if (!r) continue;
    const m = r.match(/^((?:(?:Mo|Tu|We|Th|Fr|Sa|Su|PH|SH)(?:-(?:Mo|Tu|We|Th|Fr|Sa|Su))?,?)+)?:?\s*(off|closed|(?:\d{1,2}:\d{2}-\d{1,2}:\d{2}\+?,?)+)$/); if (!m) return null;
    const times = /off|closed/.test(m[2]) ? [] : m[2].split(",").filter(Boolean).map((t) => { let [a, b] = t.replace("+", "").split("-").map(clock); if (b <= a) b += 1440; return [a, b]; });
    if (times.some(([a, b]) => a > 1440 || b > 2880 || !(b > a))) return null;
    const on = new Set(); let onlyOther = false;
    if (!m[1]) DAYS.forEach((_, i) => on.add(i)); else for (const k of m[1].split(",").filter(Boolean)) { if (k === "PH") { ph = times; onlyOther = true; continue; } if (k === "SH") { onlyOther = true; continue; } const [a, b] = k.split("-").map((x) => DAYS.indexOf(x)); if (a < 0) return null; for (let i = a; ; i = (i + 1) % 7) { on.add(i); if (b === undefined || i === b) break; } }
    if (!on.size && !onlyOther) return null; for (const d of on) week[d] = more && times.length ? [...week[d], ...times] : times; some = true;
  }
  return some ? { week, ph } : null;
}
/** { open, at: minutes of the day it changes, day: 0-6 of that change, holiday: hours may differ } or null when it cannot be told. */
export function state(text, now = brussels()) {
  const p = parse(text); if (!p) return null;
  const free = holiday(now.y, now.m, now.d), today = free && p.ph ? p.ph : p.week[now.day], yesterday = p.week[(now.day + 6) % 7];
  const spans = [...yesterday.map(([a, b]) => [a - 1440, b - 1440]), ...today];
  for (let i = 1; i <= 7; i++) spans.push(...p.week[(now.day + i) % 7].map(([a, b]) => [a + i * 1440, b + i * 1440]));
  spans.sort((a, b) => a[0] - b[0]); const join = []; for (const x of spans) { const l = join.at(-1); if (l && x[0] <= l[1]) l[1] = Math.max(l[1], x[1]); else join.push([...x]); }
  const here = join.find(([a, b]) => a <= now.min && now.min < b), next = here ? here[1] : join.find(([a]) => a > now.min)?.[0], unsure = free && !p.ph;
  const at = next === undefined || next - now.min >= WEEK - 1440 ? undefined : next;
  return { open: !!here, holiday: unsure, ...(at === undefined ? {} : { at: ((at % 1440) + 1440) % 1440, day: (now.day + Math.floor(at / 1440) + 7) % 7, later: at >= 1440 && !(here && at < 1440 + 720) }) };
}
export const time = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
export const dayName = (i, lang) => T[lang].d[i];
export function readable(text, lang) {
  const t = T[lang]; if (text.trim() === "24/7") return [t.always];
  return text.split(/\s*;\s*/).filter(Boolean).slice(0, 8).map((l) => l.replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su)\b/g, (d) => t.d[DAYS.indexOf(d)]).replace(/\bPH\b/g, t.ph).replace(/\bSH\b/g, t.sh).replace(/\b(off|closed)\b/g, t.off).replace(/,(?=\S)/g, ", "));
}
