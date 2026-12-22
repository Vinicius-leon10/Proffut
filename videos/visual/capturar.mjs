// Capturas para o vídeo "Visual novo" (dez/2026, R200–R203), com a área da câmera do iPhone 15 simulada.
//   node videos/visual/capturar.mjs /tmp/sv videos/public/visual clubes|antes|telas|partida
// Precisa do jogo novo servido na 4173 e, para "antes", o de antes da repaginada (commit c2da890) na 4174.
import { chromium, devices } from "playwright";
import { mkdirSync } from "node:fs";
const [saves, pasta, parte] = process.argv.slice(2);
mkdirSync(pasta, { recursive: true });
const b = await chromium.launch();
const abrir = async (clube, porta = 4173) => {
  const ctx = await b.newContext({ ...devices["iPhone 13"], viewport: { width: 393, height: 852 }, deviceScaleFactor: 2.5, reducedMotion: "reduce", serviceWorkers: "block" });
  const page = await ctx.newPage();
  await page.addInitScript(() => document.addEventListener("DOMContentLoaded", () => {
    const s = document.createElement("style");
    s.textContent = ":root { --topo: 59px !important; --base: 34px !important; } .aviso { display: none !important; }";
    document.head.append(s);
  }));
  await page.goto(`http://localhost:${porta}/`);
  await page.locator('input[type="file"]').setInputFiles(`${saves}/${clube}.json`);
  await page.getByRole("button", { name: "Configurações" }).waitFor({ timeout: 120000 });
  await page.waitForTimeout(2500);
  return page;
};
const foto = (page, nome) => page.screenshot({ path: `${pasta}/${nome}.png` });
const aba = async (page, nome) => { await page.locator("nav.abas").getByRole("button", { name: nome }).click(); await page.waitForTimeout(1200); };

if (parte === "clubes") for (const c of ["flamengo", "palmeiras", "gremio", "corinthians", "fluminense", "criciuma", "santa-cruz", "boca-juniors"]) {
  const page = await abrir(c);
  await foto(page, `clube-${c}`);
  await page.locator(".cartaz").first().screenshot({ path: `${pasta}/cartaz-${c}.png` });
  await page.context().close();
}
if (parte === "antes") {
  const page = await abrir("santa-cruz", 4174);
  await foto(page, "antes-clube");
}
if (parte === "telas") {
  const page = await abrir("santa-cruz");
  await aba(page, /Elenco/); await foto(page, "elenco");
  await aba(page, /Mercado/); await foto(page, "mercado");
  await aba(page, /Tabelas/); await foto(page, "tabelas");
  await aba(page, /Tática/);
  const op = async (r, n) => { await page.locator("main .item-tatica", { has: page.locator(".rotulo", { hasText: new RegExp(`^${r}$`) }) }).getByRole("button", { name: n, exact: true }).click(); };
  const prancheta = async (n) => { await page.locator("main").evaluate((m) => { m.scrollTop = 0; }); await page.waitForTimeout(500); await page.locator(".prancheta").screenshot({ path: `${pasta}/prancheta-${n}.png` }); };
  await foto(page, "tatica");
  await prancheta(0);
  await page.locator("main").getByRole("button", { name: "3-4-3", exact: true }).click(); await prancheta(1);
  await op("Linha de defesa", "Alta"); await prancheta(2);
  await op("Marcação", "Pressão alta"); await prancheta(3);
  await op("Jogadas", "Pelas pontas"); await prancheta(4);
}
if (parte === "partida") {
  const page = await abrir("gremio");
  await page.getByRole("button", { name: /Jogar|Ir para o jogo|Avançar/ }).first().click();
  await page.waitForTimeout(1200);
  await foto(page, "antes-do-jogo");
  await page.getByRole("button", { name: "Começar o jogo", exact: true }).click();
  await page.waitForTimeout(1500); await foto(page, "jogo-debug"); await page.getByText("2x", { exact: true }).click();
  let placar = "";
  for (let i = 0; i < 1200; i++) {
    const v = await page.evaluate(() => document.querySelector(".placar .gols")?.textContent?.replace(/\s+/g, "") ?? "");
    if (v && v !== placar) { placar = v; console.log(v); await page.waitForTimeout(450); await foto(page, `jogo-${v}`); if (v.startsWith("2")) break; }
    const p = page.locator('button[aria-label="Continuar"]');
    if (i % 5 === 4 && await p.isVisible().catch(() => false)) await p.click();
    if (i === 60) await foto(page, "jogo-inicio");
    await page.waitForTimeout(100);
  }
}
console.log(parte, "ok");
await b.close();
