"use client";

import { useRef } from "react";
import BouquetMusicPlayer from "@/components/bouquet/BouquetMusicPlayer";
import { fontClass } from "@/components/bouquet/Card";
import { cardColors, cardFonts } from "@/data/data";
import { MESSAGE_LIMIT } from "@/lib/bouquet-utils";
import { getMusicEmbed } from "@/lib/music-utils";
import type { Draft, useDraft } from "@/components/builder/useDraft";

interface Props {
  draft: Draft;
  update: ReturnType<typeof useDraft>["update"];
  write: ReturnType<typeof useDraft>["write"];
}

const OPENERS = [
  "I saw these and thought of you.",
  "Thank you for ",
  "I miss you. ",
  "I'm sorry about ",
];

export default function WritePanel({ draft, update, write }: Props) {
  const area = useRef<HTMLTextAreaElement>(null);
  const { letter } = draft;
  const left = MESSAGE_LIMIT - letter.message.length;
  const songIsOdd = Boolean(letter.songUrl?.trim()) && !getMusicEmbed(letter.songUrl);

  return (
    <>
      <h1>Write the card</h1>
      <div className={`letter is-editing ${fontClass(draft.font)}`} style={{ backgroundColor: letter.cardColor }}>
        <label className="letter-to">
          <span>Dear</span>
          <input value={letter.recipient} maxLength={80} placeholder="Beloved," autoComplete="off"
            onChange={(event) => write({ recipient: event.target.value })} />
        </label>
        <textarea
          ref={area}
          aria-label="Your message"
          value={letter.message}
          maxLength={MESSAGE_LIMIT}
          rows={4}
          placeholder="I have so much to tell you, but only this much space on this card! Still, you must know..."
          onChange={(event) => write({ message: event.target.value })}
        />
        <label className="letter-sign">
          With love,
          <input value={letter.sender} maxLength={80} placeholder="Secret Admirer" autoComplete="off"
            onChange={(event) => write({ sender: event.target.value })} />
        </label>
      </div>

      {letter.message === "" ? (
        <div className="openers">
          <span>Start with</span>
          {OPENERS.map((line) => (
            <button key={line} type="button" onClick={() => { write({ message: line }); area.current?.focus(); }}>
              {line.trim()}
            </button>
          ))}
        </div>
      ) : (
        left <= 120 && <p className="note" role="status">{left} characters left</p>
      )}

      <div className="pair">
        <fieldset>
          <legend>Written in</legend>
          <div className="hands">
            {cardFonts.map((font) => (
              <label key={font.value} title={font.label} className={fontClass(font.value)}>
                <input type="radio" name="font" checked={draft.font === font.value} aria-label={font.label}
                  onChange={() => update({ font: font.value })} />
                <span aria-hidden="true">Aa</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Card</legend>
          <div className="dots">
            {cardColors.map((color) => (
              <label key={color.value} title={color.label}>
                <input type="radio" name="card" checked={letter.cardColor === color.value} aria-label={color.label}
                  onChange={() => write({ cardColor: color.value })} />
                <span aria-hidden="true" style={{ backgroundColor: color.value }} />
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="fields">
        <label className="field">
          <span>Heading above the card</span>
          <input value={letter.title} maxLength={120} placeholder="Hi, I made this bouquet for you!" autoComplete="off"
            onChange={(event) => write({ title: event.target.value })} />
        </label>
        <label className="field">
          <span>A song to go with it</span>
          <input type="url" inputMode="url" value={letter.songUrl} maxLength={500} autoComplete="off"
            placeholder="YouTube, Spotify or SoundCloud link"
            aria-invalid={songIsOdd || undefined} aria-describedby={songIsOdd ? "song-help" : undefined}
            onChange={(event) => write({ songUrl: event.target.value, songTitle: "" })} />
        </label>
      </div>
      {songIsOdd && (
        <p className="note is-problem" id="song-help">
          This link won&rsquo;t play here. Paste one from YouTube, Spotify or SoundCloud.
        </p>
      )}
      <BouquetMusicPlayer songUrl={letter.songUrl} songTitle={letter.songTitle} />
    </>
  );
}
