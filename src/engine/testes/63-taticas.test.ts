// R199: mais táticas (pedido do usuário, 21/dez/2026: "Vamos dar mais táticas, mais opções"; escolheu as 3 partes):
// formações novas, linha de defesa, marcação em 3 níveis, ritmo, bola longa, escanteios e funções (parte 1), táticas que
// se enfrentam, uma ganha da outra (parte 2), e o plano de jogo que o auxiliar segue durante a partida (parte 3).
import { describe, expect, it } from "vitest";
import { ESTILOS, PRESSAO } from "../constantes";
import { FORMACOES, ORDEM_FORMACOES, calcularSetores, type EmCampo } from "../forca";
import { avancar, novoJogo, prepararJogos } from "../jogo";
import { elencoDe } from "../mercado";
import { avancarMinuto, iniciarPartida, montarLado, mudarTatica, perfilDoLado, simularAteOFim } from "../partida";
import { rngPara } from "../rng";
import { cansacoDoJogo, confronto, fatoresDaTatica, ordemQueVale, perfilDoTime, PLANO_PADRAO, taticaDoComputador } from "../taticas";
import type { EstadoJogo, Posicao, Tatica } from "../tipos";

const BASE: Tatica = { formacao: "4-4-2", estilo: "equilibrado", marcacao: "normal", jogadas: "meio" };

function partidaDoUsuario(estado: EstadoJogo) {
  avancar(estado);
  const vivas = prepararJogos(estado);
  const pv = vivas.find((v) => v.lados.some((l) => l.clubeId === estado.tecnico.clubeId))!;
  const lado = (pv.lados[0].clubeId === estado.tecnico.clubeId ? 0 : 1) as 0 | 1;
  return { pv, lado };
}

function perfil(tatica: Tatica, vagas: Posicao[], velocistas = 0) {
  return perfilDoTime(tatica, vagas.map((pos) => ({ pos, jogador: { caracteristicas: pos === "A" && velocistas-- > 0 ? ["VEL"] : [] } })));
}
const vagasDe = (f: Tatica["formacao"]) => FORMACOES[f].map((v) => v.pos);

describe("R199: mais táticas", () => {
  it("12 formações, todas com 11 vagas e um goleiro, na ordem das telas", () => {
    expect(ORDEM_FORMACOES).toHaveLength(12);
    expect(new Set(ORDEM_FORMACOES)).toEqual(new Set(Object.keys(FORMACOES)));
    for (const f of ORDEM_FORMACOES) {
      expect(FORMACOES[f]).toHaveLength(11);
      expect(FORMACOES[f].filter((v) => v.pos === "G")).toHaveLength(1);
    }
  });

  it("sem as opções novas, os números são os de antes (saves antigos jogam igual)", () => {
    for (const estilo of Object.keys(ESTILOS) as Tatica["estilo"][]) {
      const e = ESTILOS[estilo];
      expect(fatoresDaTatica({ ...BASE, estilo })).toEqual({ defesa: e.defesa, meio: e.meio, ataque: e.ataque, energia: e.energia, faltas: 1, eventos: 1 });
      const p = fatoresDaTatica({ ...BASE, estilo, marcacao: "pressao" });
      expect(p.meio).toBeCloseTo(e.meio * PRESSAO.meio);
      expect(p.energia).toBeCloseTo(e.energia * PRESSAO.energia);
      expect(p.faltas).toBeCloseTo(PRESSAO.faltas);
    }
  });

  it("cada opção nova muda o que diz: linha, marcação recuada, ritmo e cansaço", () => {
    const f = (t: Partial<Tatica>) => fatoresDaTatica({ ...BASE, ...t });
    expect(f({ linha: "recuada" }).defesa).toBeGreaterThan(1);
    expect(f({ linha: "alta" }).meio).toBeGreaterThan(1);
    expect(f({ linha: "alta" }).defesa).toBeLessThan(1);
    expect(f({ marcacao: "recuada" }).faltas).toBeLessThan(1);
    expect(f({ marcacao: "recuada" }).energia).toBeLessThan(f({}).energia);
    expect(f({ ritmo: "acelerado" }).eventos).toBeGreaterThan(1);
    expect(f({ ritmo: "cadenciado" }).eventos).toBeLessThan(1);
    expect(cansacoDoJogo({ ...BASE })).toBe("Normal");
    expect(cansacoDoJogo({ ...BASE, estilo: "ataque-total", marcacao: "pressao", linha: "alta", ritmo: "acelerado" })).toBe("Muito alto");
    expect(cansacoDoJogo({ ...BASE, estilo: "defensivo", marcacao: "recuada", ritmo: "cadenciado" })).toBe("Baixo");
  });

  it("bola longa e funções mudam o peso dos setores", () => {
    const estado = novoJogo({ nomeTecnico: "T", clubeId: "flamengo", semente: 199 });
    const clube = estado.clubes.flamengo;
    const vagas = FORMACOES[clube.tatica.formacao];
    const emCampo: EmCampo[] = clube.escalacao.titulares.map((id, i) => ({ jogador: estado.jogadores[id!], vaga: vagas[i], energia: 100 }));
    const normal = calcularSetores(emCampo, "meio");
    const apoiam = calcularSetores(emCampo, "meio", { laterais: "apoiam" });
    const protegem = calcularSetores(emCampo, "meio", { meias: "protegem" });
    expect(apoiam.ataque).toBeGreaterThan(normal.ataque);
    expect(apoiam.defesa).toBeLessThan(normal.defesa);
    expect(protegem.defesa).toBeGreaterThan(normal.defesa);
    expect(protegem.ataque).toBeLessThan(normal.ataque);
    // Bola longa: o ataque passa a depender mais dos atacantes.
    const longa = calcularSetores(emCampo, "longa");
    expect(longa.ataque).not.toBeCloseTo(normal.ataque, 3);
  });

  it("táticas que se enfrentam: pressão alta atrapalha a posse, linha alta sofre com atacante rápido", () => {
    const pressao = perfil({ ...BASE, marcacao: "pressao" }, vagasDe("4-4-2"));
    const posse = perfil({ ...BASE, estilo: "posse" }, vagasDe("4-3-3"));
    const c = confronto(pressao, posse);
    expect(c.fatores[1].meio).toBeLessThan(1);
    expect(c.dicas).toContainEqual({ sinal: "+", texto: "Sua pressão alta atrapalha a troca de passes dele." });
    // Do outro lado, a mesma regra é ruim para quem joga na posse.
    expect(confronto(posse, pressao).dicas).toContainEqual({ sinal: "-", texto: "A pressão alta dele atrapalha a sua troca de passes." });

    const alta = perfil({ ...BASE, linha: "alta" }, vagasDe("4-4-2"));
    const rapidos = perfil({ ...BASE }, vagasDe("4-4-2"), 2);
    const c2 = confronto(alta, rapidos);
    expect(c2.fatores[1].ataque).toBeGreaterThan(1);
    expect(c2.dicas.find((d) => d.texto.includes("2 atacantes rápidos"))?.sinal).toBe("-");

    // Pontas contra 3 zagueiros rendem; contra 5 atrás, não.
    const pontas = perfil({ ...BASE, jogadas: "pontas" }, vagasDe("4-4-2"));
    expect(confronto(pontas, perfil({ ...BASE }, vagasDe("3-5-2"))).fatores[0].ataque).toBeGreaterThan(1);
    expect(confronto(pontas, perfil({ ...BASE }, vagasDe("5-3-2"))).fatores[0].ataque).toBeLessThan(1);
    // Sem nada de especial, nada muda.
    const nada = confronto(perfil({ ...BASE }, vagasDe("4-4-2")), perfil({ ...BASE }, vagasDe("4-4-2")));
    expect(nada.dicas).toEqual([]);
    expect(nada.fatores).toEqual([{ defesa: 1, meio: 1, ataque: 1 }, { defesa: 1, meio: 1, ataque: 1 }]);
  });

  it("escolher certo contra o adversário vale gols: pelas pontas contra 3 zagueiros faz mais que pelo meio", () => {
    const estado = novoJogo({ nomeTecnico: "T", clubeId: "flamengo", semente: 199 });
    const { pv } = partidaDoUsuario(estado);
    const partida = estado.partidas.find((p) => p.id === pv.partidaId)!;
    const [m, v] = [estado.clubes[partida.mandante], estado.clubes[partida.visitante]];
    const meuEhMandante = m.id === "flamengo";
    const gols = (jogadas: Tatica["jogadas"]) => {
      let total = 0;
      for (let s = 0; s < 150; s++) {
        const lados = [m, v].map((c) => montarLado(c, estado.jogadores, elencoDe(estado, c.id), c.id === "flamengo"));
        const vivo = iniciarPartida(partida, lados[0], lados[1], rngPara(s, "r199"));
        const lado = (meuEhMandante ? 0 : 1) as 0 | 1;
        const outro = vivo.lados[1 - lado];
        // O adversário no 3-5-2 (sem laterais) e o meu time pelas pontas ou pelo meio.
        mudarTatica(vivo, (1 - lado) as 0 | 1, { ...outro.tatica, formacao: "3-5-2", jogadas: "meio", linha: "normal" }, estado.jogadores);
        mudarTatica(vivo, lado, { ...vivo.lados[lado].tatica, jogadas, funcoes: undefined }, estado.jogadores);
        expect(perfilDoLado(vivo.lados[1 - lado], estado.jogadores).vagas.filter((x) => x === "Z").length).toBe(3);
        simularAteOFim(vivo, estado.jogadores);
        total += vivo.lados[lado].gols;
      }
      return total;
    };
    expect(gols("pontas")).toBeGreaterThan(gols("meio"));
  });

  it("os clubes do computador ganham as opções novas pelo estilo, sempre as mesmas, sem mudar formação nem estilo", () => {
    const estado = novoJogo({ nomeTecnico: "T", clubeId: "flamengo", semente: 199 });
    const clubes = Object.values(estado.clubes).filter((c) => c.serie === "A" && c.id !== "flamengo");
    for (const c of clubes) {
      const t = taticaDoComputador(c);
      expect(t.formacao).toBe(c.tatica.formacao);
      expect(t.estilo).toBe(c.tatica.estilo);
      expect(t.linha).toBeDefined();
      expect(taticaDoComputador(c)).toEqual(t);
    }
    const linhas = new Set(clubes.map((c) => taticaDoComputador(c).linha));
    expect(linhas.size).toBeGreaterThan(1);
    // O que o usuário escolheu fica.
    expect(taticaDoComputador({ id: "x", tatica: { ...BASE, linha: "alta" } }).linha).toBe("alta");
  });

  it("plano de jogo: perdendo depois dos 70, o auxiliar muda a tática e avisa; desligado, nada muda", () => {
    expect(PLANO_PADRAO.every((o) => !o.ligada)).toBe(true);
    const plano = PLANO_PADRAO.map((o) => ({ ...o, ligada: o.quando === "perdendo" }));
    expect(ordemQueVale(plano, 69, -1, false)).toBe(-1);
    expect(ordemQueVale(plano, 70, -1, false)).toBe(0);
    expect(ordemQueVale(plano, 80, 0, false)).toBe(-1);

    const estado = novoJogo({ nomeTecnico: "T", clubeId: "flamengo", semente: 199 });
    const { pv, lado } = partidaDoUsuario(estado);
    const meu = pv.lados[lado];
    meu.tatica = { ...meu.tatica, estilo: "equilibrado", plano };
    // Perdendo por 1 no segundo tempo.
    while (pv.tempo === 1 || pv.minuto < 60) avancarMinuto(pv, estado.jogadores);
    meu.gols = pv.lados[1 - lado].gols - 1;
    while (pv.minuto < 70) avancarMinuto(pv, estado.jogadores);
    // Um gol no meio pode ter empatado: só confere com ele ainda perdendo.
    if (meu.gols < pv.lados[1 - lado].gols) {
      expect(meu.tatica.estilo).toBe("ataque-total");
      expect(meu.tatica.marcacao).toBe("pressao");
      expect(pv.avisos.some((a) => a.includes("Plano de jogo (perdendo)"))).toBe(true);
      // O usuário muda na mão: o plano sai até o fim do jogo.
      mudarTatica(pv, lado, { ...meu.tatica, estilo: "defensivo" }, estado.jogadores);
      avancarMinuto(pv, estado.jogadores);
      expect(meu.tatica.estilo).toBe("defensivo");
      expect(meu.semPlano).toBe(true);
    }

    const estado2 = novoJogo({ nomeTecnico: "T", clubeId: "flamengo", semente: 199 });
    const p2 = partidaDoUsuario(estado2);
    const meu2 = p2.pv.lados[p2.lado];
    meu2.tatica = { ...meu2.tatica, estilo: "equilibrado", plano: PLANO_PADRAO };
    meu2.gols = -5;
    while (!p2.pv.terminada) avancarMinuto(p2.pv, estado2.jogadores);
    expect(meu2.tatica.estilo).toBe("equilibrado");
  });

  it("save antigo: a tática sem os campos novos joga a partida inteira", () => {
    const estado = novoJogo({ nomeTecnico: "T", clubeId: "flamengo", semente: 199 });
    const { pv, lado } = partidaDoUsuario(estado);
    pv.lados[lado].tatica = { formacao: "4-4-2", estilo: "posse", marcacao: "pressao", jogadas: "pontas" };
    simularAteOFim(pv, estado.jogadores);
    expect(pv.terminada).toBe(true);
  });
});
