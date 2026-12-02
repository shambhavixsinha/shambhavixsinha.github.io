// The photo reels on /pages/photos, read from src/photos when the site builds.
//
//   src/photos/<Reel name>/<photo>.jpg     (also .jpeg, .png, .webp)
//   src/photos/<Reel name>/note.txt        (optional: one line shown under the reel's title)
//
// The rules:
// - Every folder in src/photos that holds at least one photo is a reel. Its title is the folder's name.
// - Reels are in order of folder name. To set the order yourself, start the names with a
//   number ("01 When in DC", "02 Contemporary Art"); the number is left out of the title.
// - Frames are in order of file name.
// - A reel's year is the year its earliest photo was taken, read from the camera's
//   date inside the file. If no photo has one, no year is shown.
// - The page gets a 900px copy of each photo for the strip and a copy up to 2000px for the viewer.
//   Photos in src/photos should already be web-sized (about 2000px on the long side).
import { getImage } from "astro:assets";
import { readFileSync } from "node:fs";
import { join } from "node:path";

export type ReelFrame = { thumb: string; full: string; width: number; height: number };
export type Reel = { title: string; note: string; year: string; frames: ReelFrame[] };

const byName = (a: string, b: string) => a.localeCompare(b, "en", { numeric: true, sensitivity: "base" });

// The camera writes the date a photo was taken into the file as "YYYY:MM:DD HH:MM:SS".
const takenOn = (key: string): string => {
  try {
    const head = readFileSync(join(process.cwd(), key)).subarray(0, 131072).toString("latin1");
    const dates = head.match(/\b(19|20)\d\d:[01]\d:[0-3]\d [0-2]\d:[0-5]\d:[0-5]\d/g) || [];
    return dates.sort()[0] || "";
  } catch {
    return "";
  }
};

export async function loadPhotoReels(): Promise<Reel[]> {
  const photos = import.meta.glob<{ default: ImageMetadata }>("/src/photos/*/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG}", { eager: true });
  const notes = import.meta.glob<string>("/src/photos/*/note.txt", { eager: true, query: "?raw", import: "default" });

  const folders = new Map<string, string[]>();
  for (const key of Object.keys(photos)) {
    const folder = key.split("/")[3];
    folders.set(folder, [...(folders.get(folder) || []), key]);
  }

  const reels: Reel[] = [];
  for (const folder of [...folders.keys()].sort(byName)) {
    const keys = folders.get(folder)!.sort(byName);
    const frames: ReelFrame[] = [];
    for (const key of keys) {
      const image = photos[key].default;
      const thumb = await getImage({ src: image, width: Math.min(900, image.width), format: "webp", quality: 72 });
      const full = await getImage({ src: image, width: Math.min(2000, image.width), format: "webp", quality: 82 });
      frames.push({ thumb: thumb.src, full: full.src, width: image.width, height: image.height });
    }
    const earliest = keys.map(takenOn).filter(Boolean).sort()[0] || "";
    reels.push({
      title: folder.replace(/^\d+[\s._-]+/, ""),
      note: (notes[`/src/photos/${folder}/note.txt`] || "").trim().split(/\r?\n/)[0] || "",
      year: earliest.slice(0, 4),
      frames,
    });
  }
  return reels;
}
