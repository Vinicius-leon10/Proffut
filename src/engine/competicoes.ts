// Séries A, B e C com os regulamentos de 2026: tabela, desempate e mudança de fase.
import { concorda } from "./artigos";
import { datasDaTemporada, turnoEReturno, turnoUnico, type Confronto } from "./calendario";
import { hashTexto, rngPara } from "./rng";
import { cicloDaCopaId, copaDecidePorPenaltis, copasEncerradas, ehCopaDeClubes, nomeDaCopa } from "./copas";
import { cruzaOAno, ligaCruzaOAno } from "./ciclos";
import { criarTorneios, ehTorneio, nomeDoTorneio, tabelaDoTorneio, torneioDecidePorPenaltis, torneiosEncerrados } from "./torneios";
import { ehCompeticaoDeSelecoes, nomeDaCompeticaoDeSelecoes, selecoesDecidePorPenaltis, selecoesEncerradas } from "./selecoes";
import type { Clube, Competicao, EstadoJogo, EstadoSerie, EstadoTorneio, IdTorneio, Partida, SerieClube, SerieId } from "./tipos";

export const SERIES: SerieId[] = ["A", "B", "C"];
export const NOME_SERIE: Record<SerieId | "D", string> = { A: "Série A", B: "Série B", C: "Série C", D: "Série D" };

/** "Série A", "Copa do Brasil", "Série D", "Campeonato Paulista", "Campeonato Argentino". */
export function nomeDaCompeticao(c: Competicao): string {
  if (c === "CB") return "Copa do Brasil";
  if (ehCopaDeClubes(c)) return nomeDaCopa(c);
  if (ehCompeticaoDeSelecoes(c)) return nomeDaCompeticaoDeSelecoes(undefined, c);
  return ehTorneio(c) ? nomeDoTorneio(c) : NOME_SERIE[c];
}

export function ehSerie(c: Competicao | SerieClube): c is SerieId {
  return c === "A" || c === "B" || c === "C";
}

/** Clube das Séries A, B ou C (os que compram, vendem, emprestam e contratam técnico). */
export function dasSeries(c: Clube): boolean {
  return ehSerie(c.serie);
}

/** Zonas da tabela da fase de liga, para colorir a classificação. */
export const ZONAS: Record<SerieId, { posicoes: number[]; tipo: "acesso" | "playoff" | "classifica" | "rebaixamento" | "titulo"; nome: string }[]> = {
  A: [
    { posicoes: [1], tipo: "titulo", nome: "Campeão" },
    { posicoes: [17, 18, 19, 20], tipo: "rebaixamento", nome: "Rebaixamento" },
  ],
  B: [
    { posicoes: [1, 2], tipo: "acesso", nome: "Acesso direto" },
    { posicoes: [3, 4, 5, 6], tipo: "playoff", nome: "Playoff de acesso" },
    { posicoes: [17, 18, 19, 20], tipo: "rebaixamento", nome: "Rebaixamento" },
  ],
  C: [
    { posicoes: [1, 2, 3, 4, 5, 6, 7, 8], tipo: "classifica", nome: "Quadrangulares" },
    // Os 2 últimos, contados do fim: a Série C cresce (24 clubes em 2027, 28 depois; R182).
    { posicoes: [-2, -1], tipo: "rebaixamento", nome: "Rebaixamento" },
  ],
};

/** A zona da posição na tabela da série (posições negativas contam do fim: -1 é o último). */
export function zonaDaPosicao(serie: SerieId, pos: number, total: number) {
  return ZONAS[serie].find((z) => z.posicoes.some((p) => (p < 0 ? total + 1 + p : p) === pos));
}

/** Rodadas da 1ª fase da Série C (turno único) + 6 dos quadrangulares + 2 da final. */
const JOGOS_DA_C_ALEM_DA_PRIMEIRA = 8;

/**
 * Datas da Série C: aos sábados enquanto couberem (até 26 clubes num ano sem Copa do Mundo); com mais clubes (ou com a pausa
 * da Copa), também nas quartas das semanas com rodada das séries no meio da semana (R182).
 */
export function datasDaSerieC(datas: { todas: string[]; sabados: string[] }, clubes: number): string[] {
  const rodadas = clubes - 1 + (clubes % 2);
  return rodadas + JOGOS_DA_C_ALEM_DA_PRIMEIRA <= datas.sabados.length ? datas.sabados : datas.todas;
}

export const FASE_LIGA: Record<SerieId, string> = { A: "liga", B: "liga", C: "primeira" };

// ---- criação da temporada ---------------------------------------------------------

function partidasDeRodadas(
  ano: number, serie: SerieId, fase: string, rodadas: Confronto[][], datas: string[], extra: Partial<Partida> = {}, rodadaInicial = 1,
): Partida[] {
  const lista: Partida[] = [];
  rodadas.forEach((jogos, r) => {
    jogos.forEach(([mandante, visitante], i) => {
      lista.push({
        id: `${ano}-${serie}-${fase}${extra.grupo ? `g${extra.grupo}` : ""}-${r + rodadaInicial}-${i}`,
        serie, fase, rodada: r + rodadaInicial, data: datas[r], mandante, visitante,
        jogada: false, gm: 0, gv: 0, eventos: [], ...extra,
      });
    });
  });
  return lista;
}

/** Monta as três séries e todos os jogos da fase de liga. */
export function criarTemporada(estado: EstadoJogo) {
  const ano = estado.temporada;
  const datas = datasDaTemporada(ano);
  // As ligas que cruzam o ano (agosto a maio) seguem na temporada nova com os jogos delas (`criarTorneios` as guarda).
  const emAndamento = new Set([
    ...Object.values(estado.torneios ?? {}).filter((t) => !!t && ligaCruzaOAno(t.id) && t.fase !== "encerrada").map((t) => t!.id as string),
    // E as copas de agosto a maio (Liga dos Campeões, copas nacionais da Europa...), com os jogos delas.
    ...Object.values(estado.copas ?? {}).filter((c) => !!c && cruzaOAno(cicloDaCopaId(c.id)) && c.fase !== "encerrada").map((c) => c!.id as string),
  ]);
  estado.partidas = estado.partidas.filter((p) => emAndamento.has(p.serie));
  for (const serie of SERIES) {
    const clubes = Object.values(estado.clubes).filter((c) => c.serie === serie).map((c) => c.id).sort();
    const rng = rngPara(estado.semente, `tabela/${ano}/${serie}`);
    const rodadas = serie === "C" ? turnoUnico(clubes, rng) : turnoEReturno(clubes, rng);
    const datasSerie = serie === "C" ? datasDaSerieC(datas, clubes.length) : datas.todas;
    estado.partidas.push(...partidasDeRodadas(ano, serie, FASE_LIGA[serie], rodadas, datasSerie));
    estado.series[serie] = {
      id: serie, nome: NOME_SERIE[serie], clubes, fase: "liga", promovidos: [], rebaixados: [],
    };
  }
  // Série D, estaduais (no começo do ano) e ligas dos outros países.
  criarTorneios(estado);
}

// ---- classificação ---------------------------------------------------------------

export interface LinhaTabela {
  clubeId: string;
  pos: number;
  j: number;
  v: number;
  e: number;
  d: number;
  gp: number;
  gc: number;
  sg: number;
  pts: number;
  ultimos: ("V" | "E" | "D")[];
}

function linhaVazia(clubeId: string): LinhaTabela {
  return { clubeId, pos: 0, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, sg: 0, pts: 0, ultimos: [] };
}

function somar(linhas: Map<string, LinhaTabela>, p: Partida) {
  const m = linhas.get(p.mandante);
  const v = linhas.get(p.visitante);
  if (!m || !v) return;
  m.j++; v.j++;
  m.gp += p.gm; m.gc += p.gv; v.gp += p.gv; v.gc += p.gm;
  if (p.gm > p.gv) { m.v++; m.pts += 3; v.d++; m.ultimos.push("V"); v.ultimos.push("D"); }
  else if (p.gm < p.gv) { v.v++; v.pts += 3; m.d++; m.ultimos.push("D"); v.ultimos.push("V"); }
  else { m.e++; v.e++; m.pts++; v.pts++; m.ultimos.push("E"); v.ultimos.push("E"); }
  m.sg = m.gp - m.gc; v.sg = v.gp - v.gc;
}

/**
 * Classificação de uma fase (ou de um grupo). Desempate: pontos, vitórias,
 * saldo, gols pró, confronto direto entre os empatados e sorteio.
 */
export function classificacao(estado: EstadoJogo, serie: Competicao, fase: string, clubes: string[], grupo?: number, rodadas?: [number, number]): LinhaTabela[] {
  const jogos = estado.partidas.filter((p) => p.serie === serie && p.fase === fase && p.jogada && (grupo == null || p.grupo === grupo) &&
    (!rodadas || (p.rodada >= rodadas[0] && p.rodada <= rodadas[1])));
  const linhas = new Map(clubes.map((c) => [c, linhaVazia(c)]));
  for (const p of jogos) somar(linhas, p);
  const lista = [...linhas.values()];
  const sorteio = (id: string) => hashTexto(`${estado.temporada}/${serie}/${id}`, estado.semente);
  const criterio = (a: LinhaTabela, b: LinhaTabela) => b.pts - a.pts || b.v - a.v || b.sg - a.sg || b.gp - a.gp;
  lista.sort(criterio);
  // Confronto direto entre os que seguem empatados.
  const ordenada: LinhaTabela[] = [];
  for (let i = 0; i < lista.length;) {
    let k = i + 1;
    while (k < lista.length && criterio(lista[i], lista[k]) === 0) k++;
    const empatados = lista.slice(i, k);
    if (empatados.length > 1) {
      const ids = new Set(empatados.map((l) => l.clubeId));
      const mini = new Map(empatados.map((l) => [l.clubeId, linhaVazia(l.clubeId)]));
      for (const p of jogos) if (ids.has(p.mandante) && ids.has(p.visitante)) somar(mini, p);
      empatados.sort((a, b) => {
        const ma = mini.get(a.clubeId)!, mb = mini.get(b.clubeId)!;
        return mb.pts - ma.pts || mb.sg - ma.sg || sorteio(a.clubeId) - sorteio(b.clubeId);
      });
    }
    ordenada.push(...empatados);
    i = k;
  }
  ordenada.forEach((l, i) => { l.pos = i + 1; l.ultimos = l.ultimos.slice(-5); });
  return ordenada;
}

export function tabelaDaLiga(estado: EstadoJogo, serie: SerieId): LinhaTabela[] {
  return classificacao(estado, serie, FASE_LIGA[serie], estado.series[serie].clubes);
}

/** A tabela da fase de liga da série do clube (na Série D, a do grupo dele); vazia se ele não joga as séries. */
export function tabelaDoClube(estado: EstadoJogo, clubeId: string): LinhaTabela[] {
  const clube = estado.clubes[clubeId];
  const serie = clube.serie;
  if (ehSerie(serie)) return tabelaDaLiga(estado, serie);
  // Série D, liga de fora ou estadual (clube só do estadual): a do torneio (no grupo dele, se há grupos).
  const t = torneioPrincipal(estado, clube);
  if (!t) return [];
  if (!t.grupos) return tabelaDoTorneio(estado, t);
  const grupo = t.grupos.findIndex((g) => g.includes(clubeId));
  return grupo >= 0 ? tabelaDoTorneio(estado, t, grupo + 1) : [];
}

/** O campeonato principal de um clube fora das Séries A, B e C: a Série D, a liga do país dele ou o estadual. */
export function torneioPrincipal(estado: EstadoJogo, clube: Clube): EstadoTorneio | undefined {
  const id: IdTorneio | undefined = clube.serie === "D" ? "D" : clube.serie === "exterior" && clube.liga ? `L-${clube.liga}`
    : clube.serie === "estadual" && clube.estadual ? `E-${clube.estadual}` : undefined;
  return id ? estado.torneios?.[id] : undefined;
}

/** Nome do campeonato principal do clube: "Série A", "Série D", "Campeonato Argentino", "Campeonato Paulista". */
export function nomeDaLigaDoClube(estado: EstadoJogo, clube: Clube): string {
  if (ehSerie(clube.serie)) return NOME_SERIE[clube.serie];
  if (clube.serie === "D") return "Série D";
  const t = torneioPrincipal(estado, clube);
  if (t) return t.nome;
  return clube.serie === "exterior" && clube.liga ? nomeDoTorneio(`L-${clube.liga}`) : clube.estadual ? nomeDoTorneio(`E-${clube.estadual}`) : "Campeonato";
}

/** Posição na fase de liga da série do clube (na Série D, no grupo dele); 0 se não joga as séries. */
export function posicaoNaLiga(estado: EstadoJogo, clubeId: string): number {
  return tabelaDoClube(estado, clubeId).find((l) => l.clubeId === clubeId)?.pos ?? 0;
}

// ---- mata-mata ----------------------------------------------------------------------

export interface Chave {
  chave: number;
  ida?: Partida;
  volta?: Partida;
  /** Quem tem a vantagem (melhor campanha) e manda o jogo de volta. */
  melhor: string;
  pior: string;
}

export function chavesDaFase(estado: EstadoJogo, serie: Competicao, fase: string): Chave[] {
  const jogos = estado.partidas.filter((p) => p.serie === serie && p.fase === fase);
  const chaves = new Map<number, Chave>();
  for (const p of jogos) {
    const n = p.chave ?? 0;
    const c = chaves.get(n) ?? { chave: n, melhor: "", pior: "" };
    if (p.perna === 1) { c.ida = p; c.pior = p.mandante; c.melhor = p.visitante; } else c.volta = p;
    chaves.set(n, c);
  }
  return [...chaves.values()].sort((a, b) => a.chave - b.chave);
}

/** Placar agregado do ponto de vista de [melhor, pior]. */
export function agregado(c: Chave): [number, number] {
  let melhor = 0, pior = 0;
  for (const p of [c.ida, c.volta]) {
    if (!p?.jogada) continue;
    if (p.mandante === c.melhor) { melhor += p.gm; pior += p.gv; } else { melhor += p.gv; pior += p.gm; }
  }
  return [melhor, pior];
}

/** Vencedor de uma chave já encerrada. Empate: pênaltis (se houve) ou melhor campanha. */
export function vencedorDaChave(c: Chave): string | null {
  if (!c.ida?.jogada || !c.volta?.jogada) return null;
  const [m, p] = agregado(c);
  if (m !== p) return m > p ? c.melhor : c.pior;
  if (c.volta.penaltis) {
    const [pm, pv] = c.volta.penaltis; // do ponto de vista do mandante da volta (o melhor)
    return pm > pv ? c.volta.mandante : c.volta.visitante;
  }
  return c.melhor;
}

function criarChaves(ano: number, serie: SerieId, fase: string, pares: [melhor: string, pior: string][], datas: [string, string]): Partida[] {
  const lista: Partida[] = [];
  pares.forEach(([melhor, pior], i) => {
    const base = { serie, fase, jogada: false, gm: 0, gv: 0, eventos: [], chave: i + 1 };
    lista.push({ ...base, id: `${ano}-${serie}-${fase}-${i + 1}-ida`, rodada: 1, perna: 1, data: datas[0], mandante: pior, visitante: melhor });
    lista.push({ ...base, id: `${ano}-${serie}-${fase}-${i + 1}-volta`, rodada: 2, perna: 2, data: datas[1], mandante: melhor, visitante: pior });
  });
  return lista;
}

// ---- mudança de fase ------------------------------------------------------------------

function faseCompleta(estado: EstadoJogo, serie: SerieId, fase: string): boolean {
  const jogos = estado.partidas.filter((p) => p.serie === serie && p.fase === fase);
  return jogos.length > 0 && jogos.every((p) => p.jogada);
}

/**
 * Depois de cada dia de jogos: se uma fase terminou, monta a próxima e
 * registra campeões, promovidos e rebaixados. Retorna as notícias geradas.
 */
export function avancarFases(estado: EstadoJogo): string[] {
  const noticias: string[] = [];
  const ano = estado.temporada;
  const datas = datasDaTemporada(ano);
  const nome = (id: string) => estado.clubes[id].nome;

  // Série A
  const a = estado.series.A;
  if (a.fase === "liga" && faseCompleta(estado, "A", "liga")) {
    const t = tabelaDaLiga(estado, "A");
    a.campeao = t[0].clubeId;
    a.rebaixados = t.slice(16).map((l) => l.clubeId);
    a.fase = "encerrada";
    noticias.push(`${nome(a.campeao)} é ${concorda(estado.clubes[a.campeao], "campeão", "campeã")} da Série A ${ano}!`);
  }

  // Série B
  const b = estado.series.B;
  if (b.fase === "liga" && faseCompleta(estado, "B", "liga")) {
    const t = tabelaDaLiga(estado, "B");
    b.campeao = t[0].clubeId;
    b.promovidos = [t[0].clubeId, t[1].clubeId];
    b.rebaixados = t.slice(16).map((l) => l.clubeId);
    const pares: [string, string][] = [[t[2].clubeId, t[5].clubeId], [t[3].clubeId, t[4].clubeId]];
    estado.partidas.push(...criarChaves(ano, "B", "playoff", pares, [datas.todas[38], datas.todas[39]]));
    b.fase = "playoff";
    noticias.push(`${nome(t[0].clubeId)} e ${nome(t[1].clubeId)} sobem para a Série A! Playoff: ${nome(pares[0][1])} x ${nome(pares[0][0])} e ${nome(pares[1][1])} x ${nome(pares[1][0])}.`);
  } else if (b.fase === "playoff" && faseCompleta(estado, "B", "playoff")) {
    for (const c of chavesDaFase(estado, "B", "playoff")) {
      const v = vencedorDaChave(c);
      if (v) { b.promovidos.push(v); noticias.push(`${nome(v)} vence o playoff e sobe para a Série A!`); }
    }
    b.fase = "encerrada";
  }

  // Série C
  const c = estado.series.C;
  if (c.fase === "liga" && faseCompleta(estado, "C", "primeira")) {
    const t = tabelaDaLiga(estado, "C");
    const ids = t.map((l) => l.clubeId);
    c.grupos = [[ids[0], ids[3], ids[4], ids[7]], [ids[1], ids[2], ids[5], ids[6]]];
    c.rebaixados = ids.slice(-2);
    const dc = datasDaSerieC(datas, ids.length);
    const depois = ids.length - 1 + (ids.length % 2);
    c.grupos.forEach((grupo, g) => {
      const rodadas = turnoEReturno(grupo, rngPara(estado.semente, `quadrangular/${ano}/${g}`));
      estado.partidas.push(...partidasDeRodadas(ano, "C", "quadrangulares", rodadas, dc.slice(depois, depois + 6), { grupo: g + 1 }));
    });
    c.fase = "quadrangulares";
    noticias.push(`Série C: definidos os quadrangulares. ${c.rebaixados.map(nome).join(" e ")} caem para a Série D.`);
  } else if (c.fase === "quadrangulares" && faseCompleta(estado, "C", "quadrangulares")) {
    const ordemPrimeira = tabelaDaLiga(estado, "C").map((l) => l.clubeId);
    const lideres: string[] = [];
    c.promovidos = [];
    c.grupos!.forEach((grupo, g) => {
      const t = classificacao(estado, "C", "quadrangulares", grupo, g + 1);
      c.promovidos.push(t[0].clubeId, t[1].clubeId);
      lideres.push(t[0].clubeId);
    });
    lideres.sort((x, y) => ordemPrimeira.indexOf(x) - ordemPrimeira.indexOf(y));
    const dc = datasDaSerieC(datas, ordemPrimeira.length);
    const depois = ordemPrimeira.length - 1 + (ordemPrimeira.length % 2) + 6;
    estado.partidas.push(...criarChaves(ano, "C", "final", [[lideres[0], lideres[1]]], [dc[depois], dc[depois + 1]]));
    c.fase = "final";
    noticias.push(`Sobem para a Série B: ${c.promovidos.map(nome).join(", ")}. Final da Série C: ${nome(lideres[0])} x ${nome(lideres[1])}.`);
  } else if (c.fase === "final" && faseCompleta(estado, "C", "final")) {
    const [chave] = chavesDaFase(estado, "C", "final");
    c.campeao = vencedorDaChave(chave) ?? chave.melhor;
    c.fase = "encerrada";
    noticias.push(`${nome(c.campeao)} é ${concorda(estado.clubes[c.campeao], "campeão", "campeã")} da Série C ${ano}!`);
  }

  estado.partidas.sort((x, y) => x.data.localeCompare(y.data) || x.serie.localeCompare(y.serie));
  return noticias;
}

export function temporadaEncerrada(estado: EstadoJogo): boolean {
  return SERIES.every((s) => estado.series[s].fase === "encerrada") && (!estado.copa || estado.copa.fase === "encerrada") && torneiosEncerrados(estado) &&
    copasEncerradas(estado) && selecoesEncerradas(estado);
}

/**
 * Empate nesta partida (no placar, se é jogo único, ou no agregado, se é a volta) vai para os pênaltis?
 * Final da Série C, todos os mata-matas da Copa do Brasil e os das outras copas e dos torneios.
 */
export function decidePorPenaltis(p: Partida): boolean {
  if (p.serie === "CB") return p.perna !== 1;
  if (ehCopaDeClubes(p.serie)) return copaDecidePorPenaltis(p);
  if (ehCompeticaoDeSelecoes(p.serie)) return selecoesDecidePorPenaltis(p);
  if (ehTorneio(p.serie)) return torneioDecidePorPenaltis(p);
  return p.perna === 2 && p.serie === "C" && p.fase === "final";
}

export function chaveDaPartida(estado: EstadoJogo, p: Partida): Chave | undefined {
  if (!p.chave) return undefined;
  return chavesDaFase(estado, p.serie, p.fase).find((c) => c.chave === p.chave);
}

export type { EstadoSerie };
