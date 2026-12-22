import { devices, type Locator, type Page } from "@playwright/test";
import { expect, novoJogo, test } from "./ajuda";

// Celular deitado com tudo menor (dez/2026). Pedido, com a captura de Finanças no iPhone deitado: "Esta tudo muito grande,
// ajuste tbm".

/** O aparelho do Playwright sem o navegador (os testes rodam todos no Chromium). */
function aparelho(nome: string) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { defaultBrowserType, ...resto } = devices[nome];
  return resto;
}

/** iPhone 15 deitado, com o app instalado (852 × 393, sem as barras do Safari). */
const IPHONE_DEITADO = { ...aparelho("iPhone 13 landscape"), viewport: { width: 852, height: 393 } };

const caixa = async (l: Locator) => {
  const c = await l.boundingBox();
  expect(c, "o elemento não está na tela").not.toBeNull();
  return c!;
};

const tamanhoDaLetra = (page: Page) => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));

/** Dois cartões lado a lado: o segundo à direita do primeiro e os dois começando na mesma altura. */
async function ladoALado(a: Locator, b: Locator, oQue: string) {
  const ca = await caixa(a);
  const cb = await caixa(b);
  expect(cb.x, `${oQue}: lado a lado`).toBeGreaterThanOrEqual(ca.x + ca.width - 1);
  expect(Math.abs(cb.y - ca.y), `${oQue}: começam na mesma altura`).toBeLessThanOrEqual(2);
}

/** Um embaixo do outro, de ponta a ponta. */
async function umEmbaixoDoOutro(a: Locator, b: Locator, oQue: string) {
  const ca = await caixa(a);
  const cb = await caixa(b);
  expect(cb.y, `${oQue}: um embaixo do outro`).toBeGreaterThanOrEqual(ca.y + ca.height - 1);
  expect(Math.abs(cb.x - ca.x), `${oQue}: na mesma coluna`).toBeLessThanOrEqual(1);
}

test.describe("no celular deitado (iPhone 15, app instalado)", () => {
  test.use(IPHONE_DEITADO);

  test("R180 celular deitado: letras, botões e cartões menores e Finanças e Tática em duas colunas; virando para em pé, tudo volta ao tamanho e à coluna de antes", async ({ page }) => {
    await novoJogo(page, { serie: "Série C", clube: "Caxias" });

    // Letras menores (14 px; em pé, 16 px) e botões mais baixos.
    expect(await tamanhoDaLetra(page), "letra menor deitado").toBeLessThanOrEqual(14);
    const config = await caixa(page.getByRole("button", { name: "Configurações" }));
    expect(config.height, "botões do topo menores").toBeLessThanOrEqual(36);

    // Tática: a força do time à esquerda e o cartão seguinte à direita (os cartões numa grade de duas colunas, R181; desde o
    // R199 o segundo cartão é "Contra o próximo adversário", não mais o do batedor e do capitão).
    await page.locator("nav").getByRole("button", { name: "Tática" }).click();
    const forca = page.locator(".cartao").filter({ has: page.getByRole("heading", { name: "Força do time" }) });
    const segundo = page.locator(".cartoes-em-colunas > :nth-child(2)");
    await ladoALado(forca, segundo, "Tática");

    // Finanças: o estádio à esquerda e o caixa à direita; a imagem do estádio pequena.
    await page.locator("nav").getByRole("button", { name: "Clube" }).click();
    await page.getByRole("button", { name: "Finanças" }).click();
    const tela = page.locator(".tela-cheia");
    const estadio = tela.locator(".cartao").filter({ has: page.getByRole("heading", { name: "Estádio" }) });
    const caixaDoClube = tela.locator(".cartao").filter({ hasText: "Folha mensal" });
    await ladoALado(estadio, caixaDoClube, "Finanças");
    const imagem = await caixa(tela.locator(".estadio-imagem img"));
    expect(imagem.height, "a imagem do estádio cabe na altura da tela").toBeLessThanOrEqual(200);

    // Em pé (390 × 664): letra de sempre e um cartão embaixo do outro.
    await page.setViewportSize({ width: 390, height: 664 });
    expect(await tamanhoDaLetra(page), "letra de sempre em pé").toBe(16);
    await umEmbaixoDoOutro(estadio, caixaDoClube, "Finanças em pé");
    expect((await caixa(caixaDoClube)).width, "o cartão de ponta a ponta").toBeGreaterThan(340);
  });
});

// Pedido, com a captura de Finanças no iPhone deitado depois do R180 (os cartões todos na metade esquerda e a direita vazia: o
// Safari não dividia as colunas de texto, columns: 2): "Corrija tbm".
test.describe("no celular deitado, a tela toda (iPhone 15, app instalado)", () => {
  test.use(IPHONE_DEITADO);

  test("R181 celular deitado: em Finanças o estádio fica à esquerda, o caixa, o ingresso e a temporada à direita e o extrato embaixo de ponta a ponta; na Tática e nas Configurações os cartões vão lado a lado, dois por linha, sem metade vazia", async ({ page }) => {
    await novoJogo(page, { serie: "Série C", clube: "Caxias" });

    await page.getByRole("button", { name: "Finanças" }).click();
    const tela = page.locator(".tela-cheia");
    const cartao = (titulo: string) => tela.locator(".cartao").filter({ has: page.getByRole("heading", { name: titulo }) });
    const estadio = cartao("Estádio");
    const caixaDoClube = tela.locator(".cartao").filter({ hasText: "Folha mensal" });
    const ingresso = cartao("Ingresso");
    const temporada = cartao("Temporada 2026");
    const extrato = cartao("Extrato");
    await ladoALado(estadio, caixaDoClube, "Finanças");
    const e = await caixa(estadio);
    for (const [l, nome] of [[ingresso, "ingresso"], [temporada, "temporada"]] as const) {
      expect((await caixa(l)).x, `${nome} à direita do estádio`).toBeGreaterThanOrEqual(e.x + e.width - 1);
    }
    const t = await caixa(temporada);
    const x = await caixa(extrato);
    expect(x.y, "o extrato embaixo do estádio e da temporada").toBeGreaterThanOrEqual(Math.max(e.y + e.height, t.y + t.height) - 1);
    expect(Math.abs(x.x - e.x), "o extrato começa na borda esquerda").toBeLessThanOrEqual(1);
    expect(x.x + x.width, "o extrato vai até a borda direita").toBeGreaterThanOrEqual(t.x + t.width - 1);
    await page.getByRole("button", { name: "Voltar", exact: true }).click();

    // Configurações: os dois primeiros cartões lado a lado.
    await page.getByRole("button", { name: "Configurações" }).click();
    const config = page.locator(".tela-cheia .cartoes-em-colunas > *");
    await ladoALado(config.nth(0), config.nth(1), "Configurações");
  });
});
