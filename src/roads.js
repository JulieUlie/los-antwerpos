import { SENSORS } from "./sensors.js";
const WANTED = new Set(SENSORS);
/** Vehicles per lane per minute; twenty is a full lane at rush hour. Null when too few sensors answer. */
export function busyRoads(xml) {
  let n = 0, sum = 0; for (let i = xml.indexOf("<meetpunt "); i >= 0; i = xml.indexOf("<meetpunt ", i + 10)) {
    const at = xml.indexOf('unieke_id="', i) + 11; if (!WANTED.has(parseInt(xml.slice(at, at + 8), 10))) continue;
    const b = xml.slice(i, xml.indexOf("</meetpunt>", i)); if (!b.includes("<defect>0<")) continue; n++; for (const m of b.matchAll(/klasse_id="[2-5]">\s*<verkeersintensiteit>(\d+)</g)) sum += +m[1];
  }
  return n < 20 ? null : Math.min(1, +(sum / n / 20).toFixed(2));
}
