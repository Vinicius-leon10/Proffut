// Capturas para o vídeo do Mercado novo (dez/2026, R186): a lista com "▲ +N sobre seu…", "cabe no bolso"/"acima do
// caixa", o cartão "Cabem no seu bolso", o botão "💰 Cabe no bolso" e a barrinha "Preço até".
//   node videos/mercado/capturar.mjs /tmp/mercado.json videos/public/mercado   (com o vite preview na 4173)
import { chromium, devices } from "playwright";
import { mkdirSync } from "node:fs";
const [save, pasta] = process.argv.slice(2);
mkdirSync(pasta, { recursive: true });
const b = await chromium.launch();
const esconder = ".aviso, .toast { display: none !important; }";
const ctx = await b.newContext({ ...devices["iPhone 13"], deviceScaleFactor: 3, reducedMotion: "reduce" });
const page = await ctx.newPage();
await page.goto("http://localhost:4173/");
await page.getByRole("heading", { name: "Proffut" }).waitFor({ timeout: 30000 });
await page.locator('input[type="file"]').setInputFiles(save);
await page.getByRole("button", { name: "Configurações" }).waitFor({ timeout: 120000 });
await page.addStyleTag({ content: esconder });
await page.waitForTimeout(1500);
await page.locator("nav.abas").getByRole("button", { name: /Mercado/ }).click();
await page.locator(".cabem-no-bolso").waitFor({ timeout: 30000 });
await page.waitForTimeout(2500);
await page.screenshot({ path: `${pasta}/mercado.png` });
await page.locator(".cabem-no-bolso").screenshot({ path: `${pasta}/cabem.png` });
await page.locator(".chip-bolso").screenshot({ path: `${pasta}/chip.png` });
await page.locator(".caixa-do-mercado").screenshot({ path: `${pasta}/caixa.png` });
// Linhas da lista: uma que melhora e cabe, uma acima do caixa.
const linhas = page.locator(".lista .linha-mercado");
const comGanho = linhas.filter({ has: page.locator(".melhora") }).filter({ has: page.locator(".cabe-no-bolso.sim") });
const acima = linhas.filter({ hasNot: page.locator(".cabe-no-bolso.sim") });
console.log("linhas", await linhas.count(), "com ganho e cabe", await comGanho.count(), "acima", await acima.count());
if (await acima.count()) await acima.first().screenshot({ path: `${pasta}/linha-acima.png` });
if (await comGanho.count()) await comGanho.first().screenshot({ path: `${pasta}/linha-ganho.png` });
await page.locator(".lista").evaluate((el) => el.scrollIntoView({ block: "start" }));
await page.waitForTimeout(600);
await page.screenshot({ path: `${pasta}/lista.png` });
// Filtro de nacionalidade (R191): Filtros → Nacionalidade → Argentina.
await page.locator(".conteudo").evaluate((el) => el.scrollTo(0, 0));
await page.locator(".botao-filtro").click();
const nac = page.getByLabel("Nacionalidade");
await nac.waitFor();
await nac.scrollIntoViewIfNeeded();
await page.waitForTimeout(800);
await page.screenshot({ path: `${pasta}/filtros.png` });
await nac.selectOption("ARG");
await page.waitForTimeout(800);
await page.screenshot({ path: `${pasta}/filtros-arg.png` });
await page.getByRole("dialog").getByRole("button", { name: /^Ver / }).click();
await page.waitForTimeout(1500);
await page.screenshot({ path: `${pasta}/argentinos.png` });
await page.locator(".filtros-ligados").getByRole("button").first().click();
await page.waitForTimeout(800);
// Liga o "Cabe no bolso".
await page.locator(".conteudo").evaluate((el) => el.scrollTo(0, 0));
await page.locator(".chip-bolso").click();
await page.locator(".preco-ate").waitFor();
await page.waitForTimeout(1500);
await page.screenshot({ path: `${pasta}/bolso.png` });
await page.locator(".preco-ate").screenshot({ path: `${pasta}/preco-ate.png` });
console.log("bolso:", await page.locator(".contagem-bolso").textContent());
// Baixa o "Preço até" para metade.
const faixa = page.getByRole("slider", { name: "Preço até" });
const max = Number(await faixa.getAttribute("max"));
await faixa.evaluate((el, v) => {
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  set.call(el, String(v)); el.dispatchEvent(new Event("input", { bubbles: true }));
}, Math.round(max * 0.3 / 50000) * 50000);
await page.waitForTimeout(1500);
await page.screenshot({ path: `${pasta}/bolso-limite.png` });
console.log("bolso limite:", await page.locator(".contagem-bolso").textContent(), await page.locator(".preco-ate b").textContent());
await page.locator(".contagem-bolso").evaluate((el) => el.scrollIntoView({ block: "start" }));
await page.waitForTimeout(800);
await page.screenshot({ path: `${pasta}/lista-bolso.png` });
await page.locator(".lista .linha-mercado").first().screenshot({ path: `${pasta}/linha-ganho.png` });
// Abre a oferta do primeiro.
await page.locator(".lista .linha-mercado").first().click();
await page.waitForTimeout(1500);
await page.screenshot({ path: `${pasta}/oferta.png` });
await b.close();
