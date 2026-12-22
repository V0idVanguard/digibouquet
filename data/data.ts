import type { Flower } from "@/types/bouquet";

export const flowers: Flower[] = [
  { id: 1, name: "orchid", meaning: "Beauty", birthMonth: "October", size: "medium" },
  { id: 2, name: "tulip", meaning: "Perfect love", birthMonth: "April", size: "medium" },
  { id: 3, name: "dahlia", meaning: "Elegance", birthMonth: "August", size: "small" },
  { id: 4, name: "anemone", meaning: "Anticipation", birthMonth: "September", size: "medium" },
  { id: 5, name: "carnation", meaning: "Fascination", birthMonth: "January", size: "large" },
  { id: 6, name: "zinnia", meaning: "Lasting affection", birthMonth: "July", size: "medium" },
  { id: 7, name: "ranunculus", meaning: "Radiant charm", birthMonth: "March", size: "medium" },
  { id: 8, name: "sunflower", meaning: "Adoration", birthMonth: "August", size: "large" },
  { id: 9, name: "lily", meaning: "Purity", birthMonth: "May", size: "large" },
  { id: 10, name: "daisy", meaning: "Innocence", birthMonth: "April", size: "small" },
  { id: 11, name: "peony", meaning: "Romance", birthMonth: "May", size: "medium" },
  { id: 12, name: "rose", meaning: "Love and passion", birthMonth: "June", size: "medium" },
];

export const flowerById = new Map(flowers.map((flower) => [flower.id, flower]));

export interface Wrap {
  id: string;
  label: string;
  paper: string;
  fold: string;
  ribbon: string;
}

/** Each paper comes with the ribbon a florist would tie it with. */
export const wraps: Wrap[] = [
  { id: "tissue", label: "White tissue", paper: "#fbfaf4", fold: "#e9e8dc", ribbon: "#a8243f" },
  { id: "blush", label: "Blush", paper: "#f3c6c4", fold: "#e5a9a8", ribbon: "#7d1c32" },
  { id: "butter", label: "Butter", paper: "#f2dc94", fold: "#e3c672", ribbon: "#2b5b43" },
  { id: "sage", label: "Sage", paper: "#b9cbaa", fold: "#9db38c", ribbon: "#f6efe0" },
  { id: "kraft", label: "Kraft", paper: "#cda67a", fold: "#b68d60", ribbon: "#fbf6ea" },
  { id: "bottle", label: "Bottle green", paper: "#2c5a45", fold: "#1f4434", ribbon: "#e9b7b2" },
];

export const inkWrap: Wrap = {
  id: "ink", label: "Ink", paper: "#ffffff", fold: "#ececec", ribbon: "#161616",
};

export const cardColors = [
  { value: "#ffffff", label: "White" },
  { value: "#fbf3df", label: "Butter" },
  { value: "#fae6e4", label: "Blush" },
  { value: "#e6eedd", label: "Sage" },
  { value: "#e0ecef", label: "Rain" },
  { value: "#f4e2cf", label: "Apricot" },
];

export const cardFonts = [
  { value: "hand", label: "Handwriting" },
  { value: "crimson", label: "Crimson Text" },
  { value: "playfair", label: "Playfair Display" },
  { value: "dmserif", label: "DM Serif Display" },
  { value: "martian", label: "Martian Mono" },
];
