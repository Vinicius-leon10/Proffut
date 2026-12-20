import { aba, expect, novoJogo, test } from "./ajuda";

test("R194 Elenco → Base: os jovens da base, o treino cobrado no mês e o botão de subir para o profissional", async ({ page }) => {
  // Pedido do usuário (20/dez/2026): "aba de base, jogadores da base, ali na parte de elenco, onde vai ser possível treinar
  // esses jogadores... com custo... e aí já vocês contratem ele para o seu time".
  await novoJogo(page);
  await aba(page, "Elenco");
  const abaBase = page.getByRole("button", { name: /^Base · \d\/8$/ });
  await expect(abaBase).toHaveText("Base · 3/8");
  await abaBase.click();
  await expect(page.locator("main .estrelas")).toHaveText(/^★+☆*$/);
  const jovens = page.locator("main .jovem-base");
  await expect(jovens).toHaveCount(3);
  const nome = (await jovens.first().locator(".negrito").textContent())!;

  // Treino: escolher o intenso mostra o custo no resumo.
  await jovens.first().click();
  const ficha = page.getByRole("dialog");
  await ficha.getByRole("group", { name: "Treino" }).getByRole("button", { name: /^Intenso/ }).click();
  await expect(ficha.getByRole("button", { name: /^Intenso/ })).toHaveAttribute("aria-pressed", "true");
  await expect(ficha).toContainText(/chega ao teto em/);

  // Subir para o profissional: sai da base e entra no elenco.
  await ficha.getByRole("button", { name: "Subir para o profissional" }).click();
  await expect(abaBase).toHaveText("Base · 2/8");
  await page.getByRole("button", { name: "Profissional" }).click();
  await expect(page.locator("main .lista .item .negrito", { hasText: nome }).first()).toBeVisible();
});
