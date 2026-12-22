"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type Ref } from "react";
import { clampSpot, placeStems, wrapFor, STAGE_W } from "@/lib/bouquet-utils";
import { greens, INK, paper, RIM } from "@/lib/paper";
import type { Mode, Stem } from "@/types/bouquet";

interface StageProps {
  stems: Stem[];
  mode: Mode;
  greenery: number;
  wrap?: string;
  /** "closed" and "open" drive the unwrapping; leave it out for a plain bouquet. */
  state?: "closed" | "open";
  onTake?: (key: string) => void;
  onMove?: (key: string, spot: [number, number]) => void;
  ref?: Ref<HTMLDivElement>;
}

const rim = `polygon(${RIM.map(([x, y]) => `${x}cqw ${y}cqw`).join(",")})`;

const STEP: Record<string, [number, number]> = {
  ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2],
};

export default function Stage({ stems, mode, greenery, wrap, state, onTake, onMove, ref }: StageProps) {
  const box = useRef<HTMLDivElement>(null);
  const grip = useRef({ dx: 0, dy: 0 });
  const [drag, setDrag] = useState<{ key: string; x: number; y: number } | null>(null);
  const colors = wrapFor(mode, wrap);
  const green = greens[greenery] ?? greens[0];
  const placed = placeStems(stems);

  const at = (event: PointerEvent) => {
    const rect = box.current!.getBoundingClientRect();
    const unit = rect.width / STAGE_W;
    return { x: (event.clientX - rect.left) / unit, y: (event.clientY - rect.top) / unit };
  };

  const greenStyle = {
    width: `${green.width}cqw`,
    height: `${green.width * green.ratio}cqw`,
    left: `${green.left}cqw`,
    top: `${green.top}cqw`,
  };
  const line = { stroke: INK, strokeWidth: 0.55, strokeLinejoin: "round", strokeLinecap: "round" } as const;
  const crease = { ...line, strokeWidth: 0.3, fill: "none", opacity: 0.45 } as const;

  return (
    <div className="stage" data-state={state} ref={ref}>
      <div className="stage-box" ref={box}>
        <svg className="stage-paper stage-back" viewBox="0 0 100 112" aria-hidden="true">
          <path d={paper.back} fill={colors.fold} {...line} />
          <path d={paper.backCreases} {...crease} />
        </svg>
        <div className="stage-rim" style={{ clipPath: rim }}>
          <img
            key={`${mode}-${greenery}`}
            className="stage-green"
            src={`/art/${mode}/bush-${greenery + 1}.webp`}
            alt=""
            style={greenStyle}
            draggable={false}
          />
        </div>

        {placed.map((stem, index) => {
          const held = drag?.key === stem.key;
          const x = held ? drag.x : stem.x;
          const y = held ? drag.y : stem.y;
          const style = {
            "--x": x,
            "--y": y,
            "--size": stem.size,
            "--turn": `${stem.turn}deg`,
            "--i": index,
            zIndex: held ? 95 : stem.z,
          } as CSSProperties;
          const image = (
            <img
              src={`/art/${mode}/${stem.name}.webp`}
              alt={onTake || onMove ? "" : stem.name}
              data-stem={stem.key}
              draggable={false}
            />
          );

          if (onMove) {
            return (
              <button
                key={stem.key}
                type="button"
                className="bloom is-movable"
                data-held={held || undefined}
                style={style}
                aria-label={`${stem.name}. Drag, or use the arrow keys, to move it`}
                onPointerDown={(event) => {
                  if (event.button !== 0) return;
                  event.currentTarget.setPointerCapture(event.pointerId);
                  const point = at(event);
                  grip.current = { dx: stem.x - point.x, dy: stem.y - point.y };
                  setDrag({ key: stem.key, x: stem.x, y: stem.y });
                }}
                onPointerMove={(event) => {
                  if (!held) return;
                  const point = at(event);
                  setDrag({
                    key: stem.key,
                    x: Math.min(92, Math.max(8, point.x + grip.current.dx)),
                    y: Math.min(80, Math.max(8, point.y + grip.current.dy)),
                  });
                }}
                onPointerUp={() => {
                  if (held && (drag.x !== stem.x || drag.y !== stem.y)) {
                    onMove(stem.key, clampSpot(drag.x, drag.y));
                  }
                  setDrag(null);
                }}
                onPointerCancel={() => setDrag(null)}
                onKeyDown={(event: KeyboardEvent) => {
                  const step = STEP[event.key];
                  if (!step) return;
                  event.preventDefault();
                  onMove(stem.key, clampSpot(stem.x + step[0], stem.y + step[1]));
                }}
              >
                {image}
              </button>
            );
          }
          if (onTake) {
            return (
              <button
                key={stem.key}
                type="button"
                className="bloom is-takeable"
                style={style}
                aria-label={`Take out one ${stem.name}`}
                onClick={() => onTake(stem.key)}
              >
                {image}
              </button>
            );
          }
          return (
            <span key={stem.key} className="bloom" style={style}>
              {image}
            </span>
          );
        })}

        <svg className="stage-paper stage-front" viewBox="0 0 100 112" aria-hidden="true">
          <path d={paper.skirt} fill={colors.fold} {...line} />
          <path d={paper.skirtCreases} {...crease} />
          <path d={paper.left} fill={colors.fold} {...line} />
          <path d={paper.leftCrease} {...crease} />
          <path d={paper.right} fill={colors.paper} {...line} />
          <path d={paper.rightCrease} {...crease} />
        </svg>
        {state && (
          <svg className="stage-paper stage-cover" viewBox="0 0 100 112" aria-hidden="true">
            <g className="cover-left">
              <path d={paper.coverLeft} fill={colors.fold} {...line} />
            </g>
            <g className="cover-right">
              <path d={paper.coverRight} fill={colors.paper} {...line} />
              <path d={paper.coverCrease} {...crease} />
            </g>
          </svg>
        )}
        <svg className="stage-paper stage-ribbon" viewBox="0 0 100 112" aria-hidden="true">
          <path d={paper.tails} fill={colors.ribbon} {...line} />
          <path d={paper.loops} fill={colors.ribbon} {...line} />
          <path d={paper.knot} fill={colors.ribbon} {...line} />
        </svg>
      </div>
    </div>
  );
}
