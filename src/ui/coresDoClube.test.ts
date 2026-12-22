import { describe, expect, it } from "vitest";
import a from "../../data/brasil-2026/clubes.json";
import b from "../../data/europa-2026/clubes.json";
import c from "../../data/america-do-sul-2026/clubes.json";
import type { Clube } from "../engine/tipos";
import { coresDoConfronto, paletaDoClube } from "./coresDoClube";

// R200: o jogo nas cores do clube, sempre com letra legível por cima (a hora do iPhone é branca).
const luz = (h: string) => {
  const [r, g, z] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * z;
};
const contraste = (x: string, y: string) => {
  const [claro, escuro] = [luz(x), luz(y)].sort((p, q) => q - p);
  return (claro + 0.05) / (escuro + 0.05);
};
const lista = (d: unknown) => (Array.isArray(d) ? d : (d as { clubes: unknown[] }).clubes) as { id: string; cores: Clube["cores"] }[];
const clubes = [a, b, c].flatMap(lista);

describe("R200 cores do clube", () => {
  it("a letra branca é legível (4,5:1) no topo de todo clube, também dos brancos e dos amarelos", () => {
    expect(clubes.length).toBeGreaterThan(200);
    const ruins = clubes.filter((k) => {
      const p = paletaDoClube(k.cores);
      return contraste(p.fundo, "#ffffff") < 4.5 || contraste(p.escuro, "#ffffff") < 7;
    });
    expect(ruins.map((k) => k.id)).toEqual([]);
  });
  it("no cartaz os dois times nunca ficam da mesma cor, e o nome de cada um é legível", () => {
    const serieA = clubes.slice(0, 60);
    const ruins: string[] = [];
    for (const x of serieA) for (const y of serieA) {
      if (x.id === y.id) continue;
      const [m, v] = coresDoConfronto(x.cores, y.cores);
      if (m.fundo === v.fundo || contraste(m.fundo, m.tinta) < 4.5 || contraste(v.fundo, v.tinta) < 4.5) ruins.push(`${x.id} x ${y.id}: ${m.fundo} ${v.fundo}/${v.tinta}`);
    }
    expect(ruins).toEqual([]);
  });
});
