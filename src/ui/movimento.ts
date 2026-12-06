// Animações escolhidas pelo usuário ("Botão B, tela C, folha C, escudo B", dez/2026, R164). As do botão e das folhas
// ficam no estilo.css; aqui, as que precisam de código. Com "Reduzir movimento" no aparelho, nenhuma roda.
import { flushSync } from "react-dom";

export const comMovimento = () => !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Tela C: troca o conteúdo dentro de uma View Transition (a velha cresce sumindo, a nova entra crescendo; CSS). */
export function trocarComTransicao(trocar: () => void) {
  const doc = document as Document & { startViewTransition?: (f: () => void) => unknown };
  if (!doc.startViewTransition || !comMovimento()) return trocar();
  doc.startViewTransition(() => flushSync(trocar));
}

/** Folha C: com folha aberta, a tela de trás desfoca e recua (`body.com-folha`, no CSS). */
export function marcarFolhas(abertas: number) {
  document.body.classList.toggle("com-folha", abertas > 0);
}

/**
 * Escudo B: o escudo tocado voa, num arco leve, até o lugar dele na folha que abriu (técnica FLIP, 480 ms). Mede o
 * destino como ele fica no fim da subida da folha; durante o voo o escudo de verdade fica escondido.
 */
export function voarEscudo(origem: DOMRect, alvo: HTMLElement) {
  if (!comMovimento()) return;
  const folha = alvo.closest(".folha");
  const subida = folha?.getAnimations() ?? [];
  const tempos = subida.map((a) => a.currentTime);
  for (const a of subida) a.currentTime = Number(a.effect?.getComputedTiming().endTime ?? 0);
  const fim = alvo.getBoundingClientRect();
  subida.forEach((a, i) => { a.currentTime = tempos[i]; });
  if (!fim.width || !origem.width) return;

  const copia = alvo.cloneNode(true) as HTMLElement;
  Object.assign(copia.style, {
    position: "fixed", left: `${fim.left}px`, top: `${fim.top}px`, width: `${fim.width}px`, height: `${fim.height}px`,
    margin: "0", zIndex: "70", pointerEvents: "none", transformOrigin: "0 0",
  });
  document.body.appendChild(copia);
  alvo.style.visibility = "hidden";
  const dx = origem.left - fim.left;
  const dy = origem.top - fim.top;
  const escala = origem.width / fim.width;
  const meio = (escala + 1) / 2;
  const voo = copia.animate(
    [
      { transform: `translate(${dx}px, ${dy}px) scale(${escala})` },
      { transform: `translate(${dx / 2}px, ${dy / 2 - 48}px) scale(${meio})`, offset: 0.5 },
      { transform: "none" },
    ],
    { duration: 480, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
  );
  const terminar = () => { copia.remove(); alvo.style.visibility = ""; };
  voo.onfinish = terminar;
  voo.oncancel = terminar;
}
