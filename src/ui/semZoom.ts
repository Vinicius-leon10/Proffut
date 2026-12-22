// Sem zoom (R198, pedido "corrija pra não ter... nem zoom"). O Safari do iPhone ignora o user-scalable=no da meta para a pinça,
// então o gesto é barrado aqui: o gesturestart (pinça do Safari) e o toque com dois dedos. O toque duplo não amplia por causa do
// touch-action: manipulation no <html> (estilo.css). O arrasto de um dedo (abas, campinho) não muda.
export function travarZoom() {
  const barrar = (e: Event) => e.preventDefault();
  for (const nome of ["gesturestart", "gesturechange", "gestureend"]) document.addEventListener(nome, barrar);
  document.addEventListener(
    "touchmove",
    (e) => {
      if (e.touches.length > 1) e.preventDefault();
    },
    { passive: false },
  );
}
