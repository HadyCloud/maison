/**
 * QR code of the menu, `pnpm assets:qr`. Everything is drawn from the house palette, the traced logo and the real fonts.
 *   brand/qr/carte-a6.pdf          table card, A6 portrait (105×148 mm), to print as is
 *   brand/qr/carte-a6-imprimeur.pdf  same card with 3 mm of bleed on each side (111×154 mm), for a print shop
 *   brand/qr/carte-a6.png          same card as an image (300 dpi)
 *   brand/qr/qr-carte.{svg,png}    the code alone, to place in another document
 * The address is printed on paper: changing it here does not change the cards already on the tables.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { PDFDocument } from "pdf-lib";
import { encode } from "uqr";

/** Always the live site: never NEXT_PUBLIC_SITE_URL, which can be a local or preview address. */
const URL_CARTE = "https://restaurantmaisonl.fr/menu";

const ROOT = new URL("..", import.meta.url).pathname;
const OUT = join(ROOT, "brand/qr");

const C = {
  forest: "#2e431a",
  forestDeep: "#243615",
  forestLight: "#3a5326",
  line: "#546b40",
  paper: "#f4eee1",
  moss: "#56663f",
  woodInk: "#6e4524",
  woodDark: "#3a2a1c",
  woodLight: "#d2ae7c",
};

const font = (file: string) =>
  `data:font/ttf;base64,${readFileSync(join(ROOT, "scripts/fonts", file)).toString("base64")}`;

const logo = readFileSync(join(ROOT, "public/brand/logo.svg"), "utf8");
const logoPath = logo.match(/ d="([^"]+)"/)?.[1];
const logoBox = logo.match(/viewBox="0 0 (\d+) (\d+)"/);
if (!logoPath || !logoBox) throw new Error("public/brand/logo.svg: path or viewBox not found");

/** The pointed arch of public/brand/arcade.svg, standing on straight jambs. */
function arch(x: number, y: number, w: number, h: number, rise: number): string {
  const px = (v: number) => (x + (v / 48) * w).toFixed(3);
  const py = (v: number) => (y + (v / 24) * rise).toFixed(3);
  const bottom = (y + h).toFixed(3);
  return `M${px(0)} ${bottom}V${py(24)}C${px(0)} ${py(13)} ${px(17)} ${py(9)} ${px(24)} ${py(0)}C${px(31)} ${py(9)} ${px(48)} ${py(13)} ${px(48)} ${py(24)}V${bottom}Z`;
}

// Level H (30 % of redundancy): the monogram in the middle hides about 5 % of the code.
const qr = encode(URL_CARTE, { ecc: "H", border: 0 });
const EMBLEM = 7; // modules, odd so that it is centred on the grid
const QUIET = 4; // empty modules around the code, required by the standard

/** The code, one unit per module, without its quiet zone. */
function qrMarkup(): string {
  const n = qr.size;
  const from = (n - EMBLEM) / 2;
  const inFinder = (r: number, c: number) => (r < 7 && (c < 7 || c >= n - 7)) || (r >= n - 7 && c < 7);
  const inEmblem = (r: number, c: number) => r >= from && r < from + EMBLEM && c >= from && c < from + EMBLEM;
  const dark = (r: number, c: number) => Boolean(qr.data[r]?.[c]) && !inFinder(r, c) && !inEmblem(r, c);

  let modules = "";
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) {
      if (!dark(r, c)) continue;
      let run = 1;
      while (dark(r, c + run)) run++;
      // 0.02 taller than a module: no hairline between two rows.
      modules += `M${c} ${r}h${run}v1.02h${-run}z`;
      c += run;
    }

  // Finders: the square ring that phones look for, around a small arched window.
  const finders = [
    [0, 0],
    [n - 7, 0],
    [0, n - 7],
  ]
    .map(
      ([x = 0, y = 0]) =>
        `<path fill="${C.forest}" fill-rule="evenodd" d="M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5z"/>` +
        `<path fill="${C.woodInk}" d="${arch(x + 2, y + 2, 3, 3, 1.1)}"/>`,
    )
    .join("");

  // Same drawing as public/icon.svg: the L in the open frame of the logo.
  const size = EMBLEM - 1;
  const emblem = `<g transform="translate(${from + 0.5} ${from + 0.5}) scale(${size / 64})"><rect width="64" height="64" fill="${C.forest}"/><g fill="none" stroke="#fff" stroke-linecap="square"><path d="M9 47V10h46v37M9 47h9M46 47h9" stroke-width="2.2"/><path d="M28 19v22h11" stroke-width="3.6"/></g></g>`;

  return `<path fill="${C.forest}" d="${modules}"/>${finders}${emblem}`;
}

function qrSvg(): string {
  const side = qr.size + QUIET * 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-QUIET} ${-QUIET} ${side} ${side}" width="${side * 10}" height="${side * 10}" role="img"><title>La carte de Maison L : ${URL_CARTE}</title><rect x="${-QUIET}" y="${-QUIET}" width="${side}" height="${side}" fill="${C.paper}"/>${qrMarkup()}</svg>\n`;
}

const W = 105;
const H = 148;
const BLEED = 3;

/** The card, in millimetres: the triple arcade of a Lebanese house, the code in the middle door. */
function cardSvg(bleed: number): string {
  const mid = W / 2;
  const floor = 133;
  const door = { w: 75, top: 29, rise: 29 };
  const doorX = mid - door.w / 2;
  const pillar = 4;
  const code = 50;
  const codeY = 63.5;
  const logoW = 71;
  const logoScale = logoW / Number(logoBox?.[1]);
  const diamond = (x: number, y: number, r: number, fill: string) =>
    `<path fill="${fill}" d="M${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}Z"/>`;
  const opening = (x: number, inset: number) =>
    arch(x + inset, door.top + inset * 1.25, door.w - inset * 2, floor - door.top - inset * 2.25, door.rise);
  const side = (x: number) =>
    `<path d="${arch(x, door.top, door.w, floor - door.top, door.rise)}" fill="${C.forestDeep}"/>` +
    `<path d="${opening(x, 1.8)}" fill="none" stroke="${C.line}" stroke-width=".3"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-bleed} ${-bleed} ${W + bleed * 2} ${H + bleed * 2}" width="${W + bleed * 2}mm" height="${H + bleed * 2}mm">
<rect x="-8" y="-8" width="${W + 16}" height="${H + 16}" fill="${C.forest}"/>
<path transform="translate(${mid - logoW / 2} 10.5) scale(${logoScale})" fill="#fff" fill-rule="evenodd" d="${logoPath}"/>
${side(doorX - door.w - pillar)}${side(doorX + door.w + pillar)}
<path d="${arch(doorX, door.top, door.w, floor - door.top, door.rise)}" fill="${C.paper}"/>
<path d="${opening(doorX, 1.8)}" fill="none" stroke="${C.woodLight}" stroke-width=".35"/>
${diamond(mid, 41.5, 1.1, C.woodInk)}
<text x="${mid}" y="55.6" text-anchor="middle" font-family="IS" font-size="13" letter-spacing="-.2" fill="${C.forest}">La <tspan font-style="italic">Carte</tspan></text>
<g transform="translate(${mid - code / 2} ${codeY}) scale(${code / qr.size})">${qrMarkup()}</g>
<text x="${mid}" y="123.2" text-anchor="middle" font-family="IS" font-size="5" fill="${C.forest}">Scannez pour découvrir la carte</text>
<text x="${mid}" y="127.7" text-anchor="middle" font-family="IS" font-style="italic" font-size="3.6" fill="${C.moss}">Scan to see the menu</text>
<rect x="-8" y="${floor}" width="${W + 16}" height="${H + 8 - floor}" fill="${C.woodDark}"/>
<rect x="-8" y="${floor}" width="${W + 16}" height=".5" fill="${C.woodLight}"/>
<text x="${mid}" y="142" text-anchor="middle" font-family="GM" font-size="3" letter-spacing=".12" fill="${C.paper}">${URL_CARTE.replace("https://", "")}</text>
</svg>`;
}

const page = (svg: string, size: string) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: "IS"; src: url(${font("InstrumentSerif-Regular.ttf")}); }
@font-face { font-family: "IS"; font-style: italic; src: url(${font("InstrumentSerif-Italic.ttf")}); }
@font-face { font-family: "GM"; src: url(${font("GeistMono-VF.ttf")}); }
@page { size: ${size}; margin: 0; }
* { margin: 0; }
svg { display: block; }
</style></head><body>${svg}</body></html>`;

mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "qr-carte.svg"), qrSvg());

const browser = await chromium.launch();

// Chromium rounds page sizes up, which leaves a white hairline: draw a larger page, then crop it to the exact size.
const DRAWN = BLEED + 2;
const sheet = await browser.newPage();
const width = `${W + DRAWN * 2}mm`;
const height = `${H + DRAWN * 2}mm`;
await sheet.setContent(page(cardSvg(DRAWN), `${width} ${height}`));
await sheet.evaluate(() => document.fonts.ready);
const drawn = await sheet.pdf({ width, height, printBackground: true, pageRanges: "1" });
await sheet.close();

const pt = (mm: number) => (mm * 72) / 25.4;
for (const [file, bleed] of [
  ["carte-a6.pdf", 0],
  ["carte-a6-imprimeur.pdf", BLEED],
] as const) {
  const pdf = await PDFDocument.load(drawn);
  pdf.setTitle("Maison L : QR code de la carte");
  const [card] = pdf.getPages();
  if (!card) throw new Error(`${file}: empty PDF`);
  const top = card.getHeight();
  /** Box around the card and `margin` mm on each side (PDF coordinates start at the bottom left). */
  const box = (margin: number) =>
    [pt(DRAWN - margin), top - pt(DRAWN + H + margin), pt(W + margin * 2), pt(H + margin * 2)] as const;
  card.setMediaBox(...box(bleed));
  card.setCropBox(...box(bleed));
  card.setBleedBox(...box(bleed));
  card.setTrimBox(...box(0));
  writeFileSync(join(OUT, file), await pdf.save());
}

/** Screenshot of an SVG stretched to an exact size in pixels. */
async function png(file: string, svg: string, width: number, height: number) {
  const tab = await browser.newPage({ viewport: { width, height } });
  await tab.setContent(
    page(svg.replace(/ width="[^"]+" height="[^"]+"/, ` width="${width}" height="${height}"`), "auto"),
  );
  await tab.evaluate(() => document.fonts.ready);
  await tab.screenshot({ path: join(OUT, file) });
  await tab.close();
}
await png("carte-a6.png", cardSvg(0), 1240, 1748);
await png("qr-carte.png", qrSvg(), 2050, 2050);

await browser.close();
console.log(`Wrote brand/qr (${URL_CARTE}, version ${qr.version}, ${qr.size}×${qr.size} modules)`);
