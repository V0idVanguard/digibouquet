"use client";

import { Shuffle } from "lucide-react";
import { wraps } from "@/data/data";
import type { Draft, useDraft } from "@/components/builder/useDraft";

interface Props {
  draft: Draft;
  update: ReturnType<typeof useDraft>["update"];
  write: ReturnType<typeof useDraft>["write"];
}

const GREENS = ["Long grass", "Fern", "Eucalyptus"];

export default function ArrangePanel({ draft, update, write }: Props) {
  const shuffle = () =>
    update(({ stems }) => {
      const next = stems.map((stem) => ({ ...stem, spot: null }));
      for (let i = next.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
      }
      return { stems: next };
    });

  return (
    <>
      <h1>Arrange them</h1>
      <p className="lead">Drag any flower to move it, or let them fall a new way.</p>
      <button type="button" className="button is-quiet" onClick={shuffle}>
        <Shuffle size={16} strokeWidth={2} aria-hidden="true" />
        New arrangement
      </button>

      <fieldset>
        <legend>Greenery</legend>
        <div className="greens">
          {GREENS.map((label, i) => (
            <label key={label}>
              <input type="radio" name="greenery" checked={draft.greenery === i} onChange={() => update({ greenery: i })} />
              <img src={`/art/${draft.mode}/bush-${i + 1}.webp`} alt="" draggable={false} />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {draft.mode === "color" && (
        <fieldset>
          <legend>Paper and ribbon</legend>
          <div className="papers">
            {wraps.map((wrap) => (
              <label key={wrap.id} title={wrap.label}>
                <input
                  type="radio"
                  name="wrap"
                  checked={draft.letter.wrap === wrap.id}
                  onChange={() => write({ wrap: wrap.id })}
                  aria-label={wrap.label}
                />
                <svg viewBox="0 0 40 48" aria-hidden="true">
                  <path d="M20 46 L3 14 L12 4 L28 4 L37 14 Z" fill={wrap.fold} />
                  <path d="M37 14 C30 19 21 24 14 34 L20 46 Z" fill={wrap.paper} />
                  <path d="M20 46 L3 14 L12 4 L28 4 L37 14 Z M37 14 C30 19 21 24 14 34" fill="none" stroke="#16201b" strokeWidth="1" strokeLinejoin="round" />
                  <path d="M13 36 L27 36 L25.5 41 L14.5 41 Z" fill={wrap.ribbon} stroke="#16201b" strokeWidth="1" strokeLinejoin="round" />
                </svg>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset>
        <legend>Drawn in</legend>
        <div className="switch">
          {(["color", "mono"] as const).map((mode) => (
            <label key={mode}>
              <input type="radio" name="mode" checked={draft.mode === mode} onChange={() => update({ mode })} />
              <span>{mode === "color" ? "Colour" : "Black and white"}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </>
  );
}
