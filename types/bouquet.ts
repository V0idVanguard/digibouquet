import type { ReactNode } from "react";
import type { SongPlatform } from "@/lib/music-utils";

export type Mode = "color" | "mono";

export interface Flower {
  id: number;
  name: string;
  meaning: string;
  birthMonth: string;
  size: "small" | "medium" | "large";
}

export interface BouquetFlower {
  id: number;
  count: number;
}

/** A hand-placed position in stage units, or null to sit in its usual place. */
export type Spot = [number, number] | null;

export interface BouquetLetter {
  sender: string;
  recipient: string;
  message: ReactNode;
  title?: string;
  songTitle?: string;
  songUrl?: string;
  songPlatform?: SongPlatform;
  cardColor?: string;
  font?: string;
  /** Wrapping paper and hand-placed flowers live here because the database
   *  stores the letter as JSON, so no new columns are needed. */
  wrap?: string;
  layout?: Spot[];
}

export interface Bouquet {
  mode: Mode;
  flowers: BouquetFlower[];
  letter: BouquetLetter;
  timestamp: number;
  greenery: number;
  flowerOrder: number[];
  font?: string;
}

/** One flower in the bunch while it is being made. */
export interface Stem {
  key: string;
  id: number;
  spot: Spot;
}
