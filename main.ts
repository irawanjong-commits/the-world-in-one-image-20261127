// The World in One Image — Friday 27 November 2026
// A Swiss / International Typographic Style front page drawn entirely by
// this program: own rasterizer, hand-authored 5x7 bitmap font, strict
// grid, black ink + one red accent on off-white paper, deterministic
// PNG encoder. Node 22, standard library only, no network.
// Two runs write the same bytes.

import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const W = 1024;
const H = 1024;

type RGB = [number, number, number];
const PAPER: RGB = [243, 240, 233];
const INK: RGB = [18, 18, 18];
const RED: RGB = [214, 26, 34];
const GREY: RGB = [108, 106, 99];
const LIGHT: RGB = [228, 225, 215];
const WHITE: RGB = [250, 249, 246];

const fb = new Uint8Array(W * H * 3);
for (let i = 0; i < W * H; i++) {
  fb[i * 3] = PAPER[0];
  fb[i * 3 + 1] = PAPER[1];
  fb[i * 3 + 2] = PAPER[2];
}

function setPx(x: number, y: number, c: RGB): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  fb[i] = c[0];
  fb[i + 1] = c[1];
  fb[i + 2] = c[2];
}

function rect(x: number, y: number, w: number, h: number, c: RGB): void {
  for (let yy = y; yy < y + h; yy++)
    for (let xx = x; xx < x + w; xx++) setPx(xx, yy, c);
}

function hline(x: number, y: number, w: number, c: RGB, t = 2): void {
  rect(x, y, w, t, c);
}

function vline(x: number, y: number, h: number, c: RGB, t = 2): void {
  rect(x, y, t, h, c);
}

function line(x0: number, y0: number, x1: number, y1: number, c: RGB, t = 2): void {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const steps = Math.max(Math.abs(dx), Math.abs(dy), 1);
  for (let s = 0; s <= steps; s++) {
    const x = Math.round(x0 + (dx * s) / steps);
    const y = Math.round(y0 + (dy * s) / steps);
    rect(x - (t >> 1), y - (t >> 1), t, t, c);
  }
}

function circle(cx: number, cy: number, r: number, c: RGB, t = 3): void {
  for (let a = 0; a < 360; a += 1) {
    const rad = (a * Math.PI) / 180;
    const x = Math.round(cx + r * Math.cos(rad));
    const y = Math.round(cy + r * Math.sin(rad));
    rect(x - (t >> 1), y - (t >> 1), t, t, c);
  }
}

// ---- hand-authored 5x7 bitmap font -------------------------------------
const GLYPHS: Record<string, string[]> = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  C: [".####", "#....", "#....", "#....", "#....", "#....", ".####"],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  G: [".####", "#....", "#....", "#.###", "#...#", "#...#", ".###."],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: [".###.", "..#..", "..#..", "..#..", "..#..", "..#..", ".###."],
  J: ["..###", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  N: ["#...#", "##..#", "##..#", "#.#.#", "#..##", "#..##", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
  X: ["#...#", ".#.#.", "..#..", "..#..", "..#..", ".#.#.", "#...#"],
  Y: ["#...#", ".#.#.", "..#..", "..#..", "..#..", "..#..", "..#.."],
  Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
  "0": [".###.", "#..##", "#.#.#", "##..#", "#...#", "#...#", ".###."],
  "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  "2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  "3": ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
  "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  "5": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  "6": [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
  "7": ["#####", "....#", "...#.", "..#..", "..#..", "..#..", "..#.."],
  "8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  "9": [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
  " ": [".....", ".....", ".....", ".....", ".....", ".....", "....."],
  ".": [".....", ".....", ".....", ".....", ".....", ".##..", ".##.."],
  ",": [".....", ".....", ".....", ".....", ".##..", ".##..", ".#..."],
  ":": [".....", ".##..", ".##..", ".....", ".##..", ".##..", "....."],
  ";": [".....", ".##..", ".##..", ".....", ".##..", ".##..", ".#..."],
  "'": ["..#..", "..#..", "..#..", ".....", ".....", ".....", "....."],
  "-": [".....", ".....", ".....", "#####", ".....", ".....", "....."],
  "+": [".....", "..#..", "..#..", "#####", "..#..", "..#..", "....."],
  "%": ["##..#", "##.#.", "....#", "...#.", "..#..", ".#...", "#..##"],
  "$": ["..#..", ".####", "#.#..", ".###.", "..#.#", "####.", "..#.."],
  "/": ["....#", "....#", "...#.", "..#..", ".#...", "#....", "#...."],
  "(": ["...##", "..#..", ".#...", ".#...", ".#...", "..#..", "...##"],
  ")": ["##...", "..#..", "...#.", "...#.", "...#.", "..#..", "##..."],
  "!": ["..#..", "..#..", "..#..", "..#..", "..#..", ".....", "..#.."],
  "?": [".###.", "#...#", "....#", "...#.", "..#..", ".....", "..#.."],
  "&": [".##..", "#..#.", "#.#..", ".#...", "#.#.#", "#..#.", ".#.#."],
  "*": [".....", "#.#.#", ".###.", "#####", ".###.", "#.#.#", "....."],
};

function textWidth(s: string, scale: number): number {
  return s.length * 6 * scale - scale;
}

function text(x: number, y: number, s: string, scale: number, c: RGB): void {
  let cx = x;
  for (const ch of s.toUpperCase()) {
    const g = GLYPHS[ch] ?? GLYPHS[" "];
    for (let row = 0; row < 7; row++)
      for (let col = 0; col < 5; col++)
        if (g[row][col] === "#")
          rect(cx + col * scale, y + row * scale, scale, scale, c);
    cx += 6 * scale;
  }
}

function textRight(xRight: number, y: number, s: string, scale: number, c: RGB): void {
  text(xRight - textWidth(s, scale), y, s, scale, c);
}

function wrap(s: string, maxChars: number): string[] {
  const words = s.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if (cur === "") cur = w;
    else if ((cur + " " + w).length <= maxChars) cur += " " + w;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function body(x: number, y: number, s: string, maxChars: number, scale: number, c: RGB, lh: number): number {
  const ls = wrap(s, maxChars);
  ls.forEach((l, i) => text(x, y + i * lh, l, scale, c));
  return y + ls.length * lh;
}

// ---- page geometry ------------------------------------------------------
const MX = 48; // left margin
const RX = W - 48; // right edge of content (976)
const CW = RX - MX; // 928

// top kicker row
hline(MX, 36, CW, INK, 3);
text(MX, 48, "WORLD NEWS - ONE PAGE - ONE DAY", 2, INK);
textRight(RX, 48, "VOL. I - NO. 5", 2, GREY);
hline(MX, 70, CW, INK, 1);

// masthead
rect(MX, 92, 26, 26, RED);
text(MX + 44, 84, "THE GRID", 9, INK);
textRight(RX, 92, "THE INTERNATIONAL", 3, INK);
textRight(RX, 122, "NEWS SHEET", 3, INK);
textRight(RX, 152, "ZURICH - JAKARTA - NEW YORK", 2, GREY);

// date band (black)
rect(MX, 196, CW, 44, INK);
text(MX + 16, 208, "FRIDAY 27 NOVEMBER 2026", 3, WHITE);
textRight(RX - 16, 214, "TECH - GULF - MARKETS - MACRO", 2, RED);

// ---- lead story ---------------------------------------------------------
const LY = 262;
text(MX, LY, "TECHNOLOGY - EXPORT CONTROLS", 2, RED);
text(MX, LY + 26, "NVIDIA HALTS AI", 5, INK);
text(MX, LY + 68, "SERVER SHIPMENTS", 5, INK);
text(MX, LY + 110, "TO SOUTHEAST ASIA", 5, INK);
text(MX, LY + 164, "US LICENCE RULE SHUTS THE CHINA BACK DOOR", 2, INK);
body(
  MX,
  LY + 190,
  "NVIDIA HAS TOLD PARTNERS DELL AND SUPER MICRO TO STOP SHIPPING AI " +
    "SERVERS TO MALAYSIA, SINGAPORE, THAILAND AND INDONESIA, THE FT " +
    "REPORTED, AS WASHINGTON CLOSES THE LOOPHOLE THAT LET CHINESE FIRMS " +
    "RENT ADVANCED US CHIPS ABROAD. A COMMERCE RULE IN FORCE SINCE " +
    "19 NOVEMBER REQUIRES A LICENCE FOR ADVANCED CHIP EXPORTS TO THE " +
    "FOUR COUNTRIES AND BRAZIL.",
  46,
  2,
  INK,
  17
);

// lead visual: the licence wall (schematic)
const VX = 636;
const VW = RX - VX; // 340
vline(VX - 18, LY, 330, INK, 1);
text(VX, LY, "THE LICENCE WALL", 2, INK);
hline(VX, LY + 20, VW, RED, 3);
// server rack
rect(VX + 8, LY + 36, 120, 92, INK);
for (let i = 0; i < 4; i++) {
  rect(VX + 18, LY + 46 + i * 20, 100, 12, PAPER);
  rect(VX + 24, LY + 49 + i * 20, 8, 6, RED);
}
text(VX + 8, LY + 136, "AI SERVERS", 2, INK);
// blocked arrow + halt sign
line(VX + 140, LY + 82, VX + 196, LY + 82, INK, 4);
circle(VX + 232, LY + 82, 30, RED, 5);
line(VX + 211, LY + 103, VX + 253, LY + 61, RED, 5);
text(VX + 196, LY + 122, "HALTED", 2, RED);
// destination chips 2x2
const chips: Array<[string, string]> = [
  ["MALAYSIA", "LICENCE"],
  ["SINGAPORE", "LICENCE"],
  ["THAILAND", "LICENCE"],
  ["INDONESIA", "LICENCE"],
];
chips.forEach(([name, tag], i) => {
  const cx = VX + (i % 2) * 172;
  const cy = LY + 168 + Math.floor(i / 2) * 58;
  rect(cx, cy, 160, 48, LIGHT);
  hline(cx, cy, 160, INK, 2);
  text(cx + 10, cy + 8, name, 2, INK);
  text(cx + 10, cy + 28, tag, 2, RED);
});
text(VX, LY + 288, "+ BRAZIL ALSO LISTED BY BIS", 2, GREY);
text(VX, LY + 306, "+ MEGASPEED ON US ENTITY LIST", 2, GREY);

hline(MX, 604, CW, INK, 3);

// ---- second row: three columns ------------------------------------------
const CY0 = 626;
const C1 = MX; // oil:   48..360
const C2 = 384; // board: 384..664
const C3 = 688; // macro: 688..976

// OIL
text(C1, CY0, "ENERGY - GULF", 2, RED);
text(C1, CY0 + 22, "BRENT TOPS $96", 3, INK);
text(C1, CY0 + 48, "AS REFINERIES BURN", 3, INK);
// 3-session bar chart: MON 89.37 / THU 96.57 / FRI 96.19
const bars: Array<[string, number]> = [
  ["MON", 89.37],
  ["THU", 96.57],
  ["FRI", 96.19],
];
bars.forEach(([d, v], i) => {
  const bx = C1 + 6 + i * 100;
  const bh = Math.round((v - 84) * 4.5);
  rect(bx, CY0 + 152 - bh, 56, bh, i === 1 ? RED : INK);
  text(bx + 2, CY0 + 132 - bh, v.toFixed(2), 2, INK);
  text(bx + 8, CY0 + 158, d, 2, GREY);
});
hline(C1, CY0 + 152, 300, INK, 2);
body(
  C1,
  CY0 + 178,
  "A PROJECTILE STRUCK ARAMCO'S JAZAN REFINERY (400,000 B/D), " +
    "KILLING A WORKER; PART HALTED. HOUTHIS CLAIMED RAS TANURA " +
    "- 4 DRONES DOWNED.",
  26,
  2,
  INK,
  15
);

// MARKETS BOARD
rect(C2, CY0, 280, 268, LIGHT);
text(C2 + 14, CY0 + 12, "THE BOARD", 2, INK);
textRight(C2 + 266, CY0 + 12, "THU/FRI", 2, RED);
hline(C2 + 14, CY0 + 32, 252, INK, 2);
const rows: Array<[string, string, RGB]> = [
  ["S&P 500 FUT", "+0.67%", INK],
  ["KOSPI THU", "+1.88%", INK],
  ["NIKKEI THU", "+1.85%", INK],
  ["TAIEX THU", "+3.05%", INK],
  ["BRENT FRI", "$96.19", RED],
  ["BRENT SETTLE", "$96.57", INK],
  ["WTI LATE THU", "$84.84", INK],
  ["NVDA WED", "149.30 -3.9%", RED],
  ["GOLD", "UNDER $3,600", INK],
];
rows.forEach(([a, b, c], i) => {
  const ry = CY0 + 46 + i * 24;
  text(C2 + 14, ry, a, 2, INK);
  textRight(C2 + 266, ry, b, 2, c);
});

// MACRO + TRADE
text(C3, CY0, "MACRO - CENTRAL BANKS", 2, RED);
text(C3, CY0 + 22, "ECB EYES ANOTHER", 3, INK);
text(C3, CY0 + 48, "RATE HIKE", 3, INK);
body(
  C3,
  CY0 + 80,
  "ECB MINUTES SHOWED RATE-SETTERS SEEING NEED FOR ANOTHER HIKE " +
    "UNLESS INFLATION IMPROVES MARKEDLY. THE BANK OF ENGLAND WARNED " +
    "THE SCALE OF AI FINANCING THREATENS STABILITY. SEOUL RESUMED " +
    "HIKES ON THE AI BOOM. US Q3 GDP +4.3%, CORE PCE +3.3% Y/Y.",
  24,
  2,
  INK,
  16
);

vline(C2 - 14, CY0, 268, INK, 1);
vline(C3 - 14, CY0, 268, INK, 1);

// ---- briefs ticker --------------------------------------------------------
const TY = 904;
rect(MX, TY, CW, 74, INK);
text(MX + 14, TY + 8, "WORLD BRIEFS", 2, RED);
text(
  MX + 14,
  TY + 26,
  "SPACEX CLEARED FOR 1M DATA-CENTRE SATELLITES * OPEC+ MEETS SUNDAY",
  2,
  WHITE
);
text(
  MX + 14,
  TY + 42,
  "IRAN DRONE KILLS TWO ITALIANS IN KUWAIT * KIOXIA JUMPS ON NVIDIA PACT",
  2,
  WHITE
);
text(
  MX + 14,
  TY + 58,
  "IRAN SAYS TANKERS HIT MINES IN HORMUZ * CHINA WARNS ON US TARIFFS",
  2,
  WHITE
);
hline(MX, 986, CW, INK, 1);
text(MX, 993, "DRAWN BY PROGRAM - SOURCES: REUTERS, FT, US COMMERCE DEPT (BIS)", 2, GREY);
textRight(RX, 993, "27.11.2026", 2, GREY);

// ---- PNG encode -----------------------------------------------------------
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++)
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  const crcData = new Uint8Array(4 + data.length);
  for (let i = 0; i < 4; i++) crcData[i] = type.charCodeAt(i);
  crcData.set(data, 4);
  dv.setUint32(8 + data.length, crc32(crcData));
  return out;
}

function encodePNG(): Uint8Array {
  const raw = new Uint8Array(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    raw.set(fb.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const ihdr = new Uint8Array(13);
  const dv = new DataView(ihdr.buffer);
  dv.setUint32(0, W);
  dv.setUint32(4, H);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type RGB
  const parts = [
    new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", new Uint8Array(0)),
  ];
  const total = parts.reduce((a, p) => a + p.length, 0);
  const out = new Uint8Array(total);
  let off = 0;
  for (const p of parts) {
    out.set(p, off);
    off += p.length;
  }
  return out;
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), encodePNG());
