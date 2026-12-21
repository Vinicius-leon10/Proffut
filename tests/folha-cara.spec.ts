import { aba, expect, novoJogo, test } from "./ajuda";

test("R138 time pequeno não monta elenco caro: o livre cobra luvas, a folha tem encargos e a diretoria barra a folha acima do que o clube arrecada", async ({ page }) => {
  test.setTimeout(120_000);
  await novoJogo(page, { serie: "Série C", clube: "Caxias" });
  await aba(page, "Mercado");
  await page.getByRole("tab", { name: "Livres", exact: true }).click();
  const ficha = page.getByRole("dialog");
  const aviso = page.locator(".aviso");
  const primeiro = page.locator("main .lista .item").first();

  // O melhor livre que a diretoria aprova: a ficha mostra as luvas, os encargos e quanto da folha ela aprova.
  // O jogo novo tem semente sorteada: em ~1 de 8 o melhor livre já passa do limite por pouco (R$ 540 mil contra
  // R$ 539 mil na checagem de 19/dez/2026); aí vale o próximo da lista.
  const itens = page.locator("main .lista .item");
  let aprovado = false;
  for (let i = 0; i < 8 && !aprovado; i++) {
    await itens.nth(i).click();
    await expect(ficha).toContainText("Luvas");
    await expect(ficha).toContainText("encargos");
    await expect(ficha.getByText(/A diretoria (aprova uma folha de até|não aprova)/)).toBeVisible();
    aprovado = await ficha.getByText("A diretoria aprova uma folha de até").isVisible();
    if (!aprovado) {
      await expect(ficha.getByRole("button", { name: /^Contratar/ })).toBeDisabled();
      await ficha.getByRole("button", { name: "Fechar" }).click();
      await expect(ficha).toHaveCount(0);
    }
  }
  expect(aprovado, "a diretoria aprova algum dos 8 melhores livres").toBe(true);
  await ficha.getByRole("button", { name: /^Contratar/ }).click();
  await expect(aviso).toContainText(/luvas/i);

  // Os próximos melhores: em poucos a diretoria não aprova mais (o Caxias é da Série C).
  let barrado = false;
  for (let i = 0; i < 6 && !barrado; i++) {
    await primeiro.click();
    await expect(ficha.getByRole("heading")).toBeVisible();
    if (await ficha.getByText("A diretoria não aprova").isVisible()) {
      barrado = true;
      await expect(ficha.getByRole("button", { name: /^Contratar/ })).toBeDisabled();
    } else {
      await ficha.getByRole("button", { name: /^Contratar/ }).click();
      await expect(aviso).toContainText("assinou");
      await expect(ficha).toHaveCount(0);
    }
  }
  expect(barrado, "a diretoria barra antes do 7º livre bom").toBe(true);
});
