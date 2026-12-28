/**
 * QR code of the menu, `pnpm assets:qr`, drawn from the logo and the house palette.
 *   brand/qr/qr-carte.{svg,png}         the code in the open frame of the logo, on the brand green
 *   brand/qr/qr-carte-simple.{svg,png}  the code alone, to place in another document
 * Once printed, the address can no longer change: /menu must keep working on this domain.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { encode } from "uqr";

/** Always the live site: never NEXT_PUBLIC_SITE_URL, which can be a local or preview address. */
const URL_CARTE = "https://restaurantmaisonl.fr/menu";

const ROOT = new URL("..", import.meta.url).pathname;
const OUT = join(ROOT, "brand/qr");
const FOREST = "#2e431a";
const PAPER = "#f4eee1";
const WOOD = "#6e4524";

// Level H (30 % of redundancy): the monogram in the middle hides about 5 % of the code.
const qr = encode(URL_CARTE, { ecc: "H", border: 0 });
const N = qr.size;
const EMBLEM = 7; // modules, odd so that it is centred on the grid
const QUIET = 4; // empty modules around the code, required by the standard
const SIDE = N + QUIET * 2;

/** The code, one unit per module, without its quiet zone. */
function code(): string {
  const from = (N - EMBLEM) / 2;
  const inFinder = (r: number, c: number) => (r < 7 && (c < 7 || c >= N - 7)) || (r >= N - 7 && c < 7);
  const inEmblem = (r: number, c: number) => r >= from && r < from + EMBLEM && c >= from && c < from + EMBLEM;

  const dark = (r: number, c: number) => Boolean(qr.data[r]?.[c]) && !inFinder(r, c) && !inEmblem(r, c);

  // Neighbours melt into one shape: a corner is rounded only where the shape ends.
  let shapes = "";
  for (let r = 0; r < N; r++)
    for (let c = 0; c < N; c++) {
      if (!dark(r, c)) continue;
      const [up, right, down, left] = [dark(r - 1, c), dark(r, c + 1), dark(r + 1, c), dark(r, c - 1)];
      const R = 0.35;
      const tl = up || left ? 0 : R;
      const tr = up || right ? 0 : R;
      const br = down || right ? 0 : R;
      const bl = down || left ? 0 : R;
      // 0.02 over the next module: no hairline between two modules.
      const x = c + 1 + (right ? 0.02 : 0);
      const y = r + 1 + (down ? 0.02 : 0);
      shapes += `M${c + tl} ${r}H${x - tr}Q${x} ${r} ${x} ${r + tr}V${y - br}Q${x} ${y} ${x - br} ${y}H${c + bl}Q${c} ${y} ${c} ${y - bl}V${r + tl}Q${c} ${r} ${c + tl} ${r}Z`;
    }

  // Corners barely rounded: some readers no longer find the code when they are rounder.
  const finders = [
    [0, 0],
    [N - 7, 0],
    [0, N - 7],
  ]
    .map(
      ([x = 0, y = 0]) =>
        `<rect x="${x + 0.5}" y="${y + 0.5}" width="6" height="6" rx=".35" fill="none" stroke="${FOREST}"/>` +
        `<rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx=".3" fill="${WOOD}"/>`,
    )
    .join("");

  // Same drawing as public/icon.svg: the L in the open frame of the logo.
  const emblem = `<g transform="translate(${from + 0.35} ${from + 0.35}) scale(${(EMBLEM - 0.7) / 64})"><rect width="64" height="64" rx="5" fill="${FOREST}"/><g fill="none" stroke="#fff" stroke-linecap="square"><path d="M14 45V14h36v31M14 45h7M43 45h7" stroke-width="2"/><path d="M28.5 22v17h9" stroke-width="3.6"/></g></g>`;

  return `<path fill="${FOREST}" d="${shapes}"/>${finders}${emblem}`;
}

const svg = (w: number, h: number, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 10}" height="${h * 10}" role="img"><title>La carte de Maison L : ${URL_CARTE}</title>${body}</svg>\n`;

function simple(): string {
  return svg(
    SIDE,
    SIDE,
    `<rect width="${SIDE}" height="${SIDE}" fill="${PAPER}"/><g transform="translate(${QUIET} ${QUIET})">${code()}</g>`,
  );
}

function framed(): string {
  // The letters of the logo, without its frame (the first path): MAISON L spans 371–3228 × 110–394.
  const mark = readFileSync(join(ROOT, "public/brand/logo-mark.svg"), "utf8").match(/ d="([^"]+)"/)?.[1];
  const letters = mark?.match(/M[^M]+/g)?.slice(1);
  if (letters?.length !== 9) throw new Error("public/brand/logo-mark.svg changed: check the letters");

  const W = 100;
  const H = 109;
  const edge = 6;
  const line = 98; // bottom of the frame, where the name sits
  const panel = 12;
  const panelSide = W - panel * 2;
  const nameW = 58;
  const scale = nameW / (3228 - 371);
  const stub = (W - nameW) / 2 - 4.5;

  return svg(
    W,
    H,
    `<rect width="${W}" height="${H}" fill="${FOREST}"/>` +
      `<path fill="none" stroke="#fff" stroke-width=".45" d="M${stub} ${line}H${edge}V${edge}H${W - edge}V${line}H${W - stub}"/>` +
      `<rect x="${panel}" y="${panel}" width="${panelSide}" height="${panelSide}" rx="1.5" fill="${PAPER}"/>` +
      `<g transform="translate(${panel} ${panel}) scale(${panelSide / SIDE}) translate(${QUIET} ${QUIET})">${code()}</g>` +
      `<path transform="translate(${W / 2} ${line}) scale(${scale}) translate(${-(371 + 3228) / 2} ${-(110 + 394) / 2})" fill="#fff" fill-rule="evenodd" d="${letters.join("")}"/>`,
  );
}

mkdirSync(OUT, { recursive: true });
for (const [name, drawing] of [
  ["qr-carte", framed()],
  ["qr-carte-simple", simple()],
] as const) {
  writeFileSync(join(OUT, `${name}.svg`), drawing);
  await sharp(Buffer.from(drawing), { density: 200 })
    .resize({ width: 2400 })
    .png()
    .toFile(join(OUT, `${name}.png`));
}
console.log(`Wrote brand/qr (${URL_CARTE}, ${N}×${N} modules)`);
