import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { assemblies } from "../src/catalog";
import {
  backup,
  empty,
  parse,
  totals,
  csv,
  ordered,
  search,
  type ServiceEvent,
  type Backup,
} from "../src/service";

const url = pathToFileURL(resolve("dist/index.html")).href;
const row: ServiceEvent = {
  id: "first",
  vehicleId: "local",
  partId: "front-spring",
  date: "2025-01-01",
  mileage: 102,
  type: "Nomaiņa",
  previous: "",
  manufacturer: "",
  oem: "",
  aftermarket: "",
  quantity: 2,
  price: 13.33,
  labor: 10,
  workshop: "",
  notes: "",
  status: "replaced",
};
const data: Backup = { ...empty, events: [row] };
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
async function add(page: Page, mileage = "123") {
  await button(page, "Pievienot ierakstu").click();
  await page.getByLabel("Nobraukums (km)").fill(mileage);
  await page.getByLabel("Piezīmes").fill("Pārbaudes teksts");
  await button(page, "Saglabāt").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}
test.describe("Offline browser", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(url);
  });
  test("initializes without assuming a configuration", async ({ page }) => {
    await expect(
      page.getByText("Automašīnas konfigurācija nav apstiprināta."),
    ).toBeVisible();
    await expect(page.locator(".sidebar button")).toHaveCount(19);
    await expect(page.locator(".identity h2")).toHaveText("Amortizators");
  });
  test("unavailable category links to usable assemblies", async ({ page }) => {
    await button(page, "Dzinējs").click();
    await expect(page.getByText("Diagramma vēl nav pievienota")).toBeVisible();
    await button(page, "Priekšējās bremzes").click();
    await expect(page.locator(".identity h2")).toHaveText("Bremžu disks");
  });
  for (const a of assemblies.filter((a) => a.parts.length)) {
    test("maps each selectable callout in " + a.id, async ({ page }) => {
      await button(page, a.parts[0].system).click();
      await expect(page.locator(".part")).toHaveCount(a.parts.length);
      for (const p of a.parts) {
        const g = page.locator('[data-part="' + p.id + '"]');
        await expect(g.locator("text")).toHaveText(String(p.ref));
        await g.locator("text").click();
        await expect(page.locator(".identity h2")).toHaveText(p.name);
        await expect(g).toHaveAttribute("aria-pressed", "true");
      }
    });
  }
  test("keyboard selection, zoom, drag and reset", async ({ page }) => {
    await button(page, "Atspere").press("Enter");
    await expect(page.locator(".identity h2")).toHaveText("Atspere");
    await button(page, "Tuvināt").click();
    await expect(page.locator(".zoom")).toContainText("125%");
    const g = page.locator(".canvas>g");
    const before = await g.getAttribute("transform");
    const bounds = (await page.locator(".canvas").boundingBox())!;
    await page.mouse.move(bounds.x + 50, bounds.y + 50);
    await page.mouse.down();
    await page.mouse.move(bounds.x + 100, bounds.y + 70, { steps: 5 });
    await page.mouse.up();
    await expect(g).not.toHaveAttribute("transform", before!);
    await button(page, "Atiestatīt skatu").click();
    await expect(page.locator(".zoom")).toContainText("100%");
  });
  test("missing OEM stays unspecified", async ({ page }) => {
    await expect(
      page.locator("dl div").filter({ hasText: "OEM" }),
    ).toContainText("Nav norādīts");
  });
  test("assembly list and status filter follow service changes", async ({
    page,
  }) => {
    await button(page, "Mezgla detaļas").click();
    await page.locator(".results button").nth(1).click();
    await expect(page.locator(".identity h2")).toHaveText("Atspere");
    await add(page);
    await page.locator(".search").click();
    await page.getByLabel("Filtrs").selectOption("replaced");
    await expect(page.locator(".results button")).toHaveCount(1);
    await expect(page.locator(".results button")).toContainText("Atspere");
  });
  test("creates and persists on refresh", async ({ page }) => {
    await add(page);
    await page.reload();
    await expect(page.locator(".records")).toContainText("Pārbaudes teksts");
    await expect(page.locator(".identity")).toContainText("Nomainīta");
  });
  test("edits a saved entry", async ({ page }) => {
    await add(page);
    await page.locator(".records button").click();
    await page.getByLabel("Statuss").selectOption("fault");
    await button(page, "Saglabāt").click();
    await expect(page.locator(".identity")).toContainText("Bojāta");
    await expect(page.locator(".records button")).toHaveCount(1);
  });
  test("cancels and confirms deletion", async ({ page }) => {
    await add(page);
    await page.locator(".records button").click();
    page.once("dialog", (d) => d.dismiss());
    await button(page, "Dzēst").click();
    await expect(page.getByRole("dialog")).toBeVisible();
    page.once("dialog", (d) => d.accept());
    await button(page, "Dzēst").click();
    await expect(page.locator(".records button")).toHaveCount(0);
    await expect(page.locator(".identity")).toContainText("Nav datu");
  });
  test("keeps repeat events and calculates dashboard counts", async ({
    page,
  }) => {
    await add(page);
    await add(page, "456");
    await expect(page.locator(".records button")).toHaveCount(2);
    await button(page, "Pārskats").click();
    await expect(page.locator(".metrics strong")).toHaveText([
      "23",
      "1",
      "0",
      "0",
      "2",
      /0,00/,
      /0,00/,
      /0,00/,
    ]);
  });
  test("persists vehicle configuration", async ({ page }) => {
    await page.locator(".vehicle").click();
    for (const [k, v] of Object.entries({
      year: "2007",
      engine: "demo",
      gearbox: "demo",
    }))
      await page.locator("[name=" + k + "]").fill(v);
    await page.getByLabel("Virsbūve").selectOption("Avant");
    await page.getByLabel("Piedziņa").selectOption("FWD");
    await button(page, "Saglabāt").click();
    await page.reload();
    await expect(page.locator(".vehicle")).toContainText("2007 · Avant");
  });
  test("global search navigates to another component", async ({ page }) => {
    await expect(page.locator(".search")).toBeVisible();
    await page.keyboard.press("Control+k");
    await page.getByLabel("Meklēt", { exact: true }).fill("radiator");
    await page.locator(".results button").click();
    await expect(page.locator(".identity h2")).toHaveText("Radiators");
  });
  test("restore rejects invalid JSON then restores and downloads both formats", async ({
    page,
  }) => {
    await button(page, "Datu pārvaldība").click();
    const load = (raw: string) =>
      page
        .locator("input[type=file]")
        .setInputFiles({
          name: "data.json",
          mimeType: "application/json",
          buffer: Buffer.from(raw),
        });
    await load("{");
    await expect(page.getByRole("alert")).toContainText("Nederīgs JSON");
    page.once("dialog", (d) => d.accept());
    await load(backup(data));
    await button(page, "Atspere").press("Enter");
    await expect(page.locator(".records button")).toHaveCount(1);
    await button(page, "Datu pārvaldība").click();
    for (const ext of ["JSON", "CSV"]) {
      const downloaded = page.waitForEvent("download");
      await button(page, "Eksportēt " + ext).click();
      const file = await downloaded;
      const raw = await readFile(await file.path(), "utf8");
      if (ext === "JSON") expect(parse(raw)).toEqual(data);
      else expect(raw).toContain("Atspere");
    }
  });
  test("phone layout opens navigation and accepts touch", async ({
    browser,
  }) => {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      offline: true,
    });
    await page.goto(url);
    await expect(page.locator(".sidebar")).toBeHidden();
    await button(page, "Auto sistēmas").tap();
    await button(page, "Bremžu sistēma").tap();
    await page.locator('[data-part="brakes-pads"] text').tap();
    await expect(page.locator(".identity h2")).toHaveText("Bremžu kluči");
    await add(page);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390);
    await page.close();
  });
});
test("category, subsystem, old notes and number search", () => {
  const events = [
    { ...row, notes: "Ieplaisājis", oem: "test-A", aftermarket: "test-B" },
  ];
  for (const term of [
    "priekseja",
    "ass mezgls",
    "ieplaisajis",
    "test-a",
    "test-b",
  ])
    expect(search(events, term, "all").map((p) => p.id)).toContain(row.partId);
});
test("latest state and historical replacements are independent", () => {
  const rows = ordered([
    row,
    { ...row, id: "2", date: "2026-01-02", status: "check", type: "Pārbaude" },
  ]);
  for (const filter of ["check", "replaced", "history"] as const)
    expect(search(rows, "", filter)).toHaveLength(1);
  expect(search(rows, "", "fault")).toHaveLength(0);
  expect(search(rows, "", "missing")).toHaveLength(22);
});
test("costs include quantities and all labor", () => {
  const t = totals([row, { ...row, id: "next", price: 1, labor: 5 }]);
  expect(t["Detaļu izmaksas"]).toContain("28,66");
  expect(t["Darba izmaksas"]).toContain("15,00");
  expect(t["Kopējās izmaksas"]).toContain("43,66");
});
test("versioned JSON round trip and VIN opt-in", () => {
  const vin = "TEST1234567890123";
  const d = {
    ...data,
    vehicle: { ...data.vehicle, vin },
    events: [{ ...row, notes: vin }],
  };
  expect(backup(d)).not.toContain(vin);
  expect(csv(d)).not.toContain(vin);
  expect(csv(d, true)).toContain(vin);
  expect(parse(backup(d, true))).toEqual(d);
});
test("rejects invalid versions, orphan parts, duplicates, malformed dates and costs", () => {
  for (const patch of [
    { version: 3 },
    { events: [row, row] },
    ...["partId", "date", "price", "status"].map((k) => ({
      events: [{ ...row, [k]: "invalid" }],
    })),
  ])
    expect(() => parse(JSON.stringify({ ...data, ...patch }))).toThrow();
});
test("CSV quotes fields and guards spreadsheet formulas", () => {
  const file = csv({ ...data, events: [{ ...row, notes: '=1+1,"2"' }] });
  expect(file).toContain(`"'=1+1,""2"""`);
});
