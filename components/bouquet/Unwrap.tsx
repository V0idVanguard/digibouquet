"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import BouquetMusicPlayer from "@/components/bouquet/BouquetMusicPlayer";
import Card from "@/components/bouquet/Card";
import Stage from "@/components/bouquet/Stage";
import { readBouquet, stemsFromBouquet } from "@/lib/bouquet-utils";
import { keep } from "@/lib/keepsakes";
import type { Bouquet } from "@/types/bouquet";

export default function Unwrap({ bouquet }: { bouquet: Bouquet }) {
  const [open, setOpen] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const stems = useMemo(() => stemsFromBouquet(bouquet), [bouquet]);
  const { letter } = bouquet;
  const says = readBouquet(bouquet.flowers);

  useEffect(() => {
    if (!open) return;
    heading.current?.focus({ preventScroll: true });
    keep(window.location.pathname + window.location.search, bouquet, "received");
  }, [open, bouquet]);

  return (
    <main className="gift" data-open={open}>
      <div className="gift-stage">
        <Stage
          stems={stems}
          mode={bouquet.mode}
          greenery={bouquet.greenery}
          wrap={letter.wrap}
          state={open ? "open" : "closed"}
        />
        {!open && (
          <button type="button" className="gift-open" onClick={() => setOpen(true)}>
            <span className="tag">
              <span className="tag-to">{letter.recipient ? `For ${letter.recipient.replace(/[\s,]+$/, "")}` : "For you"}</span>
              {letter.sender && <span className="tag-from">from {letter.sender}</span>}
            </span>
            <span className="button">Unwrap the bouquet</span>
          </button>
        )}
      </div>

      {open && (
        <div className="gift-words">
          <h1 ref={heading} tabIndex={-1}>
            {letter.title?.trim() || "Hi, I made this bouquet for you!"}
          </h1>
          <Card letter={letter} font={bouquet.font} />
          <BouquetMusicPlayer songUrl={letter.songUrl} songTitle={letter.songTitle} />
          <section className="says">
            <h2>What the flowers say</h2>
            <dl>
              {says.map((flower) => (
                <div key={flower.name}>
                  <dt>{flower.name}</dt>
                  <dd>{flower.meaning}</dd>
                </div>
              ))}
            </dl>
          </section>
          <p className="gift-end">
            <Link href="/bouquet" className="button">
              Send one back
            </Link>
            <span>This bouquet is kept on the home page of this device.</span>
          </p>
        </div>
      )}
    </main>
  );
}
