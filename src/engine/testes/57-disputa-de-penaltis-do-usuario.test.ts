// R165: na disputa por pênaltis do jogo do usuário, ele escolhe a ordem e vê as cobranças uma a uma. Os outros jogos
// (e o dele, sem mudar a ordem) têm o mesmo resultado de antes.
import { describe, expect, it } from "vitest";
import { avancar, disputaDoUsuario, novoJogo, prepararJogos } from "../jogo";
import { cobradores, cobrancasDaDisputa, disputarPenaltis, simularAteOFim } from "../partida";
import { rngPara } from "../rng";

describe("disputa de pênaltis do usuário", () => {
  it("sem mudar a ordem, o mesmo placar da disputa de sempre; com outra ordem, as cobranças seguem a ordem escolhida", () => {
    const estado = novoJogo({ nomeTecnico: "T", clubeId: "flamengo", semente: 7 });
    avancar(estado);
    const vivas = prepararJogos(estado);
    expect(vivas.length).toBeGreaterThan(3);
    for (const pv of vivas) {
      simularAteOFim(pv, estado.jogadores);
      const chave = `penaltis/${pv.partidaId}`;
      const deSempre = disputarPenaltis(rngPara(estado.semente, chave), pv, estado.jogadores);
      const detalhe = cobrancasDaDisputa(rngPara(estado.semente, chave), pv, estado.jogadores);
      expect(detalhe.placar).toEqual(deSempre);
      // As cobranças contam o placar (menos o sorteio final, depois de 40 rodadas).
      for (const lado of [0, 1] as const) {
        expect(detalhe.cobrancas.filter((c) => c.lado === lado && c.gol).length).toBeLessThanOrEqual(detalhe.placar[lado]);
      }
      // Alternadas, começando pelo mandante.
      detalhe.cobrancas.forEach((c, i) => expect(c.lado).toBe(i % 2));
      // Pela tela, com a ordem de sempre: o mesmo placar.
      const ordemDeSempre = cobradores(pv.lados[0], estado.jogadores).map((j) => j.id);
      expect(disputaDoUsuario(estado, pv, 0, ordemDeSempre).placar).toEqual(deSempre);
      expect(pv.disputa?.placar).toEqual(deSempre);
      // Ordem ao contrário: o primeiro a bater é o último da lista de sempre, e assim por diante.
      const invertida = [...ordemDeSempre].reverse();
      const minha = disputaDoUsuario(estado, pv, 0, invertida).cobrancas.filter((c) => c.lado === 0);
      minha.forEach((c, i) => expect(c.jogadorId).toBe(invertida[i % invertida.length]));
      // Só quem perdeu pode ter o goleiro pegando.
      for (const c of pv.disputa!.cobrancas) if (c.gol) expect(c.defendeu).toBe(false);
    }
  });
});
