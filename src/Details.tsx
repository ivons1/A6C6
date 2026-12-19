import { useLayoutEffect, useRef } from "react";
import {
  Box,
  History,
  ChevronRight,
  Plus,
  ShieldQuestion,
  ChevronDown,
  ClipboardList,
} from "lucide-react";
import { partById, type Part } from "./catalog";
import { drawings } from "./diagrams/Art";
import {
  states,
  type ServiceEvent,
  type Status,
  dateLabel,
  money,
  historyFor,
  replaced,
} from "./service";
export function Badge({ status }: { status: Status }) {
  return (
    <span className={"badge " + status}>
      <i />
      {states[status]}
    </span>
  );
}
type Edit = (e?: ServiceEvent) => void;
export function Records({
  events,
  edit,
  compact = false,
}: {
  events: ServiceEvent[];
  edit: Edit;
  compact?: boolean;
}) {
  return events.length ? (
    <div className="records">
      {events.map((e) => (
        <button key={e.id} onClick={() => edit(e)}>
          <div>
            <strong>{compact ? e.type : partById.get(e.partId)!.name}</strong>
            <small>
              {dateLabel(e.date)} · {e.mileage.toLocaleString("lv-LV")} km
              {!compact && " · " + e.type}
            </small>
            {e.notes && <small>{e.notes}</small>}
          </div>
          {!compact && <Badge status={e.status} />}
          <b>{money(e.price * e.quantity + e.labor)}</b>
          <ChevronRight />
        </button>
      ))}
    </div>
  ) : (
    <div className="empty">
      <ClipboardList />
      Nav servisa ierakstu
    </div>
  );
}
function Preview({ part }: { part: Part }) {
  const ref = useRef<SVGGElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    const { x, y, width, height } = el.getBBox();
    el.ownerSVGElement!.setAttribute(
      "viewBox",
      [x - 6, y - 6, width + 12, height + 12].join(" "),
    );
  }, [part]);
  const { art, rotation } = drawings[part.id];
  return (
    <svg className="thumb" aria-hidden="true">
      <g ref={ref}>
        <g transform={`rotate(${part.id === "front-shock" ? 36 : rotation})`}>
          {art}
        </g>
      </g>
    </svg>
  );
}
export function Details({
  part,
  events,
  edit,
}: {
  part: Part;
  events: ServiceEvent[];
  edit: Edit;
}) {
  const rows = historyFor(events, part);
  const latest = rows[0];
  const lastReplacement = rows.find((e) => replaced([e]));
  const info = {
    Sistēma: part.system,
    Mezgls: part.assembly,
    "OEM numurs": latest?.oem || part.reference.oem || "Nav norādīts",
    Ražotājs: latest?.manufacturer || "Nav norādīts",
    "Pēdējā nomaiņa": lastReplacement ? dateLabel(lastReplacement.date) : "—",
    Nobraukums: latest ? latest.mileage.toLocaleString("lv-LV") + " km" : "—",
    "Detaļu cena": latest ? money(latest.price * latest.quantity) : "—",
    "Darba izmaksas": latest ? money(latest.labor) : "—",
    Serviss: latest?.workshop || "—",
  };
  return (
    <aside className="details panel">
      <header>
        <Box />
        Detaļas informācija
      </header>
      <div className="inside">
        <div className="identity">
          <Preview part={part} />
          <div>
            <small>Pozīcija Nr. {part.ref}</small>
            <h2>{part.name}</h2>
            <Badge status={latest?.status ?? "none"} />
          </div>
        </div>
        <button className="primary" onClick={() => edit()}>
          <Plus />
          Pievienot ierakstu
        </button>
        <dl>
          {Object.entries(info).map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        {latest?.notes && <p className="notes">{latest.notes}</p>}
        <details>
          <summary>
            <ShieldQuestion />
            Saderība nav pārbaudīta
            <ChevronDown />
          </summary>
          <small>
            Avots — {part.source.label}. Šī nav OEM shēma. Numuri no servisa
            ierakstiem nav apstiprināti.
          </small>
        </details>
      </div>
      <header>
        <History />
        Servisa vēsture<span className="count">{rows.length}</span>
      </header>
      <Records events={rows} edit={edit} compact />
    </aside>
  );
}
