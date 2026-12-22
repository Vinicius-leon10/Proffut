import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
// Passos que vários testes repetem. Os testes em si ficam nos arquivos *.spec.ts.
import { test as base, expect, type Locator, type Page } from "@playwright/test";

/**
 * O Safari do iPhone desenha o que está dentro de uma área com rolagem por baixo do que vem
 * depois dela, mesmo com z-index maior (WebKit, bug 261302). Em todos os testes a mesma ordem
 * de camadas é forçada no Chromium: cada área com rolagem vira uma camada própria e a barra de
 * abas fica por cima dela (testes R16 e R17).
 */
const CAMADAS_DO_SAFARI = ".conteudo { position: relative; z-index: 0; } .abas { position: relative; z-index: 1; }";

/**
 * Checagem do site publicado (`checagem-diaria.yml`): cada teste abre o site do zero e o app baixa os ~3.000 escudos,
 * as camisas e os símbolos; com 148 testes o GitHub Pages respondia "Rate limit exceeded" (429) e quase tudo falhava
 * (desde 12/nov/2026). Com `IMAGENS_LOCAIS` (a pasta com a branch gh-pages, os mesmos arquivos publicados), essas
 * imagens saem dela; o app, os dados e o service worker continuam vindo do site publicado. R163.
 */
const PASTAS_DE_IMAGENS = /\/(escudos|camisas|ligas|trofeus|estadios|abertura)\/[^/?#]+$/;
export function arquivoLocalDaImagem(url: string, pasta: string): string | undefined {
  const caminho = new URL(url).pathname;
  const achado = PASTAS_DE_IMAGENS.exec(caminho);
  if (!achado) return undefined;
  const arquivo = join(pasta, achado[0]);
  return existsSync(arquivo) ? arquivo : undefined;
}

/** R14: todo teste também falha se o navegador mostrar um erro. */
export const test = base.extend<{
  pastaDeImagensLocais: string;
  imagensLocais: void;
  camadasDoSafari: void;
  semNovidade: void;
  semErrosNoNavegador: void;
}>({
  pastaDeImagensLocais: [process.env.IMAGENS_LOCAIS ?? "", { option: true }],
  imagensLocais: [
    async ({ context, pastaDeImagensLocais: pasta }, use) => {
      if (pasta) {
        await context.route(PASTAS_DE_IMAGENS, async (rota) => {
          const arquivo = arquivoLocalDaImagem(rota.request().url(), pasta);
          if (arquivo) await rota.fulfill({ path: arquivo });
          else await rota.fallback();
        });
      }
      await use();
    },
    { auto: true },
  ],
  camadasDoSafari: [
    async ({ page }, use) => {
      await page.addInitScript((css) => {
        document.addEventListener("DOMContentLoaded", () => {
          const estilo = document.createElement("style");
          estilo.textContent = css;
          document.head.appendChild(estilo);
        });
      }, CAMADAS_DO_SAFARI);
      await use();
    },
    { auto: true },
  ],
  // R192: o aviso da última novidade (pílula e cartão do Instagram) muda a abertura a cada atualização; os testes abrem
  // sem ele, como quem já fechou o aviso. Só o R192 liga de volta (`__SEM_NOVIDADE__ = false`).
  semNovidade: [
    async ({ page }, use) => {
      await page.addInitScript(() => { (window as unknown as { __SEM_NOVIDADE__: boolean }).__SEM_NOVIDADE__ = true; });
      await use();
    },
    { auto: true },
  ],
  semErrosNoNavegador: [
    async ({ page }, use) => {
      const erros: string[] = [];
      page.on("pageerror", (e) => erros.push(String(e)));
      page.on("console", (m) => {
        // Sem internet o navegador avisa que não alcançou a rede: isso é esperado.
        if (m.type() === "error" && !/ERR_INTERNET_DISCONNECTED|Failed to load resource/.test(m.text())) erros.push(m.text());
      });
      await use();
      expect(erros, "erros no navegador").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

export const botao = (page: Page, nome: string | RegExp) => page.getByRole("button", { name: nome }).first();
/**
 * Título do cartão do próximo jogo no painel do clube. Procurar só o texto "Próximo jogo" pega
 * também avisos como "Fulano está suspenso para o próximo jogo".
 */
export const cartaoDoProximoJogo = (page: Page) => page.getByRole("heading", { name: /^(Próximo jogo|Jogo de hoje)(,|$)/ });
export const voltar = (page: Page) => page.getByRole("button", { name: "Voltar", exact: true }).click();
export const aba = (page: Page, nome: string) => page.locator("nav").getByRole("button", { name: nome }).click();

/** Um minuto de jogo na partida ao vivo, em ms (como `INTERVALO_MS` em AoVivo.tsx): 2x, o padrão, e 1x. R128. */
export const MINUTO_2X = 650;
export const MINUTO_1X = 1300;

/**
 * Lesão no meu time (R129): a partida para no cartão "Fulano se machucou" até a escolha. Nos testes que fazem o relógio
 * andar, fica a escolha do auxiliar (a primeira da lista) e o jogo segue. Devolve se havia o cartão.
 */
export async function fecharLesao(page: Page): Promise<boolean> {
  const titulo = page.getByRole("dialog").getByRole("heading", { name: / se machucou$/ });
  if (!(await titulo.isVisible())) return false;
  await page.getByRole("dialog").locator(".item").first().click();
  await expect(titulo).toHaveCount(0);
  return true;
}

/** Faz o relógio do teste andar `ms`, de minuto em minuto de jogo, fechando o cartão de lesão quando ele aparece. */
export async function andar(page: Page, ms: number) {
  for (let resta = ms; resta > 0; resta -= MINUTO_2X) {
    await page.clock.runFor(Math.min(MINUTO_2X, resta));
    await fecharLesao(page);
  }
}

export async function abrirSite(page: Page) {
  await page.goto("./");
  await expect(page.getByRole("heading", { name: "Proffut" })).toBeVisible({ timeout: 20_000 });
}

/** Jogo novo até a página dos clubes do país (R94 e R96: nome, continente, país e clube). */
export async function escolherPaisNoJogoNovo(page: Page, pais: string | RegExp = "Brasil") {
  await botao(page, "Novo jogo").click();
  await page.getByLabel("Nome do técnico").fill("Teste");
  await page.getByRole("button", { name: "Próximo", exact: true }).click();
  await page.getByRole("button", { name: /América/ }).click();
  await page.getByRole("group", { name: "País" }).getByRole("button", { name: pais }).click();
}

export async function novoJogo(page: Page, { serie = "Série C", clube = "Ponte Preta" } = {}) {
  await abrirSite(page);
  await escolherPaisNoJogoNovo(page);
  await page.getByRole("tab", { name: serie }).click();
  await botao(page, new RegExp(clube)).click();
  await botao(page, /^Assumir (o|a) /).click();
  await pularTutorial(page);
  await expect(cartaoDoProximoJogo(page)).toBeVisible({ timeout: 20_000 });
}

/**
 * O jogo novo começa com o tutorial (R43): pula e espera o save guardar o jogo sem ele. O jogo salva 400 ms depois
 * da mudança; um teste que recarregasse antes disso veria o tutorial de novo.
 */
export async function pularTutorial(page: Page) {
  const pular = page.getByRole("dialog").getByRole("button", { name: "Pular" });
  // Quem começa na Europa, Ásia ou África espera antes a pré-simulação do mundo (R144).
  await pular.waitFor({ timeout: 100_000 });
  const desde = await agora(page);
  await pular.click();
  await expect
    .poll(
      () =>
        page.evaluate(
          (desde) =>
            new Promise<boolean>((ok, falha) => {
              const pedido = indexedDB.open("proffut");
              pedido.onerror = () => falha(pedido.error);
              pedido.onsuccess = () => {
                const banco = pedido.result;
                const saves = banco.transaction("saves", "readonly").objectStore("saves");
                const jogo = saves.get("jogo:auto");
                const resumo = saves.get("resumo:auto");
                resumo.onerror = jogo.onerror = () => falha(jogo.error ?? resumo.error);
                resumo.onsuccess = () => {
                  banco.close();
                  ok(!!jogo.result && !jogo.result.tutorial && !!resumo.result && Date.parse(resumo.result.salvoEm) > desde);
                };
              };
            }),
          desde,
        ),
      { timeout: 15_000, message: "o jogo não salvou sem o tutorial" },
    )
    .toBe(true);
}

/**
 * Abre a folha "Jogos salvos" da tela de abertura (R159), onde ficam a lista dos jogos, a lixeira de cada um e o
 * "Importar save". Sem jogo salvo não há folha (a abertura mostra o "Importar save" direto) e nada acontece.
 */
export async function abrirJogosSalvos(page: Page) {
  const folha = page.getByRole("dialog", { name: "Jogos salvos" });
  const botaoSalvos = page.getByRole("button", { name: /^Jogos salvos/ });
  const semJogos = page.locator(".inicio").getByRole("button", { name: "Importar save de arquivo" });
  await expect(folha.or(botaoSalvos).or(semJogos).first()).toBeVisible({ timeout: 20_000 });
  if (await botaoSalvos.isVisible()) {
    await botaoSalvos.click();
    await expect(folha).toBeVisible();
  }
}

/** O adversário no placar da partida: a coluna com o escudo que mostra o time titular dele. */
export const adversarioNoPlacar = (page: Page) =>
  page.locator(".placar .time").filter({ has: page.getByRole("button", { name: /^Ver o time titular d[oa] / }) });
export const nomeDoAdversario = async (page: Page) => (await adversarioNoPlacar(page).locator(".nome, span.corta").first().textContent())!.trim();

/** O nome do clube no topo da aba Clube: em cima ou, com o cartaz do jogo na tela, embaixo da data (R200). */
export const clubeNoTopo = (page: Page) => page.locator(".topo .clube-no-topo");

/** Data mostrada no topo do painel, ex.: "sáb, 04 abr 2026". */
export async function dataNoTopo(page: Page) {
  return (await page.locator(".topo .data-no-topo").first().textContent())?.trim();
}

/**
 * Depois do fim da partida, o Continuar. Num mata-mata que termina empatado (o mundo do jogo novo é sorteado: um jogo do
 * estadual pode dar nisso), antes vem a disputa de pênaltis do usuário (R165): começa, pula e então continua. Sem isso o
 * R21 esperava o Continuar até estourar o tempo (dez/2026).
 */
export async function continuarDepoisDoJogo(page: Page) {
  const continuar = page.getByRole("button", { name: "Continuar", exact: true });
  const disputa = page.getByRole("button", { name: "Começar a disputa" });
  await expect(continuar.or(disputa)).toBeVisible({ timeout: 15_000 });
  if (await disputa.isVisible()) {
    await disputa.click();
    await page.getByRole("button", { name: /^Pular a disputa/ }).click();
  }
  await continuar.click();
}

/** Vai para o próximo jogo e o joga até o fim. Devolve o placar ("1 x 0"). */
export async function jogarPartida(page: Page) {
  await botao(page, /Avançar|Ir para o jogo/).click();
  const comecar = botao(page, "Começar o jogo");
  const continuar = page.getByRole("button", { name: "Continuar", exact: true });
  await expect(comecar.or(continuar)).toBeVisible({ timeout: 15_000 });
  let placar = "";
  if (await comecar.isVisible()) {
    await comecar.click();
    await botao(page, "Ir ao fim").click();
    placar = ((await page.locator(".placar .gols").textContent()) ?? "").replace(/\s+/g, " ").trim();
    await continuarDepoisDoJogo(page);
  } else await continuar.click();
  await expect(cartaoDoProximoJogo(page)).toBeVisible({ timeout: 15_000 });
  return placar;
}

/** Avança até o dia do próximo jogo do meu time e para antes dele, no "Começar o jogo". */
export async function irParaOMeuJogo(page: Page) {
  const comecar = botao(page, "Começar o jogo");
  const continuar = page.getByRole("button", { name: "Continuar", exact: true });
  for (let i = 0; i < 4 && !(await comecar.isVisible()); i++) {
    await botao(page, /Avançar|Ir para o jogo/).click();
    await expect(comecar.or(continuar)).toBeVisible({ timeout: 15_000 });
    if (await continuar.isVisible()) await continuar.click();
  }
  await expect(comecar).toBeVisible();
}

/**
 * Abre um jogo do clube logo depois do estadual, no dia do primeiro jogo das séries (save montado pelo motor em
 * tests/saves/depois-dos-estaduais.ts): para os testes do calendário das séries, sem jogar o estadual de janeiro.
 */
export async function abrirDepoisDoEstadual(page: Page, clube: string) {
  const save = montarSave("depois-dos-estaduais", clube);
  await abrirSite(page);
  await page.locator('input[type="file"]').setInputFiles({ name: "save.json", mimeType: "application/json", buffer: Buffer.from(save) });
  await expect(cartaoDoProximoJogo(page)).toBeVisible({ timeout: 20_000 });
}

/**
 * Save montado pelo motor (`npx tsx tests/saves/<script>.ts <args>`), guardado durante a rodada de testes: o mesmo
 * save pedido por outro teste sai da pasta da rodada (`SAVES_DA_RODADA`, criada no playwright.config.ts a cada
 * execução) em vez de montar o mundo de novo. Pasta nova a cada rodada: nunca um save de uma versão antiga do jogo.
 */
export function montarSave(script: string, ...args: string[]): string {
  const pasta = process.env.SAVES_DA_RODADA;
  const arquivo = pasta ? join(pasta, [script, ...args].join("__") + ".json") : undefined;
  if (arquivo && existsSync(arquivo)) return readFileSync(arquivo, "utf8");
  const save = execFileSync("npx", ["tsx", `tests/saves/${script}.ts`, ...args], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (arquivo) {
    mkdirSync(pasta!, { recursive: true });
    const temporario = `${arquivo}.${process.pid}.tmp`;
    writeFileSync(temporario, save);
    renameSync(temporario, arquivo); // troca de uma vez: outro teste nunca lê um save pela metade
  }
  return save;
}

/** Relógio da página, para usar com `esperarSalvar`. */
export const agora = (page: Page) => page.evaluate(() => Date.now());

/**
 * Aparelho lento para gravar: cada gravação no IndexedDB avisa que terminou `ms` depois (como no GitHub, com o save
 * grande dos times novos). Vale também para a página depois de recarregar.
 */
export async function gravacaoLenta(page: Page, ms: number) {
  await page.addInitScript((ms) => {
    const original = Object.getOwnPropertyDescriptor(IDBTransaction.prototype, "oncomplete")!;
    Object.defineProperty(IDBTransaction.prototype, "oncomplete", {
      configurable: true,
      get(this: IDBTransaction) {
        return original.get!.call(this);
      },
      set(this: IDBTransaction, fn: ((this: IDBTransaction, ev: Event) => unknown) | null) {
        const transacao = this;
        const atrasado = fn && transacao.mode === "readwrite" ? (ev: Event) => setTimeout(() => fn.call(transacao, ev), ms) : fn;
        original.set!.call(transacao, atrasado);
      },
    });
  }, ms);
}

/** A hora marcada no registro do save automático (0 sem save). */
export const horaDoSave = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<number>((ok, falha) => {
        const pedido = indexedDB.open("proffut");
        pedido.onerror = () => falha(pedido.error);
        pedido.onsuccess = () => {
          const banco = pedido.result;
          const leitura = banco.transaction("saves", "readonly").objectStore("saves").get("resumo:auto");
          leitura.onerror = () => falha(leitura.error);
          leitura.onsuccess = () => {
            banco.close();
            ok(leitura.result ? Date.parse(leitura.result.salvoEm) : 0);
          };
        };
      }),
  );

/**
 * Espera o salvamento automático depois de `desde`: um save mais novo que isso e nenhum
 * outro nos 600 ms seguintes (o jogo salva 400 ms depois da última mudança).
 */
export async function esperarSalvar(page: Page, desde: number) {
  await expect
    .poll(
      () =>
        page.evaluate(
          (desde) =>
            new Promise<boolean>((ok, falha) => {
              const pedido = indexedDB.open("proffut");
              pedido.onerror = () => falha(pedido.error);
              pedido.onsuccess = () => {
                const banco = pedido.result;
                const leitura = banco.transaction("saves", "readonly").objectStore("saves").get("resumo:auto");
                leitura.onerror = () => falha(leitura.error);
                leitura.onsuccess = () => {
                  banco.close();
                  const salvoEm = leitura.result ? Date.parse(leitura.result.salvoEm) : 0;
                  ok(salvoEm > desde && Date.now() - salvoEm > 600);
                };
              };
            }),
          desde,
        ),
      { timeout: 15_000, message: "o jogo não salvou no aparelho" },
    )
    .toBe(true);
}

/**
 * Espera o save automático do aparelho ter uma mudança: `condicao` é uma expressão com `estado` (como em
 * `mexerNoSave`). Antes de recarregar a página para conferir uma mudança, é mais firme que `esperarSalvar`: o
 * salvamento de uma ação de antes (abrir a partida) pode chegar no meio e passar pelo da mudança (R48).
 */
export async function esperarNoSave(page: Page, condicao: string) {
  await expect
    .poll(
      () =>
        page.evaluate(
          (condicao) =>
            new Promise<boolean>((ok, falha) => {
              const pedido = indexedDB.open("proffut");
              pedido.onerror = () => falha(pedido.error);
              pedido.onsuccess = () => {
                const banco = pedido.result;
                const leitura = banco.transaction("saves", "readonly").objectStore("saves").get("jogo:auto");
                leitura.onerror = () => falha(leitura.error);
                leitura.onsuccess = () => {
                  banco.close();
                  ok(!!leitura.result && !!new Function("estado", `return (${condicao});`)(leitura.result));
                };
              };
            }),
          condicao,
        ),
      { timeout: 15_000, message: `o save do aparelho não ficou com: ${condicao}` },
    )
    .toBe(true);
}

/**
 * Muda o save automático direto no banco do aparelho, para montar uma situação (por exemplo, um
 * save de uma versão antiga), e abre o jogo de novo pelo "Continuar". `codigo` recebe `estado`.
 * Depois de uma ação que muda o jogo (avançar, abrir a partida), espere antes o salvamento dela
 * com `esperarSalvar`: ele chega 400 ms depois e desfaria a mudança (R49).
 */
export async function mexerNoSave(page: Page, codigo: string) {
  await esperarSalvar(page, (await agora(page)) - 60_000);
  await page.evaluate(
    (codigo) =>
      new Promise<void>((ok, falha) => {
        const pedido = indexedDB.open("proffut");
        pedido.onerror = () => falha(pedido.error);
        pedido.onsuccess = () => {
          const banco = pedido.result;
          const saves = banco.transaction("saves", "readwrite").objectStore("saves");
          const leitura = saves.get("jogo:auto");
          leitura.onerror = () => falha(leitura.error);
          leitura.onsuccess = () => {
            const estado = leitura.result;
            new Function("estado", codigo)(estado);
            const escrita = saves.put(estado, "jogo:auto");
            escrita.onsuccess = () => { banco.close(); ok(); };
            escrita.onerror = () => falha(escrita.error);
          };
        };
      }),
    codigo,
  );
  await page.reload();
  await page.getByRole("button", { name: /Continuar/ }).first().click();
  await expect(cartaoDoProximoJogo(page)).toBeVisible({ timeout: 20_000 });
}

/**
 * O elemento cabe inteiro na área visível do iPhone (não fica sob a barra do Safari)
 * e nada está por cima dele.
 */
export async function esperarInteiroNaTela(page: Page, alvo: Locator) {
  // Rola até o elemento ficar no meio da área com rolagem, quando dá. Parado na beirada, a rolagem em pixels
  // inteiros pode deixar uma fração de pixel de fora sem esconder nada (a altura do topo é fracionada).
  await alvo.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  const caixa = await alvo.boundingBox();
  const tela = page.viewportSize();
  expect(caixa, "o elemento não está na tela").not.toBeNull();
  expect(caixa!.y, "o elemento começa acima da tela").toBeGreaterThanOrEqual(0);
  expect(caixa!.y + caixa!.height, "o elemento termina abaixo da área visível").toBeLessThanOrEqual(tela!.height);
  const livre = await alvo.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const topo = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    return !!topo && (topo === el || el.contains(topo));
  });
  expect(livre, "algo está cobrindo o elemento").toBe(true);
}

export type Som =
  | { tipo: "tom"; hz: number; pico: number; grupo: number }
  | { tipo: "ruido"; pico: number; grupo: number }
  | { tipo: "voz"; texto: string; grupo: number };

/**
 * Anota cada som que o jogo toca: tons (apito, vaia), ruídos (torcida) e falas (narrador). `pico` é o
 * maior volume marcado nos ganhos por onde o som passa até a saída; `grupo` junta os sons que começaram
 * no mesmo instante (o mesmo lance).
 */
export async function escutarSons(page: Page) {
  await page.addInitScript(() => {
    type No = AudioNode & { __saidas?: AudioNode[] };
    type Param = AudioParam & { __pico?: number };
    const w = window as unknown as { __sons: unknown[] };
    w.__sons = [];
    let grupo = 0;
    let mesmoInstante = false;
    const grupoAtual = () => {
      if (!mesmoInstante) {
        grupo++;
        mesmoInstante = true;
        queueMicrotask(() => { mesmoInstante = false; });
      }
      return grupo;
    };
    // Por onde o som passa: cada ligação guarda o destino.
    const ligar = AudioNode.prototype.connect as (this: AudioNode, ...a: unknown[]) => unknown;
    AudioNode.prototype.connect = function (this: No, ...a: unknown[]) {
      if (a[0] instanceof AudioNode) (this.__saidas ??= []).push(a[0]);
      return ligar.apply(this, a);
    } as typeof AudioNode.prototype.connect;
    // Volume: o maior valor marcado em cada parâmetro (o envelope de cada som).
    for (const metodo of ["setValueAtTime", "linearRampToValueAtTime", "exponentialRampToValueAtTime"] as const) {
      const original = AudioParam.prototype[metodo];
      AudioParam.prototype[metodo] = function (this: Param, valor: number, tempo: number) {
        this.__pico = Math.max(this.__pico ?? 0, valor);
        return original.call(this, valor, tempo);
      };
    }
    const pico = (inicio: AudioNode) => {
      let maior = 0;
      const fila: No[] = [inicio];
      const vistos = new Set<AudioNode>();
      while (fila.length) {
        const no = fila.shift()!;
        if (vistos.has(no)) continue;
        vistos.add(no);
        fila.push(...(no.__saidas ?? []));
        if (no instanceof GainNode) maior = Math.max(maior, (no.gain as Param).__pico ?? 0);
      }
      return maior;
    };
    const tom = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (this: OscillatorNode, ...a: [number?]) {
      w.__sons.push({ tipo: "tom", hz: this.frequency.value, pico: pico(this), grupo: grupoAtual() });
      return tom.apply(this, a);
    };
    const ruido = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (this: AudioBufferSourceNode, ...a: [number?, number?, number?]) {
      w.__sons.push({ tipo: "ruido", pico: pico(this), grupo: grupoAtual() });
      return ruido.apply(this, a);
    };
    if (window.speechSynthesis) {
      const falar = window.speechSynthesis.speak.bind(window.speechSynthesis);
      window.speechSynthesis.speak = (u: SpeechSynthesisUtterance) => {
        if (u.text.trim()) w.__sons.push({ tipo: "voz", texto: u.text, grupo: grupoAtual() });
        try { falar(u); } catch { /* sem voz no navegador de teste */ }
      };
    }
  });
  return () => page.evaluate(() => (window as unknown as { __sons: Som[] }).__sons);
}

/** Mercado (R158): abre a folha dos filtros (botão de filtro ao lado da busca). */
export async function abrirFiltros(page: Page) {
  await page.getByRole("button", { name: /^Filtros/ }).click();
  await expect(page.getByRole("dialog").getByRole("heading", { name: "Filtros" })).toBeVisible();
}

/** Fecha a folha dos filtros pelo botão "Ver N jogadores". */
export async function fecharFiltros(page: Page) {
  const ver = page.getByRole("dialog").getByRole("button", { name: /^Ver .*jogador/ });
  await esperarInteiroNaTela(page, ver);
  await ver.click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}
