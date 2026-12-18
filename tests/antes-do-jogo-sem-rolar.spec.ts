import type { Page } from "@playwright/test";
import { botao, expect, irParaOMeuJogo, novoJogo, test } from "./ajuda";

// No app do iPhone 15 (393 × 852, com a hora em cima e a barra de baixo): a tela antes do jogo cabe inteira.
test.use({ viewport: { width: 393, height: 852 } });

/** O espaço da hora e da barra de baixo do app instalado (no navegador de teste os dois são 0). */
const comoNoApp = (page: Page) => page.addStyleTag({ content: ":root { --topo: 59px; --base: 34px; }" });

test("R188 antes do jogo, o Começar o jogo e o Voltar ficam à vista sem rolar, com o Voltar em cima e o campinho na altura que sobra", async ({ page }) => {
  await novoJogo(page);
  await irParaOMeuJogo(page);
  await comoNoApp(page);
  const conteudo = page.locator(".tela-cheia .conteudo.pre-jogo");
  // Nada para rolar.
  const rola = await conteudo.evaluate((el) => el.scrollHeight - el.clientHeight);
  expect(rola, "a tela antes do jogo não rola").toBeLessThanOrEqual(1);
  const altura = page.viewportSize()!.height;
  for (const nome of ["Começar o jogo", "Voltar ao clube"]) {
    const caixa = (await botao(page, nome).boundingBox())!;
    expect(caixa.y + caixa.height, `${nome} inteiro na tela`).toBeLessThanOrEqual(altura - 34);
  }
  // O Voltar fica em cima, na linha da Tática e dos Reservas.
  await expect(conteudo.locator(".linha").first().getByRole("button")).toHaveText(["‹ Voltar", "Mudar a tática", "Reservas"]);
  // O campinho continua grande: pelo menos 290 px de largura (era 358).
  const campo = (await conteudo.locator(".campo").boundingBox())!;
  expect(campo.width).toBeGreaterThanOrEqual(290);
  // Tudo certo no campinho menor: nenhuma camisa cobre o nome de outro jogador e nenhum nome encosta em outro.
  const caixas = await conteudo.locator(".campo .vaga").evaluateAll((vagas) => vagas.map((v) => {
    const r = (el: Element | null) => { const b = el!.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
    return { camisa: r(v.querySelector(".uniforme")), nome: r(v.querySelector(".nome")) };
  }));
  type Caixa = { x: number; y: number; w: number; h: number };
  const cruza = (a: Caixa, b: Caixa) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const dentro = (await conteudo.locator(".campo").boundingBox())!;
  for (const [i, a] of caixas.entries()) {
    expect(a.nome.y + a.nome.h, `nome ${i} dentro do campinho`).toBeLessThanOrEqual(dentro.y + dentro.height);
    expect(a.camisa.y, `camisa ${i} dentro do campinho`).toBeGreaterThanOrEqual(dentro.y);
  }
  for (const [i, a] of caixas.entries())
    for (const [j, b] of caixas.entries()) {
      if (i === j) continue;
      expect(cruza(a.camisa, b.nome), `camisa ${i} sobre o nome ${j}`).toBe(false);
      expect(cruza(a.nome, b.nome), `nome ${i} encosta no nome ${j}`).toBe(false);
    }
});

test("R190 antes do jogo, o 0 x 0 fica na mesma linha dos escudos dos dois times, com o 0' embaixo", async ({ page }) => {
  await novoJogo(page);
  await irParaOMeuJogo(page);
  await comoNoApp(page);
  const meio = (b: { y: number; height: number }) => b.y + b.height / 2;
  const gols = (await page.locator(".placar .gols").boundingBox())!;
  for (const time of await page.locator(".placar .time").all()) {
    const escudo = (await time.locator(".escudo").first().boundingBox())!;
    expect(Math.abs(meio(gols) - meio(escudo)), "o placar no meio do escudo").toBeLessThanOrEqual(3);
  }
  const relogio = (await page.locator(".placar .relogio").boundingBox())!;
  expect(relogio.y, "o 0' embaixo do placar").toBeGreaterThanOrEqual(gols.y + gols.height - 2);
});
