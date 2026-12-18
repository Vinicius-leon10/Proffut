import type { Page } from "@playwright/test";
import { botao, expect, irParaOMeuJogo, novoJogo, test } from "./ajuda";

// No app do iPhone 15 (393 × 852, com a hora em cima e a barra de baixo): a tela antes do jogo cabe inteira.
test.use({ viewport: { width: 393, height: 852 } });

/** O espaço da hora e da barra de baixo do app instalado (no navegador de teste os dois são 0). */
const comoNoApp = (page: Page) => page.addStyleTag({ content: ":root { --topo: 59px; --base: 34px; }" });

test("R188 antes do jogo, o Começar o jogo e o Voltar ficam à vista sem rolar, com o campinho do tamanho de antes", async ({ page }) => {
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
  // O campinho continua grande: pelo menos 300 px de largura (era 358) e camisas que não se encolhem.
  const campo = (await conteudo.locator(".campo").boundingBox())!;
  expect(campo.width).toBeGreaterThanOrEqual(300);
  // Antes do jogo o placar fica mais baixo: sem o relógio 0' e sem a barrinha do tempo.
  await expect(page.locator(".placar .relogio")).toHaveCount(0);
  await expect(page.locator(".placar .barra")).toHaveCount(0);
  const placar = (await page.locator(".placar").boundingBox())!;
  expect(placar.height, "placar baixo").toBeLessThanOrEqual(59 + 16 + 150);
});
