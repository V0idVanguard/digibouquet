import type { Bouquet } from "@/types/bouquet";
import { serializeBouquetToShareToken } from "@/lib/share-token";

export interface Keepsake {
  href: string;
  /** The flowers only; the letter stays behind its link. */
  token: string;
  name: string;
  kind: "sent" | "received";
  at: number;
}

const KEY = "digibouquet:keepsakes";
export const DRAFT_KEY = "digibouquet:draft";

export function readKeepsakes(): Keepsake[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function write(list: Keepsake[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // Private windows can refuse storage; the bouquet itself is unaffected.
  }
}

export const flowersOnly = (bouquet: Bouquet) =>
  serializeBouquetToShareToken({
    ...bouquet,
    letter: {
      sender: "",
      recipient: "",
      message: "",
      wrap: bouquet.letter.wrap,
      layout: bouquet.letter.layout,
      cardColor: bouquet.letter.cardColor,
    },
  });

export function keep(href: string, bouquet: Bouquet, kind: Keepsake["kind"]) {
  const list = readKeepsakes();
  if (list.some((item) => item.href === href)) return;
  const name = (kind === "sent" ? bouquet.letter.recipient : bouquet.letter.sender).replace(/[\s,]+$/, "");
  write([{ href, token: flowersOnly(bouquet), name, kind, at: Date.now() }, ...list].slice(0, 24));
}

export function letGo(href: string) {
  const list = readKeepsakes().filter((item) => item.href !== href);
  write(list);
  return list;
}
