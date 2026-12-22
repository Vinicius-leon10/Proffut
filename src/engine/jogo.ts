// Orquestra o jogo: criar carreira, avançar o calendário, jogar os dias de jogo.
import { garantirBase, treinarBase } from "./base";
import clubesJson from "../../data/brasil-2026/clubes.json";
import reservaJson from "../../data/brasil-2026/serie-d-reserva.json";
import jogadoresJson from "../../data/brasil-2026/jogadores.json";
import estaduaisClubesJson from "../../data/brasil-2026/clubes-estaduais.json";
import estaduaisJson from "../../data/brasil-2026/estaduais.json";
import exteriorClubesJson from "../../data/america-do-sul-2026/clubes.json";
import exteriorJogadoresJson from "../../data/america-do-sul-2026/jogadores.json";
import europaClubesJson from "../../data/europa-2026/clubes.json";
import europaJogadoresJson from "../../data/europa-2026/jogadores.json";
import europaSegundasJson from "../../data/europa-2026/clubes-segundas.json";
import europaSegundasJogadoresJson from "../../data/europa-2026/jogadores-segundas.json";
import europaTerceirasJson from "../../data/europa-2026/clubes-terceiras.json";
import europaOutrosJson from "../../data/europa-2026/clubes-outros.json";
import europaOutrosJogadoresJson from "../../data/europa-2026/jogadores-outros.json";
import asiaClubesJson from "../../data/asia-2026/clubes.json";
import asiaJogadoresJson from "../../data/asia-2026/jogadores.json";
import mundoClubesJson from "../../data/mundo-2026/clubes.json";
import mundoJogadoresJson from "../../data/mundo-2026/jogadores.json";
import restoClubesJson from "../../data/europa-2026/clubes-resto.json";
import restoJogadoresJson from "../../data/europa-2026/jogadores-resto.json";
import repetidosJson from "../../data/repetidos-removidos.json";
import { comArtigo } from "./artigos";
import { diasEntre, inicioDaTemporada, mesDe, somarDias } from "./calendario";
import { cruzaOAno, inicioDaPreTemporada, ligaCruzaOAno } from "./ciclos";
import {
  FASE_LIGA, agregado, avancarFases, chaveDaPartida, criarTemporada, decidePorPenaltis, ehSerie, temporadaEncerrada,
} from "./competicoes";
import { avancarCopasDeClubes, criarCopasDeClubes, viradaDasCopasDoCiclo } from "./copas";
import { aplicarLesao, nomeDaLesao, passarDiaDaLesao, sortearLesao, tempoDeLesao } from "./lesoes";
import { COTA_TV_ESTADUAL, COTA_TV_RODADA, MINIMO_POSICAO, RECUPERACAO_POR_DIA, TEMPORADA_INICIAL } from "./constantes";
import { depoisDoMeuJogo, expirarConvites } from "./carreira";
import { avisarContratos, cicloDoClubeId, garantirContratos } from "./contratos";
import { melhorEmCampo, notasDaPartida } from "./notas";
import { registrarRecordes } from "./trofeus";
import { atualizarConfianca, definirObjetivo } from "./diretoria";
import { escalarAutomatico, forcaDoTime } from "./forca";
import { lancar, marcarFolhaAprovada, precoDeReferencia, processarMes, publicoDoJogo } from "./financas";
import { elencoReal, gerarElenco, type JogadorReal } from "./gerador";
import { completarLivres, elencoDe, gerarPropostas, reescalar, transferenciasDaIa } from "./mercado";
import { enviarMensagem } from "./mensagens";
import {
  cobrancasDaDisputa, disputarPenaltis, eventosParaGuardar, iniciarPartida, montarLado, simularAteOFim, type DisputaDePenaltis, type LadoVivo, type PartidaViva,
} from "./partida";
import { criarRng, rngPara } from "./rng";
import { avancarCopa, criarCopa } from "./copa";
import { concluirObras } from "./estadio";
import { capturarResultadoDoTecnico, encerrarTemporada, fecharTemporadaDoTecnico, inicioDaProximaTemporada, virarJogadoresDoCiclo } from "./temporada";
import { PAISES, avancarTorneios, competicoesDoUsuario, criarTorneios, inicioDoAno, simulacaoRapida, tabelaDoTorneio, viradaDasLigas } from "./torneios";
import { jogarRapido } from "./rapida";
import {
  aplicarJogoDeSelecoes, atualizarConcentracoes, avancarSelecoes, depoisDoJogoRapido, ehCompeticaoDeSelecoes, elencoDaSelecao,
  ehSelecao, nacionalidadeDoPais, paisDaSelecao, selecoesDoJogoNovo,
} from "./selecoes";
import type { Clube, Estilo, EstadoJogo, Formacao, Jogador, Partida, SerieClube, Tatica } from "./tipos";

export interface FichaClube {
  id: string;
  nome: string;
  sigla: string;
  cidade: string;
  estado: string;
  serie?: string;
  cores: { primaria: string; secundaria: string };
  estadio: { nome: string; capacidade: number };
  fundacao: number;
  rival: string | null;
  torcida: number;
  reputacao: number;
  forcaElenco: { min: number; max: number };
  caixaInicial: number;
  /** Clube de fora do Brasil: o código do país ("AR", "UY"...). */
  pais?: string;
  /** Liga que ele joga em 2026: o código do país (primeira divisão) ou com o nível no fim ("AR2"); falta: a primeira. */
  liga?: string;
  /** Clube leve: entra no jogo sem jogadores (`Clube.leve`). */
  leve?: boolean;
}

export const FICHAS: FichaClube[] = clubesJson.clubes as FichaClube[];
/** Clubes da Série D. */
export const RESERVA: FichaClube[] = reservaJson.clubes as FichaClube[];
/** Clubes que jogam só o estadual. */
export const FICHAS_ESTADUAIS: FichaClube[] = estaduaisClubesJson.clubes as FichaClube[];
/**
 * Clubes de fora do Brasil: os outros países da América, as 7 ligas da Europa (1ª, 2ª e 3ª divisão; a 3ª, leve), a 1ª
 * divisão de outros 16 países da Europa e a 1ª do Japão, da Coreia do Sul, da Arábia Saudita, da Austrália e de 25 países da
 * África e da Ásia.
 */
export const FICHAS_EXTERIOR: FichaClube[] = [...(exteriorClubesJson.clubes as FichaClube[]), ...(europaClubesJson.clubes as FichaClube[]),
  ...(europaSegundasJson.clubes as FichaClube[]), ...(europaTerceirasJson.clubes as FichaClube[]), ...(europaOutrosJson.clubes as FichaClube[]),
  ...(asiaClubesJson.clubes as FichaClube[]), ...(mundoClubesJson.clubes as FichaClube[]), ...(restoClubesJson.clubes as FichaClube[])];
/** Quem joga cada estadual (sigla do estado → ids dos clubes). */
export const PARTICIPANTES_ESTADUAIS = estaduaisJson.participantes as Record<string, string[]>;
/**
 * Elencos de verdade (tools/elencos/montar.ts e tools/times/montar.ts): Séries A a D, clubes dos estaduais e das
 * ligas de fora. Clube sem elenco aqui ganha um gerado.
 */
export const ELENCOS_REAIS = { ...(jogadoresJson.elencos as Record<string, JogadorReal[]>), ...(exteriorJogadoresJson.elencos as Record<string, JogadorReal[]>),
  ...(europaJogadoresJson.elencos as Record<string, JogadorReal[]>), ...(europaSegundasJogadoresJson.elencos as Record<string, JogadorReal[]>),
  ...(europaOutrosJogadoresJson.elencos as Record<string, JogadorReal[]>), ...(asiaJogadoresJson.elencos as Record<string, JogadorReal[]>),
  ...(mundoJogadoresJson.elencos as Record<string, JogadorReal[]>), ...(restoJogadoresJson.elencos as Record<string, JogadorReal[]>) };

/** Tática inicial dos clubes da IA: os fortes atacam mais, os fracos se fecham. */
function taticaDaIa(ficha: FichaClube, rng: ReturnType<typeof criarRng>): Tatica {
  const forca = (ficha.forcaElenco.min + ficha.forcaElenco.max) / 2;
  // R199: as formações novas entram na escolha (o mesmo sorteio de antes, uma só vez).
  const pesos: Partial<Record<Formacao, number>> = {
    "4-4-2": 4, "4-3-3": 3, "4-2-3-1": 2, "4-5-1": 1.5, "4-1-4-1": 0.5, "4-3-1-2": 1, "3-5-2": 1, "3-4-3": 0.5, "3-4-2-1": 0.25, "5-3-2": 0.75, "5-4-1": 0.25,
  };
  const formacao = rng.escolherPeso<Formacao>(Object.keys(pesos) as Formacao[], (f) => pesos[f] ?? 0);
  const estilos: Estilo[] = forca >= 72 ? ["ofensivo", "posse", "equilibrado"] : forca >= 55 ? ["equilibrado", "equilibrado", "ofensivo", "contra-ataque"] : ["equilibrado", "defensivo", "contra-ataque"];
  return { formacao, estilo: rng.escolher(estilos), marcacao: rng.chance(0.25) ? "pressao" : "normal", jogadas: rng.chance(0.5) ? "meio" : "pontas" };
}

function criarClube(ficha: FichaClube, serie: SerieClube, rng: ReturnType<typeof criarRng>): Clube {
  return {
    id: ficha.id, nome: ficha.nome, sigla: ficha.sigla, cidade: ficha.cidade, estado: ficha.estado, serie,
    cores: { ...ficha.cores }, estadio: { ...ficha.estadio }, fundacao: ficha.fundacao, rival: ficha.rival,
    torcida: ficha.torcida, reputacao: ficha.reputacao, forcaElenco: { ...ficha.forcaElenco },
    caixa: ficha.caixaInicial,
    ...(ficha.leve ? { leve: true } : {}),
    precoIngresso: precoDeReferencia(serie),
    moral: 60,
    tatica: taticaDaIa(ficha, rng),
    escalacao: { titulares: [], reservas: [] },
    extrato: [],
    resumoFinanceiro: {},
  };
}

/**
 * Clubes que ainda faltam no jogo (os da Série D, os só do estadual e os de fora), com os elencos: no jogo novo e
 * ao abrir um save de antes deles. Marca também quem joga cada estadual. Devolve quantos clubes entraram.
 */
export function juntarClubesNovos(estado: EstadoJogo, rng: ReturnType<typeof criarRng>): number {
  let novos = 0;
  const criar = (ficha: FichaClube, serie: SerieClube) => {
    if (estado.clubes[ficha.id]) return;
    const clube = criarClube(ficha, serie, rng);
    if (ficha.pais) { clube.pais = ficha.pais; clube.liga = ficha.liga ?? ficha.pais; }
    estado.clubes[ficha.id] = clube;
    novos++;
  };
  for (const ficha of RESERVA) criar(ficha, "D");
  for (const ficha of FICHAS_ESTADUAIS) criar(ficha, "estadual");
  for (const ficha of FICHAS_EXTERIOR) criar(ficha, "exterior");
  for (const [uf, ids] of Object.entries(PARTICIPANTES_ESTADUAIS)) {
    for (const id of ids) if (estado.clubes[id]) estado.clubes[id].estadual = uf;
  }
  // Elenco para quem não tem (os clubes novos e os da Série D que ainda não tinham, ou só tinham o da Copa).
  const comElenco = new Set(Object.values(estado.jogadores).map((j) => j.clubeId));
  for (const clube of Object.values(estado.clubes)) {
    if (clube.elencoDaCopa) {
      for (const j of elencoDe(estado, clube.id)) delete estado.jogadores[j.id];
      delete clube.elencoDaCopa;
      comElenco.delete(clube.id);
    }
    // As seleções não têm elenco próprio (a da Espanha tem todos os convocados em clubes do jogo).
    if (comElenco.has(clube.id) || clube.leve || clube.serie === "selecao") continue;
    criarElenco(estado, clube, rng);
    if (estado.selecoes) juntarQuemJogavaFora(estado, clube.id);
  }
  return novos;
}

const semAcento = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/**
 * Save com as seleções que ganha um clube novo (os da Europa, nov/2026): quem a seleção tinha como jogando fora
 * (`clubeFora`) e agora aparece no elenco do clube novo (mesmo nome e nacionalidade) é a mesma pessoa. Fica o jogador
 * do save (com os jogos pela seleção e a convocação), agora no clube, com a força e o salário do elenco novo.
 */
export function juntarQuemJogavaFora(estado: EstadoJogo, clubeId: string) {
  const deFora = new Map<string, Jogador>();
  for (const j of Object.values(estado.jogadores)) if (j.clubeFora) deFora.set(`${semAcento(j.nome)}|${j.nacionalidade}`, j);
  if (!deFora.size) return;
  for (const novo of Object.values(estado.jogadores)) {
    if (novo.clubeId !== clubeId) continue;
    const antigo = deFora.get(`${semAcento(novo.nome)}|${novo.nacionalidade}`);
    if (!antigo) continue;
    Object.assign(antigo, { clubeId, posicao: novo.posicao, lado: novo.lado, forca: novo.forca, salario: novo.salario });
    delete antigo.clubeFora;
    delete estado.jogadores[novo.id];
    deFora.delete(`${semAcento(novo.nome)}|${novo.nacionalidade}`);
  }
  const clube = estado.clubes[clubeId];
  clube.escalacao = escalarAutomatico(elencoDe(estado, clubeId), clube.tatica.formacao, clube.tatica.jogadas);
}

/**
 * Nacionalidades corrigidas (R123, nov/2026, "Cristiano Ronaldo estava com bandeira da Arábia Saudita"): os montadores das
 * listas davam a nacionalidade do país do clube a quem vinha de um país que eles não conheciam. No save já começado, quem
 * tem nas listas uma nacionalidade diferente da do país do clube (nome único nas listas) e ainda está com a do país do
 * clube ganha a certa; sai da convocação da seleção errada e perde os jogos por ela. Rodar de novo não muda nada.
 */
export function acertarNacionalidades(estado: EstadoJogo) {
  const certa = new Map<string, { nac: string; errada: string } | null>();
  for (const [clubeId, reais] of Object.entries(ELENCOS_REAIS)) {
    const pais = estado.clubes[clubeId]?.pais;
    const doPais = pais ? PAISES[pais]?.nacionalidade : undefined;
    if (!doPais) continue;
    for (const r of reais) {
      if (!r.nacionalidade || r.nacionalidade === doPais) continue;
      certa.set(r.nome, certa.has(r.nome) ? null : { nac: r.nacionalidade, errada: doPais });
    }
  }
  const mudaram = new Set<number>();
  for (const j of Object.values(estado.jogadores)) {
    const c = certa.get(j.nome);
    if (!c || j.nacionalidade !== c.errada) continue;
    j.nacionalidade = c.nac;
    delete j.selecao;
    delete j.convocado;
    mudaram.add(j.id);
  }
  if (!mudaram.size || !estado.selecoes) return;
  for (const [selId, ids] of Object.entries(estado.selecoes.convocados)) {
    const nac = nacionalidadeDoPais(paisDaSelecao(selId));
    estado.selecoes.convocados[selId] = ids.filter((id) => !mudaram.has(id) || estado.jogadores[id]?.nacionalidade === nac);
  }
}

/**
 * Jogador em dois clubes (R130, nov/2026: "o Riyad Mahrez aparece em dois clubes ao mesmo tempo"): as listas tiraram a cópia
 * que sobrava (`tools/elencos/repetidos.ts`). No save começado, a cópia que está num clube cuja lista não tem mais o jogador
 * sai, se houver outra (mesmo nome, mesma nacionalidade, idade a até 1 ano) num clube cuja lista tem. Nunca sai jogador do
 * clube do usuário, convocado, emprestado ou ligado a uma seleção, nem quem deixaria a posição abaixo do mínimo. Rodar de
 * novo não muda nada.
 */
export function tirarRepetidos(estado: EstadoJogo) {
  // Só as cópias que a ferramenta tirou das listas (clube|nome): um jogador criado pelo jogo com o mesmo nome de um de
  // verdade nunca sai (sem isso, abrir um jogo novo tirava uns 12 assim).
  const removidos = new Set(repetidosJson.removidos);
  const naLista = (clubeId: string | null | undefined, nome: string) => !!clubeId && !!ELENCOS_REAIS[clubeId]?.some((r) => r.nome === nome);
  const porNome = new Map<string, Jogador[]>();
  for (const j of Object.values(estado.jogadores)) {
    if (!j.nome.includes(" ") || !j.clubeId) continue;
    porNome.set(j.nome, [...(porNome.get(j.nome) ?? []), j]);
  }
  const meu = estado.tecnico.clubeId;
  // Quantos cada clube tem em cada posição (uma passada só: são ~70 mil jogadores).
  const contagem = new Map<string, number>();
  for (const x of Object.values(estado.jogadores)) if (x.clubeId) contagem.set(`${x.clubeId}|${x.posicao}`, (contagem.get(`${x.clubeId}|${x.posicao}`) ?? 0) + 1);
  const conta = (clubeId: string, pos: string) => `${clubeId}|${pos}`;
  for (const [nome, js] of porNome) {
    if (js.length < 2) continue;
    for (const j of js) {
      if (!removidos.has(`${j.clubeId}|${nome}`) || naLista(j.clubeId, nome)) continue;
      if (j.clubeId === meu || j.convocado || j.emprestimo || j.clubeFora || ehSelecao(j.clubeId!)) continue;
      const outro = js.find((o) => o !== j && o.clubeId !== j.clubeId && o.nacionalidade === j.nacionalidade && Math.abs(o.idade - j.idade) <= 1 && naLista(o.clubeId, nome));
      if (!outro) continue;
      const k = conta(j.clubeId!, j.posicao);
      if (contagem.get(k)! <= MINIMO_POSICAO[j.posicao]) continue;
      contagem.set(k, contagem.get(k)! - 1);
      const clube = estado.clubes[j.clubeId!];
      delete estado.jogadores[j.id];
      if (clube?.escalacao) {
        clube.escalacao = {
          titulares: clube.escalacao.titulares.map((id) => (id === j.id ? null : id)),
          reservas: clube.escalacao.reservas.filter((id) => id !== j.id),
        };
      }
    }
  }
}

function criarElenco(estado: EstadoJogo, clube: Clube, rng: ReturnType<typeof criarRng>) {
  const proximoId = () => estado.proximoIdJogador++;
  const reais = ELENCOS_REAIS[clube.id];
  const nacionalidade = clube.pais ? PAISES[clube.pais]?.nacionalidade : undefined;
  for (const j of reais ? elencoReal(rng, clube, reais, proximoId, nacionalidade) : gerarElenco(rng, clube, proximoId, undefined, nacionalidade)) estado.jogadores[j.id] = j;
  clube.escalacao = escalarAutomatico(elencoDe(estado, clube.id), clube.tatica.formacao, clube.tatica.jogadas);
}

/**
 * Clube leve (sem jogadores) ganha o elenco: quando o técnico o assume ou quando ele entra numa partida com a
 * simulação completa. Devolve se precisou criar.
 */
export function garantirElenco(estado: EstadoJogo, clubeId: string): boolean {
  const clube = estado.clubes[clubeId];
  if (!clube?.leve) return false;
  delete clube.leve;
  if (Object.values(estado.jogadores).some((j) => j.clubeId === clubeId)) return false;
  criarElenco(estado, clube, rngPara(estado.semente, `elenco/${clubeId}/${estado.temporada}`));
  garantirContratos(estado, estado.temporada + 1);
  return true;
}

/**
 * Save de antes dos times novos (nov/2026): entram os clubes da Série D, os só do estadual e os de fora, com os
 * elencos. Se a temporada ainda não começou, a Série D e as ligas de fora já valem para ela; os estaduais (de janeiro
 * a março) e, com a temporada em andamento, todos os torneios começam na próxima.
 */
export function juntarAoSaveAntigo(estado: EstadoJogo) {
  if (estado.torneios) return;
  juntarClubesNovos(estado, rngPara(estado.semente, "mundo/clubes-novos"));
  const comecou = estado.partidas.some((p) => p.jogada);
  if (!comecou && estado.data < somarDias(inicioDaTemporada(estado.temporada), 1)) criarTorneios(estado, { semEstaduais: true });
  else estado.torneios = {};
}

/**
 * Listas dos estaduais e das ligas de fora corrigidas (nov/2026: entravam os rebaixados do ano anterior citados nas
 * páginas, quem desistiu e quem perdeu a final da segunda divisão). No save que já tem os times novos, entram os que
 * faltavam (com elenco) e cada clube fica com o estadual e a liga das listas atuais: os campeonatos da próxima
 * temporada saem certos; os da temporada em andamento seguem como estão. Quem saiu das listas continua no jogo, com os
 * jogadores, sem estadual nem liga. A Série D do save não muda (ela já mudou com os acessos e as quedas), nem a divisão
 * dos clubes de fora nos países em que o save já tem a segunda divisão.
 */
export function acertarParticipantes(estado: EstadoJogo) {
  if (!estado.torneios) return;
  // Países em que o save já tem a segunda divisão (nov/2026): lá o acesso e a queda mudam a divisão dos clubes, e vale a
  // do save. Nos outros (save de antes dela), vale a das listas.
  const comSegunda = new Set(Object.values(estado.clubes).flatMap((c) => (c.liga?.endsWith("2") ? [c.liga.slice(0, 2)] : [])));
  juntarClubesNovos(estado, rngPara(estado.semente, "mundo/clubes-novos-2"));
  const ufDoClube = new Map(Object.entries(PARTICIPANTES_ESTADUAIS).flatMap(([uf, ids]) => ids.map((id) => [id, uf] as const)));
  const ligaDoClube = new Map(FICHAS_EXTERIOR.map((f) => [f.id, f.liga ?? f.pais]));
  for (const c of Object.values(estado.clubes)) {
    const uf = ufDoClube.get(c.id);
    if (uf) c.estadual = uf;
    else delete c.estadual;
    if (c.serie !== "exterior") continue;
    const liga = ligaDoClube.get(c.id);
    if (!liga) delete c.liga;
    else if (!c.liga || !comSegunda.has(liga.slice(0, 2)) || c.liga.slice(0, 2) !== liga.slice(0, 2)) c.liga = liga;
  }
}

export function novoJogo(opcoes: { nomeTecnico: string; clubeId: string; semente?: number }): EstadoJogo {
  const semente = opcoes.semente ?? Math.floor(Math.random() * 2 ** 31);
  const rng = rngPara(semente, "mundo");
  const estado: EstadoJogo = {
    versao: 1,
    semente,
    temporada: TEMPORADA_INICIAL,
    data: somarDias(inicioDaTemporada(TEMPORADA_INICIAL), -7),
    tecnico: { nome: opcoes.nomeTecnico.trim() || "Técnico", clubeId: opcoes.clubeId, confiancaDiretoria: 60, confiancaTorcida: 60 },
    objetivo: { descricao: "", posicaoAlvo: 20 },
    clubes: {},
    jogadores: {},
    proximoIdJogador: 1,
    series: {} as EstadoJogo["series"],
    partidas: [],
    mensagens: [],
    proximoIdMensagem: 1,
    historico: [],
    config: { velocidade: 2, escalacaoAutomatica: false },
  };
  for (const ficha of FICHAS) estado.clubes[ficha.id] = criarClube(ficha, ficha.serie as SerieClube, rng);
  for (const ficha of RESERVA) estado.clubes[ficha.id] = criarClube(ficha, "D", rng);

  // Séries A, B e C primeiro (os sorteios dos 60 clubes são os de sempre), depois os outros clubes.
  for (const clube of Object.values(estado.clubes)) {
    if (clube.serie === "D") continue;
    const proximoId = () => estado.proximoIdJogador++;
    const reais = ELENCOS_REAIS[clube.id];
    for (const j of reais ? elencoReal(rng, clube, reais, proximoId) : gerarElenco(rng, clube, proximoId)) estado.jogadores[j.id] = j;
  }
  juntarClubesNovos(estado, rng);
  // O técnico treina qualquer clube (nov/2026): das séries, da Série D, só do estadual ou de fora.
  if (!estado.clubes[opcoes.clubeId]) throw new Error("Clube inválido");
  // O técnico começa com a reputação do clube que o contratou (clube leve ganha o elenco).
  garantirElenco(estado, opcoes.clubeId);
  estado.tecnico.reputacao = estado.clubes[opcoes.clubeId].reputacao;
  completarLivres(estado, "inicio");
  garantirContratos(estado, TEMPORADA_INICIAL);

  const meu = estado.clubes[opcoes.clubeId];
  meu.tatica = { formacao: "4-4-2", estilo: "equilibrado", marcacao: "normal", jogadas: "meio" };
  // Os elencos de todos os clubes numa passada só (na mesma ordem de `elencoDe`): um `elencoDe` por clube varria os ~70
  // mil jogadores ~3 mil vezes e deixava o jogo novo lento (nov/2026).
  const elencos = new Map<string, Jogador[]>();
  for (const j of Object.values(estado.jogadores)) {
    if (!j.clubeId) continue;
    const lista = elencos.get(j.clubeId);
    if (lista) lista.push(j);
    else elencos.set(j.clubeId, [j]);
  }
  for (const clube of Object.values(estado.clubes)) {
    clube.escalacao = escalarAutomatico(elencos.get(clube.id) ?? [], clube.tatica.formacao, clube.tatica.jogadas);
  }

  criarTemporada(estado);
  // Com estaduais, a temporada começa em janeiro, uma semana antes deles.
  if (Object.keys(estado.torneios ?? {}).some((id) => id.startsWith("E-"))) estado.data = inicioDoAno(TEMPORADA_INICIAL);
  estado.tecnico.desde = estado.data;
  criarCopa(estado);
  // Libertadores, Sul-Americana, as copas da Concacaf, as regionais do Brasil e as nacionais de fora (as de 2026).
  criarCopasDeClubes(estado);
  // As 51 seleções da América, com as convocações de verdade, as competições do ano e os amistosos de março.
  selecoesDoJogoNovo(estado);
  estado.objetivo = definirObjetivo(estado);
  enviarMensagem(estado, {
    tipo: "diretoria",
    titulo: `Bem-vindo ${comArtigo("ao", meu)}!`,
    texto: `A diretoria confia no seu trabalho. Objetivo para ${TEMPORADA_INICIAL}: ${estado.objetivo.descricao}. Caixa disponível: R$ ${meu.caixa.toLocaleString("pt-BR")}.`,
  });
  marcarFolhaAprovada(estado);
  // Os primeiros jovens da base (R194), com sorteio próprio: o resto do mundo não muda.
  garantirBase(estado);
  return estado;
}

/** Força estimada de um clube antes de gerar os jogadores (para a tela de escolha). */
export function forcaEstimada(ficha: FichaClube): number {
  return Math.round(ficha.forcaElenco.min + (ficha.forcaElenco.max - ficha.forcaElenco.min) * 0.8);
}

// ---- calendário --------------------------------------------------------------------

export function partidasDoDia(estado: EstadoJogo, data = estado.data): Partida[] {
  return estado.partidas.filter((p) => p.data === data);
}

export function jogosPendentesHoje(estado: EstadoJogo): Partida[] {
  return partidasDoDia(estado).filter((p) => !p.jogada);
}

/** O jogo do usuário hoje: o da seleção dele (se ela joga, é esse que ele dirige) ou o do clube. */
export function meuJogoHoje(estado: EstadoJogo): Partida | undefined {
  const meu = estado.tecnico.clubeId;
  const selecao = estado.tecnico.selecao;
  const hoje = jogosPendentesHoje(estado);
  return (selecao ? hoje.find((p) => p.mandante === selecao || p.visitante === selecao) : undefined)
    ?? hoje.find((p) => p.mandante === meu || p.visitante === meu);
}

/** O time que o usuário dirige numa partida (o clube ou a seleção), ou undefined. */
export function meuTimeNaPartida(estado: EstadoJogo, p: Pick<Partida, "mandante" | "visitante">): string | undefined {
  const meus = [estado.tecnico.selecao, estado.tecnico.clubeId].filter((x): x is string => !!x);
  return meus.find((id) => id === p.mandante || id === p.visitante);
}

/** Os jogadores que podem jogar por um time: o elenco do clube ou os convocados da seleção. */
export function elencoDoTime(estado: EstadoJogo, id: string): Jogador[] {
  return ehSelecao(id) ? elencoDaSelecao(estado, id) : elencoDe(estado, id);
}

export function proximoJogoDoClube(estado: EstadoJogo, clubeId = estado.tecnico.clubeId): Partida | undefined {
  return estado.partidas.find((p) => !p.jogada && (p.mandante === clubeId || p.visitante === clubeId));
}

export function proximaDataComJogo(estado: EstadoJogo): string | undefined {
  return estado.partidas.find((p) => !p.jogada && p.data > estado.data)?.data;
}

/**
 * Dia em que o jogo começa para quem escolhe este clube: o começo da pré-temporada do país dele (ciclos.ts): 3 de janeiro no
 * Brasil, 1º de julho na Europa, 1º de setembro na Austrália (R144). Nunca antes do dia em que o mundo é montado.
 */
export function dataDeInicioDoClube(clube: Clube): string {
  return inicioDaPreTemporada(clube.pais ?? "BR", TEMPORADA_INICIAL);
}

/**
 * Pré-simulação do mundo (R144): simula tudo o que já devia ter acontecido até `ate` (os campeonatos que começaram antes
 * de o clube do usuário começar). Um passo por dia de jogos, devolvendo a fração feita (0 a 1), para a tela mostrar uma barra
 * de progresso e deixar o iPhone respirar entre os passos. O clube do usuário fica como estava: não gasta nem recebe nada e
 * as mensagens da pré-simulação não chegam. Quem começa no dia em que o mundo é montado (o Brasil) não simula nada.
 */
export function* preSimularMundo(estado: EstadoJogo, ate: string): Generator<number, void, void> {
  if (estado.data >= ate) return;
  const inicio = estado.data;
  const total = diasEntre(inicio, ate);
  const meu = estado.clubes[estado.tecnico.clubeId];
  const t = estado.tecnico;
  const antes = { caixa: meu.caixa, extrato: [...meu.extrato], resumo: { ...meu.resumoFinanceiro }, diretoria: t.confiancaDiretoria, torcida: t.confiancaTorcida, reputacao: t.reputacao };
  const primeiraMensagem = estado.proximoIdMensagem;
  for (let seguranca = 0; seguranca < 5000 && estado.data < ate; seguranca++) {
    const proxima = proximaDataComJogo(estado);
    if (proxima && proxima < ate) {
      processarDias(estado, proxima);
      simularDia(estado);
    } else processarDias(estado, ate);
    yield diasEntre(inicio, estado.data) / total;
  }
  meu.caixa = antes.caixa;
  meu.extrato = antes.extrato;
  meu.resumoFinanceiro = antes.resumo;
  // Se o clube dele jogou (as copas da UEFA de janeiro a maio, por exemplo), os jogos foram com a escalação automática e não
  // contam para a confiança nem para a reputação do técnico.
  t.confiancaDiretoria = antes.diretoria;
  t.confiancaTorcida = antes.torcida;
  t.reputacao = antes.reputacao;
  delete t.avisoDeRisco;
  estado.mensagens = estado.mensagens.filter((m) => m.id < primeiraMensagem);
  estado.tecnico.desde = estado.data;
}

/** Faz a pré-simulação de uma vez (testes e quem não precisa de barra de progresso). */
export function prepararMundoAte(estado: EstadoJogo, ate: string) {
  for (const _ of preSimularMundo(estado, ate)) void _;
}

/**
 * Pré-temporada do clube do usuário: nenhum jogo dele nos últimos 30 dias e o próximo a pelo menos 4 dias. Vale no começo
 * do jogo e em cada virada (Brasil em janeiro, Europa em julho). O botão "Pular para o início da temporada" é o Avançar.
 */
export function emPreTemporada(estado: EstadoJogo): boolean {
  const meu = estado.tecnico.clubeId;
  const proximo = proximoJogoDoClube(estado);
  if (!proximo || diasEntre(estado.data, proximo.data) < 4) return false;
  const limite = somarDias(estado.data, -30);
  return !estado.partidas.some((p) => p.jogada && p.data >= limite && (p.mandante === meu || p.visitante === meu));
}

const minuscula = (t: string) => t[0].toLowerCase() + t.slice(1);

/** Passa os dias até `ate`: recuperação, lesões, virada de mês, propostas e janela de julho. */
export function processarDias(estado: EstadoJogo, ate: string) {
  const dias = diasEntre(estado.data, ate);
  const meu = estado.tecnico.clubeId;
  for (let i = 1; i <= dias; i++) {
    const dia = somarDias(estado.data, 1);
    const mudouMes = mesDe(dia) !== mesDe(estado.data);
    estado.data = dia;
    for (const j of Object.values(estado.jogadores)) {
      j.energia = Math.min(100, j.energia + RECUPERACAO_POR_DIA);
      if ((j.lesaoDias > 0 || j.recaida) && passarDiaDaLesao(j) && j.clubeId === meu) {
        const recaida = j.recaida ? " Nos próximos dias ele ainda tem risco de recaída: vá com calma." : "";
        enviarMensagem(estado, { tipo: "lesao", titulo: `${j.nome} recuperado`, texto: `${j.nome} está liberado pelo departamento médico.${recaida}` });
      }
    }
    // Base do usuário (R194): nasce no jogo novo, no save antigo e ao trocar de clube; o treino é cobrado na virada do mês.
    garantirBase(estado);
    if (mudouMes) {
      processarMes(estado, dia);
      treinarBase(estado, dia);
    }
    // Seleções: quem está concentrado (fora dos clubes) e as convocações.
    atualizarConcentracoes(estado);
    concluirObras(estado, dia);
    gerarPropostas(estado, dia);
    expirarConvites(estado, dia);
    avisarContratos(estado, dia);
    // 1º de julho: viram as ligas de agosto a maio (campeão, acesso e queda, temporada nova).
    if (dia.endsWith("-07-01")) {
      virarJogadoresDoCiclo(estado);
      // O técnico de um clube de agosto a maio fecha a temporada dele agora (R146): o resultado sai antes de as ligas virarem.
      const resultadoDoTecnico = capturarResultadoDoTecnico(estado);
      const ligasAcabaram = Object.values(estado.torneios ?? {}).some((t) => !!t && ligaCruzaOAno(t.id) && t.fase === "encerrada");
      const noticias = viradaDasLigas(estado);
      viradaDasCopasDoCiclo(estado, ligasAcabaram);
      if (resultadoDoTecnico) fecharTemporadaDoTecnico(estado, resultadoDoTecnico);
      if (noticias.length) enviarMensagem(estado, { tipo: "temporada", titulo: "Fim da temporada da liga", texto: noticias.join(" ") });
    }
    if (dia.endsWith("-07-01") || dia.endsWith("-07-15")) {
      const noticias = transferenciasDaIa(estado, dia);
      if (noticias.length) {
        enviarMensagem(estado, { tipo: "mercado", titulo: "Janela de transferências", texto: noticias.slice(0, 8).join(" ") });
      }
    }
  }
}

export type ResultadoAvanco =
  | { tipo: "jogos-hoje"; meuJogo?: Partida }
  | { tipo: "nova-temporada" }
  /** Os últimos jogos do ano eram de campeonatos que o usuário não acompanha: a temporada acabou, falta encerrar. */
  | { tipo: "fim-dos-jogos" }
  | { tipo: "nada" };

/**
 * Botão "Avançar": se há jogos hoje, eles precisam ser jogados; senão vai para
 * a próxima data com jogo; com a temporada encerrada, faz a virada.
 */
export function avancar(estado: EstadoJogo): ResultadoAvanco {
  let andou = false;
  // Com a temporada já encerrada ao tocar no botão (as ligas e copas de agosto a maio ainda têm jogos de dezembro), quem
  // tocou já confirmou o "Encerrar a temporada": os jogos que sobram saem e a virada vem no mesmo toque (R145).
  const jaEncerrada = temporadaEncerrada(estado);
  // Dia só com jogos que o usuário não acompanha (Série D dos outros, outros estaduais, ligas de fora): passa direto.
  for (let seguranca = 0; seguranca < 1000; seguranca++) {
    const pendentes = jogosPendentesHoje(estado);
    if (pendentes.length) {
      const acompanha = competicoesDoUsuario(estado);
      if (pendentes.some((p) => acompanha.has(p.serie))) return { tipo: "jogos-hoje", meuJogo: meuJogoHoje(estado) };
      simularDia(estado);
      andou = true;
      continue;
    }
    if (temporadaEncerrada(estado)) {
      // O técnico de um clube de agosto a maio não encerra nada em dezembro: só o mundo do ano civil vira (R146).
      if (cruzaOAno(cicloDoClubeId(estado, estado.tecnico.clubeId))) {
        const resta = proximaDataComJogo(estado);
        if (resta && resta < inicioDaProximaTemporada(estado)) {
          processarDias(estado, resta);
          continue;
        }
        encerrarTemporada(estado);
        andou = true;
        continue;
      }
      // As ligas que cruzam o ano (agosto a maio) ainda jogam até a pausa do fim de ano: os jogos de antes da temporada
      // nova saem primeiro (senão a virada, que pula para janeiro, os deixaria para trás).
      const resta = proximaDataComJogo(estado);
      if (resta && resta < inicioDaProximaTemporada(estado)) {
        processarDias(estado, resta);
        continue;
      }
      // A virada só no botão "Encerrar a temporada" (ele pergunta antes quem sai de graça): se os últimos jogos do ano
      // eram de fora (a 2ª divisão da Argentina termina depois da final da Série C), este Avançar para aqui (R79).
      if (andou && !jaEncerrada) return { tipo: "fim-dos-jogos" };
      encerrarTemporada(estado);
      return { tipo: "nova-temporada" };
    }
    const proxima = proximaDataComJogo(estado);
    if (!proxima) return { tipo: "nada" };
    processarDias(estado, proxima);
    // Em 1º de julho acabou a temporada do técnico de um clube de agosto a maio: abre a tela de fim da temporada.
    if (estado.fimDeTemporadaPendente) {
      delete estado.fimDeTemporadaPendente;
      return { tipo: "nova-temporada" };
    }
  }
  return { tipo: "nada" };
}

/**
 * Save de antes das temporadas reais (R141–R146): as ligas e copas de agosto a maio ganham o ano em que começaram e a liga que já
 * acabou guarda a tabela final (as vagas das copas da UEFA saem dela).
 */
export function acertarCiclos(estado: EstadoJogo) {
  for (const t of Object.values(estado.torneios ?? {})) {
    if (!t || !ligaCruzaOAno(t.id)) continue;
    t.inicio ??= estado.temporada;
    if (t.fase === "encerrada" && t.tipo === "liga") ((estado.ultimaTabela ??= {})[t.id.slice(2)] ??= tabelaDoTorneio(estado, t).map((l) => l.clubeId));
  }
  for (const c of Object.values(estado.copas ?? {})) if (c) c.inicio ??= estado.temporada;
}

/** A temporada do usuário acabou: só quem treina um clube do ano civil fecha a temporada em dezembro, com o botão "Encerrar". */
export function temporadaDoUsuarioEncerrada(estado: EstadoJogo): boolean {
  return !cruzaOAno(cicloDoClubeId(estado, estado.tecnico.clubeId)) && temporadaEncerrada(estado);
}

// ---- dia de jogo -----------------------------------------------------------------------

/** Monta todas as partidas do dia (a do usuário com o lado dele "controlado"). */
export function prepararJogos(estado: EstadoJogo): PartidaViva[] {
  const minhaSelecao = estado.tecnico.selecao;
  // No dia em que a seleção dele joga, o técnico está com ela: o auxiliar dirige o clube (escala e mexe no time).
  const comASelecao = !!minhaSelecao && jogosPendentesHoje(estado).some((p) => p.mandante === minhaSelecao || p.visitante === minhaSelecao);
  const meu = comASelecao ? minhaSelecao! : estado.tecnico.clubeId;
  const elencos = new Map<string, ReturnType<typeof elencoDe>>();
  for (const j of Object.values(estado.jogadores)) {
    if (!j.clubeId) continue;
    const lista = elencos.get(j.clubeId) ?? [];
    lista.push(j);
    elencos.set(j.clubeId, lista);
  }
  // Os jogos da simulação rápida saem em `concluirJogos`, sem partida ao vivo.
  const acompanha = competicoesDoUsuario(estado);
  const hoje = jogosPendentesHoje(estado).filter((p) => !simulacaoRapida(estado, p, acompanha));
  // Clube leve que entra numa partida completa ganha o elenco (e os elencos do dia são montados de novo).
  if (hoje.some((p) => [p.mandante, p.visitante].some((id) => garantirElenco(estado, id)))) {
    elencos.clear();
    for (const j of Object.values(estado.jogadores)) if (j.clubeId) elencos.set(j.clubeId, [...(elencos.get(j.clubeId) ?? []), j]);
  }
  // Seleções: os convocados.
  for (const p of hoje) for (const id of [p.mandante, p.visitante]) if (ehSelecao(id)) elencos.set(id, elencoDaSelecao(estado, id));
  return hoje.map((p) => {
    const lados = [p.mandante, p.visitante].map((id) => {
      const clube = estado.clubes[id];
      if (id !== meu || estado.config.escalacaoAutomatica) {
        const escalacao = escalarAutomatico(elencos.get(id) ?? [], clube.tatica.formacao, clube.tatica.jogadas, ehSelecao(id));
        // O clube do usuário no dia da seleção: o auxiliar escala só este jogo (a escalação do técnico fica guardada).
        if (id === estado.tecnico.clubeId && comASelecao) return montarLado({ ...clube, escalacao }, estado.jogadores, elencos.get(id) ?? [], false);
        clube.escalacao = escalacao;
      }
      return montarLado(clube, estado.jogadores, elencos.get(id) ?? [], id === meu);
    });
    // Estatísticas e campo 2D só na partida do usuário, com sorteios próprios (não mudam o resultado).
    const minha = p.mandante === meu || p.visitante === meu || p.id === estado.modoCopa?.assistir;
    const proprio = (nome: string) => (minha ? rngPara(estado.semente, `${nome}/${p.id}`) : undefined);
    return iniciarPartida(p, lados[0], lados[1], rngPara(estado.semente, `partida/${p.id}`), proprio("estatisticas"), proprio("campo"));
  });
}

/**
 * O time que um clube do computador deve pôr em campo no próximo jogo: a mesma escolha que
 * `prepararJogos` faz no dia (os melhores disponíveis na formação dele), sem mudar nada no jogo.
 */
export function provavelTime(estado: EstadoJogo, clubeId: string): LadoVivo {
  const clube = estado.clubes[clubeId];
  const elenco = elencoDoTime(estado, clubeId);
  const escalacao = escalarAutomatico(elenco, clube.tatica.formacao, clube.tatica.jogadas, ehSelecao(clubeId));
  return montarLado({ ...clube, escalacao }, estado.jogadores, elenco, false);
}

/** `elencos`: os jogadores de cada clube, montados uma vez para o dia (procurar no jogo todo a cada partida pesava). */
function aplicarResultado(estado: EstadoJogo, pv: PartidaViva, elencos: Map<string, Jogador[]>) {
  const p = estado.partidas.find((x) => x.id === pv.partidaId)!;
  // Jogo de seleções: jogos e gols pela seleção, ranking; sem bilheteria, sem a temporada dos clubes.
  if (ehCompeticaoDeSelecoes(p.serie)) {
    aplicarJogoDeSelecoes(estado, pv, p, () => empatadoNoConfronto(estado, p));
    return;
  }
  const rng = rngPara(estado.semente, `pos-jogo/${p.id}`);
  const [lm, lv] = pv.lados;
  const mandante = estado.clubes[p.mandante];
  const visitante = estado.clubes[p.visitante];
  p.gm = lm.gols;
  p.gv = lv.gols;
  p.jogada = true;
  p.eventos = eventosParaGuardar(pv);
  if (decidePorPenaltis(p)) {
    let empate = p.gm === p.gv;
    if (p.perna === 2) {
      const chave = chaveDaPartida(estado, p);
      const [a, b] = chave ? agregado(chave) : [0, 1];
      empate = a === b;
    }
    if (empate) p.penaltis = pv.disputa?.placar ?? disputarPenaltis(rngPara(estado.semente, `penaltis/${p.id}`), pv, estado.jogadores);
  }

  // Dinheiro: bilheteria do mandante (campo neutro não tem) e cota de TV da rodada para os dois (fase de liga).
  if (p.neutro) p.publico = Math.round(rng.real(55_000, 70_000));
  else {
    p.publico = publicoDoJogo(rng, mandante, visitante);
    lancar(mandante, p.data, "bilheteria", `Bilheteria x ${visitante.nome} (${p.publico.toLocaleString("pt-BR")} pagantes)`, p.publico * mandante.precoIngresso);
  }
  if (ehSerie(p.serie) && p.fase === FASE_LIGA[p.serie]) {
    for (const c of [mandante, visitante]) lancar(c, p.data, "tv", "Cota de TV da rodada", COTA_TV_RODADA[p.serie]);
  }
  // Estadual: cota de TV para os clubes das Séries A, B e C.
  if (p.serie.startsWith("E-")) {
    for (const c of [mandante, visitante]) if (ehSerie(c.serie)) lancar(c, p.data, "tv", "Cota de TV do estadual", COTA_TV_ESTADUAL[c.serie]);
  }

  // Jogadores: jogos, gols, cartões, suspensões, lesões e energia.
  for (const [i, lado] of pv.lados.entries()) {
    for (const j of elencos.get(lado.clubeId) ?? []) {
      if (j.suspensaoJogos > 0 && !lado.jogaram.includes(j.id)) j.suspensaoJogos--;
    }
    // R152: jogo sem sofrer gol de quem jogou na defesa e as defesas do goleiro (contra os chutes do outro lado).
    const sofreu = i === 0 ? p.gv : p.gm;
    let goleiro: Jogador | undefined;
    for (const id of lado.jogaram) {
      const j = estado.jogadores[id];
      j.temporada.jogos++;
      j.energia = Math.round(lado.energia[id] ?? j.energia);
      if (sofreu === 0 && (j.posicao === "G" || j.posicao === "Z" || j.posicao === "L")) j.temporada.semSofrer = (j.temporada.semSofrer ?? 0) + 1;
      if (j.posicao === "G") goleiro ??= j;
    }
    const defesas = pv.narracao.filter((e) => e.tipo === "defesa" && e.lado !== i).length;
    if (goleiro && defesas) goleiro.temporada.defesas = (goleiro.temporada.defesas ?? 0) + defesas;
    for (const [idTexto, n] of Object.entries(lado.amarelos)) {
      const j = estado.jogadores[Number(idTexto)];
      j.temporada.amarelos += n;
      if (n === 1) {
        j.amarelosAcumulados++;
        if (j.amarelosAcumulados >= 3) { j.suspensaoJogos = 1; j.amarelosAcumulados = 0; }
      }
    }
    for (const id of lado.expulsos) {
      const j = estado.jogadores[id];
      j.temporada.vermelhos++;
      j.suspensaoJogos = 1;
    }
    for (const id of lado.lesionados) {
      // R197: o tipo e o tempo sorteados no lance (a partida de um save antigo não tem: uma de contato).
      const l = lado.lesoes?.[id] ?? { ...sortearLesao(rng, false, "leve"), risco: "leve" as const };
      aplicarLesao(estado.jogadores[id], l, p.data, l.risco);
    }
  }
  for (const e of p.eventos) {
    if ((e.tipo === "gol" || e.tipo === "gol-penalti") && e.jogador != null && estado.jogadores[e.jogador]) {
      estado.jogadores[e.jogador].temporada.gols++;
      if (e.outro != null && estado.jogadores[e.outro]) estado.jogadores[e.outro].temporada.assistencias++;
    }
  }
  // Notas: entram na média da temporada de cada um, e o melhor em campo fica na partida.
  const notas = notasDaPartida(pv, estado.jogadores, estado.semente);
  for (const n of notas) {
    const t = estado.jogadores[n.jogadorId].temporada;
    t.notas = Math.round(((t.notas ?? 0) + n.nota) * 10) / 10;
    t.avaliados = (t.avaliados ?? 0) + 1;
  }
  p.melhor = melhorEmCampo(notas)?.jogadorId;
  registrarRecordes(estado, p);

  // Moral.
  const ajustar = (c: Clube, d: number) => { c.moral = Math.max(20, Math.min(100, c.moral + d)); };
  if (p.gm > p.gv) { ajustar(mandante, 6); ajustar(visitante, -6); }
  else if (p.gm < p.gv) { ajustar(mandante, -6); ajustar(visitante, 6); }
  else { ajustar(mandante, -1); ajustar(visitante, 1); }

  // Usuário: confiança e avisos.
  const meu = estado.tecnico.clubeId;
  if (p.mandante === meu || p.visitante === meu) {
    atualizarConfianca(estado, p);
    depoisDoMeuJogo(estado, p);
    const lado = p.mandante === meu ? lm : lv;
    const avisos: string[] = [];
    for (const id of lado.lesionados) {
      const j = estado.jogadores[id];
      const l = j.lesao;
      const cansado = l?.risco === "alto" ? " Ele jogava cansado, com risco alto." : l?.risco === "medio" ? " Ele jogava com risco médio." : "";
      avisos.push(l ? `${j.nome}: ${minuscula(nomeDaLesao(l))}, fora por cerca de ${tempoDeLesao(j.lesaoDias)}.${cansado}` : `${j.nome} está lesionado (${j.lesaoDias} dias).`);
    }
    for (const j of elencoDe(estado, meu)) {
      if (j.suspensaoJogos > 0 && (lado.expulsos.includes(j.id) || lado.amarelos[j.id])) avisos.push(`${j.nome} está suspenso para o próximo jogo.`);
    }
    if (avisos.length) enviarMensagem(estado, { tipo: "lesao", titulo: "Departamento médico e disciplina", texto: avisos.join(" ") });
  }
}

/** Empate que leva aos pênaltis: no placar (jogo único) ou no agregado (na volta do mata-mata). */
function empatadoNoConfronto(estado: EstadoJogo, p: Partida): boolean {
  if (p.perna !== 2) return p.gm === p.gv;
  const chave = chaveDaPartida(estado, p);
  const [a, b] = chave ? agregado(chave) : [0, 1];
  return a === b;
}

/**
 * A partida ao vivo terminou empatada num jogo que vai para os pênaltis (no placar, se é jogo único, ou no agregado com a
 * ida, se é a volta)? Ainda sem registrar a partida. R165.
 */
export function vaiParaOsPenaltis(estado: EstadoJogo, pv: PartidaViva): boolean {
  const p = estado.partidas.find((x) => x.id === pv.partidaId);
  if (!p || !pv.terminada || !decidePorPenaltis(p)) return false;
  const [gm, gv] = [pv.lados[0].gols, pv.lados[1].gols];
  if (p.perna !== 2) return gm === gv;
  const chave = chaveDaPartida(estado, p);
  if (!chave) return false;
  const [a, b] = agregado({ ...chave, volta: { ...p, gm, gv, jogada: true } });
  return a === b;
}

/**
 * A disputa por pênaltis da partida do usuário, com a ordem de cobrança que ele escolheu para o time dele (os ids de quem
 * está em campo). Usa o mesmo sorteio da disputa de sempre (`penaltis/<partida>`): sem mudar a ordem, o mesmo resultado.
 * Fica em `pv.disputa` e é o que `concluirJogos` registra. R165.
 */
export function disputaDoUsuario(estado: EstadoJogo, pv: PartidaViva, meuLado: 0 | 1, ordem: number[]): DisputaDePenaltis {
  const ordens: (number[] | undefined)[] = [undefined, undefined];
  ordens[meuLado] = ordem;
  pv.disputa = cobrancasDaDisputa(
    rngPara(estado.semente, `penaltis/${pv.partidaId}`), pv, estado.jogadores, ordens, rngPara(estado.semente, `penaltis-tela/${pv.partidaId}`),
  );
  return pv.disputa;
}

/** Termina (se preciso) e registra todas as partidas do dia, depois avança as fases. */
export function concluirJogos(estado: EstadoJogo, vivas: PartidaViva[]): string[] {
  // Os elencos do dia, uma vez só (registrar uma partida não troca ninguém de clube).
  const elencos = new Map<string, Jogador[]>();
  for (const j of Object.values(estado.jogadores)) {
    if (!j.clubeId) continue;
    const lista = elencos.get(j.clubeId);
    if (lista) lista.push(j);
    else elencos.set(j.clubeId, [j]);
  }
  for (const pv of vivas) {
    if (!pv.terminada) simularAteOFim(pv, estado.jogadores);
    aplicarResultado(estado, pv, elencos);
  }
  const acompanha = competicoesDoUsuario(estado);
  for (const p of jogosPendentesHoje(estado)) {
    if (!simulacaoRapida(estado, p, acompanha)) continue;
    // Na volta do mata-mata, o empate que leva aos pênaltis é o do agregado.
    if (ehCompeticaoDeSelecoes(p.serie)) {
      // Seleções: os convocados de cada uma.
      const convocados = new Map([p.mandante, p.visitante].map((id) => [id, elencoDaSelecao(estado, id)] as const));
      const jogaram = jogarRapido(estado, p, convocados, decidePorPenaltis(p), (x) => empatadoNoConfronto(estado, x), true);
      depoisDoJogoRapido(estado, p, jogaram);
      continue;
    }
    jogarRapido(estado, p, elencos, decidePorPenaltis(p), (x) => empatadoNoConfronto(estado, x));
  }
  const noticias = [
    ...avancarFases(estado), ...avancarCopa(estado), ...avancarTorneios(estado), ...avancarCopasDeClubes(estado), ...avancarSelecoes(estado),
  ];
  for (const n of noticias) enviarMensagem(estado, { tipo: "noticia", titulo: "Notícias", texto: n });
  return noticias;
}

/** Joga o dia inteiro sem assistir (inclusive o jogo do usuário). */
export function simularDia(estado: EstadoJogo): PartidaViva[] {
  const vivas = prepararJogos(estado);
  concluirJogos(estado, vivas);
  return vivas;
}

/** Simula tudo até o fim da temporada (útil quando a série do usuário já acabou). */
export function simularRestoDaTemporada(estado: EstadoJogo) {
  let seguranca = 0;
  while (!temporadaEncerrada(estado) && seguranca++ < 200) {
    const r = avancar(estado);
    if (r.tipo === "jogos-hoje") simularDia(estado);
    else if (r.tipo === "nada") break;
  }
}

/** Força dos clubes de uma série, do mais forte ao mais fraco. */
export function rankingDeForca(estado: EstadoJogo, serie: SerieClube): { clubeId: string; forca: number }[] {
  return Object.values(estado.clubes)
    .filter((c) => c.serie === serie)
    .map((c) => ({ clubeId: c.id, forca: forcaDoTime(elencoDe(estado, c.id)) }))
    .sort((a, b) => b.forca - a.forca);
}

export { reescalar };
export { assumirClube } from "./carreira";
