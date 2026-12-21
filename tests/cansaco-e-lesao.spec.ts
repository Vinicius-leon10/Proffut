import { aba, abrirSite, cartaoDoProximoJogo, expect, montarSave, test } from "./ajuda";

// R197: pedidos do usuário (20/dez/2026): "esses jogadores não cansam... esse cansaço vai influenciar no risco do jogador
// ter uma lesão... alto risco, médio risco e leve risco", "o tipo de lesão que ele teve, quanto tempo que ele vai ficar
// lesionado" e "No elenco a gente poderia mostrar departamento médico... e também... o campinho pra gente estar
// modificando os jogadores titular".
test("R197 Elenco com Jogadores, Titulares e Médico: risco de lesão pelo cansaço, o tipo e o tempo da lesão", async ({ page }) => {
  test.setTimeout(180_000);
  // Flamengo com Samuel Lino (atacante) com risco alto, Jorginho (meia) com risco médio, Emerson Royal com um estiramento
  // de 17 dias e Ayrton Lucas com o ligamento cruzado rompido (222 dias).
  const save = montarSave("cansaco-e-lesao");
  await abrirSite(page);
  await page.locator('input[type="file"]').setInputFiles({ name: "save.json", mimeType: "application/json", buffer: Buffer.from(save) });
  await expect(cartaoDoProximoJogo(page)).toBeVisible();
  await aba(page, "Elenco");

  // Jogadores: o risco ao lado da força.
  const linha = (nome: string) => page.locator("main .lista .item", { has: page.locator(".negrito", { hasText: nome }) }).first();
  await expect(linha("Samuel Lino").locator(".risco-texto")).toHaveText("Risco alto");
  await expect(linha("Jorginho").locator(".risco-texto")).toHaveText("Risco médio");

  // Médico: o contador na aba, os lesionados com o tipo, os dias e a volta, e quem está em risco.
  const abaMedico = page.getByRole("button", { name: /^Médico/ });
  await expect(abaMedico.locator(".contador-medico")).toHaveText("2");
  await abaMedico.click();
  const royal = page.locator("main .cartao.lesionado", { hasText: "Emerson Royal" });
  await expect(royal).toContainText("Estiramento muscular na coxa");
  await expect(royal.locator(".anel-dias")).toContainText("17dias");
  await expect(royal).toContainText("Volta em");
  await expect(royal.locator(".etiqueta-lesao")).toHaveText("Jogava cansado");
  const lucas = page.locator("main .cartao.lesionado", { hasText: "Ayrton Lucas" });
  await expect(lucas).toContainText("Ruptura do ligamento cruzado (LCA)");
  await expect(lucas.locator(".anel-dias")).toContainText("7meses");
  await expect(lucas.locator(".etiqueta-lesao")).toHaveText("Lesão de azar");
  await expect(page.locator("main .lista .item", { hasText: "Samuel Lino" })).toBeVisible();

  // A ficha do lesionado diz a lesão e quanto falta.
  await royal.click();
  const ficha = page.getByRole("dialog");
  await expect(ficha.locator(".cartao-lesao")).toContainText("Faltam 17 dias");
  await ficha.getByRole("button", { name: "Fechar" }).click();

  // Titulares: o campinho com o "!" do risco e o aviso.
  await page.getByRole("button", { name: "Titulares", exact: true }).click();
  await expect(page.locator("main .vaga .risco-marca.alto")).toHaveCount(1);
  await expect(page.locator("main .vaga .risco-marca.medio")).toHaveCount(1);
  await expect(page.locator("main .aviso-risco")).toContainText("1 com risco alto, 1 com risco médio");

  // Poupar no próximo jogo: a ficha tira o atacante do time.
  await page.getByRole("button", { name: "Jogadores", exact: true }).click();
  await linha("Samuel Lino").click();
  await page.getByRole("dialog").getByRole("button", { name: "Poupar no próximo jogo" }).click();
  await expect(page.getByText("Samuel Lino descansa no próximo jogo", { exact: false }).first()).toBeVisible();
  await page.getByRole("dialog").getByRole("button", { name: "Fechar" }).click();
  await page.getByRole("button", { name: "Titulares", exact: true }).click();
  await expect(page.locator("main .vaga .risco-marca.alto")).toHaveCount(0);
  await expect(page.locator('main .vaga[aria-label$=": Samuel Lino"]')).toHaveCount(0);
});
