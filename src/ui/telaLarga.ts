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

// ---- o lado da câmera no celular deitado (R178) ---------------------------------------------------------------------
// Deitado, o iPhone dá a mesma margem segura (o recorte da câmera) dos dois lados, e o jogo ficava com uma faixa vazia
// do lado sem câmera. O giro da tela diz onde ela está: 90° (girado para a esquerda) = câmera à esquerda; 270° (ou −90°)
// = à direita. O CSS usa data-recorte no <html> para tirar a margem do outro lado.
export function ladoDoRecorte(angulo: number): "esquerda" | "direita" | "" {
  const a = ((angulo % 360) + 360) % 360;
  return a === 90 ? "esquerda" : a === 270 ? "direita" : "";
}

export function marcarRecorte() {
  if (typeof window === "undefined") return;
  const marcar = () => {
    const angulo = screen.orientation?.angle ?? (window as Window & { orientation?: number }).orientation ?? 0;
    const lado = ladoDoRecorte(Number(angulo));
    if (lado) document.documentElement.dataset.recorte = lado;
    else delete document.documentElement.dataset.recorte;
  };
  marcar();
  screen.orientation?.addEventListener?.("change", marcar);
  window.addEventListener("orientationchange", marcar);
  window.addEventListener("resize", marcar);
}
