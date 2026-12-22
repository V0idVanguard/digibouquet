import { flowerById, flowers, inkWrap, wraps } from "@/data/data";
import type { Bouquet, BouquetFlower, Mode, Spot, Stem } from "@/types/bouquet";
import type { SongPlatform } from "@/lib/music-utils";

export const MIN_STEMS = 6;
export const MAX_STEMS = 10;
export const MESSAGE_LIMIT = 700;

/** Stage units: the bouquet is drawn on a 100 × 112 sheet. */
export const STAGE_W = 100;
export const STAGE_H = 112;

const SIZES = { small: 20, medium: 25, large: 30 };

/** Rows from the back of the bunch to the front, as a florist would dome it. */
const ROWS: Record<number, number[]> = {
  1: [1], 2: [2], 3: [1, 2], 4: [2, 2], 5: [2, 3], 6: [1, 3, 2], 7: [2, 3, 2],
  8: [2, 3, 3], 9: [2, 4, 3], 10: [3, 4, 3],
};

const round = (value: number) => Math.round(value * 10) / 10;
const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

function seeded(seed: string) {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash = Math.imul(hash ^ seed.charCodeAt(i), 16777619);
  }
  hash ^= hash >>> 13;
  return ((hash >>> 0) % 1000) / 500 - 1;
}

function rowsFor(total: number) {
  if (ROWS[total]) return ROWS[total];
  const rows: number[] = [];
  for (let left = total; left > 0; left -= 4) rows.push(Math.min(4, left));
  return rows;
}

export interface PlacedStem extends Stem {
  name: string;
  x: number;
  y: number;
  size: number;
  turn: number;
  z: number;
}

/** Lay stems out on the stage. Same stems in, same picture out, on any device. */
export function placeStems(stems: Stem[]): PlacedStem[] {
  const rows = rowsFor(stems.length);
  const top = rows.length === 1 ? 46 : rows.length === 2 ? 36 : 27;
  const bottom = rows.length === 1 ? top : rows.length === 2 ? 55 : 59;
  const slots = rows.flatMap((count, row) => {
    const y = rows.length === 1 ? top : top + (row * (bottom - top)) / (rows.length - 1);
    // The paper narrows towards the tie, so the front row sits closer.
    const front = rows.length > 1 && row === rows.length - 1;
    const gap = count >= 4 ? 18.5 : count === 3 ? (front ? 17 : 21.5) : front ? 19 : 23;
    return Array.from({ length: count }, (_, i) => {
      const dx = (i - (count - 1) / 2) * gap;
      return { x: 50 + dx, y: y + (dx * dx) / 130 };
    });
  });

  return stems.map((stem, index) => {
    const flower = flowerById.get(stem.id)!;
    const slot = slots[index];
    const seed = `${stem.id}-${index}`;
    const x = stem.spot ? stem.spot[0] : slot.x + seeded(`x${seed}`) * 1.6;
    const y = stem.spot ? stem.spot[1] : slot.y + seeded(`y${seed}`) * 1.8;
    return {
      ...stem,
      name: flower.name,
      x: round(x),
      y: round(y),
      size: SIZES[flower.size],
      turn: round((x - 50) * 0.45 + seeded(`r${stem.id}`) * 7),
      z: 10 + Math.round(y),
    };
  });
}

/** Keep a flower inside the paper, which narrows below the rim. */
export function clampSpot(x: number, y: number): [number, number] {
  const down = Math.round(clamp(y, 12, 68));
  const reach = 38 - Math.max(0, down - 44) * 0.95;
  return [Math.round(clamp(x, 50 - reach, 50 + reach)), down];
}

/** The bouquet record groups flowers by kind; the stage wants them in order. */
export function stemsFromBouquet(bouquet: Bouquet): Stem[] {
  const instances = bouquet.flowers.flatMap(({ id, count }, group) =>
    Array.from({ length: count }, (_, i) => ({ id, key: `${group}-${i}` }))
  );
  return instances
    .map((stem, i) => ({ ...stem, order: bouquet.flowerOrder[i] ?? i }))
    .sort((a, b) => a.order - b.order)
    .map(({ id, key }, i) => ({ id, key, spot: bouquet.letter.layout?.[i] ?? null }));
}

export function recordFromStems(stems: Stem[]) {
  const ids = [...new Set(stems.map((stem) => stem.id))];
  const flowerOrder: number[] = [];
  const grouped: BouquetFlower[] = ids.map((id) => {
    const at = stems.flatMap((stem, i) => (stem.id === id ? [i] : []));
    flowerOrder.push(...at);
    return { id, count: at.length };
  });
  const layout = stems.map((stem) => stem.spot);
  return { flowers: grouped, flowerOrder, layout: layout.some(Boolean) ? layout : undefined };
}

export const wrapFor = (mode: Mode, id?: string) =>
  mode === "mono" ? inkWrap : wraps.find((wrap) => wrap.id === id) ?? wraps[0];

/** "Rose for love and passion, lily for purity" */
export function readBouquet(list: BouquetFlower[]) {
  return list.flatMap(({ id }) => {
    const flower = flowerById.get(id);
    return flower ? [{ name: flower.name, meaning: flower.meaning.toLowerCase() }] : [];
  });
}

export const flowerOfTheDay = (date: Date) => {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5);
  return flowers[(day * 5) % flowers.length];
};

const text = (value: unknown, limit: number) =>
  typeof value === "string" ? value.slice(0, limit) : "";
const list = (value: unknown) => (Array.isArray(value) ? value : []);
const PLATFORMS = ["auto", "youtube", "spotify", "soundcloud"];

/** Links and database rows are outside input: keep only what a bouquet can be. */
export function cleanBouquet(input: unknown): Bouquet | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;
  const letter = (raw.letter && typeof raw.letter === "object" ? raw.letter : {}) as Record<string, unknown>;

  let room = 24;
  const kept: BouquetFlower[] = [];
  for (const item of list(raw.flowers)) {
    const id = Number(item?.id);
    const count = Math.min(room, Math.floor(Number(item?.count)));
    if (!flowerById.has(id) || !(count > 0)) continue;
    room -= count;
    kept.push({ id, count });
  }
  if (!kept.length) return null;

  const color = text(letter.cardColor, 7);
  const platform = text(letter.songPlatform, 12);
  return {
    mode: raw.mode === "color" ? "color" : "mono",
    flowers: kept,
    flowerOrder: list(raw.flowerOrder).slice(0, 24).map(Number).filter(Number.isFinite),
    greenery: clamp(Math.floor(Number(raw.greenery)) || 0, 0, 2),
    timestamp: Number(raw.timestamp) || 0,
    font: text(raw.font, 12) || text(letter.font, 12) || undefined,
    letter: {
      sender: text(letter.sender, 80),
      recipient: text(letter.recipient, 80),
      title: text(letter.title, 120),
      message: text(letter.message, 5000),
      songTitle: text(letter.songTitle, 120),
      songUrl: text(letter.songUrl, 500),
      songPlatform: (PLATFORMS.includes(platform) ? platform : "auto") as SongPlatform,
      cardColor: /^#[0-9a-f]{6}$/i.test(color) ? color : "#ffffff",
      wrap: text(letter.wrap, 12) || undefined,
      layout: Array.isArray(letter.layout)
        ? letter.layout.slice(0, 24).map((spot) =>
            Array.isArray(spot) && spot.length === 2 && spot.every(Number.isFinite)
              ? clampSpot(spot[0], spot[1])
              : null
          )
        : undefined,
    },
  };
}
