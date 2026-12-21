import { devices, type Locator, type Page } from "@playwright/test";
import { botao, expect, irParaOMeuJogo, novoJogo, test } from "./ajuda";

// A tela toda, deitada e em pé (dez/2026). Pedidos, com a captura do iPhone deitado: "a tela com o celular em pé vai ser uma
// coisa e a tela quando virar ele vai modificar para ficar outra coisa adaptada para essa tela virada... que essas
// informações da tela inicial ali no jogar fique tudo visível sem precisar arrastar para cima", "Eu quero que você ajuste para
// que a tela toda do celular, a tela toda do notebook, a tela toda do tablet fique perfeito o jogo quando virar. Não ficar com
// espaços", "Coloque pra ocupar o canto esquerdo todo tbm" e, depois das imagens de exemplo, "Ok".

/** O aparelho do Playwright sem o navegador (os testes rodam todos no Chromium). */
function aparelho(nome: string) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { defaultBrowserType, ...resto } = devices[nome];
  return resto;
}

/** iPhone 15 deitado, com o app instalado (852 × 393, sem as barras do Safari). */
const IPHONE_DEITADO = { ...aparelho("iPhone 13 landscape"), viewport: { width: 852, height: 393 } };
const NOTEBOOK = { ...aparelho("Desktop Chrome"), viewport: { width: 1366, height: 768 } };

/** O recorte da câmera do iPhone deitado, do lado esquerdo (o Chromium não tem as margens seguras do iPhone: o CSS as lê
 *  em --seguro-e e --seguro-d, que aqui fazem o papel delas; do lado sem câmera fica só a folga do canto, R178). */
async function comCameraAEsquerda(page: Page) {
  await page.addInitScript(() => {
    document.addEventListener("DOMContentLoaded", () => {
      const s = document.createElement("style");
      s.textContent = ":root { --seguro-e: 59px; --seguro-d: 12px; --base: 21px; }";
      document.head.append(s);
    });
  });
}

const caixa = async (l: Locator) => {
  const c = await l.boundingBox();
  expect(c, "o elemento não está na tela").not.toBeNull();
  return c!;
};

/** A área com rolagem não rola: tudo cabe na altura da tela. */
async function semRolar(area: Locator, oQue: string) {
  const sobra = await area.evaluate((e) => e.scrollHeight - e.clientHeight);
  expect(sobra, `${oQue}: tudo cabe sem arrastar`).toBeLessThanOrEqual(1);
}

/** A tela inicial deitada: o jogo do dia à esquerda e a situação do clube à direita, sem rolar. */
async function conferirInicioDeitado(page: Page) {
  const jogo = await caixa(page.locator(".placar-do-dia"));
  const status = await caixa(page.locator(".faixa-status"));
  const lista = await caixa(page.locator(".lista-do-painel"));
  expect(status.x, "a situação do clube à direita do jogo").toBeGreaterThanOrEqual(jogo.x + jogo.width - 1);
  expect(lista.x, "as competições à direita do jogo").toBeGreaterThanOrEqual(jogo.x + jogo.width - 1);
  expect(status.y, "as duas colunas começam juntas").toBeLessThan(jogo.y + 2);
  await semRolar(page.locator("main.conteudo"), "tela inicial");
  for (const l of [botao(page, /Avançar|Ir para o jogo|Pular para/), page.getByRole("button", { name: "Sala de troféus e recordes" }), page.getByRole("button", { name: "Finanças" }), page.locator(".lista-do-painel .linha-do-painel").last()]) {
    await expect(l).toBeInViewport({ ratio: 1 });
  }
}

test.describe("no celular deitado (iPhone 15, app instalado)", () => {
  test.use(IPHONE_DEITADO);

  test("R177 celular deitado: a tela inicial vira duas colunas (o jogo e o botão à esquerda; a série, o caixa, a confiança, as competições e as mensagens à direita) e tudo cabe sem arrastar; virando para em pé, volta a ser uma coluna como antes", async ({ page }) => {
    await comCameraAEsquerda(page);
    await novoJogo(page, { serie: "Série C", clube: "Caxias" });
    await conferirInicioDeitado(page);
    // A classificação é só das telas altas (notebook e tablet).
    await expect(page.locator(".mini-tabela")).toBeHidden();

    // Em pé (390 × 664): uma coluna, na ordem de sempre, com Troféus e Histórico no fim.
    await page.setViewportSize({ width: 390, height: 664 });
    const jogo = await caixa(page.locator(".placar-do-dia"));
    const status = await caixa(page.locator(".faixa-status"));
    const lista = await caixa(page.locator(".lista-do-painel"));
    const trofeus = await caixa(page.getByRole("button", { name: "Sala de troféus e recordes" }));
    expect(status.y, "a situação embaixo do jogo").toBeGreaterThanOrEqual(jogo.y + jogo.height - 1);
    expect(lista.y, "as competições embaixo da situação").toBeGreaterThanOrEqual(status.y + status.height - 1);
    expect(trofeus.y, "Troféus e Histórico no fim").toBeGreaterThanOrEqual(lista.y + lista.height - 1);
    expect(jogo.width, "o jogo de ponta a ponta").toBeGreaterThan(340);
    // Em pé, a classificação logo embaixo do jogo (R195, opção A).
    await expect(page.locator(".mini-tabela")).toBeVisible();
  });

  test("R178 celular deitado: sem faixas vazias. O conteúdo encosta no menu, do lado sem câmera não sobra a margem da câmera, e na partida o gramado e o placar vão até a borda esquerda (o desenho do campo começa depois da câmera), com o campo, o placar e as estatísticas cabendo sem rolar", async ({ page }) => {
    await comCameraAEsquerda(page);
    await page.clock.install();
    await novoJogo(page, { serie: "Série C", clube: "Caxias" });
    const tela = page.viewportSize()!;
    const menu = await caixa(page.locator("nav.abas"));
    const jogo = await caixa(page.locator(".placar-do-dia"));
    const status = await caixa(page.locator(".faixa-status"));
    expect(menu.x, "o menu encosta na borda esquerda (atrás da câmera)").toBeLessThanOrEqual(1);
    expect(jogo.x - (menu.x + menu.width), "o jogo logo depois do menu, sem faixa vazia").toBeLessThanOrEqual(30);
    expect(tela.width - (status.x + status.width), "do lado sem câmera, só a folga do canto").toBeLessThanOrEqual(30);

    await irParaOMeuJogo(page);
    await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1_000));
    await botao(page, "Começar o jogo").click();
    const campo = await caixa(page.locator(".campo-2d"));
    const desenho = await caixa(page.locator(".campo-2d svg").first());
    const placar = await caixa(page.locator(".placar.ao-vivo .times"));
    expect(campo.x, "o gramado até a borda esquerda").toBeLessThanOrEqual(1);
    expect(placar.x, "a faixa do placar até a borda esquerda").toBeLessThanOrEqual(1);
    expect(desenho.x, "o desenho do campo começa depois da câmera").toBeGreaterThanOrEqual(58);
    await semRolar(page.locator(".coluna-do-campo"), "campo, placar e estatísticas");
    for (const nome of ["Ataques", "Ataques perigosos", "Posse de bola"]) {
      await expect(page.locator(".tela-cheia").getByRole("group", { name: nome, exact: true })).toBeInViewport({ ratio: 1 });
    }
  });
});

/** Telas altas: duas colunas, a classificação com o meu clube à vista e nada para rolar. */
async function conferirTelaAlta(page: Page, deitada: boolean) {
  const tela = page.viewportSize()!;
  if (deitada) await conferirInicioDeitado(page);
  else await semRolar(page.locator("main.conteudo"), "tela inicial");
  const tabela = page.locator(".mini-tabela");
  await expect(tabela).toBeVisible();
  await expect(tabela.locator("tr.meu"), "o meu clube na classificação").toBeInViewport({ ratio: 1 });
  // Sem faixas vazias dos lados (antes o conteúdo ficava numa coluna de 760 px no meio).
  const menu = await caixa(page.locator("nav.abas"));
  const jogo = await caixa(page.locator(".placar-do-dia"));
  const direita = await caixa(deitada ? page.locator(".faixa-status") : page.locator(".placar-do-dia"));
  expect(jogo.x - (menu.x + menu.width), "o conteúdo logo depois do menu").toBeLessThanOrEqual(40);
  expect(tela.width - (direita.x + direita.width), "o conteúdo até a borda direita").toBeLessThanOrEqual(40);
}

test.describe("no notebook (1366 × 768)", () => {
  test.use(NOTEBOOK);
  test("R178 notebook: a tela inicial ocupa a tela toda (o jogo do dia à esquerda; a situação, as competições e a classificação em volta do clube à direita), sem faixas vazias e sem rolar", async ({ page }) => {
    await novoJogo(page, { serie: "Série C", clube: "Caxias" });
    await conferirTelaAlta(page, true);
  });
});

test.describe("no tablet deitado", () => {
  test.use(aparelho("iPad (gen 7) landscape"));
  test("R178 tablet deitado: a tela inicial ocupa a tela toda, com a classificação, sem faixas vazias e sem rolar", async ({ page }) => {
    await novoJogo(page, { serie: "Série C", clube: "Caxias" });
    await conferirTelaAlta(page, true);
  });
});

test.describe("no tablet em pé", () => {
  test.use(aparelho("iPad (gen 7)"));
  test("R178 tablet em pé: a tela inicial vai até embaixo (a classificação ocupa o resto) e a partida ocupa a largura toda, sem as faixas dos lados", async ({ page }) => {
    await page.clock.install();
    await novoJogo(page, { serie: "Série C", clube: "Caxias" });
    await conferirTelaAlta(page, false);
    await irParaOMeuJogo(page);
    const tela = page.viewportSize()!;
    const partida = await caixa(page.locator(".tela-cheia.partida"));
    expect(partida.width, "a partida de ponta a ponta").toBeGreaterThan(tela.width - 2);
  });
});
