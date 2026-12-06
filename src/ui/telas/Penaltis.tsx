// Disputa de pênaltis do usuário (R165): no mata-mata que termina empatado, ele escolhe a ordem dos batedores e vê as
// cobranças uma a uma, com o placar da disputa, o campo 2D, a festa da torcida e o lamento. O resultado sai do mesmo
// sorteio da disputa de sempre (`disputaDoUsuario`): sem mudar a ordem, o mesmo de antes.
import { useEffect, useRef, useState } from "react";
import { comArtigo } from "../../engine/artigos";
import { disputaDoUsuario } from "../../engine/jogo";
import { cobradores, type CobrancaDePenalti, type DisputaDePenaltis, type PartidaViva } from "../../engine/partida";
import { Escudo, Pos } from "../componentes";
import { apito, liberarSom, torcida, vaia } from "../sons";
import { useJogo } from "../store";

/** Tempo entre uma cobrança e a próxima na tela. */
export const INTERVALO_COBRANCA_MS = 1800;

export function DisputaDePenaltisNaTela({ pv, meuLado, som, aoTerminar, aoMudarOCampo }: {
  pv: PartidaViva;
  meuLado: 0 | 1;
  som: boolean;
  aoTerminar: () => void;
  /** O campo 2D fica na tela da partida: ela redesenha a cada cobrança. */
  aoMudarOCampo: () => void;
}) {
  const estado = useJogo();
  const eu = pv.lados[meuLado];
  const [ordem, setOrdem] = useState(() => cobradores(eu, estado.jogadores).map((j) => j.id));
  const [disputa, setDisputa] = useState<DisputaDePenaltis | null>(pv.disputa ?? null);
  const [mostradas, setMostradas] = useState(pv.disputa ? pv.disputa.cobrancas.length : 0);
  const terminou = useRef(false);
  const total = disputa?.cobrancas.length ?? 0;
  const acabou = !!disputa && mostradas >= total;

  // Uma cobrança por vez.
  useEffect(() => {
    if (!disputa || acabou) return;
    const t = setTimeout(() => setMostradas((m) => m + 1), mostradas === 0 ? 600 : INTERVALO_COBRANCA_MS);
    return () => clearTimeout(t);
  }, [disputa, mostradas, acabou]);

  // Cada cobrança no campo 2D e no som.
  useEffect(() => {
    if (!disputa || mostradas === 0) return;
    const c = disputa.cobrancas[mostradas - 1];
    desenharNoCampo(pv, c, mostradas);
    aoMudarOCampo();
    if (som && mostradas === total) return; // o som do fim toca abaixo
    if (som) somDaCobranca(c, meuLado);
  }, [disputa, mostradas, pv, som, meuLado, total, aoMudarOCampo]);

  useEffect(() => {
    if (!acabou || terminou.current) return;
    terminou.current = true;
    if (som) {
      apito("fim");
      if (disputa!.placar[meuLado] > disputa!.placar[1 - meuLado]) torcida("gol");
      else vaia();
    }
    aoTerminar();
  }, [acabou, aoTerminar, disputa, meuLado, som]);

  const mover = (i: number, para: number) => {
    if (para < 0 || para >= ordem.length) return;
    const nova = [...ordem];
    [nova[i], nova[para]] = [nova[para], nova[i]];
    setOrdem(nova);
  };

  const comecar = () => {
    if (som) {
      liberarSom();
      apito("penalti");
    }
    setDisputa(disputaDoUsuario(estado, pv, meuLado, ordem));
    setMostradas(0);
    // A bola na marca do pênalti, esperando o primeiro batedor.
    if (pv.campo) pv.campo.lance = { n: 9_999, lado: 0, quem: 0, acao: "penalti", caminho: [[89.5, 50]], frente: 89.5 };
    aoMudarOCampo();
  };

  if (!disputa) {
    return (
      <div className="conteudo coluna disputa-de-penaltis" style={{ paddingTop: 8, gap: 10 }}>
        <div className="cartao compacto">
          <p className="pequeno"><b>Empate! A vaga vai ser decidida nos pênaltis.</b> Escolha a ordem dos batedores: os 5 primeiros
            batem as cobranças normais; se continuar empatado, a ordem recomeça.</p>
        </div>
        <h3 className="pequeno fraco" style={{ margin: 0 }}>Ordem dos batedores</h3>
        <ol className="ordem-dos-batedores" aria-label="Ordem dos batedores">
          {ordem.map((id, i) => {
            const j = estado.jogadores[id];
            return (
              <li key={id} className={`batedor${i < 5 ? " dos-cinco" : ""}`} data-jogador={id}>
                <span className="numero-da-ordem">{i + 1}º</span>
                <Pos pos={j.posicao} />
                <span className="cresce corta nome-do-batedor">{j.nome}</span>
                <span className="forca-do-batedor">{j.forca}</span>
                <button className="icone-botao seta" onClick={() => mover(i, i - 1)} disabled={i === 0} aria-label={`Subir ${j.nome}`}>▲</button>
                <button className="icone-botao seta" onClick={() => mover(i, i + 1)} disabled={i === ordem.length - 1} aria-label={`Descer ${j.nome}`}>▼</button>
              </li>
            );
          })}
        </ol>
        <button className="botao primario grande cheio" onClick={comecar}>Começar a disputa</button>
      </div>
    );
  }

  const vistas = disputa.cobrancas.slice(0, mostradas);
  const ultima = vistas[vistas.length - 1];
  const vencedor = acabou ? (disputa.placar[0] > disputa.placar[1] ? 0 : 1) : null;
  const clubeVencedor = vencedor != null ? estado.clubes[pv.lados[vencedor].clubeId] : undefined;
  return (
    <div className="conteudo coluna disputa-de-penaltis" style={{ paddingTop: 8, gap: 10 }}>
      <div className="placar-dos-penaltis" aria-label="Placar da disputa de pênaltis">
        {([0, 1] as const).map((lado) => {
          const clube = estado.clubes[pv.lados[lado].clubeId];
          const minhas = vistas.filter((c) => c.lado === lado);
          const gols = acabou ? disputa.placar[lado] : minhas.filter((c) => c.gol).length;
          const vazias = Math.max(0, 5 - minhas.length);
          return (
            <div key={lado} className={`linha-dos-penaltis${lado === meuLado ? " meu" : ""}`} data-lado={lado}>
              <Escudo clube={clube} tamanho={24} />
              <span className="cresce corta">{clube.nome}</span>
              <span className="marcas">
                {minhas.map((c, i) => (
                  <span key={i} className={`marca ${c.gol ? "gol" : "perdeu"}`} aria-label={c.gol ? "gol" : "perdeu"}>{c.gol ? "●" : "✕"}</span>
                ))}
                {Array.from({ length: vazias }, (_, i) => <span key={`v${i}`} className="marca falta" aria-hidden="true">○</span>)}
              </span>
              <b className="gols-dos-penaltis">{gols}</b>
            </div>
          );
        })}
      </div>
      <p className="cobranca-atual" role="status">
        {acabou && clubeVencedor
          ? `${comArtigo("O", clubeVencedor)} vence nos pênaltis por ${Math.max(...disputa.placar)} x ${Math.min(...disputa.placar)}!`
          : ultima ? textoDaCobranca(estado.jogadores[ultima.jogadorId].nome, ultima) : "Os goleiros vão para o gol..."}
      </p>
      {!acabou && <button className="botao pequeno" onClick={() => setMostradas(total)}>Pular a disputa ⏭</button>}
      <ol className="lista-de-cobrancas" aria-label="Cobranças">
        {[...vistas].reverse().map((c, i) => (
          <li key={vistas.length - i} className={`cobranca ${c.gol ? "gol" : "perdeu"}`} data-lado={c.lado} data-jogador={c.jogadorId}>
            <Escudo clube={estado.clubes[pv.lados[c.lado].clubeId]} tamanho={18} />
            <span>{textoDaCobranca(estado.jogadores[c.jogadorId].nome, c)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function textoDaCobranca(nome: string, c: CobrancaDePenalti): string {
  if (c.gol) return `${nome} bate... GOL!`;
  return c.defendeu ? `${nome} bate... o goleiro pega!` : `${nome} bate... para fora!`;
}

function somDaCobranca(c: CobrancaDePenalti, meuLado: 0 | 1) {
  if (c.lado === meuLado) {
    if (c.gol) torcida("gol");
    else torcida("perdeu");
  } else if (c.gol) vaia();
  else torcida("gol");
}

/** A cobrança no campo 2D: da marca do pênalti até o gol (no canto, para fora ou nas mãos do goleiro). */
function desenharNoCampo(pv: PartidaViva, c: CobrancaDePenalti, n: number) {
  if (!pv.campo) return;
  // O mandante ataca para a direita (x = 100), o visitante para a esquerda.
  const marca = c.lado === 0 ? 89.5 : 10.5;
  const gol = c.lado === 0 ? 100 : 0;
  const canto = n % 2 === 0 ? 1 : -1;
  const y = c.gol ? 50 + canto * 4 : c.defendeu ? 50 + canto * 2 : 50 + canto * 9;
  const x = c.defendeu ? (c.lado === 0 ? 98.5 : 1.5) : gol;
  pv.campo.lance = {
    n: 10_000 + n, lado: c.lado, quem: c.lado, acao: c.gol ? "gol" : "penalti-perdido",
    caminho: [[marca, 50], [x, y]], frente: marca, jogadorId: c.jogadorId,
  };
}
