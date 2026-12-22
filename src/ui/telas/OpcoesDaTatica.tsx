// Opções de tática do R199 ("mais táticas, mais opções"), usadas na aba Tática e na tática da partida: como o time joga,
// as funções, o plano de jogo e o cartão "Contra o próximo adversário".
import { useState } from "react";
import { ESTILOS } from "../../engine/constantes";
import { FORMACOES, ORDEM_FORMACOES } from "../../engine/forca";
import { provavelTime, proximoJogoDoClube } from "../../engine/jogo";
import { perfilDoLado } from "../../engine/partida";
import {
  NOME_SITUACAO, NOMES_JOGADAS, NOMES_LINHA, NOMES_MARCACAO, NOMES_RITMO, confronto, perfilDoTime, planoDe, resumoDaMudanca,
  resumoDaTatica,
} from "../../engine/taticas";
import type { EstadoJogo, Estilo, Formacao, Funcoes, OrdemDoPlano, Tatica } from "../../engine/tipos";
import { Cartao, Escudo, Folha, Opcoes } from "../componentes";

import { MiniFormacao } from "./Prancheta";

type Mudar = (m: Partial<Tatica>) => void;

export const DESCRICAO_FORMACAO: Record<Formacao, string> = {
  "4-4-2": "O clássico: duas linhas de quatro e dois atacantes. Equilibrado.",
  "4-3-3": "Três atacantes abertos: pressiona e ataca pelas pontas.",
  "4-2-3-1": "2 volantes protegem a defesa e o meia joga atrás do centroavante. Bom equilíbrio.",
  "4-1-4-1": "Um volante fixo e quatro meias: fecha o meio e sai com o centroavante.",
  "4-3-1-2": "Losango no meio, com um meia armador e dois atacantes. Pouco pelas pontas.",
  "4-5-1": "Meio-campo cheio e um atacante: segura a bola e fecha os espaços.",
  "4-2-4": "Quatro atacantes: tudo pelo gol, com o meio aberto.",
  "3-5-2": "Três zagueiros e alas nos lados: forte no meio, as pontas ficam expostas.",
  "3-4-3": "Três zagueiros e três atacantes: muito ofensivo.",
  "3-4-2-1": "Três zagueiros, dois meias atrás do centroavante.",
  "5-3-2": "Cinco atrás: fecha a defesa e as pontas.",
  "5-4-1": "Retranca: cinco atrás, quatro no meio e um atacante.",
};

const EFEITO_LINHA: Record<NonNullable<Tatica["linha"]>, string> = {
  recuada: "Fecha os espaços atrás e espera o adversário. Ataca menos e cansa menos.",
  normal: "Sem mudança.",
  alta: "Aperta o adversário no campo dele, mas sofre com atacante rápido nas costas.",
};
const EFEITO_MARCACAO: Record<Tatica["marcacao"], string> = {
  recuada: "Espera atrás: menos faltas e menos cansaço, mas o adversário fica com a bola.",
  normal: "Sem mudança.",
  pressao: "Rouba mais bolas e atrapalha quem joga na posse. Cansa muito e dá mais cartões.",
};
const EFEITO_RITMO: Record<NonNullable<Tatica["ritmo"]>, string> = {
  cadenciado: "Troca passes devagar: menos lances no jogo e menos cansaço. Bom para segurar o placar.",
  normal: "Sem mudança no cansaço nem no número de chances.",
  acelerado: "Mais lances no jogo e ataque mais forte. Cansa mais.",
};
const EFEITO_JOGADAS: Record<Tatica["jogadas"], string> = {
  meio: "Valoriza meias com passe, armação e drible. Sofre contra meio-campo cheio.",
  pontas: "Valoriza laterais e atacantes com cruzamento e velocidade. Rende contra 3 zagueiros.",
  longa: "Pula o meio e vai direto no centroavante (cabeceio e velocidade). Rende contra linha alta e pressão.",
};
const EFEITO_BOLA_PARADA: Record<NonNullable<Tatica["bolaParada"]>, string> = {
  area: "Bola alta na área: vale ter zagueiros e atacantes bons de cabeça.",
  curta: "Cobrança curta: menos cabeceio, às vezes vira um chute de fora.",
};

function Item({ rotulo, efeito, children }: { rotulo: string; efeito: string; children: React.ReactNode }) {
  return (
    <div className="item-tatica">
      <span className="rotulo">{rotulo}</span>
      {children}
      <span className="mini muito-fraco">{efeito}</span>
    </div>
  );
}

export function EscolherFormacao({ tatica, aoMudar }: { tatica: Tatica; aoMudar: Mudar }) {
  return (
    <>
      <div className="escolher-formacao"><Opcoes opcoes={ORDEM_FORMACOES.filter((f) => FORMACOES[f]).map((f) => ({ valor: f, rotulo: <><MiniFormacao formacao={f} />{f}</> }))} valor={tatica.formacao} aoMudar={(f) => aoMudar({ formacao: f })} /></div>
      <p className="mini muito-fraco" style={{ marginTop: 8 }}>{DESCRICAO_FORMACAO[tatica.formacao]}</p>
    </>
  );
}

export function EscolherEstilo({ tatica, aoMudar, descricao }: { tatica: Tatica; aoMudar: Mudar; descricao?: string }) {
  return (
    <>
      <div className="escolher-estilo"><Opcoes opcoes={(Object.keys(ESTILOS) as Estilo[]).map((e) => ({ valor: e, rotulo: ESTILOS[e].nome }))} valor={tatica.estilo} aoMudar={(e) => aoMudar({ estilo: e })} /></div>
      {descricao && <p className="mini muito-fraco" style={{ marginTop: 8 }}>{descricao}</p>}
    </>
  );
}

/** Linha de defesa, marcação, ritmo, jogadas e escanteios (R199). */
export function ComoOTimeJoga({ tatica, aoMudar, semBolaParada }: { tatica: Tatica; aoMudar: Mudar; semBolaParada?: boolean }) {
  const linha = tatica.linha ?? "normal";
  const ritmo = tatica.ritmo ?? "normal";
  const bola = tatica.bolaParada ?? "area";
  return (
    <div className="itens-tatica">
      <Item rotulo="Linha de defesa" efeito={EFEITO_LINHA[linha]}>
        <Opcoes opcoes={[{ valor: "recuada", rotulo: "Recuada" }, { valor: "normal", rotulo: "Normal" }, { valor: "alta", rotulo: "Alta" }]} valor={linha} aoMudar={(v) => aoMudar({ linha: v })} />
      </Item>
      <Item rotulo="Marcação" efeito={EFEITO_MARCACAO[tatica.marcacao]}>
        <Opcoes opcoes={[{ valor: "recuada", rotulo: "Recuada" }, { valor: "normal", rotulo: "Normal" }, { valor: "pressao", rotulo: "Pressão alta" }]} valor={tatica.marcacao} aoMudar={(v) => aoMudar({ marcacao: v })} />
      </Item>
      <Item rotulo="Ritmo" efeito={EFEITO_RITMO[ritmo]}>
        <Opcoes opcoes={[{ valor: "cadenciado", rotulo: "Cadenciar" }, { valor: "normal", rotulo: "Normal" }, { valor: "acelerado", rotulo: "Acelerar" }]} valor={ritmo} aoMudar={(v) => aoMudar({ ritmo: v })} />
      </Item>
      <Item rotulo="Jogadas" efeito={EFEITO_JOGADAS[tatica.jogadas]}>
        <Opcoes opcoes={[{ valor: "meio", rotulo: "Pelo meio" }, { valor: "pontas", rotulo: "Pelas pontas" }, { valor: "longa", rotulo: "Bola longa" }]} valor={tatica.jogadas} aoMudar={(v) => aoMudar({ jogadas: v })} />
      </Item>
      {!semBolaParada && (
        <Item rotulo="Escanteios e faltas" efeito={EFEITO_BOLA_PARADA[bola]}>
          <Opcoes opcoes={[{ valor: "area", rotulo: "Na área" }, { valor: "curta", rotulo: "Curtos" }]} valor={bola} aoMudar={(v) => aoMudar({ bolaParada: v })} />
        </Item>
      )}
    </div>
  );
}

const EFEITO_FUNCAO = {
  laterais: { apoiam: "Ajudam no ataque pelas pontas, mas deixam espaço atrás e cansam mais.", normal: "Sobem e voltam na medida.", ficam: "Seguram atrás: defesa mais firme, menos ajuda no ataque." },
  meias: { chegam: "Entram na área para finalizar. Mais gols de meia, defesa mais exposta.", normal: "Sem mudança.", protegem: "Ficam na frente da defesa: menos gols de meia, menos contra-ataques sofridos." },
  centroavante: { fixo: "Fica na área para finalizar e cabecear.", normal: "Sem mudança.", sai: "Sai da área e abre espaço para os meias finalizarem." },
};

/** Funções por setor (R199). */
export function FuncoesDoTime({ tatica, aoMudar }: { tatica: Tatica; aoMudar: Mudar }) {
  const f = tatica.funcoes ?? {};
  const mudar = (m: Funcoes) => aoMudar({ funcoes: { ...f, ...m } });
  const lat = f.laterais ?? "normal", mei = f.meias ?? "normal", cen = f.centroavante ?? "normal";
  return (
    <div className="itens-tatica">
      <Item rotulo="Laterais" efeito={EFEITO_FUNCAO.laterais[lat]}>
        <Opcoes opcoes={[{ valor: "apoiam", rotulo: "Apoiam" }, { valor: "normal", rotulo: "Normal" }, { valor: "ficam", rotulo: "Ficam atrás" }]} valor={lat} aoMudar={(v) => mudar({ laterais: v })} />
      </Item>
      <Item rotulo="Volantes e meias" efeito={EFEITO_FUNCAO.meias[mei]}>
        <Opcoes opcoes={[{ valor: "chegam", rotulo: "Chegam na área" }, { valor: "normal", rotulo: "Normal" }, { valor: "protegem", rotulo: "Protegem" }]} valor={mei} aoMudar={(v) => mudar({ meias: v })} />
      </Item>
      <Item rotulo="Centroavante" efeito={EFEITO_FUNCAO.centroavante[cen]}>
        <Opcoes opcoes={[{ valor: "fixo", rotulo: "Fixo na área" }, { valor: "normal", rotulo: "Normal" }, { valor: "sai", rotulo: "Sai da área" }]} valor={cen} aoMudar={(v) => mudar({ centroavante: v })} />
      </Item>
    </div>
  );
}

/** Plano de jogo (R199, parte 3): as ordens que o auxiliar segue sozinho durante a partida. */
export function PlanoDeJogo({ tatica, aoMudar }: { tatica: Tatica; aoMudar: Mudar }) {
  const plano = planoDe(tatica);
  const [editando, setEditando] = useState<number | null>(null);
  const trocar = (i: number, o: OrdemDoPlano) => aoMudar({ plano: plano.map((x, k) => (k === i ? o : x)) });
  return (
    <>
      <p className="mini muito-fraco" style={{ marginBottom: 4 }}>O auxiliar muda a tática sozinho durante o jogo. Se você mudar na hora, o plano para naquele jogo.</p>
      {plano.map((o, i) => (
        <div key={i} className="ordem-do-plano" data-ordem={o.quando}>
          <button className="texto-da-ordem" onClick={() => setEditando(i)}>
            <b>{NOME_SITUACAO[o.quando]}</b>{o.quando !== "um-a-menos" && ` depois dos ${o.minuto}'`}
            <span className="mini fraco">{resumoDaMudanca(o.muda)}</span>
          </button>
          <label className="chave">
            <input type="checkbox" aria-label={`Ligar a ordem: ${NOME_SITUACAO[o.quando]}`} checked={o.ligada} onChange={(e) => trocar(i, { ...o, ligada: e.target.checked })} />
            <span />
          </label>
        </div>
      ))}
      <p className="mini muito-fraco" style={{ marginTop: 6 }}>Toque numa ordem para escolher o minuto e a tática.</p>
      {editando !== null && (
        <EditarOrdem ordem={plano[editando]} aoMudar={(o) => trocar(editando, o)} aoFechar={() => setEditando(null)} />
      )}
    </>
  );
}

function EditarOrdem({ ordem, aoMudar, aoFechar }: { ordem: OrdemDoPlano; aoMudar: (o: OrdemDoPlano) => void; aoFechar: () => void }) {
  const muda = (m: Partial<OrdemDoPlano["muda"]>) => {
    const novo = { ...ordem.muda, ...m };
    for (const k of Object.keys(novo) as (keyof typeof novo)[]) if (novo[k] === undefined) delete novo[k];
    aoMudar({ ...ordem, muda: novo, ligada: true });
  };
  const seletor = <T extends string>(rotulo: string, valor: T | undefined, nomes: Record<T, string>, chave: keyof OrdemDoPlano["muda"]) => (
    <label className="coluna" style={{ gap: 4 }}>
      <span className="pequeno fraco">{rotulo}</span>
      <select aria-label={rotulo} value={valor ?? ""} onChange={(e) => muda({ [chave]: (e.target.value || undefined) as never })}>
        <option value="">Não muda</option>
        {(Object.keys(nomes) as T[]).map((k) => <option key={k} value={k}>{nomes[k]}</option>)}
      </select>
    </label>
  );
  const estilos = Object.fromEntries((Object.keys(ESTILOS) as Estilo[]).map((e) => [e, ESTILOS[e].nome])) as Record<Estilo, string>;
  return (
    <Folha titulo={`Plano de jogo: ${NOME_SITUACAO[ordem.quando].toLowerCase()}`} aoFechar={aoFechar}>
      <div className="coluna" style={{ gap: 12 }}>
        {ordem.quando !== "um-a-menos" && (
          <div className="coluna" style={{ gap: 4 }}>
            <span className="pequeno fraco">A partir do minuto</span>
            <Opcoes opcoes={[45, 60, 65, 70, 75, 80, 85].map((m) => ({ valor: String(m), rotulo: `${m}'` }))} valor={String(ordem.minuto)} aoMudar={(m) => aoMudar({ ...ordem, minuto: Number(m), ligada: true })} />
          </div>
        )}
        {seletor("Estilo", ordem.muda.estilo, estilos, "estilo")}
        {seletor("Marcação", ordem.muda.marcacao, NOMES_MARCACAO, "marcacao")}
        {seletor("Linha de defesa", ordem.muda.linha, NOMES_LINHA, "linha")}
        {seletor("Ritmo", ordem.muda.ritmo, NOMES_RITMO, "ritmo")}
        {seletor("Jogadas", ordem.muda.jogadas, NOMES_JOGADAS, "jogadas")}
        <button className="botao primario cheio" onClick={aoFechar}>Pronto</button>
      </div>
    </Folha>
  );
}

/** "Contra o próximo adversário" (R199, parte 2): o que funciona e o que é risco contra o time do próximo jogo. */
export function ContraOAdversario({ estado, emCampo }: { estado: EstadoJogo; emCampo: { jogador: { caracteristicas: string[] }; pos: "G" | "L" | "Z" | "M" | "A" }[] }) {
  const meuId = estado.tecnico.clubeId;
  const jogo = proximoJogoDoClube(estado, meuId);
  if (!jogo) return null;
  const outroId = jogo.mandante === meuId ? jogo.visitante : jogo.mandante;
  const outro = estado.clubes[outroId];
  if (!outro) return null;
  const lado = provavelTime(estado, outroId);
  const meu = perfilDoTime(estado.clubes[meuId].tatica, emCampo as never);
  const { dicas } = confronto(meu, perfilDoLado(lado, estado.jogadores));
  const casa = jogo.neutro ? "campo neutro" : jogo.mandante === meuId ? "em casa" : "fora de casa";
  return (
    <Cartao titulo="Contra o próximo adversário">
      <div className="adversario-da-tatica">
        <Escudo clube={outro} tamanho={38} />
        <div>
          <div className="negrito">{outro.nome} · {casa}</div>
          <div className="pequeno fraco">Costuma jogar: {resumoDaTatica(lado.tatica)}</div>
        </div>
      </div>
      {dicas.length === 0 && <p className="pequeno fraco dica-da-tatica">Nenhuma tática dos dois times leva vantagem sobre a outra.</p>}
      {dicas.map((d, i) => (
        <div key={i} className="dica-da-tatica" data-sinal={d.sinal === "+" ? "mais" : "menos"}>
          <b className="sinal" aria-label={d.sinal === "+" ? "Ajuda" : "Risco"}>{d.sinal === "+" ? "+" : "−"}</b>
          <span>{d.texto}</span>
        </div>
      ))}
      <p className="mini muito-fraco" style={{ marginTop: 6 }}>Mude a sua tática e veja as dicas mudarem. O adversário pode mudar no dia.</p>
    </Cartao>
  );
}
