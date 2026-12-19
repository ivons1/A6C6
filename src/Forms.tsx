import { useEffect, useRef, useState, type ReactNode } from "react";
import { Download, Upload, Save, X, Trash2 } from "lucide-react";
import { partById, parts } from "./catalog";
import {
  profile,
  choices,
  backup,
  csv,
  parse,
  types,
  states,
  type Backup,
  type ServiceEvent,
  type Vehicle,
} from "./service";
export function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog aria-label={title} ref={ref} onCancel={close}>
      <header>
        <h2>{title}</h2>
        <button className="square" onClick={close} aria-label="Aizvērt">
          <X />
        </button>
      </header>
      {children}
    </dialog>
  );
}
function SaveButton() {
  return (
    <button className="primary">
      <Save />
      Saglabāt
    </button>
  );
}
export function VehicleForm({
  v,
  save,
}: {
  v: Vehicle;
  save: (v: Vehicle) => void;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fields = Object.fromEntries(
          new FormData(e.currentTarget),
        ) as Record<string, string>;
        save({ ...v, ...fields, vin: fields.vin.toUpperCase() });
      }}
    >
      <strong>Audi A6 · C6 / Typ 4F</strong>
      <div className="fields">
        {(Object.keys(profile) as (keyof typeof profile)[]).map((k) => (
          <label key={k}>
            {profile[k]}
            {k === "body" || k === "drive" ? (
              <select name={k} defaultValue={v[k]}>
                <option value="">Nav norādīts</option>
                {choices[k].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ) : (
              <input
                name={k}
                maxLength={k === "vin" ? 17 : 120}
                defaultValue={v[k]}
                inputMode={
                  ["year", "volume", "mileage"].includes(k) ? "numeric" : "text"
                }
              />
            )}
          </label>
        ))}
      </div>
      <small>
        VIN glabājas tikai šajā pārlūkā. Detaļu saderība jāpārbauda atsevišķi.
      </small>
      <footer>
        <SaveButton />
      </footer>
    </form>
  );
}
const fields = {
  previous: "Iepriekšējais ražotājs",
  manufacturer: "Jaunais ražotājs",
  oem: "OEM numurs",
  aftermarket: "Analoga numurs",
  quantity: "Daudzums",
  price: "Vienības cena (€)",
  labor: "Darba izmaksas (€)",
  workshop: "Serviss",
};
function today() {
  const d = new Date();
  return new Date(+d - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
function uid() {
  return Array.from(crypto.getRandomValues(new Uint32Array(4)), (x) =>
    x.toString(16).padStart(8, "0"),
  ).join("");
}
export function EventForm({
  entry,
  initialPart,
  save,
  remove,
  mileage,
}: {
  entry?: ServiceEvent;
  initialPart: string;
  save: (v: ServiceEvent) => void;
  remove: (v: ServiceEvent) => void;
  mileage: string;
}) {
  const [status, setStatus] = useState<string>(entry?.status ?? "replaced");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.currentTarget));
        save({
          ...f,
          id: entry?.id ?? uid(),
          vehicleId: "local",
          mileage: Number(f.mileage),
          quantity: Number(f.quantity),
          price: Number(f.price),
          labor: Number(f.labor),
        } as ServiceEvent);
      }}
    >
      <label>
        Detaļa
        <select name="partId" defaultValue={entry?.partId ?? initialPart}>
          {parts.map((p) => (
            <option value={p.id} key={p.id}>
              {p.name} · {p.system}
            </option>
          ))}
        </select>
      </label>
      <div className="fields">
        <label>
          Datums
          <input
            name="date"
            type="date"
            required
            defaultValue={entry?.date ?? today()}
          />
        </label>
        <label>
          Nobraukums (km)
          <input
            name="mileage"
            type="number"
            min="0"
            max="999999999"
            required
            defaultValue={entry?.mileage ?? mileage}
          />
        </label>
        <label>
          Darba veids
          <select
            name="type"
            defaultValue={entry?.type}
            onChange={(e) =>
              setStatus(e.target.value === "Nomaiņa" ? "replaced" : "none")
            }
          >
            {types.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          Statuss
          <select
            name="status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {Object.entries(states).map(([v, n]) => (
              <option key={v} value={v}>
                {n}
              </option>
            ))}
          </select>
        </label>
        {(Object.keys(fields) as (keyof typeof fields)[]).map((k) => (
          <label key={k}>
            {fields[k]}
            {k === "quantity" || k === "price" || k === "labor" ? (
              <input
                type="number"
                name={k}
                required
                min={k === "quantity" ? 1 : 0}
                max={k === "quantity" ? 9999 : 1000000}
                step={k === "quantity" ? 1 : 0.01}
                defaultValue={entry?.[k] ?? (k === "quantity" ? 1 : 0)}
              />
            ) : (
              <input name={k} defaultValue={entry?.[k]} maxLength={240} />
            )}
          </label>
        ))}
      </div>
      <label>
        Piezīmes
        <textarea
          name="notes"
          rows={2}
          defaultValue={entry?.notes}
          maxLength={5000}
        />
      </label>
      <footer>
        {entry && (
          <button
            type="button"
            className="danger"
            onClick={() => {
              if (
                confirm(
                  "Dzēst ierakstu par detaļu “" +
                    partById.get(entry.partId)!.name +
                    "”?",
                )
              )
                remove(entry);
            }}
          >
            <Trash2 />
            Dzēst
          </button>
        )}
        <SaveButton />
      </footer>
    </form>
  );
}
function download(body: string, ext: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([body], {
      type: ext === "json" ? "application/json" : "text/csv;charset=utf-8",
    }),
  );
  link.download = "A6C6-" + today() + "." + ext;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}
export function DataForm({
  data,
  restore,
}: {
  data: Backup;
  restore: (d: Backup) => void;
}) {
  const [include, toggle] = useState(false);
  const [error, fail] = useState("");
  return (
    <div className="transfer">
      <p>
        Rezerves kopijā saglabā automašīnas profilu un servisa vēsturi. CSV
        failā iekļauj tikai servisa ierakstus.
      </p>
      <label className="line">
        <input
          type="checkbox"
          checked={include}
          onChange={(e) => toggle(e.target.checked)}
        />
        Iekļaut VIN eksportā
      </label>
      <small>
        Pirms kopīgošanas pārbaudiet, vai piezīmēs nav personas datu.
      </small>
      <footer>
        <button onClick={() => download(backup(data, include), "json")}>
          <Download />
          Eksportēt JSON
        </button>
        <button onClick={() => download(csv(data, include), "csv")}>
          <Download />
          Eksportēt CSV
        </button>
      </footer>
      <h3>
        <Upload /> Atjaunot no JSON
      </h3>
      <label>
        Izvēlieties rezerves kopiju
        <input
          type="file"
          accept=".json,application/json"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            fail("");
            if (!file) return;
            try {
              if (file.size > 15_000_000) throw Error("Fails pārsniedz 15 MB.");
              const next = parse(await file.text());
              if (
                confirm(
                  "Aizstāt visu profilu un vēsturi ar rezerves kopiju? Ierakstu skaits — " +
                    next.events.length +
                    ". Ja kopijā nav VIN, tas tiks dzēsts.",
                )
              )
                restore(next);
            } catch (err) {
              fail(
                err instanceof Error ? err.message : "Neizdevās nolasīt failu.",
              );
            }
          }}
        />
      </label>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
