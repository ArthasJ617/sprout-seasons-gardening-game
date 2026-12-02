// scripts/test.mjs — local Playwright playthrough of Sprout Seasons (snack & cake edition).
// Loads game/index.html, plays it with real UI clicks/keys, checks for
// console/page errors and external network requests, and takes 4 screenshots.
// Usage: node scripts/test.mjs   (run from the repo root)
// CHROME_PATH may point at a headless Chromium; otherwise the cached
// Chrome-for-Testing headless shell is used (Playwright's browser CDN is blocked here).
import { chromium } from "playwright";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { existsSync, mkdirSync } from "node:fs";

const root = process.env.GAME_ROOT || join(dirname(fileURLToPath(import.meta.url)), "..");
const shots = join(root, "screenshots");
mkdirSync(shots, { recursive: true });

const CACHED_SHELL = "/home/hatch/.cache/chrome-headless-shell/chrome-headless-shell-linux64/chrome-headless-shell";
const chromePath = process.env.CHROME_PATH || (existsSync(CACHED_SHELL) ? CACHED_SHELL : undefined);

const errors = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({
  ...(chromePath ? { executablePath: chromePath, args: ["--no-sandbox"] } : {}),
});
const page = await browser.newPage({ viewport: { width: 1280, height: 940 } });
page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
page.on("request", (r) => { if (!r.url().startsWith("file://")) errors.push("external request: " + r.url()); });

await page.goto("file://" + join(root, "game", "index.html"));
await page.waitForTimeout(400);

const snap = () => page.evaluate(() => ({
  day: window.GARDEN.state.day,
  coins: window.GARDEN.state.coins,
  score: window.GARDEN.state.score,
  seeds: { ...window.GARDEN.state.seeds },
  totalHarvested: window.GARDEN.state.totalHarvested,
  totalStolen: window.GARDEN.state.totalStolen,
  dex: Object.keys(window.GARDEN.state.discovered).length,
  plots: window.GARDEN.state.plots.map((p) => (p.item ? `${p.item}:${p.stage}${p.watered ? "W" : ""}` : "empty")),
}));
const clickPlot = (i) => page.locator(".plot").nth(i).click();
const waterPlanted = async () => {
  const idx = await page.evaluate(() => window.GARDEN.state.plots.map((p, i) => (p.item && p.stage < 3 && !p.watered ? i : -1)).filter((i) => i >= 0));
  await page.keyboard.press("w");
  for (const i of idx) { await clickPlot(i); await sleep(50); }
};
const growOneDay = async () => { await waterPlanted(); await page.locator("#next-day").click(); await sleep(150); };

// --- 1. Buy one of each mystery seed tier in the Shop ---
const coinsBefore = (await snap()).coins;
await page.locator("#shop-list .seed-row").nth(0).locator(".buy").click();
await page.locator("#shop-list .seed-row").nth(1).locator(".buy").click();
await page.locator("#shop-list .seed-row").nth(2).locator(".buy").click();
let s = await snap();
console.log("after buying 3 tiers:", JSON.stringify({ coins: s.coins, seeds: s.seeds }));
if (s.seeds.ordinary < 3 || s.seeds.medium < 2 || s.seeds.high < 1) throw new Error("buying a mystery seed tier failed");
if (s.coins !== coinsBefore - 10 - 25 - 60) throw new Error("coin deduction wrong after buying seeds");

// --- 2. Plant one of each tier + extras, water them ---
await page.keyboard.press("1"); await clickPlot(0);
await page.keyboard.press("2"); await clickPlot(1);
await page.keyboard.press("3"); await clickPlot(2);
await page.keyboard.press("1"); await clickPlot(3); await clickPlot(4); await clickPlot(5);
await waterPlanted();
await page.screenshot({ path: join(shots, "01-planting-watering-can.png") });
console.log("day1 planted:", JSON.stringify((await snap()).plots.slice(0, 6)));

// --- 3. Grow until something is mature (max 8 days) ---
let mature = [];
for (let d = 0; d < 8 && !mature.length; d++) {
  await growOneDay();
  mature = await page.evaluate(() => window.GARDEN.state.plots.map((p, i) => (p.item && p.stage >= 3 ? i : -1)).filter((i) => i >= 0));
}
console.log("mature plots on day", (await snap()).day, ":", mature);
if (!mature.length) throw new Error("nothing matured after 8 watered days");

// --- 4. Harvest a mature treat via the UI; check the reveal ---
await page.keyboard.press("h");
await clickPlot(mature[0]);
await sleep(200);
s = await snap();
console.log("after harvest:", JSON.stringify({ totalHarvested: s.totalHarvested, dex: s.dex, coins: s.coins }));
if (s.totalHarvested < 1) throw new Error("harvest did not register");
if (s.dex < 1) throw new Error("encyclopedia did not unlock on first harvest");
const revealVisible = await page.locator("#reveal.show").count();
if (!revealVisible) throw new Error("harvest reveal banner did not appear");
await page.locator("#reveal").click();

// --- 5. Visit a neighbour, steal a ripe treat ---
await page.locator('[data-visit="0"]').click();
await sleep(200);
if (!(await page.locator("#visit.open").count())) throw new Error("neighbour visit modal did not open");
const ripeVisit = await page.evaluate(() => window.GARDEN.state.neighbors[0].plots.map((p, i) => (p.stage >= 3 ? i : -1)).filter((i) => i >= 0));
console.log("neighbour ripe plots:", ripeVisit);
if (!ripeVisit.length) throw new Error("neighbour farm has no ripe treats to steal");
await page.screenshot({ path: join(shots, "02-multiple-growth-stages.png") });
await page.keyboard.press("s"); // steal mode on
await page.locator(".visit-plot").nth(ripeVisit[0]).click();
await sleep(200);
s = await snap();
console.log("after steal:", JSON.stringify({ totalStolen: s.totalStolen, dex: s.dex }));
if (s.totalStolen < 1) throw new Error("steal did not register");
await page.locator("#visit-close").click();
await sleep(150);
await page.evaluate(() => document.getElementById("reveal").classList.remove("show")); // dismiss steal reveal so it can't float into later shots

// --- 6. Encyclopedia (key E) + inventory + calendar ---
// Screenshot 03 must be a VIEWPORT capture, not fullPage: the gate caps each
// screenshot at 256 KiB with long side <= 1280. The four panels (harvest
// inventory, neighbours/log, encyclopedia, season calendar) span ~1000px, so
// use a 1280x1000 viewport and scroll the harvest panel to the top.
await page.keyboard.press("e");
await sleep(300);
s = await snap();
if (s.dex < 1) throw new Error("encyclopedia lost its entries");
await page.setViewportSize({ width: 1280, height: 1150 });
await page.evaluate(() => {
  const panels = [...document.querySelectorAll("#sidebar .panel")];
  const harvestPanel = panels[2]; // Seed, Harvest, Neighbours, Dex, Calendar
  window.scrollTo(0, harvestPanel.getBoundingClientRect().top + window.scrollY - 8);
});
await sleep(200);
await page.screenshot({ path: join(shots, "03-inventory-and-calendar.png") });

// --- 7. Sell everything; coins must increase ---
const coinsPreSell = (await snap()).coins;
await page.locator("#sell-all").click();
await sleep(150);
s = await snap();
console.log("after sell-all:", JSON.stringify({ coinsBefore: coinsPreSell, coins: s.coins }));
if (s.coins <= coinsPreSell) throw new Error("coins did not increase after selling");

// --- 8. Fast-forward to the season end through the game's own nextDay() ---
await page.evaluate(() => { while (!window.GARDEN.state.over) window.GARDEN.nextDay(); });
await page.waitForTimeout(300);
const final = await page.evaluate(() => ({
  over: window.GARDEN.state.over,
  score: window.GARDEN.state.score,
  totalHarvested: window.GARDEN.state.totalHarvested,
  totalStolen: window.GARDEN.state.totalStolen,
  summaryOpen: document.getElementById("summary").classList.contains("open"),
  summaryText: document.getElementById("summary-lines").textContent,
}));
console.log("final:", JSON.stringify(final));
if (!final.over || !final.summaryOpen) throw new Error("season-end summary did not open");
await page.screenshot({ path: join(shots, "04-season-end-summary.png") });

await browser.close();
if (errors.length) { console.error("ERRORS:\n" + errors.join("\n")); process.exit(1); }
console.log("TEST PASSED — no console/page errors, no external requests, 4 screenshots saved to screenshots/");
