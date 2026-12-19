import { aba, abrirFiltros, expect, fecharFiltros, novoJogo, test } from "./ajuda";

test("R191 Mercado com o filtro Nacionalidade: só aparecem jogadores do país escolhido, com etiqueta ✕ para tirar", async ({ page }) => {
  // Pedido do usuário (19/dez/2026): "eu acho que não tem no filtro do mercado pela nacionalidade" e "Coloque o filtro
  // de nacionalidade também nessa atualização de mercado".
  await novoJogo(page);
  await aba(page, "Mercado");
  await page.getByRole("tab", { name: "Buscar" }).click();
  await abrirFiltros(page);
  const campo = page.getByRole("dialog").getByLabel("Nacionalidade");
  await expect(campo).toHaveValue("todas");
  await campo.selectOption({ label: "Argentina" });
  await fecharFiltros(page);

  // A etiqueta do filtro ligado e o número no botão.
  await expect(page.locator(".chip-filtro", { hasText: "Argentina" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Filtros/ })).toHaveAccessibleName("Filtros (1 ligado)");
  const paises = await page.locator("main .lista .item .bandeira-jogador").evaluateAll((els) => els.map((e) => e.getAttribute("data-pais")));
  expect(paises.length).toBeGreaterThan(10);
  expect(new Set(paises)).toEqual(new Set(["AR"]));

  // Nos livres também vale.
  await page.getByRole("tab", { name: "Livres" }).click();
  const livres = await page.locator("main .lista .item .bandeira-jogador").evaluateAll((els) => els.map((e) => e.getAttribute("data-pais")));
  expect(livres.every((p) => p === "AR")).toBe(true);

  // Tirar pela etiqueta volta todo mundo.
  await page.getByRole("tab", { name: "Buscar" }).click();
  await page.locator(".chip-filtro", { hasText: "Argentina" }).click();
  await expect(page.getByRole("button", { name: /^Filtros/ })).toHaveAccessibleName("Filtros");
  const todos = await page.locator("main .lista .item .bandeira-jogador").evaluateAll((els) => els.map((e) => e.getAttribute("data-pais")));
  expect(new Set(todos).size).toBeGreaterThan(1);
});
