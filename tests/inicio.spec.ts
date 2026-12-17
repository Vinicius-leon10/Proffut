import type { Page } from "@playwright/test";
import { abrirJogosSalvos, abrirSite, botao, dataNoTopo, esperarInteiroNaTela, expect, novoJogo, test } from "./ajuda";

// Tela de abertura mais enxuta (pedido do usuário, nov/2026: "Tem muita informação, duplica o save e o jogar"; ele
// escolheu a opção 2, "Uma lista só", com a lixeira em cada jogo, e o @ do Instagram com um botão para abrir).

async function irAoMenu(page: Page) {
  await page.getByRole("button", { name: "Configurações" }).click();
  await botao(page, "Voltar ao menu inicial").click();
  await expect(page.getByRole("heading", { name: "Proffut" })).toBeVisible();
}

// Desde o R159 a lista fica na folha "Jogos salvos" ("crie um botão que abre os jogos salvos, para enxugar as informações
// da tela"), e o selo do jogo do Continuar diz "Último jogo".
test("R149 jogos salvos: uma lista só (o do Continuar aparece uma vez, com o selo Último jogo e o único Jogar; os outros com Abrir), uma lixeira em cada jogo e o @proffut.jogo com botão para abrir o Instagram", async ({ page }) => {
  test.setTimeout(150_000);
  await novoJogo(page, { clube: "Ponte Preta" });
  await irAoMenu(page);
  await novoJogo(page, { clube: "Avaí" });
  await irAoMenu(page);
  await abrirJogosSalvos(page);

  const jogos = page.locator(".inicio .item");
  await expect(jogos).toHaveCount(2);
  // O Avaí (o jogo do Continuar, ligado ao Espaço 2) aparece uma vez só na lista, em primeiro, marcado como o último jogo.
  await expect(page.locator(".inicio").getByText("Avaí", { exact: true })).toHaveCount(1);
  await expect(jogos.first()).toContainText("Avaí");
  await expect(jogos.first()).toContainText("Último jogo");
  await expect(jogos.first()).toContainText("Jogar");
  await expect(jogos.nth(1)).toContainText("Ponte Preta");
  await expect(jogos.nth(1)).toContainText("Abrir");
  // Cada jogo tem a sua lixeira; o "Apagar o Continuar" solto saiu.
  for (const i of [0, 1]) await expect(jogos.nth(i).getByRole("button", { name: /^Apagar/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Apagar o Continuar" })).toHaveCount(0);
  // Um só "Jogar" na tela e um "Novo jogo".
  await expect(page.locator(".inicio").getByText("Jogar", { exact: true })).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Novo jogo" })).toHaveCount(1);

  // Instagram: o @ e um botão que abre o perfil.
  const insta = page.getByRole("link", { name: /@proffutoficial/ });
  await expect(insta).toBeVisible();
  await expect(insta).toHaveAttribute("href", "https://www.instagram.com/proffutoficial");
  await expect(insta).toContainText("Abrir");

  // Tocar na linha do Continuar abre o jogo.
  await jogos.first().getByRole("button", { name: /Jogar/ }).click();
  await expect(page.locator(".topo")).toContainText("Avaí", { timeout: 20_000 });
});

test("R150 jogo novo: a caixa do nome do técnico começa em branco, sem nome de exemplo", async ({ page }) => {
  await abrirSite(page);
  await botao(page, "Novo jogo").click();
  const nome = page.getByLabel("Nome do técnico");
  await expect(nome).toHaveValue("");
  expect(await nome.getAttribute("placeholder")).toBeFalsy();
  await expect(page.getByText("Vinícius")).toHaveCount(0);
});

// Abertura nova (nov/2026): pedido "O proffut, não terá login, vamos construir essa tela nova"; ele escolheu a imagem do
// estádio ao amanhecer, a versão C ("Gostei do C, crie um botão que abre os jogos salvos, para enxugar as informações da
// tela"), com os botões no meio ("Esse C, mas os botões no meio") e a folha dos jogos salvos como antes, transparente,
// em verde ("Quero da forma que estava antes, mas transparente" e "Verde").
test("R159 abertura com o estádio: sem jogo, Novo jogo dourado e Importar save; com jogos, Continuar dourado com o clube e a data do último jogo, Novo jogo e Jogos salvos, que abre a folha transparente com a lista", async ({ page }) => {
  test.setTimeout(150_000);
  const corDeFundo = (l: import("@playwright/test").Locator) => l.evaluate((e) => getComputedStyle(e).backgroundColor);

  // Primeira vez: a imagem do estádio ao fundo, "Novo jogo" dourado e "Importar save" na tela.
  await abrirSite(page);
  const fundo = await page.locator(".inicio .fundo-abertura").evaluate((e) => getComputedStyle(e).backgroundImage);
  expect(fundo).toContain("estadio-amanhecer");
  await expect(page.getByRole("button", { name: "Novo jogo" })).toHaveClass(/primario/);
  await expect(page.getByRole("button", { name: "Importar save de arquivo" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Continuar/ })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^Jogos salvos/ })).toHaveCount(0);

  // Dois jogos: o último (Avaí) é o do Continuar.
  await novoJogo(page, { clube: "Ponte Preta" });
  await irAoMenu(page);
  await novoJogo(page, { clube: "Avaí" });
  const data = (await dataNoTopo(page))!.replace(/ \d{4}$/, "");
  await irAoMenu(page);

  const continuar = page.getByRole("button", { name: /^Continuar/ });
  await expect(continuar).toHaveClass(/primario/);
  await expect(continuar).toContainText("Avaí");
  await expect(continuar).toContainText(data);
  await expect(page.getByRole("button", { name: "Novo jogo" })).not.toHaveClass(/primario/);
  // A lista e o Importar save saíram da tela: ficam na folha.
  await expect(page.locator(".inicio .item")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Importar save de arquivo" })).toHaveCount(0);

  const salvos = page.getByRole("button", { name: /^Jogos salvos/ });
  await expect(salvos).toContainText("2");
  await salvos.click();
  const folha = page.getByRole("dialog", { name: "Jogos salvos" });
  await expect(folha).toBeVisible();
  // Transparente: fundo verde com transparência e o desfoque do que está atrás.
  const [r, g, b, a] = (await corDeFundo(folha)).match(/[\d.]+/g)!.map(Number);
  expect(g > r && g > b, "fundo verde").toBe(true);
  expect(a, "fundo transparente").toBeLessThan(1);
  expect(await folha.evaluate((e) => getComputedStyle(e).backdropFilter || getComputedStyle(e).getPropertyValue("-webkit-backdrop-filter"))).toContain("blur");
  const jogos = folha.locator(".item");
  await expect(jogos).toHaveCount(2);
  await expect(jogos.first()).toContainText("Avaí");
  await expect(jogos.first()).toContainText("Último jogo");
  await expect(folha.getByRole("button", { name: "Importar save de arquivo" })).toBeVisible();
  await folha.getByRole("button", { name: "Fechar" }).click();
  await expect(folha).toHaveCount(0);

  // O Continuar abre o último jogo.
  await continuar.click();
  await expect(page.locator(".topo")).toContainText("Avaí", { timeout: 20_000 });
});

// R184: antes de o site ir para proffut.com.br, o endereço antigo (github.io) avisa na abertura, em destaque, que o
// endereço vai mudar, que é para exportar o save e que o link novo vai estar no Instagram @proffutoficial (R185: o @ mudou).
// O teste roda em localhost: `__ENDERECO_ANTIGO__` faz a página se comportar como no github.io.
test("R184 no endereço antigo a abertura mostra o aviso ATENÇÃO com a mudança de endereço, o save e o Instagram; no endereço novo, não", async ({ page }) => {
  await abrirSite(page);
  await expect(page.locator(".aviso-endereco")).toHaveCount(0);

  await page.addInitScript(() => { (window as unknown as { __ENDERECO_ANTIGO__: boolean }).__ENDERECO_ANTIGO__ = true; });
  await abrirSite(page);
  const aviso = page.getByRole("alert");
  await expect(aviso).toBeVisible();
  await expect(aviso).toContainText("ATENÇÃO");
  await expect(aviso).toContainText("vai mudar de endereço");
  await expect(aviso).toContainText("Exportar save");
  await expect(aviso).toContainText("@proffutoficial");
  await expect(aviso.getByRole("link", { name: /Instagram/ })).toHaveAttribute("href", "https://www.instagram.com/proffutoficial");
  await esperarInteiroNaTela(page, aviso);
  await expect(botao(page, "Novo jogo")).toBeVisible();
});

// R185: o Instagram do jogo mudou de @proffut.jogo para @proffutoficial; nenhum lugar da abertura pode citar o antigo.
test("R185 a abertura aponta para o Instagram novo @proffutoficial, nos dois endereços, e não cita mais o @proffut.jogo", async ({ page }) => {
  await abrirSite(page);
  await expect(page.locator(".inicio")).not.toContainText("proffut.jogo");
  await expect(page.locator('.inicio a[href*="instagram.com"]')).toHaveAttribute("href", "https://www.instagram.com/proffutoficial");
  await page.addInitScript(() => { (window as unknown as { __ENDERECO_ANTIGO__: boolean }).__ENDERECO_ANTIGO__ = true; });
  await abrirSite(page);
  await expect(page.locator(".inicio")).not.toContainText("proffut.jogo");
  await expect(page.locator('.inicio a[href*="instagram.com"]')).toHaveAttribute("href", "https://www.instagram.com/proffutoficial");
});
