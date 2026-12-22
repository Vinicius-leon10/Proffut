import type { Locator } from "@playwright/test";
import { aba, expect, novoJogo, test } from "./ajuda";

// Visual claro: até dez/2026, o design system "opção 3" (verde-floresta e títulos serifados); desde a repaginada (R200, "Ficou
// muito bom, pode aplicar agora essas novas telas"), o topo, a aba escolhida e os controles ficam na cor do clube, os títulos em
// letra estreita (Archivo) e o menu de baixo é claro. Continuam: tela clara, dourado só na ação principal, tudo legível e o
// campinho verde. As cores vêm do estilo calculado pelo navegador.
type Rgb = [number, number, number];
const rgb = (css: string): Rgb => {
  const [r, g, b] = css.match(/\d+(\.\d+)?/g)!.map(Number);
  return [r, g, b];
};
const luz = ([r, g, b]: Rgb) => {
  const c = (v: number) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
  return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b);
};
const contraste = (a: Rgb, b: Rgb) => {
  const [claro, escuro] = [luz(a), luz(b)].sort((x, y) => y - x);
  return (claro + 0.05) / (escuro + 0.05);
};
const estilo = (l: Locator, prop: string, pseudo?: string) =>
  l.evaluate((el, [p, ps]) => getComputedStyle(el, ps ?? null).getPropertyValue(p as string), [prop, pseudo] as const);
const cor = async (l: Locator, prop = "color", pseudo?: string) => rgb(await estilo(l, prop, pseudo));
const dourado = (c: Rgb) => c[0] > 220 && c[1] > 170 && c[2] < 110;
const doJogo = async (l: Locator) => (await estilo(l, "font-family")).startsWith("Archivo") || (await estilo(l, "font-family")).startsWith('"Archivo');

test("R31 visual claro: fundo claro, topo na cor do clube, menu de baixo claro com a aba escolhida na cor do clube, dourado só na ação principal, títulos na letra do jogo, tudo legível e o campinho verde", async ({ page }) => {
  await novoJogo(page);
  const corpo = page.locator("body");
  const fundo = await cor(page.locator(".app"), "background-color");
  expect(luz(fundo), "fundo claro").toBeGreaterThan(0.75);

  // Topo na cor do clube, com o título claro na letra do jogo.
  const topo = page.locator(".topo").first();
  const corDoClube = await cor(topo, "background-color");
  expect(luz(corDoClube), "topo escuro o bastante para a letra branca").toBeLessThan(0.18);
  const nome = topo.locator(".titulo");
  expect(await doJogo(nome), "título na letra do jogo").toBe(true);
  expect(contraste(await cor(nome), corDoClube)).toBeGreaterThanOrEqual(4.5);
  // A faixa da barra de status do iPhone na mesma cor (a hora e a bateria são brancas).
  expect(await cor(corpo, "background-color", "::before"), "faixa da barra de status").toEqual(corDoClube);

  // Menu de baixo claro: a aba escolhida na cor do clube, as outras legíveis.
  const abas = page.locator("nav.abas");
  const fundoAbas = await cor(abas, "background-color");
  expect(luz(fundoAbas), "menu de baixo claro").toBeGreaterThan(0.8);
  expect(contraste(await cor(abas.locator(".aba.ativa")), fundoAbas), "aba escolhida legível").toBeGreaterThanOrEqual(4.5);
  expect(await cor(abas.locator(".aba.ativa")), "a aba escolhida se destaca das outras").not.toEqual(await cor(abas.locator(".aba:not(.ativa)").first()));
  expect(contraste(await cor(abas.locator(".aba:not(.ativa)").first()), fundoAbas)).toBeGreaterThanOrEqual(4.5);

  // Ação principal dourada, com texto escuro.
  const principal = page.locator("main .botao.primario").first();
  const fundoPrincipal = await cor(principal, "background-color");
  expect(dourado(fundoPrincipal), "botão principal dourado").toBe(true);
  expect(contraste(await cor(principal), fundoPrincipal)).toBeGreaterThanOrEqual(7);

  // Cartões claros, rótulo de seção escuro e texto secundário legível.
  const cartao = page.locator("main .mini-tabela"); // o primeiro é o cartaz do jogo, nas cores dos times (R201)
  const fundoCartao = await cor(cartao, "background-color");
  expect(luz(fundoCartao), "cartão claro").toBeGreaterThan(0.85);
  expect(contraste(await cor(cartao.locator("h3").first()), fundoCartao)).toBeGreaterThanOrEqual(7);
  expect(contraste(await cor(cartao.locator(".fraco").first()), fundoCartao)).toBeGreaterThanOrEqual(4.5);

  // Tabelas: as abas de cima numa barra clara, com a escolhida numa pílula na cor do clube (R204), todas legíveis.
  await aba(page, "Tabelas");
  const barra = page.locator("main .segmentado").first();
  const escolhido = barra.locator("button.ativo");
  const corDaBarra = await cor(barra, "background-color");
  expect(luz(corDaBarra), "abas de cima numa barra clara").toBeGreaterThan(0.85);
  const corEscolhido = await cor(escolhido, "background-color");
  expect(corEscolhido, "a escolhida na cor do clube").toEqual(corDoClube);
  expect(contraste(await cor(escolhido), corEscolhido)).toBeGreaterThanOrEqual(4.5);
  expect(contraste(await cor(barra.locator("button:not(.ativo)").first()), corDaBarra)).toBeGreaterThanOrEqual(4.5);

  // Tática: título da página na letra do jogo. O campinho continua verde (o do time do adversário, no painel).
  await aba(page, "Tática");
  expect(await doJogo(page.locator(".topo h2, main h2").first()), "título da página na letra do jogo").toBe(true);
  await aba(page, "Clube");
  await page.getByRole("button", { name: /^Ver o provável time titular d[oa] / }).click();
  const campo = await cor(page.getByRole("dialog").locator(".campo"), "background-color");
  expect(campo[1] - campo[0] > 40 && campo[1] - campo[2] > 20, "campinho verde").toBe(true);
});

test("R32 topo no iPhone: a página se declara escura (hora e bateria brancas sobre a cor do clube), com as telas claras por cima", async ({ page }) => {
  await novoJogo(page);
  // O iPhone escolhe a cor da hora e da bateria pela página: escura dá letras brancas, sem névoa clara no topo.
  const raiz = page.locator("html");
  expect(await estilo(raiz, "color-scheme"), "página escura para o iPhone").toBe("dark");
  expect(luz(await cor(raiz, "background-color")), "fundo da página por trás das telas").toBeLessThan(0.18);
  expect(luz(await cor(page.locator("body"), "background-color"))).toBeLessThan(0.18);
  // As telas continuam claras por cima, e os campos (busca e filtros do mercado) continuam claros.
  expect(luz(await cor(page.locator(".app"), "background-color")), "tela clara").toBeGreaterThan(0.75);
  await aba(page, "Mercado");
  expect(await estilo(page.locator("main select").first(), "color-scheme"), "filtro claro").toBe("light");
  expect(await estilo(page.locator("main input").first(), "color-scheme"), "busca clara").toBe("light");

  // Antes do jogo: o placar escuro, na cor do clube, vai até a barra de status; o resto da tela claro.
  await aba(page, "Clube");
  await page.getByRole("button", { name: /Avançar|Ir para o jogo/ }).first().click();
  await expect(page.getByRole("button", { name: "Começar o jogo" })).toBeVisible({ timeout: 15_000 });
  const placar = await cor(page.locator(".placar"), "background-color");
  expect(luz(placar), "placar escuro").toBeLessThan(0.18);
  expect(await cor(page.locator("body"), "background-color", "::before"), "a faixa da hora na cor do placar").toEqual(placar);
  expect(luz(await cor(page.locator(".tela-cheia"), "background-color")), "partida clara").toBeGreaterThan(0.75);
});
