// news-image-20261204: one image summing up the world's news of
// Friday 4 December 2026. A newspaper front page drawn by the program
// itself: a 5x7 bitmap font and a PNG encoder written with Node's
// standard library only. No network, no randomness, no clock: every
// run writes the same bytes.
//
// Run:  node main.ts        (writes /output/entry.png, or
//          $MAKEFUN_OUTPUT_DIR/entry.png when that is set)

import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const W = 1024;
const H = 1024;

// ---- colours -------------------------------------------------------
const PAPER: [number, number, number] = [247, 242, 231];
const INK: [number, number, number] = [26, 26, 26];
const RED: [number, number, number] = [176, 42, 32];
const BLUE: [number, number, number] = [31, 68, 120];
const GOLD: [number, number, number] = [176, 132, 32];
const GREEN: [number, number, number] = [46, 110, 62];
const GREY: [number, number, number] = [120, 116, 108];

// ---- 5x7 bitmap font ----------------------------------------------
// Each glyph is 7 rows of 5 characters; '#' is a set pixel.
const FONT: Record<string, string[]> = {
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
  N: ["#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
  X: ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
  Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
  Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
  "0": [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
  "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  "2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  "3": ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
  "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  "5": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  "6": [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
  "7": ["#####", "....#", "...#.", "...#.", "..#..", "..#..", "..#.."],
  "8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  "9": [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
  " ": [".....", ".....", ".....", ".....", ".....", ".....", "....."],
  ".": [".....", ".....", ".....", ".....", ".....", ".##..", ".##.."],
  ",": [".....", ".....", ".....", ".....", ".##..", ".##..", ".#..."],
  ":": [".....", ".##..", ".##..", ".....", ".##..", ".##..", "....."],
  ";": [".....", ".##..", ".##..", ".....", ".##..", ".##..", ".#..."],
  "'": ["..#..", "..#..", ".#...", ".....", ".....", ".....", "....."],
  "-": [".....", ".....", ".....", "#####", ".....", ".....", "....."],
  "(": ["...#.", "..#..", ".#...", ".#...", ".#...", "..#..", "...#."],
  ")": [".#...", "..#..", "...#.", "...#.", "...#.", "..#..", ".#..."],
  "/": ["....#", "...#.", "...#.", "..#..", ".#...", ".#...", "#...."],
  "%": ["#...#", "#..#.", ".#...", "..#..", "...#.", ".#..#", "#...#"],
  "!": ["..#..", "..#..", "..#..", "..#..", "..#..", ".....", "..#.."],
  "?": [".###.", "#...#", "....#", "...#.", "..#..", ".....", "..#.."],
  "&": [".##..", "#..#.", "#.#..", ".#...", "#.#.#", "#..#.", ".##.#"],
  $: ["..#..", ".####", "#.#.#", ".###.", "..#.#", "####.", "..#.."],
  '"': [".#.#.", ".#.#.", ".....", ".....", ".....", ".....", "....."],
  "*": [".....", ".#.#.", "..#..", "#####", "..#..", ".#.#.", "....."],
  "+": [".....", "..#..", "..#..", "#####", "..#..", "..#..", "....."],
  "=": [".....", ".....", "#####", ".....", "#####", ".....", "....."],
  _: [".....", ".....", ".....", ".....", ".....", ".....", "#####"],
  "[": [".###.", ".#...", ".#...", ".#...", ".#...", ".#...", ".###."],
  "]": [".###.", "...#.", "...#.", "...#.", "...#.", "...#.", ".###."],
};

// ---- canvas --------------------------------------------------------
const px = new Uint8Array(W * H * 3);
function fillAll(c: [number, number, number]): void {
  for (let i = 0; i < W * H; i++) {
    px[i * 3] = c[0];
    px[i * 3 + 1] = c[1];
    px[i * 3 + 2] = c[2];
  }
}
function setPixel(x: number, y: number, c: [number, number, number]): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0];
  px[i + 1] = c[1];
  px[i + 2] = c[2];
}
function fillRect(x: number, y: number, w: number, h: number, c: [number, number, number]): void {
  for (let yy = y; yy < y + h; yy++) {
    for (let xx = x; xx < x + w; xx++) setPixel(xx, yy, c);
  }
}
function drawLine(x0: number, y0: number, x1: number, y1: number, c: [number, number, number]): void {
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  let x = x0;
  let y = y0;
  for (;;) {
    setPixel(x, y, c);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
  }
}
function fillCircle(cx: number, cy: number, r: number, c: [number, number, number]): void {
  for (let y = cy - r; y <= cy + r; y++) {
    for (let x = cx - r; x <= cx + r; x++) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= r * r) setPixel(x, y, c);
    }
  }
}
function drawCircle(cx: number, cy: number, r: number, c: [number, number, number]): void {
  for (let a = 0; a < 360; a += 1) {
    const rad = (a * Math.PI) / 180;
    setPixel(Math.round(cx + r * Math.cos(rad)), Math.round(cy + r * Math.sin(rad)), c);
  }
}

// ---- text ----------------------------------------------------------
const CHAR_W = 6; // 5 pixels + 1 spacing, at scale 1
function textWidth(s: string, scale: number): number {
  return s.length * CHAR_W * scale - scale;
}
function drawChar(ch: string, x: number, y: number, scale: number, c: [number, number, number]): void {
  // The font holds capitals only; lower-case text is set in capitals,
  // the way a newspaper sets its body copy here.
  const g = FONT[ch.toUpperCase()] ?? FONT["?"];
  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < 5; col++) {
      if (g[row][col] === "#") {
        fillRect(x + col * scale, y + row * scale, scale, scale, c);
      }
    }
  }
}
function drawText(s: string, x: number, y: number, scale: number, c: [number, number, number]): void {
  for (let i = 0; i < s.length; i++) {
    drawChar(s[i], x + i * CHAR_W * scale, y, scale, c);
  }
}
function drawTextCentred(s: string, cx: number, y: number, scale: number, c: [number, number, number]): void {
  drawText(s, cx - Math.floor(textWidth(s, scale) / 2), y, scale, c);
}
// Wrap plain text into lines that fit maxWidth, then draw them.
// Returns the y just below the last line.
function drawWrapped(
  s: string,
  x: number,
  y: number,
  maxWidth: number,
  scale: number,
  c: [number, number, number],
): number {
  const words = s.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur === "" ? w : cur + " " + w;
    if (textWidth(next, scale) <= maxWidth || cur === "") {
      cur = next;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur !== "") lines.push(cur);
  const lh = 9 * scale;
  for (let i = 0; i < lines.length; i++) {
    drawText(lines[i], x, y + i * lh, scale, c);
  }
  return y + lines.length * lh;
}

// ---- PNG encoder (RGB, filter 0, zlib) ----------------------------
const CRC_TABLE: number[] = (() => {
  const t: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t.push(c >>> 0);
  }
  return t;
})();
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}
function encodePNG(): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([sig, chunk("IHDR", ihdr), chunk("IDAT", idat), chunk("IEND", Buffer.alloc(0))]);
}

// ---- story pictograms (112 x 112 boxes) ---------------------------
function iconParliament(x: number, y: number): void {
  // A domed assembly building: dome, hall, columns, steps.
  fillRect(x + 8, y + 78, 96, 6, INK);
  fillRect(x + 14, y + 86, 84, 6, INK);
  fillRect(x + 20, y + 94, 72, 6, INK);
  fillRect(x + 16, y + 46, 80, 32, BLUE);
  fillCircle(x + 56, y + 46, 26, BLUE);
  fillRect(x + 30, y + 20, 52, 26, BLUE);
  fillRect(x + 53, y + 10, 6, 12, INK);
  fillCircle(x + 56, y + 10, 5, GOLD);
  for (const cx of [24, 40, 56, 72, 88]) {
    fillRect(x + cx - 2, y + 52, 4, 26, PAPER);
  }
  fillRect(x + 16, y + 44, 80, 4, GOLD);
}
function iconChart(x: number, y: number): void {
  // Bars falling left to right, with a % sign.
  const bars = [62, 52, 44, 34];
  for (let i = 0; i < 4; i++) {
    fillRect(x + 14 + i * 20, y + 96 - bars[i], 14, bars[i], i === 3 ? GREEN : BLUE);
  }
  drawLine(x + 10, y + 96, x + 100, y + 96, INK);
  drawLine(x + 14, y + 24, x + 92, y + 62, RED);
  drawLine(x + 92, y + 62, x + 80, y + 60, RED);
  drawLine(x + 92, y + 62, x + 90, y + 50, RED);
  drawText("%", x + 78, y + 8, 2, RED);
}
function iconQuake(x: number, y: number): void {
  // A cracked street and a leaning tower.
  fillRect(x + 20, y + 18, 26, 66, INK);
  fillRect(x + 20, y + 18, 26, 8, RED);
  drawLine(x + 58, y + 14, x + 70, y + 84, INK);
  fillRect(x + 62, y + 20, 16, 60, BLUE);
  for (let i = 0; i < 4; i++) fillRect(x + 60, y + 26 + i * 14, 20, 4, PAPER);
  drawLine(x + 8, y + 96, x + 30, y + 84, INK);
  drawLine(x + 30, y + 84, x + 48, y + 98, INK);
  drawLine(x + 48, y + 98, x + 66, y + 86, INK);
  drawLine(x + 66, y + 86, x + 84, y + 98, INK);
  drawLine(x + 84, y + 98, x + 104, y + 88, INK);
}
function iconFlood(x: number, y: number): void {
  // Waves over rooftops.
  fillRect(x + 22, y + 30, 68, 26, INK);
  drawLine(x + 22, y + 30, x + 56, y + 12, INK);
  drawLine(x + 90, y + 30, x + 56, y + 12, INK);
  fillRect(x + 48, y + 38, 16, 18, GOLD);
  for (let r = 0; r < 3; r++) {
    const wy = y + 62 + r * 12;
    for (let xx = x + 8; xx < x + 104; xx += 16) {
      drawLine(xx, wy, xx + 8, wy - 5, BLUE);
      drawLine(xx + 8, wy - 5, xx + 16, wy, BLUE);
    }
  }
}
function iconSun(x: number, y: number): void {
  // A blazing sun over the sea: El Nino heat.
  fillCircle(x + 56, y + 44, 26, GOLD);
  fillCircle(x + 56, y + 44, 18, RED);
  for (let a = 0; a < 8; a++) {
    const rad = (a * Math.PI) / 4;
    const x0 = x + 56 + Math.round(32 * Math.cos(rad));
    const y0 = y + 44 + Math.round(32 * Math.sin(rad));
    const x1 = x + 56 + Math.round(42 * Math.cos(rad));
    const y1 = y + 44 + Math.round(42 * Math.sin(rad));
    drawLine(x0, y0, x1, y1, GOLD);
  }
  for (let r = 0; r < 2; r++) {
    const wy = y + 86 + r * 10;
    for (let xx = x + 10; xx < x + 102; xx += 18) {
      drawLine(xx, wy, xx + 9, wy - 5, BLUE);
      drawLine(xx + 9, wy - 5, xx + 18, wy, BLUE);
    }
  }
}
function iconCoin(x: number, y: number): void {
  // A coin falling: a big W on a disc, arrow down.
  fillCircle(x + 48, y + 48, 34, GOLD);
  drawCircle(x + 48, y + 48, 34, INK);
  drawCircle(x + 48, y + 48, 26, INK);
  drawText("W", x + 36, y + 34, 3, INK);
  drawLine(x + 92, y + 14, x + 92, y + 66, RED);
  drawLine(x + 92, y + 66, x + 82, y + 54, RED);
  drawLine(x + 92, y + 66, x + 102, y + 54, RED);
  drawText("1c", x + 78, y + 76, 2, RED);
}

// ---- stories: Friday 4 December 2026 ------------------------------
// Six stories first reported on 4 December 2026, across regions and
// fields. Wording is plain and sticks to what was reported.
type Story = { kicker: string; head: string; body: string; icon: (x: number, y: number) => void };
const STORIES: Story[] = [
  {
    kicker: "INDIA",
    head: "INDIA PASSES WOMEN'S RESERVATION BILLS",
    body: "Parliament passes three bills on women's reservation and delimitation; the Rajya Sabha adjourns sine die.",
    icon: iconParliament,
  },
  {
    kicker: "EUROPE",
    head: "EUROZONE INFLATION EASES TO 3.7%",
    body: "Eurostat's flash estimate for November, down from 4.0% in October; markets price an ECB rate rise on 17 December.",
    icon: iconChart,
  },
  {
    kicker: "TURKEY",
    head: "QUAKE OF 5.5 STRIKES CORUM PROVINCE",
    body: "A magnitude 5.5 earthquake hits Turkey's central Corum province, the disaster management authority reports.",
    icon: iconQuake,
  },
  {
    kicker: "NEPAL",
    head: "NEPAL FLOOD TOLL RISES TO 5,366",
    body: "The disaster authority raises the August flood death toll; thousands missing were declared dead this week.",
    icon: iconFlood,
  },
  {
    kicker: "CLIMATE",
    head: "STRONGEST EL NINO ON RECORD TO PEAK",
    body: "The UN says the strongest El Nino ever recorded is set to peak in December and January.",
    icon: iconSun,
  },
  {
    kicker: "MARKETS",
    head: "TRUMP-BACKED TOKEN FALLS TO ONE CENT",
    body: "The World Liberty token is down over 60% in three days; Reuters puts investor losses near $1.84 billion.",
    icon: iconCoin,
  },
];

// ---- page ----------------------------------------------------------
function drawMasthead(): void {
  fillRect(0, 0, W, 4, RED);
  drawTextCentred("THE WORLD", W / 2, 26, 7, INK);
  fillRect(24, 108, W - 48, 3, INK);
  drawTextCentred("FRIDAY 4 DECEMBER 2026", W / 2, 122, 3, RED);
  fillRect(24, 152, W - 48, 6, INK);
  drawTextCentred("SIX STORIES FROM AROUND THE WORLD", W / 2, 168, 1, GREY);
}

function drawStory(s: Story, x: number, y: number, w: number, h: number): void {
  fillRect(x, y, w, 2, INK);
  const ix = x + 12;
  const iy = y + 18;
  // Thin frame around the pictogram, then the pictogram itself.
  for (let d = 0; d < 112; d++) {
    setPixel(ix + d, iy, INK);
    setPixel(ix + d, iy + 111, INK);
    setPixel(ix, iy + d, INK);
    setPixel(ix + 111, iy + d, INK);
  }
  s.icon(ix, iy);
  const tx = x + 140;
  const tw = w - 156;
  drawText(s.kicker, tx, y + 16, 1, RED);
  fillRect(tx, y + 26, textWidth(s.kicker, 1), 2, RED);
  const afterHead = drawWrapped(s.head, tx, y + 36, tw, 2, INK);
  drawWrapped(s.body, tx, afterHead + 8, tw, 1, INK);
  void h;
}

function main(): void {
  fillAll(PAPER);
  drawMasthead();
  const gx = 24;
  const gy = 196;
  const cw = 488;
  const ch = 258;
  const gapX = 16;
  const gapY = 14;
  for (let i = 0; i < STORIES.length; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    drawStory(STORIES[i], gx + col * (cw + gapX), gy + row * (ch + gapY), cw, ch);
  }
  const fy = gy + 3 * ch + 2 * gapY + 8;
  fillRect(24, fy, W - 48, 2, INK);
  drawTextCentred(
    "SOURCES: REUTERS, EUROSTAT, UNITED NATIONS, INDIA PARLIAMENT, TURKEY DISASTER AUTHORITY",
    W / 2,
    fy + 10,
    1,
    GREY,
  );
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const png = encodePNG();
  writeFileSync(join(outDir, "entry.png"), png);
  console.log(`wrote ${join(outDir, "entry.png")} ${png.length} bytes ${W}x${H}`);
}

main();
