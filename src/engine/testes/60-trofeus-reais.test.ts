// R183: a sala de troféus mostra cada título com o troféu do campeonato (a foto real em public/trofeus/<chave>.webp) e
// passa a contar também os títulos da Série D, dos estaduais e das ligas de fora.
import { describe, expect, it } from "vitest";
import { novoJogo } from "../jogo";
import { estanteDeTrofeus, titulosDoClube } from "../trofeus";
import type { RegistroTemporada } from "../tipos";

describe("R183 troféus reais na sala de troféus", () => {
  const estado = novoJogo({ nomeTecnico: "T", clubeId: "flamengo", semente: 183 });
  const registro = (temporada: number, extra: Partial<RegistroTemporada>): RegistroTemporada => ({
    temporada,
    campeoes: { A: "palmeiras", B: "x", C: "y" } as RegistroTemporada["campeoes"],
    artilheiros: { A: null, B: null, C: null } as RegistroTemporada["artilheiros"],
    promovidos: { A: [], B: [], C: [] } as unknown as RegistroTemporada["promovidos"],
    rebaixados: { A: [], B: [], C: [] } as unknown as RegistroTemporada["rebaixados"],
    tecnico: { clubeId: "flamengo", serie: "A", posicao: 1, objetivo: "", cumpriu: true },
    ...extra,
  });

  it("cada título tem a chave do troféu (a mesma do símbolo do campeonato) e o nome curto", () => {
    const e = structuredClone(estado);
    e.historico = [
      registro(2026, { campeoes: { A: "flamengo", B: "x", C: "y" } as RegistroTemporada["campeoes"], copas: { "K-LIB": { campeao: "flamengo", vice: "palmeiras" } } }),
      registro(2027, { torneios: { "E-RJ": { campeao: "flamengo" }, D: { campeao: "x" } }, copa: { campeao: "flamengo", vice: "y" } }),
      registro(2028, { campeoes: { A: "flamengo", B: "x", C: "y" } as RegistroTemporada["campeoes"], torneios: { "E-RJ": { campeao: "flamengo" } } }),
    ];
    const t = titulosDoClube(e, "flamengo");
    expect(t.map((x) => `${x.chave} ${x.tipo} ${x.temporada}`)).toEqual([
      "A campeao 2028", "E-RJ campeao 2028", "CB campeao 2027", "E-RJ campeao 2027", "A campeao 2026", "K-LIB campeao 2026",
    ]);
    expect(t.find((x) => x.chave === "E-RJ")!.titulo).toBe("Campeão do Campeonato Carioca");
    expect(t.find((x) => x.chave === "A")!.nome).toBe("Série A");
    // A estante junta o mesmo troféu: um por campeonato, com os anos.
    const estante = estanteDeTrofeus(t);
    expect(estante.map((p) => `${p.chave} ${p.temporadas.join("/")}`)).toEqual(["A 2028/2026", "E-RJ 2028/2027", "CB 2027", "K-LIB 2026"]);
  });

  it("Série D, ligas de fora (com a 2ª divisão) e vices das continentais entram na sala", () => {
    const e = structuredClone(estado);
    e.historico = [registro(2026, { torneios: { D: { campeao: "x" }, "L-AR": { campeao: "boca-juniors" }, "L-AR2": { campeao: "z" } }, copas: { "K-LIB": { campeao: "palmeiras", vice: "boca-juniors" } } })];
    expect(titulosDoClube(e, "x").map((x) => x.titulo)).toContain("Campeão da Série D");
    expect(titulosDoClube(e, "z").map((x) => x.chave)).toEqual(["L-AR2"]);
    const boca = titulosDoClube(e, "boca-juniors");
    expect(boca.map((x) => `${x.chave} ${x.tipo}`)).toEqual(["L-AR campeao", "K-LIB vice"]);
    expect(estanteDeTrofeus(boca).map((p) => p.tipo)).toEqual(["campeao", "vice"]);
  });
});
