// R167: as copas da UEFA no formato de 2026/27 (pedido do usuário, dez/2026: "Copas da UEFA no formato real... Liga dos
// Campeões, Liga Europa e Conference com a fase de liga de 36 e as prévias"; regras em docs/UEFA_2026_27.md).
import { describe, expect, it } from "vitest";
import { RANKING_UEFA, tabelasDaCopa } from "../copas";
import { avancar, novoJogo, simularDia } from "../jogo";
import type { EstadoJogo, IdCopa, Partida } from "../tipos";

function avancarAte(estado: EstadoJogo, ate: string) {
  for (let i = 0; i < 4000 && estado.data < ate; i++) {
    const r = avancar(estado);
    if (r.tipo === "jogos-hoje") simularDia(estado);
    else if (r.tipo === "nada") break;
  }
}
const jogosDa = (e: EstadoJogo, id: string, fase: string) => e.partidas.filter((p) => p.serie === id && p.fase === fase);
const doisLados = (ps: Partida[]) => ps.flatMap((p) => [p.mandante, p.visitante]);

describe("copas da UEFA no formato real (R167)", () => {
  it("prévias com os 54 países pelo ranking, fase de liga de 36 numa tabela só, playoff do 9º ao 24º, oitavas com os 8 primeiros e os eliminados descendo de copa", () => {
    const e = novoJogo({ nomeTecnico: "T", clubeId: "flamengo", semente: 11 });
    e.config.escalacaoAutomatica = true;
    const ucl = e.copas!["K-UCL"]!;
    // Quem entra: 29 direto na fase de liga (os campeões dos 10 primeiros países e do 23º, os 2º dos 7 primeiros, os 3º dos
    // 5 primeiros, os 4º dos 4 primeiros e o 5º da Inglaterra e da Espanha) e os campeões dos países 24, 25 e 29 a 55 na 1ª prévia.
    expect(ucl.entram.liga).toHaveLength(29);
    expect(ucl.entram.q1).toHaveLength(28);
    expect(ucl.fase).toBe("q1");
    for (const id of ["K-UCL", "K-UEL", "K-UECL"] as IdCopa[]) {
      const c = e.copas![id]!;
      expect(c.clubes.some((x) => e.clubes[x].pais === "RU"), id).toBe(false);
      expect(e.partidas.filter((p) => p.serie === id).every((p) => p.data >= "2026-07-01"), id).toBe(true);
    }
    // Os 54 países da Europa no jogo têm clube nas copas da UEFA (a Rússia e o Liechtenstein não).
    const paises = new Set((["K-UCL", "K-UEL", "K-UECL"] as IdCopa[]).flatMap((id) => e.copas![id]!.clubes.map((c) => e.clubes[c].liga)));
    for (const pais of RANKING_UEFA) if (pais) expect(paises.has(pais), pais).toBe(true);

    avancarAte(e, "2027-06-10");
    for (const [id, jogos] of [["K-UCL", 8], ["K-UEL", 8], ["K-UECL", 6]] as const) {
      const c = e.copas![id]!;
      expect(c.fase, id).toBe("encerrada");
      expect(c.campeao, id).toBeTruthy();
      // Fase de liga: 36 clubes numa tabela só, cada um com `jogos` jogos contra adversários diferentes.
      const tabela = tabelasDaCopa(e, id, "liga");
      expect(tabela, id).toHaveLength(1);
      expect(tabela[0], id).toHaveLength(36);
      const liga = jogosDa(e, id, "liga");
      expect(liga, id).toHaveLength((36 * jogos) / 2);
      for (const l of tabela[0]) {
        const deles = liga.filter((p) => p.mandante === l.clubeId || p.visitante === l.clubeId);
        expect(deles, `${id} ${l.clubeId}`).toHaveLength(jogos);
        expect(new Set(deles.map((p) => (p.mandante === l.clubeId ? p.visitante : p.mandante))).size).toBe(jogos);
      }
      const ordem = tabela[0].map((l) => l.clubeId);
      // Playoff: do 9º ao 24º, 9º x 24º, 10º x 23º...; oitavas: os 8 primeiros contra os vencedores.
      const playoff = jogosDa(e, id, "playoff-liga");
      expect(playoff, id).toHaveLength(16);
      expect(new Set(doisLados(playoff)), id).toEqual(new Set(ordem.slice(8, 24)));
      const ida9 = playoff.find((p) => p.chave === 1)!;
      expect(new Set([ida9.mandante, ida9.visitante]), id).toEqual(new Set([ordem[8], ordem[23]]));
      const oitavas = jogosDa(e, id, "oitavas");
      expect(oitavas, id).toHaveLength(16);
      for (const top of ordem.slice(0, 8)) expect(doisLados(oitavas), id).toContain(top);
      expect(jogosDa(e, id, "quartas"), id).toHaveLength(8);
      expect(jogosDa(e, id, "semi"), id).toHaveLength(4);
      expect(jogosDa(e, id, "final")[0]?.neutro, id).toBe(true);
    }
    // Quem caiu na 2ª prévia da Liga dos Campeões joga a 3ª prévia da Liga Europa.
    const caiuNaQ2 = doisLados(jogosDa(e, "K-UCL", "q2")).filter((c) => !doisLados(jogosDa(e, "K-UCL", "q3")).includes(c) && !(e.copas!["K-UCL"]!.entram.q3 ?? []).includes(c));
    expect(caiuNaQ2.length).toBeGreaterThan(0);
    for (const c of caiuNaQ2) expect(doisLados(jogosDa(e, "K-UEL", "q3")), c).toContain(c);
    // E quem caiu no playoff da Liga dos Campeões vai à fase de liga da Liga Europa.
    const ligaUcl = new Set(doisLados(jogosDa(e, "K-UCL", "liga")));
    const caiuNoPlayoff = [...new Set(doisLados(jogosDa(e, "K-UCL", "playoff")))].filter((c) => !ligaUcl.has(c));
    expect(caiuNoPlayoff.length).toBeGreaterThan(0);
    for (const c of caiuNoPlayoff) expect(doisLados(jogosDa(e, "K-UEL", "liga")), c).toContain(c);
  }, 900_000);
});

describe("save com a Liga dos Campeões antiga em andamento (R167)", () => {
  it("a edição que já estava nos grupos de 4 termina no formato antigo; a seguinte já vem com as prévias e a fase de liga", () => {
    const e = novoJogo({ nomeTecnico: "T", clubeId: "flamengo", semente: 7 });
    e.config.escalacaoAutomatica = true;
    // Como num save de antes: a Liga dos Campeões no playoff do formato antigo (6 já classificados, 26 esperando os grupos).
    const ucl = e.copas!["K-UCL"]!;
    const diretos = ucl.entram.liga!.slice(0, 26);
    const doPlayoff = ucl.entram.q1!.slice(0, 6);
    e.partidas = e.partidas.filter((p) => p.serie !== "K-UCL");
    e.copas!["K-UCL"] = { id: "K-UCL", nome: ucl.nome, fase: "playoff", clubes: [...diretos, ...doPlayoff], entram: { grupos: diretos }, ranking: [...diretos, ...doPlayoff], inicio: 2026, classificados: doPlayoff };
    avancarAte(e, "2027-06-10");
    const antiga = e.copas!["K-UCL"]!;
    expect(antiga.fase).toBe("encerrada");
    expect(antiga.campeao).toBeTruthy();
    expect(antiga.grupos?.grupos?.flat()).toHaveLength(32);
    expect(jogosDa(e, "K-UCL", "grupos")).toHaveLength(96);
    expect(jogosDa(e, "K-UCL", "liga")).toHaveLength(0);
    avancarAte(e, "2027-07-05");
    const nova = e.copas!["K-UCL"]!;
    expect(nova.inicio).toBe(2027);
    expect(nova.formato).toBe(2);
    expect(nova.entram.liga).toHaveLength(29);
  }, 900_000);
});
