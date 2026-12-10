import { devices, type Page } from "@playwright/test";
import { abrirFiltros, abrirSite, aba, botao, cartaoDoProximoJogo, esperarInteiroNaTela, expect, novoJogo, test } from "./ajuda";

// Jogo em qualquer tela (dez/2026): pedido "dá para fazer uma atualização do jogo em que ele funcione no notebook e aí ele
// vai funcionar com a tela cheia e que também atualize para ver se no celular, se eu virar a tela, ele também consegue
// adaptar para a tela mudada... que ele também se adapte à tela de tablets, tanto o modo retrato como paisagem" e "Pode fazer".
// Parte 1: a tela não fica mais presa em pé, o menu vai para o lado nas telas largas (notebook, tablet, celular deitado),
// as folhas viram janelas no meio da tela, o botão de tela cheia e a instalação pelo Chrome ou pelo Edge.

/** O aparelho do Playwright sem o navegador (os testes rodam todos no Chromium). */
function aparelho(nome: string) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { defaultBrowserType, ...resto } = devices[nome];
  return resto;
}
const NOTEBOOK = { ...aparelho("Desktop Chrome"), viewport: { width: 1366, height: 768 } };

/** O menu fica numa coluna do lado esquerdo, da altura da tela, com as 5 abas uma embaixo da outra. */
async function conferirMenuAoLado(page: Page) {
  const tela = page.viewportSize()!;
  const menu = await page.locator("nav.abas").boundingBox();
  expect(menu, "o menu não está na tela").not.toBeNull();
  expect(menu!.x, "o menu começa na borda esquerda").toBeLessThanOrEqual(1);
  expect(menu!.width, "o menu é uma coluna estreita").toBeLessThan(140);
  expect(menu!.height, "o menu vai de cima a baixo").toBeGreaterThan(tela.height * 0.9);
  const abas = await page.locator("nav.abas .aba").evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => ({ x: r.x, y: r.y, b: r.bottom })));
  expect(abas).toHaveLength(5);
  for (let i = 1; i < abas.length; i++) {
    expect(Math.abs(abas[i].x - abas[0].x), "as abas na mesma coluna").toBeLessThan(2);
    expect(abas[i].y, "cada aba embaixo da anterior").toBeGreaterThanOrEqual(abas[i - 1].b - 1);
    expect(abas[i].b, "as abas cabem na tela").toBeLessThanOrEqual(tela.height + 1);
  }
  // O jogo ocupa a largura toda (antes ficava numa coluna de 560 px no meio), com o topo e o conteúdo ao lado do menu.
  const app = await page.locator(".app").boundingBox();
  expect(app!.width, "o jogo ocupa a largura toda").toBeGreaterThan(tela.width - 2);
  for (const parte of [page.locator(".app > .topo"), page.locator("main.conteudo")]) {
    const caixa = await parte.boundingBox();
    expect(caixa!.x, "ao lado do menu, não por baixo dele").toBeGreaterThanOrEqual(menu!.x + menu!.width - 1);
    expect(caixa!.x + caixa!.width, "até a borda direita").toBeGreaterThan(tela.width - 2);
  }
  await conferirSemRolarDeLado(page);
}

/** Nada passa da largura da tela (a página nunca rola de lado). */
async function conferirSemRolarDeLado(page: Page) {
  const sobra = await page.evaluate(() => {
    const areas = [document.documentElement, ...document.querySelectorAll<HTMLElement>(".conteudo")];
    return Math.max(...areas.map((a) => a.scrollWidth - a.clientWidth));
  });
  expect(sobra, "nada passa da largura da tela").toBeLessThanOrEqual(1);
}

/** As abas embaixo, de ponta a ponta, como sempre foi no celular em pé. */
async function conferirAbasEmbaixo(page: Page) {
  const tela = page.viewportSize()!;
  const menu = await page.locator("nav.abas").boundingBox();
  expect(menu!.width, "as abas de ponta a ponta").toBeGreaterThan(tela.width - 2);
  expect(menu!.y + menu!.height, "as abas no pé da tela").toBeGreaterThan(tela.height - 2);
}

/** A folha aberta é uma janela no meio da tela, não uma gaveta presa embaixo. */
async function conferirJanelaNoMeio(page: Page) {
  const tela = page.viewportSize()!;
  const janela = await page.getByRole("dialog").boundingBox();
  expect(janela, "a janela não abriu").not.toBeNull();
  expect(janela!.width, "a janela não estica na tela toda").toBeLessThanOrEqual(640);
  expect(Math.abs(janela!.x + janela!.width / 2 - tela.width / 2), "no meio, na largura").toBeLessThan(4);
  expect(Math.abs(janela!.y + janela!.height / 2 - tela.height / 2), "no meio, na altura").toBeLessThan(4);
  expect(janela!.y, "com espaço em cima").toBeGreaterThan(0);
  expect(janela!.y + janela!.height, "com espaço embaixo").toBeLessThan(tela.height);
}

test("R168 a tela não fica mais presa em pé: o app instalado gira com o celular e o tablet (o manifesto não trava a orientação)", async ({ page }) => {
  await abrirSite(page);
  const resposta = await page.request.get("manifest.webmanifest");
  expect(resposta.ok()).toBe(true);
  const manifesto = await resposta.json();
  expect(manifesto.orientation ?? "any", "orientação do app instalado").toBe("any");
});

test.describe("no notebook (1366 × 768)", () => {
  test.use(NOTEBOOK);

  test("R169 notebook: o jogo ocupa a tela toda com o menu numa coluna à esquerda, as telas por cima também vão de ponta a ponta, as folhas abrem como janela no meio e a abertura fica no centro", async ({ page }) => {
    await abrirSite(page);
    // A abertura: os botões no meio da tela, sem esticar de ponta a ponta.
    const tela = page.viewportSize()!;
    const acoes = await page.locator(".acoes-abertura").boundingBox();
    expect(acoes!.width, "os botões da abertura não esticam").toBeLessThanOrEqual(480);
    expect(Math.abs(acoes!.x + acoes!.width / 2 - tela.width / 2), "os botões no meio").toBeLessThan(4);

    await novoJogo(page);
    await conferirMenuAoLado(page);
    await esperarInteiroNaTela(page, botao(page, /Avançar|Ir para o jogo|Pular para/));

    // As abas continuam funcionando.
    await aba(page, "Elenco");
    await expect(page.locator(".resumo-elenco")).toBeVisible();
    await conferirMenuAoLado(page);

    // As folhas abrem como janela no meio da tela (os filtros do Mercado; a ficha do jogador fica ao lado da lista, R176).
    await aba(page, "Mercado");
    await abrirFiltros(page);
    await conferirJanelaNoMeio(page);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);

    // Uma tela que abre por cima (Mensagens) também vai de ponta a ponta.
    await aba(page, "Clube");
    await page.getByRole("button", { name: /^Mensagens/ }).click();
    const cheia = await page.locator(".tela-cheia").boundingBox();
    expect(cheia!.width, "a tela de cima ocupa a largura toda").toBeGreaterThan(tela.width - 2);
    await conferirSemRolarDeLado(page);
  });

  test("R172 notebook: botão de tela cheia no topo (o jogo some com as barras do navegador); no celular em pé ele não aparece", async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { pedidosDeTelaCheia: number };
      w.pedidosDeTelaCheia = 0;
      Element.prototype.requestFullscreen = function () {
        w.pedidosDeTelaCheia++;
        return Promise.resolve();
      };
      Object.defineProperty(document, "fullscreenEnabled", { get: () => true });
    });
    await novoJogo(page);
    const telaCheia = page.locator(".app > .topo").getByRole("button", { name: "Tela cheia" });
    await expect(telaCheia).toBeVisible();
    await telaCheia.click();
    expect(await page.evaluate(() => (window as unknown as { pedidosDeTelaCheia: number }).pedidosDeTelaCheia)).toBe(1);
  });

  test("R173 notebook: Configurações mostra \"Instalar o Proffut\" quando o Chrome ou o Edge oferece a instalação, e o botão abre o pedido do navegador", async ({ page }) => {
    await novoJogo(page);
    // O Chrome e o Edge avisam a página que ela pode ser instalada (evento beforeinstallprompt).
    await page.evaluate(() => {
      const w = window as unknown as { pedidosDeInstalar: number };
      w.pedidosDeInstalar = 0;
      const evento = new Event("beforeinstallprompt", { cancelable: true }) as Event & { prompt: () => Promise<void>; userChoice: Promise<unknown> };
      evento.prompt = () => { w.pedidosDeInstalar++; return Promise.resolve(); };
      evento.userChoice = Promise.resolve({ outcome: "accepted", platform: "web" });
      window.dispatchEvent(evento);
    });
    await page.getByRole("button", { name: "Configurações" }).click();
    const instalar = page.locator(".tela-cheia").getByRole("button", { name: "Instalar o Proffut" });
    await expect(instalar).toBeVisible();
    await instalar.click();
    expect(await page.evaluate(() => (window as unknown as { pedidosDeInstalar: number }).pedidosDeInstalar)).toBe(1);
  });
});

test("R172 celular em pé: sem o botão de tela cheia (o iPhone não deixa) e sem o Instalar nas Configurações", async ({ page }) => {
  await novoJogo(page);
  await expect(page.getByRole("button", { name: "Tela cheia" })).toBeHidden();
  await page.getByRole("button", { name: "Configurações" }).click();
  await expect(page.locator(".tela-cheia").getByRole("button", { name: "Instalar o Proffut" })).toHaveCount(0);
});

test.describe("no tablet", () => {
  test.use(aparelho("iPad (gen 7)"));

  test("R170 tablet em pé e deitado: o menu ao lado nos dois jeitos, girar o tablet ajusta a tela na hora, as folhas abrem no meio; num aparelho dobrável aberto também", async ({ page }) => {
    await novoJogo(page);
    await expect(cartaoDoProximoJogo(page)).toBeVisible();
    // Em pé (810 × 1080): a ficha do jogador abre como janela no meio.
    await conferirMenuAoLado(page);
    await esperarInteiroNaTela(page, botao(page, /Avançar|Ir para o jogo|Pular para/));
    await aba(page, "Elenco");
    await page.locator("main.conteudo .item").first().click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await conferirJanelaNoMeio(page);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    // Deitado (1080 × 810): girar o tablet.
    await page.setViewportSize({ width: 1080, height: 810 });
    await conferirMenuAoLado(page);
    await aba(page, "Clube");
    await esperarInteiroNaTela(page, botao(page, /Avançar|Ir para o jogo|Pular para/));
    await aba(page, "Mercado");
    await abrirFiltros(page);
    await conferirJanelaNoMeio(page);
    await page.keyboard.press("Escape");
    // Celular dobrável aberto ou de tela grande (perto de um quadrado, 780 × 900): o mesmo menu ao lado.
    await page.setViewportSize({ width: 780, height: 900 });
    await conferirMenuAoLado(page);
  });
});

test.describe("no celular deitado", () => {
  test.use(aparelho("iPhone 13 landscape"));

  test("R171 celular deitado: o menu vai para a esquerda para sobrar altura, o botão do jogo aparece inteiro, as folhas abrem no meio; girando de volta, as abas voltam para baixo", async ({ page }) => {
    await novoJogo(page);
    // Deitado (750 × 342).
    await conferirMenuAoLado(page);
    await esperarInteiroNaTela(page, botao(page, /Avançar|Ir para o jogo|Pular para/));
    await aba(page, "Elenco");
    await page.locator("main.conteudo .item").first().click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await conferirJanelaNoMeio(page);
    await page.keyboard.press("Escape");
    // Em pé de novo (390 × 664): as abas embaixo, como sempre.
    await page.setViewportSize({ width: 390, height: 664 });
    await conferirAbasEmbaixo(page);
    await conferirSemRolarDeLado(page);
    await aba(page, "Clube");
    await esperarInteiroNaTela(page, botao(page, /Avançar|Ir para o jogo|Pular para/));
  });
});

/** A ficha fica numa coluna à direita da lista, sem janela por cima, e a lista continua à mão. */
async function conferirFichaAoLado(page: Page, nome: string) {
  const lado = page.getByRole("complementary", { name: "Ficha do jogador" });
  await expect(lado.getByRole("heading", { name: nome, exact: true })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const lista = await page.locator(".coluna-principal").boundingBox();
  const ficha = await lado.boundingBox();
  expect(ficha!.x, "a ficha à direita da lista").toBeGreaterThanOrEqual(lista!.x + lista!.width - 1);
  expect(lista!.width, "a lista continua larga").toBeGreaterThan(400);
  expect(ficha!.y + Math.min(ficha!.height, 200), "a ficha começa na tela").toBeLessThanOrEqual(page.viewportSize()!.height);
  await conferirSemRolarDeLado(page);
}

for (const [nome, opcoes] of [["notebook", NOTEBOOK], ["tablet deitado", aparelho("iPad (gen 7) landscape")]] as const) {
  test.describe(`no ${nome}`, () => {
    test.use(opcoes);

    test(`R176 ${nome}: no Elenco e no Mercado a ficha do jogador fica ao lado da lista (tocar em outro troca a ficha, Fechar volta ao aviso); girando para em pé, a ficha volta a abrir por cima`, async ({ page }) => {
      await novoJogo(page);
      await aba(page, "Elenco");
      const lado = page.getByRole("complementary", { name: "Ficha do jogador" });
      await expect(lado).toContainText("Toque num jogador");
      const itens = page.locator(".coluna-principal .item");
      const nomeDe = async (i: number) => (await itens.nth(i).locator(".negrito").first().textContent())!.trim();
      const primeiro = await nomeDe(0);
      await itens.nth(0).click();
      await conferirFichaAoLado(page, primeiro);
      await expect(itens.nth(0)).toHaveAttribute("aria-current", "true");
      // Outro jogador: a ficha troca, sem fechar.
      const segundo = await nomeDe(1);
      await itens.nth(1).click();
      await conferirFichaAoLado(page, segundo);
      await expect(lado.getByRole("heading", { name: primeiro, exact: true })).toHaveCount(0);
      // Fechar: volta o aviso.
      await lado.getByRole("button", { name: "Fechar" }).click();
      await expect(lado).toContainText("Toque num jogador");

      // Mercado: a ficha de quem está à venda (com o Oferecer) também ao lado.
      await aba(page, "Mercado");
      const doMercado = page.locator(".coluna-principal .item").first();
      const nomeMercado = (await doMercado.locator(".negrito").first().textContent())!.trim();
      await doMercado.click();
      await conferirFichaAoLado(page, nomeMercado);

      // Em pé (tablet em pé, 810 × 1080): sem a coluna, a ficha abre por cima.
      await page.setViewportSize({ width: 810, height: 1080 });
      await expect(page.getByRole("complementary", { name: "Ficha do jogador" })).toHaveCount(0);
      await expect(page.getByRole("dialog").getByRole("heading", { name: nomeMercado, exact: true })).toBeVisible();
    });
  });
}
