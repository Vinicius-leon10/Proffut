// Arrastar o dedo para o lado troca de aba (R189: "Vamos colocar pra poder trocar de tela arrastando pro lado").
// Para a esquerda vai à próxima aba do menu de baixo, para a direita volta à anterior. Só conta o arrasto claramente de
// lado (60 px ou mais, o dobro do que andou para cima ou para baixo) e que não começou em algo que já usa o arrasto:
// o campinho (arrastar camisas), campos de texto e listas que rolam para o lado.
import { useEffect, type RefObject } from "react";

const MINIMO = 60;
const NAO_ARRASTA = "[data-vaga], input, select, textarea, [data-sem-arrasto]";

/** Algum elemento entre `alvo` e `ate` rola para o lado? Então o arrasto é dele. */
function rolaParaOLado(alvo: Element | null, ate: Element) {
  for (let el = alvo; el && el !== ate; el = el.parentElement) {
    if (el.scrollWidth > el.clientWidth + 1) {
      const x = getComputedStyle(el).overflowX;
      if (x === "auto" || x === "scroll") return true;
    }
  }
  return false;
}

export function useArrastarParaOLado(area: RefObject<HTMLElement | null>, aoArrastar: (lado: 1 | -1) => void, ativo = true) {
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    let inicio: { x: number; y: number; rolagem: number } | null = null;
    const comecar = (e: TouchEvent) => {
      inicio = null;
      if (e.touches.length !== 1) return;
      const alvo = e.target as Element | null;
      if (alvo?.closest(NAO_ARRASTA) || rolaParaOLado(alvo, el)) return;
      const t = e.touches[0];
      inicio = { x: t.clientX, y: t.clientY, rolagem: el.scrollTop };
    };
    const terminar = (e: TouchEvent) => {
      if (!inicio) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - inicio.x;
      const dy = t.clientY - inicio.y;
      const rolou = Math.abs(el.scrollTop - inicio.rolagem) > 10;
      inicio = null;
      if (rolou || Math.abs(dx) < MINIMO || Math.abs(dx) < 2 * Math.abs(dy)) return;
      aoArrastar(dx < 0 ? 1 : -1);
    };
    const cancelar = () => { inicio = null; };
    el.addEventListener("touchstart", comecar, { passive: true });
    el.addEventListener("touchend", terminar, { passive: true });
    el.addEventListener("touchcancel", cancelar, { passive: true });
    return () => {
      el.removeEventListener("touchstart", comecar);
      el.removeEventListener("touchend", terminar);
      el.removeEventListener("touchcancel", cancelar);
    };
  }, [area, aoArrastar, ativo]);
}
