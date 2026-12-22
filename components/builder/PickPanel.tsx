"use client";

import { Minus } from "lucide-react";
import { useState } from "react";
import { flowers } from "@/data/data";
import { MAX_STEMS, MIN_STEMS } from "@/lib/bouquet-utils";
import type { Draft } from "@/components/builder/useDraft";

interface Props {
  draft: Draft;
  onAdd: (id: number, from: DOMRect) => void;
  onRemove: (id: number) => void;
}

const progress = (total: number) => {
  if (total === 0) return `Pick ${MIN_STEMS} to ${MAX_STEMS} blooms.`;
  if (total < MIN_STEMS) return `${MIN_STEMS - total} more to make a bouquet.`;
  if (total < MAX_STEMS) return `That makes a bouquet. There is room for ${MAX_STEMS - total} more.`;
  return "Ten is a full bouquet. Take one out to swap it.";
};

export default function PickPanel({ draft, onAdd, onRemove }: Props) {
  const [about, setAbout] = useState<number | null>(null);
  const [refused, setRefused] = useState(0);
  const total = draft.stems.length;
  const flower = flowers.find((item) => item.id === about);

  return (
    <>
      <h1>Pick your flowers</h1>
      <div className="count" data-refused={refused || undefined} key={refused}>
        <span className="buds" aria-hidden="true">
          {Array.from({ length: MAX_STEMS }, (_, i) => (
            <i key={i} data-on={i < total || undefined} data-goal={i === MIN_STEMS - 1 || undefined} />
          ))}
        </span>
        <p aria-live="polite">{progress(total)}</p>
      </div>

      <ul className="tray">
        {flowers.map((item) => {
          const count = draft.stems.filter((stem) => stem.id === item.id).length;
          return (
            <li key={item.id} data-picked={count > 0 || undefined}>
              <button
                type="button"
                className="tray-pick"
                aria-label={`Add ${item.name}, ${item.meaning.toLowerCase()}`}
                onPointerEnter={(event) => event.pointerType === "mouse" && setAbout(item.id)}
                onFocus={() => setAbout(item.id)}
                onClick={(event) => {
                  setAbout(item.id);
                  if (total >= MAX_STEMS) return setRefused((n) => n + 1);
                  onAdd(item.id, event.currentTarget.querySelector("img")!.getBoundingClientRect());
                }}
              >
                <img src={`/art/${draft.mode}/${item.name}.webp`} alt="" width={420} height={420} draggable={false} />
                <span>{item.name}</span>
              </button>
              {count > 0 && (
                <button
                  type="button"
                  className="tray-less"
                  onClick={() => onRemove(item.id)}
                  aria-label={`Take out one ${item.name}, ${count} picked`}
                >
                  <b key={count}>{count}</b>
                  <Minus size={14} strokeWidth={2.5} aria-hidden="true" />
                </button>
              )}
            </li>
          );
        })}
      </ul>

      <p className="meaning" key={about ?? "none"}>
        {flower ? (
          <>
            <b>{flower.meaning}.</b> The {flower.name} is a birth flower for {flower.birthMonth}.
          </>
        ) : (
          "Every flower means something. Choose one to read it."
        )}
      </p>
    </>
  );
}
