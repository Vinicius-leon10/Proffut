import type { CSSProperties, ReactNode } from "react";
import { comArtigo } from "../../engine/artigos";
import type { Clube } from "../../engine/tipos";
import { coresDoConfronto } from "../coresDoClube";
import { Escudo } from "../componentes";

/** As variáveis de cor do cartaz: o time da esquerda (m) e o da direita (v). `meuLado` é o do técnico: ele nunca muda de cor. */
export function estiloDoConfronto(esquerda: Clube, direita: Clube, meuLado: 0 | 1 = 0): CSSProperties {
  const [meu, outro] = meuLado === 0 ? coresDoConfronto(esquerda.cores, direita.cores) : coresDoConfronto(direita.cores, esquerda.cores);
  const [m, v] = meuLado === 0 ? [meu, outro] : [outro, meu];
  return {
    "--fundo-m": m.fundo, "--detalhe-m": m.detalhe, "--tinta-m": m.tinta, "--cor-m": m.marca,
    "--fundo-v": v.fundo, "--detalhe-v": v.detalhe, "--tinta-v": v.tinta, "--cor-v": v.marca,
  } as CSSProperties;
}

/**
 * O cartaz do jogo: cada time no seu lado, nas cores dele, com as listras das duas camisas no corte do meio. Cada confronto
 * tem o seu. `aoTocar` abre o time do adversário (o escudo dele vira botão).
 */
export function Cartaz({ clubes, notas, centro, aoTocar, rotuloDoToque, meuLado = 0, tamanho = 76 }: {
  clubes: [Clube, Clube];
  notas?: [ReactNode, ReactNode];
  centro?: ReactNode;
  aoTocar?: (escudo: DOMRect) => void;
  rotuloDoToque?: string;
  meuLado?: 0 | 1;
  tamanho?: number;
}) {
  const time = (i: 0 | 1) => {
    const escudo = <Escudo clube={clubes[i]} tamanho={tamanho} />;
    return (
      <div className={`time lado-${i === 0 ? "m" : "v"}`}>
        {i !== meuLado && aoTocar ? (
          <button className="escudo-botao" aria-label={rotuloDoToque ?? `Ver o time titular ${comArtigo("do", clubes[i])}`}
            onClick={(e) => aoTocar(e.currentTarget.querySelector(".escudo")?.getBoundingClientRect() ?? e.currentTarget.getBoundingClientRect())}>
            {escudo}
          </button>
        ) : escudo}
        <b className={`nome${clubes[i].nome.length > 14 ? " comprido" : clubes[i].nome.length > 10 ? " medio" : ""}`}>{clubes[i].nome}</b>
        {notas?.[i] && <span className="nota-do-time">{notas[i]}</span>}
      </div>
    );
  };
  return (
    <div className="cartaz" style={estiloDoConfronto(clubes[0], clubes[1], meuLado)}>
      {time(0)}
      {centro && <div className="centro-do-cartaz">{centro}</div>}
      {time(1)}
    </div>
  );
}
