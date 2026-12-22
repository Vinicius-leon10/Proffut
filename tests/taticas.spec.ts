import { aba, botao, esperarNoSave, expect, irParaOMeuJogo, novoJogo, test } from "./ajuda";

// R199: mais táticas (pedido do usuário, 21/dez/2026: "Vamos dar mais táticas, mais opções"; escolheu as 3 partes).

test("R199 a aba Tática tem as 12 formações, como o time joga, funções, plano de jogo e o cartão do adversário, e tudo fica salvo", async ({ page }) => {
  test.setTimeout(120_000);
  await novoJogo(page);
  await aba(page, "Tática");
  const main = page.locator("main");
  for (const titulo of ["Força do time", "Contra o próximo adversário", "Formação", "Estilo de jogo", "Como o time joga", "Funções", "Plano de jogo"]) {
    await expect(main.getByRole("heading", { name: titulo })).toBeVisible();
  }

  // As 12 formações.
  const formacoes = main.locator(".cartao", { has: page.getByRole("heading", { name: "Formação" }) }).locator(".opcao");
  await expect(formacoes).toHaveCount(12);
  await main.getByRole("button", { name: "4-2-3-1", exact: true }).click();
  await expect(main.getByRole("button", { name: "4-2-3-1", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(main).toContainText("2 volantes protegem a defesa");

  // O adversário do próximo jogo, com o jeito que ele costuma jogar.
  const adversario = main.locator(".cartao", { has: page.getByRole("heading", { name: "Contra o próximo adversário" }) });
  await expect(adversario).toContainText("Costuma jogar:");

  // Como o time joga: cada opção com o efeito embaixo; mais intensidade, mais cansaço.
  const item = (rotulo: string) => main.locator(".item-tatica", { has: page.locator(".rotulo", { hasText: new RegExp(`^${rotulo}$`) }) });
  const cansaco = main.locator("[data-cansaco]");
  await expect(cansaco).toHaveText("Normal");
  await item("Linha de defesa").getByRole("button", { name: "Alta", exact: true }).click();
  await expect(item("Linha de defesa")).toContainText("sofre com atacante rápido");
  await item("Marcação").getByRole("button", { name: "Pressão alta", exact: true }).click();
  await item("Ritmo").getByRole("button", { name: "Acelerar", exact: true }).click();
  await expect(cansaco).toHaveText("Muito alto");
  await item("Jogadas").getByRole("button", { name: "Bola longa", exact: true }).click();
  await item("Escanteios e faltas").getByRole("button", { name: "Curtos", exact: true }).click();
  await item("Laterais").getByRole("button", { name: "Apoiam", exact: true }).click();
  await item("Centroavante").getByRole("button", { name: "Fixo na área", exact: true }).click();

  // Plano de jogo: as ordens começam desligadas; liga a de quando está perdendo e muda o minuto.
  const perdendo = page.getByRole("checkbox", { name: "Ligar a ordem: Perdendo" });
  await expect(perdendo).not.toBeChecked();
  await perdendo.check();
  await main.locator('.ordem-do-plano[data-ordem="perdendo"] .texto-da-ordem').click();
  const folha = page.getByRole("dialog");
  await expect(folha.getByRole("heading", { name: "Plano de jogo: perdendo" })).toBeVisible();
  await folha.getByRole("button", { name: "80'", exact: true }).click();
  await folha.getByRole("button", { name: "Pronto", exact: true }).click();
  await expect(main.locator('.ordem-do-plano[data-ordem="perdendo"]')).toContainText("depois dos 80'");

  // Fechar e abrir o app: tudo continua.
  const t = "estado.clubes[estado.tecnico.clubeId].tatica";
  await esperarNoSave(page, `${t}.formacao === "4-2-3-1" && ${t}.linha === "alta" && ${t}.marcacao === "pressao" && ${t}.ritmo === "acelerado" && ${t}.jogadas === "longa" && ${t}.bolaParada === "curta" && ${t}.funcoes.laterais === "apoiam" && ${t}.plano[0].ligada && ${t}.plano[0].minuto === 80`);
  await page.reload();
  await page.getByRole("button", { name: /Continuar/ }).first().click();
  await aba(page, "Tática");
  await expect(main.getByRole("button", { name: "4-2-3-1", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(item("Linha de defesa").getByRole("button", { name: "Alta", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(item("Jogadas").getByRole("button", { name: "Bola longa", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("checkbox", { name: "Ligar a ordem: Perdendo" })).toBeChecked();

  // Na partida, o botão Tática tem as mesmas opções.
  await aba(page, "Clube");
  await irParaOMeuJogo(page);
  await botao(page, "Começar o jogo").click();
  await page.getByRole("button", { name: "Pausar" }).click();
  await page.locator(".tela-cheia").getByRole("button", { name: "Tática", exact: true }).click();
  const naPartida = page.getByRole("dialog");
  await expect(naPartida.getByRole("heading", { name: "Como o time joga" })).toBeVisible();
  await expect(naPartida.getByRole("button", { name: "Bola longa", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(naPartida.getByRole("button", { name: "4-2-3-1", exact: true })).toHaveAttribute("aria-pressed", "true");
});
