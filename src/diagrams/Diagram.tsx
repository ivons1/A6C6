import { useEffect, useRef, useState } from "react";
import {
  Maximize,
  Minimize,
  Minus,
  Plus,
  RotateCcw,
  Move,
  ScanLine,
} from "lucide-react";
import { drawings, Paint } from "./Art";
import type { Assembly, Part } from "../catalog";
import { states, current, type ServiceEvent } from "../service";
const initial = { x: 0, y: 0, k: 1 };
export function Diagram({
  assembly,
  selected,
  onPick,
  events,
}: {
  assembly: Assembly;
  selected: Part;
  onPick: (p: Part) => void;
  events: ServiceEvent[];
}) {
  const [view, setView] = useState(initial);
  const [big, expand] = useState(false);
  const [tip, setTip] = useState("");
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(
    null,
  );
  const moved = useRef(false);
  const zoom = (by: number) =>
    setView((v) => ({ ...v, k: Math.min(3, Math.max(0.5, v.k + by)) }));
  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") expand(false);
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);
  return (
    <div className={"viewer" + (big ? " full" : "")}>
      <div className="demo" title="Oriģināla skice, nevis ražotāja rasējums">
        <ScanLine /> Demo diagramma
      </div>
      <button
        className="expand square"
        aria-label={big ? "Samazināt" : "Izvērst"}
        onClick={() => expand(!big)}
      >
        {big ? <Minimize /> : <Maximize />}
      </button>
      <svg
        className="canvas"
        viewBox="0 0 700 560"
        aria-label={assembly.name}
        onPointerDown={(e) => {
          moved.current = false;
          drag.current = { x: e.clientX, y: e.clientY, ox: view.x, oy: view.y };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const dx = e.clientX - d.x,
            dy = e.clientY - d.y;
          if (!moved.current && Math.hypot(dx, dy) < 5) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          moved.current = true;
          setTip("");
          const s = e.currentTarget.getScreenCTM()?.a || 1;
          setView({ ...view, x: d.ox + dx / s, y: d.oy + dy / s });
        }}
        onPointerLeave={() => {
          drag.current = null;
          setTip("");
        }}
        onPointerCancel={() => (drag.current = null)}
        onPointerUp={() => (drag.current = null)}
      >
        <Paint />
        <g
          transform={`translate(${view.x + 350} ${view.y + 280}) scale(${view.k}) translate(-350 -280)`}
        >
          <path
            d={
              assembly.id === "front"
                ? "M316 21L218 482M183 79L301 98M399 155L401 472M66 340L406 340M350 288L628 316M369 417L511 415M554 166L427 259"
                : assembly.id === "brakes"
                  ? "M61 291H610M278 105V478"
                  : "M44 287H655M218 83V488"
            }
            stroke="#71839a"
            strokeDasharray="5 6"
            opacity=".56"
            fill="none"
          />
          {assembly.parts.map((p) => {
            const {
              x,
              y,
              rotation,
              leader: [a, b, c, d, h, j],
              art,
            } = drawings[p.id];
            const choose = () => {
              onPick(p);
              setTip("");
            };
            return (
              <g
                className={"part " + current(events, p)}
                key={p.id}
                data-part={p.id}
                aria-label={p.name}
                aria-pressed={p === selected}
                role="button"
                tabIndex={0}
                onPointerEnter={(e) => {
                  if (!drag.current && e.pointerType === "mouse")
                    setTip(p.name);
                }}
                onPointerLeave={() => setTip("")}
                onFocus={() => setTip(p.name)}
                onBlur={() => setTip("")}
                onClick={() => {
                  if (!moved.current) choose();
                }}
                onKeyDown={(e) => {
                  if (["Enter", " "].includes(e.key)) {
                    e.preventDefault();
                    choose();
                  }
                }}
              >
                <g
                  className="drawing"
                  transform={`translate(${x} ${y}) rotate(${rotation})`}
                >
                  {art}
                </g>
                <path
                  d={`M${a} ${b}L${c} ${d} ${h} ${j}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <circle cx={h} cy={j} r="3" fill="currentColor" />
                <circle
                  className="bubble"
                  cx={a}
                  cy={b}
                  r="16"
                  stroke="currentColor"
                  strokeWidth="1.7"
                />
                <text
                  x={a}
                  y={b + 6}
                  textAnchor="middle"
                  fill="white"
                  fontSize="17"
                  fontWeight="650"
                >
                  {p.ref}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
      {tip && (
        <span className="tip" role="tooltip">
          {tip}
        </span>
      )}
      <div className="zoom">
        <button aria-label="Tālināt" onClick={() => zoom(-0.25)}>
          <Minus />
        </button>
        {Math.round(view.k * 100)}%
        <button aria-label="Tuvināt" onClick={() => zoom(0.25)}>
          <Plus />
        </button>
        <button aria-label="Atiestatīt skatu" onClick={() => setView(initial)}>
          <RotateCcw />
        </button>
      </div>
      <span className="pan">
        <Move /> Velciet, lai pārvietotu
      </span>
      <div className="legend">
        {["replaced", "check", "fault", "none"].map((k) => (
          <span key={k} className={k}>
            <i />
            {states[k as keyof typeof states]}
          </span>
        ))}
      </div>
    </div>
  );
}
