// Capturas para o vídeo "Cansaço e lesões" (dez/2026, R197): abertura com a novidade, Elenco → Jogadores (risco ao lado
// da força), ficha com o risco e "Poupar no próximo jogo", Titulares (campinho com o "!"), Médico (tipo, dias e volta),
// a ficha do lesionado e o campinho antes do jogo.
//   node videos/lesoes/capturar.mjs /tmp/lesoes.json videos/public/lesoes   (com o vite preview na 4173)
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
await page.addStyleTag({ content: esconder });
await page.waitForTimeout(2500);
await page.screenshot({ path: `${pasta}/abertura.png` });
await page.locator(".cartao-novidade").screenshot({ path: `${pasta}/novidade.png` });
await page.locator('input[type="file"]').setInputFiles(save);
await page.getByRole("button", { name: "Configurações" }).waitFor({ timeout: 120000 });
await page.addStyleTag({ content: esconder });
await page.waitForTimeout(1500);
await page.locator("nav.abas").getByRole("button", { name: /Elenco/ }).click();
await page.waitForTimeout(1500);
await page.screenshot({ path: `${pasta}/jogadores.png` });
const linha = (nome) => page.locator("main .lista .item", { has: page.locator(".negrito", { hasText: nome }) }).first();
await linha("Samuel Lino").screenshot({ path: `${pasta}/linha-alto.png` });
await linha("Arrascaeta").screenshot({ path: `${pasta}/linha-medio.png` });
await linha("Carrascal").screenshot({ path: `${pasta}/linha-leve.png` });
// Titulares
await page.getByRole("button", { name: "Titulares", exact: true }).click();
await page.waitForTimeout(1500);
await page.screenshot({ path: `${pasta}/titulares.png` });
// Médico
await page.getByRole("button", { name: /^Médico/ }).click();
await page.waitForTimeout(1500);
await page.screenshot({ path: `${pasta}/medico.png` });
for (const [nome, arq] of [["Emerson Royal", "lesao-estiramento"], ["Ayrton Lucas", "lesao-lca"], ["Vitão", "lesao-entorse"]]) {
  await page.locator("main .cartao.lesionado", { hasText: nome }).screenshot({ path: `${pasta}/${arq}.png` });
}
await page.locator("main .cartao.lesionado", { hasText: "Emerson Royal" }).click();
await page.getByRole("dialog").waitFor();
await page.waitForTimeout(1200);
await page.screenshot({ path: `${pasta}/ficha-lesionado.png` });
await page.getByRole("dialog").getByRole("button", { name: "Fechar" }).click();
await page.waitForTimeout(800);
// Ficha do atacante cansado: o risco e o Poupar.
await page.getByRole("button", { name: "Jogadores", exact: true }).click();
await page.waitForTimeout(800);
await linha("Samuel Lino").click();
const ficha = page.getByRole("dialog");
await ficha.waitFor();
const poupar = ficha.getByRole("button", { name: "Poupar no próximo jogo" });
await poupar.scrollIntoViewIfNeeded();
await page.waitForTimeout(1200);
await page.screenshot({ path: `${pasta}/ficha-risco.png` });
await poupar.click();
await page.waitForTimeout(400);
await page.screenshot({ path: `${pasta}/ficha-poupado.png` });
await ficha.getByRole("button", { name: "Fechar" }).click();
await page.waitForTimeout(800);
await page.getByRole("button", { name: "Titulares", exact: true }).click();
await page.waitForTimeout(1500);
await page.screenshot({ path: `${pasta}/titulares-depois.png` });
await b.close();
