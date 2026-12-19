import { abrirSite, esperarInteiroNaTela, expect, test } from "./ajuda";

// R192: a cada atualização, a abertura avisa da novidade e manda ver o vídeo no Instagram (pedido do usuário, 19/dez/2026:
// "quando a gente fazer essas atualizações na página inicial, você coloque alguma informação indicando para ir ver a
// atualização que saiu nova no Instagram"; ele escolheu juntar a pílula no alto e o cartão no rodapé: "Gostei, atualize e
// deixe assim").
const INSTAGRAM = "https://www.instagram.com/proffutoficial";

test("R192 a abertura mostra a novidade: pílula NOVO no alto e cartão SAIU ATUALIZAÇÃO no rodapé, os dois abrindo o Instagram; o X fecha os dois e volta o Siga", async ({ page }) => {
  await page.addInitScript(() => { (window as unknown as { __SEM_NOVIDADE__: boolean }).__SEM_NOVIDADE__ = false; });
  await abrirSite(page);

  const pilula = page.locator(".inicio .marca .pilula-novidade");
  await expect(pilula).toBeVisible();
  await expect(pilula).toContainText("NOVO");
  await expect(pilula).toHaveAttribute("href", INSTAGRAM);

  const cartao = page.locator(".inicio .cartao-novidade");
  await expect(cartao).toBeVisible();
  await expect(cartao).toContainText("SAIU ATUALIZAÇÃO");
  await expect(cartao).toContainText("@proffutoficial");
  await expect(cartao.getByRole("link")).toHaveAttribute("href", INSTAGRAM);
  await esperarInteiroNaTela(page, cartao);
  // Com o cartão na tela, o "Siga @proffutoficial" sai (o cartão já leva ao Instagram).
  await expect(page.locator(".inicio .link-instagram")).toHaveCount(0);

  // O X fecha a pílula e o cartão, e o Siga volta; fechado, não aparece de novo ao abrir o jogo outra vez.
  await cartao.getByRole("button", { name: "Fechar a novidade" }).click();
  await expect(pilula).toHaveCount(0);
  await expect(cartao).toHaveCount(0);
  await expect(page.locator(".inicio .link-instagram")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Proffut" })).toBeVisible();
  await expect(page.locator(".inicio .link-instagram")).toBeVisible();
  await expect(page.locator(".inicio .cartao-novidade")).toHaveCount(0);
  await expect(page.locator(".inicio .pilula-novidade")).toHaveCount(0);
});
