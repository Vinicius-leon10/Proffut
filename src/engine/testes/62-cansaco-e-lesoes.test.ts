// R197: cansaço que pede rodízio e risco de lesão (pedido do usuário, 20/dez/2026: "se você bota a tática lá, posse de bola,
// você quase não precisa fazer substituição, esses jogadores não cansam" e "se eu jogar com um jogador cansado e não poupar ele
// ... alto risco de se lesionar, médio risco ... e leve risco"; escolheu o "Moderado"). Tempo de lesão pelo tipo, como no
// futebol de verdade: as musculares vêm do cansaço; o LCA é raro e de azar ("um jogador por ano você tem um risco").
import { describe, expect, it } from "vitest";
import { somarDias } from "../calendario";
import { LESOES } from "../constantes";
import { avancar, novoJogo, prepararJogos, processarDias, simularDia } from "../jogo";
import { riscoDeLesao, sortearLesao, type TipoDeLesao } from "../lesoes";
import { simularAteOFim } from "../partida";
import { criarRng } from "../rng";
import type { EstadoJogo } from "../tipos";

function partidaDoUsuario(estado: EstadoJogo) {
  avancar(estado);
  const vivas = prepararJogos(estado);
  const pv = vivas.find((v) => v.lados.some((l) => l.clubeId === estado.tecnico.clubeId))!;
  const lado = pv.lados[0].clubeId === estado.tecnico.clubeId ? 0 : 1;
  return { pv, lado: lado as 0 | 1 };
}

describe("R197: cansaço e risco de lesão", () => {
  it("a posse de bola cansa: sem trocar, quem joga os 90 minutos termina abaixo de 67% em média", () => {
    const estado = novoJogo({ nomeTecnico: "T", clubeId: "flamengo", semente: 197 });
    const { pv, lado } = partidaDoUsuario(estado);
    pv.lados[lado].tatica.estilo = "posse";
    pv.lados[lado].estiloBase = "posse";
    pv.lados[lado].tatica.marcacao = "normal";
    for (const id of Object.keys(pv.lados[lado].energia)) pv.lados[lado].energia[Number(id)] = 100;
    // Sem lesão no meio (o teste é do cansaço): quem saiu machucado não conta.
    simularAteOFim(pv, estado.jogadores);
    const linha = pv.lados[lado].emCampo.filter((a) => a.vaga.pos !== "G" && !pv.lados[lado].lesionados.includes(a.jogadorId));
    const media = linha.reduce((s, a) => s + pv.lados[lado].energia[a.jogadorId], 0) / linha.length;
    expect(media).toBeLessThan(67);
    expect(media).toBeGreaterThan(55);
  });

  it("recupera mais devagar: 3 dias depois de terminar com 60% ainda não está inteiro", () => {
    const estado = novoJogo({ nomeTecnico: "T", clubeId: "flamengo", semente: 197 });
    const j = Object.values(estado.jogadores).find((x) => x.clubeId === "flamengo")!;
    j.energia = 60;
    processarDias(estado, somarDias(estado.data, 3));
    expect(j.energia).toBeLessThanOrEqual(85);
    expect(j.energia).toBeGreaterThanOrEqual(78);
  });

  it("risco leve, médio e alto pela energia, pela idade e pela volta de lesão", () => {
    const estado = novoJogo({ nomeTecnico: "T", clubeId: "flamengo", semente: 197 });
    const j = { ...Object.values(estado.jogadores).find((x) => x.clubeId === "flamengo")!, idade: 25, recaida: undefined };
    expect(riscoDeLesao({ ...j, energia: 100 })).toBe("leve");
    expect(riscoDeLesao({ ...j, energia: 80 })).toBe("leve");
    expect(riscoDeLesao({ ...j, energia: 65 })).toBe("medio");
    expect(riscoDeLesao({ ...j, energia: 45 })).toBe("alto");
    expect(riscoDeLesao({ ...j, energia: 100, recaida: 10 })).toBe("medio");
    expect(riscoDeLesao({ ...j, energia: 65, recaida: 10 })).toBe("alto");
    expect(riscoDeLesao({ ...j, energia: 100, idade: 33 })).toBe("leve");
    expect(riscoDeLesao({ ...j, energia: 74, idade: 33 })).toBe("medio");
  });

  it("cada tipo de lesão tem o tempo de verdade; as musculares pioram com o risco e o LCA fica longe", () => {
    const rng = criarRng(197);
    const contar = (muscular: boolean, risco: "leve" | "medio" | "alto", n = 4000) => {
      const vezes: Partial<Record<TipoDeLesao, number>> = {};
      let dias = 0;
      for (let i = 0; i < n; i++) {
        const l = sortearLesao(rng, muscular, risco);
        const [min, max] = LESOES[l.tipo].dias;
        expect(l.dias).toBeGreaterThanOrEqual(min);
        expect(l.dias).toBeLessThanOrEqual(max);
        expect(LESOES[l.tipo].muscular).toBe(muscular);
        vezes[l.tipo] = (vezes[l.tipo] ?? 0) + 1;
        dias += l.dias;
      }
      return { vezes, media: dias / n };
    };
    const leve = contar(true, "leve");
    const alto = contar(true, "alto");
    expect(alto.media).toBeGreaterThan(leve.media * 1.2);
    expect((alto.vezes.ruptura ?? 0)).toBeGreaterThan((leve.vezes.ruptura ?? 0) * 2);
    expect(LESOES.estiramento.dias[0]).toBeGreaterThanOrEqual(7);
    expect(LESOES.lca.dias[0]).toBeGreaterThanOrEqual(180);
    const contato = contar(false, "leve");
    expect(contato.vezes.lca ?? 0).toBeGreaterThan(0);
    expect((contato.vezes.lca ?? 0) / 4000).toBeLessThan(0.15);
  });

  it("cansado se machuca bem mais (e mais nas musculares) que descansado", () => {
    const estados = [1197, 2197, 3197].map((semente) => {
      const estado = novoJogo({ nomeTecnico: "T", clubeId: "flamengo", semente });
      avancar(estado);
      return estado;
    });
    const contar = (energiaInicial: number) => {
      let lesoes = 0, musculares = 0;
      for (const estado of estados) {
        for (const pv of prepararJogos(estado)) {
          for (const l of pv.lados) for (const id of Object.keys(l.energia)) l.energia[Number(id)] = energiaInicial;
          simularAteOFim(pv, estado.jogadores);
          for (const l of pv.lados) {
            lesoes += l.lesionados.length;
            for (const id of l.lesionados) if (LESOES[l.lesoes![id].tipo].muscular) musculares++;
          }
        }
      }
      return { lesoes, musculares };
    };
    const descansado = contar(100);
    const cansado = contar(55);
    expect(descansado.lesoes).toBeGreaterThan(5);
    expect(cansado.lesoes).toBeGreaterThan(descansado.lesoes * 1.8);
    expect(cansado.musculares).toBeGreaterThan(descansado.musculares * 2.5);
  }, 120_000);

  it("quem se machuca guarda o tipo e o tempo da lesão, e volta com risco de recaída", () => {
    const estado = novoJogo({ nomeTecnico: "T", clubeId: "flamengo", semente: 197 });
    const fim = somarDias(estado.data, 120);
    let lesionado = undefined as undefined | number;
    for (let i = 0; i < 60 && estado.data < fim && lesionado == null; i++) {
      const r = avancar(estado);
      if (r.tipo === "jogos-hoje") simularDia(estado);
      else if (r.tipo === "nada") break;
      lesionado = Object.values(estado.jogadores).find((j) => j.lesaoDias > 0 && j.lesao)?.id;
    }
    expect(lesionado).toBeDefined();
    const j = estado.jogadores[lesionado!];
    const [min, max] = LESOES[j.lesao!.tipo].dias;
    expect(j.lesao!.dias).toBeGreaterThanOrEqual(min);
    expect(j.lesao!.dias).toBeLessThanOrEqual(max);
    expect(j.lesaoDias).toBeLessThanOrEqual(j.lesao!.dias);
    const muscular = LESOES[j.lesao!.tipo].muscular;
    processarDias(estado, somarDias(estado.data, j.lesaoDias));
    expect(j.lesaoDias).toBe(0);
    if (muscular) expect(j.recaida ?? 0).toBeGreaterThan(0);
  }, 120_000);
});
