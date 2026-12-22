"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import Stage from "@/components/bouquet/Stage";
import { cleanBouquet, stemsFromBouquet } from "@/lib/bouquet-utils";
import { DRAFT_KEY, letGo, readKeepsakes, type Keepsake } from "@/lib/keepsakes";
import { parseBouquetFromShareToken } from "@/lib/share-token";

/** Shown on the call to action: a bouquet left half made is worth coming back to. */
export function StartButton() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    try {
      const draft = cleanBouquet(JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null"));
      setCount(draft ? draft.flowers.reduce((sum, flower) => sum + flower.count, 0) : 0);
    } catch {
      setCount(0);
    }
  }, []);
  return (
    <>
      <Link href="/bouquet" className="button">
        {count ? "Finish your bouquet" : "Build a bouquet"}
      </Link>
      <Link href="/bouquet?mode=mono" className="text-button">
        Build it in black and white
      </Link>
    </>
  );
}

export default function Kept() {
  const [list, setList] = useState<Keepsake[]>([]);
  useEffect(() => setList(readKeepsakes()), []);
  if (!list.length) return null;

  return (
    <section className="kept" aria-labelledby="kept-title">
      <h2 id="kept-title">Kept on this device</h2>
      <ul>
        {list.map((item) => {
          const bouquet = parseBouquetFromShareToken(item.token);
          if (!bouquet) return null;
          const who = item.kind === "sent" ? `For ${item.name || "someone"}` : `From ${item.name || "someone"}`;
          return (
            <li key={item.href}>
              <Link href={item.href} prefetch={false}>
                <Stage stems={stemsFromBouquet(bouquet)} mode={bouquet.mode} greenery={bouquet.greenery} wrap={bouquet.letter.wrap} />
                <span>{who}</span>
                <time dateTime={new Date(item.at).toISOString()}>
                  {new Date(item.at).toLocaleDateString(undefined, { day: "numeric", month: "long" })}
                </time>
              </Link>
              <button type="button" aria-label={`Remove the bouquet ${who.toLowerCase()} from this device`} onClick={() => setList(letGo(item.href))}>
                <X size={16} strokeWidth={2} />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
