// Simulação de uma partida, minuto a minuto. A mesma rotina serve para o jogo
// assistido ao vivo (a tela chama `avancarMinuto` no ritmo do relógio) e para os
// jogos simulados de uma vez (`simularAteOFim`).
import {
  AVISO_PRESSAO, CHANCE_EVENTO, CONVERSAO, CONVERSAO_PENALTI, ESTATISTICAS, EXPOENTE_DISPUTA, EXPOENTE_POSSE, MANDO,
  BOLA_PARADA, MAX_SUBSTITUICOES, PESO_LANCE, PROB_AMARELO_FALTA, PROB_ASSISTENCIA, PROB_CABECEIO_ESCANTEIO,
  PROB_PENALTI_FALTA, PROB_VERMELHO_FALTA,
} from "./constantes";
import { FORMACOES, calcularSetores, disponivel, forcaEfetiva, type EmCampo, type Setores, type Vaga } from "./forca";
import { lanceDoMinuto, lanceInicial, type MinutoEmNumeros } from "./campo";
import { chanceNoMinuto, nomeDaLesao, riscoDeLesao, sortearLesao, type LesaoSorteada, type Risco } from "./lesoes";
import type { Rng } from "./rng";
import type { Clube, Estilo, EventoPartida, Jogador, Partida, Tatica } from "./tipos";
import {
  NOME_SITUACAO, confronto, energiaDaVaga, fatorDoEscanteio, fatoresDaTatica, ordemQueVale, perfilDoTime, resumoDaMudanca,
  taticaDoComputador, type PerfilDoTime,
} from "./taticas";

export interface Atuacao {
  jogadorId: number;
  vaga: Vaga;
}

export interface LadoVivo {
  clubeId: string;
  tatica: Tatica;
  /** Estilo escolhido antes do jogo (a IA volta para ele quando o placar permite). */
  estiloBase: Estilo;
  emCampo: Atuacao[];
  banco: number[];
  substituicoes: number;
  energia: Record<number, number>;
  amarelos: Record<number, number>;
  expulsos: number[];
  lesionados: number[];
  /** O tipo e o tempo de cada lesão do jogo (R197), e o risco com que ele estava no lance. Falta nas partidas de saves antigos. */
  lesoes?: Record<number, LesaoSorteada & { risco: Risco }>;
  jogaram: number[];
  gols: number;
  /** Moral do clube (0–100): vale de 0,95 a 1,05 em todos os setores. */
  moral: number;
  /** Controlado pelo usuário: a IA não mexe na tática nem faz trocas por cansaço. */
  controlado: boolean;
  /** Batedor de pênalti escolhido: cobra quando está em campo (e bate primeiro na disputa por pênaltis). */
  batedor?: number;
  /** Plano de jogo (R199): a tática escolhida, sem a ordem que vale agora, e o número da ordem que vale (ou nenhuma). */
  taticaBase?: Tatica;
  ordemDoPlano?: number;
  /** O usuário mudou a tática enquanto uma ordem valia: o plano fica desligado até o fim do jogo. */
  semPlano?: boolean;
}

/** Números de um lado para a tela de estatísticas (cartões saem do `LadoVivo`). */
export interface EstatisticasLado {
  ataques: number;
  ataquesPerigosos: number;
  /** Posse de bola somada minuto a minuto (cada minuto vale 1, dividido entre os dois lados). */
  posse: number;
  chutesNoGol: number;
  /** Chutes para fora ou bloqueados pela defesa. */
  chutesFora: number;
  escanteios: number;
}

export interface Estatisticas {
  lados: [EstatisticasLado, EstatisticasLado];
  /** Ataques perigosos de cada lado em cada minuto jogado (a pressão dos últimos minutos). */
  perigososPorMinuto: [number, number][];
  /** Sorteios só das estatísticas: separados para não mudar placar nem lances. */
  rng: Rng;
}

/** O que acontece com a bola no campo 2D (R60). */
export type AcaoDoCampo =
  | "inicio" | "segura" | "posse" | "ataque" | "perigo" | "chute" | "defesa" | "gol" | "escanteio" | "falta"
  | "falta-perigosa" | "penalti" | "penalti-perdido" | "amarelo" | "vermelho" | "intervalo" | "fim";

/** Um minuto no campo 2D: onde a bola andou, qual time está com ela e o que aconteceu. */
export interface LanceDoCampo {
  /** Conta os minutos jogados (muda a cada minuto). */
  n: number;
  /** Time com a bola: a sombra no campo é dele. */
  lado: 0 | 1;
  /** Time do rótulo: quem fez o lance (no cartão, quem fez a falta). */
  quem: 0 | 1;
  acao: AcaoDoCampo;
  /** Caminho da bola no minuto: x de 0 (gol do mandante) a 100 (gol do visitante), y de 0 (em cima) a 100. */
  caminho: [number, number][];
  /** Até onde vai a sombra do time com a bola, em x (do gol dele até aqui). */
  frente: number;
  /** Quem aparece no lance: quem chutou, fez o gol, levou o cartão ou está com a bola. */
  jogadorId?: number;
}

export interface CampoAoVivo {
  lance: LanceDoCampo;
  /** Sorteios só do campo: separados para não mudar placar, lances nem estatísticas. */
  rng: Rng;
}

/** O lance principal do minuto, para o campo: quem atacou e de que jeito (o resto vem da narração). */
export interface FocoDoMinuto {
  lado: 0 | 1;
  tipo: keyof typeof PESO_LANCE | "cobranca";
}

export interface PartidaViva {
  partidaId: string;
  lados: [LadoVivo, LadoVivo];
  tempo: 1 | 2;
  minuto: number;
  acrescimo: [number, number];
  intervalo: boolean;
  terminada: boolean;
  /** Narração completa (só na memória; o save guarda só gols, cartões e lesões). */
  narracao: EventoPartida[];
  /** Avisos para o usuário (ex.: lesão no time dele). */
  avisos: string[];
  /** Campo neutro: ninguém tem a vantagem de jogar em casa. */
  neutro?: boolean;
  /** Pênalti marcado esperando a cobrança, que sai no minuto seguinte (lado que vai cobrar). */
  penaltiPendente?: 0 | 1;
  /**
   * Ataques, posse, chutes e escanteios, também só na memória. Só na partida do usuário: as outras não
   * aparecem na tela, e sem elas o resto do dia simula mais rápido.
   */
  estatisticas?: Estatisticas;
  /** O campo 2D (R60), também só na partida do usuário e só na memória. */
  campo?: CampoAoVivo;
  /**
   * Lesão no time do usuário (R129): o auxiliar já pôs um reserva (`entrou`) no lugar de quem se machucou, e a tela para
   * o jogo para o usuário confirmar ou escolher outro do banco (`trocarQuemEntrou`). Só na memória.
   */
  lesaoNoMeuTime?: { lado: 0 | 1; machucado: number; entrou: number; minuto: number };
  /**
   * A disputa por pênaltis que o usuário viu, com a ordem dele (`disputaDoUsuario` em jogo.ts): o resultado registrado
   * é este. Só na memória.
   */
  disputa?: DisputaDePenaltis;
  rng: Rng;
}

type Jogadores = Record<number, Jogador>;

// ---- montagem -------------------------------------------------------------------

/**
 * Garante uma escalação válida: troca quem está lesionado/suspenso (ou fora do elenco) pelo melhor substituto. `elenco`:
 * quem pode jogar (o elenco do clube ou os convocados da seleção; nas seleções, a suspensão dos clubes não conta).
 */
export function escalacaoValida(clube: Clube, jogadores: Jogadores, elenco: Jogador[]): { emCampo: Atuacao[]; banco: number[] } {
  const vagas = FORMACOES[clube.tatica.formacao];
  const usados = new Set<number>();
  const emCampo: Atuacao[] = [];
  const doElenco = new Set(elenco.map((j) => j.id));
  const selecao = clube.serie === "selecao";
  const apto = (j: Jogador) => disponivel(j, selecao);
  vagas.forEach((vaga, i) => {
    const id = clube.escalacao.titulares[i];
    const j = id != null ? jogadores[id] : undefined;
    if (j && doElenco.has(j.id) && apto(j) && !usados.has(j.id)) {
      emCampo.push({ jogadorId: j.id, vaga });
      usados.add(j.id);
    } else {
      emCampo.push({ jogadorId: -1, vaga });
    }
  });
  // Preenche as vagas vazias com o melhor disponível para cada uma.
  for (const atuacao of emCampo) {
    if (atuacao.jogadorId !== -1) continue;
    let melhor: Jogador | undefined;
    let nota = -1;
    for (const j of elenco) {
      if (usados.has(j.id) || !apto(j)) continue;
      const n = forcaEfetiva(j, atuacao.vaga, j.energia, clube.tatica.jogadas);
      if (n > nota) { nota = n; melhor = j; }
    }
    if (melhor) { atuacao.jogadorId = melhor.id; usados.add(melhor.id); }
  }
  const banco = clube.escalacao.reservas.filter((id) => {
    const j = jogadores[id];
    return j && doElenco.has(id) && apto(j) && !usados.has(id);
  });
  if (banco.length < 7) {
    const extras = elenco
      .filter((j) => apto(j) && !usados.has(j.id) && !banco.includes(j.id))
      .sort((a, b) => b.forca - a.forca);
    for (const j of extras) {
      if (banco.length >= 7) break;
      if (j.posicao === "G" && banco.some((id) => jogadores[id].posicao === "G")) continue;
      banco.push(j.id);
    }
  }
  return { emCampo: emCampo.filter((a) => a.jogadorId !== -1), banco: banco.slice(0, 7) };
}

export function montarLado(clube: Clube, jogadores: Jogadores, elenco: Jogador[], controlado: boolean): LadoVivo {
  const { emCampo, banco } = escalacaoValida(clube, jogadores, elenco);
  const energia: Record<number, number> = {};
  for (const a of emCampo) energia[a.jogadorId] = jogadores[a.jogadorId].energia;
  for (const id of banco) energia[id] = jogadores[id].energia;
  return {
    clubeId: clube.id,
    tatica: controlado ? { ...clube.tatica } : taticaDoComputador(clube),
    estiloBase: clube.tatica.estilo,
    emCampo,
    banco,
    substituicoes: 0,
    energia,
    amarelos: {},
    expulsos: [],
    lesionados: [],
    lesoes: {},
    jogaram: emCampo.map((a) => a.jogadorId),
    gols: 0,
    moral: clube.moral,
    controlado,
    batedor: clube.batedor,
  };
}

/** `rngEstatisticas` e `rngCampo` ligam as estatísticas e o campo 2D da partida (só a do usuário precisa deles). */
export function iniciarPartida(partida: Partida, mandante: LadoVivo, visitante: LadoVivo, rng: Rng, rngEstatisticas?: Rng, rngCampo?: Rng): PartidaViva {
  const zerado = (): EstatisticasLado => ({ ataques: 0, ataquesPerigosos: 0, posse: 0, chutesNoGol: 0, chutesFora: 0, escanteios: 0 });
  return {
    partidaId: partida.id,
    lados: [mandante, visitante],
    tempo: 1,
    minuto: 0,
    acrescimo: [rng.int(0, 3), rng.int(2, 6)],
    intervalo: false,
    terminada: false,
    narracao: [],
    avisos: [],
    neutro: partida.neutro,
    estatisticas: rngEstatisticas ? { lados: [zerado(), zerado()], perigososPorMinuto: [], rng: rngEstatisticas } : undefined,
    campo: rngCampo ? { lance: lanceInicial(), rng: rngCampo } : undefined,
    rng,
  };
}

// ---- cálculo de forças ------------------------------------------------------------

function setoresDoLado(lado: LadoVivo, jogadores: Jogadores, mandante: boolean): Setores {
  const emCampo: EmCampo[] = lado.emCampo.map((a) => ({ jogador: jogadores[a.jogadorId], vaga: a.vaga, energia: lado.energia[a.jogadorId] }));
  const s = calcularSetores(emCampo, lado.tatica.jogadas, lado.tatica.funcoes);
  const f = fatoresDaTatica(lado.tatica);
  const moral = 0.95 + 0.1 * (lado.moral / 100);
  s.defesa *= f.defesa * (mandante ? MANDO.defesa : 1) * moral;
  s.meio *= f.meio * (mandante ? MANDO.meio : 1) * moral;
  s.ataque *= f.ataque * (mandante ? MANDO.ataque : 1) * moral;
  return s;
}

export function perfilDoLado(lado: LadoVivo, jogadores: Jogadores): PerfilDoTime {
  return perfilDoTime(lado.tatica, lado.emCampo.map((a) => ({ jogador: jogadores[a.jogadorId], pos: a.vaga.pos })));
}

/** Os setores dos dois lados no minuto, com as táticas que se enfrentam (R199). */
function setoresDoMinuto(pv: PartidaViva, jogadores: Jogadores): [Setores, Setores] {
  const [m, v] = pv.lados;
  const sM = setoresDoLado(m, jogadores, !pv.neutro);
  const sV = setoresDoLado(v, jogadores, false);
  const { fatores } = confronto(perfilDoLado(m, jogadores), perfilDoLado(v, jogadores));
  for (const [s, f] of [[sM, fatores[0]], [sV, fatores[1]]] as const) {
    s.defesa *= f.defesa;
    s.meio *= f.meio;
    s.ataque *= f.ataque;
  }
  return [sM, sV];
}

function disputa(a: number, b: number, expoente = EXPOENTE_DISPUTA): number {
  const pa = Math.pow(Math.max(1, a), expoente);
  const pb = Math.pow(Math.max(1, b), expoente);
  return pa / (pa + pb);
}

// ---- narração ---------------------------------------------------------------------

export function formatarMinuto(pv: Pick<PartidaViva, "tempo" | "minuto">): string {
  if (pv.tempo === 1 && pv.minuto > 45) return `45+${pv.minuto - 45}`;
  if (pv.tempo === 2 && pv.minuto > 90) return `90+${pv.minuto - 90}`;
  return String(pv.minuto);
}

function registrar(pv: PartidaViva, evento: Omit<EventoPartida, "min">) {
  pv.narracao.push({ min: formatarMinuto(pv), ...evento });
}

const TEXTO_PERDEU = [
  "{j} finaliza e a bola passa raspando a trave!",
  "{j} chuta forte, mas manda por cima do gol.",
  "{j} tenta de longe e assusta o goleiro.",
  "{j} perde uma chance incrível na cara do gol!",
  "Bola na trave! {j} quase marca.",
  "{j} chuta cruzado e a bola sai pela linha de fundo.",
];
const TEXTO_DEFESA = [
  "Que defesa de {g}! Tirou o chute de {j} no ângulo.",
  "{g} espalma o chute de {j} para escanteio.",
  "{g} sai bem e abafa a jogada de {j}.",
  "{j} bate colocado, mas {g} segura firme.",
];
const TEXTO_GOL = [
  "GOOOL! {j} balança a rede!",
  "GOL! {j} não perdoa e marca!",
  "É GOL! {j} bate na saída do goleiro!",
  "GOLAÇO de {j}! Que pintura!",
];

const TEXTO_ESCANTEIO = [
  "Escanteio. A zaga afasta de cabeça.",
  "Cobrança de escanteio fechada, o goleiro sai e segura.",
  "Escanteio curto, a jogada não dá em nada.",
];
const TEXTO_FALTA = [
  "Falta de {a} em {v}.",
  "{a} chega atrasado e derruba {v}. Falta.",
  "{v} sofre falta de {a} no meio-campo.",
];

function texto(rng: Rng, modelos: string[], dados: Record<string, string>): string {
  return rng.escolher(modelos).replace(/\{(\w)\}/g, (_, k: string) => dados[k] ?? "");
}

// ---- estatísticas ----------------------------------------------------------------------

function contarAtaque(e: Estatisticas | undefined, i: 0 | 1, perigoso: boolean) {
  if (!e) return;
  e.lados[i].ataques++;
  if (!perigoso) return;
  e.lados[i].ataquesPerigosos++;
  const minuto = e.perigososPorMinuto[e.perigososPorMinuto.length - 1];
  if (minuto) minuto[i]++;
}

function contarChute(e: Estatisticas | undefined, i: 0 | 1, noGol: boolean) {
  if (!e) return;
  if (noGol) e.lados[i].chutesNoGol++;
  else e.lados[i].chutesFora++;
}

/**
 * O resto do minuto para as estatísticas: a posse de bola e os ataques que não viram lance narrado (bola
 * rondando a área, chute travado, escanteio afastado). Usa as forças do jogo, mas com sorteios próprios:
 * placar e lances continuam os mesmos.
 */
function estatisticasDoMinuto(e: Estatisticas, setores: [Setores, Setores]) {
  const { lados, rng } = e;
  const posse = Math.min(0.85, Math.max(0.15, disputa(setores[0].meio, setores[1].meio, 2) + rng.normal(0, ESTATISTICAS.variacaoPosse)));
  lados[0].posse += posse;
  lados[1].posse += 1 - posse;
  for (let n = rng.int(0, ESTATISTICAS.ataquesPorMinuto); n > 0; n--) {
    const i: 0 | 1 = rng.chance(posse) ? 0 : 1;
    const forca = disputa(setores[i].ataque, setores[1 - i].defesa);
    const perigoso = rng.chance(ESTATISTICAS.perigo.base + ESTATISTICAS.perigo.peso * forca);
    contarAtaque(e, i, perigoso);
    if (!perigoso) continue;
    if (rng.chance(ESTATISTICAS.chute)) contarChute(e, i, rng.chance(ESTATISTICAS.noGol.base + ESTATISTICAS.noGol.peso * forca));
    else if (rng.chance(ESTATISTICAS.escanteio)) lados[i].escanteios++;
  }
}

/** Posse de bola em porcentagem (mandante, visitante); meio a meio antes de a bola rolar. */
export function posseDeBola(e: Estatisticas): [number, number] {
  const [m, v] = e.lados;
  const total = m.posse + v.posse;
  const casa = total > 0 ? Math.round((m.posse / total) * 100) : 50;
  return [casa, 100 - casa];
}

/** Cartões de um lado: amarelos (o segundo amarelo também conta) e vermelhos (direto ou pelo segundo amarelo). */
export function cartoes(lado: LadoVivo): { amarelos: number; vermelhos: number } {
  return { amarelos: Object.values(lado.amarelos).reduce((a, b) => a + b, 0), vermelhos: lado.expulsos.length };
}

/** Ataques perigosos de cada lado nos últimos 15 minutos jogados (mandante, visitante). */
export function pressaoRecente(e: Estatisticas): [number, number] {
  return e.perigososPorMinuto
    .slice(-AVISO_PRESSAO.minutos)
    .reduce<[number, number]>(([a, b], [x, y]) => [a + x, b + y], [0, 0]);
}

/**
 * O adversário domina os últimos 15 minutos? Devolve os ataques perigosos dele e os do lado pedido, para o
 * aviso na partida, ou null. Liga e desliga com folga (`AVISO_PRESSAO`), para não piscar a cada minuto.
 */
export function sobPressao(e: Estatisticas, lado: 0 | 1): { deles: number; nossos: number } | null {
  const lista = e.perigososPorMinuto;
  const outro = lado === 0 ? 1 : 0;
  let nossos = 0;
  let deles = 0;
  let ligado = false;
  lista.forEach((minuto, i) => {
    nossos += minuto[lado];
    deles += minuto[outro];
    const saiu = lista[i - AVISO_PRESSAO.minutos];
    if (saiu) {
      nossos -= saiu[lado];
      deles -= saiu[outro];
    }
    const liga = deles >= AVISO_PRESSAO.liga && deles >= AVISO_PRESSAO.proporcao * nossos;
    const desliga = deles < AVISO_PRESSAO.desliga || deles < AVISO_PRESSAO.proporcaoDesliga * nossos;
    ligado = liga || (ligado && !desliga);
  });
  return ligado ? { deles, nossos } : null;
}

// ---- lances -------------------------------------------------------------------------

function escolherFinalizador(rng: Rng, lado: LadoVivo, jogadores: Jogadores, cabeceio: boolean): Jogador {
  return jogadores[
    rng.escolherPeso(lado.emCampo, (a) => {
      const j = jogadores[a.jogadorId];
      const peso = cabeceio
        ? { G: 0, L: 0.5, Z: 2.5, M: 1, A: 3 }[a.vaga.pos] * (j.caracteristicas.includes("CAB") ? 2.5 : 1)
        : { G: 0, L: 0.6, Z: 0.35, M: 2, A: 3.5 }[a.vaga.pos] * (j.caracteristicas.includes("FIN") ? 1.5 : 1);
      return peso * j.forca * pesoDoFinalizador(lado.tatica, a.vaga.pos);
    }).jogadorId
  ];
}

function escolherAssistente(rng: Rng, lado: LadoVivo, jogadores: Jogadores, autorId: number, cabeceio: boolean): Jogador | undefined {
  const candidatos = lado.emCampo.filter((a) => a.jogadorId !== autorId && a.vaga.pos !== "G");
  if (!candidatos.length) return undefined;
  return jogadores[
    rng.escolherPeso(candidatos, (a) => {
      const j = jogadores[a.jogadorId];
      let peso = { G: 0, L: 1.2, Z: 0.3, M: 2.5, A: 1.5 }[a.vaga.pos];
      if (j.caracteristicas.includes("PAS") || j.caracteristicas.includes("ARM")) peso *= 1.8;
      if (cabeceio && j.caracteristicas.includes("CRU")) peso *= 2.5;
      return peso;
    }).jogadorId
  ];
}

function goleiroDe(lado: LadoVivo, jogadores: Jogadores): Jogador | undefined {
  const a = lado.emCampo.find((x) => x.vaga.pos === "G") ?? lado.emCampo[0];
  return a ? jogadores[a.jogadorId] : undefined;
}

function marcarGol(pv: PartidaViva, iLado: 0 | 1, autor: Jogador, assistente: Jogador | undefined, tipo: "gol" | "gol-penalti", textoGol: string) {
  const lado = pv.lados[iLado];
  lado.gols++;
  registrar(pv, {
    tipo,
    lado: iLado,
    jogador: autor.id,
    outro: assistente?.id,
    texto: assistente && tipo === "gol" ? `${textoGol} Passe de ${assistente.nome}.` : textoGol,
  });
}

function finalizacao(pv: PartidaViva, iAtk: 0 | 1, atk: Setores, def: Setores, jogadores: Jogadores, fator: number, cabeceio: boolean) {
  const { rng } = pv;
  const ataque = pv.lados[iAtk];
  const defesa = pv.lados[iAtk === 0 ? 1 : 0];
  if (!ataque.emCampo.length) return;
  const autor = escolherFinalizador(rng, ataque, jogadores, cabeceio);
  const goleiro = goleiroDe(defesa, jogadores);
  let p = CONVERSAO * fator * disputa(atk.ataque, def.defesa);
  if (autor.caracteristicas.includes(cabeceio ? "CAB" : "FIN")) p *= 1.12;
  if (goleiro?.caracteristicas.includes("REF")) p *= 0.94;
  if (goleiro?.caracteristicas.includes("COL")) p *= 0.96;
  if (cabeceio && goleiro?.caracteristicas.includes("SAI")) p *= 0.92;
  if (rng.chance(p)) {
    const assistente = rng.chance(PROB_ASSISTENCIA) ? escolherAssistente(rng, ataque, jogadores, autor.id, cabeceio) : undefined;
    const t = cabeceio ? `GOL DE CABEÇA! ${autor.nome} sobe mais que todo mundo!` : texto(rng, TEXTO_GOL, { j: autor.nome });
    contarChute(pv.estatisticas, iAtk, true);
    marcarGol(pv, iAtk, autor, assistente, "gol", t);
  } else if (goleiro && rng.chance(0.45)) {
    contarChute(pv.estatisticas, iAtk, true);
    registrar(pv, { tipo: "defesa", lado: iAtk, jogador: autor.id, texto: texto(rng, TEXTO_DEFESA, { g: goleiro.nome, j: autor.nome }) });
  } else {
    contarChute(pv.estatisticas, iAtk, false);
    registrar(pv, { tipo: "chance", lado: iAtk, jogador: autor.id, texto: texto(rng, TEXTO_PERDEU, { j: autor.nome }) });
  }
}

function cobrarPenalti(pv: PartidaViva, iAtk: 0 | 1, jogadores: Jogadores) {
  const { rng } = pv;
  const ataque = pv.lados[iAtk];
  const defesa = pv.lados[iAtk === 0 ? 1 : 0];
  const cobrador = cobradores(ataque, jogadores)[0];
  if (!cobrador) return;
  const goleiro = goleiroDe(defesa, jogadores);
  let p = CONVERSAO_PENALTI;
  if (cobrador.caracteristicas.includes("FIN")) p += 0.05;
  if (goleiro?.caracteristicas.includes("PEN")) p -= 0.12;
  registrar(pv, { tipo: "chance", lado: iAtk, texto: `${cobrador.nome} ajeita a bola na marca do pênalti...` });
  if (rng.chance(p)) {
    contarChute(pv.estatisticas, iAtk, true);
    marcarGol(pv, iAtk, cobrador, undefined, "gol-penalti", `GOL! ${cobrador.nome} cobra com categoria e converte o pênalti.`);
  } else {
    const defendeu = !!goleiro && rng.chance(0.6);
    contarChute(pv.estatisticas, iAtk, defendeu);
    const t = defendeu ? `${goleiro.nome} pega o pênalti de ${cobrador.nome}!` : `${cobrador.nome} cobra mal e manda para fora!`;
    registrar(pv, { tipo: "penalti-perdido", lado: iAtk, jogador: cobrador.id, texto: t });
  }
}

/** Quanto o jogador serve para bater pênalti (o jogo escolhe pela maior nota). */
export function notaCobrador(j: Jogador): number {
  return j.forca + (j.caracteristicas.includes("FIN") ? 15 : 0) + ({ G: -60, L: 0, Z: -5, M: 5, A: 10 }[j.posicao]);
}

/** Quem está em campo, na ordem de cobrança: o batedor escolhido primeiro (se estiver em campo), depois pela nota. */
export function cobradores(lado: LadoVivo, jogadores: Jogadores): Jogador[] {
  return lado.emCampo
    .map((a) => jogadores[a.jogadorId])
    .sort((a, b) => Number(b.id === lado.batedor) - Number(a.id === lado.batedor) || notaCobrador(b) - notaCobrador(a));
}

function expulsar(pv: PartidaViva, iLado: 0 | 1, jogador: Jogador) {
  const lado = pv.lados[iLado];
  lado.emCampo = lado.emCampo.filter((a) => a.jogadorId !== jogador.id);
  lado.expulsos.push(jogador.id);
}

function falta(pv: PartidaViva, iAtk: 0 | 1, atk: Setores, def: Setores, jogadores: Jogadores) {
  const { rng } = pv;
  const iDef = iAtk === 0 ? 1 : 0;
  const defesa = pv.lados[iDef];
  if (!defesa.emCampo.length) return;
  const autor = jogadores[
    rng.escolherPeso(defesa.emCampo, (a) => ({ G: 0.1, L: 1.2, Z: 1.5, M: 1.3, A: 0.6 })[a.vaga.pos]).jogadorId
  ];
  const pressao = fatoresDaTatica(defesa.tatica).faltas;

  if (rng.chance(PROB_VERMELHO_FALTA * pressao)) {
    registrar(pv, { tipo: "vermelho", lado: iDef, jogador: autor.id, texto: `CARTÃO VERMELHO! ${autor.nome} entra duro e é expulso!` });
    expulsar(pv, iDef, autor);
  } else if (rng.chance(PROB_AMARELO_FALTA * pressao)) {
    defesa.amarelos[autor.id] = (defesa.amarelos[autor.id] ?? 0) + 1;
    if (defesa.amarelos[autor.id] >= 2) {
      registrar(pv, { tipo: "vermelho", lado: iDef, jogador: autor.id, texto: `Segundo amarelo para ${autor.nome}! Está expulso.` });
      expulsar(pv, iDef, autor);
    } else {
      registrar(pv, { tipo: "amarelo", lado: iDef, jogador: autor.id, texto: `Cartão amarelo para ${autor.nome}.` });
    }
  }

  const narrar = rng.chance(0.3);
  if (rng.chance(PROB_PENALTI_FALTA)) {
    // Marcado agora, cobrado no minuto seguinte (dá tempo de o narrador gritar e a torcida reagir).
    contarAtaque(pv.estatisticas, iAtk, true);
    registrar(pv, { tipo: "penalti", lado: iAtk, jogador: autor.id, texto: `PÊNALTI! ${autor.nome} derruba o adversário dentro da área.` });
    pv.penaltiPendente = iAtk;
  } else {
    const comCartao = pv.narracao.some((e) => e.min === formatarMinuto(pv) && (e.tipo === "amarelo" || e.tipo === "vermelho"));
    if (narrar && !comCartao && pv.lados[iAtk].emCampo.length) {
      const vitima = jogadores[rng.escolher(pv.lados[iAtk].emCampo).jogadorId];
      registrar(pv, { tipo: "lance", lado: iDef, jogador: autor.id, texto: texto(rng, TEXTO_FALTA, { a: autor.nome, v: vitima.nome }) });
    }
    if (rng.chance(0.14)) {
      contarAtaque(pv.estatisticas, iAtk, true);
      registrar(pv, { tipo: "chance", lado: iAtk, texto: "Falta perigosa na entrada da área..." });
      finalizacao(pv, iAtk, atk, def, jogadores, 0.45, false);
    } else {
      contarAtaque(pv.estatisticas, iAtk, false);
    }
  }
}

// ---- trocas e IA -------------------------------------------------------------------

export function substituir(pv: PartidaViva, iLado: 0 | 1, saiId: number, entraId: number, jogadores: Jogadores): string | null {
  const lado = pv.lados[iLado];
  if (pv.terminada) return "A partida já terminou.";
  if (lado.substituicoes >= MAX_SUBSTITUICOES) return "Todas as substituições já foram feitas.";
  const atuacao = lado.emCampo.find((a) => a.jogadorId === saiId);
  if (!atuacao) return "Esse jogador não está em campo.";
  if (!lado.banco.includes(entraId)) return "Esse jogador não está no banco.";
  atuacao.jogadorId = entraId;
  lado.banco = lado.banco.filter((id) => id !== entraId);
  lado.substituicoes++;
  if (!lado.jogaram.includes(entraId)) lado.jogaram.push(entraId);
  registrar(pv, {
    tipo: "substituicao",
    lado: iLado,
    jogador: entraId,
    outro: saiId,
    texto: `Substituição: entra ${jogadores[entraId].nome}, sai ${jogadores[saiId].nome}.`,
  });
  return null;
}

/**
 * Lesão no time do usuário (R129): troca quem o auxiliar pôs em campo por outro do banco, no mesmo minuto. Não gasta outra
 * substituição; quem tinha entrado volta para o banco e a narração da troca passa a citar o escolhido.
 */
export function trocarQuemEntrou(pv: PartidaViva, novoId: number, jogadores: Jogadores): string | null {
  const l = pv.lesaoNoMeuTime;
  if (!l) return "Não há lesão esperando a troca.";
  const lado = pv.lados[l.lado];
  if (novoId === l.entrou) { pv.lesaoNoMeuTime = undefined; return null; }
  const atuacao = lado.emCampo.find((a) => a.jogadorId === l.entrou);
  if (!atuacao) return "Quem entrou já não está em campo.";
  if (!lado.banco.includes(novoId)) return "Esse jogador não está no banco.";
  atuacao.jogadorId = novoId;
  lado.banco = lado.banco.map((id) => (id === novoId ? l.entrou : id));
  lado.jogaram = lado.jogaram.filter((id) => id !== l.entrou);
  if (!lado.jogaram.includes(novoId)) lado.jogaram.push(novoId);
  const evento = [...pv.narracao].reverse().find((e) => e.tipo === "substituicao" && e.jogador === l.entrou && e.outro === l.machucado);
  if (evento) {
    evento.jogador = novoId;
    evento.texto = `Substituição: entra ${jogadores[novoId].nome}, sai ${jogadores[l.machucado].nome}.`;
  }
  pv.lesaoNoMeuTime = undefined;
  return null;
}

/** Muda a tática; se a formação mudar, redistribui quem está em campo pelas novas vagas. */
export function mudarTatica(pv: PartidaViva, iLado: 0 | 1, tatica: Tatica, jogadores: Jogadores) {
  const lado = pv.lados[iLado];
  const mudouFormacao = tatica.formacao !== lado.tatica.formacao;
  // Com uma ordem do plano valendo, a mudança do usuário manda até o fim do jogo (R199).
  if (lado.ordemDoPlano !== undefined && lado.ordemDoPlano >= 0) lado.semPlano = true;
  lado.ordemDoPlano = undefined;
  lado.taticaBase = undefined;
  lado.tatica = { ...tatica };
  lado.estiloBase = tatica.estilo;
  if (mudouFormacao) {
    lado.emCampo = redistribuir(lado.emCampo.map((a) => a.jogadorId), tatica, lado.energia, jogadores);
  }
}

export function redistribuir(ids: number[], tatica: Tatica, energia: Record<number, number>, jogadores: Jogadores): Atuacao[] {
  const vagas = FORMACOES[tatica.formacao];
  const pares: { v: number; id: number; nota: number }[] = [];
  vagas.forEach((vaga, v) => {
    for (const id of ids) pares.push({ v, id, nota: forcaEfetiva(jogadores[id], vaga, energia[id] ?? 100, tatica.jogadas) });
  });
  pares.sort((a, b) => b.nota - a.nota);
  const vagaDe = new Map<number, number>();
  const ocupadas = new Set<number>();
  // Goleiro primeiro: quem é goleiro fica no gol.
  const goleiro = ids.find((id) => jogadores[id].posicao === "G");
  if (goleiro != null) { vagaDe.set(goleiro, 0); ocupadas.add(0); }
  for (const p of pares) {
    if (ocupadas.has(p.v) || vagaDe.has(p.id)) continue;
    vagaDe.set(p.id, p.v);
    ocupadas.add(p.v);
  }
  return ids.filter((id) => vagaDe.has(id)).map((id) => ({ jogadorId: id, vaga: vagas[vagaDe.get(id)!] }));
}

function melhorReserva(lado: LadoVivo, vaga: Vaga, jogadores: Jogadores): number | undefined {
  let melhor: number | undefined;
  let nota = -1;
  for (const id of lado.banco) {
    const n = forcaEfetiva(jogadores[id], vaga, lado.energia[id] ?? 100, lado.tatica.jogadas);
    if (n > nota) { nota = n; melhor = id; }
  }
  return melhor;
}

function trocasDaIa(pv: PartidaViva, iLado: 0 | 1, jogadores: Jogadores, maximo: number) {
  const lado = pv.lados[iLado];
  const cansados = lado.emCampo
    .filter((a) => a.vaga.pos !== "G" && lado.energia[a.jogadorId] < 62)
    .sort((a, b) => lado.energia[a.jogadorId] - lado.energia[b.jogadorId]);
  let feitas = 0;
  for (const a of cansados) {
    if (feitas >= maximo || lado.substituicoes >= MAX_SUBSTITUICOES) break;
    const entra = melhorReserva(lado, a.vaga, jogadores);
    if (entra == null) break;
    const atual = forcaEfetiva(jogadores[a.jogadorId], a.vaga, lado.energia[a.jogadorId], lado.tatica.jogadas);
    const novo = forcaEfetiva(jogadores[entra], a.vaga, lado.energia[entra] ?? 100, lado.tatica.jogadas);
    if (novo > atual * 1.04) {
      substituir(pv, iLado, a.jogadorId, entra, jogadores);
      feitas++;
    }
  }
}

function taticaDaIa(pv: PartidaViva, iLado: 0 | 1) {
  const lado = pv.lados[iLado];
  const saldo = lado.gols - pv.lados[iLado === 0 ? 1 : 0].gols;
  const minuto = pv.tempo === 2 ? pv.minuto : 0;
  let estilo: Estilo = lado.estiloBase;
  if (minuto >= 85 && saldo < 0) estilo = "ataque-total";
  else if (minuto >= 70 && saldo < 0) estilo = "ofensivo";
  else if (minuto >= 80 && saldo > 0) estilo = "defensivo";
  lado.tatica.estilo = estilo;
}

/** Centroavante fixo finaliza mais; saindo da área, os meias e os laterais que apoiam chegam mais (R199). */
function pesoDoFinalizador(t: Tatica, pos: Vaga["pos"]): number {
  const f = t.funcoes;
  if (!f) return 1;
  let p = 1;
  if (pos === "A") p *= f.centroavante === "fixo" ? 1.2 : f.centroavante === "sai" ? 0.8 : 1;
  if (pos === "M") p *= (f.centroavante === "sai" ? 1.3 : 1) * (f.meias === "chegam" ? 1.25 : f.meias === "protegem" ? 0.75 : 1);
  if (pos === "L" && f.laterais === "apoiam") p *= 1.3;
  return p;
}

/** O plano de jogo do time do usuário (R199, parte 3): o auxiliar muda a tática quando uma ordem ligada vale. */
function seguirPlano(pv: PartidaViva, iLado: 0 | 1) {
  const lado = pv.lados[iLado];
  if (lado.semPlano || pv.intervalo) return;
  const base = lado.taticaBase ?? lado.tatica;
  const plano = base.plano;
  if (!plano?.some((o) => o.ligada)) return;
  const outro = pv.lados[iLado === 0 ? 1 : 0];
  const minuto = pv.tempo === 2 ? pv.minuto : Math.min(pv.minuto, 45);
  const aMenos = lado.emCampo.length < outro.emCampo.length && lado.expulsos.length > 0;
  const i = ordemQueVale(plano, minuto, lado.gols - outro.gols, aMenos);
  const atual = lado.ordemDoPlano ?? -1;
  if (i === atual) return;
  lado.taticaBase = base;
  lado.ordemDoPlano = i;
  if (i >= 0) {
    lado.tatica = { ...base, ...plano[i].muda };
    pv.avisos.push(`${formatarMinuto(pv)}' · Plano de jogo (${NOME_SITUACAO[plano[i].quando].toLowerCase()}): ${resumoDaMudanca(plano[i].muda)}.`);
  } else {
    lado.tatica = { ...base };
    pv.avisos.push(`${formatarMinuto(pv)}' · Plano de jogo: o time volta à tática de antes.`);
  }
}

// ---- relógio ---------------------------------------------------------------------

function gastarEnergia(lado: LadoVivo, jogadores: Jogadores) {
  const fatores = fatoresDaTatica(lado.tatica);
  for (const a of lado.emCampo) {
    const j = jogadores[a.jogadorId];
    let gasto = energiaDaVaga(fatores, lado.tatica, a.vaga.pos);
    if (j.caracteristicas.includes("RES")) gasto *= 0.8;
    if (j.idade >= 31) gasto *= 1.1;
    if (a.vaga.pos === "G") gasto *= 0.3;
    lado.energia[a.jogadorId] = Math.max(0, lado.energia[a.jogadorId] - gasto);
  }
}

const minuscula = (t: string) => t[0].toLowerCase() + t.slice(1);

function verificarLesoes(pv: PartidaViva, iLado: 0 | 1, jogadores: Jogadores) {
  const lado = pv.lados[iLado];
  for (const a of [...lado.emCampo]) {
    // R197: a muscular sobe com o cansaço do momento (e com a recaída e a idade); a de contato é igual para todos.
    const j = jogadores[a.jogadorId];
    const energia = lado.energia[a.jogadorId] ?? j.energia;
    const chance = chanceNoMinuto(j, energia);
    if (!pv.rng.chance(chance.muscular + chance.contato)) continue;
    const muscular = pv.rng() < chance.muscular / (chance.muscular + chance.contato);
    const risco = riscoDeLesao(j, energia);
    const lesao = sortearLesao(pv.rng, muscular, risco);
    (lado.lesoes ??= {})[j.id] = { ...lesao, risco };
    lado.lesionados.push(j.id);
    registrar(pv, { tipo: "lesao", lado: iLado, jogador: j.id, texto: `${j.nome} sente uma lesão e não tem condições de continuar (${minuscula(nomeDaLesao(lesao))}).` });
    const entra = lado.substituicoes < MAX_SUBSTITUICOES ? melhorReserva(lado, a.vaga, jogadores) : undefined;
    if (entra != null) {
      substituir(pv, iLado, j.id, entra, jogadores);
      if (lado.controlado) {
        pv.avisos.push(`${j.nome} se lesionou. Entrou ${jogadores[entra].nome} no lugar dele.`);
        pv.lesaoNoMeuTime = { lado: iLado, machucado: j.id, entrou: entra, minuto: pv.minuto };
      }
    } else {
      lado.emCampo = lado.emCampo.filter((x) => x.jogadorId !== j.id);
      if (lado.controlado) pv.avisos.push(`${j.nome} se lesionou e o time ficou com um a menos (sem substituições).`);
    }
  }
}

/** Joga um minuto. Retorna os eventos que aconteceram nesse minuto. */
export function avancarMinuto(pv: PartidaViva, jogadores: Jogadores): EventoPartida[] {
  if (pv.terminada) return [];
  const antes = pv.narracao.length;
  // Para o campo 2D: o lance principal do minuto e os números das estatísticas antes dele.
  let foco: FocoDoMinuto | undefined;
  const numerosAntes = pv.campo && pv.estatisticas ? numerosDasEstatisticas(pv.estatisticas) : undefined;

  if (pv.intervalo) {
    pv.intervalo = false;
    pv.tempo = 2;
    pv.minuto = 45;
    for (const i of [0, 1] as const) {
      if (!pv.lados[i].controlado) trocasDaIa(pv, i, jogadores, 2);
    }
  }

  pv.lesaoNoMeuTime = undefined;
  pv.minuto++;
  pv.estatisticas?.perigososPorMinuto.push([0, 0]);
  const [mandante, visitante] = pv.lados;
  gastarEnergia(mandante, jogadores);
  gastarEnergia(visitante, jogadores);
  verificarLesoes(pv, 0, jogadores);
  verificarLesoes(pv, 1, jogadores);

  if ((pv.minuto === 60 || pv.minuto === 70 || pv.minuto === 80) && pv.tempo === 2) {
    for (const i of [0, 1] as const) {
      if (!pv.lados[i].controlado) trocasDaIa(pv, i, jogadores, pv.minuto === 80 ? 1 : 2);
    }
  }
  if (pv.tempo === 2 && pv.minuto >= 70) {
    for (const i of [0, 1] as const) if (!pv.lados[i].controlado) taticaDaIa(pv, i);
  }
  for (const i of [0, 1] as const) if (pv.lados[i].controlado) seguirPlano(pv, i);

  if (pv.penaltiPendente !== undefined) {
    const lado = pv.penaltiPendente;
    pv.penaltiPendente = undefined;
    foco = { lado, tipo: "cobranca" };
    cobrarPenalti(pv, lado, jogadores);
  } else {
    // Forças dos dois lados neste minuto, para o lance e para as estatísticas (calculadas só se precisar).
    let setores: [Setores, Setores] | undefined;
    const forcas = () => (setores ??= setoresDoMinuto(pv, jogadores));
    const ritmo = (fatoresDaTatica(mandante.tatica).eventos + fatoresDaTatica(visitante.tatica).eventos) / 2;
    if (pv.rng.chance(CHANCE_EVENTO * ritmo)) {
      const [sM, sV] = forcas();
      const casaAtaca = pv.rng.chance(disputa(sM.meio, sV.meio, EXPOENTE_POSSE));
      const iAtk: 0 | 1 = casaAtaca ? 0 : 1;
      const atk = casaAtaca ? sM : sV;
      const def = casaAtaca ? sV : sM;
      const tipo = pv.rng.escolherPeso(Object.keys(PESO_LANCE) as (keyof typeof PESO_LANCE)[], (k) => PESO_LANCE[k]);
      foco = { lado: iAtk, tipo };
      if (tipo === "chance") {
        contarAtaque(pv.estatisticas, iAtk, true);
        // Contra-ataque: quem defende mais e tem pouco a bola finaliza melhor.
        const contra = pv.lados[iAtk].tatica.estilo === "contra-ataque" && atk.meio < def.meio ? 1.12 : 1;
        finalizacao(pv, iAtk, atk, def, jogadores, contra, false);
      } else if (tipo === "escanteio") {
        contarAtaque(pv.estatisticas, iAtk, true);
        if (pv.estatisticas) pv.estatisticas.lados[iAtk].escanteios++;
        const lado = pv.lados[iAtk];
        const cabeceadores = lado.emCampo.filter((a) => (a.vaga.pos === "Z" || a.vaga.pos === "A") && jogadores[a.jogadorId].caracteristicas.includes("CAB")).length;
        if (pv.rng.chance(PROB_CABECEIO_ESCANTEIO * fatorDoEscanteio(lado.tatica, cabeceadores))) finalizacao(pv, iAtk, atk, def, jogadores, 0.55, true);
        else if (lado.tatica.bolaParada === "curta" && pv.rng.chance(BOLA_PARADA.curtaChute)) finalizacao(pv, iAtk, atk, def, jogadores, 0.5, false);
        else if (pv.rng.chance(0.4)) registrar(pv, { tipo: "lance", lado: iAtk, texto: pv.rng.escolher(TEXTO_ESCANTEIO) });
      } else {
        falta(pv, iAtk, atk, def, jogadores);
      }
    }
    if (pv.estatisticas) estatisticasDoMinuto(pv.estatisticas, forcas());
  }

  const fimDoTempo = pv.tempo === 1 ? 45 + pv.acrescimo[0] : 90 + pv.acrescimo[1];
  // Com pênalti marcado, o árbitro espera a cobrança para encerrar o tempo.
  if (pv.minuto >= fimDoTempo && pv.penaltiPendente === undefined) {
    if (pv.tempo === 1) {
      pv.intervalo = true;
      registrar(pv, { tipo: "intervalo", lado: 0, texto: `Fim do primeiro tempo: ${mandante.gols} x ${visitante.gols}.` });
    } else {
      pv.terminada = true;
      registrar(pv, { tipo: "fim", lado: 0, texto: `Fim de jogo: ${mandante.gols} x ${visitante.gols}.` });
    }
  }
  const eventos = pv.narracao.slice(antes);
  // Quem o auxiliar pôs no lugar do machucado já participou de um lance neste minuto: fica ele (R129).
  const lesao = pv.lesaoNoMeuTime as PartidaViva["lesaoNoMeuTime"]; // (verificarLesoes pode ter marcado)
  if (lesao && eventos.some((e) => e.tipo !== "substituicao" && (e.jogador === lesao.entrou || e.outro === lesao.entrou))) pv.lesaoNoMeuTime = undefined;
  if (pv.campo) {
    const depois = numerosAntes && numerosDasEstatisticas(pv.estatisticas!);
    const numeros: MinutoEmNumeros | undefined = numerosAntes && depois && {
      ataques: [depois.ataques[0] - numerosAntes.ataques[0], depois.ataques[1] - numerosAntes.ataques[1]],
      perigosos: [depois.perigosos[0] - numerosAntes.perigosos[0], depois.perigosos[1] - numerosAntes.perigosos[1]],
      posse: depois.posse - numerosAntes.posse,
    };
    pv.campo.lance = lanceDoMinuto(pv, foco, eventos, numeros);
  }
  return eventos;
}

/** Ataques, ataques perigosos e posse do mandante até agora (a diferença de um minuto vai para o campo 2D). */
function numerosDasEstatisticas(e: Estatisticas): MinutoEmNumeros {
  const [m, v] = e.lados;
  return { ataques: [m.ataques, v.ataques], perigosos: [m.ataquesPerigosos, v.ataquesPerigosos], posse: m.posse };
}

export function simularAteOFim(pv: PartidaViva, jogadores: Jogadores) {
  let seguranca = 0;
  while (!pv.terminada && seguranca++ < 200) avancarMinuto(pv, jogadores);
}

// ---- pênaltis ----------------------------------------------------------------------

/** Uma cobrança da disputa por pênaltis (para a tela mostrar uma a uma). */
export interface CobrancaDePenalti {
  lado: 0 | 1;
  jogadorId: number;
  gol: boolean;
  /** Perdeu porque o goleiro pegou (senão, para fora ou na trave). Só da tela: não muda o placar. */
  defendeu: boolean;
}

export interface DisputaDePenaltis {
  placar: [number, number];
  cobrancas: CobrancaDePenalti[];
}

/**
 * A disputa por pênaltis, cobrança a cobrança. `ordens`: a ordem escolhida pelo usuário para um dos lados (os ids de
 * quem está em campo); sem ela, `cobradores`. `rngDaTela` sorteia só se o goleiro pegou ou a bola foi para fora (não
 * mexe no placar). Mesmos sorteios de sempre: sem ordem escolhida, o mesmo resultado de antes.
 */
export function cobrancasDaDisputa(
  rng: Rng, pv: PartidaViva, jogadores: Jogadores, ordens: (number[] | undefined)[] = [], rngDaTela?: Rng,
): DisputaDePenaltis {
  const ordem = pv.lados.map((l, i) => {
    const escolhida = ordens[i]?.map((id) => jogadores[id]).filter((j): j is Jogador => !!j && l.emCampo.some((a) => a.jogadorId === j.id));
    return escolhida?.length ? escolhida : cobradores(l, jogadores);
  });
  const goleiros = pv.lados.map((l) => goleiroDe(l, jogadores));
  const placar: [number, number] = [0, 0];
  const cobrancas: CobrancaDePenalti[] = [];
  const cobrar = (i: 0 | 1, n: number) => {
    const lista = ordem[i];
    if (!lista.length) return;
    const c = lista[n % lista.length];
    const g = goleiros[i === 0 ? 1 : 0];
    let p = CONVERSAO_PENALTI + (c.caracteristicas.includes("FIN") ? 0.05 : 0) - (g?.caracteristicas.includes("PEN") ? 0.12 : 0);
    p += (c.forca - 60) / 400;
    const gol = rng.chance(p);
    if (gol) placar[i]++;
    cobrancas.push({ lado: i, jogadorId: c.id, gol, defendeu: !gol && !!g && (rngDaTela?.chance(0.6) ?? false) });
  };
  for (let n = 0; n < 5; n++) {
    cobrar(0, n);
    cobrar(1, n);
  }
  let n = 5;
  while (placar[0] === placar[1] && n < 40) {
    cobrar(0, n);
    cobrar(1, n);
    n++;
  }
  if (placar[0] === placar[1]) placar[rng.chance(0.5) ? 0 : 1]++;
  return { placar, cobrancas };
}

/** Disputa por pênaltis entre os jogadores que terminaram em campo. */
export function disputarPenaltis(rng: Rng, pv: PartidaViva, jogadores: Jogadores): [number, number] {
  return cobrancasDaDisputa(rng, pv, jogadores).placar;
}

/** Eventos que vão para o save (o resto da narração é descartado). */
export function eventosParaGuardar(pv: PartidaViva): EventoPartida[] {
  return pv.narracao
    .filter((e) => e.tipo === "gol" || e.tipo === "gol-penalti" || e.tipo === "amarelo" || e.tipo === "vermelho" || e.tipo === "lesao")
    .map(({ min, tipo, lado, jogador, outro }) => ({ min, tipo, lado, jogador, outro, texto: "" }));
}
