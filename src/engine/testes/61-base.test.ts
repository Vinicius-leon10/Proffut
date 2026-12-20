// R194: a aba Base (pedido do usuário, 20/dez/2026: "aba de base, jogadores da base, ali na parte de elenco, onde vai ser
// possível treinar esses jogadores... com custo"). Plano fechado com ele: teto = média do elenco, treino pago por mês,
// subir a qualquer hora, trava de venda de 1 temporada e multa da dispensa pelos meses de contrato.
import { describe, expect, it } from "vitest";
import {
  custoDoTreino, dispensarDaBase, estrelasDaBase, garantirBase, mudarTreino, subirDaBase, tetoDaBase, viradaDaBase,
} from "../base";
import { somarDias } from "../calendario";
import { BASE, ELENCO_MAXIMO } from "../constantes";
import { novoJogo, processarDias, simularRestoDaTemporada } from "../jogo";
import { encerrarTemporada } from "../temporada";
import { dispensar, elencoDe, leiloar, multaDaDispensa } from "../mercado";
import type { EstadoJogo } from "../tipos";

function jogo(clubeId: string, semente = 194): EstadoJogo {
  const estado = novoJogo({ nomeTecnico: "T", clubeId, semente });
  garantirBase(estado);
  return estado;
}

describe("R194: a base do clube do usuário", () => {
  it("o jogo começa com jovens na base, fora do elenco, abaixo do teto, que é a média dos 18 melhores", () => {
    const estado = jogo("confianca");
    const base = estado.base!;
    expect(base.clubeId).toBe("confianca");
    expect(base.jovens.length).toBe(BASE.iniciais);
    const melhores = elencoDe(estado, "confianca").map((j) => j.forca).sort((a, b) => b - a).slice(0, 18);
    const media = melhores.reduce((s, x) => s + x, 0) / melhores.length;
    for (const jv of base.jovens) {
      expect(estado.jogadores[jv.jogador.id]).toBeUndefined();
      expect(jv.jogador.clubeId).toBeNull();
      expect(jv.treino).toBe(0);
      expect(Math.abs(jv.teto - media)).toBeLessThanOrEqual(jv.joia ? 12 : 6);
      expect(jv.jogador.forca).toBeLessThanOrEqual(jv.teto - (jv.joia ? 4 : 10));
      expect(jv.jogador.idade).toBeGreaterThanOrEqual(15);
      expect(jv.jogador.idade).toBeLessThanOrEqual(18);
    }
    expect(tetoDaBase(estado)).toBeGreaterThan(40);
    expect(tetoDaBase(estado)).toBeLessThan(56);
  });

  it("as estrelas seguem série, estádio, caixa e reputação: Flamengo 5, Confiança bem menos", () => {
    const fla = jogo("flamengo");
    const con = jogo("confianca");
    expect(estrelasDaBase(fla, fla.clubes.flamengo).estrelas).toBe(5);
    expect(estrelasDaBase(con, con.clubes.confianca).estrelas).toBeLessThanOrEqual(3);
  });

  it("treino cobrado no mês sobe a força até o teto; só 2 no intenso; caixa no vermelho para o treino", () => {
    const estado = jogo("confianca");
    const [a, b, c] = estado.base!.jovens;
    expect(mudarTreino(estado, a.jogador.id, 3).ok).toBe(true);
    expect(mudarTreino(estado, b.jogador.id, 3).ok).toBe(true);
    expect(mudarTreino(estado, c.jogador.id, 3).ok).toBe(false);
    expect(mudarTreino(estado, c.jogador.id, 1).ok).toBe(true);
    const antes = { a: a.jogador.forca, c: c.jogador.forca };
    const custo = custoDoTreino(a, 3) + custoDoTreino(b, 3) + custoDoTreino(c, 1);
    expect(custoDoTreino(a, 3)).toBeGreaterThan(custoDoTreino(a, 1));
    const clube = estado.clubes.confianca;
    processarDias(estado, "2026-02-02");
    const treino = clube.extrato.filter((l) => l.descricao === "Treino da base");
    expect(treino.length).toBe(1);
    expect(-treino[0].valor).toBe(custo);
    expect(a.jogador.forca).toBe(Math.min(a.teto, antes.a + 3));
    expect(c.jogador.forca).toBe(Math.min(c.teto, antes.c + 1));
    // Muitos meses depois ele para no teto.
    processarDias(estado, "2026-12-02");
    expect(a.jogador.forca).toBe(a.teto);
    // Caixa no vermelho: o treino para sozinho.
    clube.caixa = -1;
    processarDias(estado, "2027-01-02");
    expect(estado.base!.jovens.every((j) => j.treino === 0)).toBe(true);
  });

  it("subir a qualquer hora: entra no elenco com contrato de 3 anos, luvas e folga acima do teto; sem venda por 1 temporada", () => {
    const estado = jogo("confianca");
    const jv = estado.base!.jovens[0];
    const teto = jv.teto;
    const clube = estado.clubes.confianca;
    const caixa = clube.caixa;
    const r = subirDaBase(estado, jv.jogador.id);
    expect(r.ok, r.texto).toBe(true);
    const j = elencoDe(estado, "confianca").find((x) => x.nome === jv.jogador.nome)!;
    expect(j).toBeDefined();
    expect(j.id).toBeGreaterThan(0);
    expect(j.contratoAte).toBe(estado.temporada + 3);
    expect(j.potencial).toBeGreaterThanOrEqual(teto + BASE.folga[0]);
    expect(j.potencial).toBeLessThanOrEqual(teto + BASE.folga[1]);
    expect(clube.caixa).toBe(caixa - j.salario * BASE.luvasSalarios);
    expect(estado.base!.jovens.find((x) => x.jogador.id === jv.jogador.id)).toBeUndefined();
    expect(leiloar(estado, j.id).ok).toBe(false);
    expect(j.aVenda).toBe(false);
    estado.data = somarDias(estado.data, 366);
    expect(leiloar(estado, j.id).ok).toBe(true);
  });

  it("com o elenco cheio não sobe; dispensar da base não custa nada", () => {
    const estado = jogo("confianca");
    const elenco = elencoDe(estado, "confianca");
    const extra = Object.values(estado.jogadores).filter((j) => !j.clubeId).slice(0, ELENCO_MAXIMO - elenco.length);
    for (const j of extra) j.clubeId = "confianca";
    const jv = estado.base!.jovens[0];
    expect(subirDaBase(estado, jv.jogador.id).ok).toBe(false);
    const caixa = estado.clubes.confianca.caixa;
    expect(dispensarDaBase(estado, jv.jogador.id).ok).toBe(true);
    expect(estado.base!.jovens.length).toBe(BASE.iniciais - 1);
    expect(estado.clubes.confianca.caixa).toBe(caixa);
  });

  it("virada: os jovens envelhecem, chegam 2 a 4 (até 8) e quem faz 19 sobe sozinho", () => {
    const estado = jogo("confianca");
    const base = estado.base!;
    base.jovens[0].jogador.idade = 18;
    const nome = base.jovens[0].jogador.nome;
    for (const jv of base.jovens.slice(1)) jv.jogador.idade = 16;
    const ids = new Set(base.jovens.map((j) => j.jogador.id));
    const outros = base.jovens.slice(1).map((j) => j.jogador.idade);
    viradaDaBase(estado);
    expect(elencoDe(estado, "confianca").some((j) => j.nome === nome)).toBe(true);
    const antigos = base.jovens.filter((j) => ids.has(j.jogador.id));
    expect(antigos.map((j) => j.jogador.idade)).toEqual(outros.map((i) => i + 1));
    const novos = base.jovens.length - antigos.length;
    expect(novos).toBeGreaterThanOrEqual(2);
    expect(novos).toBeLessThanOrEqual(4);
    for (let i = 0; i < 5; i++) viradaDaBase(estado);
    expect(base.jovens.length).toBeLessThanOrEqual(BASE.vagas);
  });

  it("a virada da temporada leva os jovens à base, não direto ao elenco", () => {
    const estado = jogo("confianca");
    const ids = new Set(elencoDe(estado, "confianca").map((j) => j.id));
    estado.base!.jovens = [];
    // Simula até a virada.
    simularRestoDaTemporada(estado);
    encerrarTemporada(estado);
    expect(estado.temporada).toBe(2027);
    const novosNoElenco = elencoDe(estado, "confianca").filter((j) => !ids.has(j.id) && j.idade <= 17);
    expect(novosNoElenco.length).toBe(0);
    expect(estado.base!.jovens.length).toBeGreaterThanOrEqual(2);
  }, 240_000);

  it("trocar de clube: os jovens sobem no clube antigo e o novo tem a base dele", () => {
    const estado = jogo("confianca");
    const nomes = estado.base!.jovens.map((j) => j.jogador.nome);
    estado.tecnico.clubeId = "flamengo";
    garantirBase(estado);
    expect(estado.base!.clubeId).toBe("flamengo");
    const antigo = elencoDe(estado, "confianca").map((j) => j.nome);
    for (const n of nomes) expect(antigo).toContain(n);
  });
});

describe("R194: multa da dispensa pelos meses de contrato", () => {
  it("metade dos salários que faltam, no mínimo 1 e no máximo 12", () => {
    const estado = novoJogo({ nomeTecnico: "T", clubeId: "confianca", semente: 195 });
    const j = elencoDe(estado, "confianca").sort((a, b) => a.forca - b.forca)[0];
    j.contratoAte = estado.temporada + 2;
    expect(multaDaDispensa(estado, j)).toBe(j.salario * 12);
    j.contratoAte = estado.temporada;
    estado.data = `${estado.temporada}-09-15`;
    expect(multaDaDispensa(estado, j)).toBe(j.salario * 2);
    estado.data = `${estado.temporada}-12-20`;
    expect(multaDaDispensa(estado, j)).toBe(j.salario * 1);
    j.contratoAte = estado.temporada + 2;
    estado.data = `${estado.temporada}-03-01`;
    const caixa = estado.clubes.confianca.caixa;
    const multa = multaDaDispensa(estado, j);
    expect(dispensar(estado, j.id).ok).toBe(true);
    expect(estado.clubes.confianca.caixa).toBe(caixa - multa);
  });
});

