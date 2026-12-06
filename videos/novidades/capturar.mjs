// Capturas do vídeo "Novidades de 6/dez" (videos/src/Novidades.tsx): telas e gravações do jogo rodando (vite preview na
// 4173), iPhone 13 em alta resolução. Os saves vêm dos scripts de tests/saves (penaltis.json, lib.json, liga.json).
//   node videos/novidades/capturar.mjs <pasta dos saves>
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
const require = createRequire(import.meta.url);
const { chromium, devices } = require("playwright");

const SAVES = process.argv[2];
const SAIDA = "videos/public/novidades";
mkdirSync(SAIDA, { recursive: true });
const URL = "http://localhost:4173/";
const iphone = { ...devices["iPhone 13"], deviceScaleFactor: 3, locale: "pt-BR" };
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const marcas = {};

/** Bolinha onde o dedo toca (a gravação não tem cursor). */
const TOQUE = () => {
  addEventListener("pointerdown", (e) => {
    const d = document.createElement("div");
    d.style.cssText = `position:fixed;left:${e.clientX - 22}px;top:${e.clientY - 22}px;width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.55);border:2px solid rgba(20,56,38,.6);pointer-events:none;z-index:2147483647;transition:transform .5s ease-out,opacity .5s ease-out`;
    document.documentElement.appendChild(d);
    requestAnimationFrame(() => requestAnimationFrame(() => { d.style.transform = "scale(1.8)"; d.style.opacity = "0"; }));
    setTimeout(() => d.remove(), 600);
  }, true);
};

async function abrir(browser, save, { gravar, movimento = false } = {}) {
  const ctx = await browser.newContext({
    ...iphone,
    reducedMotion: movimento ? "no-preference" : "reduce",
  });
  await ctx.addInitScript(TOQUE);
  const page = await ctx.newPage();
  const t0 = Date.now();
  if (gravar) page.gravacao = await gravador(ctx, page, t0);
  await page.goto(URL);
  await page.getByRole("heading", { name: "Proffut" }).waitFor({ timeout: 30_000 });
  if (save) {
    const vazio = page.locator(".inicio").getByRole("button", { name: "Importar save de arquivo" });
    await page.locator('input[type="file"]').setInputFiles({ name: "save.json", mimeType: "application/json", buffer: readFileSync(join(SAVES, save)) });
    void vazio;
    await page.locator(".placar-do-dia, .frente-a-frente").first().waitFor({ timeout: 60_000 });
    await espera(1500);
  }
  return { ctx, page, t: () => (Date.now() - t0) / 1000 };
}

const foto = (page, nome) => page.screenshot({ path: join(SAIDA, `${nome}.png`) });
const botao = (page, nome) => page.getByRole("button", { name: nome, exact: typeof nome === "string" });

/** Grava a tela pelo screencast do Chromium, nos pixels do aparelho (o recordVideo do Playwright grava em 1x). */
async function gravador(ctx, page, t0) {
  const cdp = await ctx.newCDPSession(page);
  const quadros = [];
  const pasta = join(SAIDA, "tmp", String(t0));
  mkdirSync(pasta, { recursive: true });
  cdp.on("Page.screencastFrame", async (f) => {
    const n = quadros.length;
    writeFileSync(join(pasta, `q${String(n).padStart(5, "0")}.jpg`), Buffer.from(f.data, "base64"));
    quadros.push(f.metadata.timestamp - t0 / 1000);
    await cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 90, maxWidth: 1170, maxHeight: 1992 });
  return { cdp, quadros, pasta };
}

async function fechar(ctx, page, nome) {
  const g = page.gravacao;
  if (g) {
    await espera(500);
    await g.cdp.send("Page.stopScreencast").catch(() => {});
    // Vídeo de 30 quadros por segundo a partir do tempo 0 (o primeiro quadro segura até o primeiro registro).
    const linhas = ["ffconcat version 1.0"];
    g.quadros.forEach((t, i) => {
      const prox = g.quadros[i + 1] ?? t + 0.5;
      const dur = i === 0 ? prox : prox - t;
      linhas.push(`file q${String(i).padStart(5, "0")}.jpg`, `duration ${Math.max(dur, 0.001).toFixed(4)}`);
    });
    linhas.push(`file q${String(g.quadros.length - 1).padStart(5, "0")}.jpg`);
    writeFileSync(join(g.pasta, "lista.txt"), linhas.join("\n"));
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", join(g.pasta, "lista.txt"), "-vf", "fps=30,scale=1170:-2", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", join(SAIDA, `${nome}.mp4`)]);
    rmSync(g.pasta, { recursive: true, force: true });
  }
  await ctx.close();
}

async function irParaOMeuJogo(page) {
  const comecar = botao(page, "Começar o jogo");
  for (let i = 0; i < 4 && !(await comecar.isVisible()); i++) {
    await page.getByRole("button", { name: /Avançar|Ir para o jogo/ }).first().click();
    await comecar.or(botao(page, "Continuar")).first().waitFor({ timeout: 30_000 });
    if (await botao(page, "Continuar").isVisible()) await botao(page, "Continuar").click();
  }
}

const browser = await chromium.launch();

// 1 e 2. Pênaltis (final do Sergipano, Confiança): a ordem dos batedores e a disputa inteira, gravada.
{
  const { ctx, page, t } = await abrir(browser, "penaltis.json", { gravar: true, movimento: true });
  await irParaOMeuJogo(page);
  await foto(page, "pen-antes");
  await botao(page, "Começar o jogo").click();
  await botao(page, "Fim ⏭").click();
  const tela = page.locator(".tela-cheia");
  await tela.locator(".ordem-dos-batedores").waitFor();
  await espera(1200);
  await foto(page, "pen-ordem");
  marcas.ordem = t();
  const sexto = (await tela.locator(".ordem-dos-batedores .batedor").nth(5).locator(".nome-do-batedor").textContent()).trim();
  for (let i = 0; i < 5; i++) {
    await tela.getByRole("button", { name: `Subir ${sexto}`, exact: true }).click();
    await espera(650);
  }
  await espera(800);
  await foto(page, "pen-ordem-depois");
  marcas.comecaDisputa = t();
  await botao(page, "Começar a disputa").click();
  const cobrancas = [];
  let vistas = 0;
  const fim = Date.now() + 90_000;
  while (Date.now() < fim) {
    const lista = await tela.locator(".lista-de-cobrancas .cobranca").evaluateAll((els) => els.map((e) => e.className));
    if (lista.length > vistas) {
      // A lista mostra a mais nova primeiro.
      cobrancas.push({ t: t(), primeira: lista[0], ultima: lista[lista.length - 1] });
      await foto(page, `pen-cobranca-${lista.length}`);
      vistas = lista.length;
    }
    if (await tela.getByRole("status").textContent().then((x) => /vence nos pênaltis/.test(x ?? "")).catch(() => false)) break;
    await espera(120);
  }
  await espera(2500);
  marcas.fimDisputa = t();
  await foto(page, "pen-fim");
  marcas.cobrancas = cobrancas;
  marcas.statusFim = await tela.getByRole("status").textContent();
  marcas.placarPen = await tela.locator(".gols-dos-penaltis").allTextContents();
  await fechar(ctx, page, "penaltis");
}

// 3. Fundos das copas: o dia da Libertadores (Flamengo), painel e partida.
{
  const { ctx, page } = await abrir(browser, "lib.json");
  await page.getByText("Save importado!").waitFor({ state: "hidden", timeout: 15_000 }).catch(() => {});
  await espera(800);
  await foto(page, "lib-painel");
  await page.getByRole("button", { name: /Avançar|Ir para o jogo/ }).first().click();
  await botao(page, "Começar o jogo").waitFor({ timeout: 30_000 });
  await espera(1500);
  await foto(page, "lib-antes");
  await botao(page, "Começar o jogo").click();
  await espera(9000);
  await foto(page, "lib-aovivo");
  await ctx.close();
}

// 4. Copas da UEFA: a fase de liga com os 36 e as prévias (Arsenal, outubro de 2026).
{
  const { ctx, page } = await abrir(browser, "liga.json", { gravar: true });
  await page.getByText("Save importado!").waitFor({ state: "hidden", timeout: 15_000 }).catch(() => {});
  await espera(500);
  await foto(page, "ucl-painel");
  await page.locator("nav").getByRole("button", { name: /Tabelas/ }).click().catch(async () => page.getByRole("button", { name: "Tabelas" }).click());
  await page.getByRole("tab", { name: "Copas" }).click();
  await page.getByRole("combobox", { name: "Copa" }).selectOption("K-UCL");
  await page.getByRole("button", { name: "Fase de liga", exact: true }).waitFor();
  await espera(1500);
  await foto(page, "ucl-liga");
  // Rolagem pela tabela dos 36 (gravada).
  const area = page.locator("main.conteudo");
  for (let i = 0; i < 40; i++) { await area.evaluate((el) => el.scrollBy(0, 40)); await espera(60); }
  await espera(600);
  await foto(page, "ucl-liga-meio");
  for (let i = 0; i < 40; i++) { await area.evaluate((el) => el.scrollBy(0, 40)); await espera(60); }
  await espera(600);
  await foto(page, "ucl-liga-fim");
  await area.evaluate((el) => el.scrollTo(0, 0));
  await page.getByRole("button", { name: "1ª fase prévia", exact: true }).click();
  await espera(1200);
  await foto(page, "ucl-previa1");
  await page.getByRole("button", { name: "Playoff", exact: true }).click();
  await espera(1200);
  await foto(page, "ucl-playoff");
  await fechar(ctx, page, "ucl");
  // A tabela inteira numa imagem só (tela alta).
  const alto = await browser.newContext({ ...iphone, viewport: { width: 390, height: 2600 }, reducedMotion: "reduce" });
  const p2 = await alto.newPage();
  await p2.goto(URL);
  await p2.getByRole("heading", { name: "Proffut" }).waitFor({ timeout: 30_000 });
  await p2.locator('input[type="file"]').setInputFiles({ name: "save.json", mimeType: "application/json", buffer: readFileSync(join(SAVES, "liga.json")) });
  await p2.locator(".placar-do-dia, .frente-a-frente").first().waitFor({ timeout: 60_000 });
  await p2.getByRole("button", { name: "Tabelas" }).first().click();
  await p2.getByRole("tab", { name: "Copas" }).click();
  await p2.getByRole("combobox", { name: "Copa" }).selectOption("K-UCL");
  await espera(1500);
  await p2.locator("main table.tabela").screenshot({ path: join(SAIDA, "ucl-tabela-inteira.png") });
  await alto.close();
}

// 5. Animações (com movimento): botão com mola, troca de aba, ficha com o fundo recuado e o voo do escudo, gravado.
{
  const { ctx, page, t } = await abrir(browser, "penaltis.json", { gravar: true, movimento: true });
  await page.getByText("Save importado!").waitFor({ state: "hidden", timeout: 15_000 }).catch(() => {});
  await espera(500);
  await foto(page, "anim-painel");
  // Botão: afunda com o dedo e volta com mola (solta fora dele, para não avançar o jogo).
  const jogar = page.getByRole("button", { name: /Avançar|Jogar|Ir para o jogo/ }).first();
  const caixa = await jogar.boundingBox();
  marcas.animBotao = t();
  for (let i = 0; i < 2; i++) {
    await page.mouse.move(caixa.x + caixa.width / 2, caixa.y + caixa.height / 2);
    await page.mouse.down();
    await espera(450);
    await page.mouse.move(caixa.x + caixa.width / 2, caixa.y - 200, { steps: 2 });
    await page.mouse.up();
    await espera(900);
  }
  // Troca de aba.
  marcas.animAbas = t();
  for (const nome of ["Elenco", "Mercado", "Tabelas", "Clube"]) {
    await page.locator("nav").getByRole("button", { name: new RegExp(nome) }).first().click();
    await espera(1100);
  }
  // Ficha do jogador no Elenco: sobe com o fundo escuro, desfocado e recuado.
  await page.locator("nav").getByRole("button", { name: /Elenco/ }).first().click();
  await espera(1000);
  marcas.animFicha = t();
  await page.locator("main .item, main [data-jogador], main tr").filter({ hasText: /\d/ }).nth(2).click();
  await espera(1800);
  await foto(page, "anim-ficha");
  await page.getByRole("dialog").getByRole("button", { name: "Fechar" }).click();
  await espera(900);
  // Escudo do adversário voando até a ficha do time titular.
  await page.locator("nav").getByRole("button", { name: /Clube/ }).first().click();
  await espera(1200);
  marcas.animEscudo = t();
  await page.getByRole("button", { name: /^Ver o provável time titular d[oa] / }).first().click();
  await espera(1800);
  await foto(page, "anim-escudo");
  marcas.animFim = t();
  await fechar(ctx, page, "animacoes");
}

writeFileSync(join(SAIDA, "marcas.json"), JSON.stringify(marcas, null, 2));
await browser.close();
console.log(JSON.stringify(marcas, null, 2));
