// Capturas para o vídeo "Táticas novas" (dez/2026, R199): cartões da aba Tática (12 formações, como o time joga, funções,
// plano de jogo), o cartão do Corinthians antes e depois de mudar a tática e a partida com o plano de jogo entrando.
//   node videos/taticas/capturar.mjs /tmp/taticas-antes.json /tmp/taticas-jogo.json videos/public/taticas   (com o vite preview na 4173)
// Um 4º argumento "tatica" ou "partida" refaz só uma das partes.
import { chromium, devices } from "playwright";
import { mkdirSync } from "node:fs";
const [antes, jogo, pasta, so] = process.argv.slice(2);
mkdirSync(pasta, { recursive: true });
const b = await chromium.launch();
const abrir = async (save) => {
  const ctx = await b.newContext({ ...devices["iPhone 13"], deviceScaleFactor: 3, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("http://localhost:4173/");
  await page.locator('input[type="file"]').setInputFiles(save);
  await page.getByRole("button", { name: "Configurações" }).waitFor({ timeout: 120000 });
  await page.waitForTimeout(6000);
  return page;
};
const daTatica = async () => {
  const page = await abrir(antes);
  await page.addStyleTag({ content: ".aviso { display: none !important; }" });
  await page.locator("nav.abas").getByRole("button", { name: /Tática/ }).click();
  await page.waitForTimeout(1000);
  const cartao = (t) => page.locator("main .cartao", { has: page.getByRole("heading", { name: t, exact: true }) });
  const foto = async (t, arq) => { await cartao(t).scrollIntoViewIfNeeded(); await page.waitForTimeout(250); await cartao(t).screenshot({ path: `${pasta}/${arq}.png` }); };
  const item = (r) => page.locator("main .item-tatica", { has: page.locator(".rotulo", { hasText: new RegExp(`^${r}$`) }) });
  const op = (r, n) => item(r).getByRole("button", { name: n, exact: true }).click();
  const topo = () => page.locator("main").evaluate((m) => { m.scrollTop = 0; });
  await foto("Força do time", "forca-alta");
  await foto("Contra o próximo adversário", "rival-1");
  await topo(); await page.waitForTimeout(300);
  await page.screenshot({ path: `${pasta}/aba.png` });
  // As formações, uma a uma.
  for (const f of ["4-2-3-1", "4-1-4-1", "4-3-1-2", "3-4-3", "3-4-2-1", "5-4-1"]) {
    await page.locator("main").getByRole("button", { name: f, exact: true }).click();
    await foto("Formação", `formacao-${f}`);
  }
  await page.locator("main").getByRole("button", { name: "4-2-3-1", exact: true }).click();
  // Linha recuada, marcação normal e pelas pontas: as dicas mudam.
  await op("Linha de defesa", "Recuada"); await foto("Contra o próximo adversário", "rival-2");
  await op("Marcação", "Normal"); await foto("Contra o próximo adversário", "rival-3");
  await op("Jogadas", "Pelas pontas"); await foto("Contra o próximo adversário", "rival-4");
  await foto("Força do time", "forca-normal");
  for (const [r, a] of [["Linha de defesa", "linha"], ["Marcação", "marcacao"], ["Ritmo", "ritmo"], ["Jogadas", "jogadas"], ["Escanteios e faltas", "escanteios"]]) await item(r).screenshot({ path: `${pasta}/item-${a}.png` });
  await op("Laterais", "Apoiam"); await op("Volantes e meias", "Chegam na área"); await op("Centroavante", "Fixo na área");
  for (const [r, a] of [["Laterais", "laterais"], ["Volantes e meias", "meias"], ["Centroavante", "centroavante"]]) await item(r).screenshot({ path: `${pasta}/item-${a}.png` });
  await foto("Plano de jogo", "plano-desligado");
  await page.getByRole("checkbox", { name: "Ligar a ordem: Perdendo" }).check({ force: true });
  await foto("Plano de jogo", "plano-ligado");
  console.log("tática ok");
};
const daPartida = async () => {
  const page = await abrir(jogo);
  await page.getByRole("button", { name: /Jogar|Ir para o jogo|Avançar/ }).first().click();
  await page.getByRole("button", { name: "Começar o jogo", exact: true }).click({ timeout: 60000 });
  await page.getByRole("button", { name: /2x|1x/ }).first().click().catch(() => {});
  let placar = "", vistos = new Set();
  for (let i = 0; i < 2500; i++) {
    const v = await page.evaluate(() => ({
      gols: document.querySelector(".gols")?.textContent?.replace(/\s+/g, "") ?? "",
      aviso: document.querySelector(".aviso")?.textContent ?? "", tudo: document.querySelector(".campo-2d")?.textContent ?? "",
    }));
    if (v.gols !== placar) { placar = v.gols; console.log(i, v.gols, v.tudo); if (i) { await page.waitForTimeout(350); const semAviso = await page.addStyleTag({ content: ".aviso { opacity: 0 !important; }" }); await page.screenshot({ path: `${pasta}/jogo-${placar}.png` }); await semAviso.evaluate((e) => e.remove()); } }
    if (v.aviso.includes("Plano") && !vistos.has(v.aviso)) { vistos.add(v.aviso); console.log(v.aviso); await page.waitForTimeout(350); await page.screenshot({ path: `${pasta}/jogo-plano-${vistos.size}.png` }); }
    if (await page.getByText("Fim de jogo").first().isVisible().catch(() => false)) { await page.waitForTimeout(500); await page.screenshot({ path: `${pasta}/jogo-fim.png` }); break; }
    if (i % 10 === 9) { const p = page.locator('button[aria-label="Continuar"]'); if (await p.isVisible().catch(() => false)) await p.click(); }
    await page.waitForTimeout(100);
  }
};
const r = await Promise.allSettled([so !== "partida" && daTatica(), so !== "tatica" && daPartida()]);
r.forEach((x) => x.status === "rejected" && console.error(x.reason));
await b.close();
