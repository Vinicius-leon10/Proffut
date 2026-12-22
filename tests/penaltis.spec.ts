import { botao, cartaoDoProximoJogo, esperarNoSave, expect, irParaOMeuJogo, montarSave, abrirSite, test } from "./ajuda";

test("R165 disputa de pênaltis do usuário: no mata-mata empatado ele escolhe a ordem dos batedores e vê as cobranças uma a uma, com o placar da disputa e o campo; o resultado é o que ele viu", async ({ page }) => {
  // O save é montado pelo motor dentro do teste (~2 min aqui e mais no GitHub): 150 s estourava (19/dez/2026).
  test.setTimeout(300_000);
  // Jogo montado pelo motor: a partida do Confiança no dia do save é um mata-mata que termina empatado.
  const save = montarSave("disputa-de-penaltis", "confianca");
  await abrirSite(page);
  await page.locator('input[type="file"]').setInputFiles({ name: "save.json", mimeType: "application/json", buffer: Buffer.from(save) });
  await expect(cartaoDoProximoJogo(page)).toBeVisible({ timeout: 20_000 });
  await irParaOMeuJogo(page);
  await botao(page, "Começar o jogo").click();
  await botao(page, "Ir ao fim").click();

  // Empate: no lugar do Continuar, a escolha da ordem dos batedores.
  const tela = page.locator(".tela-cheia");
  await expect(tela.getByRole("button", { name: "Continuar", exact: true })).toHaveCount(0);
  await expect(tela.getByText("Empate! A vaga vai ser decidida nos pênaltis.")).toBeVisible();
  await expect(tela.locator(".campo-2d .relogio")).toHaveText("Pênaltis");
  const batedores = tela.locator(".ordem-dos-batedores .batedor");
  const n = await batedores.count();
  expect(n).toBeGreaterThanOrEqual(9);
  await expect(tela.locator(".batedor.dos-cinco")).toHaveCount(5);
  // O 6º sobe para primeiro.
  const sexto = (await batedores.nth(5).locator(".nome-do-batedor").textContent())!;
  const idSexto = (await batedores.nth(5).getAttribute("data-jogador"))!;
  for (let i = 0; i < 5; i++) await tela.getByRole("button", { name: `Subir ${sexto}`, exact: true }).click();
  await expect(batedores.first().locator(".nome-do-batedor")).toHaveText(sexto);
  await expect(batedores.first()).toHaveClass(/dos-cinco/);

  await botao(page, "Começar a disputa").click();
  // Uma por vez: a primeira cobrança aparece sozinha, com o placar da disputa e o lance no campo.
  const cobrancas = tela.locator(".lista-de-cobrancas .cobranca");
  await expect(cobrancas).toHaveCount(1, { timeout: 5_000 });
  await expect(tela.locator(".campo-2d")).toHaveAttribute("data-acao", /^(gol|penalti-perdido)$/);
  await expect(tela.locator(".placar-dos-penaltis .linha-dos-penaltis")).toHaveCount(2);
  await expect(tela.getByRole("status")).toContainText(" bate... ");
  // Depois vem a segunda (sem pular).
  await expect(cobrancas).toHaveCount(2, { timeout: 5_000 });

  // O meu primeiro batedor é o que subiu.
  const meuLado = (await tela.locator(".linha-dos-penaltis.meu").getAttribute("data-lado"))!;
  await expect(tela.locator(`.lista-de-cobrancas .cobranca[data-lado="${meuLado}"]`).last()).toHaveAttribute("data-jogador", idSexto);

  // Pular mostra o resto e o vencedor; aí volta o Continuar.
  await botao(page, "Pular a disputa ⏭").click();
  await expect(tela.getByRole("status")).toContainText("vence nos pênaltis por");
  const placar = (await tela.locator(".gols-dos-penaltis").allTextContents()).map(Number);
  expect(placar[0]).not.toBe(placar[1]);
  const total = await cobrancas.count();
  expect(total).toBeGreaterThanOrEqual(6);
  await tela.getByRole("button", { name: "Continuar", exact: true }).click();

  // O resultado guardado é o da disputa que ele viu.
  await esperarNoSave(page, `estado.partidas.some((p) => p.penaltis && p.penaltis[0] === ${placar[0]} && p.penaltis[1] === ${placar[1]} && (p.mandante === "confianca" || p.visitante === "confianca") && p.data === estado.data)`);
});
