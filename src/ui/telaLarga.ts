// Jogo em qualquer tela (dez/2026, R172–R173): o botão de tela cheia (notebook, tablet e celulares que deixam) e o
// "Instalar o Proffut" do Chrome e do Edge (o navegador avisa a página com o evento beforeinstallprompt).
import { useSyncExternalStore } from "react";

// ---- tela cheia ---------------------------------------------------------------------------------------------

/** O navegador deixa a página ocupar a tela toda (o Safari do iPhone não deixa). */
export function podeTelaCheia(): boolean {
  return typeof document !== "undefined" && document.fullscreenEnabled === true && typeof document.documentElement.requestFullscreen === "function";
}

export function alternarTelaCheia() {
  if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
  else void document.documentElement.requestFullscreen().catch(() => undefined);
}

const ouvirTelaCheia = (mudou: () => void) => {
  document.addEventListener("fullscreenchange", mudou);
  return () => document.removeEventListener("fullscreenchange", mudou);
};

/** Se a página está em tela cheia agora (muda também com o Esc ou o F11). */
export function useEmTelaCheia(): boolean {
  return useSyncExternalStore(ouvirTelaCheia, () => !!document.fullscreenElement, () => false);
}

// ---- instalar o app (Chrome e Edge) -------------------------------------------------------------------------

type PedidoDeInstalar = Event & { prompt: () => Promise<void> };
let pedido: PedidoDeInstalar | null = null;
const ouvintes = new Set<() => void>();
const avisarOuvintes = () => ouvintes.forEach((f) => f());

/** Guarda o pedido de instalação que o navegador manda (chamado uma vez, no main.tsx). */
export function ouvirInstalacao() {
  window.addEventListener("beforeinstallprompt", (e) => {
    // Sem isso o Chrome mostra a faixa dele; o jogo oferece o botão nas Configurações.
    e.preventDefault();
    pedido = e as PedidoDeInstalar;
    avisarOuvintes();
  });
  window.addEventListener("appinstalled", () => {
    pedido = null;
    avisarOuvintes();
  });
}

const assinar = (mudou: () => void) => {
  ouvintes.add(mudou);
  return () => ouvintes.delete(mudou);
};

/** Se o navegador ofereceu instalar o jogo (some depois de instalado ou do pedido aberto). */
export function usePodeInstalar(): boolean {
  return useSyncExternalStore(assinar, () => pedido !== null, () => false);
}

/** Abre o pedido de instalação do navegador. O pedido só pode ser usado uma vez. */
export async function instalarOApp() {
  const p = pedido;
  if (!p) return;
  pedido = null;
  avisarOuvintes();
  await p.prompt();
}

// ---- colunas ------------------------------------------------------------------------------------------------

/** Tela larga e alta o bastante para a lista com a ficha ao lado (notebook, tablet deitado; R176). */
const COLUNAS = "(min-width: 1000px) and (min-height: 600px)";

const ouvirColunas = (mudou: () => void) => {
  const m = window.matchMedia(COLUNAS);
  m.addEventListener("change", mudou);
  return () => m.removeEventListener("change", mudou);
};

export function useColunas(): boolean {
  return useSyncExternalStore(ouvirColunas, () => window.matchMedia(COLUNAS).matches, () => false);
}
