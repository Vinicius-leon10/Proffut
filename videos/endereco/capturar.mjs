// Capturas para o vídeo do endereço novo (dez/2026): a abertura no endereço antigo (com o aviso ATENÇÃO), as
// Configurações com o "Exportar save", a abertura sem jogo (Importar save) e o painel depois de importar.
//   node videos/endereco/capturar.mjs /tmp/sala.json videos/public/endereco   (com o vite preview na 4173)
import { chromium, devices } from "playwright";
import { mkdirSync } from "node:fs";
const [save, pasta] = process.argv.slice(2);
mkdirSync(pasta, { recursive: true });
const b = await chromium.launch();
const esconder = ".aviso, .toast { display: none !important; }";

// 1) Endereço novo, sem jogo: a abertura com "Importar save de arquivo"; importa e fotografa o painel.
{
  const ctx = await b.newContext({ ...devices["iPhone 13"], deviceScaleFactor: 3 });
  const page = await ctx.newPage();
  await page.goto("http://localhost:4173/");
  await page.getByRole("heading", { name: "Proffut" }).waitFor({ timeout: 30000 });
  await page.addStyleTag({ content: esconder });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${pasta}/abertura-nova.png` });
  await page.locator('input[type="file"]').setInputFiles(save);
  await page.getByRole("button", { name: "Configurações" }).waitFor({ timeout: 120000 });
  await page.addStyleTag({ content: esconder });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: `${pasta}/painel.png` });
  // Configurações, rolada até o "Backup em arquivo".
  await page.getByRole("button", { name: "Configurações" }).click();
  const cartao = page.locator(".cartao", { has: page.getByRole("heading", { name: "Backup em arquivo" }) });
  await cartao.waitFor();
  await cartao.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${pasta}/config.png` });
  await cartao.screenshot({ path: `${pasta}/backup.png` });
  await page.getByRole("button", { name: "Exportar save", exact: true }).screenshot({ path: `${pasta}/botao-exportar.png` });
  // Volta à abertura com o jogo (endereço novo): Continuar.
  await ctx.close();
}

// 2) Endereço antigo com o jogo guardado: o aviso ATENÇÃO.
{
  const ctx = await b.newContext({ ...devices["iPhone 13"], deviceScaleFactor: 3 });
  const page = await ctx.newPage();
  await page.goto("http://localhost:4173/");
  await page.getByRole("heading", { name: "Proffut" }).waitFor({ timeout: 30000 });
  await page.locator('input[type="file"]').setInputFiles(save);
  await page.getByRole("button", { name: "Configurações" }).waitFor({ timeout: 120000 });
  await page.waitForTimeout(1500);
  await page.addInitScript(() => { window.__ENDERECO_ANTIGO__ = true; });
  await page.goto("http://localhost:4173/");
  await page.locator(".aviso-endereco").waitFor({ timeout: 60000 });
  await page.addStyleTag({ content: esconder });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${pasta}/antigo.png` });
  await page.locator(".aviso-endereco").screenshot({ path: `${pasta}/aviso.png` });
  await ctx.close();
}
await b.close();
