import { chromium } from "playwright";

const browser = await chromium.launch({
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
});
page.on("console", (m) => {
  if (m.type() === "error") console.log("ERR", m.text());
});
page.on("pageerror", (e) => console.log("PAGE", e.message));

await page.goto("http://127.0.0.1:8080/", { waitUntil: "networkidle" });
await page.waitForTimeout(500);

await page.getByRole("button", { name: "茶事" }).click();
await page.waitForTimeout(400);
await page.screenshot({ path: "/workspace/screenshots/lore.png" });
await page.getByRole("button", { name: "返回" }).click();

await page.getByRole("button", { name: "入席" }).click();
await page.waitForTimeout(2100);
await page.screenshot({ path: "/workspace/screenshots/pour.png" });

const bowl = page.locator("canvas");
const box = await bowl.boundingBox();
if (!box) throw new Error("no canvas");
const cx = box.x + box.width / 2;
const cy = box.y + box.height / 2;
const r = box.width * 0.24;

await page.mouse.move(cx + r, cy);
await page.mouse.down();
for (let i = 0; i <= 110; i++) {
  const a = (i / 110) * Math.PI * 12;
  await page.mouse.move(cx + Math.cos(a) * r * (0.85 + 0.15 * Math.sin(i / 9)), cy + Math.sin(a) * r);
}
await page.mouse.up();
await page.waitForTimeout(400);
await page.screenshot({ path: "/workspace/screenshots/whisk.png" });

const view = page.getByRole("button", { name: "观花" });
if (await view.isVisible()) await view.click();
await page.waitForTimeout(2600);
await page.screenshot({ path: "/workspace/screenshots/reveal.png" });

await browser.close();
console.log("ok");
