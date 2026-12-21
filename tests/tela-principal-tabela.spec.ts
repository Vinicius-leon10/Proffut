import { botao, expect, novoJogo, test } from "./ajuda";

// Tela principal "jogo e tabela" (20/dez/2026). Pedido: "Manda um prompt pra gente tentar refazer a tela inicial ali do jogo...
// sem mudar o design do jogo"; das três prévias (previas-tela-principal/A, B e C) ele escolheu a A: "gostei desse A, jogo
// tabela. Use esse, aplique no jogo."
test("R195 tela principal em pé (opção A): o jogo numa linha com os dois escudos, a classificação em volta do meu clube logo embaixo (com o campeonato, o selo da meta e a meta), o Caixa e a Confiança em dois cartões lado a lado e tudo cabendo na tela do iPhone sem rolar", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  // O Bahia na Série A joga também o Baiano e a Libertadores: a lista mais comprida.
  await novoJogo(page, { serie: "Série A", clube: "Bahia" });
  const principal = page.locator("main.conteudo");
  const placar = principal.locator(".placar-do-dia");

  // Os dois times numa linha só: o escudo ao lado do nome (não em cima), e os dois escudos na mesma altura.
  const times = placar.locator(".frente-a-frente .time");
  await expect(times).toHaveCount(2);
  for (const time of await times.all()) {
    const [escudo, nome] = await Promise.all([time.locator(".escudo").boundingBox(), time.locator("b").boundingBox()]);
    expect(Math.abs(escudo!.y + escudo!.height / 2 - (nome!.y + nome!.height / 2)), "o nome ao lado do escudo").toBeLessThan(8);
  }
  const [e1, e2] = await placar.locator(".frente-a-frente .escudo").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().y));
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

  // Caixa e Confiança em dois cartões lado a lado, embaixo da tabela; o do Caixa abre Finanças.
  const caixa = botao(page, "Finanças");
  const confianca = principal.locator(".faixa-status > *").filter({ has: page.getByRole("heading", { name: "Confiança" }) });
  await expect(caixa).toBeVisible();
  await expect(confianca).toBeVisible();
  const [c1, c2] = await Promise.all([caixa.boundingBox(), confianca.boundingBox()]);
  expect(Math.abs(c1!.y - c2!.y), "lado a lado").toBeLessThan(2);
  expect(c1!.y, "embaixo da tabela").toBeGreaterThanOrEqual(caixaDaTabela!.y + caixaDaTabela!.height - 1);
  await expect(caixa).toContainText(/folha/);
  await expect(confianca).toContainText(/torcida \d+/);
  await expect(confianca).toContainText(/reputação \d+/);
  // Cada um com a borda de um cartão (dois cartões, não uma faixa só).
  for (const c of [caixa, confianca]) expect(await c.evaluate((e) => getComputedStyle(e).borderTopWidth)).toBe("1px");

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
