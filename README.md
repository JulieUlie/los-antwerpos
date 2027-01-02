# Los Antwerpos

**[losantwerpos.julietous.workers.dev](https://losantwerpos.julietous.workers.dev/)**

Nearly 20,000 real places in Antwerp, Mechelen, Brussels and Ghent, on a map that looks like an open-world game. Outside the cities the land pales in chunks: the rest of the world does not exist yet. Fan-made, not connected to any game studio.

- **Map:** more than 120 kinds of place in a legend of drawings that holds only what is in view, search, fast travel, a ticket for every place with "open now", shareable links, Dutch, English and French, light and dark.
- **Move:** scroll, drag, W A S D to walk, Q and E to turn 45 degrees.
- **Day and night:** when the sun sets over Belgium, it sets on the map, in light and in dark mode.
- **Streets:** cars by the live road sensors, cyclists and walkers by open hourly counts. The people are made up; each wears the colours of a country of origin, in the proportions of the official figures for that neighbourhood.
- **Public transport:** trams and buses ride their real way with their real number and arrive when they really do, early or late, from the live timetables that Transitous joins. Residents wait at the stop, get on, and get off further along as the same person. Taxis come to whoever waves.
- **Lives:** nobody appears or vanishes in sight. Everybody has errands, rests, and goes home to their own quarter.
- **Light on the server:** the list of places is a fixed file; the store is read only after a change. Live times are asked at most once a minute for all visitors together, and not at all after five minutes without a touch.
- **Neighbourhoods:** 202 official ones in Antwerp, Brussels and Ghent, each with its real border, and a floor of its own colour. Well-known quarters such as Chinatown have a stronger floor on top.
- **3D:** houses at their measured height, gold where there is a place (the higher the roof, the lighter the gold), with chimneys, solar panels and a ground floor close by. Every one of the 730-odd statues in and around Antwerp has a model of its own, built in the browser from a one-line recipe (`scripts/open-data/recepten.js`, `site/js/beelden.js`).
- **Fronts by building style:** eleven prints (row house, belle epoque, flats, offices, sheds...), from OpenStreetMap where the style is known, otherwise worked out from the neighbourhood and the size (`scripts/open-data/stijl.mjs`, `scripts/gevels/`).
- **Stations, zoos and quays:** thirteen station models on their real outline, ZOO Antwerp and Planckendael with their pens and animals, and the Scheldt quay with its pontoons (`scripts/models/`, `scripts/open-data/{zoo,kade}.mjs`).
- **Smooth:** the city loads behind the title screen, and a house is built once and stays while you zoom. `scripts/patch-map.mjs` patches the vendored MapLibre GL JS for that.
- **Your location:** asked once, used only after a yes, never sent anywhere. Without it you start at Koningin Astridplein.
- **Outlines:** yellow around Sjarel, white around what you picked.
- **Streets with paint:** zebra crossings, stop lines, lamps, benches, bins and bicycle racks where OpenStreetMap has them. Cars stop for whoever crosses. Market stalls are there only while the market is open. Sjarel the pigeon lands on the highest point of the building you pick.
- **Metro, tram and bus:** one button.
- **Fact check:** every Monday, 300 places (the oldest checks first) are compared with OpenStreetMap. The check only makes suggestions. A place that is not found is "not verified", never "closed".
- **Head admin:** `/admin/`, one password. Every change is a batch: previewed, applied as a whole or not at all, logged, and undoable. Import from CSV or GeoJSON.
- **EU and UK only:** the server refuses any other location.

## Run

`npm install`, copy `.dev.vars.example` to `.dev.vars`, then `npm run dev` (port 8152). Tests: `npm test`.
After raising a dependency: `npm run build`. After changing the title drawing: `node scripts/build-scene.mjs`.

## Credits

All sources and model makers: `/bronnen`. Places: OpenStreetMap, Overture Maps, Wikidata. Heights: Digitaal Vlaanderen, UrbIS, EUBUCCO. Timetables: [Transitous](https://transitous.org/sources/) (De Lijn, MIVB/STIB). Traffic: Vlaams Verkeerscentrum, Agentschap Wegen en Verkeer, Stad Gent. Statues and angel by Zsky (CC BY 3.0, recoloured), horse and sailing ship by Quaternius, fountain by Isa Lousberg (CC0), all via Poly Pizza.

Map data © OpenStreetMap contributors, tiles by OpenFreeMap with the OpenMapTiles schema, drawn with MapLibre GL JS. Best-known places: Wikidata (CC0). Country outlines: Natural Earth. Fonts: Bowlby One, Barlow. The title screen, the icons and the pigeon are drawn for this site.

## Licence

The code is under the MIT licence (`LICENSE`). Data, models and fonts from others keep their own terms, see Credits and `/bronnen`.
