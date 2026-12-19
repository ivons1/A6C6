import { z } from "zod";
import { parts, partById, type Part } from "./catalog";
export const states = {
  none: "Nav datu",
  replaced: "Nomainīta",
  check: "Jāpārbauda",
  fault: "Bojāta",
};
export type Status = keyof typeof states;
export const types = ["Nomaiņa", "Pārbaude", "Remonts", "Apkope"] as const;
export const profile = {
  year: "Ražošanas gads",
  body: "Virsbūve",
  engine: "Dzinēja apzīmējums",
  engineCode: "Dzinēja kods",
  volume: "Tilpums (cm³)",
  gearbox: "Pārnesumkārbas tips",
  gearCode: "Pārnesumkārbas kods",
  drive: "Piedziņa",
  vin: "VIN",
  mileage: "Pašreizējais nobraukums (km)",
};
export const choices = {
  body: ["Sedan", "Avant", "Allroad"],
  drive: ["FWD", "quattro"],
} as const;
const str = z.string().max(5000),
  digits = z.string().regex(/^\d{0,9}$/);
const vehicle = z.strictObject({
  id: z.literal("local"),
  make: z.literal("Audi"),
  model: z.literal("A6"),
  generation: z.literal("C6 / Typ 4F"),
  year: z
    .string()
    .regex(/^\d{4}$/)
    .or(z.literal("")),
  body: z.enum(choices.body).or(z.literal("")),
  engine: str,
  engineCode: str,
  volume: digits,
  gearbox: str,
  gearCode: str,
  drive: z.enum(choices.drive).or(z.literal("")),
  vin: z
    .string()
    .regex(/^[A-HJ-NPR-Z0-9]{17}$/)
    .or(z.literal(""))
    .default(""),
  mileage: digits,
});
const cost = z
  .number()
  .min(0)
  .max(1000000)
  .refine((n) => Number(n.toFixed(2)) === n);
const event = z.strictObject({
  id: str.trim().min(1),
  vehicleId: z.literal("local"),
  partId: str.refine((id) => partById.has(id)),
  date: z.iso.date(),
  mileage: z.int().min(0).max(999999999),
  type: z.enum(types),
  status: z.enum(["none", "replaced", "check", "fault"]),
  previous: str,
  manufacturer: str,
  oem: str,
  aftermarket: str,
  quantity: z.int().min(1).max(9999),
  price: cost,
  labor: cost,
  workshop: str,
  notes: str,
});
const schema = z.strictObject({
  version: z.literal(1),
  vehicle,
  events: z
    .array(event)
    .refine((rows) => new Set(rows.map((e) => e.id)).size === rows.length),
});
export type Vehicle = z.infer<typeof vehicle>;
export type ServiceEvent = z.infer<typeof event>;
export type Backup = z.infer<typeof schema>;
export const key = "a6c6.v1";
export const empty: Backup = {
  version: 1,
  vehicle: {
    id: "local",
    make: "Audi",
    model: "A6",
    generation: "C6 / Typ 4F",
    year: "",
    body: "",
    engine: "",
    engineCode: "",
    volume: "",
    gearbox: "",
    gearCode: "",
    drive: "",
    vin: "",
    mileage: "",
  },
  events: [],
};
export function parse(raw: string): Backup {
  let value;
  try {
    value = JSON.parse(raw);
  } catch {
    throw Error("Nederīgs JSON fails.");
  }
  const result = schema.safeParse(value);
  if (result.success) return result.data;
  const [field, index] = result.error.issues[0].path;
  if (field === "vehicle")
    throw Error(
      "Nederīgi automašīnas dati. Pārbaudiet skaitļus un VIN (17 rakstzīmes).",
    );
  if (field === "events")
    throw Error(
      typeof index === "number"
        ? "Nederīgs servisa ieraksts Nr. " +
            (index + 1) +
            ". Pārbaudiet detaļu, datumu un laukus."
        : "Nederīgi vai atkārtoti servisa ieraksti.",
    );
  throw Error("Nederīga rezerves kopija vai versija.");
}
export function ordered(events: ServiceEvent[]) {
  return [...events].sort(
    (a, b) => b.date.localeCompare(a.date) || b.mileage - a.mileage,
  );
}
export const historyFor = (events: ServiceEvent[], p: Part) =>
  events.filter((e) => e.partId === p.id);
export const current = (events: ServiceEvent[], p: Part): Status =>
  events.find((e) => e.partId === p.id)?.status ?? "none";
export const replaced = (events: ServiceEvent[]) =>
  events.some((e) => e.type === "Nomaiņa" || e.status === "replaced");
export const filters = {
  all: "Visas detaļas",
  replaced: "Ir nomaiņas ieraksts",
  missing: "Nav nomaiņas ieraksta",
  check: "Jāpārbauda",
  fault: "Bojāta",
  history: "Ir servisa vēsture",
};
const normalize = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").trim();
export function search(
  events: ServiceEvent[],
  q: string,
  filter: keyof typeof filters,
) {
  return parts.filter((p) => {
    const rows = historyFor(events, p);
    return (
      (filter === "all" ||
        (filter === "history"
          ? rows.length
          : filter === "missing"
            ? !replaced(rows)
            : filter === "replaced"
              ? replaced(rows)
              : current(rows, p) === filter)) &&
      normalize(
        [
          p.name,
          p.system,
          p.assembly,
          p.reference.oem,
          p.reference.aftermarket,
          ...rows.flatMap((e) => [
            e.oem,
            e.aftermarket,
            e.notes,
            e.workshop,
            e.manufacturer,
          ]),
        ].join(" "),
      ).includes(normalize(q))
    );
  });
}
export const money = (n: number) =>
  n.toLocaleString("lv-LV", { style: "currency", currency: "EUR" });
export const dateLabel = (d: string) => d.split("-").reverse().join(".") + ".";
export function totals(events: ServiceEvent[]) {
  const materials =
    events.reduce((a, e) => a + e.quantity * Math.round(e.price * 100), 0) /
    100;
  const labor = events.reduce((a, e) => a + Math.round(e.labor * 100), 0) / 100;
  return {
    "Detaļas katalogā": parts.length,
    "Ar nomaiņas ierakstu": search(events, "", "replaced").length,
    Jāpārbauda: search(events, "", "check").length,
    Bojātas: search(events, "", "fault").length,
    "Paveiktie darbi": events.length,
    "Detaļu izmaksas": money(materials),
    "Darba izmaksas": money(labor),
    "Kopējās izmaksas": money(materials + labor),
  };
}
function redact(data: Backup, include: boolean) {
  const vin = data.vehicle.vin;
  if (include || !vin) return data;
  const pattern = new RegExp(vin, "gi");
  function scrub<T extends object>(row: T): T {
    return Object.fromEntries(
      Object.entries(row).map(([k, v]) => [
        k,
        typeof v === "string" ? v.replace(pattern, "[VIN]") : v,
      ]),
    ) as T;
  }
  return {
    ...data,
    vehicle: scrub({ ...data.vehicle, vin: "" }),
    events: data.events.map(scrub),
  };
}
export function backup(data: Backup, include = false) {
  const safe = redact(data, include);
  return JSON.stringify(
    safe,
    (k, v) => (k === "vin" && !include ? undefined : v),
    2,
  );
}
export function csv(data: Backup, include = false) {
  const safe = redact(data, include);
  const header = [
    "ID",
    "Auto ID",
    "Detaļas ID",
    "Detaļa",
    "Datums",
    "Nobraukums",
    "Darbs",
    "Iepriekšējais ražotājs",
    "Ražotājs",
    "OEM",
    "Analogs",
    "Daudzums",
    "Cena",
    "Darba izmaksas",
    "Serviss",
    "Piezīmes",
    "Statuss",
  ];
  const rows = safe.events.map((e) => [
    e.id,
    e.vehicleId,
    e.partId,
    partById.get(e.partId)!.name,
    e.date,
    e.mileage,
    e.type,
    e.previous,
    e.manufacturer,
    e.oem,
    e.aftermarket,
    e.quantity,
    e.price,
    e.labor,
    e.workshop,
    e.notes,
    states[e.status],
  ]);
  if (include) {
    header.push("VIN");
    rows.forEach((r) => r.push(safe.vehicle.vin));
  }
  return (
    "\ufeff" +
    [header, ...rows]
      .map((row) =>
        row
          .map(
            (cell) =>
              '"' +
              String(cell)
                .replace(/^(?=\s*[=+@-]|[\t\r\n])/, "'")
                .replaceAll('"', '""') +
              '"',
          )
          .join(","),
      )
      .join("\r\n")
  );
}
