import {
  Cog,
  Fuel,
  Thermometer,
  Wind,
  Fan,
  Settings2,
  Disc3,
  CarFront,
  Car,
  ShipWheel,
  Disc,
  GitFork,
  Zap,
  Snowflake,
  Armchair,
  Lightbulb,
  ShieldCheck,
  Wrench,
  type LucideIcon,
} from "lucide-react";
export interface System {
  name: string;
  icon: LucideIcon;
  assemblies: Assembly[];
}
export interface Assembly {
  id: string;
  name: string;
  parts: Part[];
}
export interface Reference {
  oem?: string;
  aftermarket?: string;
}
export interface Part {
  id: string;
  name: string;
  assembly: string;
  system: string;
  ref: number;
  reference: Reference;
  source: Source;
}
interface Source {
  label: string;
  verified: boolean;
}
const demo: Source = { label: "A6C6 demonstrācijas dati", verified: false };
function system(
  name: string,
  icon: LucideIcon,
  id: string,
  group: string,
  items: Record<string, string> = {},
): System {
  return {
    name,
    icon,
    assemblies: [
      {
        id,
        name: group,
        parts: Object.entries(items).map(([key, title], i) => ({
          id: id + "-" + key,
          name: title,
          ref: i + 1,
          assembly: group,
          system: name,
          source: demo,
          reference: {},
        })),
      },
    ],
  };
}
export const systems = [
  system("Dzinējs", Cog, "engine", "Dzinēja bloks"),
  system("Degvielas sistēma", Fuel, "fuel", "Degvielas padeve"),
  system("Dzesēšanas sistēma", Thermometer, "cooling", "Dzinēja dzesēšana", {
    radiator: "Radiators",
    pump: "Dzesēšanas šķidruma sūknis",
    thermostat: "Termostats",
    tank: "Izplešanās tvertne",
    hoses: "Dzesēšanas šķidruma šļūtenes",
    fan: "Dzesēšanas ventilators",
  }),
  system("Izplūdes sistēma", Wind, "exhaust", "Izpūtējs"),
  system("Turbokompresors", Fan, "turbo", "Turbīna"),
  system("Transmisija", Cog, "gearbox", "Pārnesumkārba"),
  system("Sajūgs / hidrotransformators", Disc3, "clutch", "Sajūga mezgls"),
  system("Priekšējā piekare", Settings2, "front", "Priekšējās ass mezgls", {
    shock: "Amortizators",
    spring: "Atspere",
    upper: "Augšējās sviras",
    knuckle: "Grozāmass",
    bearing: "Riteņa gultnis",
    joint: "Lodbalsts",
    lower: "Apakšējās sviras",
    bar: "Stabilizators",
    link: "Stabilizatora atsaites",
    rod: "Stūres stiepnis",
  }),
  system("Aizmugurējā piekare", CarFront, "rear", "Aizmugurējās ass mezgls"),
  system("Stūres sistēma", ShipWheel, "steering", "Stūres mehānisms"),
  system("Bremžu sistēma", Disc, "brakes", "Priekšējās bremzes", {
    disc: "Bremžu disks",
    caliper: "Bremžu suports",
    pads: "Bremžu kluči",
    carrier: "Suporta kronšteins",
    hose: "Bremžu šļūtene",
    sensor: "Nodiluma sensors (ja uzstādīts)",
    bolts: "Stiprinājumi",
  }),
  system("Piedziņa / quattro", GitFork, "drive", "Piedziņas vārpstas"),
  system("Elektroiekārta", Zap, "electric", "Elektroapgāde"),
  system("Klimata kontrole", Snowflake, "climate", "Kondicionētājs"),
  system("Virsbūve", Car, "body", "Virsbūves paneļi"),
  system("Salons", Armchair, "interior", "Sēdekļi"),
  system("Apgaismojums", Lightbulb, "lights", "Priekšējie lukturi"),
  system("Drošības sistēmas", ShieldCheck, "safety", "Drošības spilveni"),
  system("Apkopes detaļas", Wrench, "service", "Filtri"),
];
export const assemblies = systems.flatMap((s) => s.assemblies);
export const parts = assemblies.flatMap((a) => a.parts);
export const partById = new Map(parts.map((p) => [p.id, p]));
export const defaultAssembly = assemblies.find((a) => a.id === "front")!;
