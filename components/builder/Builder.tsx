"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import SiteHeader from "@/components/SiteHeader";
import Stage from "@/components/bouquet/Stage";
import ArrangePanel from "@/components/builder/ArrangePanel";
import PickPanel from "@/components/builder/PickPanel";
import SendPanel, { type Sent } from "@/components/builder/SendPanel";
import WritePanel from "@/components/builder/WritePanel";
import { useDraft } from "@/components/builder/useDraft";
import { MAX_STEMS, MIN_STEMS } from "@/lib/bouquet-utils";
import type { Mode } from "@/types/bouquet";

const STEPS = ["Pick", "Arrange", "Write", "Send"];

export default function Builder({ mode, startWith }: { mode?: Mode; startWith?: string }) {
  const { draft, bouquet, ready, update, write, clear, newStem } = useDraft(mode, startWith);
  const [step, setStep] = useState(0);
  const [sent, setSent] = useState<Sent | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const flight = useRef<{ key: string; from: DOMRect } | null>(null);
  const enough = draft.stems.length >= MIN_STEMS;

  // The browser's own back button walks back through the steps.
  useEffect(() => {
    const follow = () => {
      const at = STEPS.findIndex((name) => `#${name.toLowerCase()}` === window.location.hash);
      setStep(Math.max(0, at));
    };
    window.addEventListener("popstate", follow);
    return () => window.removeEventListener("popstate", follow);
  }, []);

  const go = useCallback((next: number) => {
    window.history.pushState(null, "", `#${STEPS[next].toLowerCase()}`);
    setStep(next);
    window.scrollTo({ top: 0 });
    panel.current?.focus({ preventScroll: true });
  }, []);

  // A picked flower flies from the tray to its place in the bunch.
  useEffect(() => {
    const trip = flight.current;
    if (!trip) return;
    flight.current = null;
    const image = stage.current?.querySelector<HTMLElement>(`[data-stem="${trip.key}"]`);
    if (!image || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const to = image.getBoundingClientRect();
    const dx = trip.from.left + trip.from.width / 2 - (to.left + to.width / 2);
    const dy = trip.from.top + trip.from.height / 2 - (to.top + to.height / 2);
    image.animate(
      [
        { translate: `${dx}px ${dy}px`, scale: trip.from.width / to.width, easing: "cubic-bezier(.3,.1,.2,1)" },
        { translate: "0 0", scale: 1.1, offset: 0.72, easing: "ease-out" },
        { translate: "0 0", scale: 1 },
      ],
      { duration: 620 }
    );
  }, [draft.stems]);

  const add = (id: number, from: DOMRect) => {
    const stem = newStem(id);
    flight.current = { key: stem.key, from };
    // Hand-placed flowers keep their place; the rest make room.
    update(({ stems }) => (stems.length < MAX_STEMS ? { stems: [...stems, stem] } : {}));
  };
  const take = (match: (stem: { key: string; id: number }) => boolean) =>
    update(({ stems }) => {
      const at = stems.findLastIndex(match);
      return { stems: stems.filter((_, i) => i !== at) };
    });
  const startOver = () => {
    clear();
    setSent(null);
    go(0);
  };

  const at = enough ? step : 0;

  return (
    <div className="builder" data-step={STEPS[at].toLowerCase()} data-ready={ready}>
      <SiteHeader>
        <nav aria-label="Steps">
          <ol className="steps">
            {STEPS.map((name, i) => (
              <li key={name}>
                <button type="button" aria-current={i === at ? "step" : undefined} disabled={i > 0 && !enough} onClick={() => go(i)}>
                  {name}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </SiteHeader>

      <main className="bench">
        <section className="bench-stage" aria-label="Your bouquet">
          <Stage
            ref={stage}
            stems={draft.stems}
            mode={draft.mode}
            greenery={draft.greenery}
            wrap={draft.letter.wrap}
            onTake={at === 0 ? (key) => take((stem) => stem.key === key) : undefined}
            onMove={
              at === 1
                ? (key, spot) =>
                    update(({ stems }) => ({ stems: stems.map((stem) => (stem.key === key ? { ...stem, spot } : stem)) }))
                : undefined
            }
          />
        </section>

        <div className="panel" ref={panel} tabIndex={-1} key={at}>
          {at === 0 && <PickPanel draft={draft} onAdd={add} onRemove={(id) => take((stem) => stem.id === id)} />}
          {at === 1 && <ArrangePanel draft={draft} update={update} write={write} />}
          {at === 2 && <WritePanel draft={draft} update={update} write={write} />}
          {at === 3 && <SendPanel bouquet={bouquet} sent={sent} onSent={setSent} onStartOver={startOver} />}
        </div>
      </main>

      <div className="bench-bar">
        {at > 0 ? (
          <button type="button" className="text-button" onClick={() => go(at - 1)}>
            Back to {STEPS[at - 1].toLowerCase()}
          </button>
        ) : (
          draft.stems.length > 0 && (
            <button type="button" className="text-button" onClick={() => update({ stems: [] })}>
              Put them all back
            </button>
          )
        )}
        {at < 3 && (
          <button type="button" className="button" disabled={!enough} onClick={() => go(at + 1)}>
            {["Arrange them", "Write the card", "Send it"][at]}
          </button>
        )}
      </div>
    </div>
  );
}
