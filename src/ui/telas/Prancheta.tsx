import { FORMACOES } from "../../engine/forca";
import type { Formacao, Tatica } from "../../engine/tipos";

const L = 160;
const A = 92;

/** Da vaga (x de lado a lado, y do ataque ao gol) para a prancheta deitada, com o time atacando para a direita. */
const lugar = (x: number, y: number): [number, number] => [5 + ((100 - y) / 100) * (L - 12), 4 + (x / 100) * (A - 8)];

/**
 * A prancheta do técnico: a formação em campo e as escolhas da tática desenhadas nela. A linha de defesa sobe e desce, a
 * marcação pinta onde o time aperta e as setas mostram por onde a bola vai. Muda na hora a cada opção.
 */
export function Prancheta({ tatica, setores }: { tatica: Tatica; setores: { nome: string; valor: number }[] }) {
  const linha = tatica.linha ?? "normal";
  const sobe = linha === "alta" ? 11 : linha === "recuada" ? -6 : 0;
  const pontos = FORMACOES[tatica.formacao].map((v) => {
    const [x, y] = lugar(v.x, v.y);
    return { x: v.pos === "G" ? x : v.pos === "Z" || v.pos === "L" ? x + sobe : v.pos === "M" ? x + sobe * 0.5 : x, y, pos: v.pos };
  });
  const defesa = Math.max(...pontos.filter((p) => p.pos === "Z").map((p) => p.x));
  const aperta = tatica.marcacao === "pressao" ? [L * 0.6, L - 5] : tatica.marcacao === "recuada" ? [5, L * 0.42] : [L * 0.3, L * 0.66];
  const setas = {
    meio: [`M88 ${A / 2} L141 ${A / 2}`, `M83 ${A / 2 - 11} L112 ${A / 2 - 4}`, `M83 ${A / 2 + 11} L112 ${A / 2 + 4}`],
    pontas: [`M58 9 L126 9 Q138 10 141 30`, `M58 ${A - 9} L126 ${A - 9} Q138 ${A - 10} 141 ${A - 30}`],
    longa: [`M34 ${A / 2 - 8} Q84 -6 138 ${A / 2 - 6}`],
  }[tatica.jogadas];
  return (
    <div className="prancheta">
      <svg viewBox={`0 0 ${L} ${A}`} role="img" aria-label={`Prancheta: ${tatica.formacao}`}>
        <defs>
          <marker id="ponta-da-seta" viewBox="0 0 8 8" refX="5" refY="4" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse">
            <path d="M1 1 L6 4 L1 7" className="ponta" />
          </marker>
        </defs>
        <rect x={aperta[0]} y="4" width={aperta[1] - aperta[0]} height={A - 8} className="aperta" />
        <g className="riscos">
          <rect x="5" y="4" width={L - 10} height={A - 8} rx="1" />
          <path d={`M${L / 2} 4 V${A - 4}`} />
          <circle cx={L / 2} cy={A / 2} r="11" />
          <path d={`M5 ${A / 2 - 22} h20 v44 h-20 M5 ${A / 2 - 10} h7 v20 h-7 M${L - 5} ${A / 2 - 22} h-20 v44 h20 M${L - 5} ${A / 2 - 10} h-7 v20 h7`} />
        </g>
        <path d={`M${defesa + 6} 8 V${A - 8}`} className="linha-de-defesa" />
        {setas.map((d) => <path key={d} d={d} className="seta" markerEnd="url(#ponta-da-seta)" />)}
        {pontos.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="4.1" className={`peca ${p.pos}`} />)}
      </svg>
      <div className="setores">
        {setores.map((s) => <div key={s.nome}><b className="num">{Math.round(s.valor)}</b><span>{s.nome}</span></div>)}
      </div>
    </div>
  );
}

/** A formação em miniatura, para escolher olhando o desenho. */
export function MiniFormacao({ formacao }: { formacao: Formacao }) {
  return (
    <svg className="mini-formacao" viewBox="0 0 44 50" aria-hidden="true">
      {FORMACOES[formacao].map((v, i) => <circle key={i} cx={3 + (v.x / 100) * 38} cy={2 + (v.y / 100) * 46} r="2.5" />)}
    </svg>
  );
}
