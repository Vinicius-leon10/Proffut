import type { Page } from "@playwright/test";
import { aba, botao, expect, novoJogo, test } from "./ajuda";

// R164: as animações escolhidas na página de exemplos ("Botão B, tela C, folha C, escudo B"). Os outros testes rodam com
// "Reduzir movimento" (playwright.config.ts); aqui, com movimento, e no fim conferindo que "Reduzir movimento" desliga tudo.

/** Anota as trocas de tela por View Transition e as animações de 480 ms (o voo do escudo). */
async function espiarAnimacoes(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { trocasDeTela: number; voos: { de: string; ate: string; pontos: number }[] };
    w.trocasDeTela = 0;
    w.voos = [];
    const doc = document as Document & { startViewTransition?: (f: () => void) => unknown };
    const original = doc.startViewTransition?.bind(doc);
    if (original) {
      doc.startViewTransition = (f: () => void) => {
        w.trocasDeTela++;
        return original(f);
      };
    }
    const animar = Element.prototype.animate;
    Element.prototype.animate = function (this: Element, quadros, opcoes) {
      const duracao = typeof opcoes === "number" ? opcoes : opcoes?.duration;
      if (duracao === 480 && Array.isArray(quadros)) {
        const lista = quadros as Keyframe[];
        w.voos.push({ de: String(lista[0].transform), ate: String(lista[lista.length - 1].transform), pontos: lista.length });
      }
      return animar.call(this, quadros, opcoes);
    };
  });
}

const fundoDoApp = (page: Page) =>
  page.evaluate(() => {
    const raiz = getComputedStyle(document.getElementById("root")!);
    return { transform: raiz.transform, filter: raiz.filter };
  });

test.describe("com movimento", () => {
  test.use({ reducedMotion: "no-preference" });

  test("R164 animações: botão afunda e volta com mola, a troca de aba é uma View Transition, a folha sobe com o fundo escuro e a tela de trás desfocada e recuada, e o escudo do adversário voa até a folha do time titular", async ({ page }) => {
    await espiarAnimacoes(page);
    await novoJogo(page);

    // Botão B: volta com mola em 0,45 s.
    const jogar = botao(page, /Avançar|Jogar/);
    const transicao = await jogar.evaluate((b) => {
      const s = getComputedStyle(b);
      return { duracao: s.transitionDuration, curva: s.transitionTimingFunction };
    });
    expect(transicao.duracao).toContain("0.45s");
    expect(transicao.curva).toContain("cubic-bezier(0.34, 1.8, 0.5, 1)");

    // Tela C: a troca de aba passa por uma View Transition (a nova entra de 0,94, a velha sai a 1,04).
    await aba(page, "Elenco");
    await aba(page, "Clube");
    expect(await page.evaluate(() => (window as unknown as { trocasDeTela: number }).trocasDeTela)).toBe(2);

    // Escudo B e folha C: o escudo do adversário voa (num arco) até o topo da folha do time titular.
    await page.getByRole("button", { name: /^Ver o provável time titular d[oa] / }).click();
    const folha = page.getByRole("dialog");
    await expect(folha.locator(".cabeca-folha .escudo")).toBeVisible();
    const voos = await page.evaluate(() => (window as unknown as { voos: { de: string; ate: string; pontos: number }[] }).voos);
    expect(voos.length, "o escudo voou").toBe(1);
    expect(voos[0].pontos, "o voo passa por um ponto no meio (o arco)").toBeGreaterThanOrEqual(3);
    expect(voos[0].ate).toBe("none");
    // A folha sobe em 340 ms; o véu escurece; a tela de trás desfoca 2 px e recua para 0,93.
    const subida = await folha.evaluate((f) => getComputedStyle(f).animationDuration);
    expect(subida).toBe("0.34s");
    const veu = await page.locator(".veu").evaluate((v) => getComputedStyle(v).backgroundColor);
    expect(veu).toBe("rgba(0, 0, 0, 0.5)");
    await expect.poll(() => fundoDoApp(page)).toEqual({ transform: "matrix(0.93, 0, 0, 0.93, 0, 0)", filter: "blur(2px)" });
    await folha.getByRole("button", { name: "Fechar" }).click();
    await expect(folha).toHaveCount(0);
    await expect.poll(() => fundoDoApp(page)).toEqual({ transform: "none", filter: "none" });

    // Com "Reduzir movimento": nada se mexe (sem View Transition, sem voo, sem recuar o fundo).
    await page.emulateMedia({ reducedMotion: "reduce" });
    await aba(page, "Elenco");
    await aba(page, "Clube");
    expect(await page.evaluate(() => (window as unknown as { trocasDeTela: number }).trocasDeTela)).toBe(2);
    await page.getByRole("button", { name: /^Ver o provável time titular d[oa] / }).click();
    await expect(folha.locator(".cabeca-folha .escudo")).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { voos: unknown[] }).voos.length)).toBe(1);
    expect(await fundoDoApp(page)).toEqual({ transform: "none", filter: "none" });
    expect(await jogar.evaluate((b) => getComputedStyle(b).transitionDuration)).toMatch(/^0s/);
  });
});
