import { abrirSite, botao, cartaoDoProximoJogo, expect, montarSave, test, voltar } from "./ajuda";

test("R42 sala de troféus e recordes: recordes do clube (maior goleada, maior público, artilheiros) e, depois da virada, os títulos do clube e da carreira", async ({ page }) => {
  test.setTimeout(120_000);
  // Jogo montado pelo motor: a Ponte Preta, com um elenco muito forte, jogou a Série C de 2026 inteira (desde o R182 ela começa na C).
  const save = montarSave("fim-da-temporada", "ponte-preta", "forte");
  await abrirSite(page);
  await page.locator('input[type="file"]').setInputFiles({ name: "save.json", mimeType: "application/json", buffer: Buffer.from(save) });
  await expect(botao(page, "Encerrar a temporada 2026")).toBeVisible();

  const abrirSala = async () => {
    await botao(page, "Sala de troféus e recordes").click();
    await expect(page.locator(".tela-cheia .topo .titulo")).toHaveText("Sala de troféus");
  };
  const cartao = (titulo: string) => page.locator(".tela-cheia .cartao", { has: page.getByRole("heading", { name: titulo }) });

  // Recordes da temporada: maior goleada (com placar e adversário), maior público e os artilheiros.
  await abrirSala();
  await expect(cartao("Recordes")).toContainText(/Maior goleada.*\d+ x \d+/);
  await expect(cartao("Recordes")).toContainText(/Maior público.*[\d.]+ pagantes/);
  const gols = (await cartao("Maiores artilheiros").locator(".item .gols").allTextContents()).map(Number);
  expect(gols.length).toBeGreaterThanOrEqual(3);
  expect(gols).toEqual([...gols].sort((a, b) => b - a));
  await expect(cartao("Títulos")).toContainText("Nenhum título ainda");
  await voltar(page);

  // Depois da virada: o título da Série C e o acesso aparecem no clube e na carreira do técnico.
  page.once("dialog", (d) => void d.accept());
  await botao(page, "Encerrar a temporada 2026").click();
  await botao(page, "Começar 2027").click();
  await expect(cartaoDoProximoJogo(page)).toBeVisible();
  await abrirSala();
  await expect(cartao("Títulos")).toContainText(/Série C.*2026/);
  await expect(cartao("Títulos")).toContainText(/Acesso.*2026/);
  await expect(cartao("Sua carreira")).toContainText(/Série C.*2026/);
});

test("R183 troféus reais: na sala, cada título aparece com a foto do troféu do campeonato numa estante; acesso com a bandeira", async ({ page }) => {
  test.setTimeout(120_000);
  const save = montarSave("fim-da-temporada", "ponte-preta", "forte");
  await abrirSite(page);
  await page.locator('input[type="file"]').setInputFiles({ name: "save.json", mimeType: "application/json", buffer: Buffer.from(save) });
  page.once("dialog", (d) => void d.accept());
  await botao(page, "Encerrar a temporada 2026").click();
  await botao(page, "Começar 2027").click();
  await expect(cartaoDoProximoJogo(page)).toBeVisible();
  await botao(page, "Sala de troféus e recordes").click();

  const estante = page.locator(".tela-cheia .estante").first();
  // O título da Série C com a foto do troféu de verdade (carregada, não o desenho de reserva).
  const serieC = estante.locator('.trofeu[data-chave="C"]');
  await expect(serieC).toContainText("Série C");
  await expect(serieC).toContainText("2026");
  const foto = serieC.locator('img.trofeu-foto[src$="trofeus/C.webp"]');
  await expect(foto).toBeVisible();
  await expect.poll(() => foto.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  // O acesso fica com a bandeira desenhada.
  await expect(estante.locator('.trofeu[data-tipo="acesso"] svg[data-modelo="acesso"]')).toBeVisible();
});
