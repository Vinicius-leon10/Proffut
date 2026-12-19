/**
 * R192: a última novidade publicada, avisada na abertura (pílula "NOVO" no alto e cartão "SAIU ATUALIZAÇÃO" no rodapé),
 * os dois levando ao vídeo no Instagram. A cada atualização, troque o `id` (o aviso volta para todos) e os textos.
 * `null` tira o aviso.
 */
export const NOVIDADE: { id: string; curto: string; titulo: string } | null = {
  id: "2026-12-19-mercado",
  curto: "Mercado novo",
  titulo: "Mercado novo, com filtro de nacionalidade",
};

export const INSTAGRAM = "https://www.instagram.com/proffutoficial";

const CHAVE = "proffut:novidade-vista";

/** A novidade que ainda não foi fechada neste aparelho. `__SEM_NOVIDADE__` é só para os testes. */
export function novidadeAberta() {
  if (!NOVIDADE || (window as unknown as { __SEM_NOVIDADE__?: boolean }).__SEM_NOVIDADE__ === true) return null;
  try {
    if (localStorage.getItem(CHAVE) === NOVIDADE.id) return null;
  } catch { /* sem localStorage: mostra */ }
  return NOVIDADE;
}

export function fecharNovidade() {
  if (!NOVIDADE) return;
  try { localStorage.setItem(CHAVE, NOVIDADE.id); } catch { /* sem localStorage: fecha só agora */ }
}
