// Base do clube do usuário (R194, pedido de 20/dez/2026): jovens de 15 a 18 anos fora do elenco, que o usuário treina
// (com custo, cobrado no mês) até o teto e sobe para o profissional quando quiser. O teto é a média dos 18 melhores do
// elenco quando o jovem chega (as estrelas mexem um pouco): a base dá reserva, e só a joia rara chega perto dos titulares.
// Os clubes do computador continuam como antes (os jovens entram direto no elenco na virada).
import { somarDias } from "./calendario";
import { BASE, ELENCO_MAXIMO } from "./constantes";
import { temporadaDoClube } from "./contratos";
import { nivelDoEstadio } from "./estadio";
import { folhaSalarial, lancar, formatarDinheiro } from "./financas";
import { gerarJovem, limitar, salarioBase } from "./gerador";
import { enviarMensagem } from "./mensagens";
import { elencoDe } from "./mercado";
import { rngPara, type Rng } from "./rng";
import { divisaoDaLiga, PAISES } from "./torneios";
import type { BaseDoClube, Clube, EstadoJogo, JovemDaBase, Posicao, TreinoDaBase } from "./tipos";

export type ResultadoBase = { ok: boolean; texto: string };

export const NOMES_TREINO = ["Sem treino", "Leve", "Normal", "Intenso"] as const;

/** Nível da base (1 a 5 estrelas): série 40, estádio 25, caixa 20 e reputação 15 pontos. */
export function estrelasDaBase(estado: EstadoJogo, clube: Clube): { estrelas: number; pontos: number } {
  let serie: number;
  if (clube.serie === "A") serie = 40;
  else if (clube.serie === "B") serie = 30;
  else if (clube.serie === "C") serie = 20;
  else if (clube.serie === "D") serie = 10;
  else if (clube.serie === "exterior" && clube.liga) serie = [0, 32, 20, 10][Math.min(3, divisaoDaLiga(clube.liga).nivel)];
  else serie = 5;
  const estadio = (nivelDoEstadio(clube.estadio.capacidade).nivel / 8) * 25;
  const folha = folhaSalarial(estado, clube.id) * 1.3;
  const meses = folha > 0 ? clube.caixa / folha : 12;
  const caixa = limitar((meses / 12) * 20, 0, 20);
  const reputacao = (limitar(clube.reputacao, 0, 100) / 100) * 15;
  const pontos = Math.round(serie + estadio + caixa + reputacao);
  return { estrelas: limitar(Math.ceil(pontos / 20), 1, 5), pontos };
}

/** O teto de quem chega hoje: a média dos 18 melhores do elenco com o ajuste das estrelas (a joia: a dos 11 melhores). */
export function tetoDaBase(estado: EstadoJogo, joia = false): number {
  const clube = estado.clubes[estado.tecnico.clubeId];
  const forcas = elencoDe(estado, clube.id).map((j) => j.forca).sort((a, b) => b - a);
  const media = (n: number) => {
    const xs = forcas.slice(0, n);
    return xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 40;
  };
  if (joia) return Math.round(media(11));
  return Math.round(media(18) + BASE.ajusteEstrelas[estrelasDaBase(estado, clube).estrelas - 1]);
}

function posicaoDoJovem(rng: Rng): Posicao {
  return rng.escolherPeso<Posicao>(["G", "L", "Z", "M", "A"], (p) => ({ G: 1, L: 2, Z: 2, M: 3, A: 2 })[p]);
}

function novoJovem(estado: EstadoJogo, base: BaseDoClube, rng: Rng): JovemDaBase {
  const clube = estado.clubes[base.clubeId];
  const { estrelas } = estrelasDaBase(estado, clube);
  const joia = rng.chance(BASE.chanceJoia[estrelas - 1]);
  const teto = limitar(tetoDaBase(estado, joia) + rng.int(-1, 1), 30, 95);
  const abaixo = joia ? BASE.abaixoJoia : BASE.abaixo;
  const doPais = clube.pais ? PAISES[clube.pais]?.nacionalidade : undefined;
  const id = -base.proximoId++;
  const j = gerarJovem(rng, clube, posicaoDoJovem(rng), id, doPais);
  j.clubeId = null;
  j.idade = joia ? rng.int(17, 18) : rng.int(15, 17);
  j.forca = Math.max(20, teto - rng.int(abaixo[0], abaixo[1]));
  j.potencial = teto;
  j.salario = 0;
  return { jogador: j, teto, treino: 0, ...(joia ? { joia: true } : {}), chegouEm: estado.data };
}

/** Chegam jovens até `quantos` (ou até encher as vagas). Devolve os que chegaram. */
function receber(estado: EstadoJogo, base: BaseDoClube, quantos: number, rng: Rng): JovemDaBase[] {
  const chegaram: JovemDaBase[] = [];
  for (let i = 0; i < quantos && base.jovens.length < BASE.vagas; i++) {
    const jv = novoJovem(estado, base, rng);
    base.jovens.push(jv);
    chegaram.push(jv);
  }
  return chegaram;
}

/** Passa o jovem para o elenco do clube (com contrato, salário de jovem e a folga acima do teto). */
function promover(estado: EstadoJogo, clubeId: string, jv: JovemDaBase, rng: Rng) {
  const j = jv.jogador;
  j.id = estado.proximoIdJogador++;
  j.clubeId = clubeId;
  j.salario = Math.round((salarioBase(j.forca) * BASE.salarioJovem) / 100) * 100;
  j.potencial = Math.min(99, jv.teto + rng.int(BASE.folga[0], BASE.folga[1]));
  j.contratoAte = temporadaDoClube(estado, clubeId) + BASE.anosDeContrato;
  j.daBaseAte = somarDias(estado.data, BASE.diasSemVenda);
  estado.jogadores[j.id] = j;
  const clube = estado.clubes[clubeId];
  if (clube.escalacao.reservas.length < 7) clube.escalacao.reservas.push(j.id);
  return j;
}

/**
 * A base do clube do usuário existe e é a do clube dele (jogo novo, save antigo, troca de clube). Trocando de clube, os
 * jovens do antigo sobem lá (os que cabem no elenco).
 */
export function garantirBase(estado: EstadoJogo) {
  const meu = estado.tecnico.clubeId;
  if (!meu || !estado.clubes[meu] || estado.clubes[meu].serie === "selecao") return;
  if (estado.base?.clubeId === meu) return;
  const antiga = estado.base;
  const rng = rngPara(estado.semente, `base/${meu}/${estado.data}`);
  if (antiga && estado.clubes[antiga.clubeId]) {
    let vagas = ELENCO_MAXIMO - elencoDe(estado, antiga.clubeId).length;
    for (const jv of antiga.jovens) if (vagas-- > 0) promover(estado, antiga.clubeId, jv, rng);
  }
  const base: BaseDoClube = { clubeId: meu, jovens: [], proximoId: antiga?.proximoId ?? 1 };
  estado.base = base;
  receber(estado, base, BASE.iniciais, rng);
}

export function custoDoTreino(jv: JovemDaBase, treino: TreinoDaBase = jv.treino): number {
  return Math.round((salarioBase(jv.teto) * BASE.custo[treino]) / 100) * 100;
}

/** Meses até o teto no treino escolhido (0 = já chegou; null = sem treino). */
export function mesesAteOTeto(jv: JovemDaBase, treino: TreinoDaBase = jv.treino): number | null {
  const falta = jv.teto - jv.jogador.forca;
  if (falta <= 0) return 0;
  return treino ? Math.ceil(falta / BASE.ganho[treino]) : null;
}

function acharJovem(estado: EstadoJogo, id: number): JovemDaBase | undefined {
  return estado.base?.jovens.find((jv) => jv.jogador.id === id);
}

export function mudarTreino(estado: EstadoJogo, id: number, treino: TreinoDaBase): ResultadoBase {
  const jv = acharJovem(estado, id);
  if (!jv) return { ok: false, texto: "Esse jovem não está mais na base." };
  if (treino === 3 && jv.treino !== 3 && estado.base!.jovens.filter((x) => x.treino === 3).length >= BASE.maxIntenso) {
    return { ok: false, texto: `Só ${BASE.maxIntenso} jovens podem treinar no intenso ao mesmo tempo.` };
  }
  jv.treino = treino;
  return { ok: true, texto: treino ? `${jv.jogador.nome}: treino ${NOMES_TREINO[treino].toLowerCase()} (${formatarDinheiro(custoDoTreino(jv))}/mês).` : `${jv.jogador.nome} parou de treinar.` };
}

/** Virada do mês: cobra o treino e sobe a força (até o teto). Com o caixa no vermelho, o treino para. */
export function treinarBase(estado: EstadoJogo, data: string) {
  const base = estado.base;
  if (!base || base.clubeId !== estado.tecnico.clubeId) return;
  const clube = estado.clubes[base.clubeId];
  const treinando = base.jovens.filter((jv) => jv.treino > 0);
  if (!treinando.length) return;
  if (clube.caixa < 0) {
    for (const jv of treinando) jv.treino = 0;
    enviarMensagem(estado, { tipo: "diretoria", titulo: "Treino da base parado", texto: "O caixa está no vermelho: a diretoria parou o treino dos jovens da base. Volte a treinar quando o caixa melhorar." });
    return;
  }
  const custo = treinando.reduce((s, jv) => s + custoDoTreino(jv), 0);
  if (custo > 0) lancar(clube, data, "salarios", "Treino da base", -custo);
  for (const jv of treinando) jv.jogador.forca = Math.min(jv.teto, jv.jogador.forca + BASE.ganho[jv.treino]);
}

export function motivoParaNaoSubir(estado: EstadoJogo): string | null {
  const base = estado.base;
  if (!base) return "Sem base.";
  if (elencoDe(estado, base.clubeId).length >= ELENCO_MAXIMO) return `O elenco está cheio (${ELENCO_MAXIMO}): abra uma vaga antes.`;
  return null;
}

export function luvasDoJovem(jv: JovemDaBase): { salario: number; luvas: number } {
  const salario = Math.round((salarioBase(jv.jogador.forca) * BASE.salarioJovem) / 100) * 100;
  return { salario, luvas: salario * BASE.luvasSalarios };
}

/** Sobe para o profissional (a qualquer hora): contrato de 3 anos, luvas e salário de jovem. */
export function subirDaBase(estado: EstadoJogo, id: number): ResultadoBase {
  const jv = acharJovem(estado, id);
  if (!jv) return { ok: false, texto: "Esse jovem não está mais na base." };
  const motivo = motivoParaNaoSubir(estado);
  if (motivo) return { ok: false, texto: motivo };
  const base = estado.base!;
  base.jovens = base.jovens.filter((x) => x !== jv);
  const j = promover(estado, base.clubeId, jv, rngPara(estado.semente, `base/subir/${jv.jogador.id}`));
  lancar(estado.clubes[base.clubeId], estado.data, "transferencia", `Luvas de ${j.nome} (base)`, -j.salario * BASE.luvasSalarios);
  return { ok: true, texto: `${j.nome} subiu para o profissional, com contrato até ${j.contratoAte}.` };
}

export function dispensarDaBase(estado: EstadoJogo, id: number): ResultadoBase {
  const jv = acharJovem(estado, id);
  if (!jv) return { ok: false, texto: "Esse jovem não está mais na base." };
  estado.base!.jovens = estado.base!.jovens.filter((x) => x !== jv);
  return { ok: true, texto: `${jv.jogador.nome} foi dispensado da base.` };
}

/**
 * Virada do ciclo do clube do usuário: os jovens fazem aniversário, quem chega a 19 anos sobe sozinho (ou sai, sem vaga no
 * elenco) e chegam de 2 a 4 novos.
 */
export function viradaDaBase(estado: EstadoJogo) {
  garantirBase(estado);
  const base = estado.base;
  if (!base) return;
  const rng = rngPara(estado.semente, `base/virada/${base.clubeId}/${estado.data}/${base.proximoId}`);
  const subiram: string[] = [];
  const sairam: string[] = [];
  for (const jv of [...base.jovens]) {
    jv.jogador.idade++;
    if (jv.jogador.idade < BASE.idadeDeSair) continue;
    base.jovens = base.jovens.filter((x) => x !== jv);
    if (!motivoParaNaoSubir(estado)) subiram.push(promover(estado, base.clubeId, jv, rng).nome);
    else sairam.push(jv.jogador.nome);
  }
  const chegaram = receber(estado, base, rng.int(BASE.chegam[0], BASE.chegam[1]), rng);
  const partes: string[] = [];
  if (chegaram.length) partes.push(`Chegaram à base: ${chegaram.map((jv) => `${jv.jogador.nome} (${jv.jogador.posicao}, ${jv.jogador.idade} anos${jv.joia ? ", joia" : ""})`).join(", ")}.`);
  if (subiram.length) partes.push(`Com 19 anos, subiram para o profissional: ${subiram.join(", ")}.`);
  if (sairam.length) partes.push(`Sem vaga no elenco, deixaram o clube: ${sairam.join(", ")}.`);
  if (partes.length) enviarMensagem(estado, { tipo: "noticia", titulo: "Novos jogadores da base", texto: partes.join(" ") });
  if (chegaram.some((jv) => jv.joia)) enviarMensagem(estado, { tipo: "noticia", titulo: "Surgiu uma joia na base!", texto: `${chegaram.filter((jv) => jv.joia).map((jv) => jv.jogador.nome).join(" e ")} chegou à base com cara de titular. Treine e ponha para jogar.` });
}
