# Los Antwerpos

**[los-antwerpos.julietous.workers.dev](https://los-antwerpos.julietous.workers.dev/)**

Thousands of real places in Antwerp, Mechelen, Brussels and Ghent, on a map that looks like an open-world game. Outside the cities the land falls apart in chunks: the rest of the world does not exist yet. Fan-made, not connected to any game studio.

- **Map:** a legend with about 70 categories (14 kinds of kitchen), search, fast travel, a ticket for every place with "open now", shareable links, Dutch, English and French, light and dark.
- **3D:** houses at their measured height, gold where there is a place, and small models: statues, trees, boats, skate ramps, signs on big buildings. Sjarel the pigeon lands on the highest point of the building you pick.
- **Metro, tram and bus:** one button.
- **Fact check:** every Monday, 300 places (the oldest checks first) are compared with OpenStreetMap. The check only makes suggestions. A place that is not found is "not verified", never "closed".
- **Head admin:** `/admin/`, one password. Every change is a batch: previewed, applied as a whole or not at all, logged, and undoable. Import from CSV or GeoJSON.
- **EU and UK only:** the server refuses any other location.

## Run

`npm install`, copy `.dev.vars.example` to `.dev.vars`, then `npm run dev` (port 8152). Tests: `npm test`.
After raising a dependency: `npm run build`. After changing the title drawing: `node scripts/build-scene.mjs`.

## Credits

All sources and model makers: `/bronnen`. Places: OpenStreetMap, Overture Maps, Wikidata. Heights: Digitaal Vlaanderen, UrbIS, EUBUCCO. Statues and angel by Zsky (CC BY 3.0, recoloured), horse and sailing ship by Quaternius, fountain by Isa Lousberg (CC0), all via Poly Pizza.

Map data © OpenStreetMap contributors, tiles by OpenFreeMap with the OpenMapTiles schema, drawn with MapLibre GL JS. Best-known places: Wikidata (CC0). Country outlines: Natural Earth. Fonts: Bowlby One, Barlow. The title screen, the icons and the pigeon are drawn for this site.
