import { abrirSite, agora, botao, cartaoDoProximoJogo, clubeNoTopo, esperarNoSave, esperarSalvar, expect, irParaOMeuJogo, montarSave, test } from "./ajuda";
import { readFileSync } from "node:fs";

const CLUBES = (JSON.parse(readFileSync(new URL("../data/brasil-2026/clubes.json", import.meta.url), "utf8")) as { clubes: { id: string; nome: string; serie: string; reputacao: number }[] }).clubes;

const nomeNoTopo = (page: import("@playwright/test").Page) => clubeNoTopo(page).first();

test("R36 demissão: com a diretoria sem paciência, uma derrota demite o técnico; ele escolhe uma das propostas e assume o novo clube", async ({ page }) => {
  // Jogo montado pelo motor: diretoria quase sem paciência, técnico no clube há tempo e um time sem força para ganhar.
  // A semente é fixa para o primeiro jogo ser uma derrota (num jogo novo sorteado, às vezes dava empate fora de casa).
  const save = montarSave("diretoria-sem-paciencia");
  await abrirSite(page);
  await page.locator('input[type="file"]').setInputFiles({ name: "save.json", mimeType: "application/json", buffer: Buffer.from(save) });
  await expect(cartaoDoProximoJogo(page)).toBeVisible();
  await irParaOMeuJogo(page);
  await botao(page, "Começar o jogo").click();
  await botao(page, "Ir ao fim").click();
  const desde = await agora(page);
  await page.getByRole("button", { name: "Continuar", exact: true }).click();

  // No lugar do painel, a demissão com as propostas de emprego.
  const titulo = page.locator(".tela-cheia .topo .titulo", { hasText: "Você foi demitido" });
  await expect(titulo).toBeVisible();
  await expect(page.locator(".tela-cheia")).toContainText("Ponte Preta");
  const propostas = page.locator(".tela-cheia").getByRole("button", { name: /^Assumir (o|a) / });
  await expect(propostas).toHaveCount(3);

  // Fechar e abrir o app: a demissão continua esperando a escolha. Espera a demissão no save (com o save grande da
  // Europa, um salvamento de antes dela bastava ao esperarSalvar e o app recarregava sem a demissão; falhou no GitHub).
  await esperarSalvar(page, desde);
  await esperarNoSave(page, "!!estado.tecnico.demissao");
  await page.reload();
  await page.getByRole("button", { name: /Continuar/ }).first().click();
  await expect(titulo).toBeVisible();
  const escolhido = (await propostas.first().getAttribute("aria-label"))!.replace(/^Assumir (o|a) /, "");
  await propostas.first().click();
  await expect(cartaoDoProximoJogo(page)).toBeVisible();
  await expect(nomeNoTopo(page)).toHaveText(escolhido);
  // A diretoria nova começa confiando, e as mensagens contam o que houve.
  await page.getByRole("button", { name: /^Mensagens/ }).click();
  await expect(page.locator(".tela-cheia")).toContainText("Você foi demitido");
  await expect(page.locator(".tela-cheia")).toContainText(`Bem-vindo`);
});

test("R37 convite: quem vai bem até o meio da temporada recebe o convite de um clube maior e pode aceitar", async ({ page }) => {
  test.setTimeout(120_000);
  // Jogo montado pelo motor: o Goiás lidera a Série B, logo antes do jogo do meio da fase de liga (até o R182 era a Ponte
  // Preta, que caiu para a C).
  const save = montarSave("meio-da-temporada", "goias");
  await abrirSite(page);
  await page.locator('input[type="file"]').setInputFiles({ name: "save.json", mimeType: "application/json", buffer: Buffer.from(save) });
  await expect(cartaoDoProximoJogo(page)).toBeVisible();
  const convites = page.locator("main .cartao", { has: page.getByRole("heading", { name: "Convites para você" }) });
  await expect(convites).toHaveCount(0);

  await irParaOMeuJogo(page);
  await botao(page, "Começar o jogo").click();
  await botao(page, "Ir ao fim").click();
  await page.getByRole("button", { name: "Continuar", exact: true }).click();
  await expect(cartaoDoProximoJogo(page)).toBeVisible();

  // O convite aparece no painel, de um clube maior que o Goiás, da Série B ou da A.
  await expect(convites).toHaveCount(1);
  const convite = convites.locator(".item").first();
  await expect(convite).toContainText(/quer você como técnico/);
  const clube = (await convite.textContent())!.match(/(?:O|A) (.+?) quer você como técnico/)![1];
  const goias = CLUBES.find((c) => c.id === "goias")!;
  const maiores = CLUBES.filter((c) => ["A", "B"].includes(c.serie) && c.reputacao > goias.reputacao + 3).map((c) => c.nome);
  expect(maiores).toContain(clube);

  // Aceitar pergunta antes; aceito, o técnico assume o novo clube.
  page.once("dialog", (d) => void d.accept());
  await convite.getByRole("button", { name: "Aceitar" }).click();
  await expect(nomeNoTopo(page)).toHaveText(clube);
  await expect(convites).toHaveCount(0);
});
