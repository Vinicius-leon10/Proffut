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

/** Uma altura, do meio da tela para baixo, onde o arrasto de x1 a x2 não começa nem passa em algo que já usa o arrasto
 * (campinho, campo, lista que rola para o lado). Fixa no meio, com a letra do GitHub (mais larga) o dedo caía na fileira
 * de filtros do Elenco, que rola para o lado e fica com o arrasto, e o teste falhava lá (21/dez/2026). */
async function alturaLivre(page: Page, x1: number, x2: number, y0: number): Promise<number> {
  // Espera a aba nova terminar de se montar (o menu muda antes do conteúdo).
  await expect.poll(async () => {
    const assinatura = () => page.evaluate(() => { const m = document.querySelector("main.conteudo")!; return `${m.scrollHeight}:${m.innerHTML.length}`; });
    const antes = await assinatura();
    await page.waitForTimeout(150);
    return antes === (await assinatura());
  }).toBe(true);
  return page.evaluate(([x1, x2, y0]) => {
    const main = document.querySelector("main.conteudo")!;
    const fim = main.getBoundingClientRect().bottom - 30;
    const livre = (x: number, y: number) => {
      const alvo = document.elementFromPoint(x, y);
      if (!alvo || !main.contains(alvo) || alvo.closest("[data-vaga], input, select, textarea, [data-sem-arrasto]")) return false;
      for (let el: Element | null = alvo; el && el !== main; el = el.parentElement) {
        const ox = getComputedStyle(el).overflowX;
        if (el.scrollWidth > el.clientWidth + 1 && (ox === "auto" || ox === "scroll")) return false;
      }
      return true;
    };
    // Com folga de 16 px para cima e para baixo: o navegador ajusta o toque para o botão mais perto.
    const linhaLivre = (y: number) => [y - 16, y, y + 16].every((yy) => livre(x1, yy) && livre((x1 + x2) / 2, yy));
    for (let y = y0; y < fim; y += 8) if (linhaLivre(y)) return y;
    throw new Error("sem altura livre para arrastar");
  }, [x1, x2, y0]);
}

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
    const yLivre = await alturaLivre(page, direita, esquerda, y);
    await arrastar(page, direita, yLivre, esquerda, yLivre);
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
  const yElenco = await alturaLivre(page, direita, esquerda, y);
  await arrastar(page, direita, yElenco, direita - 30, yElenco);
  await arrastar(page, direita, yElenco + 120, esquerda + 150, yElenco - 120);
  await page.waitForTimeout(300);
  expect(await abaAtual(page)).toContain("Elenco");
});
