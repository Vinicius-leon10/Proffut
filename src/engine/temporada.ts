// Virada de temporada: histórico, premiação, acesso/rebaixamento, evolução dos
// jogadores, aposentadorias, base e preparação do ano seguinte.
import { viradaDaBase } from "./base";
import { comArtigo, concorda } from "./artigos";
import { demitir, gerarConvites, mudarReputacao, passouDaCarencia, reputacaoDoTecnico } from "./carreira";
import { cicloDoClubeId, encerrarContratos, garantirContratos, liberar } from "./contratos";
import { cruzaOAno, ligaCruzaOAno, rotuloDaTemporada, type Ciclo } from "./ciclos";
import { encerrarEmprestimos } from "./emprestimos";
import { diasEntre, inicioDaTemporada, somarDias } from "./calendario";
import { NOME_SERIE, SERIES, criarTemporada, nomeDaLigaDoClube, posicaoNaLiga, tabelaDaLiga, torneioPrincipal } from "./competicoes";
import { criarCopa } from "./copa";
import { cicloDaCopaId, criarCopasDeClubes, definicaoDaCopa, vagasDasCopas } from "./copas";
import { CARGO, CONVITES, ELENCO_MAXIMO, EVOLUCAO, FORCA_MAXIMA, MINIMO_POSICAO, REPUTACAO } from "./constantes";
import { definirObjetivo } from "./diretoria";
import { escalarAutomatico } from "./forca";
import { lancar, precoDeReferencia, premiacao } from "./financas";
import { gerarElenco, gerarJovem, limitar, salarioBase } from "./gerador";
import { completarLivres, elencoDe, livres, reescalar, transferenciasDaIa } from "./mercado";
import { enviarMensagem } from "./mensagens";
import { rngPara, type Rng } from "./rng";
import { PAISES, divisaoDaLiga, inicioDoAno, posicaoNoTorneio, trocarDivisoes, vagasDaSerieD } from "./torneios";
import { anoNovoDasSelecoes, convitesDeSelecoes, guardarJogosQueContinuam, resumoDasSelecoes } from "./selecoes";
import type { EstadoJogo, IdCopa, IdTorneio, Jogador, Posicao, RegistroTemporada, SerieClube, SerieId } from "./tipos";

function artilheiro(estado: EstadoJogo, serie: SerieId): RegistroTemporada["artilheiros"][SerieId] {
  const gols = new Map<number, number>();
  for (const p of estado.partidas) {
    if (p.serie !== serie) continue;
    for (const e of p.eventos) {
      if ((e.tipo === "gol" || e.tipo === "gol-penalti") && e.jogador != null) gols.set(e.jogador, (gols.get(e.jogador) ?? 0) + 1);
    }
  }
  let melhor: [number, number] | undefined;
  for (const par of gols) if (!melhor || par[1] > melhor[1]) melhor = par;
  if (!melhor) return null;
  const j = estado.jogadores[melhor[0]];
  return j ? { jogadorId: j.id, nome: j.nome, clubeId: j.clubeId ?? "", gols: melhor[1] } : null;
}

/**
 * Nível da temporada de um jogador (R152): 0 comum, 1 boa, 2 excelente. Pede muitos jogos e nenhuma lesão longa; conta a
 * nota média (só nas partidas completas), os gols e passes de quem ataca e, para goleiro e defensores, os jogos sem sofrer
 * gol (o goleiro também as defesas: decisão do usuário). Nos jogos pela simulação rápida não há nota nem defesas: vale o
 * que existe.
 */
export function nivelDaTemporada(j: Jogador): 0 | 1 | 2 {
  const t = j.temporada;
  const n = EVOLUCAO.temporada;
  if (t.jogos < n.jogosMinimos || (t.lesaoMaisLonga ?? 0) >= n.lesaoLonga) return 0;
  let pontos = t.jogos >= n.jogosMuitos ? 1 : 0;
  const nota = (t.avaliados ?? 0) >= n.avaliadosMinimos ? (t.notas ?? 0) / t.avaliados! : undefined;
  if (nota !== undefined) pontos += nota >= n.notaExcelente ? 2 : nota >= n.notaBoa ? 1 : 0;
  const porJogo = (x: number) => x / t.jogos;
  if (j.posicao === "A" || j.posicao === "M") {
    const producao = porJogo(t.gols + t.assistencias * (j.posicao === "A" ? 0.5 : 1));
    const [boa, excelente] = j.posicao === "A" ? n.producaoAtacante : n.producaoMeia;
    pontos += producao >= excelente ? 2 : producao >= boa ? 1 : 0;
  } else {
    const semSofrer = porJogo(t.semSofrer ?? 0);
    pontos += semSofrer >= n.semSofrer[1] ? 2 : semSofrer >= n.semSofrer[0] ? 1 : 0;
    if (j.posicao === "G" && porJogo(t.defesas ?? 0) >= n.defesasPorJogo) pontos += 1;
  }
  const pedido = nota === undefined ? n.semNota : n;
  return pontos >= pedido.pontosExcelente ? 2 : pontos >= pedido.pontosBoa ? 1 : 0;
}

export function evoluir(rng: Rng, j: Jogador, envelhecer = true) {
  const jogou = j.temporada.jogos;
  const e = EVOLUCAO;
  let delta: number;
  // Mais devagar desde nov/2026 (R127): "um jogador comprou só jovens e em 5 anos eles estavam entre os melhores do mundo".
  // Antes, até 21 anos subia de 3 a 6 por temporada jogando; um 70 de 18 anos chegava a ~90 aos 23.
  if (j.idade <= 21) delta = rng.int(0, 3) + (jogou >= 15 ? 1 : 0);
  else if (j.idade <= 25) delta = rng.int(0, 2) + (jogou >= 20 && rng.chance(0.5) ? 1 : 0);
  else if (j.idade <= 29) delta = rng.int(-1, 1);
  else if (j.idade <= 31) delta = rng.int(-2, 0);
  else if (j.idade <= 33) delta = rng.int(-4, -1);
  else delta = rng.int(-6, -2);
  // R152: de 80 a 89 o ganho cai um pouco (e bem mais para quem joga pouco); 90 é o limite desse caminho. Antes (R127) o
  // ganho caía a 0,7 acima de 80 e a 0,4 acima de 86: um 80 de 19 anos quase nunca chegava a 90 (medição de nov/2026).
  if (delta > 0 && j.forca >= 80 && j.forca < 90) {
    delta = Math.min(90 - j.forca, Math.round(delta * (jogou >= e.jogosParaEvoluir ? e.fator80 : e.fator80JogandoPouco)));
  }
  // De 90 em diante só sobe com temporada boa (até 94) ou excelente; de 95 a 99, só excelente, com mais chance para quem
  // emenda várias seguidas. Sem isso, não sobe (a idade ainda pode derrubar).
  const nivel = nivelDaTemporada(j);
  // Sem `delete` (deixa o objeto lento no navegador) e sem criar o campo em quem nunca teve temporada excelente.
  const seguidasAgora = nivel === 2 ? (j.excelentesSeguidas ?? 0) + 1 : 0;
  if (seguidasAgora || j.excelentesSeguidas) j.excelentesSeguidas = seguidasAgora;
  if (j.forca >= 90 && delta >= 0 && j.idade <= e.idadeMaximaNoTopo) {
    const seguidas = j.excelentesSeguidas ?? 0;
    const chance = j.forca < 95
      ? (nivel === 2 ? e.chance90Excelente : nivel === 1 ? e.chance90Boa : 0)
      : (nivel === 2 ? Math.min(e.chance95Maxima, e.chance95 + e.chance95PorSeguida * (seguidas - 1)) : 0);
    delta = rng.chance(chance) ? 1 : 0;
  } else if (j.forca >= 90 && delta > 0) delta = 0;
  if (delta > 0) j.forca = Math.min(j.potencial, FORCA_MAXIMA, j.forca + delta);
  else j.forca = limitar(j.forca + delta, 1, FORCA_MAXIMA);
  j.potencial = Math.min(FORCA_MAXIMA, Math.max(j.potencial, j.forca));
  if (envelhecer) j.idade++;
}

function vaiSeAposentar(rng: Rng, j: Jogador): boolean {
  if (j.idade >= 39) return true;
  if (j.idade >= 35) return rng.chance(0.25 + (j.idade - 35) * 0.2);
  if (j.idade >= 33 && j.forca < 45) return rng.chance(0.3);
  return false;
}

function posicaoMaisCarente(elenco: Jogador[]): Posicao {
  const alvo: Record<Posicao, number> = { G: 3, L: 4, Z: 5, M: 8, A: 5 };
  return (Object.keys(alvo) as Posicao[]).sort(
    (a, b) => elenco.filter((j) => j.posicao === a).length / alvo[a] - elenco.filter((j) => j.posicao === b).length / alvo[b],
  )[0];
}

/** Reputação pelos títulos das copas de clubes: Libertadores, as outras continentais e as regionais e nacionais. */
function reputacaoDasCopas(campeoes: Partial<Record<IdCopa, { campeao: string }>>, meuId: string): number {
  let soma = 0;
  for (const [id, c] of Object.entries(campeoes)) {
    if (c?.campeao !== meuId) continue;
    const def = definicaoDaCopa(id);
    soma += id === "K-LIB" || id === "K-UCL" || id === "K-MUN" ? REPUTACAO.libertadores : def?.grupo === "conmebol" || def?.grupo === "concacaf" || def?.grupo === "uefa" || def?.grupo === "afc" || def?.grupo === "caf" ? REPUTACAO.continental : REPUTACAO.regional;
  }
  return soma;
}

/** "a Série A", "o Campeonato Argentino". */
function comArtigoDaLiga(nome: string): string {
  return `${nome.startsWith("Série") ? "a" : "o"} ${nome}`;
}

/** Resultado da virada dos jogadores de um ciclo (para as mensagens do usuário). */
interface ViradaDosJogadores {
  aposentadosMeus: string[];
  jovensMeus: string[];
  emprestimos: { voltaram: Jogador[]; devolvidos: Jogador[] };
  sairamDeGraca: Jogador[];
}

/**
 * Virada dos jogadores de um ou mais ciclos (R142): evolução, idade, aposentadoria, empréstimos, contratos, base, elenco
 * mínimo e excedentes dos clubes desses ciclos. `fim` é a temporada que acaba (para os contratos e empréstimos);
 * `dezembro`: a virada do ano civil, que também envelhece todo mundo (a idade sobe uma vez por ano, para todos) e cuida
 * dos livres e de quem joga fora, ligado à seleção.
 */
function virarJogadores(estado: EstadoJogo, ciclos: Ciclo[], fim: number, rng: Rng, dezembro: boolean): ViradaDosJogadores {
  const meuId = estado.tecnico.clubeId;
  const doGrupo = (clubeId: string | null | undefined) => (clubeId ? ciclos.includes(cicloDoClubeId(estado, clubeId)) : dezembro);
  const aposentadosMeus: string[] = [];
  // Quem evoluiu há menos de nove meses (mudou de ciclo) não evolui de novo.
  const jaEvoluiu = (j: Jogador) => !!j.evoluiuEm && diasEntre(j.evoluiuEm, estado.data) < 270;
  for (const j of Object.values(estado.jogadores)) {
    if (!doGrupo(j.clubeId)) {
      if (dezembro) j.idade++;
      continue;
    }
    // Soma a temporada na carreira (as notas faltam nos saves antigos: contam como zero).
    // A lesão mais longa é só da temporada (R152): não soma na carreira.
    for (const k of Object.keys(j.temporada) as (keyof Jogador["carreira"])[]) if (k !== "lesaoMaisLonga") j.carreira[k] = (j.carreira[k] ?? 0) + (j.temporada[k] ?? 0);
    if (!jaEvoluiu(j)) {
      evoluir(rng, j, false);
      j.evoluiuEm = estado.data;
    }
    if (dezembro) j.idade++;
    j.temporada = { jogos: 0, gols: 0, assistencias: 0, amarelos: 0, vermelhos: 0 };
    j.energia = 100;
    j.suspensaoJogos = 0;
    j.amarelosAcumulados = 0;
    j.lesaoDias = Math.max(0, j.lesaoDias - 60);
    if (j.lesao && j.lesaoDias === 0) j.lesao = undefined;
    if (j.recaida) j.recaida = undefined;
    // No clube do usuário vale o salário do contrato (muda na renovação); nos outros, o de mercado.
    if (j.clubeId !== meuId) j.salario = Math.round(salarioBase(j.forca) * (j.idade <= 20 ? 0.6 : 1));
    if (vaiSeAposentar(rng, j)) {
      if (j.clubeId === meuId) aposentadosMeus.push(j.nome);
      delete estado.jogadores[j.id];
    }
  }

  // ---- empréstimos: todos voltam aos clubes donos (antes dos contratos) ----
  const emprestimos = encerrarEmprestimos(estado, fim, ciclos);

  // ---- contratos: quem o usuário não renovou sai de graça; os clubes do computador renovam ----
  garantirContratos(estado, fim + 1, ciclos);
  const sairamDeGraca = encerrarContratos(estado, fim, ciclos);
  const naoVoltam = new Set(sairamDeGraca.map((j) => j.id));

  // ---- base, elenco mínimo e excesso (todos os clubes que jogam: séries, estaduais e ligas de fora) ----
  const jovensMeus: string[] = [];
  const elencos = new Map<string, Jogador[]>();
  for (const j of Object.values(estado.jogadores)) if (j.clubeId) elencos.set(j.clubeId, [...(elencos.get(j.clubeId) ?? []), j]);
  const livresPorPosicao = new Map<Posicao, Jogador[]>();
  for (const j of livres(estado)) livresPorPosicao.set(j.posicao, [...(livresPorPosicao.get(j.posicao) ?? []), j]);
  for (const lista of livresPorPosicao.values()) lista.sort((a, b) => b.forca - a.forca);
  for (const clube of Object.values(estado.clubes)) {
    if (!doGrupo(clube.id)) continue;
    const elenco = elencos.get(clube.id) ?? [];
    // Clube sem jogador nenhum não joga (Série D de um save antigo antes de abrir o jogo). As seleções renovam a base de
    // fora delas no ano novo (`anoNovoDasSelecoes`).
    if (!elenco.length || clube.serie === "selecao") continue;
    const doPais = clube.pais ? PAISES[clube.pais]?.nacionalidade : undefined;
    const entrar = (j: Jogador) => { j.clubeId = clube.id; estado.jogadores[j.id] = j; elenco.push(j); };
    const quantos = elenco.length < 24 ? 3 : elenco.length < 28 ? 2 : 1;
    for (let i = 0; i < quantos; i++) {
      const jovem = gerarJovem(rng, clube, posicaoMaisCarente(elenco), estado.proximoIdJogador++, doPais);
      // Os jovens do usuário vão para a base (R194, `viradaDaBase`); o sorteio continua o mesmo para os outros clubes.
      if (clube.id === meuId) continue;
      entrar(jovem);
    }
    // Garante o mínimo por posição com jogadores livres (ou da base, se não houver).
    for (const pos of Object.keys(MINIMO_POSICAO) as Posicao[]) {
      while (elenco.filter((j) => j.posicao === pos).length < MINIMO_POSICAO[pos]) {
        const fila = livresPorPosicao.get(pos) ?? [];
        const i = fila.findIndex((j) => !(clube.id === meuId && naoVoltam.has(j.id)));
        const novo = i >= 0 ? fila.splice(i, 1)[0] : gerarJovem(rng, clube, pos, estado.proximoIdJogador++, doPais);
        entrar(novo);
      }
    }
    // Clubes da IA dispensam os excedentes mais fracos e mais velhos, um a um: a posição de quem sai precisa continuar
    // com um a mais que o mínimo (antes, a conta era feita uma vez só, e quatro goleiros fracos saíam todos, R75).
    if (clube.id !== meuId) {
      let sobra = elenco.length - (ELENCO_MAXIMO - 3);
      if (sobra > 0) {
        const naPosicao = (pos: Posicao) => elenco.filter((x) => x.posicao === pos && x.clubeId === clube.id).length;
        const porForca = [...elenco].sort((a, b) => a.forca - a.idade / 2 - (b.forca - b.idade / 2));
        for (const j of porForca) {
          if (sobra <= 0) break;
          if (naPosicao(j.posicao) <= MINIMO_POSICAO[j.posicao] + 1) continue;
          liberar(j);
          sobra--;
        }
      }
    }
  }

  // Livres: os mais fracos deixam o futebol; completa a lista.
  const listaLivres = livres(estado).sort((a, b) => b.forca - a.forca);
  for (const j of listaLivres.slice(70)) delete estado.jogadores[j.id];
  completarLivres(estado, `${fim + 1}${dezembro ? "" : "-jul"}`);
  if (doGrupo(meuId)) viradaDaBase(estado);
  // Quem subiu da base ou chegou para completar um elenco ganha contrato (pelo menos até o fim do ano seguinte).
  garantirContratos(estado, fim + 2, ciclos);

  // ---- clubes ----
  for (const clube of Object.values(estado.clubes)) {
    if (!doGrupo(clube.id)) continue;
    // As seleções escalam os convocados a cada concentração.
    if (clube.serie === "selecao") { clube.moral = 60; continue; }
    // Quem se aposentou ou saiu do clube deixa a escalação.
    const ficou = (id: number | null) => id != null && estado.jogadores[id]?.clubeId === clube.id;
    clube.escalacao.titulares = clube.escalacao.titulares.map((id) => (ficou(id) ? id : null));
    clube.escalacao.reservas = clube.escalacao.reservas.filter(ficou);
    clube.resumoFinanceiro = {};
    clube.moral = 60;
    if (clube.id !== meuId) clube.precoIngresso = precoDeReferencia(clube.serie);
  }

  return { aposentadosMeus, jovensMeus, emprestimos, sairamDeGraca };
}

/**
 * Virada dos jogadores dos clubes de agosto a maio (Europa, Oriente Médio, boa parte da África e da Ásia, Austrália e Nova
 * Zelândia), em 1º de julho (R142): evolução, aposentadoria, empréstimos, contratos de 30 de junho, base e elenco. A
 * idade não muda aqui (ela sobe em 31 de dezembro, para todos). Se o clube do usuário é de um desses ciclos, chegam as
 * mesmas mensagens da virada de dezembro.
 */
export function virarJogadoresDoCiclo(estado: EstadoJogo) {
  const ano = Number(estado.data.slice(0, 4));
  const ciclos: Ciclo[] = ["agosto", "outubro"];
  const meuId = estado.tecnico.clubeId;
  const r = virarJogadores(estado, ciclos, ano - 1, rngPara(estado.semente, `virada-ciclo/${ano}`), false);
  for (const clube of Object.values(estado.clubes)) {
    if (!ciclos.includes(cicloDoClubeId(estado, clube.id)) || clube.serie === "selecao") continue;
    if (clube.id === meuId) {
      if (estado.config.escalacaoAutomatica) clube.escalacao = escalarAutomatico(elencoDe(estado, meuId), clube.tatica.formacao, clube.tatica.jogadas);
      else reescalar(estado, meuId);
    } else reescalar(estado, clube.id);
  }
  if (!ciclos.includes(cicloDoClubeId(estado, meuId))) return;
  const { emprestimos, sairamDeGraca, aposentadosMeus, jovensMeus } = r;
  if (emprestimos.voltaram.length || emprestimos.devolvidos.length) {
    const partes = [
      emprestimos.voltaram.length ? `Voltaram ao seu clube: ${emprestimos.voltaram.map((j) => j.nome).join(", ")}.` : "",
      emprestimos.devolvidos.length ? `Voltaram aos clubes donos: ${emprestimos.devolvidos.map((j) => j.nome).join(", ")}.` : "",
    ];
    enviarMensagem(estado, { tipo: "mercado", titulo: "Fim dos empréstimos", texto: partes.filter(Boolean).join(" ") });
  }
  if (sairamDeGraca.length) enviarMensagem(estado, { tipo: "mercado", titulo: "Fim de contrato", texto: `Saíram de graça, sem renovar: ${sairamDeGraca.map((j) => j.nome).join(", ")}.` });
  if (aposentadosMeus.length) enviarMensagem(estado, { tipo: "noticia", titulo: "Aposentadorias", texto: `Penduraram as chuteiras: ${aposentadosMeus.join(", ")}.` });
  if (jovensMeus.length) enviarMensagem(estado, { tipo: "noticia", titulo: "Novos jogadores da base", texto: `Subiram para o profissional: ${jovensMeus.join(", ")}.` });
}

/** O que o técnico de um clube de agosto a maio fez na temporada que acaba, guardado antes de as ligas virarem (R146). */
export interface ResultadoDoCiclo {
  /** O ano em que a temporada começou (2026 na 2026/27). */
  inicio: number;
  posicao: number;
  cumpriu: boolean;
  campeao: boolean;
  nivel: number;
  objetivo: string;
  competicao: string;
  serie: SerieClube;
  /** Os campeões das copas de agosto a maio que acabaram. */
  copas: Partial<Record<IdCopa, { campeao: string }>>;
}

/**
 * Em 1º de julho, antes de as ligas virarem: o resultado do técnico cujo clube joga de agosto a maio, quando a liga dele acabou
 * (quem treina um clube do ano civil fecha a temporada em dezembro, na virada de sempre).
 */
export function capturarResultadoDoTecnico(estado: EstadoJogo): ResultadoDoCiclo | undefined {
  const meuId = estado.tecnico.clubeId;
  const clube = estado.clubes[meuId];
  if (!clube || !cruzaOAno(cicloDoClubeId(estado, meuId))) return undefined;
  const principal = torneioPrincipal(estado, clube);
  if (!principal || principal.fase !== "encerrada" || !ligaCruzaOAno(principal.id)) return undefined;
  const posicao = posicaoNoTorneio(estado, principal, meuId);
  const copas: ResultadoDoCiclo["copas"] = {};
  for (const c of Object.values(estado.copas ?? {})) if (c && c.campeao && c.fase === "encerrada" && cruzaOAno(cicloDaCopaId(c.id))) copas[c.id] = { campeao: c.campeao };
  return {
    inicio: principal.inicio ?? estado.temporada - 1, posicao, cumpriu: posicao > 0 && posicao <= estado.objetivo.posicaoAlvo,
    campeao: principal.campeao === meuId, nivel: divisaoDaLiga(clube.liga ?? "").nivel, objetivo: estado.objetivo.descricao,
    competicao: nomeDaLigaDoClube(estado, clube), serie: clube.serie, copas,
  };
}

/**
 * Fim da temporada do técnico de um clube de agosto a maio (Europa, Oriente Médio, boa parte da África e da Ásia, Austrália e
 * Nova Zelândia), em 1º de julho, depois de as ligas virarem (R146): confiança, reputação, demissão ou convites, objetivo da
 * temporada seguinte e as mensagens; o próximo Avançar abre a tela de fim da temporada.
 */
export function fecharTemporadaDoTecnico(estado: EstadoJogo, r: ResultadoDoCiclo) {
  const t = estado.tecnico;
  const meuId = t.clubeId;
  const meuClube = estado.clubes[meuId];
  const ciclo = cicloDoClubeId(estado, meuId);
  const nivelAgora = divisaoDaLiga(meuClube.liga ?? "").nivel;
  const subiu = nivelAgora < r.nivel;
  const caiu = nivelAgora > r.nivel;
  t.confiancaDiretoria = limitar(t.confiancaDiretoria + (r.cumpriu ? 15 : -15) + (subiu ? 15 : 0) + (r.campeao ? 10 : 0) - (caiu ? 20 : 0), 10, 100);
  t.confiancaTorcida = limitar(t.confiancaTorcida + (subiu ? 15 : 0) + (r.campeao ? 20 : 0) - (caiu ? 20 : 0), 10, 100);
  mudarReputacao(estado,
    (r.cumpriu ? REPUTACAO.cumpriu : REPUTACAO.naoCumpriu) + (subiu ? REPUTACAO.acesso : 0) + (caiu ? REPUTACAO.rebaixamento : 0) +
    (r.campeao ? (r.nivel === 1 ? REPUTACAO.tituloA : REPUTACAO.titulo) : 0) + reputacaoDasCopas(r.copas, meuId));
  const demitido = !t.demissao && !r.cumpriu && t.confiancaDiretoria <= CARGO.demissao && passouDaCarencia(estado);
  // A temporada fecha no histórico do ano em que começou (o registro de dezembro guardava só o mundo do ano civil).
  const registro = estado.historico.find((h) => h.temporada === r.inicio);
  if (registro) registro.tecnico = { clubeId: meuId, serie: r.serie, competicao: r.competicao, posicao: r.posicao, objetivo: r.objetivo, cumpriu: r.cumpriu };
  estado.objetivo = definirObjetivo(estado);
  if (demitido) demitir(estado, `A diretoria ${comArtigo("do", meuClube)} não quis continuar com você depois de uma temporada abaixo do objetivo.`);
  else if (!t.demissao && (r.cumpriu || subiu || r.campeao)) gerarConvites(estado, CONVITES.virada);
  if (!t.demissao) convitesDeSelecoes(estado, reputacaoDoTecnico(estado));
  const agora = rotuloDaTemporada(ciclo, r.inicio + 1);
  const resumo = [
    `Seu time terminou ${r.posicao}º no ${r.competicao}. Objetivo: ${r.cumpriu ? "cumprido" : "não cumprido"}.`,
    r.campeao ? `Campeão! ${comArtigo("O", meuClube)} é ${concorda(meuClube, "o campeão", "a campeã")}.` : "",
    subiu ? `Acesso conquistado! Em ${agora} ${comArtigo("o", meuClube)} joga ${comArtigoDaLiga(nomeDaLigaDoClube(estado, meuClube))}.` : "",
    caiu ? `${comArtigo("O", meuClube)} foi ${concorda(meuClube, "rebaixado", "rebaixada")} e joga ${comArtigoDaLiga(nomeDaLigaDoClube(estado, meuClube))} em ${agora}.` : "",
  ].filter(Boolean).join(" ");
  enviarMensagem(estado, { tipo: "temporada", titulo: `Fim da temporada ${rotuloDaTemporada(ciclo, r.inicio)}`, texto: resumo });
  if (!demitido) enviarMensagem(estado, { tipo: "diretoria", titulo: `Objetivo para ${agora}`, texto: `A diretoria espera: ${estado.objetivo.descricao}.` });
  estado.fimDeTemporadaPendente = true;
}

/** Dia em que começa a temporada seguinte: com estaduais, em janeiro, uma semana antes deles. */
export function inicioDaProximaTemporada(estado: EstadoJogo): string {
  const ano = estado.temporada + 1;
  const comEstaduais = Object.values(estado.clubes).some((c) => c.estadual);
  return comEstaduais ? inicioDoAno(ano) : somarDias(inicioDaTemporada(ano), -7);
}

export function encerrarTemporada(estado: EstadoJogo) {
  const ano = estado.temporada;
  const data = estado.data;
  const rng = rngPara(estado.semente, `virada/${ano}`);
  const nome = (id: string) => estado.clubes[id]?.nome ?? id;
  const meuId = estado.tecnico.clubeId;
  const minhaSerie = estado.clubes[meuId].serie;
  // O técnico de um clube de agosto a maio (Europa...) não fecha a temporada em dezembro: o resultado dele sai em 1º de julho
  // (`fecharTemporadaDoTecnico`, R146). Em dezembro só o mundo do ano civil vira.
  const usuarioDoAno = !cruzaOAno(cicloDoClubeId(estado, meuId));
  const torneios = Object.values(estado.torneios ?? {}).filter((t) => !!t);
  // Quem joga as copas de clubes na temporada seguinte: pelas tabelas e pelos campeões deste ano (antes do acesso e da queda).
  const vagas = vagasDasCopas(estado, "ano");

  // ---- histórico ----
  const tabelas = Object.fromEntries(SERIES.map((s) => [s, tabelaDaLiga(estado, s)])) as Record<SerieId, ReturnType<typeof tabelaDaLiga>>;
  const minhaPosicao = posicaoNaLiga(estado, meuId);
  // Na Série D, subir também cumpre o objetivo (a posição é a do grupo).
  const cumpriu = (minhaPosicao > 0 && minhaPosicao <= estado.objetivo.posicaoAlvo) || !!estado.torneios?.D?.promovidos?.includes(meuId);
  const campeoesDosTorneios: Partial<Record<IdTorneio, { campeao: string; vice?: string }>> = {};
  for (const t of torneios) if (t.campeao) campeoesDosTorneios[t.id] = { campeao: t.campeao, ...(t.vice ? { vice: t.vice } : {}), ...(t.turnos ? { turnos: t.turnos } : {}) };
  const campeoesDasCopas: Partial<Record<IdCopa, { campeao: string; vice?: string }>> = {};
  for (const c of Object.values(estado.copas ?? {})) if (c?.campeao) campeoesDasCopas[c.id] = { campeao: c.campeao, ...(c.vice ? { vice: c.vice } : {}) };
  const dasSelecoes = resumoDasSelecoes(estado);
  estado.historico.push({
    temporada: ano,
    campeoes: { A: estado.series.A.campeao!, B: estado.series.B.campeao!, C: estado.series.C.campeao! },
    ...(estado.copa?.campeao && estado.copa.vice ? { copa: { campeao: estado.copa.campeao, vice: estado.copa.vice } } : {}),
    artilheiros: { A: artilheiro(estado, "A"), B: artilheiro(estado, "B"), C: artilheiro(estado, "C") },
    promovidos: { A: [], B: [...estado.series.B.promovidos], C: [...estado.series.C.promovidos] },
    rebaixados: { A: [...estado.series.A.rebaixados], B: [...estado.series.B.rebaixados], C: [...estado.series.C.rebaixados] },
    tecnico: {
      clubeId: meuId, serie: minhaSerie, competicao: nomeDaLigaDoClube(estado, estado.clubes[meuId]), posicao: minhaPosicao,
      objetivo: estado.objetivo.descricao, cumpriu: usuarioDoAno && cumpriu, ...(usuarioDoAno ? {} : { emAndamento: true }),
    },
    ...(Object.keys(campeoesDosTorneios).length ? { torneios: campeoesDosTorneios } : {}),
    ...(Object.keys(campeoesDasCopas).length ? { copas: campeoesDasCopas } : {}),
    ...(Object.keys(dasSelecoes).length ? { selecoes: dasSelecoes } : {}),
    ...(estado.tecnico.selecao ? { selecaoDoTecnico: estado.tecnico.selecao } : {}),
  });

  // ---- premiação ----
  for (const s of SERIES) {
    for (const l of tabelas[s]) {
      lancar(estado.clubes[l.clubeId], data, "premiacao", `Premiação: ${l.pos}º na ${NOME_SERIE[s]}`, premiacao(s, l.pos, tabelas[s].length));
    }
  }

  // ---- elencos montados só para a Copa: saem (a Copa seguinte monta os seus) ----
  for (const clube of Object.values(estado.clubes)) {
    if (!clube.elencoDaCopa) continue;
    for (const j of elencoDe(estado, clube.id)) delete estado.jogadores[j.id];
    delete clube.elencoDaCopa;
  }

  // ---- acesso e rebaixamento ----
  const { A, B, C } = estado.series;
  // Quantos sobem da D: antes de mexer nas séries (a Série C cresce até 28 clubes, R182).
  const vagasDaD = vagasDaSerieD(estado);
  for (const id of A.rebaixados) estado.clubes[id].serie = "B";
  for (const id of B.promovidos) estado.clubes[id].serie = "A";
  for (const id of B.rebaixados) estado.clubes[id].serie = "C";
  for (const id of C.promovidos) estado.clubes[id].serie = "B";
  for (const id of C.rebaixados) estado.clubes[id].serie = "D";
  // Sobem da Série D os finalistas dela; sem a Série D jogada (saves de antes dela), sorteio pela reputação.
  const sobemDaD: string[] = [];
  for (const id of estado.torneios?.D?.promovidos ?? []) {
    if (sobemDaD.length < vagasDaD && estado.clubes[id]?.serie === "D" && !C.rebaixados.includes(id)) sobemDaD.push(id);
  }
  const candidatos = Object.values(estado.clubes).filter((c) => c.serie === "D" && !C.rebaixados.includes(c.id) && !sobemDaD.includes(c.id));
  while (sobemDaD.length < vagasDaD && candidatos.length) {
    const escolhido = rng.escolherPeso(candidatos, (c) => c.reputacao);
    candidatos.splice(candidatos.indexOf(escolhido), 1);
    sobemDaD.push(escolhido.id);
  }
  for (const id of sobemDaD) {
    const escolhido = estado.clubes[id];
    escolhido.serie = "C";
    if (!elencoDe(estado, escolhido.id).length) {
      for (const j of gerarElenco(rng, escolhido, () => estado.proximoIdJogador++)) estado.jogadores[j.id] = j;
    }
  }
  // Nos países da América do Sul: os últimos da primeira divisão descem e os primeiros da segunda sobem.
  const trocas = Object.values(trocarDivisoes(estado));

  // ---- jogadores: evolução, idade, aposentadoria, empréstimos, contratos, base (clubes do ano civil; os de agosto a maio
  // viram em 1º de julho, `virarJogadoresDoCiclo`) ----
  const { aposentadosMeus, jovensMeus, emprestimos, sairamDeGraca } = virarJogadores(estado, ["ano", "torneios"], ano, rng, true);

  // ---- diretoria ----
  const t = estado.tecnico;
  const subiu = usuarioDoAno && (B.promovidos.includes(meuId) && minhaSerie === "B") || (C.promovidos.includes(meuId) && minhaSerie === "C") ||
    sobemDaD.includes(meuId) || trocas.some((t) => t.sobem.includes(meuId));
  const caiu = usuarioDoAno && ([...A.rebaixados, ...B.rebaixados, ...C.rebaixados].includes(meuId) || trocas.some((t) => t.caem.includes(meuId)));
  const campeao = usuarioDoAno && [A.campeao, B.campeao, C.campeao, estado.torneios?.D?.campeao].includes(meuId);
  if (usuarioDoAno) t.confiancaDiretoria = limitar(t.confiancaDiretoria + (cumpriu ? 15 : -15) + (subiu ? 15 : 0) + (campeao ? 10 : 0) - (caiu ? 20 : 0), 10, 100);
  if (usuarioDoAno) {
    t.confiancaTorcida = limitar(t.confiancaTorcida + (subiu ? 15 : 0) + (campeao ? 20 : 0) - (caiu ? 20 : 0), 10, 100);
    mudarReputacao(estado,
      (cumpriu ? REPUTACAO.cumpriu : REPUTACAO.naoCumpriu) + (subiu ? REPUTACAO.acesso : 0) + (caiu ? REPUTACAO.rebaixamento : 0) +
      (campeao ? (minhaSerie === "A" ? REPUTACAO.tituloA : REPUTACAO.titulo) : 0) + (estado.copa?.campeao === meuId ? REPUTACAO.copa : 0) +
      reputacaoDasCopas(campeoesDasCopas, meuId));
  }
  // Abaixo do objetivo e sem a confiança da diretoria, o técnico sai. O técnico treina qualquer clube (nov/2026): quem cai
  // para a Série D continua nela (R81).
  const demitido = usuarioDoAno && !t.demissao && !cumpriu && t.confiancaDiretoria <= CARGO.demissao && passouDaCarencia(estado);

  // ---- nova temporada: com estaduais, começa em janeiro, uma semana antes deles ----
  estado.data = inicioDaProximaTemporada(estado);
  estado.temporada = ano + 1;
  // As Eliminatórias atravessam as temporadas: os jogos delas ficam (a tabela junta os anos).
  const continuam = guardarJogosQueContinuam(estado);
  criarTemporada(estado);
  criarCopa(estado);
  criarCopasDeClubes(estado, vagas, "ano");
  anoNovoDasSelecoes(estado, continuam);
  transferenciasDaIa(estado, `${ano + 1}-pre-1`);
  transferenciasDaIa(estado, `${ano + 1}-pre-2`);
  for (const clube of Object.values(estado.clubes)) {
    if (clube.id === meuId) {
      const meu = estado.clubes[meuId];
      const elenco = elencoDe(estado, meuId);
      // Mantém quem o usuário escalou (se ainda está no clube) e completa o resto.
      if (estado.config.escalacaoAutomatica) meu.escalacao = escalarAutomatico(elenco, meu.tatica.formacao, meu.tatica.jogadas);
      else reescalar(estado, meuId);
    } else if (clube.serie !== "selecao") {
      reescalar(estado, clube.id);
    }
  }
  if (usuarioDoAno) estado.objetivo = definirObjetivo(estado);

  // ---- técnico: demissão ou convites de clubes maiores (para quem foi bem) ----
  const meuClube = estado.clubes[meuId];
  if (demitido) demitir(estado, `A diretoria ${comArtigo("do", meuClube)} não quis continuar com você depois de uma temporada abaixo do objetivo.`);
  // Convites: para quem foi bem.
  else if (usuarioDoAno && !t.demissao && (cumpriu || subiu || campeao)) gerarConvites(estado, CONVITES.virada);
  // Seleções: só chamam quem já ganhou a liga principal de um país (regra do usuário).
  if (usuarioDoAno && !t.demissao) convitesDeSelecoes(estado, reputacaoDoTecnico(estado));

  // ---- mensagens ----
  const campeaoD = campeoesDosTorneios.D?.campeao;
  const resumo = [
    `${nome(A.campeao!)} foi ${concorda(estado.clubes[A.campeao!], "campeão", "campeã")} da Série A, ${nome(B.campeao!)} da Série B${campeaoD ? `, ${nome(C.campeao!)} da Série C e ${nome(campeaoD)} da Série D` : ` e ${nome(C.campeao!)} da Série C`}.`,
    usuarioDoAno ? `Seu time terminou a fase de classificação em ${minhaPosicao}º. Objetivo: ${cumpriu ? "cumprido" : "não cumprido"}.` : "",
    subiu ? `Acesso conquistado! Em ${ano + 1} ${comArtigo("o", meuClube)} joga ${comArtigoDaLiga(nomeDaLigaDoClube(estado, meuClube))}.` : "",
    caiu ? `${comArtigo("O", meuClube)} foi ${concorda(meuClube, "rebaixado", "rebaixada")} e joga ${comArtigoDaLiga(nomeDaLigaDoClube(estado, meuClube))} em ${ano + 1}.` : "",
    sobemDaD.length ? `Vindos da Série D: ${sobemDaD.map(nome).join(" e ")}.` : "",
  ].filter(Boolean).join(" ");
  enviarMensagem(estado, { tipo: "temporada", titulo: `Fim da temporada ${ano}`, texto: resumo });
  if (emprestimos.voltaram.length || emprestimos.devolvidos.length) {
    const partes = [
      emprestimos.voltaram.length ? `Voltaram ao seu clube: ${emprestimos.voltaram.map((j) => j.nome).join(", ")}.` : "",
      emprestimos.devolvidos.length ? `Voltaram aos clubes donos: ${emprestimos.devolvidos.map((j) => j.nome).join(", ")}.` : "",
    ];
    enviarMensagem(estado, { tipo: "mercado", titulo: "Fim dos empréstimos", texto: partes.filter(Boolean).join(" ") });
  }
  if (sairamDeGraca.length) {
    enviarMensagem(estado, { tipo: "mercado", titulo: "Fim de contrato", texto: `Saíram de graça, sem renovar: ${sairamDeGraca.map((j) => j.nome).join(", ")}.` });
  }
  if (aposentadosMeus.length) {
    enviarMensagem(estado, { tipo: "noticia", titulo: "Aposentadorias", texto: `Penduraram as chuteiras: ${aposentadosMeus.join(", ")}.` });
  }
  if (jovensMeus.length) {
    enviarMensagem(estado, { tipo: "noticia", titulo: "Novos jogadores da base", texto: `Subiram para o profissional: ${jovensMeus.join(", ")}.` });
  }
  if (!demitido && usuarioDoAno) {
    enviarMensagem(estado, {
      tipo: "diretoria",
      titulo: `Objetivo para ${ano + 1}`,
      texto: `A diretoria espera: ${estado.objetivo.descricao}.`,
    });
  }
}
