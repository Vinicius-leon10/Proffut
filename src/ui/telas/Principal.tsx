import { formatarData } from "../../engine/calendario";
import { formatarDinheiro } from "../../engine/financas";
import { naoLidas } from "../../engine/mensagens";
import { propostasPendentes } from "../../engine/mercado";
import { Escudo, Icone } from "../componentes";
import { useJogo, useLoja, type Aba } from "../store";
import { Demissao } from "./Demissao";
import { Elenco } from "./Elenco";
import { Mercado } from "./Mercado";
import { Painel } from "./Painel";
import { ModoCopa } from "./ModoCopa";
import { emModoCopa } from "../../engine/modoCopa";
import { meuJogoHoje, proximoJogoDoClube } from "../../engine/jogo";
import { classesDoTema, estiloDoTema, temaDaCompeticao, useFaixaDoTopo } from "../temasDasCopas";
import { Tabelas } from "./Tabelas";
import { Tatica } from "./Tatica";
import { Tutorial } from "./Tutorial";
import { useCallback, useLayoutEffect, useRef } from "react";
import { useArrastarParaOLado } from "../arrastarAbas";
import { alternarTelaCheia, podeTelaCheia, useEmTelaCheia } from "../telaLarga";

const ABAS: { aba: Aba; rotulo: string; icone: string }[] = [
  { aba: "clube", rotulo: "Clube", icone: "clube" },
  { aba: "elenco", rotulo: "Elenco", icone: "elenco" },
  { aba: "tatica", rotulo: "Tática", icone: "tatica" },
  { aba: "tabelas", rotulo: "Tabelas", icone: "tabelas" },
  { aba: "mercado", rotulo: "Mercado", icone: "mercado" },
];

export function Principal() {
  const estado = useJogo();
  const { aba, irParaAba, abrir, sobreposta } = useLoja();
  const clube = estado.clubes[estado.tecnico.clubeId];
  const novas = naoLidas(estado);
  // As propostas pelos meus jogadores ficam no Mercado, com o número na barra de baixo (R63).
  const propostas = propostasPendentes(estado).length;
  // Modo Copa do Mundo: durante a Copa, a aba do clube vira a tela da Copa (R116–R118).
  const copa = emModoCopa(estado);
  const emTelaCheia = useEmTelaCheia();
  // Arrastar para o lado troca de aba (R189).
  const conteudo = useRef<HTMLElement>(null);
  const trocarPeloArrasto = useCallback((lado: 1 | -1) => {
    const i = ABAS.findIndex((a) => a.aba === useLoja.getState().aba) + lado;
    if (i >= 0 && i < ABAS.length) useLoja.getState().irParaAba(ABAS[i].aba);
  }, []);
  // Cada aba abre no começo dela, não na altura em que a outra ficou.
  useLayoutEffect(() => { conteudo.current?.scrollTo(0, 0); }, [aba]);
  useArrastarParaOLado(conteudo, trocarPeloArrasto, !estado.tecnico.demissao && sobreposta?.tipo !== "fim-temporada");
  // Dia de jogo de copa (R162): o painel do clube fica com as cores e o símbolo da copa; depois do jogo, volta ao normal.
  const diaDeCopa = aba === "clube" && !copa ? temaDaCompeticao(estado, meuJogoHoje(estado)?.serie) : undefined;
  // Com o cartaz do jogo logo embaixo (que já traz o escudo e o nome do clube), o topo da aba Clube mostra o dia.
  const jogoNoCartaz = !copa && !!(meuJogoHoje(estado) ?? proximoJogoDoClube(estado));
  useFaixaDoTopo(estado.tecnico.demissao ? undefined : diaDeCopa?.tema);
  // Demitido: precisa escolher um novo clube, também depois de fechar e abrir o app. Logo depois da virada, a tela do fim
  // da temporada já está aberta por cima com as propostas: aqui embaixo não se repete.
  if (estado.tecnico.demissao && sobreposta?.tipo === "fim-temporada") return null;
  if (estado.tecnico.demissao) return <Demissao />;

  return (
    <div className={`app com-menu${diaDeCopa ? classesDoTema(diaDeCopa.chave) : ""}`} data-copa={diaDeCopa?.chave} style={diaDeCopa ? estiloDoTema(diaDeCopa.tema, diaDeCopa.chave) : undefined}>
      <header className="topo">
        {!(aba === "clube" && jogoNoCartaz) && <Escudo clube={clube} tamanho={40} />}
        <div className="cresce">
          {aba === "clube" ? <div className="titulo corta">{jogoNoCartaz ? <span className="data-no-topo">{formatarData(estado.data, true)}</span> : <span className="clube-no-topo">{clube.nome}</span>}</div> : <h2 className="titulo corta">{ABAS.find((a) => a.aba === aba)!.rotulo}</h2>}
          <div className="sub corta">
            {aba === "clube" && jogoNoCartaz ? <span className="clube-no-topo">{clube.nome}</span> : <span className="data-no-topo">{formatarData(estado.data, true)}</span>} · <span className={clube.caixa < 0 ? "vermelho" : ""}>{formatarDinheiro(clube.caixa)}</span>
          </div>
        </div>
        <button className="icone-botao" onClick={() => abrir({ tipo: "mensagens" })} aria-label={`Mensagens${novas ? `, ${novas} novas` : ""}`} style={{ position: "relative" }}>
          <Icone nome="mensagens" />
          {novas > 0 && <span className="selo-numero" style={{ position: "absolute", top: 4, right: 4 }}>{novas > 9 ? "9+" : novas}</span>}
        </button>
        {/* Notebook e tablet: tela cheia, sem as barras do navegador (R172). Some no celular em pé (CSS). */}
        {podeTelaCheia() && (
          <button className="icone-botao so-tela-larga" onClick={alternarTelaCheia} aria-label={emTelaCheia ? "Sair da tela cheia" : "Tela cheia"}>
            <Icone nome={emTelaCheia ? "sair-tela-cheia" : "tela-cheia"} />
          </button>
        )}
        <button className="icone-botao" onClick={() => abrir({ tipo: "config" })} aria-label="Configurações"><Icone nome="config" /></button>
      </header>

      <main ref={conteudo} data-aba={aba} className={`conteudo${aba === "clube" && copa ? " modo-copa" : ""}`}>
        {aba === "clube" && (copa ? <ModoCopa /> : <Painel />)}
        {aba === "elenco" && <Elenco />}
        {aba === "tatica" && <Tatica />}
        {aba === "tabelas" && <Tabelas />}
        {aba === "mercado" && <Mercado />}
      </main>

      <nav className="abas" aria-label="Seções">
        {ABAS.map((a) => {
          const aviso = a.aba === "mercado" ? propostas : 0;
          return (
            <button
              key={a.aba}
              className={`aba${aba === a.aba ? " ativa" : ""}`}
              onClick={() => irParaAba(a.aba)}
              aria-current={aba === a.aba}
              aria-label={aviso ? `${a.rotulo}, ${aviso} ${aviso === 1 ? "proposta" : "propostas"}` : undefined}
            >
              <Icone nome={a.icone} />
              {a.rotulo}
              {aviso > 0 && <span className="selo-numero">{aviso > 9 ? "9+" : aviso}</span>}
            </button>
          );
        })}
      </nav>
      {estado.tutorial && <Tutorial />}
    </div>
  );
}
