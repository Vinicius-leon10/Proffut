import type { Page } from "@playwright/test";
import { abrirJogosSalvos, abrirSite, agora, botao, cartaoDoProximoJogo, dataNoTopo, esperarNoSave, esperarSalvar, expect, jogarPartida, novoJogo, test } from "./ajuda";

// Espaços de save que acompanham o jogo (pedido: "Quero que esse save embaixo seja automático, a cada rodada, posso
// alterna entre os saves sem me preocupar"). Antes, o espaço era uma foto do momento em que o jogo foi salvo: abrir o
// espaço trocava o jogo do Continuar, mais avançado, por essa foto antiga, sem aviso.

/** A data do topo sem o ano ("dom, 11 jan 2026" → "dom, 11 jan"), como o menu mostra. */
const semAno = (data: string | undefined) => data!.replace(/ \d{4}$/, "");

const espaco = (page: Page, n: number) => page.locator(`.inicio .item[data-espaco="${n}"]`);

/** Volta ao menu inicial pelas Configurações e abre a folha "Jogos salvos", onde ficam os espaços (R159). */
async function irAoMenu(page: Page) {
  await page.getByRole("button", { name: "Configurações" }).click();
  await botao(page, "Voltar ao menu inicial").click();
  await expect(page.getByRole("heading", { name: "Proffut" })).toBeVisible();
  await abrirJogosSalvos(page);
}

/** A data do jogo guardado no espaço (o resumo no banco do aparelho). */
function dataDoEspaco(page: Page, espaco: string): Promise<string | undefined> {
  return page.evaluate((espaco) => new Promise<string | undefined>((ok, falha) => {
    const pedido = indexedDB.open("proffut");
    pedido.onerror = () => falha(pedido.error);
    pedido.onsuccess = () => {
      const banco = pedido.result;
      const leitura = banco.transaction("saves", "readonly").objectStore("saves").get(`resumo:${espaco}`);
      leitura.onerror = () => falha(leitura.error);
      leitura.onsuccess = () => { banco.close(); ok(leitura.result?.data); };
    };
  }), espaco);
}

async function abrirEspaco(page: Page, n: number) {
  await espaco(page, n).click();
  await expect(cartaoDoProximoJogo(page)).toBeVisible({ timeout: 20_000 });
}

test("R84 cada jogo novo vai sozinho para um espaço livre, que salva junto a cada rodada: dá para trocar entre os espaços sem perder o que foi jogado em nenhum deles, também depois de fechar e abrir o app", async ({ page }) => {
  test.setTimeout(150_000);
  page.on("dialog", (d) => { throw new Error(`não devia perguntar nada: ${d.message()}`); });

  await novoJogo(page, { clube: "Ponte Preta" });
  await jogarPartida(page);
  const dataPonte = await dataNoTopo(page);
  await irAoMenu(page);
  await expect(espaco(page, 1)).toContainText("Ponte Preta");
  await expect(espaco(page, 1)).toContainText(semAno(dataPonte));

  // Um segundo jogo vai para o espaço 2; o 1 continua com a Ponte Preta.
  await novoJogo(page, { clube: "Avaí" });
  const dataAvai = await dataNoTopo(page);
  await irAoMenu(page);
  await expect(espaco(page, 2)).toContainText("Avaí");
  await expect(espaco(page, 1)).toContainText(semAno(dataPonte));

  // Volta para a Ponte Preta no ponto em que parou e joga mais uma rodada.
  await abrirEspaco(page, 1);
  expect(await dataNoTopo(page)).toBe(dataPonte);
  const dataPonteIso = await dataDoEspaco(page, "1");
  const antes = await agora(page);
  await jogarPartida(page);
  const dataPonte2 = await dataNoTopo(page);
  await esperarSalvar(page, antes);
  expect(dataPonte2).not.toBe(dataPonte);
  // Espera o espaço 1 gravado com a rodada nova (com o save grande do mundo todo, o esperarSalvar aceitava a gravação de
  // quando a partida abriu e o app recarregava antes; falhou no GitHub, nov/2026).
  await expect.poll(() => dataDoEspaco(page, "1"), { timeout: 20_000 }).not.toBe(dataPonteIso);

  // Fecha e abre o app: o espaço 1 está na rodada nova, e o Avaí continua no espaço 2.
  await page.reload();
  await expect(page.getByRole("heading", { name: "Proffut" })).toBeVisible({ timeout: 20_000 });
  await abrirJogosSalvos(page);
  await expect(espaco(page, 1)).toContainText(semAno(dataPonte2));
  await abrirEspaco(page, 2);
  await expect(page.locator(".topo")).toContainText("Avaí");
  expect(await dataNoTopo(page)).toBe(dataAvai);
  await irAoMenu(page);
  await abrirEspaco(page, 1);
  expect(await dataNoTopo(page)).toBe(dataPonte2);
});

test("R85 com os 3 espaços ocupados, o jogo novo fica só no Continuar e o aparelho avisa antes de trocá-lo por um espaço (aí ele seria perdido)", async ({ page }) => {
  test.setTimeout(150_000);
  for (const [serie, clube] of [["Série C", "Ponte Preta"], ["Série C", "Avaí"], ["Série B", "Sport"]]) {
    await novoJogo(page, { serie, clube });
    await irAoMenu(page);
  }
  await novoJogo(page, { serie: "Série B", clube: "Ceará" });
  await irAoMenu(page);
  await expect(page.locator(".inicio .item[data-continuar]")).toContainText("Ceará");
  await expect(page.locator(".inicio .item[data-continuar]")).toContainText("Fora dos espaços");

  // Abrir o espaço 1 pergunta antes; sem aceitar, o Ceará continua no Continuar.
  let pergunta = "";
  page.once("dialog", (d) => { pergunta = d.message(); void d.dismiss(); });
  await espaco(page, 1).click();
  await expect.poll(() => pergunta).toContain("Ceará");
  await expect(page.locator(".inicio .item[data-continuar]")).toContainText("Ceará");

  // Aceitando, abre a Ponte Preta.
  page.once("dialog", (d) => void d.accept());
  const antes = await agora(page);
  await abrirEspaco(page, 1);
  await esperarSalvar(page, antes);
  await expect(page.locator(".topo")).toContainText("Ponte Preta");
  await abrirSite(page);
  await abrirJogosSalvos(page);
  await expect(page.locator(".inicio .item[data-continuar]")).toContainText("Ponte Preta");
});

test("R86 save de antes dos espaços que acompanham o jogo: o Continuar igual a um espaço se liga a ele (salva nele a cada rodada) e trocar de espaço não pergunta nada", async ({ page }) => {
  test.setTimeout(150_000);
  page.on("dialog", (d) => { throw new Error(`não devia perguntar nada: ${d.message()}`); });
  await novoJogo(page, { clube: "Avaí" });
  await irAoMenu(page);
  await novoJogo(page, { clube: "Ponte Preta" });
  await irAoMenu(page);
  // Como no iPhone do usuário: o Continuar é uma cópia do espaço 2, e os resumos são da versão antiga (sem a ligação
  // com o espaço nem a identificação do jogo).
  await page.evaluate(
    () =>
      new Promise<void>((ok, falha) => {
        const pedido = indexedDB.open("proffut");
        pedido.onerror = () => falha(pedido.error);
        pedido.onsuccess = () => {
          const banco = pedido.result;
          const transacao = banco.transaction("saves", "readwrite");
          const saves = transacao.objectStore("saves");
          for (const chave of ["resumo:auto", "resumo:1", "resumo:2"]) {
            const leitura = saves.get(chave);
            leitura.onsuccess = () => {
              const { ligado: _l, semente: _s, ...antigo } = leitura.result;
              saves.put(antigo, chave);
            };
          }
          transacao.oncomplete = () => { banco.close(); ok(); };
          transacao.onerror = () => falha(transacao.error);
        };
      }),
  );
  await page.reload();
  await abrirJogosSalvos(page);
  await expect(page.locator(".inicio .item[data-continuar]")).toContainText("Espaço 2 · salva sozinho");

  // Joga uma rodada pelo Continuar: ela vai para o espaço 2.
  await page.locator(".inicio .item[data-continuar]").click();
  await expect(cartaoDoProximoJogo(page)).toBeVisible({ timeout: 20_000 });
  await jogarPartida(page);
  const data = await dataNoTopo(page);
  await irAoMenu(page);
  await expect(espaco(page, 2)).toContainText(semAno(data));

  // Trocar para o espaço 1 e voltar ao 2 não pergunta nada e não perde a rodada.
  await abrirEspaco(page, 1);
  await expect(page.locator(".topo")).toContainText("Avaí");
  await irAoMenu(page);
  await abrirEspaco(page, 2);
  expect(await dataNoTopo(page)).toBe(data);
});

test("R87 o espaço ligado ao Continuar abre o Continuar, que pode estar mais novo (o app fechado no meio da partida deixa o espaço no começo dela)", async ({ page }) => {
  await novoJogo(page, { clube: "Ponte Preta" });
  await irAoMenu(page);
  // Só o Continuar recebe a mudança, como na partida ao vivo (o espaço é gravado ao fechar a partida).
  await page.evaluate(
    () =>
      new Promise<void>((ok, falha) => {
        const pedido = indexedDB.open("proffut");
        pedido.onerror = () => falha(pedido.error);
        pedido.onsuccess = () => {
          const banco = pedido.result;
          const transacao = banco.transaction("saves", "readwrite");
          const saves = transacao.objectStore("saves");
          const leitura = saves.get("jogo:auto");
          leitura.onsuccess = () => saves.put({ ...leitura.result, tecnico: { ...leitura.result.tecnico, nome: "Mais novo" } }, "jogo:auto");
          transacao.oncomplete = () => { banco.close(); ok(); };
          transacao.onerror = () => falha(transacao.error);
        };
      }),
  );
  await page.reload();
  await expect(page.getByRole("heading", { name: "Proffut" })).toBeVisible({ timeout: 20_000 });
  await abrirJogosSalvos(page);
  const antes = await agora(page);
  await abrirEspaco(page, 1);
  await esperarSalvar(page, antes);
  await esperarNoSave(page, 'estado.tecnico.nome === "Mais novo"');
});

test("R95 apagar jogos salvos no menu: o Apagar de um espaço pergunta antes, tira o espaço (e o Continuar, se é o mesmo jogo) e deixa os outros como estão, também depois de fechar e abrir o app", async ({ page }) => {
  test.setTimeout(150_000);
  await novoJogo(page, { clube: "Ponte Preta" });
  await irAoMenu(page);
  await novoJogo(page, { clube: "Avaí" });
  await irAoMenu(page);
  await expect(espaco(page, 1)).toContainText("Ponte Preta");
  await expect(espaco(page, 2)).toContainText("Avaí");
  // Sem confirmar, nada sai.
  page.once("dialog", (d) => d.dismiss());
  await espaco(page, 1).getByRole("button", { name: /^Apagar/ }).click();
  await expect(espaco(page, 1)).toBeVisible();
  // Confirmando, sai o espaço 1; o 2 (o do Continuar) fica.
  page.once("dialog", (d) => { expect(d.message()).toContain("Ponte Preta"); d.accept(); });
  await espaco(page, 1).getByRole("button", { name: /^Apagar/ }).click();
  await expect(espaco(page, 1)).toHaveCount(0);
  await expect(espaco(page, 2)).toContainText("Avaí");
  await expect(page.locator(".inicio")).toContainText("Continuar");
  // Apagar o espaço do Continuar tira os dois (é o mesmo jogo).
  page.once("dialog", (d) => d.accept());
  await espaco(page, 2).getByRole("button", { name: /^Apagar/ }).click();
  await expect(espaco(page, 2)).toHaveCount(0);
  await expect(page.locator(".inicio")).not.toContainText("Continuar");
  await page.reload();
  await expect(page.getByRole("heading", { name: "Proffut" })).toBeVisible({ timeout: 20_000 });
  await abrirJogosSalvos(page);
  await expect(page.locator(".inicio .item")).toHaveCount(0);
  await expect(page.locator(".inicio")).not.toContainText("Continuar");
});
