# Los Antwerpos

**[los-antwerpos.julietous.workers.dev](https://los-antwerpos.julietous.workers.dev/)**

Nearly 20,000 real places in Antwerp, Mechelen, Brussels and Ghent, on a map that looks like an open-world game. Outside the cities the land pales in chunks: the rest of the world does not exist yet. Fan-made, not connected to any game studio.

- **Map:** more than 120 kinds of place in a legend of drawings that holds only what is in view, search, fast travel, a ticket for every place with "open now", shareable links, Dutch, English and French, light and dark.
- **Move:** scroll, drag, W A S D to walk, Q and E to turn 45 degrees.
- **Day and night:** when the sun sets over Belgium, it sets on the map, in light and in dark mode.
- **Streets:** cars by the live road sensors, cyclists and walkers by open hourly counts. The people are made up and differ per neighbourhood. Well-known quarters have a floor of their own colour.
- **3D:** houses at their measured height, gold where there is a place, and small models: statues, trees, boats, skate ramps, signs on big buildings. Sjarel the pigeon lands on the highest point of the building you pick.
- **Metro, tram and bus:** one button.
- **Fact check:** every Monday, 300 places (the oldest checks first) are compared with OpenStreetMap. The check only makes suggestions. A place that is not found is "not verified", never "closed".
- **Head admin:** `/admin/`, one password. Every change is a batch: previewed, applied as a whole or not at all, logged, and undoable. Import from CSV or GeoJSON.
- **EU and UK only:** the server refuses any other location.

## Run

`npm install`, copy `.dev.vars.example` to `.dev.vars`, then `npm run dev` (port 8152). Tests: `npm test`.
After raising a dependency: `npm run build`. After changing the title drawing: `node scripts/build-scene.mjs`.

## Credits

All sources and model makers: `/bronnen`. Places: OpenStreetMap, Overture Maps, Wikidata. Heights: Digitaal Vlaanderen, UrbIS, EUBUCCO. Traffic: Vlaams Verkeerscentrum, Agentschap Wegen en Verkeer, Stad Gent. Statues and angel by Zsky (CC BY 3.0, recoloured), horse and sailing ship by Quaternius, fountain by Isa Lousberg (CC0), all via Poly Pizza.

Map data © OpenStreetMap contributors, tiles by OpenFreeMap with the OpenMapTiles schema, drawn with MapLibre GL JS. Best-known places: Wikidata (CC0). Country outlines: Natural Earth. Fonts: Bowlby One, Barlow. The title screen, the icons and the pigeon are drawn for this site.
