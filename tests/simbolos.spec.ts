import { expect, novoJogo, test } from "./ajuda";

// Símbolo de cada campeonato (pedido do usuário, 30/nov/2026: "toda liga tem uma imagem da liga... quando a pessoa estiver
// jogando no Brasileirão Série A, vai aparecer também o símbolo do Brasileirão da Série A"; "Faça pelo github, vc confere
// depois e buscamos no claude desktop as que faltarem").
test("R161 símbolo do campeonato: no painel, o do Brasileirão ao lado da Série A e o de cada copa na lista; campeonato sem símbolo fica só com o nome", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  // O Bahia na Série A joga a Libertadores e o Baiano (que ainda não tem símbolo).
  await novoJogo(page, { serie: "Série A", clube: "Bahia" });
  const principal = page.locator("main.conteudo");

  const carregada = async (seletor: string) => {
    const img = principal.locator(seletor).first();
    await expect(img).toBeVisible();
    await expect.poll(() => img.evaluate((el) => (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  };

  // A faixa do campeonato: o símbolo da Série A ao lado do nome.
  const faixa = principal.locator(".faixa-status");
  await expect(faixa.locator("h3").first()).toContainText("Série A");
  await carregada('.faixa-status img.simbolo-liga[data-liga="A"]');

  // A Libertadores com o dela.
  const lista = principal.locator(".lista-do-painel");
  await carregada('.lista-do-painel .linha-do-painel:has-text("Libertadores") img.simbolo-liga[data-liga="K-LIB"]');

  // O Baiano ainda não tem símbolo: a linha fica só com o nome, sem imagem quebrada.
  const baiano = lista.locator(".linha-do-painel", { hasText: "Baiano" });
  await expect(baiano).toBeVisible();
  await expect(baiano.locator("img")).toHaveCount(0);

  // Nenhum símbolo quebrado no painel (o jogo do dia mostra o do campeonato dele, se houver).
  for (const img of await principal.locator("img.simbolo-liga").all()) {
    await expect.poll(() => img.evaluate((el) => (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }

  // Tudo continua cabendo na tela do iPhone sem rolar.
  const sobra = await principal.evaluate((el) => el.scrollHeight - el.clientHeight);
  expect(sobra, "o painel do clube não precisa rolar").toBeLessThanOrEqual(1);
});
