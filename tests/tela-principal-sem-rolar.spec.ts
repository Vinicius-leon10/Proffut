import { expect, novoJogo, test } from "./ajuda";
import type { Page } from "@playwright/test";

// Tela do clube sem rolar e sem zoom no iPhone (21/dez/2026). Pedido: "A tela inicial está tendo rolagem, corrija pra não ter
// e nem zoom". No app instalado do iPhone 15 (393 × 852) a hora e a bateria tomam 59 px em cima e a barrinha de baixo 34 px:
// sobra bem menos altura que no navegador dos testes (onde as duas são 0). Aqui as duas são simuladas.
async function comoOAppDoIphone(page: Page) {
  await page.setViewportSize({ width: 393, height: 852 });
  await page.addInitScript(() => {
    document.addEventListener("DOMContentLoaded", () => {
      const s = document.createElement("style");
      s.textContent = ":root { --topo: 59px; --base: 34px; }";
      document.head.append(s);
    });
  });
}

const sobra = (page: Page) =>
  page.locator("main.conteudo").evaluate((el) => el.scrollHeight - el.clientHeight);

test("R198 tela do clube no app do iPhone sem rolar (o Bahia, com Baiano e Libertadores) e sem zoom de pinça nem de dois toques", async ({ page }) => {
  await comoOAppDoIphone(page);
  await novoJogo(page, { serie: "Série A", clube: "Bahia" });
  await expect(page.locator("main.conteudo .mini-tabela tr.meu")).toBeVisible();
  expect(await sobra(page), "a tela do clube não pode rolar no app do iPhone").toBeLessThanOrEqual(1);
  for (const nome of ["Avançar", "Troféus", "Histórico"]) {
    await expect(page.locator("main.conteudo").getByRole("button", { name: nome }).first()).toBeInViewport({ ratio: 1 });
  }
  await expect(page.locator("main.conteudo .mini-tabela tr.meu")).toBeInViewport({ ratio: 1 });

  // Sem zoom: a página não deixa ampliar (pinça), o toque duplo não amplia e o gesto de pinça do Safari é barrado.
  const meta = await page.locator('meta[name="viewport"]').getAttribute("content");
  expect(meta).toContain("maximum-scale=1");
  expect(meta).toContain("user-scalable=no");
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).touchAction)).toBe("manipulation");
  const barrado = await page.evaluate(() => {
    const e = new Event("gesturestart", { cancelable: true });
    document.dispatchEvent(e);
    return e.defaultPrevented;
  });
  expect(barrado, "o gesto de pinça é barrado").toBe(true);
});

test("R198 o Flamengo (Carioca, Supercopa, Recopa e Libertadores) também cabe sem rolar: as competições que não cabem viram \"+N competições\", que abre as Tabelas", async ({ page }) => {
  await comoOAppDoIphone(page);
  await novoJogo(page, { serie: "Série A", clube: "Flamengo" });
  await expect(page.locator("main.conteudo .mini-tabela tr.meu")).toBeVisible();
  await expect.poll(() => sobra(page), { message: "a tela do clube não pode rolar no app do iPhone" }).toBeLessThanOrEqual(1);
  for (const nome of ["Avançar", "Troféus", "Histórico"]) {
    await expect(page.locator("main.conteudo").getByRole("button", { name: nome }).first()).toBeInViewport({ ratio: 1 });
  }
  const mais = page.locator("main.conteudo .mais-competicoes");
  await expect(mais).toBeInViewport({ ratio: 1 });
  await expect(mais).toContainText(/\+\d competiç/);
  await mais.click();
  await expect(page.getByRole("tab", { name: "Séries" })).toBeVisible();
});
