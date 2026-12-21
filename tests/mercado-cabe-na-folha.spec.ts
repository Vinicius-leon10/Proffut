import { aba, expect, novoJogo, test } from "./ajuda";
import type { Page } from "@playwright/test";

/** Abre a ficha de cada linha (até `quantas`) e confere que a diretoria aprova o salário. */
async function conferirLinhas(page: Page, quantas: number) {
  const itens = page.locator("main .lista .item");
  await expect(itens.first()).toBeVisible();
  const n = Math.min(quantas, await itens.count());
  expect(n).toBeGreaterThan(0);
  for (let i = 0; i < n; i++) {
    await itens.nth(i).click();
    const folha = page.getByRole("dialog");
    await expect(folha).toBeVisible();
    await expect(folha.getByText("A diretoria não aprova", { exact: false })).toHaveCount(0);
    await folha.getByRole("button", { name: "Fechar" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
}

test("R195 Cabe no bolso mostra só quem a diretoria aprova: o preço cabe no caixa e o salário cabe no limite da folha", async ({ page }) => {
  // Pedido do usuário (20/dez/2026): "eu boto cabe no bolso, aí beleza, aparece o jogador, mas quando eu clico, aparece lá
  // que a diretoria não aprova porque iria ser superior à folha. E aí o ideal é que esse cabe no bolso, ele seria um filtro
  // para jogadores que cabem na folha do time."
  await novoJogo(page);
  await aba(page, "Mercado");
  await page.getByRole("tab", { name: "Buscar" }).click();

  // Os destaques "Cabem no seu bolso" também passam pela diretoria.
  const destaques = page.locator("main .cabem-no-bolso .destaque");
  const nd = await destaques.count();
  for (let i = 0; i < nd; i++) {
    await destaques.nth(i).click();
    await expect(page.getByRole("dialog").getByText("A diretoria não aprova", { exact: false })).toHaveCount(0);
    await page.getByRole("dialog").getByRole("button", { name: "Fechar" }).click();
  }

  const filtro = page.getByRole("button", { name: /Cabe no bolso/ });
  await filtro.click();
  await expect(filtro).toHaveAttribute("aria-pressed", "true");
  // Os mais fortes que aparecem são os que mais arriscam passar da folha.
  await conferirLinhas(page, 8);

  await page.getByRole("tab", { name: "Livres" }).click();
  await conferirLinhas(page, 8);
});
