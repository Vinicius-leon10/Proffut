import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { comArtigo } from "../../engine/artigos";
import { MAX_SUBSTITUICOES, ESTILOS } from "../../engine/constantes";
import { FORMACOES, corForca, forcaEfetiva } from "../../engine/forca";
import { desfechoDoConfronto } from "../../engine/copa";
import { concluirJogos, elencoDoTime, vaiParaOsPenaltis } from "../../engine/jogo";
import {
  avancarMinuto, cartoes, formatarMinuto, montarLado, mudarTatica, posseDeBola, simularAteOFim, sobPressao, substituir, trocarQuemEntrou,
  type EstatisticasLado, type LadoVivo, type PartidaViva,
} from "../../engine/partida";
import type { Clube, Competicao, Estilo, EventoPartida, Formacao, Partida } from "../../engine/tipos";
import { nomeDaCompeticao } from "../../engine/competicoes";
import { competicoesDoUsuario } from "../../engine/torneios";
import { formatarNota, melhorEmCampo, notasDaPartida, type NotaDoJogador } from "../../engine/notas";
import { Barra, Escudo, Folha, Icone, Opcoes, Pos, Segmentado, SimboloDaLiga } from "../componentes";
import { classesDoTema, estiloDoTema, temaDaCompeticao, useFaixaDoTopo } from "../temasDasCopas";
import { rotuloPartida } from "../formatos";
import { apito, liberarSom, pararSons, tocarLances } from "../sons";
import { useJogo, useLoja } from "../store";
import { CampoDaPartida } from "./CampoDaPartida";
import { DisputaDePenaltisNaTela } from "./Penaltis";
import { CampoDaEscalacao, FolhaDoTime, FolhaDosReservas, forcaMediaDoTime, mudarTaticaDoClube } from "./Tatica";

/** Um minuto de jogo, em ms. Mais devagar desde nov/2026 (R128, "Deixar as partidas mais lentas"): eram 700 e 340. */
const INTERVALO_MS: Record<1 | 2, number> = { 1: 1300, 2: 650 };
/** Pausa depois de um pênalti marcado, antes da cobrança (o narrador grita e a torcida reage). */
const SUSPENSE_PENALTI_MS = 2500;

function classeLance(e: EventoPartida): string {
  if (e.tipo === "gol" || e.tipo === "gol-penalti") return "lance gol";
  if (e.tipo === "vermelho") return "lance cartao-vermelho";
  if (e.tipo === "intervalo" || e.tipo === "fim" || e.tipo === "lesao" || e.tipo === "penalti") return "lance destaque";
  return "lance";
}

function prefixo(e: EventoPartida): string {
  switch (e.tipo) {
    case "gol": case "gol-penalti": return "⚽ ";
    case "amarelo": return "🟨 ";
    case "vermelho": return "🟥 ";
    case "lesao": return "🩹 ";
    case "substituicao": return "🔁 ";
    case "penalti": return "❗ ";
    default: return "";
  }
}

function relogio(pv: PartidaViva): string {
  if (pv.terminada) return "Fim";
  if (pv.intervalo) return "Intervalo";
  if (pv.minuto === 0) return "0'";
  return `${formatarMinuto(pv)}'`;
}

export function AoVivo({ vivas }: { vivas: PartidaViva[] }) {
  const estado = useJogo();
  const { fechar, atualizar, avisar } = useLoja();
  // A partida do usuário: a do time que ele dirige hoje (o clube ou, no dia do jogo dela, a seleção).
  // Modo Copa: a final que o espectador escolheu assistir (sem time dele: só assiste, sem trocas nem tática; R118).
  const assistida = vivas.find((v) => v.partidaId === estado.modoCopa?.assistir);
  const controlada = vivas.find((v) => v.lados.some((l) => l.controlado));
  const soAssistir = !controlada && !!assistida;
  const meu = controlada ?? assistida ?? vivas.find((v) => v.lados.some((l) => l.clubeId === estado.tecnico.clubeId))!;
  const meuLado: 0 | 1 = meu.lados[0].controlado ? 0 : meu.lados[1].controlado ? 1 : soAssistir || meu.lados[0].clubeId === estado.tecnico.clubeId ? 0 : 1;
  const meuId = meu.lados[meuLado].clubeId;
  const partida = estado.partidas.find((p) => p.id === meu.partidaId)!;
  // Jogo de copa (R162): a tela da partida nas cores da copa.
  const daCopa = temaDaCompeticao(estado, partida.serie);
  useFaixaDoTopo(daCopa?.tema);

  const [iniciado, setIniciado] = useState(false);
  const [pausado, setPausado] = useState(false);
  const [velocidade, setVelocidade] = useState<1 | 2>(estado.config.velocidade === 1 ? 1 : 2);
  // A rodada e as notas abrem por cima do jogo, que segue (ao contrário das trocas e da tática).
  const [folha, setFolha] = useState<"rodada" | "notas" | null>(null);
  const [painel, setPainel] = useState<"trocas" | "tatica" | "adversario" | null>(null);
  // Lesão no meu time (R129): a partida para e o usuário escolhe quem entra (o auxiliar já pôs alguém).
  const [lesao, setLesao] = useState(false);
  // Disputa de pênaltis do usuário (R165): "ordem" enquanto ele escolhe e as cobranças passam; "fim" depois.
  const [penaltis, setPenaltis] = useState<"nao" | "disputa" | "fim">("nao");
  const [, setTick] = useState(0);
  const avisosVistos = useRef(0);
  const concluido = useRef(false);
  const somLigado = estado.config.som !== false;
  const som = useRef(somLigado);
  som.current = somLigado;
  const lancesOuvidos = useRef(0);
  const suspense = useRef(0);
  // Parada no intervalo: nenhum minuto a mais até o toque no ▶. Dois toques do relógio antes de a tela parar
  // passavam do intervalo e paravam no 46' (R57).
  const noIntervalo = useRef(false);

  const todasTerminadas = vivas.every((v) => v.terminada);
  // Mata-mata empatado no fim: antes do Continuar, a disputa de pênaltis do usuário (R165).
  const temDisputa = todasTerminadas && !soAssistir && vaiParaOsPenaltis(estado, meu);
  const emDisputa = temDisputa && penaltis !== "fim";

  useEffect(() => () => pararSons(), []);

  const passo = useCallback(() => {
    if (Date.now() < suspense.current || noIntervalo.current) return;
    for (const pv of vivas) if (!pv.terminada) avancarMinuto(pv, estado.jogadores);
    const novos = meu.narracao.slice(lancesOuvidos.current);
    lancesOuvidos.current = meu.narracao.length;
    if (novos.some((e) => e.tipo === "penalti")) suspense.current = Date.now() + SUSPENSE_PENALTI_MS;
    if (som.current) tocarLances(novos, meuLado);
    const machucou = !soAssistir && !meu.terminada && meu.lesaoNoMeuTime?.lado === meuLado;
    if (meu.avisos.length > avisosVistos.current) {
      if (!machucou) avisar(meu.avisos[meu.avisos.length - 1]);
      avisosVistos.current = meu.avisos.length;
    }
    if (machucou) {
      setPausado(true);
      setLesao(true);
    }
    if (meu.intervalo) {
      noIntervalo.current = true;
      setPausado(true);
    }
    setTick((t) => t + 1);
  }, [vivas, estado.jogadores, meu, meuLado, avisar, soAssistir]);

  useEffect(() => {
    if (!iniciado || pausado || painel || todasTerminadas) return;
    const t = setInterval(passo, INTERVALO_MS[velocidade]);
    return () => clearInterval(t);
  }, [iniciado, pausado, painel, todasTerminadas, velocidade, passo]);

  const comecar = () => {
    if (som.current) {
      liberarSom();
      apito("inicio");
    }
    setIniciado(true);
  };

  const pausarOuSeguir = () => {
    // Cada toque libera o som de novo (o iPhone pode travá-lo quando o app vai para o fundo).
    if (som.current) liberarSom();
    // Volta do intervalo: o árbitro apita o começo do segundo tempo.
    if (pausado && meu.intervalo && som.current) apito("inicio");
    noIntervalo.current = false;
    setPausado(!pausado);
  };

  const alternarSom = () => {
    estado.config.som = !somLigado;
    if (somLigado) pararSons();
    else liberarSom();
    atualizar();
  };

  const irAoFim = () => {
    for (const pv of vivas) simularAteOFim(pv, estado.jogadores);
    // Os lances pulados não tocam; só o apito final.
    lancesOuvidos.current = meu.narracao.length;
    if (som.current) apito("fim");
    setIniciado(true);
    setTick((t) => t + 1);
  };

  const terminarDisputa = useCallback(() => setPenaltis("fim"), []);
  const redesenhar = useCallback(() => setTick((t) => t + 1), []);

  const continuar = () => {
    if (concluido.current) return;
    concluido.current = true;
    estado.config.velocidade = velocidade;
    concluirJogos(estado, vivas);
    atualizar();
    const p = estado.partidas.find((x) => x.id === meu.partidaId)!;
    if (soAssistir) {
      delete estado.modoCopa!.assistir;
      atualizar();
      fechar();
      return;
    }
    const pro = meuLado === 0 ? p.gm : p.gv;
    const contra = meuLado === 0 ? p.gv : p.gm;
    const placar = pro > contra ? `Vitória por ${pro} x ${contra}!` : pro === contra ? `Empate em ${pro} x ${contra}.` : `Derrota por ${contra} x ${pro}.`;
    avisar([placar, desfechoDoConfronto(estado, p, meuId)].filter(Boolean).join(" "));
    fechar();
  };

  const [lm, lv] = meu.lados;
  const clubeM = estado.clubes[lm.clubeId];
  const clubeV = estado.clubes[lv.clubeId];
  const lances = useMemo(() => [...meu.narracao].reverse(), [meu.narracao, meu.narracao.length]);
  const adversario = meuLado === 0 ? clubeV : clubeM;
  // O adversário dominando os últimos 15 minutos: avisa e convida a mexer no time (no intervalo já há o convite).
  const pressao = !soAssistir && meu.estatisticas && !meu.terminada && !meu.intervalo ? sobPressao(meu.estatisticas, meuLado) : null;
  // O escudo do adversário abre o time titular dele no campinho.
  // Cada time com a sua cor, como nas estatísticas: o meu em verde, o adversário em azul.
  const progresso = meu.terminada ? 100 : Math.min(100, ((meu.tempo === 2 ? 45 : 0) + Math.min(45, meu.tempo === 2 ? meu.minuto - 45 : meu.minuto)) / 90 * 100);
  const corDoLado = (lado: 0 | 1) => (lado === meuLado ? "var(--esmeralda)" : "var(--azul)");
  const escudoNoPlacar = (lado: 0 | 1, clube: Clube, tamanho: number) =>
    lado === meuLado ? <Escudo clube={clube} tamanho={tamanho} /> : (
      <button className="escudo-botao" onClick={() => setPainel("adversario")} aria-label={`Ver o time titular ${comArtigo("do", clube)}`}>
        <Escudo clube={clube} tamanho={tamanho} />
      </button>
    );
  // Antes do jogo, o placar grande com a força média em cima do escudo (R46); na partida, o campo 2D no alto e o placar
  // numa barra embaixo dele, como no exemplo do usuário (R60), sem a força média, para sobrar espaço para o campo (R61).
  const timeNoPlacar = (lado: 0 | 1, l: LadoVivo, clube: Clube) =>
    iniciado ? (
      <div className="time">{escudoNoPlacar(lado, clube, 30)}<span className="nome corta">{clube.nome}</span></div>
    ) : (
      <div className="time"><MediaDoTime lado={l} />{escudoNoPlacar(lado, clube, 48)}<span className="nome corta" style={{ maxWidth: "100%" }}>{clube.nome}</span></div>
    );

  return (
    <div className={`tela-cheia partida ${iniciado ? "iniciada" : "antes"}${daCopa ? classesDoTema(daCopa.chave) : ""}`} data-copa={daCopa?.chave} style={daCopa ? estiloDoTema(daCopa.tema, daCopa.chave) : undefined}>
      {/* Na partida, duas colunas (R174, R175): o campo 2D, o placar e as estatísticas numa; os controles e os lances na
          outra. Com a tela deitada elas ficam lado a lado; em pé (CSS: display contents), tudo numa coluna só, na ordem de
          sempre. As mesmas peças nos dois jeitos: virar a tela não recomeça nada (nem a disputa de pênaltis). */}
      {iniciado ? (
        <div className="coluna-do-campo">
          <div className="placar ao-vivo" style={{ "--cor-m": corDoLado(0), "--cor-v": corDoLado(1) } as CSSProperties}>
            <CampoDaPartida pv={meu} meuLado={meuLado} duracao={Math.round(INTERVALO_MS[velocidade] * 0.8)} relogio={temDisputa ? "Pênaltis" : relogio(meu)} rotulo={rotuloPartida(partida)} />
            <div className="times">
              {timeNoPlacar(0, lm, clubeM)}
              <div className="gols">{lm.gols} <span className="muito-fraco">x</span> {lv.gols}</div>
              {timeNoPlacar(1, lv, clubeV)}
            </div>
          </div>
          {!temDisputa && meu.estatisticas && (
            <div className="estatisticas-da-partida" style={{ padding: "8px 16px 0", flexShrink: 0 }}>
              <EstatisticasDaPartida pv={meu} meuLado={meuLado} />
            </div>
          )}
        </div>
      ) : (
        <div className="placar">
          <div className="mini fraco centro com-simbolo" style={{ marginBottom: 6 }}>{daCopa && <SimboloDaLiga competicao={partida.serie} tamanho={26} />}{rotuloPartida(partida)}</div>
          <div className="times">
            {timeNoPlacar(0, lm, clubeM)}
            <div className="centro">
              <div className="gols">{lm.gols} <span className="muito-fraco">x</span> {lv.gols}</div>
              <div className="relogio">{relogio(meu)}</div>
            </div>
            {timeNoPlacar(1, lv, clubeV)}
          </div>
          <div style={{ marginTop: 10 }}><Barra valor={progresso} cor="var(--dourado)" /></div>
        </div>
      )}

      {!iniciado ? (
        soAssistir ? (
          <div className="conteudo coluna" style={{ gap: 10 }}>
            <p className="pequeno fraco">Você assiste à final: sem substituições nem tática.</p>
            <button className="botao primario grande cheio" onClick={comecar}>Começar o jogo</button>
            <button className="botao cheio" onClick={fechar}>Voltar</button>
          </div>
        ) : <PreJogo meu={meu} meuLado={meuLado} aoComecar={comecar} aoVoltar={fechar} />
      ) : (
        <div className="coluna-dos-lances">
          <div className="linha" style={{ padding: "10px 16px", gap: 8, borderBottom: "1px solid var(--borda)" }}>
            {!todasTerminadas && (
              <button className="icone-botao" style={{ background: "var(--cartao-2)", color: "var(--texto)" }} onClick={pausarOuSeguir} aria-label={pausado ? "Continuar" : "Pausar"}>
                <Icone nome={pausado ? "play" : "pausa"} />
              </button>
            )}
            <button className="icone-botao" style={{ background: "var(--cartao-2)", color: somLigado ? "var(--texto)" : "var(--texto-3)" }} onClick={alternarSom} aria-label={somLigado ? "Desligar o som" : "Ligar o som"}>
              <Icone nome={somLigado ? "som" : "mudo"} />
            </button>
            {!todasTerminadas && (
              <div className="cresce">
                <Segmentado opcoes={[{ valor: "1", rotulo: "1x" }, { valor: "2", rotulo: "2x" }]} valor={String(velocidade) as "1" | "2"} aoMudar={(v) => setVelocidade(Number(v) as 1 | 2)} />
              </div>
            )}
            {!todasTerminadas && <button className="botao pequeno" onClick={irAoFim}>Fim ⏭</button>}
            {todasTerminadas && !emDisputa && <button className="botao primario cheio" onClick={continuar}>Continuar</button>}
          </div>
          {/* Numa linha só: Substituir e Tática durante o jogo, Notas no fim (R45) e a caixa da Rodada no lugar das abas
              (R56). Com o campo 2D no alto (R60), sobra mais espaço para os lances. */}
          <div className="linha" style={{ padding: "8px 16px", gap: 8 }}>
            {!meu.terminada && !soAssistir && (
              <>
                <button className="botao pequeno" style={{ flex: "1 1 auto" }} onClick={() => setPainel("trocas")}>
                  <Icone nome="troca" /> Substituir ({meu.lados[meuLado].substituicoes}/{MAX_SUBSTITUICOES})
                </button>
                <button className="botao pequeno" style={{ flex: "1 1 auto" }} onClick={() => setPainel("tatica")}>Tática</button>
              </>
            )}
            {meu.terminada && <button className="botao pequeno cresce" onClick={() => setFolha("notas")}>Notas</button>}
            <button className="botao pequeno" style={{ flex: "1 1 auto" }} onClick={() => setFolha("rodada")}>Rodada</button>
          </div>
          {pressao && (
            <div className="cartao compacto aviso-pressao" role="status" style={{ margin: "0 16px" }}>
              <p className="pequeno">
                <b>{comArtigo("O", adversario)} está pressionando.</b> {pressao.deles} ataques perigosos contra {pressao.nossos} nos
                últimos 15 minutos. Mude a tática ou faça uma substituição.
              </p>
            </div>
          )}
          {meu.intervalo && pausado && (
            <div className="cartao compacto" style={{ margin: "0 16px" }}>
              <p className="pequeno"><b>Intervalo.</b> {soAssistir ? "Toque em ▶ para o segundo tempo." : "Faça substituições ou mude a tática, e toque em ▶ para o segundo tempo."}</p>
            </div>
          )}
          {/* As estatísticas ficam fixas na tela do jogo (R56), travadas em cima: só os lances rolam embaixo (R59). */}
          {temDisputa ? (
            <DisputaDePenaltisNaTela pv={meu} meuLado={meuLado} som={somLigado} aoTerminar={terminarDisputa} aoMudarOCampo={redesenhar} />
          ) : (
          <div className="conteudo" style={{ paddingTop: 8 }}>
            <h3 className="pequeno fraco" style={{ margin: 0 }}>Lances</h3>
            {lances.length ? lances.map((e, i) => (
              <div key={lances.length - i} className={classeLance(e)}>
                <span className="min">{e.tipo === "intervalo" || e.tipo === "fim" ? "" : `${e.min}'`}</span>
                {e.tipo !== "intervalo" && e.tipo !== "fim" && (
                  <span className="escudo-lance"><Escudo clube={e.lado === 0 ? clubeM : clubeV} tamanho={18} /></span>
                )}
                <span>{prefixo(e)}{e.texto}</span>
              </div>
            )) : <p className="vazio">A bola vai rolar...</p>}
          </div>
          )}
        </div>
      )}

      {folha === "rodada" && <Folha titulo="Rodada" aoFechar={() => setFolha(null)}><OutrosJogos vivas={vivas} meuId={meuId} /></Folha>}
      {folha === "notas" && <Folha titulo="Notas" aoFechar={() => setFolha(null)}><NotasDaPartida pv={meu} meuLado={meuLado} /></Folha>}
      {lesao && meu.lesaoNoMeuTime && (
        <FolhaDaLesao pv={meu} aoFechar={() => { meu.lesaoNoMeuTime = undefined; setLesao(false); setPausado(false); }} />
      )}
      {painel === "trocas" && <PainelTrocas pv={meu} lado={meuLado} aoFechar={() => setPainel(null)} />}
      {painel === "tatica" && <PainelTatica pv={meu} lado={meuLado} aoFechar={() => setPainel(null)} />}
      {painel === "adversario" && <FolhaDoTime lado={meu.lados[meuLado === 0 ? 1 : 0]} aoFechar={() => setPainel(null)} />}
    </div>
  );
}

/** A força média de um time, em cima dele no placar (R46). */
function MediaDoTime({ lado }: { lado: LadoVivo }) {
  const estado = useJogo();
  return <span className="forca-media">força média <b>{forcaMediaDoTime(estado, lado)}</b></span>;
}

function PreJogo({ meu, meuLado, aoComecar, aoVoltar }: { meu: PartidaViva; meuLado: 0 | 1; aoComecar: () => void; aoVoltar: () => void }) {
  const estado = useJogo();
  const { atualizar } = useLoja();
  const [tatica, setTatica] = useState(false);
  const [reservas, setReservas] = useState(false);
  const eu = meu.lados[meuLado];
  const clube = estado.clubes[eu.clubeId];
  const voltar = eu.clubeId.startsWith("sel-") ? "Voltar" : "Voltar ao clube";
  // O campinho mostra quem vai jogar (o lado da partida, já sem lesionados e suspensos), vaga por vaga.
  const titulares = FORMACOES[clube.tatica.formacao].map((v) => eu.emCampo.find((a) => a.vaga === v)?.jogadorId ?? null);
  // Mexer no campinho muda a escalação do clube e monta de novo o time desta partida (ainda no minuto 0).
  const mudarEscalacao = (novos: (number | null)[], reservas: number[]) => {
    clube.escalacao = { titulares: novos, reservas };
    meu.lados[meuLado] = montarLado(clube, estado.jogadores, elencoDoTime(estado, clube.id), true);
    atualizar();
  };
  return (
    <div className="conteudo pre-jogo">
      {/* No alto, o Voltar (R188), a tática (R50) e os reservas (R54); a força média de cada time fica no placar (R46). */}
      <div className="linha" style={{ gap: 8 }}>
        <button className="botao voltar" onClick={aoVoltar} aria-label={voltar}>‹ Voltar</button>
        <button className="botao cresce" onClick={() => setTatica(true)}>Mudar a tática</button>
        <button className="botao cresce" onClick={() => setReservas(true)}>Reservas</button>
      </div>
      {tatica && <PainelTatica pv={meu} lado={meuLado} antesDoJogo aoFechar={() => setTatica(false)} />}
      {reservas && <FolhaDosReservas clube={clube} titulares={titulares} banco={eu.banco} aoMudar={(banco) => mudarEscalacao(titulares, banco)} aoFechar={() => setReservas(false)} />}
      {/* Embaixo do campinho, só o Começar o jogo (R55, R188): tudo cabe na tela, sem rolar. */}
      <CampoDaEscalacao clube={clube} titulares={titulares} reservas={eu.banco} aoMudar={mudarEscalacao} />
      <button className="botao primario grande cheio" onClick={aoComecar}>Começar o jogo</button>
    </div>
  );
}

/**
 * Estatísticas da partida, como nos aplicativos de futebol: cada número do lado do seu time (mandante à
 * esquerda, como no placar), o meu time em verde e o adversário em azul.
 */
function EstatisticasDaPartida({ pv, meuLado }: { pv: PartidaViva; meuLado: 0 | 1 }) {
  const estado = useJogo();
  const e = pv.estatisticas;
  if (!e) return null;
  const [m, v] = e.lados;
  const par = (f: (l: EstatisticasLado) => number): [number, number] => [f(m), f(v)];
  const [cm, cv] = [cartoes(pv.lados[0]), cartoes(pv.lados[1])];
  const cores = meuLado === 0 ? ["var(--esmeralda)", "var(--azul)"] : ["var(--azul)", "var(--esmeralda)"];
  return (
    <div className="cartao estatisticas" style={{ "--cor-m": cores[0], "--cor-v": cores[1] } as CSSProperties}>
      <div className="estat-times">
        {pv.lados.map((l) => (
          <span key={l.clubeId}>
            <Escudo clube={estado.clubes[l.clubeId]} tamanho={20} />
            <span className="corta">{estado.clubes[l.clubeId].nome}</span>
          </span>
        ))}
      </div>
      <div className="roscas">
        <Rosca nome="Ataques" valores={par((l) => l.ataques)} />
        <Rosca nome="Ataques perigosos" valores={par((l) => l.ataquesPerigosos)} />
        <Rosca nome="Posse de bola" valores={posseDeBola(e)} sufixo="%" />
      </div>
      <div className="contagens">
        <Contagem nome="Escanteios" valores={par((l) => l.escanteios)}>
          <svg width="14" height="18" viewBox="0 0 14 18" aria-hidden="true">
            <path d="M2.5 1.5v15" stroke="var(--texto-2)" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M3.3 1.8 12.5 4.9 3.3 8Z" fill="var(--vermelho)" />
          </svg>
        </Contagem>
        <Contagem nome="Cartões amarelos" valores={[cm.amarelos, cv.amarelos]}><span className="cartao-juiz amarelo" /></Contagem>
        <Contagem nome="Cartões vermelhos" valores={[cm.vermelhos, cv.vermelhos]}><span className="cartao-juiz vermelho" /></Contagem>
      </div>
    </div>
  );
}

/** Classe da bolinha da nota: ótima, boa, regular ou ruim. */
function faixaDaNota(nota: number): string {
  return nota >= 7.5 ? "otima" : nota >= 7 ? "boa" : nota >= 6 ? "regular" : "ruim";
}

/** Notas dos jogadores no fim da partida: o melhor em campo e a nota de cada um que entrou, por time. */
function NotasDaPartida({ pv, meuLado }: { pv: PartidaViva; meuLado: 0 | 1 }) {
  const estado = useJogo();
  const notas = notasDaPartida(pv, estado.jogadores, estado.semente);
  const melhor = melhorEmCampo(notas);
  const linha = (n: NotaDoJogador) => {
    const j = estado.jogadores[n.jogadorId];
    return (
      <div key={n.jogadorId} className="item">
        <Pos pos={j.posicao} />
        <span className="nome cresce corta pequeno negrito">{j.nome}</span>
        {n.jogadorId === melhor?.jogadorId && <span className="estrela" aria-label="Melhor em campo">★</span>}
        <span className="minutos mini fraco">{n.minutos}'</span>
        <span className={`nota ${faixaDaNota(n.nota)}`}>{formatarNota(n.nota)}</span>
      </div>
    );
  };
  return (
    <div className="notas coluna" style={{ gap: 12 }}>
      {melhor && (
        <div className="cartao compacto melhor-em-campo">
          <div className="mini fraco">Melhor em campo</div>
          <div className="linha">
            <Escudo clube={estado.clubes[pv.lados[melhor.lado].clubeId]} tamanho={28} />
            <span className="nome cresce negrito">{estado.jogadores[melhor.jogadorId].nome}</span>
            <span className={`nota ${faixaDaNota(melhor.nota)}`}>{formatarNota(melhor.nota)}</span>
          </div>
        </div>
      )}
      {[meuLado, meuLado === 0 ? 1 : 0].map((i) => (
        <div key={i} className="time">
          <h3 className="pequeno fraco linha" style={{ gap: 6, margin: "4px 0" }}>
            <Escudo clube={estado.clubes[pv.lados[i].clubeId]} tamanho={18} />{estado.clubes[pv.lados[i].clubeId].nome}
          </h3>
          <div className="lista">{notas.filter((n) => n.lado === i).map(linha)}</div>
        </div>
      ))}
      <p className="mini muito-fraco">A nota sai dos lances de cada um (gols, passes, chutes, defesas, cartões), do resultado e de como ele está jogando. Quem joga pouco fica perto de 6.</p>
    </div>
  );
}

/** Anel dividido entre os dois times, com o número de cada um do seu lado. */
function Rosca({ nome, valores: [a, b], sufixo = "" }: { nome: string; valores: [number, number]; sufixo?: string }) {
  const raio = 21;
  const volta = 2 * Math.PI * raio;
  const total = a + b;
  return (
    <div className="rosca" role="group" aria-label={nome}>
      <div className="mini fraco rotulo">{nome}</div>
      <div className="linha">
        <span className="numero">{a}{sufixo && <small>{sufixo}</small>}</span>
        <svg width="46" height="46" viewBox="0 0 52 52" aria-hidden="true">
          <circle cx="26" cy="26" r={raio} fill="none" strokeWidth="7" stroke={total ? "var(--cor-m)" : "var(--cartao-2)"} />
          {b > 0 && (
            <circle cx="26" cy="26" r={raio} fill="none" strokeWidth="7" stroke="var(--cor-v)"
              strokeDasharray={`${(b / total) * volta} ${volta}`} transform="rotate(-90 26 26)" />
          )}
        </svg>
        <span className="numero">{b}{sufixo && <small>{sufixo}</small>}</span>
      </div>
    </div>
  );
}

function Contagem({ nome, valores: [a, b], children }: { nome: string; valores: [number, number]; children: ReactNode }) {
  return (
    <div className="contagem" role="group" aria-label={nome} title={nome}>
      <span className="numero">{a}</span>
      {children}
      <span className="numero">{b}</span>
    </div>
  );
}

function OutrosJogos({ vivas, meuId }: { vivas: PartidaViva[]; meuId: string }) {
  const estado = useJogo();
  const partidas = new Map(estado.partidas.map((p) => [p.id, p]));
  const porSerie = new Map<Competicao, PartidaViva[]>();
  // Só os campeonatos que o usuário acompanha (não os outros estaduais nem as ligas de fora).
  const acompanha = competicoesDoUsuario(estado);
  for (const pv of vivas) {
    const s = partidas.get(pv.partidaId)!.serie;
    if (!acompanha.has(s)) continue;
    porSerie.set(s, [...(porSerie.get(s) ?? []), pv]);
  }
  // Primeiro a competição do jogo do usuário.
  const minha = vivas.map((pv) => partidas.get(pv.partidaId)!).find((p) => p.mandante === meuId || p.visitante === meuId)?.serie;
  const ordem = [...porSerie.keys()].sort((a, b) => (a === minha ? -1 : b === minha ? 1 : a.localeCompare(b)));
  return (
    <>
      {ordem.map((s) => (
        <div key={s} className="coluna" style={{ gap: 0 }}>
          <h3 className="pequeno fraco" style={{ margin: "8px 0 4px" }}>{nomeDaCompeticao(s)}</h3>
          {porSerie.get(s)!.map((pv) => <LinhaAoVivo key={pv.partidaId} pv={pv} meuId={meuId} p={partidas.get(pv.partidaId)!} />)}
        </div>
      ))}
    </>
  );
}

function LinhaAoVivo({ pv, meuId, p }: { pv: PartidaViva; meuId: string; p: Partida }) {
  const estado = useJogo();
  const [m, v] = pv.lados;
  const ultimoGol = [...pv.narracao].reverse().find((e) => e.tipo === "gol" || e.tipo === "gol-penalti");
  const golAgora = ultimoGol && !pv.terminada && pv.narracao.length - pv.narracao.indexOf(ultimoGol) <= 3;
  const ehMeu = m.clubeId === meuId || v.clubeId === meuId;
  return (
    <div className={`jogo-rodada${ehMeu ? " meu" : ""}`}>
      <div className="m"><span className="corta">{estado.clubes[m.clubeId].nome}</span><Escudo clube={estado.clubes[m.clubeId]} tamanho={22} /></div>
      <div className={`r${golAgora ? " gol-agora" : ""}`}>
        {m.gols} x {v.gols}
        <div className="mini muito-fraco" style={{ fontWeight: 600 }}>{relogio(pv)}{p.fase !== "liga" && p.fase !== "primeira" ? " · mata-mata" : ""}</div>
      </div>
      <div className="v"><Escudo clube={estado.clubes[v.clubeId]} tamanho={22} /><span className="corta">{estado.clubes[v.clubeId].nome}</span></div>
    </div>
  );
}

/**
 * Lesão no time do usuário (R129, pedido "Substituição manual do jogador machucado (hoje o auxiliar troca sozinho)"): o
 * jogo para; o auxiliar já pôs um reserva, e o usuário mantém ou escolhe outro do banco (sem gastar outra troca).
 */
function FolhaDaLesao({ pv, aoFechar }: { pv: PartidaViva; aoFechar: () => void }) {
  const estado = useJogo();
  const { avisar } = useLoja();
  const l = pv.lesaoNoMeuTime!;
  const lado = pv.lados[l.lado];
  const machucado = estado.jogadores[l.machucado];
  const vaga = lado.emCampo.find((a) => a.jogadorId === l.entrou)?.vaga;
  const opcoes = [l.entrou, ...lado.banco];
  const escolher = (id: number) => {
    const erro = trocarQuemEntrou(pv, id, estado.jogadores);
    if (erro) avisar(erro);
    else avisar(`Entra ${estado.jogadores[id].nome} no lugar de ${machucado.nome}.`);
    aoFechar();
  };
  return (
    <Folha titulo={`${machucado.nome} se machucou`} aoFechar={aoFechar}>
      <p className="pequeno fraco">
        Aos {l.minuto}', {machucado.nome} não tem condições de continuar. O auxiliar colocou <b>{estado.jogadores[l.entrou].nome}</b>.
        Quem entra? (não gasta outra substituição)
      </p>
      <div className="lista">
        {opcoes.map((id) => {
          const j = estado.jogadores[id];
          const ef = vaga ? Math.round(forcaEfetiva(j, vaga, lado.energia[id] ?? j.energia, lado.tatica.jogadas)) : j.forca;
          return (
            <button key={id} className="item" onClick={() => escolher(id)}>
              <Pos pos={j.posicao} />
              <div className="cresce">
                <div className="pequeno negrito corta">{j.nome}</div>
                <div className="mini fraco">{id === l.entrou ? "escolha do auxiliar · " : ""}força {j.forca} · energia {Math.round(lado.energia[id] ?? j.energia)}%</div>
              </div>
              <span className={`forca ${corForca(ef, j.forca)}`}>{ef}</span>
            </button>
          );
        })}
      </div>
    </Folha>
  );
}

function PainelTrocas({ pv, lado, aoFechar }: { pv: PartidaViva; lado: 0 | 1; aoFechar: () => void }) {
  const estado = useJogo();
  const { avisar } = useLoja();
  const [sai, setSai] = useState<number | null>(null);
  const [, setTick] = useState(0);
  const l = pv.lados[lado];
  const restantes = MAX_SUBSTITUICOES - l.substituicoes;
  const vagaDe = (id: number) => l.emCampo.find((a) => a.jogadorId === id)?.vaga;

  const trocar = (entra: number) => {
    if (sai == null) return;
    const erro = substituir(pv, lado, sai, entra, estado.jogadores);
    if (erro) avisar(erro);
    else avisar(`Entra ${estado.jogadores[entra].nome}, sai ${estado.jogadores[sai].nome}.`);
    setSai(null);
    setTick((t) => t + 1);
  };

  return (
    <Folha titulo={sai == null ? `Quem sai? (${restantes} trocas restantes)` : `Quem entra no lugar de ${estado.jogadores[sai].nome}?`} aoFechar={aoFechar}>
      {sai == null ? (
        <div className="lista">
          {l.emCampo.map((a) => {
            const j = estado.jogadores[a.jogadorId];
            const ef = Math.round(forcaEfetiva(j, a.vaga, l.energia[j.id], l.tatica.jogadas));
            return (
              <button key={j.id} className="item" onClick={() => setSai(j.id)} disabled={restantes <= 0}>
                <Pos pos={a.vaga.pos} />
                <div className="cresce">
                  <div className="pequeno negrito corta">{j.nome}{l.amarelos[j.id] ? " 🟨" : ""}</div>
                  <div style={{ width: 90, marginTop: 4 }}><Barra valor={l.energia[j.id]} /></div>
                </div>
                <span className={`forca ${corForca(ef, j.forca)}`}>{ef}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="lista">
          {l.banco.length === 0 && <p className="vazio">Ninguém no banco.</p>}
          {l.banco.map((id) => {
            const j = estado.jogadores[id];
            const vaga = vagaDe(sai)!;
            const ef = Math.round(forcaEfetiva(j, vaga, l.energia[id] ?? j.energia, l.tatica.jogadas));
            return (
              <button key={id} className="item" onClick={() => trocar(id)}>
                <Pos pos={j.posicao} />
                <div className="cresce">
                  <div className="pequeno negrito corta">{j.nome}</div>
                  <div className="mini fraco">força {j.forca} · energia {Math.round(l.energia[id] ?? j.energia)}%</div>
                </div>
                <span className={`forca ${corForca(ef, j.forca)}`}>{ef}</span>
              </button>
            );
          })}
          <button className="botao cheio" onClick={() => setSai(null)}>Voltar</button>
        </div>
      )}
    </Folha>
  );
}

/** Tática na partida. Antes do jogo é a tática do clube, como na aba Tática, e vale já para este jogo. */
function PainelTatica({ pv, lado, antesDoJogo, aoFechar }: { pv: PartidaViva; lado: 0 | 1; antesDoJogo?: boolean; aoFechar: () => void }) {
  const estado = useJogo();
  const { atualizar } = useLoja();
  const [, setTick] = useState(0);
  const l = pv.lados[lado];
  const mudar = (m: Partial<typeof l.tatica>) => {
    if (antesDoJogo) {
      const clube = estado.clubes[l.clubeId];
      mudarTaticaDoClube(estado, clube, m);
      pv.lados[lado] = montarLado(clube, estado.jogadores, elencoDoTime(estado, clube.id), true);
      atualizar();
    } else mudarTatica(pv, lado, { ...l.tatica, ...m }, estado.jogadores);
    setTick((t) => t + 1);
  };
  return (
    <Folha titulo={antesDoJogo ? (l.clubeId.startsWith("sel-") ? "Tática da sua seleção" : "Tática do seu time") : "Tática durante o jogo"} aoFechar={aoFechar}>
      <h3 className="pequeno fraco">Formação</h3>
      <Opcoes opcoes={(Object.keys(FORMACOES) as Formacao[]).map((f) => ({ valor: f, rotulo: f }))} valor={l.tatica.formacao} aoMudar={(f) => mudar({ formacao: f })} />
      <h3 className="pequeno fraco">Estilo</h3>
      <Opcoes opcoes={(Object.keys(ESTILOS) as Estilo[]).map((e) => ({ valor: e, rotulo: ESTILOS[e].nome }))} valor={l.tatica.estilo} aoMudar={(e) => mudar({ estilo: e })} />
      <h3 className="pequeno fraco">Marcação e jogadas</h3>
      <Opcoes opcoes={[{ valor: "normal", rotulo: "Normal" }, { valor: "pressao", rotulo: "Pressão" }]} valor={l.tatica.marcacao} aoMudar={(m) => mudar({ marcacao: m })} />
      <Opcoes opcoes={[{ valor: "meio", rotulo: "Pelo meio" }, { valor: "pontas", rotulo: "Pelas pontas" }]} valor={l.tatica.jogadas} aoMudar={(m) => mudar({ jogadas: m })} />
      <button className="botao primario cheio" onClick={aoFechar}>{antesDoJogo ? "Pronto" : "Voltar ao jogo"}</button>
    </Folha>
  );
}
