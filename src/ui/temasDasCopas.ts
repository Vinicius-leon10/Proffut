// Visual de cada copa no dia do jogo (R162; pedido do usuário, 1º/dez/2026: "vai jogar a Copa do Brasil, muda a tela para a
// Copa do Brasil... jogou aquela partida, voltou para o Brasileirão, o jogo volta ao normal"; "tomando a tela do jogo toda,
// pesquise as cores das copas"). As cores saíram dos símbolos oficiais (public/ligas) e do que as ligas divulgam da própria
// identidade (Liga dos Campeões azul-noite com ciano e magenta, Liga Europa preta e laranja, Conference preta e verde,
// Libertadores preta e dourada, Mundial preto, branco e dourado); as ligas não publicam os códigos, os tons são aproximados.
// A Copa do Mundo tem o Modo Copa (modoCopa.ts) e os estaduais ficam com o visual normal (decisão do usuário).
import { useEffect, type CSSProperties } from "react";
import type { EstadoJogo } from "../engine/tipos";

export interface TemaDaCopa {
  /** O nome da copa na faixa. */
  nome: string;
  /** O degradê do fundo, do alto para baixo. */
  fundo: [string, string];
  /** A cor de destaque (botão principal, fase, relógio) e a cor do texto em cima dela. */
  destaque: string;
  tinta: string;
  /** A segunda cor, num brilho no canto do alto. */
  segunda: string;
}

const t = (nome: string, f1: string, f2: string, destaque: string, tinta: string, segunda: string): TemaDaCopa =>
  ({ nome, fundo: [f1, f2], destaque, tinta, segunda });

/** Os temas, pela chave do símbolo (a mesma de public/ligas). */
export const TEMAS_DAS_COPAS: Record<string, TemaDaCopa> = {
  CB: t("Copa do Brasil", "#0b2177", "#06123f", "#fcb40c", "#1a1200", "#0c9c3c"),
  "K-NE": t("Copa do Nordeste", "#0c3c6c", "#071f3d", "#f5b021", "#1a1200", "#2a8fd6"),
  "K-LIB": t("Libertadores", "#141414", "#2a1d10", "#cc9c3c", "#140f00", "#6c3c24"),
  "K-SUL": t("Sul-Americana", "#0b1b3f", "#050b1c", "#d5dbe5", "#0b1b3f", "#2f6fd6"),
  "K-REC": t("Recopa Sul-Americana", "#23252c", "#0b0c0f", "#cccce4", "#16171c", "#6c6c8c"),
  "K-SUP": t("Supercopa do Brasil", "#3a2810", "#120c04", "#e4b454", "#1c1200", "#cc843c"),
  "K-UCL": t("Liga dos Campeões", "#0c0c54", "#05062a", "#3ad1ff", "#03142a", "#e0218a"),
  "K-UEL": t("Liga Europa", "#1a1a1a", "#000000", "#fc6c0c", "#1a0a00", "#5a2a0a"),
  "K-UECL": t("Conference League", "#121212", "#000000", "#12d13a", "#03200b", "#0a3d1a"),
  "K-USC": t("Supercopa da UEFA", "#1d2c4c", "#0c1326", "#d8ecf0", "#0c1326", "#6c6c9c"),
  "K-ES": t("Copa do Rei", "#24243c", "#11111e", "#fc0c3c", "#ffffff", "#c9a227"),
  "K-EN": t("FA Cup", "#a31616", "#4a0707", "#ffffff", "#a31616", "#1d2a5a"),
  "K-IT": t("Copa da Itália", "#9a1414", "#3e0606", "#ffffff", "#9a1414", "#3cb43c"),
  "K-DE": t("Copa da Alemanha", "#1c1c1c", "#000000", "#c9ad74", "#1a1200", "#c4161c"),
  "K-FR": t("Copa da França", "#0c246c", "#061235", "#ef3340", "#ffffff", "#0c6cb4"),
  "K-PT": t("Taça de Portugal", "#006b45", "#00321f", "#e8b93a", "#1a1200", "#e0202a"),
  "K-MUN": t("Mundial de Clubes", "#121212", "#1d1608", "#d4af37", "#1a1300", "#f5f1e6"),
  "K-AFC": t("Liga dos Campeões da Ásia", "#3a2668", "#170f2c", "#d9b54a", "#1a1000", "#9c84cc"),
  "K-CAF": t("Liga dos Campeões da África", "#3c2424", "#1a0f0f", "#e49c3c", "#1a0e00", "#e4e4e4"),
  "S-copa-america": t("Copa América", "#0c2484", "#06113f", "#fc2424", "#ffffff", "#0c6ce4"),
  "S-eurocopa": t("Eurocopa", "#240c9c", "#0f0546", "#fc0c6c", "#ffffff", "#0ccc6c"),
  "S-copa-africana": t("Copa Africana de Nações", "#1e1e1e", "#0b0b0b", "#e4b40c", "#1a1300", "#e40c0c"),
  "S-copa-da-asia": t("Copa da Ásia", "#161616", "#000000", "#e42424", "#ffffff", "#cccce4"),
};

/**
 * A chave de uma competição para o símbolo e o tema: a própria competição ("A", "CB", "E-SP", "L-AR2", "K-LIB"); nas de
 * seleções, o tipo ("S-copa-america"), que vale para todos os anos.
 */
export function chaveDaCompeticao(estado: EstadoJogo | undefined, competicao: string | undefined): string | undefined {
  if (!competicao) return undefined;
  if (competicao.startsWith("S-")) {
    const tipo = estado?.selecoes?.competicoes[competicao as never]?.tipo;
    return tipo ? `S-${tipo}` : competicao;
  }
  return competicao;
}

/** O tema da copa de uma partida (undefined nos campeonatos normais, nos estaduais e na Copa do Mundo). */
export function temaDaCompeticao(estado: EstadoJogo | undefined, competicao: string | undefined): { chave: string; tema: TemaDaCopa } | undefined {
  const chave = chaveDaCompeticao(estado, competicao);
  const tema = chave ? TEMAS_DAS_COPAS[chave] : undefined;
  return chave && tema ? { chave, tema } : undefined;
}

/** Copas com o fundo pintado (estádio da copa, `public/fundos-copas/<chave>.webp`, R166); as outras ficam com o degradê. */
const FUNDOS_PINTADOS = new Set(__FUNDOS_COPAS__);

/** As classes do elemento com o tema: `tema-copa` e, se a copa tem o fundo pintado, `com-fundo`. */
export const classesDoTema = (chave: string) => (FUNDOS_PINTADOS.has(chave) ? " tema-copa com-fundo" : " tema-copa");

/** As variáveis de cor do tema, para o `style` do elemento com a classe `tema-copa`. */
export function estiloDoTema(tema: TemaDaCopa, chave?: string): CSSProperties {
  return {
    // Endereço completo: um url() relativo dentro de variável seria lido a partir da pasta do CSS (assets/), e o fundo sumia.
    ...(chave && FUNDOS_PINTADOS.has(chave) ? { "--copa-imagem": `url("${new URL(`fundos-copas/${chave}.webp`, document.baseURI).href}")` } : {}),
    "--copa-1": tema.fundo[0],
    "--copa-2": tema.fundo[1],
    "--copa-destaque": tema.destaque,
    "--copa-tinta": tema.tinta,
    "--copa-segunda": tema.segunda,
  } as CSSProperties;
}

/**
 * No app do iPhone, a faixa atrás da hora e da bateria (`body::before`, R32) acompanha o tema: sem isso ficava uma tira verde
 * em cima do topo da copa. Volta à cor normal quando o tema sai.
 */
export function useFaixaDoTopo(tema: TemaDaCopa | undefined) {
  const cor = tema?.fundo[0];
  useEffect(() => {
    if (!cor) return;
    const raiz = document.documentElement;
    raiz.style.setProperty("--cor-faixa-topo", cor);
    return () => { raiz.style.removeProperty("--cor-faixa-topo"); };
  }, [cor]);
}
