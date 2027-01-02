// What a place offers, with a small drawing for each. Drawn for this site on a 32 x 32 grid.
// An icon is a list of [ink, shape]; "-" is an ink line without a fill.
const INKS = { p: "#f6ead2", w: "#fffaf0", m: "#f2b134", b: "#d9482b", r: "#a63a2c", t: "#3b8fa0", g: "#5f9e62", d: "#2f6a55", k: "#f0a08f", v: "#9a7bc0", n: "#9c6238", s: "#9fb0c6", i: "#14243b" };
const o = (x, y, r, q = r) => `M${x - r} ${y}a${r} ${q} 0 1 0 ${2 * r} 0a${r} ${q} 0 1 0 ${-2 * r} 0z`;
const b = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`;
const bowl = (c) => [[c, "M3 16h26c0 7-5 12-10 12h-6C8 28 3 23 3 16z"]];
const steam = ["-", "M11 11c-2-3 2-4 0-7M17 11c-2-3 2-4 0-7"];
const A = {
  ramen: [["m", "M5 16c0-4 4-5 7-3 2-3 7-3 9 0 3-1 6 0 6 3z"], ["w", o(20, 13, 3.4, 3)], ["m", o(20, 13, 1.3)], ...bowl("b"), ["-", "M5 20c4 2 18 2 22 0M8 15L25 2M12 14L29 5"]],
  rice: [["w", "M5 16c0-7 22-7 22 0z"], ["g", "M12 11l3-3 2 4z"], ["k", "M18 10l5 1-3 3z"], ...bowl("t"), ["-", "M9 21h3M15 23h3M21 21h3"]],
  poke: [["w", "M4 16c1-3 23-3 24 0z"], ["k", o(10, 12, 4)], ["g", o(17, 10, 4)], ["m", o(23, 13, 3.6)], ...bowl("p"), ["-", "M8 11l3 2M16 8v4"]],
  sushi: [["w", "M4 15h24v8c0 3-24 3-24 0z"], ["k", "M2 14c3-8 24-9 28 0-5 4-24 4-28 0z"], ["-", "M9 9l3 7M15 8l3 8M21 9l3 6"], ["d", b(13, 15, 6, 10)]],
  curry: [["m", "M5 15c3-5 19-5 22 0z"], ["b", o(12, 13, 2)], ["g", o(19, 12, 2)], ["n", "M3 15h26c-1 8-6 12-13 12S4 23 3 15zM1 14h4v4H1zM27 14h4v4h-4z"], steam],
  pasta: [["p", o(16, 19, 13, 9)], ["m", "M7 17c2-7 16-8 18 0 1 6-18 6-18 0z"], ["b", "M12 13c1-4 8-4 9 0 0 3-9 3-9 0z"], ["-", "M9 19c5 2 9 2 14 0M25 2v9M22 2v5c0 3 6 3 6 0V2"]],
  pizza: [["n", "M3 8C10 2 22 2 29 8l-2 4H5z"], ["m", "M5 11c7-4 15-4 22 0L16 30z"], ["b", o(13, 14, 2.6)], ["b", o(19, 18, 2.4)], ["g", "M18 11l4 1-3 2z"]],
  burger: [["n", "M4 13C4 2 28 2 28 13z"], ["g", "M3 15l4-2 4 3 5-3 5 3 4-3 4 2-2 4H5z"], ["r", b(4, 18, 24, 5)], ["n", "M4 23h24c0 6-4 6-6 6H10c-2 0-6 0-6-6z"], ["-", "M11 7l1 1M17 6l1 1M22 9l1 1"]],
  chicken: [["n", "M5 15C3 6 13 2 20 6c8 5 7 16-1 17-4 1-6 0-8 2l-2-2c1-2-3-4-4-8z"], ["p", "M9 21l3 3-4 4c1 3-3 4-4 1-3-1-2-5 1-4z"], ["-", "M12 10c2-2 5-2 7 0"]],
  fries: [["m", "M7 15L5 4h4l1 11zM12 15V2h4v13zM17 15l1-12h4l-1 12zM22 15l3-10 4 1-4 10z"], ["b", "M4 13c6 4 18 4 24 0l-4 17H8z"], ["p", o(16, 23, 3)]],
  kebab: [["s", b(15, 1, 2, 30)], ["n", "M7 5h18l-2 5 1 4-3 5 1 4-4 4h-4l-4-4 1-4-3-5 1-4z"], ["-", "M9 10h14M9 15h13M11 20h10"], ["g", "M5 28h22l-3 3H8z"]],
  taco: [["g", "M4 20L7 9l4 2 3-4 4 3 4-3 2 5 4 1v8z"], ["b", o(13, 11, 2.4)], ["m", "M2 24C3 9 29 9 30 24c0 3-28 3-28 0z"], ["-", "M9 19v2M15 17v2M21 20v2"]],
  falafel: [["p", "M3 14c6 5 20 5 26 0 0 9-6 15-13 15S3 23 3 14z"], ["n", o(9, 12, 4.5)], ["n", o(18, 9, 5)], ["n", o(24, 14, 3.6)], ["g", "M12 15l3-3 3 4z"]],
  korean: [["i", o(16, 18, 14, 9)], ["r", "M8 15h7v4H8zM17 14h7v4h-7zM12 20h8v4h-8z"], ["-", "M10 6c-2-2 2-3 0-5M16 6c-2-2 2-3 0-5M22 6c-2-2 2-3 0-5"]],
  steak: [["b", "M4 17C2 6 15 2 24 6c8 4 6 14-1 15-5 1-6 5-11 5-4 0-7-4-8-9z"], ["p", o(21, 12, 3)], ["-", "M8 13l4 6M12 10l4 6"]],
  breakfast: [["w", "M4 17C2 9 9 5 14 7c5-5 14-1 13 6 4 6-1 13-8 11-7 4-14 0-15-7z"], ["m", o(15, 15, 5)], ["-", "M13 13c1-1 2-1 3-1"]],
  sandwich: [["n", "M3 12C8 3 24 3 29 12l-1 3H4z"], ["g", "M2 16l5-2 5 2 5-2 5 2 5-2 3 2-2 3H4z"], ["k", b(5, 19, 22, 3)], ["n", "M4 22h24l-2 6H6z"]],
  fishfood: [["t", "M2 16C8 6 19 7 24 14l6-5v14l-6-5C19 25 8 26 2 16z"], ["w", o(9, 14, 2)], ["-", "M14 10c3 4 3 8 0 12M18 13h3M18 18h3"]],
  plate: [["p", o(16, 17, 10)], ["w", o(16, 17, 6)], ["-", "M3 3v7c0 3 4 3 4 0V3M5 3v26M28 29V3c-4 3-4 9 0 12"]],
  bread: [["n", "M2 21C1 11 11 7 16 7s15 4 14 14c-3 3-6 1-6-2-2-3-14-3-16 0 0 3-3 5-6 2z"], ["-", "M10 9l1 7M16 7v8M22 9l-1 7"]],
  cake: [["k", "M4 15c0-6 24-6 24 0v3c-3 3-5-1-8 1s-5 1-8 0-5 2-8-1z"], ["p", "M4 18v10h24V18c-3 2-5-1-8 1s-5 1-8 0-5 2-8-1z"], ["b", o(16, 8, 3)], ["-", "M16 5c1-3 3-3 4-3"]],
  icecream: [["n", "M9 15h14l-7 16z"], ["k", o(12, 10, 6)], ["p", o(20, 10, 6)], ["b", o(16, 4, 2.5)], ["-", "M12 19l5 5M20 19l-5 5"]],
  coffee: [["w", "M4 11h20v9c0 6-4 9-8 9h-4c-4 0-8-3-8-9z"], ["n", o(14, 12, 9, 2.6)], ["-", "M24 14c7-1 7 9-1 9"], steam],
  beans: [["n", "M4 21C0 12 9 4 15 8c5 4-2 17-11 13z"], ["n", "M15 27c-3-9 7-18 13-12 4 6-6 16-13 12z"], ["-", "M6 19c3-1 3-6 7-9M17 25c3-1 4-6 9-8"]],
  cat: [["n", "M6 28V13L7 3l7 5h4l7-5 1 10v15z"], ["w", o(12, 15, 2.2)], ["w", o(20, 15, 2.2)], ["k", "M14 19h4l-2 2z"], ["-", "M2 18l7 1M30 18l-7 1M16 21v2"]],
  tshirt: [["m", "M10 4L2 9l3 7 4-1v14h14V15l4 1 3-7-8-5c-2 4-10 4-12 0z"], ["-", "M13 20h6"]],
  sneaker: [["w", "M3 9c3 3 6 2 8 0l8 9c6 1 11 3 10 8H3z"], ["b", "M2 25h28v4H2z"], ["-", "M12 14l4-3M15 17l4-3M4 18c4 1 7 2 9 7"]],
  bag: [["b", "M5 12h22l3 17H2z"], ["-", "M10 12c0-12 12-12 12 0"], ["m", b(13, 17, 6, 5)]],
  lingerie: [["k", "M2 12c5 6 11 4 14 1 3 3 9 5 14-1 0 8-4 12-8 12-3 0-5-2-6-4-1 2-3 4-6 4-4 0-8-4-8-12z"], ["-", "M3 12L8 3M29 12l-5-9"]],
  perfume: [["k", "M5 15c0-3 3-4 6-4h10c3 0 6 1 6 4v14H5z"], ["m", b(12, 3, 8, 8)], ["p", b(10, 18, 12, 6)]],
  lipstick: [["s", b(5, 20, 9, 10)], ["m", b(6, 14, 7, 6)], ["b", "M6 14V7l7-4v11z"], ["k", o(22, 20, 7)], ["w", o(22, 20, 4)]],
  book: [["t", "M2 6c5-2 10-1 14 2 4-3 9-4 14-2v21c-5-2-10-1-14 2-4-3-9-4-14-2z"], ["-", "M16 8v21M6 12l6 1M6 17l6 1M20 13l6-1M20 18l6-1"]],
  paper: [["w", b(3, 4, 22, 25)], ["p", b(25, 11, 5, 18)], ["t", b(7, 13, 7, 6)], ["-", "M7 8h14M17 14h4M17 18h4M7 23h14"]],
  bear: [["n", o(8, 8, 4)], ["n", o(24, 8, 4)], ["n", o(16, 16, 11.5)], ["p", o(16, 20, 5, 4)], ["i", o(12, 14, 0.8)], ["i", o(20, 14, 0.8)], ["i", o(16, 18, 1)]],
  brick: [["b", "M3 13h26v15H3z"], ["b", b(6, 8, 7, 5)], ["b", b(19, 8, 7, 5)], ["m", b(12, 18, 8, 10)]],
  pad: [["v", "M9 9h14c6 0 8 16 5 18-3 1-5-5-7-6H11c-2 1-4 7-7 6C1 25 3 9 9 9z"], ["-", "M9 12v6M6 15h6"], ["m", o(21, 13, 1.8)], ["b", o(25, 17, 1.8)]],
  comic: [["m", b(4, 3, 24, 26)], ["b", "M16 6l2 5 5-2-1 5 5 2-5 3 1 5-5-2-2 5-2-5-5 2 1-5-5-3 5-2-1-5 5 2z"], ["w", o(16, 16, 3)]],
  cards: [["p", "M3 8l12-4 7 20-12 4z"], ["b", "M15 6h14v21H15z"], ["w", "M22 11l4 5-4 6-4-6z"]],
  phone: [["i", "M9 2h14v28H9z"], ["t", b(11, 6, 10, 18)], ["m", "M14 11l6 4-6 4z"]],
  tools: [["s", "M3 5h14c4 0 6 2 7 5h-7v3H3z"], ["n", "M8 13h6v17H8z"], ["b", "M22 14h5v9l-1 7h-3l-1-7z"]],
  home: [["b", "M6 11h17v14c0 3-17 3-17 0z"], ["r", b(4, 8, 21, 4)], ["-", "M14 8V4h3M25 15h5"], ["w", b(10, 16, 4, 6)]],
  leaf: [["g", "M4 27C2 9 14 3 29 3c1 16-7 26-22 23z"], ["-", "M3 30C9 20 15 14 23 9M12 20v-7M17 15h7"]],
  fish: [["s", "M2 16C8 6 19 7 24 14l6-5v14l-6-5C19 25 8 26 2 16z"], ["i", o(8, 14, 1)], ["-", "M13 10c3 4 3 8 0 12"]],
  meat: [["k", "M5 6h18c5 0 7 5 5 9l-5 4v5c0 5-8 6-11 3L5 19z"], ["w", o(15, 13, 4)], ["-", "M20 21l-5 4"]],
  wine: [["d", "M6 2h6v8c4 3 4 5 4 8v12H2V18c0-3 0-5 4-8z"], ["p", b(3, 19, 12, 6)], ["r", "M19 12h10c1 7-2 10-5 10s-6-3-5-10z"], ["-", "M24 22v7M20 30h8"]],
  ring: [["-", "M16 30a9 9 0 1 1 .1 0"], ["m", "M16 31a10 10 0 1 1 .1 0zM16 27a6 6 0 1 0-.1 0z"], ["t", "M9 6l3-4h8l3 4-7 8z"], ["-", "M9 6h14M13 6l3 8 3-8"]],
  cart: [["m", "M7 9h23l-4 12H10z"], ["-", "M1 4h5l4 17h16M13 9l1 12M19 9v12M25 9l-2 12"], ["i", o(12, 26, 2)], ["i", o(23, 26, 2)]],
  drug: [["t", "M4 12h10v18H4z"], ["w", b(5, 5, 8, 7)], ["w", b(4, 18, 10, 6)], ["k", "M18 9h11l-1 21h-9z"], ["b", b(19, 4, 9, 5)]],
  night: [["m", "M14 2C2 6 3 23 15 24c5 0 8-2 9-4C12 21 9 10 14 2z"], ["d", "M20 13h4v4c3 2 3 3 3 6v8H17v-8c0-3 0-4 3-6z"], ["p", b(18, 23, 8, 4)]],
  mall: [["m", "M3 12h15l2 18H1z"], ["b", "M17 9h12l2 21H18z"], ["-", "M6 12c0-8 9-8 9 0M20 9c0-7 7-7 7 0"]],
  stall: [["p", b(5, 14, 22, 15)], ["b", "M3 5h26l2 9c-4 4-7 1-7-1-1 4-7 4-8 0-1 4-7 4-8 0 0 2-3 5-7 1z"], ["g", o(11, 21, 3)], ["m", o(18, 21, 3)], ["-", "M5 25h22"]],
  hanger: [["-", "M12 7c0-6 9-5 8 0-1 3-4 3-4 6"], ["n", "M16 12L31 24c1 2 0 4-2 4H3c-2 0-3-2-2-4zM16 17L7 24h18z"]],
  skate: [["b", "M1 12c5 1 4 5 8 5h14c4 0 3-4 8-5 0 7-4 9-8 9H9c-4 0-8-2-8-9z"], ["m", o(10, 25, 3)], ["m", o(22, 25, 3)]],
  church: [["p", "M8 31V14h4L16 3l4 11h4v17z"], ["p", b(2, 20, 6, 11)], ["p", b(24, 20, 6, 11)], ["t", o(16, 17, 2.4)], ["n", "M13 31v-6c0-4 6-4 6 0v6z"]],
  cathedral: [["p", "M3 31V13h3l2-11 2 11h3v18z"], ["p", "M19 31V13h3l2-11 2 11h3v18z"], ["p", "M12 31V16l4-6 4 6v15z"], ["t", o(16, 18, 2.6)], ["n", "M13 31v-5c0-4 6-4 6 0v5z"], ["-", "M8 17v4M24 17v4M8 25v2M24 25v2M16 10V6M14.5 7.5h3"]],
  mosque: [["p", b(7, 18, 18, 13)], ["t", "M8 18c-2-7 6-7 8-12 2 5 10 5 8 12z"], ["p", "M2 31V11l2-5 2 5v20zM26 31V11l2-5 2 5v20z"], ["d", "M13 31v-5c0-3 2-3 3-5 1 2 3 2 3 5v5z"], ["-", "M16 6V3M1 15h6M25 15h6"], ["m", o(4, 5, 1)], ["m", o(28, 5, 1)]],
  synagogue: [["p", "M3 31V13h26v18z"], ["p", "M3 13c0-6 7-6 7 0M22 13c0-6 7-6 7 0"], ["r", "M9 13c0-13 14-13 14 0z"], ["w", o(16, 19, 4)], ["-", "M16 16l2.6 4.5h-5.2zM16 22l2.6-4.5h-5.2zM16 3V1M7 18v5M25 18v5"], ["n", "M13 31v-3c0-3 6-3 6 0v3z"]],
  temple: [["w", "M4 31V20h24v11z"], ["w", "M10 20c0-8 4-9 6-17 2 8 6 9 6 17z"], ["p", "M4 20c0-5 2-5 3-9 1 4 3 4 3 9zM22 20c0-5 2-5 3-9 1 4 3 4 3 9z"], ["b", "M16 3V0l5 1.5L16 3z"], ["m", "M13 31v-6c0-4 6-4 6 0v6z"], ["-", "M12 14h8M8 24v4M24 24v4"]],
  pagoda: [["b", "M10 9l6-6 6 6z"], ["p", b(12, 9, 8, 4)], ["b", "M5 17c3 0 5-2 6-4h10c1 2 3 4 6 4z"], ["p", b(10, 17, 12, 4)], ["b", "M1 26c4 0 7-2 8-5h14c1 3 4 5 8 5z"], ["p", b(7, 26, 18, 5)], ["n", b(14, 26, 4, 5)], ["-", "M16 3V0"]],
  orthodox: [["w", b(5, 18, 22, 13)], ["m", "M11 18c-3-6 4-7 5-12 1 5 8 6 5 12z"], ["t", "M4 18c-2-4 2-4 3-8 1 4 5 4 3 8zM22 18c-2-4 2-4 3-8 1 4 5 4 3 8z"], ["-", "M16 6V1M14 3h4M9 23v4M23 23v4"], ["n", "M13 31v-5c0-4 6-4 6 0v5z"]],
  statue: [["s", b(6, 25, 20, 6)], ["s", "M12 25l1-9-4-2 1-5 4 1c-2-7 6-7 4 0l6-6 2 3-6 6 1 12z"]],
  bridge: [["-", "M8 4v24M24 4v24"], ["b", "M6 4h4v25H6zM22 4h4v25h-4z"], ["m", b(1, 20, 30, 4)], ["-", "M10 6c3 12 9 12 12 0M1 15l6-9M31 15l-6-9"]],
  castle: [["s", "M3 30V8h3v3h3V8h3v6h8V8h3v3h3V8h3v22z"], ["n", "M12 30v-7c0-5 8-5 8 0v7z"], ["b", "M7 8V1l6 3-6 2"]],
  tower: [["p", "M9 31V12h14v19z"], ["t", "M8 12l8-11 8 11z"], ["w", o(16, 18, 3.5)], ["-", "M16 16v2h2M13 31v-5h6v5"]],
  poppy: [["d", "M15 17h3l1 14h-4z"], ["b", "M16 16C6 20 2 9 9 7c0-7 13-7 14 0 8 2 4 13-7 9z"], ["i", o(16, 11, 2.6)]],
  museum: [["p", "M2 11L16 2l14 9v3H2z"], ["w", "M5 14h4v11H5zM14 14h4v11h-4zM23 14h4v11h-4z"], ["p", b(2, 25, 28, 5)]],
  painting: [["m", b(2, 5, 28, 23)], ["t", b(6, 9, 20, 15)], ["g", "M6 24l6-8 5 5 4-4 5 7z"], ["w", o(20, 13, 2)]],
  camera: [["i", "M2 9h7l2-4h10l2 4h7v19H2z"], ["s", o(16, 18, 7)], ["t", o(16, 18, 4)], ["m", b(25, 11, 3, 3)]],
  ship: [["w", "M8 17V9h13l3 8z"], ["b", "M12 9V3h5v6z"], ["r", "M2 17h28l-5 10H7z"], ["-", "M1 30c3-2 5-2 7 0 3-2 5-2 8 0 3-2 5-2 8 0 2-2 4-2 7 0"]],
  wheel: [["-", "M16 14L9 31M16 14l7 17"], ["p", "M16 2a12 12 0 1 0 .1 0zM16 6a8 8 0 1 1-.1 0z"], ["-", "M16 3v22M5 14h22M8 6l16 16M24 6L8 22"], ["b", o(16, 3, 2.3)], ["m", o(5, 14, 2.3)], ["t", o(27, 14, 2.3)], ["b", o(16, 25, 2.3)]],
  fountain: [["t", "M15 14c-1-9-9-9-10-2 3-3 7-2 8 3zM17 14c1-9 9-9 10-2-3-3-7-2-8 3z"], ["s", "M5 17h22c0 4-5 5-9 5v4h5v4H9v-4h5v-4c-4 0-9-1-9-5z"]],
  grave: [["s", "M8 27V12c0-11 16-11 16 0v15z"], ["g", "M2 27h28v4H2z"], ["-", "M16 9v9M12 12h8"]],
  hall: [["p", b(3, 15, 26, 15)], ["p", "M11 15V9l5-7 5 7v6z"], ["b", "M16 2V0l5 1-5 2"], ["-", "M7 20v4M12 20v4M20 20v4M25 20v4"], ["n", b(14, 24, 4, 6)]],
  stadium: [["s", "M1 11c5-8 25-8 30 0v10c-5 8-25 8-30 0z"], ["g", o(16, 13, 10, 5)], ["-", "M16 8v10M6 22v4M16 19v8M26 22v4"]],
  beer: [["m", "M5 10h17v19H5z"], ["-", "M22 14c8-1 8 10 0 10M10 15v9M16 15v9"], ["w", "M4 11c-3-4 2-7 4-5 2-5 9-4 9-1 5-2 8 3 5 6z"]],
  cocktail: [["t", "M2 6h26L15 19z"], ["-", "M15 19v10M8 30h14"], ["g", o(22, 6, 3.5)], ["-", "M14 12L25 1"]],
  disco: [["-", "M16 0v5"], ["v", o(16, 17, 12)], ["k", "M8 9l8-1v6H6zM17 16h10l-1 6h-9z"], ["m", b(9, 16, 7, 6)], ["-", "M5 13h22M5 21h22M16 5v24M10 7c-3 6-3 14 0 20M22 7c3 6 3 14 0 20"]],
  film: [["i", b(3, 13, 26, 16)], ["w", "M2 8l25-6 1 5L3 13z"], ["-", "M8 7l3 4M15 5l3 4M22 3l3 4"], ["m", "M13 17l8 4-8 4z"]],
  music: [["m", "M10 5l17-3v20c0 6-9 6-9 1 0-3 3-5 6-4V9l-11 2v15c0 6-9 6-9 1 0-3 3-5 6-4z"]],
  tree: [["n", b(13, 19, 6, 12)], ["g", "M8 22C-1 20 2 10 8 11 8 1 24 1 24 11c7-1 9 10 0 11z"], ["-", "M12 13l2 2M20 11l-2 3"]],
  flower: [["d", "M15 17h3v14h-3zM16 26c-6 0-8-3-8-5 5 0 7 2 8 5z"], ["k", o(16, 5, 4)], ["k", o(22, 10, 4)], ["k", o(20, 16, 4)], ["k", o(12, 16, 4)], ["k", o(10, 10, 4)], ["m", o(16, 11, 3.5)]],
  play: [["m", b(3, 7, 6, 23)], ["b", "M9 8h4c5 0 8 20 17 20v3c-13 0-14-17-21-17z"], ["r", "M1 8l5-6 5 6z"], ["-", "M3 15h6M3 21h6"]],
  giraffe: [["m", "M9 31V18L6 9 1 8l3-5 5-1 1-2 2 3c4 1 5 11 6 15h8l3 3v10h-4v-7h-8v7z"], ["n", o(13, 15, 1.7)], ["n", o(18, 21, 1.7)], ["n", o(24, 21, 1.7)], ["i", o(7, 5, 0.7)]],
  rod: [["-", "M3 30L24 3c4-1 5 2 4 5v10"], ["b", o(28, 19, 2.5)], ["t", "M3 22c4-4 8-3 11 0l4-3v7l-4-3c-3 4-7 4-11-1z"]],
  swim: [["k", o(23, 9, 4)], ["k", "M4 19l9-10 5 4-4 3 7 5z"], ["t", "M1 20c4-3 6-3 9 0 4-3 7-3 11 0 4-3 7-3 10 0v9H1z"], ["-", "M1 25c4-3 6-3 9 0 4-3 7-3 11 0 4-3 7-3 10 0"]],
  basket: [["m", o(16, 16, 13)], ["-", "M3 16h26M16 3v26M7 7c6 5 6 13 0 18M25 7c-6 5-6 13 0 18"]],
  football: [["w", o(16, 16, 13)], ["i", "M16 10l6 4-2 7h-8l-2-7z"], ["-", "M16 10V3M22 14l6-3M20 21l4 6M12 21l-4 6M10 14l-6-3"]],
  cricket: [["n", "M4 24L20 5l7 6L10 29z"], ["-", "M23 8l5-6"], ["b", o(25, 24, 4.5)], ["-", "M23 21l4 6"]],
  weights: [["s", b(8, 14, 16, 4)], ["b", "M4 7h5v18H4zM23 7h5v18h-5z"], ["i", "M1 11h3v10H1zM28 11h3v10h-3z"]],
  train: [["m", "M6 4c0-3 20-3 20 0v18c0 3-2 4-4 4H10c-2 0-4-1-4-4z"], ["t", b(9, 7, 14, 8)], ["w", o(11, 20, 2)], ["w", o(21, 20, 2)], ["-", "M10 26l-4 5M22 26l4 5M8 29h16"]],
  plane: [["w", "M14 4c1-4 4-4 5 0v8l12 8v3l-12-4v7l4 3v2l-6-1-7 1v-2l4-3v-7L1 23v-3l13-8z"], ["t", "M15 5h3v3h-3z"]],
  car: [["t", b(2, 2, 28, 28)], ["w", "M6 16l3-7h14l3 7v8H6z"], ["s", b(10, 11, 12, 5)], ["m", o(9, 20, 1.6)], ["m", o(23, 20, 1.6)], ["i", "M7 24h4v3H7zM21 24h4v3h-4z"]],
  bike: [["w", o(8, 21, 6.5)], ["w", o(24, 21, 6.5)], ["-", "M8 21l6-11h9l1 11M14 10l4 11H8M18 21l5-11M11 8h6M23 10V6h4"]],
  cash: [["g", b(2, 9, 28, 17)], ["w", o(16, 17.5, 5)], ["-", "M6 13h2M24 22h2M18 15c-4-2-5 7 0 5M12.5 17h4"]],
  cross: [["g", "M11 2h10v9h9v10h-9v9H11v-9H2V11h9z"], ["w", "M14 7h4v7h7v4h-7v7h-4v-7H7v-4h7z"]],
  hospital: [["w", b(3, 7, 26, 23)], ["b", "M13 10h6v4h4v6h-4v4h-6v-4H9v-6h4z"], ["s", b(13, 26, 6, 4)], ["-", "M10 7V2h12v5"]],
  badge: [["t", "M16 1l5 4 7-1 1 9c0 9-7 15-13 18C10 28 3 22 3 13l1-9 7 1z"], ["m", "M16 8l2.4 5 5.6 .6-4 4 1 5.4-5-3-5 3 1-5.4-4-4 5.6-.6z"]],
  toilet: [["w", b(6, 2, 20, 10)], ["w", "M5 15h22c0 7-3 9-7 10l1 6H11l1-6c-4-1-7-3-7-10z"], ["s", o(16, 15, 11, 3)], ["m", b(20, 5, 3, 3)]],
  bed: [["n", "M1 6h4v24H1zM27 16h4v14h-4z"], ["w", b(6, 11, 8, 7)], ["b", "M5 18c6-3 20-5 24 0v7H5z"]],
  // kitchens and places added with the big fill of 1 January 2027
  mussels: [["i", "M3 15h26c0 8-5 14-10 14h-6C8 29 3 23 3 15z"], ["t", "M5 15c-1-7 6-9 8-3-1 3-4 4-8 3zM13 14c-1-9 8-10 9-3-1 4-5 5-9 3zM20 15c1-7 8-7 8 0z"], ["m", "M8 13l3-2M17 12l3-2"], ["-", "M1 18h3M28 18h3M9 21h14"]],
  cloche: [["s", "M4 23C4 7 28 7 28 23z"], ["m", o(16, 8, 2.4)], ["p", "M1 23h30c0 4-3 5-6 5H7c-3 0-6-1-6-5z"], ["-", "M9 18c1-4 3-5 6-6"]],
  olives: [["-", "M3 4C12 4 22 8 29 17"], ["g", "M11 5c1-5 8-5 10-1-3 3-7 4-10 1zM22 10c3-4 8-2 8 2-3 2-7 1-8-2z"], ["d", "M6 14c4-5 12 0 9 8-3 6-13 1-9-8z"], ["g", "M19 20c4-4 10 1 7 7-4 5-11-1-7-7z"], ["b", o(12, 21, 1.6)]],
  tajine: [["b", "M6 21c1-9 7-8 8-15h4c1 7 7 6 8 15z"], ["m", o(16, 5, 2.8)], ["n", "M2 21h28c0 5-5 8-9 8H11c-4 0-9-3-9-8z"], ["-", "M11 16l3 3 3-3 3 3"]],
  praline: [["n", "M4 17l4-7h16l4 7v9H4z"], ["r", "M4 17h24v9H4z"], ["p", "M9 13c3-3 6 2 9-1s4-1 5 1"], ["m", o(16, 21.5, 2.6)]],
  lamp: [["m", "M9 3h14l5 13H4z"], ["n", b(14.5, 16, 3, 11)], ["n", "M9 27h14v3H9z"], ["-", "M22 16v5"]],
  sailboat: [["w", "M15 2v19H3z"], ["b", "M18 6c6 4 9 9 10 15H18z"], ["n", "M2 23h28l-5 7H8z"], ["-", "M16.5 1v22"]],
  seesaw: [["b", "M12 29l4-12 4 12z"], ["m", "M1 21L30 10l1 4L2 25z"], ["t", o(6, 15, 3.6)], ["k", o(25, 6, 3.6)]],
  gate: [["r", b(5, 12, 4, 19)], ["r", b(23, 12, 4, 19)], ["d", "M1 12c4 0 5-3 6-5h18c1 2 2 5 6 5l-1 3H2z"], ["m", b(9, 15, 14, 5)], ["d", "M7 7c2 0 3-2 4-4h10c1 2 2 4 4 4z"], ["-", "M12 17.5h8"]],
  lantern: [["-", "M16 1v5"], ["m", b(11, 5, 10, 3)], ["r", "M9 8h14c7 5 7 10 0 15H9C2 18 2 13 9 8z"], ["-", "M12 8c-3 5-3 10 0 15M20 8c3 5 3 10 0 15"], ["m", b(11, 23, 10, 3)], ["-", "M13 26v5M16 26v5M19 26v5"]],
  menorah: [["-", "M16 9v18M4 9c0 14 24 14 24 0M9 9c0 8 14 8 14 0"], ["m", "M10 27h12l2 4H8z"], ["b", o(4, 6, 1.7)], ["b", o(9, 6, 1.7)], ["b", o(16, 5, 1.9)], ["b", o(23, 6, 1.7)], ["b", o(28, 6, 1.7)]],
  teapot: [["s", "M9 13h13c5 3 5 12 1 16H8c-4-4-4-13 1-16z"], ["m", "M9 13c1-7 12-7 13 0z"], ["-", "M15.5 7V3M24 16c7-1 7 10-1 10M6 19c-4-1-3-7-5-9M9 21h13"]],
  drum: [["n", "M7 9h18c0 9-5 9-5 13l3 8H9l3-8c0-4-5-4-5-13z"], ["p", o(16, 8, 10, 4)], ["-", "M9 13l4 6 3-6 3 6 4-6M11 26h10"]],
  rowhouse: [["r", "M1 30V14h3v-4h3v4h3v16z"], ["m", "M11 30V10l5-7 5 7v20z"], ["t", "M22 30V14h3v-4h3v4h3v16z"], ["w", "M4 18h3v4H4zM14 13h4v5h-4zM25 18h3v4h-3z"], ["n", b(14, 23, 4, 7)]],
  cheese: [["m", "M2 15L22 5c5 1 8 5 8 10v12H2z"], ["p", o(9, 21, 2.6)], ["p", o(19, 20, 3.4)], ["-", "M2 15h28"]],
  takeout: [["w", "M6 12h20l-3 18H9z"], ["b", "M6 12l4-6h12l4 6z"], ["-", "M10 6c0-7 12-7 12 0M13 18h6M16 16v8M13 21h6"]],
  wok: [["i", "M2 15h22c0 8-5 12-11 12S2 23 2 15zM23 16l8-4 1 3-8 5z"], ["m", "M4 15c2-7 16-7 18 0z"], ["g", o(9, 12, 2)], ["b", o(16, 12, 2.2)], ["-", "M10 6c-2-2 2-3 0-5M16 6c-2-2 2-3 0-5"]],
  tapas: [["n", o(16, 20, 14, 8)], ["p", o(16, 19, 10, 5)], ["b", o(11, 18, 3)], ["g", o(17, 20, 2.6)], ["m", o(21, 17, 2.6)], ["-", "M11 18V4M21 17V6"]],
  scissors: [["s", "M13 17L24 2l3 2-10 16zM19 17L8 2 5 4l10 16z"], ["b", o(9, 24, 5)], ["b", o(23, 24, 5)], ["w", o(9, 24, 2)], ["w", o(23, 24, 2)]],
  glasses: [["t", o(8, 18, 6.5)], ["t", o(24, 18, 6.5)], ["-", "M14.500 17c1-2 2-2 3 0M2 16L5 7M30 16l-3-9M5 16l3-3M21 16l3-3"]],
  apple: [["b", "M16 10c4-4 13-2 12 7-1 8-6 13-9 13-2 0-4-1-6 0C9 31 4 24 4 17 3 8 12 6 16 10z"], ["g", "M16 8c0-5 4-7 8-7 0 5-3 7-8 7z"], ["-", "M16 10V6M9 15c0-2 1-3 3-3"]],
  whistle: [["m", "M12 10h18v6h-7a9 9 0 1 1-11-6z"], ["i", o(13, 19, 3.5)], ["-", "M17 6V2M22 6l2-4M12 6l-2-4"]],
  guitar: [["n", "M5 18c3-3 6 0 8-3 2-4 8-1 7 3 4 0 5 5 1 7-3 2-2 6-7 6C7 32 0 24 5 18z"], ["i", o(13, 22, 2.6)], ["r", "M15 18L25 6l3 3-10 12z"], ["m", "M24 5l4-4 3 3-4 5z"]],
  paw: [["n", "M16 15c5 0 10 6 9 11-1 4-6 2-9 2s-8 2-9-2c-1-5 4-11 9-11z"], ["n", o(6, 13, 3.2, 4)], ["n", o(12, 7, 3.2, 4)], ["n", o(20, 7, 3.2, 4)], ["n", o(26, 13, 3.2, 4)]],
  gift: [["b", b(4, 14, 24, 16)], ["r", b(2, 9, 28, 6)], ["m", b(13.5, 9, 5, 21)], ["m", "M16 9C8 9 6 1 11 2c3 0 5 4 5 7 0-3 2-7 5-7 5-1 3 7-5 7z"]],
  vase: [["t", "M11 2h10l-2 7c7 3 9 10 5 16l-3 5H11l-3-5C4 19 6 12 13 9z"], ["m", "M7 16h18v4H7z"], ["-", "M9 24c4 2 10 2 14 0"]],
  spool: [["n", b(6, 2, 20, 5)], ["v", b(9, 7, 14, 17)], ["n", b(6, 24, 20, 5)], ["-", "M9 11l14 3M9 16l14 3M23 21c5 1 7 4 5 9"]],
  needle: [["s", "M18 4l10 10-5 5L13 9z"], ["v", "M13 9l10 10-7 6-9-9z"], ["i", "M8 17l7 7-4 2-5-5z"], ["-", "M7 25l-5 5M23 9l6-7"]],
  spray: [["b", "M6 13c0-4 12-4 12 0v17H6z"], ["s", b(8, 6, 8, 5)], ["i", b(10, 2, 4, 4)], ["m", o(25, 5, 2.5)], ["t", o(28, 12, 2.2)], ["k", o(22, 11, 1.8)], ["w", b(6, 18, 12, 6)]],
  binoculars: [["i", "M5 8l6-3 3 4v16H2c0-7 1-12 3-17zM27 8l-6-3-3 4v16h12c0-7-1-12-3-17z"], ["s", b(13, 11, 6, 7)], ["t", o(8, 24, 6)], ["t", o(24, 24, 6)], ["w", o(7, 23, 2)], ["w", o(23, 23, 2)]],
  mask: [["w", "M3 5c6 3 12 3 17 0 2 12-1 20-8 22C5 25 2 16 3 5z"], ["b", "M19 11c4 1 7 1 11-1 1 9-2 16-8 19-3-1-5-3-6-5 4-4 5-8 3-13z"], ["-", "M7 11l3 1M13 12l3-1M7 18c3 4 6 4 9 0M21 16l2 1M26 16l1-1M21 24c2-3 4-3 5-2"]],
  keg: [["n", "M7 4h18c4 7 4 17 0 24H7C3 21 3 11 7 4z"], ["s", "M5 9h22l1 4H4zM4 20h24l-1 4H5z"], ["m", o(16, 16.5, 2.6)], ["-", "M12 4v5M20 4v5M12 24v4M20 24v4"]],
  key: [["m", o(10, 10, 8)], ["w", o(10, 10, 3)], ["m", "M14 17l4-3 11 12-1 4-5-1-1-3-3-1-1-3z"]],
  duck: [["m", "M9 12C5 4 15 0 18 6c2 4-1 7 1 9 4 1 8 0 11-3 2 9-3 16-12 16C8 28 4 22 6 17c1-2 3-3 3-5z"], ["b", "M8 7L1 9l7 3z"], ["i", o(13, 7, 1.2)], ["-", "M14 20c3 4 8 3 11-1M1 30c4-2 6-2 10 0 4-2 7-2 11 0 3-2 5-2 9 0"]],
  bone: [["w", "M8 12c-7-1-6-10 0-8 2-5 9-2 6 4l10 10c6-3 9 4 4 6 2 6-7 7-8 0z"]],
  racket: [["b", "M17 3c7-5 17 5 12 12-4 6-10 6-14 4l-9 11-4-4 11-9c-2-4-2-10 4-14z"], ["w", "M19 6c5-3 11 3 8 8-4 5-9 4-11 2s-2-7 3-10z"], ["-", "M18 8l8 7M22 5l6 6M16 13l6-7M20 17l7-8"], ["m", o(25, 26, 3.5)]],
  peak: [["s", "M1 29L13 5l6 11 3-4 9 17z"], ["w", "M13 5l5 9-4 3-3-3-3 1z"], ["b", "M13 5V0l6 2-6 2"], ["-", "M14 29l3-8 4 3"]],
  pump: [["b", b(4, 4, 15, 26)], ["w", b(7, 7, 9, 7)], ["s", b(2, 27, 19, 4)], ["-", "M19 15h3c3 0 2 4 2 8 0 3 5 3 5 0V11l-5-5"]],
  plug: [["g", "M8 10h16v7c0 5-4 7-8 7s-8-2-8-7z"], ["s", b(10, 2, 3, 8)], ["s", b(19, 2, 3, 8)], ["-", "M16 24v7"], ["m", "M17 11l-5 6h4l-1 5 5-7h-4z"]],
  piggy: [["k", "M4 17C4 9 12 7 19 8l6-4-1 6c2 2 3 3 4 5h3v6h-4l-3 4v4h-5v-3h-7v3H7v-5c-2-2-3-4-3-7z"], ["i", o(23, 14, 1.1)], ["-", "M12 12h6M4 15c-3 0-3-4-1-4"], ["m", o(14, 4, 3)]],
  letter: [["b", b(2, 7, 28, 20)], ["w", "M2 7h28L16 19z"], ["-", "M2 27l10-11M30 27L20 16"]],
  flame: [["b", "M17 1c2 7 11 10 10 20-1 7-6 10-11 10S5 28 5 20c0-6 4-8 5-13 3 2 4 4 4 7 3-3 4-7 3-13z"], ["m", "M16 16c1 4 6 5 5 10-1 3-3 4-5 4s-6-1-6-5c0-4 5-4 6-9z"]],
  vet: [["w", o(16, 16, 14)], ["g", "M16 15c4 0 8 5 7 9-1 3-5 1-7 1s-6 2-7-1c-1-4 3-9 7-9z"], ["g", o(8.5, 13.5, 2.3, 3)], ["g", o(13, 8.5, 2.3, 3)], ["g", o(19, 8.5, 2.3, 3)], ["g", o(23.5, 13.5, 2.3, 3)]],
  washer: [["w", b(4, 2, 24, 28)], ["s", b(4, 2, 24, 7)], ["t", o(16, 19, 8)], ["p", o(16, 19, 4.5)], ["b", o(23, 5.5, 1.5)], ["-", "M8 5.500h6"]],
  cap: [["i", "M8 15h16v9c-4 4-12 4-16 0z"], ["t", "M16 4L1 12l15 8 15-8z"], ["-", "M27 14v9"], ["m", o(27, 24, 2.3)]],
  info: [["t", o(16, 16, 14)], ["w", "M13 13h6v9h2v4H11v-4h2v-5h-2v-4z"], ["w", o(16, 8.5, 2.5)]],
  bookbox: [["r", "M3 11L16 2l13 9v3H3z"], ["n", b(5, 14, 22, 12)], ["b", b(8, 16, 3, 8)], ["m", b(12, 17, 3, 7)], ["t", b(16, 16, 3, 8)], ["g", b(20, 17, 3, 7)], ["n", b(14, 26, 4, 5)]],
  bus: [["m", "M4 5c0-3 24-3 24 0v20H4z"], ["t", b(7, 8, 18, 8)], ["w", o(9, 21, 1.8)], ["w", o(23, 21, 1.8)], ["i", "M6 25h5v4H6zM21 25h5v4h-5z"], ["-", "M12 21h8"]],
};
// extra lines and touches on the drawings that are seen most (Julie, 1 Jan 2027: the icons even more detailed)
const MORE = {
  plate: [["-", "M12 17c0-3 2-4 4-4M1.5 8h7"], ["g", "M14 18c1-4 5-4 7-2-1 3-4 4-7 2z"], ["b", o(13.5, 19.5, 1.8)]], bag: [["-", "M6 15l1.500 11M26 15l-1 11M14 21h4"]], tshirt: [["-", "M9 12v4M23 12v4M14 5c1 2 3 2 4 0M10 27h12"], ["b", b(13, 12, 6, 4)]],
  cart: [["b", o(14, 7, 2.4)], ["g", "M18 9c0-5 5-6 6-2l-1 2z"]], coffee: [["w", "M14 12c-2-1-2-2 0-1 2-1 2 0 0 1z"], ["-", "M5 28h17"]], bread: [["-", "M5 15l3 3M27 15l-3 3M13 21h6"]], beer: [["w", o(9, 14, 0.9)], ["w", o(18, 19, 0.9)], ["-", "M7 26h13"]],
  church: [["-", "M16 3V0M14.5 1.300h3M4 24v3M28 24v3M12 14l4 3M9 17h2M21 17h2"], ["m", o(14.5, 28, 0.6)]], cathedral: [["-", "M8 2V0M24 2V0M3 21h10M19 21h10M16 26v5"], ["b", o(16, 18.6, 1)]], mosque: [["-", "M10 22v4M22 22v4M9 18h14M2 16h4M26 16h4"], ["m", o(10.5, 22, 1)], ["m", o(21.5, 22, 1)]],
  synagogue: [["-", "M10 13h12M12 8c2-2 6-2 8 0M3 27h7M22 27h7"]], temple: [["-", "M13 17h6M14 10h4M4 23h24"], ["b", o(16, 25, 1)]], pagoda: [["-", "M13 11v2M19 11v2M12 19v2M20 19v2M9 28v2M23 28v2"], ["m", o(16, 24, 1.1)]], orthodox: [["-", "M13 15c2 2 4 2 6 0M5 22h22M12 26v3M20 26v3"]],
  museum: [["b", o(16, 9, 1.8)], ["-", "M2 28h28M7 16v7M16 16v7M25 16v7"]], tree: [["b", o(11, 15, 1.1)], ["b", o(20, 16, 1.1)], ["b", o(17, 8, 1.1)], ["-", "M16 22v5M14 24l2 2"]], train: [["r", b(6, 17, 20, 1.4)], ["-", "M16 7v8M13 23h6"]], car: [["-", "M16 11v5M12 21h8"], ["b", b(14, 18, 4, 1.6)]],
  cross: [["d", "M4 27l3-3M25 24l3 3"]], book: [["-", "M6 22l6 1M20 23l6-1"], ["b", "M22 5h3v8l-1.500-1.500L22 13z"]], bed: [["b", "M14 17c4-2 9-2 15 1v3H14z"], ["-", "M8 14h4"]], cash: [["-", "M2 12h28M2 23h28"], ["m", o(7, 21, 1.5)]], praline: [["-", "M10 20v4M22 20v4"]], ring: [["w", "M14 3h3l-2 4z"], ["-", "M27 3l2-2M29 7h2M24 0v1"]],
  lamp: [["-", "M8 13h16M11 7l-1 4"], ["b", o(22, 22, 1.2)]], flower: [["d", "M18 24c4-1 6-3 6-6-4 0-6 2-6 6z"], ["-", "M16 9.500v3M14.500 11h3"]], bike: [["-", "M8 14.500v13M1.500 21h13M24 14.500v13M17.500 21h13"], ["b", "M10 6h6v2h-6z"]], statue: [["-", "M9 28h14M15 12l1 6M18 12l-1 8"], ["m", o(21.5, 3, 1.3)]], castle: [["-", "M6 14h4M20 14h4M7 20h3M21 20h3M16 23v7"]],
  poppy: [["-", "M10 10c2 1 3 2 4 3M22 10l-4 3M15 24l-4-3"]], fountain: [["-", "M8 19c5 2 11 2 16 0M12 28h8M16 4v4M10 4l1 2M22 4l-1 2"]], meat: [["-", "M8 9h4M9 20l4-1"]], weights: [["-", "M6 10v12M25 10v12"]], cocktail: [["m", "M6 9h18l-9 8z"], ["b", o(15, 10, 1.4)]], music: [["-", "M10 12l17-3"]], fries: [["-", "M8 20l3 9M24 20l-3 9"]], pizza: [["b", o(16, 23, 1.6)], ["-", "M6 9c6-3 14-3 20 0"]], burger: [["m", "M5 16.500h22l-4 3-4-2-5 2-4-2z"]],
};
// flat shade along the lower right, flat shine along the upper left: two extra inks per shape, no gradient
const mix = (c, to, k) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(INKS[c].slice(i, i + 2), 16) * (1 - k) + to[(i - 1) / 2] * k).toString(16).padStart(2, "0")).join("");
const shape = (k) => ([c, d], i) => { const line = (w) => `<path d="${d}" fill="${c === "-" ? "none" : INKS[c]}" fill-rule="evenodd" stroke="#14243b" stroke-width="${w}"/>`; if (c === "-") return line(i >= A[k].length ? 1.1 : 1.6); const id = `c-${k}-${i}`;
  return `<clipPath id="${id}"><path d="${d}" clip-rule="evenodd"/></clipPath><path d="${d}" fill="${INKS[c]}" fill-rule="evenodd"/><g clip-path="url(#${id})" fill="none"><path d="${d}" stroke="${mix(c, [20, 36, 59], 0.3)}" stroke-width="4" transform="translate(-.9 -.9)"/><path d="${d}" stroke="${INKS[c]}" stroke-width="3.400" transform="translate(1.700 1.700)"/><path d="${d}" stroke="${mix(c, [255, 255, 255], 0.55)}" stroke-width="1" transform="translate(1.500 1.500)"/></g><path d="${d}" fill="none" stroke="#14243b" stroke-width="${i >= A[k].length ? 1 : 1.6}"/>`; };
const svgOf = (k) => `<g stroke-linejoin="round" stroke-linecap="round">${[...A[k], ...(MORE[k] || [])].map(shape(k)).join("")}</g>`;
/** The drawing as a sticker: a paper edge around the outside, then the inks. */
export const ICON = Object.fromEntries(Object.keys(A).map((k) => [k, `<g fill="#fffaf0" stroke="#fffaf0" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round">${A[k].map(([c, d]) => `<path d="${d}"${c === "-" ? ' fill="none"' : ""}/>`).join("")}</g>${svgOf(k)}`]));
export const LABEL = { ramen: "Ramen & noodles", rice: "Asian kitchen", poke: "Poke bowls", sushi: "Sushi", curry: "Curry", pasta: "Italian", pizza: "Pizza", burger: "Burgers", chicken: "Fried chicken", fries: "Fries", kebab: "Kebab", taco: "Tacos", falafel: "Falafel", korean: "Korean barbecue", steak: "Grill", breakfast: "Breakfast & brunch", sandwich: "Sandwiches", fishfood: "Fish dishes", plate: "Meals", bread: "Bread & pastry", cake: "Cake", icecream: "Ice cream", coffee: "Coffee", beans: "Coffee beans", cat: "Coffee with cats", tshirt: "Clothes", sneaker: "Shoes & sportswear", bag: "Designer fashion", lingerie: "Lingerie", perfume: "Perfume", lipstick: "Make-up", book: "Books", paper: "Papers & snacks", bear: "Toys", brick: "Building bricks", pad: "Games", comic: "Comics", cards: "Cards & board games", phone: "Electronics", tools: "Tools & DIY", home: "Things for the home", leaf: "Health food", fish: "Fresh fish", meat: "Butcher", wine: "Wine & spirits", ring: "Jewellery", cart: "Groceries", drug: "Care & drugstore", night: "Late-night drinks & snacks", mall: "Many shops in one", stall: "Market stalls", hanger: "Second-hand", skate: "Skateboards", church: "Church", cathedral: "Cathedral", mosque: "Mosque", synagogue: "Synagogue", temple: "Temple", pagoda: "Buddhist temple", orthodox: "Orthodox church", statue: "Statue", bridge: "Bridge", castle: "Castle or fort", tower: "Tower", poppy: "War memorial", museum: "Museum", painting: "Art", camera: "Photography", ship: "Ships & harbour", wheel: "Big wheel", fountain: "Fountain", grave: "Cemetery", hall: "Historic building", stadium: "Stadium", beer: "Beer", cocktail: "Cocktails", disco: "Dancing", film: "Films", music: "Live music", tree: "Green & walks", flower: "Gardens & flowers", play: "Playground", giraffe: "Animals", rod: "Fishing", swim: "Swimming", basket: "Basketball", football: "Football", cricket: "Cricket", weights: "Outdoor gym", train: "Trains", plane: "Flights", car: "Car park", bike: "Bike parking", cash: "Cash", cross: "Medicine", hospital: "Hospital care", badge: "Police", toilet: "Toilet", bed: "Rooms" };

Object.assign(LABEL, { gate: "Pagoda Gate", lantern: "Chinatown", menorah: "Jewish quarter", teapot: "Moroccan and Turkish shops", drum: "African quarter", rowhouse: "Old quarter", mussels: "Belgian kitchen", cloche: "French kitchen", olives: "Mediterranean kitchen", tajine: "African kitchen", praline: "Chocolate", lamp: "Furniture and interior", sailboat: "Marina", seesaw: "Playground", cheese: "Cheese and delicatessen", bus: "Bus, tram and metro", takeout: "Chinese kitchen", wok: "Thai kitchen", tapas: "Spanish kitchen", scissors: "Hairdresser", glasses: "Glasses", apple: "Fruit and vegetables", whistle: "Sports gear", guitar: "Music and instruments", paw: "Everything for pets", gift: "Gifts", vase: "Antiques", spool: "Fabric and yarn", needle: "Tattoos", spray: "Street art", binoculars: "Viewpoint", mask: "Theatre", keg: "Brewery", key: "Escape room", duck: "Nature reserve", bone: "Dog park", racket: "Tennis and padel", peak: "Climbing", pump: "Fuel station", plug: "Charging point", piggy: "Bank", letter: "Post", flame: "Fire station", vet: "Vet", washer: "Laundrette", cap: "University", info: "Visitor information", bookbox: "Book swap" });
const BY_CAT = { church: "church", cathedral: "cathedral", orthodox: "orthodox", mosque: "mosque", synagogue: "synagogue", temple: "temple", pagoda: "pagoda", pizza: "pizza", chinese: "takeout", thai: "wok", vietnamese: "ramen", tapas: "tapas", frituur: "fries", icecream: "icecream", shoes: "sneaker", hair: "scissors", beauty: "lipstick", optician: "glasses", butcher: "meat", drinks: "wine", produce: "apple", toys: "bear", sportshop: "whistle", music: "guitar", pets: "paw", gifts: "gift", antiques: "vase", press: "paper", phones: "phone", fabric: "spool", tattoo: "needle", statue: "statue", memorial: "poppy", castle: "castle", fountain: "fountain", streetart: "spray", viewpoint: "binoculars", townhall: "hall", theatre: "mask", brewery: "keg", escape: "key", nature: "duck", garden: "flower", dogs: "bone", football: "football", tennis: "racket", climbing: "peak", bikeshare: "bike", fuel: "pump", charging: "plug", ferry: "ship", bank: "piggy", post: "letter", fire: "flame", vet: "vet", laundry: "washer", university: "cap", info: "info", bookbox: "bookbox", quarter: "rowhouse", belgian: "mussels", french: "cloche", italian: "pasta", mediterranean: "olives", asian: "rice", japanese: "sushi", indian: "curry", mezze: "falafel", latin: "taco", african: "tajine", grill: "steak", seafood: "fishfood", veggie: "leaf", burger: "burger", deli: "cheese", chocolate: "praline", interior: "lamp", flowers: "flower", bikes: "bike", gallery: "painting", play: "seesaw", skatepark: "skate", marina: "sailboat", gym: "weights", restaurant: "plate", lunch: "sandwich", fastfood: "burger", kebab: "kebab", bakery: "bread", coffeeshop: "coffee", coffeestore: "beans", shop: "home", clothing: "tshirt", designer: "bag", thrift: "hanger", electronics: "phone", nerd: "bear", diamond: "ring", bookstore: "book", hardware: "tools", kruidvat: "drug", supermarket: "cart", nightshop: "night", market: "stall", mall: "mall", monument: "hall", museum: "museum", fort: "castle", cemetery: "grave", worship: "cathedral", bar: "beer", club: "disco", cinema: "film", concert: "music", park: "tree", zoo: "giraffe", fishing: "rod", pool: "swim", sport: "football", train: "train", airport: "plane", parking: "car", atm: "cash", pharmacy: "cross", hospital: "hospital", police: "badge", library: "book", restroom: "toilet", hotel: "bed" };
// [words in the name or the OpenStreetMap tags, drawing]; the first match within the group wins
const FOOD = [[/ramen|noodle|malatang|yangguofu|takumi|umamido|phở|\bpho\b|soba|udon/, "ramen"], [/sushi/, "sushi"], [/pok[eé]/, "poke"], [/korean|seoul|gyojasang|soju/, "korean"], [/falafel|beastie/, "falafel"], [/kebab|d[öo]ner|shawarma|shoarma/, "kebab"], [/pizza/, "pizza"], [/taco|burrito|mexican|señor/, "taco"], [/kfc|chicken|chick/, "chicken"], [/frit|frietuur|patate|chips/, "fries"], [/burger|mcdonald|five guys|quick|smash/, "burger"], [/curry|indian|masala|nepal|eritrean|ethiopian/, "curry"], [/ital|pasta|amùri|spritz|kalura/, "pasta"], [/steak|grill|barbecue|smoke|meat|vlees|konya/, "steak"], [/seafood|fish/, "fishfood"], [/chinese|japanese|thai|vietnam|asian|wok|satay|indones|uyghur|bai wei|fang|mei jie|banh mi|dadawan/, "rice"], [/breakfast|brunch/, "breakfast"], [/ice_cream|ijs|cremerie|gelato/, "icecream"], [/sandwich|broodje|subway|panos|bagel/, "sandwich"]];
const SHOP = [[/perfum|parfum|douglas|ici paris|rituals/, "perfume"], [/cosmetic|beauty|kiko|lauder/, "lipstick"], [/lego/, "brick"], [/book|boek/, "book"], [/seafood|vishande|\bfish\b|dagim/, "fish"], [/butcher|beenhouwer|bassar|moszkowitz/, "meat"], [/wine|whisk|feldman/, "wine"], [/shoes|schoe|decathlon/, "sneaker"], [/skate|lockwood/, "skate"], [/holland & barrett|health|smart/, "leaf"], [/etos|chemist/, "drug"]];
const RULES = {
  quarter: [[/china/, "lantern"], [/joodse/, "menorah"], [/diamant/, "ring"], [/matong/, "drum"], [/turnhoutsebaan|handelsstraat|brabantstraat|anatoli|driekoningen|sleepstraat/, "teapot"]], italian: [[/pizz/, "pizza"]], asian: [[/ramen|noodle|phở|\bpho\b|vietnam/, "ramen"], [/korean/, "korean"], [/pok[eé]/, "poke"]], japanese: [[/ramen|udon|soba/, "ramen"]], deli: [[/butcher|slager|beenhouwer|boucherie|keurslager/, "meat"], [/seafood|vishandel|poissonn/, "fish"], [/wine|wijn|alcohol|whisk|\bvins?\b/, "wine"]],
  restaurant: FOOD, lunch: [...FOOD, [/wasbar|cafe|café|bar|pub|foley/, "breakfast"], [/standbeeld/, "statue"]], fastfood: FOOD, kebab: [[/bakery/, "bread"]], bakery: [[/pastry|patisserie|confection|gottesfeld/, "cake"], [/panos|sandwich|broodje/, "sandwich"]], coffeeshop: [[/katt?en|\bcat ?caf|de kat|katmosfeer/, "cat"], [/brunch|eatery|kitchen/, "breakfast"], [/roaster/, "beans"]], coffeestore: [[/rush rush/, "coffee"]],
  shop: SHOP, clothing: [[/hunkem|calzedonia|lingerie|underwear/, "lingerie"], [/nike|adidas|foot ?locker|footasylum|courir|snipes|jd |new balance|sports direct|torfs|haren|scapino|shoes/, "sneaker"]], designer: [[/beauty|fragrance|parfum|lauder/, "perfume"], [/slaets|jewel/, "ring"], [/mephisto|shoes/, "sneaker"]], nerd: [[/comic|strip|collectable/, "comic"], [/outpost|gamealot|spelgezel|vault|labyrinth|nendo|trading/, "cards"], [/gameforce|video_games/, "pad"]], nightshop: [[/press|pers|krant|dagblad|newsagent|paper|kiosk/, "paper"]], supermarket: [], hardware: [],
  monument: [[/pagodepoort/, "gate"], [/memorial|oorlog|gesneuvelden|gedeporteerde|herdenking|victims|cromwell|war_memorial/, "poppy"], [/church|kerk|cathedral|kathedra|cathédrale|église|abbey|abdij|minster|basilic|basiliek|dom\b|chapel/, "church"], [/bridge|brug\b|\bpont\b|brücke|draakplaats/, "bridge"], [/wheel/, "wheel"], [/fontein|fountain|fontaine|pis$|put quinten/, "fountain"], [/stadium|stadion/, "stadium"], [/lichtschip|loodswezen|droogdok|haven/, "ship"], [/castle|kasteel|château|steen$|palace|paleis|palais|stadswal|citadel/, "castle"], [/schouwburg|theat|opera/, "music"], [/tower|toren|\btour\b|belfry|belfort|beffroi|turm/, "tower"], [/mural|blob|flying pins|dulle griet/, "painting"], [/statue|standbeeld|beeld|sculpt|monument|bust|patrasche|mano|atlas|leopold|artevelde|brabo|people|artwork|lantaarn/, "statue"], [/laan|park/, "tree"]],
  museum: [[/photo|fomu/, "camera"], [/fashion|momu/, "bag"], [/diamant|diva/, "ring"], [/football/, "football"], [/red star|\bships?\b|maritime|scheepvaart|aan de stroom|haven/, "ship"], [/chocol/, "cake"], [/breendonk|dossin|war\b|oorlog/, "poppy"], [/cathedral/, "church"], [/stampe|aviation|luchtvaart/, "plane"], [/art\b|kunst|arts|rubens|schilder|abbemuseum|bergh|reede|mieghem|rockox|middelheim|gallery|galler|louvre|prado|uffizi/, "painting"]],
  park: [[/tuin|garden|plantentuin|botan|arboret|pinetum|rose/, "flower"], [/speel|jeux|play/, "play"], [/statue/, "statue"], [/bridge/, "bridge"]], sport: [[/basket/, "basket"], [/skate/, "skate"], [/calisthen|gym/, "weights"], [/cricket/, "cricket"], [/stadi|arena/, "stadium"]], bar: [[/cocktail|speakeasy|skybar|lounge|little one|mannequin|nine/, "cocktail"], [/koffie/, "coffee"], [/picture house/, "beer"]], club: [[/trix|kavka|muze|music_venue|live/, "music"]], parking: [[/fiets|bicycle|bike/, "bike"]], diamond: [], zoo: [], fort: [[/vleermui|natuur/, "tree"]], library: [], market: [[/plein$/, "stall"]],
};
/** The drawing that says best what this place offers. cat = the category the visitor is looking at, if any. */
export function offerOf(p, cat = p.cats[0]) {
  const t = p.tags || {};
  if (t.faith && (cat === "worship" || cat === "monument" || cat === "museum") && LABEL[t.faith]) return t.faith;
  const text = `${p.name} ${Object.entries(t).filter(([k]) => ["cuisine", "shop", "sport", "clothes", "memorial", "artwork_type", "museum", "amenity", "leisure", "kind"].includes(k)).map((x) => x[1]).join(" ")} ${p.types || ""}`.toLowerCase();
  return (RULES[cat] || []).find(([re]) => re.test(text))?.[1] || BY_CAT[cat] || "hall";
}
const YES = { takeaway: "Takeaway", delivery: "Delivery", outdoor_seating: "Outdoor seating", wheelchair: "Wheelchair access" };
/** Short facts for the ticket, from OpenStreetMap. */
export function facts(p) {
  const t = p.tags || {}, out = [];
  if (t.cuisine) out.push(...t.cuisine.split(/[;,]/).slice(0, 4).map((x) => x.trim().replace(/_/g, " ")).filter(Boolean).map((x) => x[0].toUpperCase() + x.slice(1)));
  for (const [k, v] of Object.entries(YES)) if (t[k] === "yes" || t[k] === "only") out.push(v);
  if (["wlan", "yes", "wifi"].includes(t.internet_access)) out.push("Wi-Fi");
  if (t.fee === "no") out.push("Free"); if (t.fee === "yes") out.push("Paid entry");
  return [...new Set(out)];
}
