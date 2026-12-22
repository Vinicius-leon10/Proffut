/**
 * R192/R193: a última novidade publicada, avisada na abertura (pílula "NOVO" no alto e cartão "SAIU ATUALIZAÇÃO" no
 * rodapé), os dois levando ao vídeo no Instagram. Fica fixa até a próxima atualização (não tem como fechar): a cada
 * atualização, troque os textos. `null` tira o aviso.
 */
export const NOVIDADE: { curto: string; titulo: string } | null = {
  curto: "Visual novo",
  titulo: "O jogo nas cores do seu clube, com cartaz em cada partida e tudo arredondado",
};

export const INSTAGRAM = "https://www.instagram.com/proffutoficial";

/** A novidade para mostrar. `__SEM_NOVIDADE__` é só para os testes. */
export function novidadeAtual() {
  if ((window as unknown as { __SEM_NOVIDADE__?: boolean }).__SEM_NOVIDADE__ === true) return null;
  return NOVIDADE;
}
