"use client";

import { nanoid } from "nanoid";
import { Check, Copy, Share } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Card from "@/components/bouquet/Card";
import { keep } from "@/lib/keepsakes";
import { serializeBouquetToShareToken } from "@/lib/share-token";
import { supabase } from "@/lib/supabase";
import type { Bouquet } from "@/types/bouquet";

export interface Sent {
  /** The bouquet the link was made for; any later change needs a new link. */
  of: string;
  url: string;
}

interface Props {
  bouquet: Bouquet;
  sent: Sent | null;
  onSent: (sent: Sent) => void;
  onStartOver: () => void;
}

async function makeLink(bouquet: Bouquet) {
  if (supabase) {
    const { data, error } = await supabase
      .from("bouquets")
      .insert([
        {
          short_id: nanoid(8),
          mode: bouquet.mode,
          flowers: bouquet.flowers,
          letter: { ...bouquet.letter, font: bouquet.font },
          timestamp: bouquet.timestamp,
          greenery: bouquet.greenery,
          flowerOrder: bouquet.flowerOrder,
        },
      ])
      .select("id");
    if (!error && data?.length) return `/bouquet/${data[0].id}`;
  }
  // Without a database the whole bouquet travels inside the link.
  return `/bouquet/shared?d=${serializeBouquetToShareToken(bouquet)}`;
}

export default function SendPanel({ bouquet, sent, onSent, onStartOver }: Props) {
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const signature = JSON.stringify(bouquet);
  const url = sent?.of === signature ? sent.url : "";
  const to = bouquet.letter.recipient.replace(/[\s,]+$/, "");

  useEffect(() => setCanShare(typeof navigator.share === "function"), []);
  useEffect(() => {
    if (url) done.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [url]);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2400);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async (link: string) => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      field.current?.select();
    }
  };

  const create = async () => {
    setBusy(true);
    const dated = { ...bouquet, timestamp: Date.now() };
    const path = await makeLink(dated).finally(() => setBusy(false));
    keep(path, dated, "sent");
    onSent({ of: signature, url: window.location.origin + path });
  };

  return (
    <>
      <h1>{to ? `Send it to ${to}` : "Send it"}</h1>
      <Card letter={bouquet.letter} font={bouquet.font} />

      {url ? (
        <div className="sent" ref={done}>
          <p className="lead">The bouquet is wrapped. Anyone with this link can open it.</p>
          <div className="link-row">
            <input ref={field} readOnly value={url} aria-label="Link to the bouquet" onFocus={(event) => event.target.select()} />
            <button type="button" className="button" onClick={() => copy(url)}>
              {copied ? <Check size={16} strokeWidth={2.5} aria-hidden="true" /> : <Copy size={16} strokeWidth={2} aria-hidden="true" />}
              <span aria-live="polite">{copied ? "Copied" : "Copy link"}</span>
            </button>
          </div>
          <p className="actions">
            {canShare && (
              <button type="button" className="text-button"
                onClick={() => navigator.share({ title: "A bouquet for you", url }).catch(() => {})}>
                <Share size={16} strokeWidth={2} aria-hidden="true" /> Share
              </button>
            )}
            <a className="text-button" href={url} target="_blank" rel="noreferrer">See it as they will</a>
            <button type="button" className="text-button" onClick={onStartOver}>Make another</button>
          </p>
        </div>
      ) : (
        <button type="button" className="button" onClick={create} disabled={busy}>
          {busy ? "Making the link…" : "Make the link"}
        </button>
      )}
    </>
  );
}
