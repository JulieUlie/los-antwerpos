// Turns the raw list export (data/export.txt, private) into src/seed.json: cleaned names, duplicates merged, EU + UK only.
import fs from "node:fs";
import { cleanPlace, isSamePlace } from "../src/rules.js";
const MAP = { Shop: "shop", "Clothing Shops": "clothing", Parking: "parking", Electronics: "electronics", "Train Station": "train", Lunch: "lunch", Monuments: "monument", Musea: "museum", Parks: "park", Nightshop: "nightshop", Pharmacies: "pharmacy", Restaurant: "restaurant", Kruidvat: "kruidvat", "Movie Theaters": "cinema", Bakeries: "bakery", Supermarkets: "supermarket", Cemetery: "cemetery", "Coffee shops": "coffeeshop", "Hardware store": "hardware", "Nerd shops": "nerd", "Sport areas": "sport", Diamonds: "diamond", Bars: "bar", Thrifting: "thrift", Clubbing: "club", Designers: "designer", "Fast food / Frituur": "fastfood", "Coffee store": "coffeestore", ATM: "atm", "Police Department": "police", "Concert Hall": "concert", Fort: "fort", Pool: "pool", Zoo: "zoo", Restrooms: "restroom", Market: "market", Airport: "airport", Bookstore: "bookstore", Mall: "mall", Kebab: "kebab", Hospitals: "hospital", Hotel: "hotel", Fishing: "fishing", Library: "library" };
const tidy = (s) => s.replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\u{1F3FB}-\u{1F3FF}\uFE0F\u200D]/gu, "").replace(/\((TONY)\)/, "").replace(/\s{3}/g, " | ").replace(/\s+/g, " ").trim();
let cat, read = 0, merged = 0; const out = [], skipped = [];
for (const line of fs.readFileSync("data/export.txt", "utf8").split("\n")) {
  if (line.startsWith("@@") || !line) continue;
  if (line.startsWith("#")) { cat = MAP[line.slice(1)]; if (!cat) throw new Error("No category for " + line); continue; }
  read++;
  const [name, lat, lng] = line.split("|");
  const { value, errors } = cleanPlace({ name: tidy(name), cats: [cat], lat: +lat, lng: +lng }, { create: true });
  if (errors.length) { skipped.push(`${name}: ${errors}`); continue; }
  const same = out.find((p) => isSamePlace(p, value));
  if (same) { merged++; if (!same.cats.includes(cat)) same.cats.push(cat); } else out.push(value);
}
fs.writeFileSync("src/seed.json", "[\n" + out.map((p) => JSON.stringify(p)).join(",\n") + "\n]\n");
console.log({ read, places: out.length, merged, skipped });
