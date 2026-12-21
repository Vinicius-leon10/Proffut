import { useLayoutEffect, useRef, useState } from "react";
import { comArtigo } from "../../engine/artigos";
import { formatarData } from "../../engine/calendario";
import { ehSerie, nomeDaLigaDoClube, tabelaDoClube, torneioPrincipal } from "../../engine/competicoes";
import { reputacaoDoTecnico } from "../../engine/carreira";
import { CARGO } from "../../engine/constantes";
import { situacaoDoObjetivo } from "../../engine/diretoria";
import { folhaSalarial, formatarDinheiro } from "../../engine/financas";
import { copasDoClube, situacaoCurtaNaCopa } from "../../engine/copas";
import { emPreTemporada, meuJogoHoje, meuTimeNaPartida, provavelTime, proximaDataComJogo, proximoJogoDoClube, temporadaDoUsuarioEncerrada } from "../../engine/jogo";
import { NOME_FASE_TORNEIO, posicaoNoTorneio, torneiosDoClube } from "../../engine/torneios";
import { avancarJogo, simularFimDaTemporada } from "../acoes";
import { Cartao, Escudo, Icone, SimboloDaLiga } from "../componentes";
import { rotuloPartida } from "../formatos";
import { temaDaCompeticao } from "../temasDasCopas";
import { useJogo, useLoja } from "../store";
import { MensagemItem } from "./Mensagens";
import { FolhaDoTime } from "./Tatica";
import { CartaoDaSelecao } from "./Selecao";

const SITUACAO = {
  encaminhada: { texto: "Encaminhado", cor: "verde" },
  "em-risco": { texto: "Em risco", cor: "amarelo" },
  // Curto para caber numa linha na coluna da faixa (R160); a linha "meta: até Nº" embaixo diz qual é a meta.
  abaixo: { texto: "Abaixo", cor: "vermelho" },
} as const;

/** As linhas da tabela a partir de pouco antes do clube (ele entre as 5 primeiras linhas, que sempre aparecem; as de
 *  baixo somem quando falta altura). */
function pertoDoClube<T extends { clubeId: string }>(tabela: T[], clubeId: string, quantas: number): T[] {
  const inicio = inicioPerto(tabela, clubeId, 5);
  return tabela.slice(inicio, inicio + quantas);
}

/** Onde começa a janela de `minimo` linhas com o clube (duas linhas antes dele, sem passar do fim da tabela). */
function inicioPerto<T extends { clubeId: string }>(tabela: T[], clubeId: string, minimo: number): number {
  const i = Math.max(0, tabela.findIndex((l) => l.clubeId === clubeId));
  return Math.max(0, Math.min(i - 2, tabela.length - minimo));
}

/** Celular em pé (R196): a classificação mostra só as 4 linhas em volta do clube. */
const LINHAS_EM_PE = 4;

/** Celular em pé: quantas linhas de competição esconder para a tela do clube caber sem rolar (R198, "A tela inicial está
 *  tendo rolagem, corrija pra não ter"). Depois de desenhar, se a área rola, esconde mais uma e mede de novo; volta a zero
 *  quando o jogo ou o tamanho da tela mudam. */
function useSemRolarEmPe(estado: unknown) {
  const [escondidas, setEscondidas] = useState(0);
  const [tamanho, setTamanho] = useState(() => `${window.innerWidth}x${window.innerHeight}`);
  const ultimo = useRef({ estado, tamanho });
  useLayoutEffect(() => {
    const aoMudar = () => setTamanho(`${window.innerWidth}x${window.innerHeight}`);
    window.addEventListener("resize", aoMudar);
    return () => window.removeEventListener("resize", aoMudar);
  }, []);
  useLayoutEffect(() => {
    if (ultimo.current.estado !== estado || ultimo.current.tamanho !== tamanho) {
      ultimo.current = { estado, tamanho };
      if (escondidas !== 0) { setEscondidas(0); return; }
    }
    if (!window.matchMedia("(max-width: 767px) and (orientation: portrait)").matches) return;
    const area = document.querySelector<HTMLElement>("main.conteudo");
    if (area && area.scrollHeight - area.clientHeight > 1 && escondidas < 12) setEscondidas(escondidas + 1);
  });
  return { escondidas };
}

export function Painel() {
  const estado = useJogo();
  const { abrir } = useLoja();
  const [verAdversario, setVerAdversario] = useState<DOMRect | false>(false);
  const meuId = estado.tecnico.clubeId;
  const clube = estado.clubes[meuId];
  const serie = clube.serie;
  const hoje = meuJogoHoje(estado);
  const proximo = hoje ?? proximoJogoDoClube(estado);
  // Dia de jogo de copa (R162): a faixa da copa no lugar do "Jogo de hoje" (as cores vêm da classe tema-copa do .app).
  const diaDeCopa = hoje ? temaDaCompeticao(estado, hoje.serie) : undefined;
  const encerrada = temporadaDoUsuarioEncerrada(estado);
  // Fora das Séries A, B e C (Série D, liga de fora, estadual): o campeonato acaba para o usuário quando ele não tem mais
  // jogos nele (nos de mata-mata, depois da fase de grupos).
  const principal = ehSerie(serie) ? undefined : torneioPrincipal(estado, clube);
  const minhaSerieAcabou = ehSerie(serie)
    ? estado.series[serie].fase === "encerrada"
    : !!principal && (principal.tipo === "liga" || (principal.fase !== "grupos" && principal.fase !== "liga")) &&
      !estado.partidas.some((p) => p.serie === principal.id && !p.jogada && (p.mandante === meuId || p.visitante === meuId));
  const nomeDaLiga = nomeDaLigaDoClube(estado, clube);
  const tabela = tabelaDoClube(estado, meuId);
  const linha = tabela.find((l) => l.clubeId === meuId) ?? { pos: 0, pts: 0, j: 0, v: 0, e: 0, d: 0 };
  // Estadual em andamento (no começo do ano): a posição dele num cartão à parte.
  const estadual = torneiosDoClube(estado, meuId).find((t) => t.tipo === "estadual" && t.fase !== "encerrada" && t.id !== principal?.id);
  const { situacao } = situacaoDoObjetivo(estado);
  // Copas de clubes do usuário (Libertadores, Copa do Nordeste...): em andamento ou ganhas.
  const minhasCopas = copasDoClube(estado, meuId).filter((c) => c.fase !== "encerrada" || c.campeao === meuId);
  const proximaData = proximaDataComJogo(estado);

  // Pré-temporada (R144): o Avançar leva ao dia da abertura; o texto do botão diz isso.
  const preTemporada = !encerrada && !hoje && emPreTemporada(estado);
  let rotuloBotao = "Avançar";
  if (encerrada) rotuloBotao = `Encerrar a temporada ${estado.temporada}`;
  else if (hoje) rotuloBotao = "Ir para o jogo";
  else if (proximo && proximo.data === proximaData) rotuloBotao = `Avançar para ${formatarData(proximo.data)}`;
  else if (proximaData) rotuloBotao = `Avançar (${formatarData(proximaData)})`;

  // O time do usuário no jogo (o clube ou, no dia do jogo dela, a seleção).
  const meuNoJogo = (proximo && meuTimeNaPartida(estado, proximo)) || meuId;
  const adversario = proximo ? estado.clubes[proximo.mandante === meuNoJogo ? proximo.visitante : proximo.mandante] : undefined;
  const posAdversario = adversario && adversario.serie === serie ? tabela.find((l) => l.clubeId === adversario.id)?.pos : undefined;
  const convites = estado.mensagens.filter((m) => m.convite && !m.convite.resolvido);
  const recentes = estado.mensagens.filter((m) => !(m.proposta && !m.proposta.resolvida) && !(m.convite && !m.convite.resolvido)).slice(0, 3);
  const emRisco = estado.tecnico.confiancaDiretoria <= CARGO.aviso;

  const recente = recentes[0];
  const textoDoEstadual = estadual
    ? estadual.fase === "liga" || estadual.fase === "grupos"
      ? `${posicaoNoTorneio(estado, estadual, meuId) || "–"}º ${estadual.grupos ? "no grupo" : "lugar"}`
      : estadual.semeados?.includes(meuId) && estado.partidas.some((p) => p.serie === estadual.id && !p.jogada && (p.mandante === meuId || p.visitante === meuId))
        ? `Na ${NOME_FASE_TORNEIO[estadual.fase].toLowerCase()}`
        : "Fora da disputa do título"
    : "";

  // Meta curta: "Terminar na primeira metade (até 10º)" vira "meta: até 10º".
  const meta = estado.objetivo.descricao.match(/\(([^)]+)\)/)?.[1];
  const naoLidas = estado.mensagens.filter((m) => !m.lida).length;
  const irParaTabelas = () => useLoja.getState().irParaAba("tabelas");
  const sobrando = useSemRolarEmPe(estado);
  // As competições que não cabem (as últimas primeiro) viram uma linha "+N competições" (R198).
  const linhasDeCompeticao = (estadual ? 1 : 0) + minhasCopas.length;
  const escondidas = Math.min(sobrando.escondidas, linhasDeCompeticao);
  const visiveis = linhasDeCompeticao - escondidas;
  const ondeJoga = proximo ? (proximo.neutro ? "campo neutro" : proximo.mandante === meuNoJogo ? "em casa" : "fora de casa") : "";

  // Celular em pé: uma coluna, como sempre (as duas divs somem, display: contents). Deitado (R177): o jogo do dia e os
  // botões de troféus e histórico à esquerda, a situação, as competições e as mensagens à direita, sem rolar.
  return (
    <div className="painel">
      <div className="painel-jogo">
      <section className="cartao placar-do-dia">
        {diaDeCopa && hoje ? (
          <div className="faixa-da-copa">
            <SimboloDaLiga competicao={hoje.serie} tamanho={44} />
            <div className="cresce">
              <div className="nome-da-copa">{diaDeCopa.tema.nome}</div>
              <h3>Jogo de hoje</h3>
            </div>
            <span className="mini fraco">{formatarData(hoje.data)}</span>
          </div>
        ) : (
          <div className="linha entre">
            <h3>{hoje ? "Jogo de hoje" : "Próximo jogo"}</h3>
            {proximo && <span className="mini fraco">{formatarData(proximo.data)}</span>}
          </div>
        )}
        {proximo && adversario ? (
          <>
            <div className="frente-a-frente">
              <div className="time"><Escudo clube={estado.clubes[meuNoJogo]} tamanho={56} /><b>{estado.clubes[meuNoJogo].nome}</b></div>
              <div className="versus">x</div>
              <div className="time">
                <button className="escudo-botao" onClick={(e) => setVerAdversario(e.currentTarget.querySelector(".escudo")?.getBoundingClientRect() ?? e.currentTarget.getBoundingClientRect())} aria-label={`Ver o provável time titular ${comArtigo("do", adversario)}`}>
                  <Escudo clube={adversario} tamanho={56} />
                </button>
                <b>{adversario.nome}{posAdversario ? <span className="fraco"> ({posAdversario}º)</span> : null}</b>
              </div>
            </div>
            <div className="mini fraco centro com-simbolo"><SimboloDaLiga competicao={proximo.serie} tamanho={16} />{rotuloPartida(proximo)} · {ondeJoga}</div>
          </>
        ) : (
          <p className="fraco pequeno">{encerrada ? "A temporada terminou." : minhaSerieAcabou ? `${nomeDaLiga} terminou para você. Os outros campeonatos ainda estão em andamento.` : "Sem jogos marcados."}</p>
        )}
        <button className="botao primario grande cheio" aria-label={rotuloBotao} onClick={avancarJogo}>{encerrada ? `Encerrar ${estado.temporada} ▶` : hoje ? "Jogar ▶" : preTemporada ? "Pular para o início da temporada ▶" : "Avançar ▶"}</button>
      </section>

      {minhaSerieAcabou && !encerrada && (
        <button className="botao cheio" onClick={simularFimDaTemporada}>Simular até o fim da temporada</button>
      )}

      <div className="botoes-duplos">
        <button className="botao" aria-label="Sala de troféus e recordes" onClick={() => abrir({ tipo: "trofeus" })}>Troféus</button>
        <button className="botao" aria-label="Histórico e campeões" onClick={() => abrir({ tipo: "historico" })}>Histórico</button>
      </div>
      </div>

      <div className="painel-resto">

      {verAdversario && adversario && <FolhaDoTime lado={provavelTime(estado, adversario.id)} provavel origemDoEscudo={verAdversario} aoFechar={() => setVerAdversario(false)} />}

      <CartaoDaSelecao />

      {convites.length > 0 && (
        <Cartao titulo="Convites para você">
          <div className="lista">{convites.map((m) => <MensagemItem key={m.id} m={m} />)}</div>
        </Cartao>
      )}

      <section className={`cartao faixa-status${tabela.length > 0 ? " com-tabela" : ""}`}>
        <div>
          <h3>{nomeDaLiga} {estado.temporada}</h3>
          <span className="com-simbolo"><span className="numero num">{linha.j ? `${linha.pos}º` : "—"}</span><SimboloDaLiga competicao={ehSerie(serie) ? serie : principal?.id} /></span>
          <span className={`chip ${SITUACAO[situacao].cor}`}>{SITUACAO[situacao].texto}</span>
          {meta && <span className="mini fraco">meta: {meta}</span>}
        </div>
        <button className="coluna-botao" aria-label="Finanças" onClick={() => abrir({ tipo: "financas" })}>
          <h3>Caixa</h3>
          <span className={`numero num ${clube.caixa < 0 ? "vermelho" : ""}`}>{formatarDinheiro(clube.caixa).replace("R$ ", "")}</span>
          <span className="mini fraco">folha {formatarDinheiro(folhaSalarial(estado, meuId)).replace("R$ ", "")}</span>
          <span className="mini fraco">moral {Math.round(clube.moral)}</span>
        </button>
        <div>
          <h3>Confiança</h3>
          <span className="numero num">{Math.round(estado.tecnico.confiancaDiretoria)}</span>
          <span className="mini fraco">torcida {Math.round(estado.tecnico.confiancaTorcida)}</span>
          <span className="mini fraco">reputação {Math.round(reputacaoDoTecnico(estado))}</span>
          {emRisco && <span className="chip vermelho">Cargo em risco</span>}
        </div>
      </section>

      <section className="cartao lista-do-painel">
        {estadual && visiveis > 0 && (
          <div className="linha-do-painel" onClick={irParaTabelas}>
            <h4 className="com-simbolo"><SimboloDaLiga competicao={estadual.id} /><span className="cortar">{estadual.nome} {estado.temporada}</span></h4><span><b>{textoDoEstadual}</b><span className="seta">›</span></span>
          </div>
        )}
        {minhasCopas.slice(0, Math.max(0, visiveis - (estadual ? 1 : 0))).map((c) => {
          const { copa, situacao: sit } = situacaoCurtaNaCopa(estado, c.id, meuId);
          return (
            <button key={c.id} className="linha-do-painel" onClick={irParaTabelas}>
              <span className="com-simbolo"><SimboloDaLiga competicao={c.id} /><span className="cortar">{copa}</span></span><span><b>{sit}</b><span className="seta">›</span></span>
            </button>
          );
        })}
        {escondidas > 0 && (
          <button className="linha-do-painel mais-competicoes" onClick={irParaTabelas}>
            <span>+{escondidas} {escondidas === 1 ? "competição" : "competições"}</span><span className="mini fraco">ver nas Tabelas<span className="seta">›</span></span>
          </button>
        )}
        <button className="linha-do-painel" onClick={() => abrir({ tipo: "mensagens" })}>
          <span className="com-simbolo icone-da-linha"><Icone nome="mensagens" /><span className="cortar">{recente ? recente.titulo : "Mensagens"}</span></span>
          <span className="mini fraco">{naoLidas ? `${naoLidas > 9 ? "9+" : naoLidas} ${naoLidas === 1 ? "nova" : "novas"}` : "ver todas"}<span className="seta">›</span></span>
        </button>
      </section>

      {/* A classificação em volta do clube (R196). Em pé: logo embaixo do jogo, com 4 linhas, o selo da meta e a meta (a
          coluna do campeonato da faixa some). Telas altas (notebook, tablet): ocupa o resto da coluna. Celular deitado: não
          aparece. */}
      {tabela.length > 0 && (
        <section className="cartao mini-tabela" aria-label="Classificação">
          <button className="cabeca-da-tabela" onClick={irParaTabelas}>
            <h3 className="com-simbolo"><SimboloDaLiga competicao={ehSerie(serie) ? serie : principal?.id} tamanho={16} />{nomeDaLiga} {estado.temporada}</h3>
            <span className="com-simbolo">{meta && <span className="mini fraco so-em-pe meta-da-tabela">meta: {meta}</span>}<span className={`chip so-em-pe ${SITUACAO[situacao].cor}`}>{SITUACAO[situacao].texto}</span><span className="seta">›</span></span>
          </button>
          <table>
            <thead><tr><th>#</th><th className="esq">Clube</th><th>J</th><th>SG</th><th>Pts</th></tr></thead>
            <tbody>
              {pertoDoClube(tabela, meuId, 12).map((l, k) => {
                const n = inicioPerto(tabela, meuId, 5) + k;
                const emPe = n >= inicioPerto(tabela, meuId, LINHAS_EM_PE) && n < inicioPerto(tabela, meuId, LINHAS_EM_PE) + LINHAS_EM_PE;
                return (
                  <tr key={l.clubeId} className={[l.clubeId === meuId ? "meu" : "", emPe ? "" : "fora-em-pe"].join(" ").trim() || undefined}>
                    <td>{l.pos}</td>
                    <td className="esq"><span className="com-simbolo"><Escudo clube={estado.clubes[l.clubeId]} tamanho={20} /><span className="corta">{estado.clubes[l.clubeId].nome}</span></span></td>
                    <td>{l.j}</td><td>{l.sg}</td><td><b>{l.pts}</b></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}
      </div>
    </div>
  );
}
