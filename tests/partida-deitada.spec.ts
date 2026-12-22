import { devices, type Locator, type Page } from "@playwright/test";
import { botao, esperarInteiroNaTela, expect, irParaOMeuJogo, novoJogo, test } from "./ajuda";

// Jogo em qualquer tela, parte 2 (dez/2026): a partida com a tela deitada. Pedido: "no celular, se eu virar a tela, ele
// também consegue adaptar para a tela mudada... tablet ou computador" e "Pode fazer". Deitado (notebook, tablet deitado,
// celular deitado), o campo 2D e o placar ficam à esquerda e os controles e os lances à direita; antes do jogo, o placar e
// os botões à esquerda e o campinho da escalação à direita. Em pé, tudo como antes.

/** O aparelho do Playwright sem o navegador (os testes rodam todos no Chromium). */
function aparelho(nome: string) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { defaultBrowserType, ...resto } = devices[nome];
  return resto;
}

const caixa = async (l: Locator) => {
  const c = await l.boundingBox();
  expect(c, "o elemento não está na tela").not.toBeNull();
  return c!;
};

/** Antes do jogo: o campinho da escalação à direita do placar e do "Começar o jogo". */
async function conferirAntesDoJogoDeitado(page: Page) {
  const tela = page.viewportSize()!;
  const partida = await caixa(page.locator(".tela-cheia.partida"));
  expect(partida.width, "a partida ocupa a largura toda").toBeGreaterThan(tela.width - 2);
  const comecar = botao(page, "Começar o jogo");
  await esperarInteiroNaTela(page, comecar);
  const placar = await caixa(page.locator(".tela-cheia .placar"));
  const campinho = await caixa(page.locator(".tela-cheia .campo"));
  const botaoComecar = await caixa(comecar);
  expect(campinho.x, "o campinho à direita do placar").toBeGreaterThanOrEqual(placar.x + placar.width - 1);
  expect(campinho.x, "o campinho à direita do Começar o jogo").toBeGreaterThanOrEqual(botaoComecar.x + botaoComecar.width - 1);
  expect(placar.y, "o placar no alto").toBeLessThan(tela.height / 3);
}

/** Na partida: o campo 2D (inteiro na tela) à esquerda e os lances à direita, com o Substituir à mão. */
async function conferirPartidaDeitada(page: Page) {
  const tela = page.viewportSize()!;
  const partida = await caixa(page.locator(".tela-cheia.partida"));
  expect(partida.width, "a partida ocupa a largura toda").toBeGreaterThan(tela.width - 2);
  const campo = await caixa(page.locator(".campo-2d"));
  const lances = await caixa(page.locator(".tela-cheia .conteudo", { has: page.getByRole("heading", { name: "Lances" }) }));
  expect(campo.y, "o campo começa na tela").toBeGreaterThanOrEqual(0);
  expect(campo.y + campo.height, "o campo inteiro na tela, sem rolar").toBeLessThanOrEqual(tela.height + 1);
  expect(campo.width, "o campo não fica pequeno demais").toBeGreaterThan(tela.width * 0.35);
  expect(lances.x, "os lances à direita do campo").toBeGreaterThanOrEqual(campo.x + campo.width - 1);
  expect(lances.height, "sobra altura para os lances").toBeGreaterThan(tela.height * 0.3);
  await expect(page.getByRole("button", { name: /^Substituir/ })).toBeInViewport({ ratio: 1 });
  await expect(page.locator(".placar.ao-vivo .gols")).toBeInViewport({ ratio: 1 });
  const sobra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(sobra, "nada passa da largura da tela").toBeLessThanOrEqual(1);
}

test.describe("no notebook (1366 × 768)", () => {
  test.use({ ...aparelho("Desktop Chrome"), viewport: { width: 1366, height: 768 } });

  test("R174 partida deitada no notebook: antes do jogo o campinho fica ao lado do placar; no jogo, o campo 2D e o placar à esquerda, inteiros na tela, e os lances, as estatísticas e os botões à direita", async ({ page }) => {
    await page.clock.install();
    await novoJogo(page);
    await irParaOMeuJogo(page);
    await conferirAntesDoJogoDeitado(page);
    await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1_000));
    await botao(page, "Começar o jogo").click();
    await conferirPartidaDeitada(page);
    // As estatísticas também à vista, sem rolar a página toda.
    await expect(page.locator(".tela-cheia").getByRole("group", { name: "Ataques", exact: true })).toBeVisible();
  });
});

test.describe("no celular deitado", () => {
  test.use(aparelho("iPhone 13 landscape"));

  test("R175 partida no celular deitado: o campo 2D à esquerda, inteiro na tela, e os lances à direita; virando o celular para em pé no meio do jogo, o campo volta para cima dos lances", async ({ page }) => {
    await page.clock.install();
    await novoJogo(page);
    await irParaOMeuJogo(page);
    await conferirAntesDoJogoDeitado(page);
    await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1_000));
    await botao(page, "Começar o jogo").click();
    await conferirPartidaDeitada(page);

    // Em pé de novo (390 × 664): o campo em cima, os lances embaixo, como sempre (R59, R60).
    await page.setViewportSize({ width: 390, height: 664 });
    const campo = await caixa(page.locator(".campo-2d"));
    const lances = await caixa(page.locator(".tela-cheia .conteudo", { has: page.getByRole("heading", { name: "Lances" }) }));
    // Desde o R204, com os cantos redondos e uma folga fina dos dois lados.
    expect(campo.width, "o campo quase de ponta a ponta").toBeGreaterThanOrEqual(370);
    expect(lances.y, "os lances embaixo do campo").toBeGreaterThanOrEqual(campo.y + campo.height - 1);
  });
});
