// Objetivo da temporada e confiança da diretoria e da torcida.
import { forcaDoTime } from "./forca";
import { ehSerie, posicaoNaLiga, torneioPrincipal } from "./competicoes";
import { limitar } from "./gerador";
import type { EstadoJogo, Objetivo, Partida, SerieId } from "./tipos";

/** Metas por série, da mais ambiciosa (clube mais forte) para a mais modesta. */
const METAS: Record<SerieId | "D", { ate: number; objetivo: Objetivo }[]> = {
  A: [
    { ate: 2, objetivo: { descricao: "Brigar pelo título (terminar entre os 3)", posicaoAlvo: 3 } },
    { ate: 6, objetivo: { descricao: "Vaga na Libertadores (terminar entre os 6)", posicaoAlvo: 6 } },
    { ate: 12, objetivo: { descricao: "Terminar na primeira metade (até 10º)", posicaoAlvo: 10 } },
    { ate: 20, objetivo: { descricao: "Não cair (terminar até 16º)", posicaoAlvo: 16 } },
  ],
  B: [
    { ate: 3, objetivo: { descricao: "Subir direto (terminar entre os 2)", posicaoAlvo: 2 } },
    { ate: 8, objetivo: { descricao: "Ir ao playoff de acesso (terminar entre os 6)", posicaoAlvo: 6 } },
    { ate: 14, objetivo: { descricao: "Fazer campanha segura (até 12º)", posicaoAlvo: 12 } },
    { ate: 20, objetivo: { descricao: "Não cair (terminar até 16º)", posicaoAlvo: 16 } },
  ],
  C: [
    { ate: 5, objetivo: { descricao: "Classificar para os quadrangulares em boa posição (até 4º)", posicaoAlvo: 4 } },
    { ate: 10, objetivo: { descricao: "Classificar para os quadrangulares (até 8º)", posicaoAlvo: 8 } },
    // A Série C cresce (24 clubes em 2027, 28 depois; R182): "não cair" é ficar fora dos 2 últimos (`definirObjetivo`).
    { ate: 999, objetivo: { descricao: "Não cair (terminar até 18º)", posicaoAlvo: 18 } },
  ],
  // Série D: a posição é a do grupo (de 6); sobem os dois finalistas.
  D: [
    { ate: 16, objetivo: { descricao: "Brigar pelo acesso (terminar entre os 2 do grupo)", posicaoAlvo: 2 } },
    { ate: 200, objetivo: { descricao: "Passar da fase de grupos (terminar entre os 4 do grupo)", posicaoAlvo: 4 } },
  ],
};

export function definirObjetivo(estado: EstadoJogo): Objetivo {
  const meu = estado.clubes[estado.tecnico.clubeId];
  if (meu.serie === "exterior" || meu.serie === "estadual") return objetivoNoTorneio(estado);
  const serie = meu.serie === "D" ? "D" : ehSerie(meu.serie) ? meu.serie : "C";
  const forcas = Object.values(estado.clubes)
    .filter((c) => c.serie === serie)
    .map((c) => ({ id: c.id, forca: forcaDoTime(Object.values(estado.jogadores).filter((j) => j.clubeId === c.id)) }))
    .sort((a, b) => b.forca - a.forca);
  const ranking = forcas.findIndex((f) => f.id === meu.id) + 1;
  const objetivo = METAS[serie].find((m) => ranking <= m.ate)!.objetivo;
  if (serie === "C" && objetivo.descricao.startsWith("Não cair")) {
    const alvo = Math.max(18, forcas.length - 2);
    return { descricao: `Não cair (terminar até ${alvo}º)`, posicaoAlvo: alvo };
  }
  return objetivo;
}

/**
 * Objetivo num clube de fora do Brasil ou só do estadual: pela força dele entre os clubes do campeonato. Nos estaduais
 * com grupos, a posição é a do grupo e o alvo é o mata-mata.
 */
function objetivoNoTorneio(estado: EstadoJogo): Objetivo {
  const meu = estado.clubes[estado.tecnico.clubeId];
  const t = torneioPrincipal(estado, meu);
  const clubes = t ? (t.grupos?.find((g) => g.includes(meu.id)) ?? t.clubes) : [meu.id];
  const forca = (id: string) => forcaDoTime(Object.values(estado.jogadores).filter((j) => j.clubeId === id));
  const ordem = [...clubes].sort((a, b) => forca(b) - forca(a));
  const ranking = ordem.indexOf(meu.id) + 1;
  const n = clubes.length;
  if (t?.tipo === "estadual") {
    const passam = t.grupos ? 4 : n <= 6 ? 2 : 4;
    return ranking <= Math.max(1, Math.round(n / 5))
      ? { descricao: "Brigar pelo título (terminar em 1º)", posicaoAlvo: 1 }
      : { descricao: `Passar para o mata-mata (terminar entre os ${passam}${t.grupos ? " do grupo" : ""})`, posicaoAlvo: passam };
  }
  const alto = Math.max(1, Math.round(n * 0.15));
  if (ranking <= alto) return { descricao: "Brigar pelo título (terminar entre os 3)", posicaoAlvo: 3 };
  if (ranking <= Math.round(n * 0.4)) return { descricao: `Terminar entre os ${Math.round(n * 0.35)}`, posicaoAlvo: Math.round(n * 0.35) };
  if (ranking <= Math.round(n * 0.7)) return { descricao: `Terminar na primeira metade (até ${Math.ceil(n / 2)}º)`, posicaoAlvo: Math.ceil(n / 2) };
  return { descricao: `Não ficar entre os últimos (terminar até ${n - 3}º)`, posicaoAlvo: n - 3 };
}

export type SituacaoObjetivo = "encaminhada" | "em-risco" | "abaixo";

export function situacaoDoObjetivo(estado: EstadoJogo): { situacao: SituacaoObjetivo; posicao: number } {
  const posicao = posicaoNaLiga(estado, estado.tecnico.clubeId);
  const alvo = estado.objetivo.posicaoAlvo;
  const situacao: SituacaoObjetivo = posicao <= alvo ? "encaminhada" : posicao <= alvo + 3 ? "em-risco" : "abaixo";
  return { situacao, posicao };
}

/** Depois de cada jogo do usuário: resultado mexe com diretoria e torcida. */
export function atualizarConfianca(estado: EstadoJogo, p: Partida) {
  const meu = estado.tecnico.clubeId;
  const emCasa = p.mandante === meu;
  const pro = emCasa ? p.gm : p.gv;
  const contra = emCasa ? p.gv : p.gm;
  const saldo = pro - contra;
  const t = estado.tecnico;
  const rival = estado.clubes[meu].rival === (emCasa ? p.visitante : p.mandante);
  let d = saldo > 0 ? 3 : saldo === 0 ? (emCasa ? -1 : 1) : -3;
  let torcida = saldo > 0 ? 4 : saldo === 0 ? 0 : -4;
  if (saldo >= 3) torcida += 2;
  if (saldo <= -3) { d -= 2; torcida -= 3; }
  if (rival) torcida *= 2;
  const { situacao } = situacaoDoObjetivo(estado);
  if (situacao === "encaminhada") d += 1;
  if (situacao === "abaixo") d -= 1;
  t.confiancaDiretoria = limitar(t.confiancaDiretoria + d, 0, 100);
  t.confiancaTorcida = limitar(t.confiancaTorcida + torcida, 0, 100);
}
