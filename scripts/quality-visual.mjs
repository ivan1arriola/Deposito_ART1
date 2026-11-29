import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";

const [baseUrl, headUrl] = process.argv.slice(2);
for (const url of [baseUrl, headUrl]) {
  if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(url))
    throw new Error("Solo se admite el servidor local.");
}
const browser = await chromium.launch({ headless: true });
const report = [];
try {
  for (const width of [320, 768, 1440]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: "reduce",
    });
    await page.route("**/api/**", async (route) => {
      await route.fulfill({ json: {} });
    });
    const shots = [];
    for (const [name, url] of [
      ["base", baseUrl],
      ["head", headUrl],
    ]) {
      await page.goto(url, { waitUntil: "networkidle" });
      await page.getByRole("heading", { name: "Iniciar sesión" }).waitFor();
      await page.evaluate(() => document.fonts.ready);
      const shot = await page.screenshot({
        animations: "disabled",
        path: "reports/visual-" + name + "-" + width + ".png",
      });
      shots.push("data:image/png;base64," + shot.toString("base64"));
    }
    const result = await page.evaluate(async ([before, after]) => {
      const load = async (src) => {
        const image = new Image();
        image.src = src;
        await image.decode();
        const canvas = document.createElement("canvas");
        canvas.width = image.width;
        canvas.height = image.height;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Canvas no disponible.");
        context.drawImage(image, 0, 0);
        return context.getImageData(0, 0, canvas.width, canvas.height).data;
      };
      const a = await load(before);
      const b = await load(after);
      if (a.length !== b.length) throw new Error("Dimensiones diferentes.");
      let changed = 0;
      for (let i = 0; i < a.length; i += 4) {
        if ([0, 1, 2].some((channel) => Math.abs(a[i + channel] - b[i + channel]) > 16)) changed++;
      }
      return { changed, pixels: a.length / 4, percentage: (changed * 400) / a.length };
    }, shots);
    report.push({ width, ...result });
    await page.close();
  }
} finally {
  await browser.close();
}
writeFileSync("reports/visual-regression.json", JSON.stringify(report, null, 2) + "\n");
console.log(report);
