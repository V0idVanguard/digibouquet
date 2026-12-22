"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { flowers } from "@/data/data";
import { flowerOfTheDay } from "@/lib/bouquet-utils";

/** Left to right: colours alternate, tall at the edges, low in the middle. */
const BED = ["rose", "daisy", "sunflower", "orchid", "peony", "anemone", "tulip", "carnation", "lily", "ranunculus", "zinnia", "dahlia"];
const HEIGHT = [0.96, 0.62, 0.84, 0.44, 0.56, 0.2, 0.32, 0.12, 0.5, 0.36, 0.86, 0.66];
const PHONE = new Set(["rose", "sunflower", "orchid", "anemone", "tulip", "lily", "zinnia"]);

export default function FlowerBed() {
  const router = useRouter();
  const bed = useRef<HTMLUListElement>(null);
  const [today, setToday] = useState("");
  const [pulled, setPulled] = useState("");

  useEffect(() => setToday(flowerOfTheDay(new Date()).name), []);
  useEffect(() => router.prefetch("/bouquet"), [router]);

  // Stems lean away from a passing hand, then spring upright.
  useEffect(() => {
    const list = bed.current;
    if (!list || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const stems = [...list.children].map((el) => ({ el: el as HTMLElement, x: 0, lean: 0, speed: 0 }));
    let frame = 0;
    let lastX: number | null = null;

    const measure = () => {
      for (const stem of stems) {
        const rect = stem.el.getBoundingClientRect();
        stem.x = rect.left + rect.width / 2;
      }
    };
    const tick = () => {
      let moving = false;
      for (const stem of stems) {
        stem.speed = (stem.speed - stem.lean * 0.055) * 0.9;
        stem.lean += stem.speed;
        if (Math.abs(stem.lean) > 0.02 || Math.abs(stem.speed) > 0.02) moving = true;
        else stem.lean = stem.speed = 0;
        stem.el.style.setProperty("--lean", `${stem.lean.toFixed(2)}deg`);
      }
      frame = moving ? requestAnimationFrame(tick) : 0;
    };
    const brush = (event: PointerEvent) => {
      const push = lastX === null ? 0 : Math.max(-40, Math.min(40, event.clientX - lastX));
      lastX = event.clientX;
      for (const stem of stems) {
        const near = Math.max(0, 1 - Math.abs(event.clientX - stem.x) / 130);
        stem.speed = Math.max(-1.6, Math.min(1.6, stem.speed + push * near * 0.02));
      }
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const leave = () => (lastX = null);

    measure();
    window.addEventListener("resize", measure);
    list.addEventListener("pointermove", brush);
    list.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", measure);
      list.removeEventListener("pointermove", brush);
      list.removeEventListener("pointerleave", leave);
    };
  }, []);

  const pull = (event: MouseEvent, name: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    if (pulled) return;
    setPulled(name);
    setTimeout(() => router.push(`/bouquet?with=${name}`), 380);
  };

  return (
    <ul className="bed" ref={bed} aria-label="Pull a stem to start a bouquet" data-pulled={Boolean(pulled)}>
      {BED.map((name, i) => {
        const flower = flowers.find((item) => item.name === name)!;
        const isToday = name === today;
        return (
          <li
            key={name}
            className={PHONE.has(name) || isToday ? undefined : "is-extra"}
            data-pulled={pulled === name || undefined}
            data-today={isToday || undefined}
            style={{ "--h": HEIGHT[i], "--i": i, "--tag": i < 2 ? "-22%" : i > 9 ? "-78%" : "-50%", zIndex: 20 - Math.round(HEIGHT[i] * 10) } as CSSProperties}
          >
            <Link href={`/bouquet?with=${name}`} prefetch={false} onClick={(event) => pull(event, name)} aria-label={`Start with a ${name}: ${flower.meaning.toLowerCase()}`}>
              <span className="bed-stem">
                <img src={`/art/stems/${name}.webp`} alt="" width={540} height={923} draggable={false} fetchPriority="high" />
              </span>
              <span className="bed-name" aria-hidden="true">
                <b>{name}</b>
                {isToday ? "Today’s flower" : flower.meaning}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
