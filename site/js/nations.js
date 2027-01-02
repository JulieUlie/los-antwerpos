// Countries of origin in the official figures per neighbourhood (site/wijken.json): name, flag, and what the figures on the map wear.
// Who wears which colours says where somebody's roots are, nothing else: same bodies, same pace, mixed faces and hair. No belief, no jobs, no types.
// flag: h or v = stripes across or upright, then a sign: [what, colour, size]. skin: from and to on the scale in people.js, always a wide piece of it.
const n = (nl, en, fr, flag, colours, sign, skin = [0, 3]) => ({ nl, en, fr, flag, colours, sign, skin });
export const NATIONS = {
  BE: n("België", "Belgium", "Belgique", "v", ["#1f1f24", "#f5c63a", "#d8333a"], null, [0, 5]),
  MA: n("Marokko", "Morocco", "Maroc", "h", ["#c1272d"], ["star", "#1f7a4d", 7], [1, 4]),
  NL: n("Nederland", "Netherlands", "Pays-Bas", "h", ["#b8313c", "#fffaf0", "#2d5195"], null, [0, 4]),
  TR: n("Turkije", "Turkey", "Turquie", "h", ["#e0303a"], ["moon", "#fffaf0", 6], [0, 3]),
  AF: n("Afghanistan", "Afghanistan", "Afghanistan", "v", ["#1f1f24", "#c9302c", "#2f7d4a"], null, [1, 3]),
  UA: n("Oekraïne", "Ukraine", "Ukraine", "h", ["#3b78c4", "#f5cf3a"], null, [0, 2]),
  PL: n("Polen", "Poland", "Pologne", "h", ["#fffaf0", "#d5354f"], null, [0, 2]),
  ES: n("Spanje", "Spain", "Espagne", "h", ["#c62f35", "#f4c43a", "#f4c43a", "#c62f35"], null, [0, 4]),
  BG: n("Bulgarije", "Bulgaria", "Bulgarie", "h", ["#fffaf0", "#2f8f6b", "#cf3b33"], null, [0, 3]),
  SY: n("Syrië", "Syria", "Syrie", "h", ["#2f7d4a", "#fffaf0", "#1f1f24"], ["dot", "#cf3b33", 3], [1, 3]),
  RO: n("Roemenië", "Romania", "Roumanie", "v", ["#2b4f9e", "#f4cf3a", "#cb3040"], null, [0, 3]),
  GB: n("Verenigd Koninkrijk", "United Kingdom", "Royaume-Uni", "h", ["#2a3f7a"], ["cross", "#cf3040", 4], [0, 5]),
  IQ: n("Irak", "Iraq", "Irak", "h", ["#cb3040", "#fffaf0", "#1f1f24"], ["dot", "#2f7d4a", 3], [1, 3]),
  PT: n("Portugal", "Portugal", "Portugal", "v", ["#2f7d4a", "#d8333a", "#d8333a"], ["dot", "#f4cf3a", 4], [0, 4]),
  IN: n("India", "India", "Inde", "h", ["#f0964a", "#fffaf0", "#2f8a4f"], ["ring", "#2d4a95", 3], [2, 5]),
  IT: n("Italië", "Italy", "Italie", "v", ["#2f8f56", "#fffaf0", "#cf3b40"], null, [0, 3]),
  GH: n("Ghana", "Ghana", "Ghana", "h", ["#cb3040", "#f4cf3a", "#2f7d4a"], ["star", "#1f1f24", 4], [3, 5]),
  IL: n("Israël", "Israel", "Israël", "h", ["#fffaf0"], ["hex", "#3566b0", 4], [0, 4]),
  CN: n("China", "China", "Chine", "h", ["#d8303a"], ["star", "#f7d33c", 6], [0, 2]),
  PS: n("Palestina", "Palestine", "Palestine", "h", ["#1f1f24", "#fffaf0", "#2f7d4a"], ["wedge", "#cf3040", 7], [1, 3]),
  SO: n("Somalië", "Somalia", "Somalie", "h", ["#5aa0d8"], ["star", "#fffaf0", 7], [3, 5]),
  PK: n("Pakistan", "Pakistan", "Pakistan", "h", ["#1f6a45"], ["moon", "#fffaf0", 6], [1, 4]),
  FR: n("Frankrijk", "France", "France", "v", ["#2b4b9b", "#fffaf0", "#d8333f"], null, [0, 5]),
  CD: n("Congo", "Congo", "Congo", "h", ["#3f94d8", "#f4d03a", "#cf3040", "#f4d03a", "#3f94d8"], null, [3, 5]),
  NG: n("Nigeria", "Nigeria", "Nigéria", "v", ["#2b8a52", "#fffaf0", "#2b8a52"], null, [3, 5]),
  US: n("Verenigde Staten", "United States", "États-Unis", "h", ["#c43a45", "#fffaf0", "#c43a45", "#fffaf0", "#c43a45"], ["corner", "#2f437d", 8], [0, 5]),
  DE: n("Duitsland", "Germany", "Allemagne", "h", ["#1f1f24", "#d0302f", "#f4c83a"], null, [0, 4]),
  IR: n("Iran", "Iran", "Iran", "h", ["#2f8f56", "#fffaf0", "#cf3b40"], ["dot", "#cf3b40", 2], [0, 3]),
  DZ: n("Algerije", "Algeria", "Algérie", "v", ["#1f7a4d", "#fffaf0"], ["moon", "#cf3040", 6], [1, 4]),
  TN: n("Tunesië", "Tunisia", "Tunisie", "h", ["#dd3038"], ["dot", "#fffaf0", 6], [1, 4]),
  RU: n("Rusland", "Russia", "Russie", "h", ["#fffaf0", "#3a5ba5", "#cf3b40"], null, [0, 2]),
  AL: n("Albanië", "Albania", "Albanie", "h", ["#d0303a"], ["dot", "#1f1f24", 6], [0, 2]),
  ER: n("Eritrea", "Eritrea", "Érythrée", "h", ["#2f8f56", "#4f8fd0"], ["wedge", "#d8333f", 12], [3, 5]),
  ET: n("Ethiopië", "Ethiopia", "Éthiopie", "h", ["#2f8f56", "#f4d03a", "#cf3b40"], ["dot", "#3566b0", 5], [3, 5]),
  PH: n("Filipijnen", "Philippines", "Philippines", "h", ["#2d4fa0", "#cb3040"], ["wedge", "#fffaf0", 8], [1, 4]),
  CH: n("Zwitserland", "Switzerland", "Suisse", "h", ["#d8303a"], ["cross", "#fffaf0", 4], [0, 4]),
  BR: n("Brazilië", "Brazil", "Brésil", "h", ["#2f9a56"], ["dot", "#f4d03a", 8], [0, 5]),
  // states that no longer exist, as the registers still name them; no flag, just the name
  YU: n("voormalig Joegoslavië", "former Yugoslavia", "ex-Yougoslavie", "", ["#3a5ba5", "#fffaf0", "#cf3b40"], null, [0, 2]),
  SU: n("voormalige Sovjet-Unie", "former Soviet Union", "ex-Union soviétique", "", ["#a8433a", "#f2b134", "#3b5f8f"], null, [0, 3]),
  CS: n("voormalig Tsjecho-Slowakije", "former Czechoslovakia", "ex-Tchécoslovaquie", "", ["#fffaf0", "#cf3b40", "#3a5ba5"], null, [0, 2]),
};
/** Brussels publishes groups of countries: a name for each, and how its figures are spread (roughly as in the whole region). */
export const GROUPS = {
  EU14: { nl: "rest van West-Europa", en: "rest of Western Europe", fr: "reste de l'Europe de l'Ouest", of: { IT: 4, ES: 3, PT: 2, DE: 1.5, NL: 1 } },
  EU13: { nl: "Midden- en Oost-Europa", en: "Central and Eastern Europe", fr: "Europe centrale et orientale", of: { RO: 5, PL: 3, BG: 2 } },
  NAF: { nl: "Noord-Afrika", en: "North Africa", fr: "Afrique du Nord", of: { MA: 9, DZ: 1, TN: 1 } },
  SSA: { nl: "Afrika bezuiden de Sahara", en: "Sub-Saharan Africa", fr: "Afrique subsaharienne", of: { CD: 5, GH: 1, NG: 1, SO: 1 } },
  LAT: { nl: "Latijns-Amerika", en: "Latin America", fr: "Amérique latine", of: { BR: 1 } },
};
const SIGN = {
  hex: (c, s) => `<path fill="${c}" d="M0 2.5H30V5H0ZM0 15H30V17.5H0Z"/><path fill="none" stroke="${c}" d="M15 ${10 - s}L${15 + s * 0.87} ${10 + s / 2}H${15 - s * 0.87}ZM15 ${10 + s}L${15 + s * 0.87} ${10 - s / 2}H${15 - s * 0.87}Z"/>`,
  star: (c, s) => `<path fill="${c}" d="M${Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? s * 0.4 : s, a = (i * Math.PI) / 5; return `${(15 + Math.sin(a) * r).toFixed(1)} ${(10 - Math.cos(a) * r).toFixed(1)}`; }).join("L")}Z"/>`,
  moon: (c, s) => `<path fill="${c}" d="M${14 + s * 0.5} ${10 - s * 0.85}A${s} ${s} 0 1 0 ${14 + s * 0.5} ${10 + s * 0.85}A${s * 0.95} ${s * 0.95} 0 0 1 ${14 + s * 0.5} ${10 - s * 0.85}Z"/><circle cx="20" cy="10" r="1.9" fill="${c}"/>`,
  dot: (c, s) => `<circle cx="15" cy="10" r="${s}" fill="${c}"/>`, ring: (c, s) => `<circle cx="15" cy="10" r="${s}" fill="none" stroke="${c}" stroke-width="1.2"/>`,
  wedge: (c, s) => `<path fill="${c}" d="M0 0L${s * 1.7} 10L0 20Z"/>`, corner: (c, s) => `<path fill="${c}" d="M0 0H${s * 1.7}V11H0Z"/>`,
  cross: (c, s) => `<path fill="#fffaf0" d="M${14 - s / 2} 0h${s + 2}v${9 - s / 2}H30v${s + 2}H${16 + s / 2}V20h-${s + 2}v-${9 - s / 2}H0v-${s + 2}h${14 - s / 2}Z"/><path fill="${c}" d="M${15 - s / 2} 0h${s}v${10 - s / 2}H30v${s}H${15 + s / 2}V20h-${s}v-${10 - s / 2}H0v-${s}h${15 - s / 2}Z"/>`,
};
/** A small drawn flag, because Windows has no flags in its letters. */
export function flag(code) {
  const f = NATIONS[code]; if (!f?.flag) return ""; const l = f.colours.length;
  return `<svg viewBox="0 0 30 20" aria-hidden="true">${f.colours.map((c, i) => (f.flag === "h" ? `<path fill="${c}" d="M0 ${((i * 20) / l).toFixed(2)}H30V20H0Z"/>` : `<path fill="${c}" d="M${((i * 30) / l).toFixed(2)} 0H30V20H${((i * 30) / l).toFixed(2)}Z"/>`)).join("")}${f.sign ? SIGN[f.sign[0]](f.sign[1], f.sign[2]) : ""}</svg>`;
}
