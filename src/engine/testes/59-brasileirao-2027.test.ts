// R182: o Brasileirão com as divisões de 2027 (resultado real de 2026) e a Série C crescendo para 24 e 28 clubes.
import { describe, expect, it } from "vitest";
import { avancar, novoJogo, simularRestoDaTemporada } from "../jogo";
import { decidePorPenaltis } from "../competicoes";
import { vagasDaSerieD } from "../torneios";

const serie = (estado: ReturnType<typeof novoJogo>, s: string) => Object.values(estado.clubes).filter((c) => c.serie === s).map((c) => c.id);

describe("R182: Brasileirão 2027", () => {
  it("jogo novo com os clubes nas divisões de 2027: quem subiu e quem caiu em 2026", () => {
    const estado = novoJogo({ nomeTecnico: "T", clubeId: "flamengo", semente: 182 });
    const A = serie(estado, "A"), B = serie(estado, "B"), C = serie(estado, "C"), D = serie(estado, "D");
    expect(A).toHaveLength(20);
    expect(B).toHaveLength(20);
    expect(C).toHaveLength(24);
    for (const id of ["novorizontino", "juventude", "vila-nova", "fortaleza"]) expect(A).toContain(id);
    for (const id of ["botafogo", "internacional", "remo", "chapecoense"]) expect(B).toContain(id);
    for (const id of ["maringa", "santa-cruz", "ferroviaria", "inter-de-limeira"]) expect(B).toContain(id);
    for (const id of ["avai", "londrina", "america-mg", "ponte-preta"]) expect(C).toContain(id);
    for (const id of ["uberlandia", "asa", "gama", "abc", "goiatuba", "nacional"]) expect(C).toContain(id);
    for (const id of ["confianca", "itabaiana"]) expect(D).toContain(id);
    // Copa do Brasil: os 4 que subiram da Série C entram direto na 3ª fase.
    expect([...(estado.copa?.entram.fase3 ?? [])].sort()).toEqual(["ferroviaria", "inter-de-limeira", "maringa", "santa-cruz"]);
    // Série C de 24: turno único com 23 rodadas, cada clube joga 23 vezes na primeira fase.
    const primeira = estado.partidas.filter((p) => p.serie === "C" && p.fase === "primeira");
    expect(primeira).toHaveLength(24 * 23 / 2);
    // Vagas da Série D: com a C de 24 sobem 6 (a C vai a 28); com a C de 28 sobem só os 2 que repõem os rebaixados.
    expect(vagasDaSerieD(estado)).toBe(6);
  });

  it("temporada inteira: a C de 24 rebaixa 2, a D sobe 6 (4 semifinalistas e 2 do playoff, sem pênaltis) e a C vai a 28", { timeout: 180_000 }, () => {
    const estado = novoJogo({ nomeTecnico: "T", clubeId: "flamengo", semente: 183 });
    estado.config.escalacaoAutomatica = true;
    simularRestoDaTemporada(estado);
    const C = estado.series.C;
    expect(C.fase).toBe("encerrada");
    expect(C.rebaixados).toHaveLength(2);
    expect(C.promovidos).toHaveLength(4);
    // Nenhum clube da C joga duas vezes no mesmo dia.
    const dias = new Set<string>();
    for (const p of estado.partidas.filter((x) => x.serie === "C")) {
      for (const c of [p.mandante, p.visitante]) {
        expect(dias.has(`${c}|${p.data}`)).toBe(false);
        dias.add(`${c}|${p.data}`);
      }
    }
    const D = estado.torneios!.D!;
    expect(D.promovidos).toHaveLength(6);
    const playoff = estado.partidas.filter((p) => p.serie === "D" && p.fase === "playoff");
    expect(playoff).toHaveLength(4); // 2 chaves, ida e volta
    for (const p of playoff) expect(decidePorPenaltis(p)).toBe(false);
    const quartas = estado.partidas.filter((p) => p.serie === "D" && p.fase === "quartas");
    const daQuartas = new Set(quartas.flatMap((p) => [p.mandante, p.visitante]));
    for (const p of playoff) { expect(daQuartas.has(p.mandante)).toBe(true); expect(daQuartas.has(p.visitante)).toBe(true); }
    const sobem = [...D.promovidos!];
    avancar(estado);
    expect(serie(estado, "C")).toHaveLength(28);
    for (const id of sobem) expect(estado.clubes[id].serie).toBe("C");
    for (const id of C.rebaixados) expect(estado.clubes[id].serie).toBe("D");
    // Com a C de 28 a D sobe só 2.
    expect(vagasDaSerieD(estado)).toBe(2);
    const primeira = estado.partidas.filter((p) => p.serie === "C" && p.fase === "primeira");
    expect(primeira).toHaveLength(28 * 27 / 2);
  });
});
