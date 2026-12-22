// Capturas para o vídeo "Como instalar" (dez/2026): a abertura no Safari do iPhone, no Chrome do Android e no app instalado.
//   node videos/instalar/capturar.mjs videos/public/instalar   (com o vite preview na 4173)
import { chromium, devices } from "playwright";
const pasta = process.argv[2];
const b = await chromium.launch();
const foto = async (nome, aparelho, altura, app) => {
  const ctx = await b.newContext({ ...devices[aparelho], viewport: { width: 393, height: altura }, deviceScaleFactor: 3, reducedMotion: "reduce", serviceWorkers: "block" });
  const page = await ctx.newPage();
  await page.addInitScript((app) => {
    window.__SEM_NOVIDADE__ = true;
    if (app) Object.defineProperty(navigator, "standalone", { get: () => true });
    document.addEventListener("DOMContentLoaded", () => {
      const s = document.createElement("style");
      s.textContent = `${app ? ":root { --topo: 59px !important; --base: 34px !important; }" : ""} .aviso { display: none !important; }`;
      document.head.append(s);
    });
  }, app);
  await page.goto("http://localhost:4173/");
  await page.getByRole("button", { name: "Novo jogo" }).waitFor({ timeout: 60000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${pasta}/${nome}.png` });
  await ctx.close();
};
await foto("safari", "iPhone 13", 723, false);
await foto("chrome", "Pixel 7", 742, false);
await foto("app", "iPhone 13", 852, true);
await b.close();
