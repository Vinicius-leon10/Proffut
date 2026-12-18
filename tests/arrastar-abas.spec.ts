import type { Page } from "@playwright/test";
import { aba, expect, novoJogo, test } from "./ajuda";

// R189: arrastar o dedo para o lado troca de aba (Clube, Elenco, Tática, Tabelas, Mercado), como tocar no menu de baixo.

/** Arrasto de dedo de verdade (eventos de toque do navegador), de (x1, y1) a (x2, y2). */
async function arrastar(page: Page, x1: number, y1: number, x2: number, y2: number) {
  const cdp = await page.context().newCDPSession(page);
  const passos = 8;
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: x1, y: y1 }] });
  for (let i = 1; i <= passos; i++) {
    const x = x1 + ((x2 - x1) * i) / passos;
    const y = y1 + ((y2 - y1) * i) / passos;
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y }] });
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await cdp.detach();
}

const abaAtual = (page: Page) => page.locator('nav.abas [aria-current="true"]').innerText();

test("R189 arrastar para o lado troca de aba: para a esquerda vai à próxima, para a direita volta; arrasto curto, de cima para baixo ou na ponta do menu não troca", async ({ page }) => {
  await novoJogo(page);
  const meio = await page.locator("main.conteudo").boundingBox();
  if (!meio) throw new Error("sem conteúdo");
  const y = meio.y + meio.height / 2;
  const direita = meio.x + meio.width - 40;
  const esquerda = meio.x + 40;

  expect(await abaAtual(page)).toContain("Clube");
  // Na primeira aba, para a direita não há para onde ir.
  await arrastar(page, esquerda, y, direita, y);
  await page.waitForTimeout(300);
  expect(await abaAtual(page)).toContain("Clube");

  // Para a esquerda: Elenco, Tática, Tabelas, Mercado.
  for (const nome of ["Elenco", "Tática", "Tabelas", "Mercado"]) {
    await arrastar(page, direita, y, esquerda, y);
    await expect.poll(() => abaAtual(page)).toContain(nome);
  }
  // Na última, para a esquerda fica.
  await arrastar(page, direita, y, esquerda, y);
  await page.waitForTimeout(300);
  expect(await abaAtual(page)).toContain("Mercado");

  // Para a direita volta uma.
  await arrastar(page, esquerda, y, direita, y);
  await expect.poll(() => abaAtual(page)).toContain("Tabelas");

  // Arrasto curto ou mais para baixo do que para o lado (rolar a lista) não troca.
  await aba(page, "Elenco");
  await arrastar(page, direita, y, direita - 30, y);
  await arrastar(page, direita, y + 120, esquerda + 150, y - 120);
  await page.waitForTimeout(300);
  expect(await abaAtual(page)).toContain("Elenco");
});
