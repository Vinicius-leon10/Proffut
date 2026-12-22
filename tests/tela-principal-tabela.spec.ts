import { botao, expect, novoJogo, test } from "./ajuda";

// Tela principal "jogo e tabela" (20/dez/2026). Pedido: "Manda um prompt pra gente tentar refazer a tela inicial ali do jogo...
// sem mudar o design do jogo"; das três prévias (previas-tela-principal/A, B e C) ele escolheu a A: "gostei desse A, jogo
// tabela. Use esse, aplique no jogo."
test("R196 tela principal em pé (opção A): o jogo com os dois escudos lado a lado (no cartaz, desde o R201), a classificação em volta do meu clube logo embaixo (com o campeonato, o selo da meta e a meta), o Caixa e os medidores da confiança lado a lado e tudo cabendo na tela do iPhone sem rolar", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  // O Bahia na Série A joga também o Baiano e a Libertadores: a lista mais comprida.
  await novoJogo(page, { serie: "Série A", clube: "Bahia" });
  const principal = page.locator("main.conteudo");
  const placar = principal.locator(".placar-do-dia");

  // Os dois times lado a lado no cartaz: o nome embaixo do escudo de cada um, e os dois escudos na mesma altura.
  const times = placar.locator(".cartaz .time");
  await expect(times).toHaveCount(2);
  for (const time of await times.all()) {
    const [escudo, nome] = await Promise.all([time.locator(".escudo").boundingBox(), time.locator("b").boundingBox()]);
    expect(nome!.y, "o nome embaixo do escudo").toBeGreaterThanOrEqual(escudo!.y + escudo!.height - 4);
    expect(nome!.y - (escudo!.y + escudo!.height), "logo embaixo").toBeLessThan(20);
  }
  const [e1, e2] = await placar.locator(".cartaz .escudo").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().y));
  expect(Math.abs(e1 - e2), "os dois escudos na mesma linha").toBeLessThan(2);

  // A classificação logo embaixo do jogo, com o meu clube marcado e à vista, e 4 linhas.
  const tabela = principal.locator(".mini-tabela");
  await expect(tabela).toBeVisible();
  const [jogo, caixaDaTabela] = await Promise.all([placar.boundingBox(), tabela.boundingBox()]);
  expect(caixaDaTabela!.y, "a tabela embaixo do jogo").toBeGreaterThanOrEqual(jogo!.y + jogo!.height - 1);
  expect(caixaDaTabela!.y - (jogo!.y + jogo!.height), "logo embaixo, sem nada no meio").toBeLessThan(20);
  await expect(tabela.locator("tr.meu")).toBeInViewport({ ratio: 1 });
  await expect(tabela.locator("tr.meu")).toContainText("Bahia");
  await expect(tabela.locator("tbody tr:visible")).toHaveCount(4);
  // No alto, o campeonato com o símbolo e o selo da meta; embaixo, a meta.
  await expect(tabela.locator("h3")).toContainText("Série A");
  await expect(tabela.locator('img.simbolo-liga[data-liga="A"]')).toBeVisible();
  await expect(tabela.locator(".chip")).toBeVisible();
  await expect(tabela).toContainText(/meta: /);

  // O Caixa e os medidores (diretoria, torcida, moral e reputação) lado a lado, embaixo da tabela; o Caixa abre Finanças.
  const caixa = botao(page, "Finanças");
  await expect(caixa).toBeVisible();
  const medidores = principal.locator(".faixa-status .medidor");
  await expect(medidores).toHaveCount(4);
  const c1 = await caixa.boundingBox();
  let fim = c1!.x + c1!.width;
  for (const [i, nome] of ["Diretoria", "Torcida", "Moral", "Reputação"].entries()) {
    await expect(medidores.nth(i).getByRole("heading")).toHaveText(nome);
    await expect(medidores.nth(i).locator(".numero")).toHaveText(/^\d+$/);
    const c = (await medidores.nth(i).boundingBox())!;
    expect(c.x, `${nome} ao lado do anterior`).toBeGreaterThanOrEqual(fim - 1);
    expect(c.y < c1!.y + c1!.height && c.y + c.height > c1!.y, `${nome} na linha do Caixa`).toBe(true);
    fim = c.x + c.width;
  }
  expect(c1!.y, "embaixo da tabela").toBeGreaterThanOrEqual(caixaDaTabela!.y + caixaDaTabela!.height - 1);
  await expect(caixa).toContainText(/folha/);

  // Sem rolar: do jogo aos botões de Troféus e Histórico, tudo na tela.
  for (const alvo of [botao(page, /Avançar|Ir para o jogo|Pular para/), caixa, botao(page, "Sala de troféus e recordes"), botao(page, "Histórico e campeões")]) {
    await expect(alvo).toBeInViewport({ ratio: 1 });
  }
  const sobra = await principal.evaluate((el) => el.scrollHeight - el.clientHeight);
  expect(sobra, "o painel do clube não precisa rolar").toBeLessThanOrEqual(1);

  // A tabela abre as Tabelas.
  await tabela.locator(".cabeca-da-tabela").click();
  await expect(page.getByRole("tab", { name: "Séries" })).toBeVisible();
});
