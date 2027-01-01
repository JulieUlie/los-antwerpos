// The wordmark, drawn letter by letter for this site (no font). Plain, even letters that read at once (Julie, 1 Jan 2027:
// the version with a building in every letter was too hard to read). Two things are left of Antwerp: the diamond in the O and
// the hand that Brabo threw. Written into site/index.html between the logo marks.
import fs from "node:fs";
const INK = "#14243b", PAPER = "#f6ead2", RED = "#d9482b", DARK = "#a63a2c", MUST = "#f2b134";
const S = "M61 25L42 33C38 19 23 20 23 29C23 41 63 36 63 70C63 107 8 109 -1 79L19 69C24 84 41 84 41 73C41 59 2 65 2 31C2-9 51-11 61 25z";
// [path, width, turn, drop, colour, details]
const cut = (d, w = 2.6) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round"/>`;
const WORD = [
  ["M-3 101L18 0H44L65 100L42 101L39 84H23L20 100zM27 63H35L31 36z", 62, 0, 0, PAPER, cut("M8 91H13")],
  ["M0 101V2L21-1L43 49V2L65 0V101H45L22 52V100z", 65, 0, 0, PAPER, cut("M7 91H14")],
  ["M-2 1L66-1V24H44V101H20V25H-2z", 64, 0, 0, PAPER, cut("M6 9H18")],
  ["M0 2L23 0L32 57L42 20H55L65 57L74 0L97 2L79 101H57L48 62L39 101H18z", 97, 0, 0, PAPER, cut("M10 10L12 24")],
  ["M0 0H58V23H24V38H51V61H24V77H60V101H0z", 59, 0, 0, PAPER, cut("M7 9H20M7 91H13")],
  ["M0 0H37C67 0 67 46 45 54L67 100L42 101L24 63V101H0zM23 21V41H34C43 40 43 22 34 21z", 65, 0, 0, PAPER, cut("M7 91H14")],
  ["M0 0H37C68 1 68 63 37 64H23V101H0zM23 21V44H34C43 43 43 22 34 21z", 62, 0, 0, PAPER, cut("M7 91H14")],
  // the one letter that still tells something: the hole in the O is a cut diamond
  ["M25-1H47L72 25V75L47 101H25L0 75V25zM29 24L20 39L36 78L52 39L43 24z", 72, 0, 0, PAPER, cut("M9 33V44")],
  [S, 62, 0, 1, PAPER, cut("M10 24C11 17 15 13 21 11")],
];
const SMALL = [
  ["M0 0H24V76H60V100H0z", 60, 0, 0, MUST, ""],
  ["M36-2A52 52 0 1 0 36.100-2zM36 22A28 28 0 1 1 35.900 22z", 76, 0, 0, MUST, ""],
  [S, 62, 0, 1, MUST, ""],
];
const HAND = "M-15 24C-20 12-27 6-33 2C-36-4-28-8-23-4L-15 3L-19-24C-19-31-10-31-9-25L-6-8L-6-31C-5-38 4-38 4-31L5-8L10-27C12-33 20-31 19-24L15-3L22-13C26-18 32-13 29-8L19 16L15 27z";
function row(list, gap) {
  let x = 0; const at = list.map((l) => { const t = `translate(${x.toFixed(1)} ${l[3]}) rotate(${l[2]} ${l[1] / 2} 50)`; x += l[1] + gap; return t; });
  const all = (f) => list.map((l, i) => `<g transform="${at[i]}">${f(l)}</g>`).join("");
  const side = (dx, dy, c, w) => `<g transform="translate(${dx} ${dy})">${all((l) => `<path d="${l[0]}" fill="${c}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" fill-rule="evenodd"/>`)}</g>`;
  // a thick block behind the word, then the colour a touch off its ink line, like the rest of the drawing
  return side(9, 11, INK, 13) + side(0, 0, INK, 13) + side(7, 8, RED, 4) + side(4.5, 5, RED, 4) + side(2, 2.5, RED, 4)
    + all((l) => `<path d="${l[0]}" fill="${l[4]}" fill-rule="evenodd"/><path d="${l[0]}" fill="none" stroke="${INK}" stroke-width="4.500" stroke-linejoin="round" transform="translate(1.200 1)"/>${l[5]}`);
}
const svg = `<svg class="wordmark" viewBox="-14 -96 690 218" aria-hidden="true" focusable="false"><g transform="translate(66 -88) scale(.72)">${row(SMALL, 7)}</g>${row(WORD, 8)}<g class="logo-hand" transform="translate(612 -44) rotate(24)"><path d="${HAND}" fill="${INK}" stroke="${INK}" stroke-width="12" stroke-linejoin="round"/><path d="${HAND}" fill="${RED}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M-14 23L15 26" stroke="${PAPER}" stroke-width="6"/></g><path d="M470-22q40-38 94-36M500-10q26-22 56-26" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M470-22q40-38 94-36M500-10q26-22 56-26" fill="none" stroke="${PAPER}" stroke-width="5" stroke-linecap="round" stroke-dasharray="30 12 60 9"/></svg>`.replace(/(\.\d*?[1-9])0+(?=\D)/g, "$1");
const f = "site/index.html"; let html = fs.readFileSync(f, "utf8"), n = 0;
html = html.replace(/<!--logo-->[\s\S]*?<!--\/logo-->/g, () => { n++; return `<!--logo-->${svg}<!--/logo-->`; });
if (n !== 2) throw new Error(`Expected 2 logo marks, found ${n}`); fs.writeFileSync(f, html); console.log("logo", svg.length);
