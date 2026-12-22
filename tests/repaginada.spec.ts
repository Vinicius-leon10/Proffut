import type { Locator, Page } from "@playwright/test";
import { aba, abrirSite, botao, clubeNoTopo, expect, irParaOMeuJogo, montarSave, novoJogo, test } from "./ajuda";

// A repaginada (22/dez/2026). Pedido: "irei lhe dar o esforço alto para você fazer uma repaginada no jogo, deixando mais
// bonito, me mande como ficaria" e, depois das 5 imagens: "Ficou muito bom, pode aplicar agora essas novas telas".

type Rgb = [number, number, number];
const rgb = (css: string): Rgb => css.match(/\d+(\.\d+)?/g)!.slice(0, 3).map(Number) as Rgb;
const luz = (c: Rgb) => {
  const [r, g, b] = c.map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contraste = (a: Rgb, b: Rgb) => {
  const [claro, escuro] = [luz(a), luz(b)].sort((x, y) => y - x);
  return (claro + 0.05) / (escuro + 0.05);
};
const cor = async (l: Locator, prop = "background-color", pseudo?: string) =>
  rgb(await l.evaluate((el, [p, ps]) => getComputedStyle(el, ps ?? null).getPropertyValue(p as string), [prop, pseudo] as const));
const vermelho = ([r, g, b]: Rgb) => r > g + 60 && r > b + 60;
const azul = ([r, g, b]: Rgb) => b > r + 60 && b > g + 20;

const semRolar = async (page: Page, oQue: string) => {
  const sobra = await page.locator("main.conteudo").evaluate((e) => e.scrollHeight - e.clientHeight);
  expect(sobra, `${oQue}: cabe sem rolar`).toBeLessThanOrEqual(1);
};

test("R200 o jogo fica nas cores do clube: o topo, a faixa da hora do iPhone, a aba escolhida e a minha linha da tabela em vermelho com o Vila Nova e em azul com o Avaí, sempre com letra branca legível", async ({ page }) => {
  for (const [serie, clube, ehACor] of [["Série A", "Vila Nova", vermelho], ["Série C", "Avaí", azul]] as const) {
    await novoJogo(page, { serie, clube });
    await expect(clubeNoTopo(page)).toHaveText(clube);
    const topo = await cor(page.locator(".app > .topo"));
    expect(ehACor(topo), `${clube}: topo ${topo}`).toBe(true);
    expect(contraste(topo, await cor(page.locator(".app > .topo .titulo"), "color"))).toBeGreaterThanOrEqual(4.5);
    expect(await cor(page.locator("body"), "background-color", "::before"), "a faixa atrás da hora na cor do topo").toEqual(topo);
    expect(ehACor(await cor(page.locator("nav.abas .aba.ativa"), "color")), "aba escolhida").toBe(true);
    const minha = page.locator(".mini-tabela tr.meu td").nth(1);
    expect(await cor(minha), "a minha linha da tabela").toEqual(topo);
    expect(contraste(await cor(minha, "color"), topo)).toBeGreaterThanOrEqual(4.5);
    // Outro clube: um jogo novo, do zero.
    await page.evaluate(() => new Promise<void>((ok) => { const p = indexedDB.deleteDatabase("proffut"); p.onsuccess = p.onblocked = p.onerror = () => ok(); }));
  }
});

test("R201 cada jogo tem o seu cartaz: os dois times lado a lado, cada um na cor dele, na tela do clube e antes do jogo; na partida, o placar de TV com as mesmas cores", async ({ page }) => {
  await page.clock.install();
  await novoJogo(page, { serie: "Série C", clube: "Avaí" });
  const conferir = async (l: Locator) => {
    await expect(l.locator(".time")).toHaveCount(2);
    const [a, b] = await l.locator(".time").evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => ({ x: r.x, y: r.y, fim: r.right })));
    expect(Math.abs(a.y - b.y), "os dois times na mesma altura").toBeLessThan(2);
    expect(b.x, "lado a lado").toBeGreaterThanOrEqual(a.fim - 1);
    const cores = await l.evaluate((e) => ["--fundo-m", "--fundo-v"].map((v) => getComputedStyle(e).getPropertyValue(v).trim()));
    expect(cores[0], "cada time com a cor dele").not.toBe(cores[1]);
    return cores;
  };
  await conferir(page.locator(".placar-do-dia .cartaz"));
  await irParaOMeuJogo(page);
  const cores = await conferir(page.locator(".placar .cartaz"));
  await botao(page, "Começar o jogo").click();
  const placar = page.locator(".placar.ao-vivo");
  await expect(placar.locator(".gols")).toContainText("0");
  const lados = await placar.locator(".time").evaluateAll((els) => els.map((e) => getComputedStyle(e).backgroundColor));
  const hex = (h: string) => `rgb(${[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(", ")})`;
  expect(lados, "as cores do cartaz no placar").toEqual(cores.map(hex));
});

test("R202 a prancheta da Tática acompanha as escolhas (a formação, a linha de defesa e as jogadas) e o Elenco mostra a camisa do clube e a força de cada jogador", async ({ page }) => {
  await novoJogo(page, { serie: "Série C", clube: "Avaí" });
  await aba(page, "Tática");
  const prancheta = page.locator(".prancheta");
  await expect(prancheta.locator(".peca")).toHaveCount(11);
  const pontos = () => prancheta.locator(".peca").evaluateAll((els) => els.map((e) => `${e.getAttribute("cx")},${e.getAttribute("cy")}`).join(" "));
  const linha = () => prancheta.locator(".linha-de-defesa").getAttribute("d");
  const setas = () => prancheta.locator(".seta").evaluateAll((els) => els.map((e) => e.getAttribute("d")).join(" "));
  const antes = { pontos: await pontos(), linha: await linha(), setas: await setas() };
  const escolher = (grupo: string, opcao: string) => page.locator("main .item-tatica", { has: page.locator(".rotulo", { hasText: new RegExp(`^${grupo}$`) }) }).getByRole("button", { name: opcao, exact: true }).click();
  await page.locator("main .escolher-formacao").getByRole("button", { name: "3-5-2" }).click();
  await expect.poll(pontos, "a formação").not.toBe(antes.pontos);
  await escolher("Linha de defesa", "Alta");
  await expect.poll(linha, "a linha de defesa").not.toBe(antes.linha);
  await escolher("Jogadas", "Pelas pontas");
  await expect.poll(setas, "as jogadas").not.toBe(antes.setas);

  await aba(page, "Elenco");
  const jogadores = page.locator("main .lista .item");
  const quantos = await jogadores.count();
  expect(quantos).toBeGreaterThan(15);
  await expect(page.locator("main .lista .item .uniforme")).toHaveCount(quantos);
  await expect(jogadores.first().locator(".forca")).toHaveText(/^\d{2}$/);
});

test("R203 a tela do clube com o cargo em risco e o botão comprido da pré-temporada também cabe no iPhone sem rolar, no 15 e numa tela pequena", async ({ page }) => {
  const save = montarSave("diretoria-sem-paciencia");
  await page.addInitScript(() => {
    document.addEventListener("DOMContentLoaded", () => {
      const s = document.createElement("style");
      s.textContent = ":root { --topo: 59px !important; --base: 34px !important; }";
      document.head.append(s);
    });
  });
  await page.setViewportSize({ width: 393, height: 852 });
  await abrirSite(page);
  await page.locator('input[type="file"]').setInputFiles({ name: "save.json", mimeType: "application/json", buffer: Buffer.from(save) });
  await expect(page.locator(".cargo-em-risco")).toBeVisible({ timeout: 20_000 });
  await semRolar(page, "iPhone 15");
  for (const nome of ["Finanças", "Sala de troféus e recordes", "Histórico e campeões"]) await expect(botao(page, nome)).toBeInViewport({ ratio: 1 });
  await page.setViewportSize({ width: 375, height: 740 });
  await semRolar(page, "tela pequena");
  // O meu clube nunca sai da classificação.
  await expect(page.locator(".mini-tabela tr.meu")).toBeInViewport({ ratio: 1 });
});

// R204 (22/dez/2026). Pedido: "Gostei, mas gostava do visual mais arredondado. Mande um exemplo" e, depois das imagens:
// "Melhor, gostei".
test("R204 o visual é arredondado: na tela do clube e nas abas, em pé e deitado, os blocos ficam soltos das bordas com os cantos redondos, e os botões, os filtros e a aba de dentro escolhida ficam ovais", async ({ page }) => {
  await novoJogo(page, { serie: "Série C", clube: "Avaí" });
  const largura = () => page.evaluate(() => innerWidth);
  const forma = (l: Locator) => l.evaluateAll((els) => els.map((e) => {
    const r = e.getBoundingClientRect();
    return { nome: e.className, x: r.x, fim: r.right, altura: r.height, canto: parseFloat(getComputedStyle(e).borderTopLeftRadius) };
  }).filter((f) => f.altura > 0));
  const conferir = async (onde: string, blocos: string, ovais: string) => {
    const bs = await forma(page.locator(blocos));
    expect(bs.length, `${onde}: tem blocos`).toBeGreaterThan(0);
    for (const b of bs) {
      expect(b.canto, `${onde}: canto de "${b.nome}"`).toBeGreaterThanOrEqual(14);
      expect(b.x, `${onde}: "${b.nome}" solto da borda esquerda`).toBeGreaterThanOrEqual(6);
      expect((await largura()) - b.fim, `${onde}: "${b.nome}" solto da borda direita`).toBeGreaterThanOrEqual(6);
    }
    const os = await forma(page.locator(ovais));
    expect(os.length, `${onde}: tem botões`).toBeGreaterThan(0);
    for (const o of os) expect(o.canto, `${onde}: "${o.nome}" oval`).toBeGreaterThanOrEqual(o.altura / 2 - 1);
  };
  for (const [jeito, tamanho] of [["em pé", { width: 393, height: 852 }], ["deitado", { width: 844, height: 390 }], ["notebook", { width: 1366, height: 768 }]] as const) {
    await page.setViewportSize(tamanho);
    await aba(page, "Clube");
    await conferir(`Clube ${jeito}`, ".painel .cartao, .painel .atalho", ".painel .botao");
    await aba(page, "Elenco");
    await conferir(`Elenco ${jeito}`, "main .resumo-elenco, main .lista", "main .abas-elenco .opcao, main .opcoes .opcao");
    await aba(page, "Tática");
    await conferir(`Tática ${jeito}`, "main .prancheta, main .cartao", "main .botao");
    await aba(page, "Mercado");
    await conferir(`Mercado ${jeito}`, "main .cabem-no-bolso, main .lista", "main .segmentado button.ativo, main .chip-bolso, main .botao-filtro");
    await aba(page, "Tabelas");
    await conferir(`Tabelas ${jeito}`, "main .cartao", "main .segmentado button.ativo");
  }
});

// R205 (22/dez/2026), achado ao conferir o arredondado: no dia de copa, os botões de antes do jogo ficavam brancos com a
// letra clara (não dava para ler "Voltar", "Mudar a tática" e "Reservas").
test("R205 no dia de copa os botões de antes do jogo e da partida dão para ler, em pé e deitado", async ({ page }) => {
  const save = montarSave("libertadores-grupos");
  await abrirSite(page);
  await page.locator('input[type="file"]').setInputFiles({ name: "save.json", mimeType: "application/json", buffer: Buffer.from(save) });
  await expect(page.locator(".app.tema-copa")).toBeVisible({ timeout: 20_000 });
  await irParaOMeuJogo(page);
  const legiveis = async (onde: string) => {
    const botoes = await page.locator(".tela-cheia .botao").evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().height > 0).map((e) => {
      const c = getComputedStyle(e);
      return { nome: e.textContent, letra: c.color, fundo: c.backgroundColor };
    }));
    expect(botoes.length, onde).toBeGreaterThan(2);
    for (const b of botoes) {
      // O fundo pode deixar passar um pouco da imagem escura do estádio.
      const [r, g, az, a = 1] = b.fundo.match(/\d+(\.\d+)?/g)!.map(Number);
      const fundo = [r, g, az].map((v) => v * a) as Rgb;
      expect(contraste(rgb(b.letra), fundo), `${onde}: "${b.nome}" (${b.letra} em ${b.fundo})`).toBeGreaterThanOrEqual(4.5);
    }
  };
  for (const tamanho of [{ width: 393, height: 852 }, { width: 844, height: 390 }]) {
    await page.setViewportSize(tamanho);
    await legiveis(`antes do jogo ${tamanho.width}`);
  }
  await page.setViewportSize({ width: 393, height: 852 });
  await botao(page, "Começar o jogo").click();
  await expect(page.locator(".placar.ao-vivo")).toBeVisible();
  await legiveis("na partida");
});
