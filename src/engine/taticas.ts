// Opções de tática do R199 ("mais táticas, mais opções"): o que cada escolha faz, as táticas que se enfrentam
// (uma ganha da outra) e o plano de jogo que o auxiliar segue durante a partida.
import {
  BOLA_PARADA, CONFRONTO, EFEITO_BOLA_LONGA, EFEITO_LINHA, EFEITO_MARCACAO_RECUADA, EFEITO_RITMO, ENERGIA_LATERAL_APOIA,
  ESTILOS, PRESSAO,
} from "./constantes";
import { rngPara } from "./rng";
import type { Clube, Estilo, Jogador, OrdemDoPlano, Posicao, SituacaoDoPlano, Tatica } from "./tipos";

// ---- o que cada escolha faz --------------------------------------------------------

export interface Fatores {
  defesa: number;
  meio: number;
  ataque: number;
  /** Gasto de energia por minuto (já com o estilo). */
  energia: number;
  faltas: number;
  /** Quantidade de lances do jogo (vale a média dos dois times). */
  eventos: number;
}

/** Estilo, marcação, linha de defesa, ritmo e jogadas juntos. Sem as opções novas, o mesmo de antes do R199. */
export function fatoresDaTatica(t: Tatica): Fatores {
  const estilo = ESTILOS[t.estilo];
  const f: Fatores = { defesa: estilo.defesa, meio: estilo.meio, ataque: estilo.ataque, energia: estilo.energia, faltas: 1, eventos: 1 };
  const efeitos = [
    t.marcacao === "pressao" ? { defesa: PRESSAO.defesa, meio: PRESSAO.meio, energia: PRESSAO.energia, faltas: PRESSAO.faltas } : undefined,
    t.marcacao === "recuada" ? EFEITO_MARCACAO_RECUADA : undefined,
    t.linha && t.linha !== "normal" ? EFEITO_LINHA[t.linha] : undefined,
    t.ritmo && t.ritmo !== "normal" ? EFEITO_RITMO[t.ritmo] : undefined,
    t.jogadas === "longa" ? EFEITO_BOLA_LONGA : undefined,
  ];
  for (const e of efeitos) {
    if (!e) continue;
    for (const k of Object.keys(e) as (keyof Fatores)[]) f[k] *= e[k] ?? 1;
  }
  return f;
}

/** Gasto de energia de um jogador por minuto: laterais que apoiam correm mais. */
export function energiaDaVaga(fatores: Fatores, t: Tatica, pos: Posicao): number {
  return fatores.energia * (pos === "L" && t.funcoes?.laterais === "apoiam" ? ENERGIA_LATERAL_APOIA : 1);
}

/** Quanto o escanteio vira cabeceio: na área, mais com quem cabeceia bem; curto, menos. */
export function fatorDoEscanteio(t: Tatica, cabeceadores: number): number {
  if (t.bolaParada === "curta") return BOLA_PARADA.curtaCabeceio;
  if (t.bolaParada === "area") return Math.min(BOLA_PARADA.teto, 1 + BOLA_PARADA.porCabeceador * cabeceadores);
  return 1;
}

/** Cansaço de um jogo com essa tática (para a tela): ~40 é o jogo equilibrado. */
export function cansacoDoJogo(t: Tatica): "Baixo" | "Normal" | "Alto" | "Muito alto" {
  const e = fatoresDaTatica(t).energia * 90;
  return e < 37 ? "Baixo" : e < 45 ? "Normal" : e < 54 ? "Alto" : "Muito alto";
}

// ---- táticas que se enfrentam (parte 2) ------------------------------------------------

/** O que importa de um time para os confrontos: a tática, as posições em campo e os atacantes rápidos. */
export interface PerfilDoTime {
  tatica: Tatica;
  vagas: Posicao[];
  velocistas: number;
}

export function perfilDoTime(tatica: Tatica, emCampo: { jogador: Pick<Jogador, "caracteristicas">; pos: Posicao }[]): PerfilDoTime {
  return {
    tatica,
    vagas: emCampo.map((x) => x.pos),
    velocistas: emCampo.filter((x) => x.pos === "A" && x.jogador.caracteristicas.includes("VEL")).length,
  };
}

type Setor = "defesa" | "meio" | "ataque";
interface Regra {
  /** A escolha de x contra o time y vale? Devolve o número usado no texto (ou true). */
  vale: (x: PerfilDoTime, y: PerfilDoTime) => number | boolean;
  /** Quem tem o setor mudado: o próprio x ou o adversário y. */
  alvo: "x" | "y";
  setor: Setor;
  mult: (n: number) => number;
  /** O texto quando o usuário é x e quando é y. */
  meu: (n: number) => string;
  dele: (n: number) => string;
}

const conta = (p: PerfilDoTime, pos: Posicao) => p.vagas.filter((v) => v === pos).length;
const { forte, medio, fraco } = CONFRONTO;
const atacantes = (n: number) => (n === 1 ? "1 atacante rápido" : `${n} atacantes rápidos`);

const REGRAS: Regra[] = [
  {
    vale: (x, y) => x.tatica.marcacao === "pressao" && y.tatica.estilo === "posse",
    alvo: "y", setor: "meio", mult: () => 1 - forte,
    meu: () => "Sua pressão alta atrapalha a troca de passes dele.",
    dele: () => "A pressão alta dele atrapalha a sua troca de passes.",
  },
  {
    vale: (x, y) => x.tatica.marcacao === "pressao" && y.tatica.jogadas === "longa",
    alvo: "y", setor: "ataque", mult: () => 1 + medio,
    meu: () => "Ele joga na bola longa e pula a sua pressão alta.",
    dele: () => "Sua bola longa pula a pressão alta dele.",
  },
  {
    vale: (x, y) => (x.tatica.linha === "alta" ? Math.min(CONFRONTO.maxVelocistas, y.velocistas) : 0),
    alvo: "y", setor: "ataque", mult: (n) => 1 + CONFRONTO.porVelocista * n,
    meu: (n) => `Sua linha é alta e ele tem ${atacantes(n)}: cuidado com a bola nas costas.`,
    dele: (n) => `A linha dele é alta e você tem ${atacantes(n)}: a bola nas costas rende.`,
  },
  {
    vale: (x, y) => x.tatica.linha === "alta" && y.tatica.estilo === "contra-ataque",
    alvo: "y", setor: "ataque", mult: () => 1 + medio,
    meu: () => "Linha alta contra quem joga no contra-ataque: sobra espaço atrás.",
    dele: () => "Seu contra-ataque acha espaço atrás da linha alta dele.",
  },
  {
    vale: (x, y) => x.tatica.jogadas === "longa" && y.tatica.linha === "recuada",
    alvo: "x", setor: "ataque", mult: () => 1 - fraco,
    meu: () => "A linha dele é recuada: a bola longa não acha espaço.",
    dele: () => "Sua linha recuada tira o espaço da bola longa dele.",
  },
  {
    vale: (x, y) => x.tatica.jogadas === "pontas" && conta(y, "Z") === 3 && conta(y, "L") === 0,
    alvo: "x", setor: "ataque", mult: () => 1 + forte,
    meu: () => "Ele joga com 3 zagueiros: as pontas ficam livres.",
    dele: () => "Ele ataca pelas pontas e você joga com 3 zagueiros: os lados ficam abertos.",
  },
  {
    vale: (x, y) => x.tatica.jogadas === "pontas" && conta(y, "Z") + conta(y, "L") >= 5,
    alvo: "x", setor: "ataque", mult: () => 1 - medio,
    meu: () => "Ele fecha as pontas com 5 defensores.",
    dele: () => "Seus 5 defensores fecham as pontas dele.",
  },
  {
    vale: (x, y) => x.tatica.jogadas === "meio" && conta(y, "M") >= 5,
    alvo: "x", setor: "ataque", mult: () => 1 - fraco,
    meu: () => "O meio dele está cheio (5 meias): pelo meio fica difícil.",
    dele: () => "Seus 5 meias fecham o meio dele.",
  },
  {
    vale: (x, y) => x.tatica.jogadas === "meio" && conta(y, "M") <= 2,
    alvo: "x", setor: "ataque", mult: () => 1 + medio,
    meu: () => "Ele tem só 2 meias: pelo meio sobra espaço.",
    dele: () => "Com só 2 meias, o seu meio fica aberto para ele.",
  },
  {
    vale: (x, y) => x.tatica.estilo === "contra-ataque" && (y.tatica.estilo === "ofensivo" || y.tatica.estilo === "ataque-total"),
    alvo: "x", setor: "ataque", mult: () => 1 + medio,
    meu: () => "Ele vem para cima: o seu contra-ataque rende.",
    dele: () => "Ele joga no contra-ataque e você vem para cima: cuidado atrás.",
  },
  {
    vale: (x, y) => x.tatica.estilo === "contra-ataque" && y.tatica.estilo === "defensivo",
    alvo: "x", setor: "ataque", mult: () => 1 - medio,
    meu: () => "Ele se fecha atrás: não sobra espaço para contra-atacar.",
    dele: () => "Seu time fechado tira o espaço do contra-ataque dele.",
  },
  {
    vale: (x, y) => x.tatica.funcoes?.laterais === "apoiam" && y.tatica.jogadas === "pontas",
    alvo: "x", setor: "defesa", mult: () => 1 - medio,
    meu: () => "Ele ataca pelas pontas e seus laterais apoiam: as costas deles ficam abertas.",
    dele: () => "Os laterais dele apoiam e você joga pelas pontas: as costas deles ficam livres.",
  },
  {
    vale: (x, y) => x.tatica.estilo === "posse" && y.tatica.marcacao === "recuada",
    alvo: "x", setor: "meio", mult: () => 1 + medio,
    meu: () => "Ele marca recuado: o seu time fica com a bola.",
    dele: () => "Sua marcação recuada deixa a bola com ele.",
  },
];

export interface Confronto {
  /** Multiplicadores dos setores de cada time (na ordem em que foram passados). */
  fatores: [Record<Setor, number>, Record<Setor, number>];
  /** As regras que valeram, do ponto de vista do primeiro time: + ajuda ele, − atrapalha. */
  dicas: { sinal: "+" | "-"; texto: string }[];
}

/** Quanto as táticas de um time mudam os setores do outro (as duas direções). */
export function confronto(a: PerfilDoTime, b: PerfilDoTime): Confronto {
  const fatores: Confronto["fatores"] = [{ defesa: 1, meio: 1, ataque: 1 }, { defesa: 1, meio: 1, ataque: 1 }];
  const dicas: Confronto["dicas"] = [];
  for (const [ix, x, y] of [[0, a, b], [1, b, a]] as const) {
    for (const r of REGRAS) {
      const v = r.vale(x, y);
      if (!v) continue;
      const n = typeof v === "number" ? v : 1;
      const m = r.mult(n);
      const iAlvo = r.alvo === "x" ? ix : 1 - ix;
      fatores[iAlvo][r.setor] *= m;
      const bomParaA = iAlvo === 0 ? m > 1 : m < 1;
      dicas.push({ sinal: bomParaA ? "+" : "-", texto: ix === 0 ? r.meu(n) : r.dele(n) });
    }
  }
  return { fatores, dicas };
}

// ---- tática dos clubes do computador -------------------------------------------------

/**
 * As opções novas dos clubes do computador que ainda não as têm (os de saves antigos e de jogos novos): saem do estilo,
 * sempre iguais para o mesmo clube (sorteio pelo id). Não mexe na formação nem no estilo.
 */
export function taticaDoComputador(clube: Pick<Clube, "id" | "tatica">): Tatica {
  const t = clube.tatica;
  if (t.linha !== undefined) return { ...t };
  const rng = rngPara(0, `tatica/${clube.id}`);
  const r = [rng(), rng(), rng(), rng(), rng(), rng()];
  const porEstilo: Record<Estilo, { recuada: number; alta: number; cadenciado: number; acelerado: number }> = {
    equilibrado: { recuada: 0.2, alta: 0.2, cadenciado: 0.15, acelerado: 0.15 },
    ofensivo: { recuada: 0, alta: 0.5, cadenciado: 0.1, acelerado: 0.4 },
    defensivo: { recuada: 0.6, alta: 0, cadenciado: 0.3, acelerado: 0 },
    "contra-ataque": { recuada: 0.5, alta: 0, cadenciado: 0, acelerado: 0.3 },
    "ataque-total": { recuada: 0, alta: 0.7, cadenciado: 0, acelerado: 0.6 },
    posse: { recuada: 0, alta: 0.5, cadenciado: 0.6, acelerado: 0 },
  };
  const p = porEstilo[t.estilo];
  const novo: Tatica = {
    ...t,
    linha: r[0] < p.recuada ? "recuada" : r[0] > 1 - p.alta ? "alta" : "normal",
    ritmo: r[1] < p.cadenciado ? "cadenciado" : r[1] > 1 - p.acelerado ? "acelerado" : "normal",
    bolaParada: r[2] < 0.25 ? "curta" : "area",
    funcoes: {
      laterais: t.jogadas === "pontas" && r[3] < 0.6 ? "apoiam" : "normal",
      meias: t.estilo === "defensivo" && r[4] < 0.5 ? "protegem" : "normal",
    },
  };
  if (t.estilo === "contra-ataque" && r[5] < 0.35) novo.jogadas = "longa";
  if (t.estilo === "posse" && r[5] < 0.4) novo.marcacao = "pressao";
  return novo;
}

// ---- plano de jogo (parte 3) ------------------------------------------------------

/** O plano de quem nunca mexeu: as ordens prontas, todas desligadas (o time do usuário só muda se ele ligar). */
export const PLANO_PADRAO: OrdemDoPlano[] = [
  { quando: "perdendo", minuto: 70, ligada: false, muda: { estilo: "ataque-total", marcacao: "pressao", jogadas: "longa" } },
  { quando: "empatando", minuto: 75, ligada: false, muda: { estilo: "ofensivo", ritmo: "acelerado" } },
  { quando: "ganhando", minuto: 80, ligada: false, muda: { estilo: "defensivo", linha: "recuada", ritmo: "cadenciado" } },
  { quando: "um-a-menos", minuto: 1, ligada: false, muda: { estilo: "contra-ataque", linha: "recuada" } },
];

export function planoDe(t: Tatica): OrdemDoPlano[] {
  return t.plano ?? PLANO_PADRAO.map((o) => ({ ...o, muda: { ...o.muda } }));
}

export const NOME_SITUACAO: Record<SituacaoDoPlano, string> = {
  perdendo: "Perdendo", empatando: "Empatando", ganhando: "Ganhando", "um-a-menos": "Com um a menos",
};

/** Qual ordem vale agora (a de um a menos primeiro), ou -1. */
export function ordemQueVale(plano: OrdemDoPlano[], minuto: number, saldo: number, aMenos: boolean): number {
  const situacao: SituacaoDoPlano = saldo < 0 ? "perdendo" : saldo > 0 ? "ganhando" : "empatando";
  const i = plano.findIndex((o) => o.ligada && o.quando === "um-a-menos" && aMenos);
  if (i >= 0) return i;
  return plano.findIndex((o) => o.ligada && o.quando === situacao && minuto >= o.minuto);
}

// ---- nomes para as telas e os avisos ------------------------------------------------

export const NOMES_MARCACAO: Record<Tatica["marcacao"], string> = { recuada: "Marcação recuada", normal: "Marcação normal", pressao: "Pressão alta" };
export const NOMES_LINHA: Record<NonNullable<Tatica["linha"]>, string> = { recuada: "Linha recuada", normal: "Linha normal", alta: "Linha alta" };
export const NOMES_RITMO: Record<NonNullable<Tatica["ritmo"]>, string> = { cadenciado: "Cadenciar", normal: "Ritmo normal", acelerado: "Acelerar" };
export const NOMES_JOGADAS: Record<Tatica["jogadas"], string> = { meio: "Pelo meio", pontas: "Pelas pontas", longa: "Bola longa" };

/** "Ataque total · Pressão alta · Bola longa". */
export function resumoDaMudanca(m: OrdemDoPlano["muda"]): string {
  const partes: string[] = [];
  if (m.estilo) partes.push(ESTILOS[m.estilo].nome);
  if (m.marcacao) partes.push(NOMES_MARCACAO[m.marcacao]);
  if (m.linha) partes.push(NOMES_LINHA[m.linha]);
  if (m.ritmo) partes.push(NOMES_RITMO[m.ritmo]);
  if (m.jogadas) partes.push(NOMES_JOGADAS[m.jogadas]);
  return partes.join(" · ") || "sem mudança";
}

/** "4-3-3 · Posse de bola · Linha alta": como o time costuma jogar (para o cartão do adversário). */
export function resumoDaTatica(t: Tatica): string {
  const partes = [t.formacao, ESTILOS[t.estilo].nome];
  if (t.marcacao !== "normal") partes.push(NOMES_MARCACAO[t.marcacao]);
  if (t.linha && t.linha !== "normal") partes.push(NOMES_LINHA[t.linha]);
  if (t.jogadas !== "meio") partes.push(NOMES_JOGADAS[t.jogadas]);
  return partes.join(" · ");
}
