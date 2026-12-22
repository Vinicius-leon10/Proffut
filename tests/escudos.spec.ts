import { existsSync, readdirSync, readFileSync } from "node:fs";
import type { Locator, Page } from "@playwright/test";
import { aba, abrirSite, agora, botao, cartaoDoProximoJogo, esperarSalvar, expect, novoJogo, test, voltar } from "./ajuda";

// Imagens de teste (quadradinhos de 8 × 8 pixels) para o pacote importado.
const VERMELHO = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAFklEQVR42mO8Iyf3nwEPYGIgAIaHAgArsAInF5Og1wAAAABJRU5ErkJggg==";
const AZUL = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAFklEQVR42mOUi7rznwEPYGIgAIaHAgBnnAJjJrxbcwAAAABJRU5ErkJggg==";

const arquivo = (conteudo: unknown) => ({ name: "escudos.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(conteudo)) });
const carregado = (img: Locator) => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0);

test("R28 escudos importados: ficam no aparelho, aparecem no lugar do escudo do jogo e dá para apagar", async ({ page }) => {
  await novoJogo(page); // Ponte Preta
  const topo = page.locator(".placar-do-dia .time", { hasText: "Ponte Preta" }); // no cartaz do jogo (R201)
  await expect(topo.locator("img.escudo")).toHaveAttribute("src", "escudos/ponte-preta.png");

  // Um arquivo que não é de escudos: aviso, e nada muda.
  await page.getByRole("button", { name: "Configurações" }).click();
  await page.getByLabel("Arquivo de escudos").setInputFiles(arquivo({ formato: "proffut-save", estado: {} }));
  await expect(page.locator(".aviso")).toContainText("não tem escudos");

  // O pacote com os escudos da Ponte Preta e do Flamengo.
  await page.getByLabel("Arquivo de escudos").setInputFiles(arquivo({ formato: "proffut-escudos", versao: 1, escudos: { "ponte-preta": VERMELHO, flamengo: AZUL } }));
  await expect(page.locator(".aviso")).toContainText("2 escudos importados");
  await voltar(page);
  await expect(topo.locator("img.escudo")).toHaveAttribute("src", VERMELHO);
  // Quem não está no pacote continua com o escudo do jogo: os outros clubes da Série B, na tabela. (Desde nov/2026 o
  // primeiro jogo é o do estadual, e o adversário pode ser um time novo, ainda com o escudo desenhado.)
  await aba(page, "Tabelas");
  await page.getByRole("tab", { name: "Séries" }).click();
  await expect(page.locator('main img.escudo[src^="escudos/"]').first()).toBeVisible();

  // Fechar e abrir o app: os importados continuam (ficam guardados no aparelho).
  await page.reload();
  await page.getByRole("button", { name: /Continuar/ }).first().click();
  await expect(cartaoDoProximoJogo(page)).toBeVisible();
  await expect(topo.locator("img.escudo")).toHaveAttribute("src", VERMELHO);

  // Apagar os importados: volta o escudo do jogo, também depois de fechar e abrir.
  await page.getByRole("button", { name: "Configurações" }).click();
  page.once("dialog", (d) => void d.accept());
  await page.getByRole("button", { name: "Apagar os escudos importados" }).click();
  await voltar(page);
  await expect(topo.locator("img.escudo")).toHaveAttribute("src", "escudos/ponte-preta.png");
  await page.reload();
  await page.getByRole("button", { name: /Continuar/ }).first().click();
  await expect(cartaoDoProximoJogo(page)).toBeVisible();
  await expect(page.locator('img.escudo[src^="data:"]')).toHaveCount(0);
});

test("R30 o jogo já vem com os escudos que o usuário mandou: aparecem sem importar nada, também sem internet", async ({ page, context }) => {
  await abrirSite(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  // Na primeira visita a página ainda não é controlada pelo service worker: recarrega.
  if (!(await page.evaluate(() => !!navigator.serviceWorker.controller))) await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 20_000 });

  const desde = await agora(page);
  await novoJogo(page); // Ponte Preta
  await esperarSalvar(page, desde);
  const meu = page.locator(".placar-do-dia .time", { hasText: "Ponte Preta" }).locator("img.escudo"); // no cartaz do jogo (R201)
  await expect(meu).toHaveAttribute("src", "escudos/ponte-preta.png");
  await expect.poll(() => carregado(meu)).toBe(true);
  // Os clubes das séries têm o seu: na tabela da Série B, nenhum escudo desenhado, e todos carregam. (Desde nov/2026 o
  // primeiro jogo é o do estadual, e o adversário pode ser um time novo, ainda com o escudo desenhado.)
  const escudos = page.locator("main table.tabela img.escudo");
  const tabelaDaSerieB = async () => {
    await aba(page, "Tabelas");
    await page.getByRole("tab", { name: "Séries" }).click();
    // A tabela da série do clube: a Ponte Preta está na Série C, de 24 clubes desde o R182.
    await expect(escudos).toHaveCount(24);
    await expect(page.locator("main table.tabela svg.escudo")).toHaveCount(0);
    await expect.poll(() => escudos.evaluateAll((els) => els.every((el) => (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth > 0))).toBe(true);
  };
  await tabelaDaSerieB();

  // Sem internet: os escudos vêm do que o app guardou no aparelho.
  await context.setOffline(true);
  await page.reload();
  await botao(page, /Continuar/).click();
  await expect(cartaoDoProximoJogo(page)).toBeVisible();
  await expect.poll(() => carregado(meu)).toBe(true);
  await tabelaDaSerieB();
});

/** Nas tabelas que estão na tela: escudos de imagem (nenhum desenhado) e todos carregados. */
async function escudosDasTabelas(page: Page) {
  const imagens = page.locator("main table.tabela img.escudo");
  await expect(imagens.first()).toBeVisible();
  await expect(page.locator("main table.tabela svg.escudo")).toHaveCount(0);
  await expect.poll(() => imagens.evaluateAll((els) => els.every((el) => (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth > 0))).toBe(true);
}

test("R73 os times novos têm os escudos que o usuário mandou: todo clube do jogo tem a imagem (menos os da lista dos que faltam) e, nas tabelas dos estaduais e dos outros países, nenhum escudo é desenhado, também sem internet", async ({ page, context }) => {
  // Todo clube do jogo (séries, Série D, só do estadual e de fora) tem o seu arquivo, menos os que ainda estão na lista
  // dos que faltam (docs/TIMES_NOVOS.md, de tools/times/lista.py): o usuário decidiu publicar sem eles ("Pode deixar tudo
  // no jogo, depois colocamos os escudos"); até chegarem, o jogo desenha o escudo com as cores e a sigla.
  const ids = ["data/brasil-2026/clubes.json", "data/brasil-2026/serie-d-reserva.json", "data/brasil-2026/clubes-estaduais.json", "data/america-do-sul-2026/clubes.json", "data/europa-2026/clubes.json", "data/europa-2026/clubes-segundas.json", "data/europa-2026/clubes-terceiras.json", "data/europa-2026/clubes-outros.json", "data/asia-2026/clubes.json", "data/mundo-2026/clubes.json"]
    .flatMap((arquivo) => (JSON.parse(readFileSync(arquivo, "utf8")) as { clubes: { id: string }[] }).clubes.map((c) => c.id));
  expect(ids.length).toBeGreaterThan(400);
  const faltam = new Set([...readFileSync("docs/TIMES_NOVOS.md", "utf8").matchAll(/`([a-z0-9-]+)\.png`/g)].map((m) => m[1]));
  expect(ids.filter((id) => !existsSync(`public/escudos/${id}.png`) && !faltam.has(id)), "clubes sem escudo e fora da lista dos que faltam").toEqual([]);
  // A lista está em dia: quem já tem o escudo saiu dela.
  expect([...faltam].filter((id) => existsSync(`public/escudos/${id}.png`)), "escudos que já chegaram e continuam na lista").toEqual([]);

  await abrirSite(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  if (!(await page.evaluate(() => !!navigator.serviceWorker.controller))) await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 20_000 });
  const desde = await agora(page);
  await novoJogo(page); // Ponte Preta: no começo do ano, as Tabelas abrem no Paulista
  await esperarSalvar(page, desde);
  const conferir = async () => {
    await aba(page, "Tabelas");
    await page.getByRole("tab", { name: "Estaduais" }).click();
    for (const estado of ["E-SP", "E-AP"]) {
      await page.getByRole("combobox", { name: "Estadual" }).selectOption(estado);
      await escudosDasTabelas(page);
    }
    await page.getByRole("tab", { name: "Outros países" }).click();
    for (const pais of ["Argentina", "Bolívia"]) {
      await page.getByRole("combobox", { name: "País" }).selectOption({ label: pais });
      // As duas divisões: a segunda tem os 148 escudos que chegaram depois (escudos-novos-148.zip).
      for (const divisao of ["1ª divisão", "2ª divisão"]) {
        await page.getByRole("tab", { name: divisao }).click();
        await escudosDasTabelas(page);
      }
    }
  };
  await conferir();

  // Sem internet: os escudos novos vêm do que o app guardou no aparelho.
  await context.setOffline(true);
  await page.reload();
  await botao(page, /Continuar/).click();
  await expect(cartaoDoProximoJogo(page)).toBeVisible();
  await conferir();
});

test("R76 a versão nova fica pronta logo: os escudos não entram na fila do service worker (que guarda um arquivo por vez e, com 434 escudos, levava quase um minuto no site publicado), ficam num cache só deles e, sem internet, aparecem os de qualquer clube", async ({ page, context }) => {
  await abrirSite(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  if (!(await page.evaluate(() => !!navigator.serviceWorker.controller))) await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 20_000 });
  // Na fila da instalação, só o app: poucos arquivos e nenhum escudo.
  const fila = await page.evaluate(async () => {
    let total = 0;
    let escudos = 0;
    for (const nome of await caches.keys()) {
      if (!nome.startsWith("workbox-precache")) continue;
      for (const r of await (await caches.open(nome)).keys()) {
        total++;
        if (r.url.includes("/escudos/")) escudos++;
      }
    }
    return { total, escudos };
  });
  expect(fila.escudos, "escudos na fila do service worker").toBe(0);
  expect(fila.total, "arquivos na fila do service worker").toBeLessThan(60);
  // Logo depois, os escudos de todos os clubes chegam ao aparelho, num cache só deles.
  const noAparelho = () =>
    page.evaluate(async () => {
      let total = 0;
      for (const nome of await caches.keys()) if (nome.startsWith("escudos")) total += (await (await caches.open(nome)).keys()).length;
      return total;
    });
  // Todos os escudos do jogo (os arquivos de public/escudos), não um número fixo: com a segunda divisão eles passaram de
  // 434 para 582, e esperar só 418 deixava a internet cair antes de o aparelho terminar de guardar.
  const todos = readdirSync("public/escudos").filter((f) => f.endsWith(".png")).length;
  await expect.poll(noAparelho, { message: "escudos guardados no aparelho", timeout: 90_000 }).toBeGreaterThanOrEqual(todos);

  // Sem internet, um jogo novo mostra os escudos de clubes que ainda não tinham aparecido na tela (os da Venezuela).
  await context.setOffline(true);
  await novoJogo(page);
  await aba(page, "Tabelas");
  await page.getByRole("tab", { name: "Outros países" }).click();
  await page.getByRole("combobox", { name: "País" }).selectOption({ label: "Venezuela" });
  await escudosDasTabelas(page);
  await context.setOffline(false);
});

test("R134 o escudo de um clube não é o de outro: nenhuma imagem de escudo é igual à de outro clube (o Tirol estava com o do Decisão e o Bala Town com o do Barry Town)", async ({ page }) => {
  await abrirSite(page);
  // Mesmo clube com dois ids (o Nancy na 2ª e na 3ª divisão da França): o mesmo escudo vale.
  const MESMO_CLUBE = [["nancy", "nancy-lorraine"]];
  const ids = readdirSync("public/escudos").filter((f) => f.endsWith(".png") && !f.startsWith("sel-")).map((f) => f.slice(0, -4));
  // Cada escudo sobre fundo branco, reduzido a 17 × 16 em tons de cinza; o resumo diz, em cada linha, se o tom clareia ou
  // escurece de um ponto para o próximo (256 sinais). Imagens iguais, mesmo regravadas em outro tamanho, dão o mesmo resumo.
  const resumos: Record<string, string> = await page.evaluate(async (ids) => {
    const tela = document.createElement("canvas");
    tela.width = 17;
    tela.height = 16;
    const ctx = tela.getContext("2d", { willReadFrequently: true })!;
    const saida: Record<string, string> = {};
    for (let i = 0; i < ids.length; i += 50) {
      const imagens = await Promise.all(ids.slice(i, i + 50).map((id) => new Promise<[string, HTMLImageElement]>((ok, falha) => {
        const img = new Image();
        img.onload = () => ok([id, img]);
        img.onerror = () => falha(new Error(`escudo ${id} não abriu`));
        img.src = `escudos/${id}.png`;
      })));
      for (const [id, img] of imagens) {
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, 17, 16);
        ctx.drawImage(img, 0, 0, 17, 16);
        const px = ctx.getImageData(0, 0, 17, 16).data;
        const tom = (x: number, y: number) => px[(y * 17 + x) * 4] + px[(y * 17 + x) * 4 + 1] + px[(y * 17 + x) * 4 + 2];
        let r = "";
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) r += tom(x, y) < tom(x + 1, y) ? "1" : "0";
        saida[id] = r;
      }
    }
    return saida;
  }, ids);
  // A mesma imagem (até 6 dos 256 sinais diferentes) em dois clubes. Escudos parecidos de verdade (o Santos e o
  // Santos-AP) ficam bem mais longe; os pares que o usuário achou trocados também não podem ficar perto (até 40).
  const PARES_CONFERIDOS = [["tirol", "decisao"]];
  const lista = Object.entries(resumos).map(([id, r]) => [id, BigInt("0b" + r)] as const);
  const diferenca = (a: bigint, b: bigint) => { let x = a ^ b, n = 0; while (x) { x &= x - 1n; n++; } return n; };
  const iguais: string[][] = [];
  for (let i = 0; i < lista.length; i++)
    for (let k = i + 1; k < lista.length; k++)
      if (diferenca(lista[i][1], lista[k][1]) <= (PARES_CONFERIDOS.some((p) => p.includes(lista[i][0]) && p.includes(lista[k][0])) ? 40 : 6) && !MESMO_CLUBE.some((m) => m.includes(lista[i][0]) && m.includes(lista[k][0]))) iguais.push([lista[i][0], lista[k][0]]);
  expect(iguais, "clubes diferentes com o mesmo escudo").toEqual([]);
});
