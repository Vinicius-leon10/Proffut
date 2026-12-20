// Aba Base do Elenco (R194): os jovens da base do clube, o treino de cada um (cobrado no mês) e o botão de subir.
import { useState } from "react";
import {
  NOMES_TREINO, custoDoTreino, dispensarDaBase, estrelasDaBase, luvasDoJovem, mesesAteOTeto, motivoParaNaoSubir, mudarTreino, subirDaBase,
} from "../../engine/base";
import { comArtigo } from "../../engine/artigos";
import { BASE } from "../../engine/constantes";
import { NOMES_POSICAO } from "../../engine/forca";
import { formatarDinheiro } from "../../engine/financas";
import type { JovemDaBase, TreinoDaBase } from "../../engine/tipos";
import { BandeiraJogador, ComFichaAoLado, Folha, Pos } from "../componentes";
import { useJogo, useLoja } from "../store";

const pontos = (n: number) => `+${n}/mês`;

function Progresso({ jv, alta }: { jv: JovemDaBase; alta?: boolean }) {
  // A barra vai de 20 (o mínimo de quem chega) ao teto.
  const v = Math.max(0, Math.min(100, ((jv.jogador.forca - 20) / Math.max(1, jv.teto - 20)) * 100));
  return <div className={`barra-base${alta ? " alta" : ""}`} role="meter" aria-valuenow={jv.jogador.forca} aria-valuemax={jv.teto}><div style={{ width: `${v}%` }} /></div>;
}

function LinhaJovem({ jv, aoTocar, escolhido }: { jv: JovemDaBase; aoTocar: () => void; escolhido?: boolean }) {
  const j = jv.jogador;
  const pronto = j.forca >= jv.teto;
  return (
    <button className={`item jovem-base${escolhido ? " escolhido" : ""}`} onClick={aoTocar} aria-current={escolhido || undefined}>
      <Pos pos={j.posicao} />
      <div className="cresce">
        <div className="linha" style={{ gap: 6 }}>
          <BandeiraJogador nacionalidade={j.nacionalidade} />
          <span className="negrito corta pequeno">{j.nome}</span>
          {jv.joia && <span className="chip joia">Joia</span>}
          {pronto && <span className="chip pronto">Pronto</span>}
          {!pronto && jv.treino === 0 && <span className="chip amarelo">Sem treino</span>}
        </div>
        <div className="mini fraco corta">
          {j.idade} anos{jv.treino ? ` · treino ${NOMES_TREINO[jv.treino].toLowerCase()}` : ""} · teto {jv.teto}
        </div>
        <Progresso jv={jv} />
      </div>
      <div className="forca anel">{j.forca}</div>
    </button>
  );
}

function FolhaJovem({ id, aoFechar }: { id: number; aoFechar: () => void }) {
  const estado = useJogo();
  const { atualizar, avisar } = useLoja();
  const jv = estado.base?.jovens.find((x) => x.jogador.id === id);
  if (!jv) return null;
  const j = jv.jogador;
  const meses = mesesAteOTeto(jv);
  const naoSobe = motivoParaNaoSubir(estado);
  const { salario, luvas } = luvasDoJovem(jv);
  const intensos = estado.base!.jovens.filter((x) => x.treino === 3 && x !== jv).length;
  const escolher = (t: TreinoDaBase) => {
    const r = mudarTreino(estado, id, t);
    if (!r.ok) avisar(r.texto);
    atualizar();
  };
  return (
    <Folha titulo={j.nome} aoFechar={aoFechar}>
      <div className="linha" style={{ flexWrap: "wrap", gap: 6 }}>
        <Pos pos={j.posicao} />
        <span className="pequeno">{NOMES_POSICAO[j.posicao]} · {j.idade} anos · da base</span>
        {jv.joia && <span className="chip joia">Joia da base</span>}
      </div>
      <div className="cartao compacto">
        <div className="linha entre pequeno"><span>Força agora <b>{j.forca}</b></span><span>Teto <b>{jv.teto}</b></span></div>
        <div style={{ marginTop: 8 }}><Progresso jv={jv} alta /></div>
        <p className="mini fraco" style={{ marginTop: 6 }}>
          {meses === 0 ? "Chegou ao teto: está pronto para subir. Jogando no profissional, ele ainda cresce." : meses == null ? "Sem treino, ele não evolui na base." : `No treino ${NOMES_TREINO[jv.treino].toLowerCase()} chega ao teto em ${meses === 1 ? "1 mês" : `~${meses} meses`}.`}
        </p>
      </div>
      <div className="pequeno"><b>Treino</b> <span className="mini fraco">(cobrado todo mês nas contas)</span></div>
      <div className="treinos" role="group" aria-label="Treino">
        {([0, 1, 2, 3] as TreinoDaBase[]).map((t) => (
          <button
            key={t}
            className={`treino${jv.treino === t ? " ativo" : ""}`}
            aria-pressed={jv.treino === t}
            disabled={t === 3 && intensos >= BASE.maxIntenso}
            onClick={() => escolher(t)}
          >
            <span>{NOMES_TREINO[t]}</span>
            <span className="mini fraco">{t ? `${pontos(BASE.ganho[t])} · ${formatarDinheiro(custoDoTreino(jv, t))}` : "R$ 0"}</span>
          </button>
        ))}
      </div>
      {intensos >= BASE.maxIntenso && jv.treino !== 3 && <p className="mini fraco">Só {BASE.maxIntenso} jovens podem treinar no intenso ao mesmo tempo.</p>}
      <button
        className="botao primario cheio"
        disabled={!!naoSobe}
        onClick={() => {
          const r = subirDaBase(estado, id);
          avisar(r.texto);
          atualizar();
          if (r.ok) aoFechar();
        }}
      >
        Subir para o profissional
      </button>
      <p className="mini fraco centro">
        {naoSobe ?? `Contrato de ${BASE.anosDeContrato} anos · ${formatarDinheiro(salario)}/mês · luvas ${formatarDinheiro(luvas)}. Só pode ser vendido depois de 1 temporada.`}
      </p>
      <button
        className="botao perigo cheio"
        onClick={() => {
          if (!confirm(`Dispensar ${j.nome} da base?`)) return;
          const r = dispensarDaBase(estado, id);
          avisar(r.texto);
          atualizar();
          if (r.ok) aoFechar();
        }}
      >
        Dispensar
      </button>
    </Folha>
  );
}

export function BaseDoClube({ topo }: { topo: React.ReactNode }) {
  const estado = useJogo();
  useLoja((s) => s.versao);
  const [aberto, setAberto] = useState<number | null>(null);
  const base = estado.base;
  const clube = estado.clubes[estado.tecnico.clubeId];
  const jovens = [...(base?.jovens ?? [])].sort((a, b) => b.jogador.forca - a.jogador.forca);
  const { estrelas } = estrelasDaBase(estado, clube);
  const custo = jovens.reduce((s, jv) => s + custoDoTreino(jv), 0);
  const prontos = jovens.filter((jv) => jv.jogador.forca >= jv.teto).length;
  const teto = jovens.length ? Math.max(...jovens.map((jv) => jv.teto)) : 0;
  return (
    <ComFichaAoLado vazio="Toque num jovem para escolher o treino ou subir para o profissional." ficha={aberto !== null && <FolhaJovem id={aberto} aoFechar={() => setAberto(null)} />}>
      {topo}
      <div className="cartao compacto cartao-base">
        <div className="linha entre">
          <div>
            <div className="pequeno negrito">Base {comArtigo("do", clube)}</div>
            <div className="mini fraco">Melhore a série, o estádio e o caixa para receber jovens melhores.</div>
          </div>
          <div className="estrelas" aria-label={`${estrelas} de 5 estrelas`}>{"★".repeat(estrelas)}{"☆".repeat(5 - estrelas)}</div>
        </div>
        <div className="resumo-elenco resumo-base">
          <div><b>{teto || "–"}</b><span>maior teto</span></div>
          <div><b>{formatarDinheiro(custo)}</b><span>treino/mês</span></div>
          <div><b>{prontos}</b><span>pronto p/ subir</span></div>
        </div>
      </div>
      {jovens.length ? (
        <div className="lista">
          {jovens.map((jv) => <LinhaJovem key={jv.jogador.id} jv={jv} escolhido={jv.jogador.id === aberto} aoTocar={() => setAberto(jv.jogador.id)} />)}
        </div>
      ) : (
        <p className="pequeno fraco">A base está vazia. Novos jovens chegam na virada da temporada.</p>
      )}
      <p className="mini fraco">Até {BASE.vagas} jovens. Com {BASE.idadeDeSair} anos eles deixam a base: sobem sozinhos se houver vaga no elenco.</p>
    </ComFichaAoLado>
  );
}
