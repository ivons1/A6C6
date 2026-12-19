import { createRoot } from "react-dom/client";
import { useLayoutEffect, useRef, useState } from "react";
import {
  Layers,
  Search,
  History,
  LayoutDashboard,
  Database,
  ChevronRight,
  ChevronDown,
  Plus,
  Pencil,
  Box,
  Menu,
  TriangleAlert,
  CheckCircle2,
  BookOpen,
  SlidersHorizontal,
} from "lucide-react";
import "@fontsource-variable/inter";

import {
  systems,
  assemblies,
  type Assembly,
  type Part,
  defaultAssembly,
} from "./catalog";
import {
  filters,
  ordered,
  totals,
  search,
  current,
  parse,
  empty,
  key,
  type Backup,
  type ServiceEvent,
} from "./service";
import { Modal, EventForm, VehicleForm, DataForm } from "./Forms";
import { Details, Records, Badge } from "./Details";
import { Diagram } from "./diagrams/Diagram";
import "./style.css";

function VehicleIcon() {
  return (
    <svg
      className="car"
      viewBox="0 0 152 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
    >
      <path d="M4 35L3 27Q4 21 13 19L37 15Q56 3 65 3Q84 1 97 5L121 15 143 18 146 25 147 35 133 37Q132 21 120 22Q109 22 107 38H46Q45 21 33 22Q20 22 20 38L6 37Z" />
      <path d="M44 15L59 7Q75 3 96 8L112 16Z M75 5L74 16 75 34M50 33H103M6 24L19 22 14 27H4M144 22L133 21 138 26H146M51 20H59M83 20H91" />
      {[33, 120].map((x) => (
        <g key={x}>
          <circle cx={x} cy="35" r="9" />
          <circle cx={x} cy="35" r="4" />
        </g>
      ))}
    </svg>
  );
}
function Systems({
  assembly,
  select,
}: {
  assembly: Assembly;
  select: (a: Assembly) => void;
}) {
  return (
    <div className="systems">
      {systems.map((s) => (
        <div key={s.name}>
          <button
            className={s.assemblies.includes(assembly) ? "active" : ""}
            onClick={() => select(s.assemblies[0])}
          >
            <s.icon />
            {s.name}
            <ChevronRight />
          </button>
          {s.assemblies.length > 1 &&
            s.assemblies.includes(assembly) &&
            s.assemblies.map((a) => (
              <button key={a.id} onClick={() => select(a)}>
                {a.name}
              </button>
            ))}
        </div>
      ))}
    </div>
  );
}
function Finder({
  events,
  choose,
}: {
  events: ServiceEvent[];
  choose: (p: Part) => void;
}) {
  const [q, query] = useState("");
  const [filter, set] = useState<keyof typeof filters>("all");
  const results = search(events, q, filter);
  return (
    <div className="finder">
      <input
        autoFocus
        aria-label="Meklēt"
        placeholder="Detaļa, numurs, sistēma vai piezīmes…"
        value={q}
        onChange={(e) => query(e.target.value)}
      />
      <label className="line">
        <SlidersHorizontal />
        <select
          aria-label="Filtrs"
          value={filter}
          onChange={(e) => set(e.target.value as keyof typeof filters)}
        >
          {Object.entries(filters).map(([v, n]) => (
            <option key={v} value={v}>
              {n}
            </option>
          ))}
        </select>
        {results.length}
      </label>
      <div className="results">
        {results.map((p) => (
          <button key={p.id} onClick={() => choose(p)}>
            <div>
              {p.name}
              <small>
                {p.system} · {p.assembly}
              </small>
            </div>
            <Badge status={current(events, p)} />
            <ChevronRight />
          </button>
        ))}
        {!results.length && <p>Nav atrasta neviena detaļa.</p>}
      </div>
    </div>
  );
}
function load() {
  try {
    const raw = localStorage.getItem(key);
    return { data: raw === null ? empty : parse(raw), error: "" };
  } catch {
    return {
      data: empty,
      error:
        "Lokālie dati nav pieejami vai ir bojāti. Atjaunojiet tos no kopijas.",
    };
  }
}
const pages = [
  ["Katalogs", BookOpen],
  ["Servisa vēsture", History],
  ["Pārskats", LayoutDashboard],
] as const;
const titles = {
  vehicle: "Automašīnas profils",
  data: "Datu pārvaldība",
  edit: "Servisa ieraksts",
  systems: "Auto sistēmas",
  search: "Detaļu meklēšana",
  list: "Mezgla detaļas",
};
function App() {
  const [initial] = useState(load);
  const [data, setData] = useState(initial.data);
  const [blocked, block] = useState(!!initial.error);
  const [error, fail] = useState("");
  const [notice, notify] = useState("");
  const timer = useRef<number>(0);
  const [page, go] = useState(0);
  const [modal, open] = useState<keyof typeof titles>();
  const [assembly, set] = useState(defaultAssembly);
  const [part, pick] = useState<Part | undefined>(assembly.parts[0]);
  const [entry, setEntry] = useState<ServiceEvent>();
  const events = ordered(data.events);
  const v = data.vehicle;
  const configured = !!(v.year && v.body && v.engine && v.drive && v.gearbox);
  function close() {
    open(undefined);
    fail("");
  }
  function edit(e?: ServiceEvent) {
    setEntry(e);
    open("edit");
  }
  function select(a: Assembly, p = a.parts[0]) {
    set(a);
    pick(p);
    go(0);
    close();
  }
  function persist(next: Backup, message = "Saglabāts") {
    if (blocked && modal !== "data") {
      fail(initial.error);
      return;
    }
    let validated;
    try {
      validated = parse(JSON.stringify(next));
    } catch (e) {
      fail((e as Error).message);
      return;
    }
    try {
      localStorage.setItem(key, JSON.stringify(validated));
    } catch {
      fail("Neizdevās saglabāt. Pārbaudiet vietu un pārlūka atļaujas.");
      return;
    }
    setData(validated);
    block(false);
    close();
    notify(message);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => notify(""), 2700);
  }
  useLayoutEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (!modal) open("search");
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [modal]);
  return (
    <>
      <div className="top">
        <div className="brand">
          <Layers /> A6C6 <span>Service Explorer</span>
        </div>
        <nav>
          {pages.map(([name, Icon], i) => (
            <button
              key={name}
              aria-current={page === i ? "page" : undefined}
              onClick={() => go(i)}
            >
              <Icon />
              {name}
            </button>
          ))}
        </nav>
        <button
          className="data"
          onClick={() => open("data")}
          aria-label="Datu pārvaldība"
        >
          <Database />
          <span>Dati</span>
          <ChevronDown />
        </button>
      </div>
      <div className="context">
        <button className="vehicle" onClick={() => open("vehicle")}>
          <VehicleIcon />
          <div>
            <strong>
              Audi A6 C6 <span>Typ 4F</span>
              <Pencil />
            </strong>
            {configured ? (
              <small>
                {v.year} · {v.body} · {v.engine} · {v.drive}
              </small>
            ) : (
              <small>
                <TriangleAlert />
                Automašīnas konfigurācija nav apstiprināta.
              </small>
            )}
          </div>
        </button>
        <button className="search" onClick={() => open("search")}>
          <Search />
          Meklēt detaļas, OEM, piezīmes…<kbd>Ctrl K</kbd>
        </button>
      </div>
      {blocked && <div role="alert">{initial.error}</div>}
      {page === 0 ? (
        <main>
          <aside className="panel sidebar">
            <header>
              <Layers />
              Auto sistēmas<span className="count">{systems.length}</span>
            </header>
            <Systems assembly={assembly} select={select} />
          </aside>
          <section className="panel center">
            <header>
              <button
                aria-label="Auto sistēmas"
                className="mobile square"
                onClick={() => open("systems")}
              >
                <Menu />
              </button>
              <div>
                <h1>
                  {part?.system ??
                    systems.find((s) => s.assemblies.includes(assembly))?.name}
                </h1>
                <small>
                  {assembly.name}{" "}
                  {part && " · " + assembly.parts.length + " detaļas"}
                </small>
              </div>
              {part && (
                <button
                  className="list"
                  aria-label="Mezgla detaļas"
                  onClick={() => open("list")}
                >
                  <Layers />
                  <span>Detaļas</span>
                  <ChevronDown />
                </button>
              )}
            </header>
            {part ? (
              <Diagram
                key={assembly.id}
                assembly={assembly}
                selected={part}
                onPick={pick}
                events={events}
              />
            ) : (
              <div className="empty">
                <Box />
                Diagramma vēl nav pievienota
                {assemblies
                  .filter((a) => a.parts.length)
                  .map((a) => (
                    <button key={a.id} onClick={() => select(a)}>
                      {a.name}
                      <ChevronRight />
                    </button>
                  ))}
              </div>
            )}
          </section>
          {part ? (
            <Details part={part} edit={edit} events={events} />
          ) : (
            <aside className="panel details empty">
              Izvēlieties mezglu ar diagrammu.
            </aside>
          )}
        </main>
      ) : (
        <section className="page panel">
          <header>
            <h1>{pages[page][0]}</h1>
            <button className="primary" onClick={() => edit()}>
              <Plus />
              Pievienot ierakstu
            </button>
          </header>
          {page === 2 && (
            <>
              <div className="metrics">
                {Object.entries(totals(events)).map(([label, value]) => (
                  <div key={label}>
                    {label}
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
              <h2>Pēdējie darbi</h2>
            </>
          )}
          <Records
            events={page === 2 ? events.slice(0, 5) : events}
            edit={edit}
          />
        </section>
      )}
      {modal && (
        <Modal title={titles[modal]} close={close}>
          {modal === "systems" && (
            <Systems assembly={assembly} select={select} />
          )}
          {modal === "list" && (
            <div className="results">
              {assembly.parts.map((p) => (
                <button key={p.id} onClick={() => select(assembly, p)}>
                  <div>
                    {p.ref}. {p.name}
                  </div>
                  <Badge status={current(events, p)} />
                  <ChevronRight />
                </button>
              ))}
            </div>
          )}
          {modal === "search" && (
            <Finder
              events={events}
              choose={(p) =>
                select(
                  assemblies.find((a) => a.parts.includes(p))!,
                  p,
                )
              }
            />
          )}
          {modal === "vehicle" && (
            <VehicleForm
              v={v}
              save={(vehicle) => persist({ ...data, vehicle })}
            />
          )}
          {modal === "data" && (
            <DataForm
              data={data}
              restore={(d) => persist(d, "Dati atjaunoti")}
            />
          )}
          {modal === "edit" && (
            <EventForm
              entry={entry}
              initialPart={part?.id ?? defaultAssembly.parts[0].id}
              mileage={v.mileage}
              save={(row) =>
                persist({
                  ...data,
                  events: entry
                    ? data.events.map((e) => (e.id === row.id ? row : e))
                    : [row, ...data.events],
                })
              }
              remove={(row) =>
                persist(
                  {
                    ...data,
                    events: data.events.filter((e) => e.id !== row.id),
                  },
                  "Ieraksts dzēsts",
                )
              }
            />
          )}
          {error && <p role="alert">{error}</p>}
        </Modal>
      )}
      {notice && (
        <div className="toast" role="status">
          <CheckCircle2 />
          {notice}
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
