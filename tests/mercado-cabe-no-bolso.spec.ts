import { aba, esperarInteiroNaTela, expect, novoJogo, test } from "./ajuda";
import type { Page } from "@playwright/test";

/** "R$ 11,6 mi", "R$ 900 mil", "-R$ 2,10 mi" → número. */
function dinheiro(texto: string): number {
  const t = texto.replace(/\s+/g, " ").trim();
  const m = t.match(/(-?)R\$ ([\d.,]+)( mi| mil)?/);
  if (!m) throw new Error(`Sem valor em "${texto}"`);
  const v = Number(m[2].replace(/\./g, "").replace(",", "."));
  return (m[1] ? -1 : 1) * v * (m[3] === " mi" ? 1e6 : m[3] === " mil" ? 1e3 : 1);
}

const NOMES = { G: "goleiro", L: "lateral", Z: "zagueiro", M: "meia", A: "atacante" } as const;

async function linhas(page: Page) {
  return page.locator("main .lista .item").evaluateAll((els) =>
    els.map((e) => ({
      pos: e.querySelector(".posicao")?.textContent?.trim() ?? "",
      forca: Number(e.querySelector(".forca")?.textContent),
      preco: e.querySelector(".preco-mercado .num")?.textContent ?? "",
      cabe: e.querySelector(".preco-mercado .cabe-no-bolso")?.textContent?.trim() ?? "",
      melhora: e.querySelector(".melhora")?.textContent?.trim() ?? "",
    })),
  );
}

test("R186 Mercado em lista com o escudo do clube, quanto melhora o time, se cabe no caixa e o filtro Cabe no bolso", async ({ page }) => {
  // Pedido do usuário (18/dez/2026): "deixando mais bonito a parte de mercado"; das prévias ele escolheu a lista (E) com
  // os jogadores "que cabem no bolso" e "uma opção ali de você filtrar nesses jogadores que cabem no bolso".
  await novoJogo(page);
  // O melhor do meu elenco em cada posição.
  await aba(page, "Elenco");
  // Um setor por vez (desde o R202 a linha do Elenco tem a camisa no lugar da letra da posição).
  const melhor: Record<string, number> = {};
  for (const pos of ["G", "L", "Z", "M", "A"]) {
    await page.locator("main .filtro-posicao button").filter({ hasText: new RegExp(`^${pos} \\d+$`) }).click();
    await expect(page.locator("main .grupo-elenco")).toHaveCount(1);
    melhor[pos] = Math.max(...(await page.locator("main .lista .item .forca").allTextContents()).map(Number));
  }

  await aba(page, "Mercado");
  await page.getByRole("tab", { name: "Buscar" }).click();
  // O caixa fica no topo, embaixo do nome da aba (desde o R200; antes, também ao lado do título).
  const caixa = dinheiro((await page.locator(".app > .topo").textContent())!.match(/R\$ .+$/)![0]);
  expect(caixa).toBeGreaterThan(0);

  // Cada linha: escudo do clube com a posição, preço com "cabe no bolso" ou "acima do caixa", força num anel e, se ele
  // é mais forte que o meu melhor da posição, "▲ +N sobre seu <posição>".
  await expect(page.locator("main .lista .item .clube-do-jogador img, main .lista .item .clube-do-jogador .escudo").first()).toBeVisible();
  const todas = await linhas(page);
  expect(todas.length).toBeGreaterThan(10);
  for (const l of todas.slice(0, 20)) {
    // Desde o R195, quem cabe no caixa mas passaria do limite da folha aparece "acima da folha".
    if (dinheiro(l.preco) > caixa) expect(l.cabe).toBe("acima do caixa");
    else expect(["cabe no bolso", "acima da folha"]).toContain(l.cabe);
    const ganho = l.forca - melhor[l.pos];
    expect(l.melhora).toBe(ganho > 0 ? `+${ganho} sobre seu ${NOMES[l.pos as keyof typeof NOMES]}` : "");
  }
  // Os primeiros do mundo não cabem no caixa de um clube da Série C.
  expect(todas[0].cabe).toBe("acima do caixa");

  // No alto, "Cabem no seu bolso": até 3 reforços que cabem no caixa e melhoram o time.
  const destaque = page.locator("main .cabem-no-bolso");
  await expect(destaque.getByRole("heading", { name: "Cabem no seu bolso" })).toBeVisible();
  const precosDestaque = (await destaque.locator(".num").allTextContents()).map(dinheiro);
  expect(precosDestaque.length).toBeGreaterThan(0);
  expect(precosDestaque.length).toBeLessThanOrEqual(3);
  for (const p of precosDestaque) expect(p).toBeLessThanOrEqual(caixa);

  // "Ver todos" liga o filtro: só quem cabe no caixa, e a barrinha "Preço até".
  await destaque.getByRole("button", { name: /^Ver todos/ }).click();
  const filtro = page.getByRole("button", { name: /Cabe no bolso/ });
  await expect(filtro).toHaveAttribute("aria-pressed", "true");
  await expect(destaque).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /^[\d.]+ (cabe|cabem) no bolso$/ })).toBeVisible();
  const filtradas = await linhas(page);
  expect(filtradas.length).toBeGreaterThan(0);
  for (const l of filtradas) {
    expect(dinheiro(l.preco)).toBeLessThanOrEqual(caixa);
    expect(l.cabe).toBe("cabe no bolso");
  }

  // Baixando o "Preço até", só quem custa até ali.
  const limite = page.getByRole("slider", { name: "Preço até" });
  await esperarInteiroNaTela(page, limite);
  const metade = Math.round(caixa / 2 / 50_000) * 50_000;
  await limite.fill(String(metade));
  for (const l of await linhas(page)) expect(dinheiro(l.preco)).toBeLessThanOrEqual(metade);

  // Tocar de novo desliga: volta a lista de todos, com os que não cabem.
  await filtro.click();
  await expect(filtro).toHaveAttribute("aria-pressed", "false");
  expect((await linhas(page))[0].cabe).toBe("acima do caixa");

  // Nos Livres o filtro também vale (as luvas cabem no caixa).
  await page.getByRole("tab", { name: "Livres" }).click();
  await filtro.click();
  await expect(page.locator("main .lista .item").first()).toBeVisible();
  for (const l of await linhas(page)) expect(l.cabe).toBe("cabe no bolso");
});
