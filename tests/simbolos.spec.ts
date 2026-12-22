import { abrirSite, botao, cartaoDoProximoJogo, expect, jogarPartida, montarSave, novoJogo, test } from "./ajuda";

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

  // O campeonato (em pé, no alto da classificação desde o R196): o símbolo da Série A ao lado do nome.
  const faixa = principal.locator(".mini-tabela");
  await expect(faixa.locator("h3").first()).toContainText("Série A");
  await carregada('.mini-tabela img.simbolo-liga[data-liga="A"]');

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

// Visual de cada copa no dia do jogo (pedido do usuário, 1º/dez/2026: "vai jogar a Copa do Brasil, muda a tela para a Copa do
// Brasil... jogou aquela partida, voltou para o Brasileirão, o jogo volta ao normal"; "Quero algo tipo tomando a tela do jogo
// toda, pesquise as cores das copas"; "Gostei, aplique").
test("R162 dia de copa: no dia do jogo da Libertadores o painel e a partida ficam com as cores e o símbolo da copa; depois do jogo, o visual normal volta", async ({ page }) => {
  test.setTimeout(150_000);
  const save = montarSave("libertadores-grupos");
  await abrirSite(page);
  await page.locator('input[type="file"]').setInputFiles({ name: "save.json", mimeType: "application/json", buffer: Buffer.from(save) });
  await expect(cartaoDoProximoJogo(page)).toBeVisible({ timeout: 20_000 });

  // O painel inteiro na cor da Libertadores, com a faixa da copa (símbolo e nome).
  const app = page.locator(".app");
  await expect(app).toHaveAttribute("data-copa", "K-LIB");
  // Desde o R201, no cartaz do jogo: o nome da copa e o símbolo dela ao lado do Jogar.
  await expect(page.locator("main .nome-da-copa")).toHaveText("Libertadores");
  await expect(page.locator("main .placar-do-dia .acao-do-dia").locator('img.simbolo-liga[data-liga="K-LIB"]')).toBeVisible();
  // O degradê da copa (desde o R166, por cima do fundo pintado dela, no .app).
  const fundo = await page.locator(".app.tema-copa").evaluate((el) => getComputedStyle(el).backgroundImage);
  expect(fundo, "o fundo do painel vira o degradê da copa").toContain("gradient");

  // A tela do jogo também.
  await botao(page, /Avançar|Ir para o jogo/).click();
  await expect(botao(page, "Começar o jogo")).toBeVisible({ timeout: 15_000 });
  await expect(page.locator(".tela-cheia")).toHaveAttribute("data-copa", "K-LIB");
  await page.getByRole("button", { name: "Voltar ao clube" }).click();

  // Depois de jogar, o painel volta ao visual normal do campeonato.
  await jogarPartida(page);
  await expect(app).not.toHaveAttribute("data-copa", /.+/);
  await expect(page.locator("main .nome-da-copa")).toHaveCount(0);
});

test("R166 dia de copa com o fundo pintado da copa: no dia do jogo da Libertadores o painel e a tela do jogo têm o estádio da Libertadores no fundo (a imagem carrega), com o degradê da copa por cima", async ({ page }) => {
  test.setTimeout(150_000);
  const save = montarSave("libertadores-grupos");
  await abrirSite(page);
  await page.locator('input[type="file"]').setInputFiles({ name: "save.json", mimeType: "application/json", buffer: Buffer.from(save) });
  await expect(cartaoDoProximoJogo(page)).toBeVisible({ timeout: 20_000 });

  const fundoDe = (seletor: string) => page.locator(seletor).first().evaluate((el) => getComputedStyle(el).backgroundImage);
  const app = page.locator(".app");
  await expect(app).toHaveAttribute("data-copa", "K-LIB");
  const fundo = await fundoDe(".app.tema-copa");
  expect(fundo).toContain("fundos-copas/K-LIB.webp");
  expect(fundo, "uma camada escura por cima, para o texto continuar legível").toContain("gradient");
  // A área que rola fica transparente para o fundo aparecer.
  expect(await page.locator("main.conteudo").evaluate((el) => getComputedStyle(el).backgroundImage)).toBe("none");
  // A imagem do endereço que o navegador calculou para o fundo existe e carrega (url() numa variável do CSS é lida a partir
  // da pasta do CSS: o fundo ficava apontando para assets/fundos-copas e não aparecia).
  const carregou = await page.evaluate((fundo) => new Promise<number>((ok) => {
    const img = new Image();
    img.onload = () => ok(img.naturalWidth);
    img.onerror = () => ok(0);
    img.src = /url\("?([^")]+)"?\)/.exec(fundo)![1];
  }), fundo);
  expect(carregou).toBeGreaterThan(300);

  // A tela do jogo também.
  await botao(page, /Avançar|Ir para o jogo/).click();
  await expect(botao(page, "Começar o jogo")).toBeVisible({ timeout: 15_000 });
  expect(await fundoDe(".tela-cheia.tema-copa")).toContain("fundos-copas/K-LIB.webp");
});
