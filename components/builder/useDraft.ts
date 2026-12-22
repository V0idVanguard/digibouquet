"use client";

import { nanoid } from "nanoid";
import { useCallback, useEffect, useMemo, useState } from "react";
import { cleanBouquet, MAX_STEMS, recordFromStems, stemsFromBouquet } from "@/lib/bouquet-utils";
import { DRAFT_KEY } from "@/lib/keepsakes";
import { flowers } from "@/data/data";
import type { Bouquet, BouquetLetter, Mode, Stem } from "@/types/bouquet";

export interface Draft {
  mode: Mode;
  stems: Stem[];
  greenery: number;
  font: string;
  letter: BouquetLetter & { message: string };
}

const blank = (mode: Mode): Draft => ({
  mode,
  stems: [],
  greenery: 0,
  font: "hand",
  letter: {
    title: "", sender: "", recipient: "", message: "", songUrl: "", songTitle: "",
    cardColor: "#ffffff", wrap: "tissue",
  },
});

const newStem = (id: number): Stem => ({ key: nanoid(6), id, spot: null });

function restore(): Draft | null {
  try {
    const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null");
    if (!saved) return null;
    // An emptied bunch still keeps its letter, so clean around a stand-in flower.
    const empty = !saved.flowers?.length;
    const bouquet = cleanBouquet(empty ? { ...saved, flowers: [{ id: 1, count: 1 }] } : saved);
    if (!bouquet) return null;
    return {
      mode: bouquet.mode,
      stems: empty ? [] : stemsFromBouquet(bouquet).map((stem) => ({ ...stem, key: nanoid(6) })),
      greenery: bouquet.greenery,
      font: bouquet.font ?? "hand",
      letter: { ...bouquet.letter, message: String(bouquet.letter.message ?? "") },
    };
  } catch {
    return null;
  }
}

export function useDraft(startMode: Mode | undefined, startWith: string | undefined) {
  const [draft, setDraft] = useState<Draft>(() => blank(startMode ?? "color"));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const base = restore() ?? blank("color");
    const picked = flowers.find((flower) => flower.name === startWith);
    const room = base.stems.length < MAX_STEMS;
    setDraft({
      ...base,
      mode: startMode ?? base.mode,
      stems: picked && room ? [...base.stems, newStem(picked.id)] : base.stems,
    });
    setReady(true);
    // A refresh should not pull the same stem again.
    if (startWith || startMode) window.history.replaceState(null, "", "/bouquet");
  }, [startMode, startWith]);

  const bouquet = useMemo<Bouquet>(() => {
    const { layout, ...record } = recordFromStems(draft.stems);
    return {
      ...record,
      mode: draft.mode,
      greenery: draft.greenery,
      font: draft.font,
      timestamp: 0,
      letter: { ...draft.letter, layout },
    };
  }, [draft]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(bouquet));
    } catch {
      // Private windows can refuse storage; building still works.
    }
  }, [bouquet, ready]);

  const update = useCallback(
    (change: Partial<Draft> | ((draft: Draft) => Partial<Draft>)) =>
      setDraft((prev) => ({ ...prev, ...(typeof change === "function" ? change(prev) : change) })),
    []
  );
  const write = useCallback(
    (letter: Partial<Draft["letter"]>) =>
      setDraft((prev) => ({ ...prev, letter: { ...prev.letter, ...letter } })),
    []
  );
  const clear = useCallback(() => setDraft((prev) => blank(prev.mode)), []);

  return { draft, bouquet, ready, update, write, clear, newStem };
}
