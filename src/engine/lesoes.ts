// Cansaço e lesões (R197, pedido do usuário, 20/dez/2026). O risco de lesão sai da energia (o cansaço acumulado dos jogos sem
// descanso), da volta de uma lesão muscular (recaída) e da idade. As lesões musculares sobem com o cansaço; as de contato
// (pancada, entorse, joelho, LCA) não dependem dele. Cada tipo tem o tempo de recuperação de verdade (LESOES em constantes.ts).
import { LESAO_POR_JOGO, LESOES, LOCAIS_MUSCULARES, MULTIPLICADOR_MUSCULAR, RISCO_DE_LESAO } from "./constantes";
import type { Rng } from "./rng";
import type { Jogador } from "./tipos";

export type Risco = "leve" | "medio" | "alto";
export type TipoDeLesao = keyof typeof LESOES;

/** A lesão sorteada: o tipo, onde (nas musculares) e quantos dias fora. */
export interface LesaoSorteada {
  tipo: TipoDeLesao;
  local?: string;
  dias: number;
}

export const NOME_DO_RISCO: Record<Risco, string> = { leve: "Risco leve", medio: "Risco médio", alto: "Risco alto" };

type ParaRisco = Pick<Jogador, "energia" | "idade" | "recaida">;

function pontosDeRisco(j: ParaRisco, energia = j.energia): number {
  let pontos = energia < RISCO_DE_LESAO.alto ? 2 : energia < RISCO_DE_LESAO.medio ? 1 : 0;
  if ((j.recaida ?? 0) > 0) pontos += 1;
  if (j.idade >= LESAO_POR_JOGO.idadeVeterano) pontos += 0.5;
  return pontos;
}

/** Risco de lesão de um jogador agora (leve, médio ou alto). */
export function riscoDeLesao(j: ParaRisco, energia = j.energia): Risco {
  const p = pontosDeRisco(j, energia);
  return p >= 2 ? "alto" : p >= 1 ? "medio" : "leve";
}

/** O porquê do risco, em palavras simples (ficha do jogador e Médico). */
export function motivoDoRisco(j: ParaRisco): string {
  const partes: string[] = [];
  const e = Math.round(j.energia);
  if (j.energia < RISCO_DE_LESAO.alto) partes.push(`muito cansado (${e}% de energia)`);
  else if (j.energia < RISCO_DE_LESAO.medio) partes.push(`cansado (${e}% de energia)`);
  if ((j.recaida ?? 0) > 0) partes.push("voltou de lesão muscular há pouco");
  if (j.idade >= LESAO_POR_JOGO.idadeVeterano) partes.push(`${j.idade} anos`);
  if (!partes.length) return "Descansado: a chance de se machucar é pequena.";
  const texto = partes.join(", ");
  return texto[0].toUpperCase() + texto.slice(1) + ".";
}

/** Quanto a chance de lesão muscular sobe com a energia do momento. */
export function multiplicadorMuscular(energia: number): number {
  for (const [minimo, mult] of MULTIPLICADOR_MUSCULAR) if (energia >= minimo) return mult;
  return MULTIPLICADOR_MUSCULAR[MULTIPLICADOR_MUSCULAR.length - 1][1];
}

/** Chance de lesão num minuto de jogo, com a energia daquele minuto: muscular e de contato. */
export function chanceNoMinuto(j: Pick<Jogador, "idade" | "recaida">, energia: number, minutosDoJogo = 92): { muscular: number; contato: number } {
  let muscular = (LESAO_POR_JOGO.muscular / minutosDoJogo) * multiplicadorMuscular(energia);
  if ((j.recaida ?? 0) > 0) muscular *= LESAO_POR_JOGO.recaida;
  if (j.idade >= LESAO_POR_JOGO.idadeVeterano) muscular *= LESAO_POR_JOGO.veterano;
  return { muscular, contato: LESAO_POR_JOGO.contato / minutosDoJogo };
}

const INDICE_DO_RISCO: Record<Risco, number> = { leve: 0, medio: 1, alto: 2 };
const TIPOS = Object.keys(LESOES) as TipoDeLesao[];

/** Sorteia o tipo e o tempo de uma lesão muscular ou de contato. Com risco maior, as musculares são mais graves. */
export function sortearLesao(rng: Rng, muscular: boolean, risco: Risco): LesaoSorteada {
  const i = INDICE_DO_RISCO[risco];
  const tipos = TIPOS.filter((t) => LESOES[t].muscular === muscular);
  const tipo = rng.escolherPeso(tipos, (t) => LESOES[t].peso[i]);
  const [min, max] = LESOES[tipo].dias;
  return { tipo, local: muscular ? rng.escolher(LOCAIS_MUSCULARES) : undefined, dias: rng.int(min, max) };
}

/** "Lesão muscular moderada na coxa". */
export function nomeDaLesao(l: Pick<LesaoSorteada, "tipo" | "local">): string {
  return `${LESOES[l.tipo].nome}${l.local ? ` ${l.local}` : ""}`;
}

/** O tempo fora em palavras: "5 dias", "3 semanas", "7 meses". */
export function tempoDeLesao(dias: number): string {
  if (dias < 14) return `${dias} ${dias === 1 ? "dia" : "dias"}`;
  if (dias < 60) return `${Math.round(dias / 7)} semanas`;
  const meses = Math.round(dias / 30);
  return `${meses} ${meses === 1 ? "mês" : "meses"}`;
}

/** Deixa o jogador lesionado com a lesão sorteada (os dias e o registro para a tela). */
export function aplicarLesao(j: Jogador, l: LesaoSorteada, data: string, risco?: Risco) {
  j.lesaoDias = Math.max(j.lesaoDias, l.dias);
  j.lesao = { tipo: l.tipo, local: l.local, dias: j.lesaoDias, data, risco };
  j.temporada.lesaoMaisLonga = Math.max(j.temporada.lesaoMaisLonga ?? 0, j.lesaoDias);
}

/** Um dia a mais de recuperação: a lesão anda; quem volta de lesão muscular fica uns dias com risco de recaída. */
export function passarDiaDaLesao(j: Jogador): boolean {
  if ((j.recaida ?? 0) > 0) j.recaida = j.recaida! - 1 || undefined;
  if (j.lesaoDias <= 0) return false;
  j.lesaoDias--;
  if (j.lesaoDias > 0) return false;
  if (j.lesao && LESOES[j.lesao.tipo]?.muscular) j.recaida = RISCO_DE_LESAO.diasDeRecaida;
  j.lesao = undefined;
  return true;
}
