// Capturas da sala de troféus para o vídeo (dez/2026): importa o save de videos/sala/save-sala.ts no vite preview (4173)
// e fotografa a tela em alta resolução.  node videos/sala/capturar.mjs /tmp/sala.json videos/public/sala
import { chromium, devices } from "playwright";
import { mkdirSync } from "node:fs";
const [save, pasta] = process.argv.slice(2);
mkdirSync(pasta, { recursive: true });
const b = await chromium.launch();
const alto = process.argv[4] ? Number(process.argv[4]) : 0;
const ctx = await b.newContext({ ...devices["iPhone 13"], deviceScaleFactor: 3, ...(alto ? { viewport: { width: 390, height: alto } } : {}) });
const page = await ctx.newPage();
await page.goto("http://localhost:4173/");
await page.getByRole("heading", { name: "Proffut" }).waitFor({ timeout: 30000 });
await page.locator('input[type="file"]').setInputFiles(save);
await page.getByRole("button", { name: "Sala de troféus e recordes" }).waitFor({ timeout: 120000 });
await page.addStyleTag({ content: ".aviso, .toast { display: none !important; }" });
await page.waitForTimeout(1500);
await page.screenshot({ path: `${pasta}/painel.png` });
await page.getByRole("button", { name: "Sala de troféus e recordes" }).click();
await page.locator(".tela-cheia .estante").first().waitFor();
await page.waitForFunction(() => [...document.querySelectorAll(".estante img")].every((i) => i.complete && i.naturalWidth > 0));
await page.waitForTimeout(800);
await page.screenshot({ path: `${pasta}/sala.png` });
await page.locator(".tela-cheia .cartao").first().screenshot({ path: `${pasta}/estante.png` });
const carreira = page.locator(".tela-cheia .cartao", { has: page.getByRole("heading", { name: "Sua carreira" }) });
await carreira.scrollIntoViewIfNeeded();
await page.waitForTimeout(500);
await carreira.screenshot({ path: `${pasta}/carreira.png` });
await b.close();
