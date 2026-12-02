// Minerals for the articles page.
//
// Each article is given a hand-coloured plate from James Sowerby's "British
// Mineralogy" (1802–17), via the Public Domain Image Archive (public domain
// worldwide, no additional rights). When the site builds:
//
//   1. Every article is matched to a plate. The match depends only on the
//      article's link (or title), so an article keeps its mineral from build
//      to build, and no two articles share one until the plates run out.
//   2. The plate is downloaded once and the specimen is cut out of its paper:
//        - the paper's colour is read from the edge of the plate;
//        - everything that differs enough from it is "ink";
//        - small gaps are closed and enclosed pale areas filled, so a specimen
//          stays in one piece;
//        - the largest piece is kept (the caption, plate number and the small
//          crystal diagrams are separate, smaller pieces);
//        - its edge is softened a little and the result is cropped.
//   3. The cut-out is saved in public/minerals/ so later builds don't download
//      it again. Commit that folder with the site.
//
// A plate whose cut-out is too small, too large or runs off the page is
// skipped and the next plate is tried. If nothing can be downloaded (offline,
// or the image library is missing) the article simply shows without a stone.

import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

// Plate number → the mineral's name as Sowerby gave it. Plates left out are the
// ones too pale against the paper to cut out well, or made of many small pieces.
export const sowerbyPlates: Record<number, string> = {
  1: "Calcite",
  2: "Satin Spar",
  3: "Azure Iron Ore",
  4: "Crystallized Carbonate of Lime",
  5: "Argillaceous Marle",
  6: "Sulphate of Iron",
  7: "Silky filamentous Sulphate of Iron",
  8: "Arseniate of Copper",
  9: "Siliceous Sandstone",
  10: "Byssus-like Carbonate of Copper",
  11: "Oxygenized Carbon",
  12: "Argillaceous Iron Ore",
  13: "Spathose Iron Ore",
  16: "Variegated Limestone, or Tirie Marble",
  17: "Arseniate of Iron",
  19: "Quartzose Pudding Stone",
  20: "Arseniate of Copper",
  23: "Arseniate of Iron",
  24: "Argillaceous Oxide of Iron",
  26: "Stalactitical Oxide of Iron",
  27: "Macle, or Chiastolite",
  29: "Inverse crystallized Carbonate of Lime",
  30: "Filamentose Oxide of Copper",
  31: "Crystallized Oxide of Zinc",
  32: "Quartz-Jasper",
  33: "Quartz, or Agate",
  34: "Oxide of Manganese",
  35: "Arseniate of Copper",
  37: "Prehnite",
  38: "Ferriferous Carbonate of Lime",
  39: "Quartz Septarium",
  40: "Feldspar and Petuntse",
  41: "Red Jasper",
  42: "Red and Green Serpentine",
  43: "Indurated Steatite",
  45: "Sulphuret of Lead, or Galaena",
  46: "Hydrate of Copper",
  49: "Coralliform Limestone",
  50: "Sulphate of Barytes",
  51: "Sulphate of Barytes",
  52: "Crystallized Quartz",
  53: "Hydrate of Copper",
  54: "Stellated Sulphate of Strontian",
  55: "Brush-like Sulphate of Strontian",
  57: "Calcareous Schist",
  58: "Siliceous Schistus, or Hone-Stone",
  59: "Plant-formed Coal",
  60: "Striped Flints",
  62: "Fluor",
  63: "Blistered Sulphuret of Copper",
  64: "Oxide of Titanium",
  65: "Amorphous Quartz, or Flint",
  66: "Vitrified Sand tubes",
  67: "Calcedony, or Agate",
  68: "Red oxyde of Iron"
};

export type Mineral = { plate: number; name: string; src: string; width: number; height: number };

const plateUrl = (plate: number) =>
  `https://images.pdimagearchive.org/collections/sowerby-mineralogy/sowerby-mineral-${plate}.jpeg?width=640`;

const hashOf = (text: string) => {
  let hash = 2166136261;
  for (const char of text) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  return hash;
};

// ---- the cut-out -----------------------------------------------------------

type Cutout = { data: Buffer; width: number; height: number } | null;

// rgba is modified in place: the alpha channel becomes the specimen's mask.
// Returns the specimen's bounding box, or null if the plate isn't usable.
export function maskSpecimen(rgba: Uint8Array | Buffer, width: number, height: number) {
  const size = width * height;
  const at = (x: number, y: number) => y * width + x;

  // 1. paper colour: the median of a ring of pixels just inside the edge
  const ring: number[][] = [[], [], []];
  const inset = Math.max(2, Math.round(width * 0.02));
  const band = Math.max(3, Math.round(width * 0.04));
  for (let y = inset; y < height - inset; y++) {
    for (let x = inset; x < width - inset; x++) {
      if (x >= inset + band && x < width - inset - band && y >= inset + band && y < height - inset - band) continue;
      const i = at(x, y) * 4;
      ring[0].push(rgba[i]); ring[1].push(rgba[i + 1]); ring[2].push(rgba[i + 2]);
    }
  }
  const median = (values: number[]) => values.sort((a, b) => a - b)[values.length >> 1];
  const paper = ring.map(median);

  // 2. how far each pixel is from the paper (colour and darkness both count)
  const far = new Float32Array(size);
  for (let p = 0; p < size; p++) {
    const dr = rgba[p * 4] - paper[0], dg = rgba[p * 4 + 1] - paper[1], db = rgba[p * 4 + 2] - paper[2];
    const light = (dr + dg + db) / 3;
    const chroma = Math.max(Math.abs(dr - light), Math.abs(dg - light), Math.abs(db - light));
    far[p] = Math.abs(light) + chroma * 1.6;
  }
  // a small box blur, so engraved hatching reads as tone rather than lines
  const blur = (source: Float32Array, radius: number) => {
    const pass = new Float32Array(size), out = new Float32Array(size);
    for (let y = 0; y < height; y++) {
      let sum = 0;
      for (let x = -radius; x <= radius; x++) sum += source[at(Math.min(width - 1, Math.max(0, x)), y)];
      for (let x = 0; x < width; x++) {
        pass[at(x, y)] = sum / (radius * 2 + 1);
        sum += source[at(Math.min(width - 1, x + radius + 1), y)] - source[at(Math.max(0, x - radius), y)];
      }
    }
    for (let x = 0; x < width; x++) {
      let sum = 0;
      for (let y = -radius; y <= radius; y++) sum += pass[at(x, Math.min(height - 1, Math.max(0, y)))];
      for (let y = 0; y < height; y++) {
        out[at(x, y)] = sum / (radius * 2 + 1);
        sum += pass[at(x, Math.min(height - 1, y + radius + 1))] - pass[at(x, Math.max(0, y - radius))];
      }
    }
    return out;
  };
  const tone = blur(far, Math.max(1, Math.round(width / 260)));

  // 3. ink = clearly not paper
  const threshold = 22;
  let mask = new Uint8Array(size);
  for (let p = 0; p < size; p++) mask[p] = tone[p] > threshold ? 1 : 0;

  // 4. close small gaps (grow, then shrink by the same amount) …
  const morph = (source: Uint8Array, radius: number, grow: boolean) => {
    const soft = blur(Float32Array.from(source), radius);
    const out = new Uint8Array(size);
    for (let p = 0; p < size; p++) out[p] = grow ? (soft[p] > 0.001 ? 1 : 0) : (soft[p] > 0.999 ? 1 : 0);
    return out;
  };
  const reach = Math.max(2, Math.round(width / 110));
  mask = morph(morph(mask, reach, true), reach, false);

  // … and fill pale areas the ink encloses: paper is whatever the edge can reach
  const outside = new Uint8Array(size);
  const queue = new Int32Array(size);
  let head = 0, tail = 0;
  const seed = (p: number) => { if (!mask[p] && !outside[p]) { outside[p] = 1; queue[tail++] = p; } };
  for (let x = 0; x < width; x++) { seed(at(x, 0)); seed(at(x, height - 1)); }
  for (let y = 0; y < height; y++) { seed(at(0, y)); seed(at(width - 1, y)); }
  while (head < tail) {
    const p = queue[head++], x = p % width, y = (p - x) / width;
    if (x > 0) seed(p - 1);
    if (x < width - 1) seed(p + 1);
    if (y > 0) seed(p - width);
    if (y < height - 1) seed(p + width);
  }
  for (let p = 0; p < size; p++) mask[p] = outside[p] ? 0 : 1;

  // 5. the largest piece is the specimen
  const label = new Int32Array(size);
  let best = 0, bestArea = 0, next = 0;
  for (let start = 0; start < size; start++) {
    if (!mask[start] || label[start]) continue;
    next += 1; head = 0; tail = 0;
    label[start] = next; queue[tail++] = start;
    while (head < tail) {
      const p = queue[head++], x = p % width, y = (p - x) / width;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        const q = at(nx, ny);
        if (mask[q] && !label[q]) { label[q] = next; queue[tail++] = q; }
      }
    }
    if (tail > bestArea) { bestArea = tail; best = next; }
  }
  if (!best) return null;

  let left = width, top = height, right = 0, bottom = 0;
  const keep = new Float32Array(size);
  for (let p = 0; p < size; p++) {
    if (label[p] !== best) continue;
    keep[p] = 1;
    const x = p % width, y = (p - x) / width;
    if (x < left) left = x; if (x > right) right = x; if (y < top) top = y; if (y > bottom) bottom = y;
  }

  // usable only if it's a real specimen: not a speck, not the whole sheet, not cut off by the edge
  const share = bestArea / size;
  if (share < 0.06 || share > 0.82) return null;
  if (left <= 1 || top <= 1 || right >= width - 2 || bottom >= height - 2) return null;

  // 6. pull the edge in a touch (no halo of paper) and soften it
  const soft = blur(keep, 1);
  for (let p = 0; p < size; p++) {
    const a = Math.min(1, Math.max(0, (soft[p] - 0.5) * 2.4));
    rgba[p * 4 + 3] = Math.round(a * 255);
  }
  return { left, top, width: right - left + 1, height: bottom - top + 1, share };
}

async function cutOut(plate: number, jpeg: Buffer): Promise<Cutout> {
  const { default: sharp } = await import("sharp");
  const { data, info } = await sharp(jpeg).resize({ width: 560, withoutEnlargement: true }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const box = maskSpecimen(data, info.width, info.height);
  if (!box) return null;
  const out = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .extract({ left: box.left, top: box.top, width: box.width, height: box.height })
    .webp({ quality: 82, alphaQuality: 90 })
    .toBuffer({ resolveWithObject: true });
  return { data: out.data, width: out.info.width, height: out.info.height };
}

// ---- matching articles to minerals ------------------------------------------

export async function mineralsFor(keys: string[], folder = join(process.cwd(), "public", "minerals")): Promise<(Mineral | null)[]> {
  const plates = Object.keys(sowerbyPlates).map(Number);
  const used = new Set<number>();
  const rejected = new Set<number>();
  let sharpMissing = false;

  const sizes = new Map<number, { width: number; height: number }>();
  const ready = async (plate: number) => {
    const file = join(folder, `sowerby-${plate}.webp`);
    if (!existsSync(file)) {
      if (sharpMissing) return false;
      try {
        const response = await fetch(plateUrl(plate), { signal: AbortSignal.timeout(20000) });
        if (!response.ok) throw new Error(`Request failed with ${response.status}`);
        const cut = await cutOut(plate, Buffer.from(await response.arrayBuffer()));
        if (!cut) { rejected.add(plate); return false; }
        await mkdir(folder, { recursive: true });
        await writeFile(file, cut.data);
        // During a build public/ may already have been copied to dist/, so the new file goes there too.
        const built = join(process.cwd(), "dist");
        if (existsSync(built)) {
          await mkdir(join(built, "minerals"), { recursive: true });
          await writeFile(join(built, "minerals", `sowerby-${plate}.webp`), cut.data);
        }
        sizes.set(plate, { width: cut.width, height: cut.height });
        console.log(`  mineral ${plate} (${sowerbyPlates[plate]}) cut out and saved`);
      } catch (error) {
        if (/Cannot find (package|module) 'sharp'/.test((error as Error).message)) sharpMissing = true;
        console.warn(`  mineral ${plate} isn't available: ${(error as Error).message}`);
        return false;
      }
    }
    if (!sizes.has(plate)) {
      try {
        const { default: sharp } = await import("sharp");
        const meta = await sharp(await readFile(file)).metadata();
        sizes.set(plate, { width: meta.width || 1, height: meta.height || 1 });
      } catch {
        sizes.set(plate, { width: 1, height: 1 });
      }
    }
    return true;
  };

  const out: (Mineral | null)[] = [];
  for (const key of keys) {
    // start at the plate this article's link points to, then walk on to the next free one
    const start = hashOf(key) % plates.length;
    let found: Mineral | null = null;
    for (let step = 0; step < plates.length && !found; step++) {
      const plate = plates[(start + step) % plates.length];
      if (rejected.has(plate) || (used.has(plate) && used.size < plates.length - rejected.size)) continue;
      if (!(await ready(plate))) {
        if (!rejected.has(plate)) break;          // a download problem: don't hammer the server for every plate
        continue;
      }
      used.add(plate);
      found = { plate, name: sowerbyPlates[plate], src: `/minerals/sowerby-${plate}.webp`, ...sizes.get(plate)! };
    }
    out.push(found);
  }
  return out;
}
