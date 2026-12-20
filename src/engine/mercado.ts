// Mercado de transferências: compra, venda, livres, propostas e as trocas entre clubes da IA.
import { comArtigo } from "./artigos";
import { dasSeries } from "./competicoes";
import { ELENCO_MAXIMO, LEILAO, LUVAS_MESES, MINIMO_POSICAO, MULTA_DISPENSA } from "./constantes";
import { cruzaOAno } from "./ciclos";
import { cicloDoClubeId, contratoNovo, liberar } from "./contratos";
import { escalarAutomatico, forcaDoTime } from "./forca";
import { formatarDinheiro, lancar, motivoDaDiretoria } from "./financas";
import { gerarLivre, salarioBase, valorMercado } from "./gerador";
import { contaComoEstrangeiro, motivoDaJanela, motivoDosEstrangeiros } from "./regras";
import { rngPara } from "./rng";
import type { EstadoJogo, Jogador, Mensagem, Posicao } from "./tipos";
import { enviarMensagem } from "./mensagens";
import { diasEntre, somarDias } from "./calendario";

export function elencoDe(estado: EstadoJogo, clubeId: string): Jogador[] {
  return Object.values(estado.jogadores).filter((j) => j.clubeId === clubeId);
}

export function livres(estado: EstadoJogo): Jogador[] {
  return Object.values(estado.jogadores).filter((j) => j.clubeId === null);
}

function ehTitular(estado: EstadoJogo, j: Jogador): boolean {
  if (!j.clubeId) return false;
  return estado.clubes[j.clubeId].escalacao.titulares.includes(j.id);
}

/** O salário que o jogador livre pede para assinar. */
export function salarioDoLivre(j: Jogador): number {
  return Math.round(salarioBase(j.forca) * 1.15);
}

/** As luvas que o livre pede (meses do salário novo, pagos na assinatura; R138). */
export function luvasDoLivre(j: Jogador): number {
  return salarioDoLivre(j) * LUVAS_MESES;
}

/** O salário do jogador comprado de outro clube. */
export function salarioDoReforco(j: Jogador): number {
  return Math.max(j.salario, Math.round(salarioBase(j.forca) * 1.1));
}

/** Quanto o clube pede pelo jogador. Livres não têm custo de transferência. */
export function precoPedido(estado: EstadoJogo, j: Jogador): number {
  if (!j.clubeId) return 0;
  const fator = j.aVenda ? 0.95 : ehTitular(estado, j) ? 1.35 : 1.1;
  return Math.round((valorMercado(j) * fator) / 10_000) * 10_000;
}

/** O clube pode abrir mão do jogador sem ficar abaixo do mínimo da posição? */
/** Quantos jogadores cada clube tem, no total e por posição. */
type Contagem = Map<string, { total: number; porPosicao: Record<Posicao, number> }>;

function contarElencos(estado: EstadoJogo): Contagem {
  const contagem: Contagem = new Map();
  for (const j of Object.values(estado.jogadores)) if (j.clubeId) mudarContagem(contagem, j.clubeId, j.posicao, 1);
  return contagem;
}

function mudarContagem(contagem: Contagem, clubeId: string, posicao: Posicao, quantos: number) {
  let c = contagem.get(clubeId);
  if (!c) contagem.set(clubeId, (c = { total: 0, porPosicao: { G: 0, L: 0, Z: 0, M: 0, A: 0 } }));
  c.total += quantos;
  c.porPosicao[posicao] += quantos;
}

/**
 * O clube deixa o jogador sair sem ficar com o elenco curto. `contagem`: os elencos já contados (o mercado do computador
 * pergunta por centenas de jogadores de uma vez; contar o elenco a cada pergunta varria o jogo todo).
 */
export function podeSair(estado: EstadoJogo, j: Jogador, contagem?: Contagem): boolean {
  if (!j.clubeId) return true;
  const c = contagem ? contagem.get(j.clubeId) : undefined;
  const elenco = contagem ? undefined : elencoDe(estado, j.clubeId);
  const total = c ? c.total : elenco ? elenco.length : 0;
  if (total <= 18) return false;
  const naPosicao = c ? c.porPosicao[j.posicao] : elenco!.filter((x) => x.posicao === j.posicao).length;
  return naPosicao - 1 >= MINIMO_POSICAO[j.posicao];
}

export function tirarDaEscalacao(estado: EstadoJogo, j: Jogador) {
  if (!j.clubeId) return;
  const clube = estado.clubes[j.clubeId];
  clube.escalacao.titulares = clube.escalacao.titulares.map((id) => (id === j.id ? null : id));
  clube.escalacao.reservas = clube.escalacao.reservas.filter((id) => id !== j.id);
}

/** Reescala um clube da IA (o do usuário só é mexido se ele pediu escalação automática). */
export function reescalar(estado: EstadoJogo, clubeId: string) {
  const clube = estado.clubes[clubeId];
  if (clubeId === estado.tecnico.clubeId && !estado.config.escalacaoAutomatica) {
    // Só completa vagas vazias com o melhor disponível; o resto fica como o usuário deixou.
    if (clube.escalacao.titulares.every((id) => id !== null)) return;
  }
  clube.escalacao = escalarAutomatico(elencoDe(estado, clubeId), clube.tatica.formacao, clube.tatica.jogadas);
}

function transferir(estado: EstadoJogo, j: Jogador, destinoId: string, valor: number, data: string) {
  const origemId = j.clubeId;
  const destino = estado.clubes[destinoId];
  if (valor > 0) {
    lancar(destino, data, "transferencia", `Compra de ${j.nome}`, -valor);
    if (origemId) lancar(estado.clubes[origemId], data, "transferencia", `Venda de ${j.nome}`, valor);
  }
  tirarDaEscalacao(estado, j);
  j.clubeId = destinoId;
  j.aVenda = false;
  j.salario = salarioDoReforco(j);
  contratoNovo(estado, j);
  if (origemId && origemId !== estado.tecnico.clubeId) reescalar(estado, origemId);
  if (destinoId !== estado.tecnico.clubeId) reescalar(estado, destinoId);
  else if (destino.escalacao.reservas.length < 7) destino.escalacao.reservas.push(j.id);
}

export type ResultadoNegocio = { ok: true; texto: string } | { ok: false; texto: string };

/** O usuário faz uma oferta por um jogador de outro clube (ou contrata um livre). */
export function fazerOferta(estado: EstadoJogo, jogadorId: number, oferta: number): ResultadoNegocio {
  const j = estado.jogadores[jogadorId];
  const meu = estado.clubes[estado.tecnico.clubeId];
  if (!j || j.clubeId === meu.id) return { ok: false, texto: "Jogador inválido." };
  if (j.emprestimo) return { ok: false, texto: `${j.nome} está emprestado: volta ${comArtigo("ao", estado.clubes[j.emprestimo.de])} no fim da temporada.` };
  if (elencoDe(estado, meu.id).length >= ELENCO_MAXIMO) return { ok: false, texto: `Seu elenco já tem ${ELENCO_MAXIMO} jogadores. Venda ou dispense alguém antes.` };
  if (!j.clubeId) {
    const salario = salarioDoLivre(j);
    const recusa = motivoDosEstrangeiros(estado, meu, j.nacionalidade) ?? motivoDaDiretoria(estado, meu, salario);
    if (recusa) return { ok: false, texto: recusa };
    const luvas = salario * LUVAS_MESES;
    if (meu.caixa < luvas) return { ok: false, texto: `${j.nome} pede ${formatarDinheiro(luvas)} de luvas para assinar, e você não tem esse dinheiro em caixa.` };
    lancar(meu, estado.data, "transferencia", `Luvas de ${j.nome}`, -luvas);
    transferir(estado, j, meu.id, 0, estado.data);
    j.salario = salario;
    return { ok: true, texto: `${j.nome} assinou com ${comArtigo("o", meu)}. Luvas: ${formatarDinheiro(luvas)}. Salário: R$ ${salario.toLocaleString("pt-BR")}/mês.` };
  }
  const fechada = motivoDaJanela(estado, meu);
  if (fechada) return { ok: false, texto: fechada };
  if (meu.caixa < oferta) return { ok: false, texto: "Você não tem dinheiro em caixa para essa oferta." };
  const recusa = motivoDosEstrangeiros(estado, meu, j.nacionalidade) ?? motivoDaDiretoria(estado, meu, salarioDoReforco(j));
  if (recusa) return { ok: false, texto: recusa };
  const vendedor = estado.clubes[j.clubeId];
  if (!podeSair(estado, j)) return { ok: false, texto: `${comArtigo("O", vendedor)} não aceita vender: ficaria sem opções na posição.` };
  const pedido = precoPedido(estado, j);
  const exigencia = pedido * rngPara(estado.semente, `oferta/${j.id}/${estado.data}`).real(0.93, 1.07);
  if (oferta < exigencia) {
    const contra = Math.round(exigencia / 10_000) * 10_000;
    return { ok: false, texto: `${comArtigo("O", vendedor)} recusou. Eles pedem cerca de R$ ${contra.toLocaleString("pt-BR")}.` };
  }
  transferir(estado, j, meu.id, oferta, estado.data);
  return { ok: true, texto: `Negócio fechado! ${j.nome} é o novo reforço ${comArtigo("do", meu)}.` };
}

/** Dispensa: o jogador vira livre e o clube paga 3 salários de rescisão. */
/**
 * Multa da dispensa (R194): metade dos salários que faltam até o fim do contrato, entre 1 e 12 salários (antes eram sempre
 * 3). Dispensar quem ainda tem anos de contrato pesa; esperar o fim do contrato quase não custa.
 */
export function multaDaDispensa(estado: EstadoJogo, j: Jogador): number {
  if (j.contratoAte == null) return j.salario * MULTA_DISPENSA.minimo;
  const fim = cruzaOAno(cicloDoClubeId(estado, j.clubeId)) ? `${j.contratoAte + 1}-06-30` : `${j.contratoAte}-12-31`;
  const meses = Math.max(0, Math.ceil(diasEntre(estado.data, fim) / 30));
  const salarios = Math.min(MULTA_DISPENSA.maximo, Math.max(MULTA_DISPENSA.minimo, Math.ceil(meses * MULTA_DISPENSA.fracao)));
  return j.salario * salarios;
}

/** Quem subiu da base só pode ser vendido depois de uma temporada no profissional (R194). */
export function travadoPelaBase(estado: EstadoJogo, j: Jogador): string | null {
  if (!j.daBaseAte || j.daBaseAte <= estado.data) return null;
  return `${j.nome} subiu da base há pouco: só pode ser vendido a partir de ${j.daBaseAte.split("-").reverse().join("/")}.`;
}

export function dispensar(estado: EstadoJogo, jogadorId: number): ResultadoNegocio {
  const j = estado.jogadores[jogadorId];
  if (!j?.clubeId) return { ok: false, texto: "Jogador inválido." };
  if (j.emprestimo) return { ok: false, texto: `${j.nome} está emprestado: volta ${comArtigo("ao", estado.clubes[j.emprestimo.de])} no fim da temporada.` };
  if (!podeSair(estado, j)) return { ok: false, texto: "Não dá para dispensar: o elenco ficaria abaixo do mínimo na posição." };
  const clube = estado.clubes[j.clubeId];
  lancar(clube, estado.data, "rescisao", `Rescisão de ${j.nome}`, -multaDaDispensa(estado, j));
  tirarDaEscalacao(estado, j);
  liberar(j);
  return { ok: true, texto: `${j.nome} foi dispensado.` };
}

/** Clube da IA interessado em comprar: tem dinheiro e precisa da posição. */
function interessados(estado: EstadoJogo, j: Jogador, valor: number) {
  return Object.values(estado.clubes).filter((c) => {
    if (!dasSeries(c) || c.id === j.clubeId || c.id === estado.tecnico.clubeId) return false;
    if (c.caixa < valor * 1.3) return false;
    const elenco = elencoDe(estado, c.id);
    if (elenco.length >= ELENCO_MAXIMO - 1) return false;
    const forca = forcaDoTime(elenco);
    return j.forca >= forca - 6 && j.forca <= forca + 12;
  });
}

/** Propostas que chegam pelos jogadores do usuário (os colocados à venda e, às vezes, os destaques). */
export function gerarPropostas(estado: EstadoJogo, data: string) {
  const meuId = estado.tecnico.clubeId;
  const rng = rngPara(estado.semente, `propostas/${data}`);
  for (const j of elencoDe(estado, meuId)) {
    const pendente = estado.mensagens.some((m) => m.proposta?.jogadorId === j.id && !m.proposta.resolvida);
    if (pendente || j.emprestimo || travadoPelaBase(estado, j)) continue;
    const chance = j.aVenda ? 0.22 : j.forca >= 70 && j.idade <= 27 ? 0.006 : 0;
    if (!rng.chance(chance)) continue;
    const valor = Math.round((valorMercado(j) * rng.real(j.aVenda ? 0.75 : 1.0, j.aVenda ? 1.15 : 1.4)) / 10_000) * 10_000;
    const candidatos = interessados(estado, j, valor);
    if (!candidatos.length) continue;
    const clube = rng.escolher(candidatos);
    enviarMensagem(estado, {
      tipo: "proposta",
      titulo: `Proposta por ${j.nome}`,
      texto: `${comArtigo("O", clube)} oferece R$ ${valor.toLocaleString("pt-BR")} por ${j.nome}.`,
      proposta: { jogadorId: j.id, clubeId: clube.id, valor, validaAte: somarDias(data, 5) },
    });
  }
  for (const m of estado.mensagens) {
    if (m.proposta && !m.proposta.resolvida && m.proposta.validaAte < data) m.proposta.resolvida = "expirada";
  }
}

/**
 * Venda rápida (leilão, R154): ao pôr um jogador à venda, os clubes interessados dão lance na hora e o maior vira uma
 * proposta que já está valendo (Aceitar, Pedir mais ou Recusar em Mercado → Meus à venda), sem esperar os dias. Dão lance
 * os clubes com elenco (de qualquer país, menos as seleções e os clubes sem jogadores), com dinheiro, vaga no elenco e força
 * parecida com a do jogador. O sorteio é pelo dia e pelo jogador: pôr à venda de novo no mesmo dia dá o mesmo leilão.
 */
export function leiloar(estado: EstadoJogo, jogadorId: number): ResultadoNegocio {
  const meuId = estado.tecnico.clubeId;
  const j = estado.jogadores[jogadorId];
  if (!j || j.clubeId !== meuId) return { ok: false, texto: "Esse jogador não é do seu clube." };
  if (j.emprestimo) return { ok: false, texto: `${j.nome} está emprestado: não dá para vender.` };
  const trava = travadoPelaBase(estado, j);
  if (trava) return { ok: false, texto: trava };
  j.aVenda = true;
  const pendente = estado.mensagens.find((m) => m.proposta?.jogadorId === j.id && !m.proposta.resolvida);
  if (pendente) return { ok: true, texto: `${j.nome} foi colocado à venda. Já há uma proposta por ele em Meus à venda.` };
  const rng = rngPara(estado.semente, `leilao/${estado.data}/${j.id}`);
  const base = valorMercado(j);
  // Os elencos numa passada só (nada de elencoDe dentro do laço dos clubes).
  const elencos = new Map<string, Jogador[]>();
  for (const x of Object.values(estado.jogadores)) {
    if (!x.clubeId) continue;
    const lista = elencos.get(x.clubeId);
    if (lista) lista.push(x); else elencos.set(x.clubeId, [x]);
  }
  const candidatos = Object.values(estado.clubes).filter((c) => {
    if (c.id === meuId || c.serie === "selecao" || c.leve || c.caixa < base * LEILAO.minimo * 1.1) return false;
    const elenco = elencos.get(c.id) ?? [];
    if (elenco.length < 11 || elenco.length >= ELENCO_MAXIMO - 1) return false;
    const forca = forcaDoTime(elenco);
    return j.forca >= forca - 6 && j.forca <= forca + 12;
  }).sort((a, b) => (a.id < b.id ? -1 : 1));
  const lances = rng.embaralhar(candidatos).slice(0, LEILAO.clubes).map((c) => ({
    clube: c,
    valor: Math.floor(Math.min(base * rng.real(LEILAO.minimo, LEILAO.maximo), c.caixa / 1.1) / 10_000) * 10_000,
  })).filter((l) => l.valor > 0).sort((a, b) => b.valor - a.valor);
  if (!lances.length) return { ok: true, texto: `${j.nome} foi colocado à venda. Nenhum clube deu lance agora; as propostas podem chegar nos próximos dias.` };
  const { clube, valor } = lances[0];
  const outros = lances.length - 1;
  enviarMensagem(estado, {
    tipo: "proposta",
    titulo: `Leilão de ${j.nome}`,
    texto: `Leilão: ${lances.length === 1 ? "um clube deu lance" : `${lances.length} clubes deram lance`}. ${comArtigo("O", clube)} deu o maior, ${formatarDinheiro(valor)} por ${j.nome}.`,
    proposta: { jogadorId: j.id, clubeId: clube.id, valor, validaAte: somarDias(estado.data, 5), leilao: true },
  });
  return {
    ok: true,
    texto: `${j.nome} foi colocado à venda. Leilão: ${comArtigo("o", clube)} deu o maior lance, ${formatarDinheiro(valor)}${outros ? ` (mais ${outros} ${outros === 1 ? "clube" : "clubes"} disputaram)` : ""}.`,
  };
}

/** Tira o jogador da venda; o lance do leilão por ele (R154) sai junto. As propostas que chegaram sem leilão ficam. */
export function tirarDaVenda(estado: EstadoJogo, jogadorId: number) {
  const j = estado.jogadores[jogadorId];
  if (!j) return;
  j.aVenda = false;
  for (const m of estado.mensagens) if (m.proposta?.jogadorId === j.id && m.proposta.leilao && !m.proposta.resolvida) m.proposta.resolvida = "retirada";
}

/** As propostas que estão valendo por jogadores que ainda são do usuário (o aviso no Mercado, R63). */
export function propostasPendentes(estado: EstadoJogo): Mensagem[] {
  const meuId = estado.tecnico.clubeId;
  return estado.mensagens.filter((m) => m.proposta && !m.proposta.resolvida && estado.jogadores[m.proposta.jogadorId]?.clubeId === meuId);
}

export function responderProposta(estado: EstadoJogo, mensagemId: number, aceitar: boolean): ResultadoNegocio {
  const m = estado.mensagens.find((x) => x.id === mensagemId);
  const p = m?.proposta;
  if (!p || p.resolvida) return { ok: false, texto: "Essa proposta não está mais valendo." };
  const j = estado.jogadores[p.jogadorId];
  if (!aceitar) { p.resolvida = "recusada"; return { ok: true, texto: "Proposta recusada." }; }
  if (j.clubeId !== estado.tecnico.clubeId) { p.resolvida = "expirada"; return { ok: false, texto: "O jogador não está mais no seu clube." }; }
  if (!podeSair(estado, j)) return { ok: false, texto: "Não dá para vender: o elenco ficaria abaixo do mínimo na posição." };
  const trava = travadoPelaBase(estado, j);
  if (trava) return { ok: false, texto: trava };
  const comprador = estado.clubes[p.clubeId];
  if (comprador.caixa < p.valor) { p.resolvida = "expirada"; return { ok: false, texto: `${comArtigo("O", comprador)} não tem mais dinheiro para o negócio.` }; }
  transferir(estado, j, comprador.id, p.valor, estado.data);
  p.resolvida = "aceita";
  return { ok: true, texto: `${j.nome} foi vendido ${comArtigo("ao", comprador)} por R$ ${p.valor.toLocaleString("pt-BR")}.` };
}

/**
 * Até quanto o comprador topa pagar: entre 5% e 40% acima da primeira oferta (sorteado por proposta)
 * e nunca mais do que tem em caixa. O usuário não vê esse número.
 */
export function limiteDaProposta(estado: EstadoJogo, m: Mensagem): number {
  const p = m.proposta!;
  const inicial = p.inicial ?? p.valor;
  const fator = rngPara(estado.semente, `limite-proposta/${m.id}`).real(1.05, 1.4);
  return Math.max(p.valor, Math.min(inicial * fator, estado.clubes[p.clubeId]?.caixa ?? 0));
}

const reais = (v: number) => `R$ ${v.toLocaleString("pt-BR")}`;

/**
 * O usuário pede mais do que a proposta. Até o limite do comprador, a venda sai pelo valor pedido.
 * Um pouco acima (até 25%), na primeira vez, o comprador melhora a oferta até perto da metade do
 * caminho; acima disso, ou insistindo acima do limite, ele desiste.
 */
export function pedirMais(estado: EstadoJogo, mensagemId: number, pedido: number): ResultadoNegocio {
  const m = estado.mensagens.find((x) => x.id === mensagemId);
  const p = m?.proposta;
  if (!m || !p || p.resolvida) return { ok: false, texto: "Essa proposta não está mais valendo." };
  const j = estado.jogadores[p.jogadorId];
  if (j?.clubeId !== estado.tecnico.clubeId) { p.resolvida = "expirada"; return { ok: false, texto: "O jogador não está mais no seu clube." }; }
  if (pedido <= p.valor) return { ok: false, texto: "Peça mais do que a oferta." };
  if (!podeSair(estado, j)) return { ok: false, texto: "Não dá para vender: o elenco ficaria abaixo do mínimo na posição." };
  const trava = travadoPelaBase(estado, j);
  if (trava) return { ok: false, texto: trava };
  const comprador = estado.clubes[p.clubeId];
  const limite = limiteDaProposta(estado, m);
  p.inicial ??= p.valor;
  p.pedidos = (p.pedidos ?? 0) + 1;
  if (pedido <= limite) {
    transferir(estado, j, comprador.id, pedido, estado.data);
    p.valor = pedido;
    p.resolvida = "aceita";
    m.texto = `${comArtigo("O", comprador)} pagou ${reais(pedido)} por ${j.nome}, o valor que você pediu.`;
    return { ok: true, texto: `${comArtigo("O", comprador)} aceitou pagar ${reais(pedido)}. ${j.nome} foi vendido.` };
  }
  if (p.pedidos === 1 && pedido <= limite * 1.25) {
    const nova = Math.floor((p.valor + (limite - p.valor) / 2) / 10_000) * 10_000;
    if (nova <= p.valor) return { ok: true, texto: `${comArtigo("O", comprador)} não paga mais que ${reais(p.valor)}.` };
    p.valor = nova;
    m.texto = `${comArtigo("O", comprador)} subiu a oferta para ${reais(nova)} por ${j.nome}.`;
    return { ok: true, texto: `${comArtigo("O", comprador)} não paga ${reais(pedido)}, mas subiu a oferta para ${reais(nova)}.` };
  }
  p.resolvida = "retirada";
  m.texto = `${comArtigo("O", comprador)} achou caro demais e desistiu de ${j.nome}.`;
  return { ok: true, texto: `${comArtigo("O", comprador)} achou caro demais e desistiu da proposta.` };
}

/** Janela de transferências: cada clube da IA tenta reforçar a posição mais fraca. */
export function transferenciasDaIa(estado: EstadoJogo, chave: string): string[] {
  const rng = rngPara(estado.semente, `janela/${chave}`);
  const data = estado.data;
  const noticias: string[] = [];
  const clubes = rng.embaralhar(Object.values(estado.clubes).filter((c) => dasSeries(c) && c.id !== estado.tecnico.clubeId));
  const contagem = contarElencos(estado);
  const estrangeiros = new Map<string, number>();
  for (const j of Object.values(estado.jogadores)) {
    const c = j.clubeId ? estado.clubes[j.clubeId] : undefined;
    if (c && dasSeries(c) && contaComoEstrangeiro(c, j.nacionalidade)) estrangeiros.set(c.id, (estrangeiros.get(c.id) ?? 0) + 1);
  }
  for (const clube of clubes) {
    if (!rng.chance(0.3)) continue;
    const elenco = elencoDe(estado, clube.id);
    if (elenco.length >= ELENCO_MAXIMO - 1) continue;
    const forca = forcaDoTime(elenco);
    // Posição em que o melhor jogador está mais abaixo da força do time.
    const posicoes: Posicao[] = ["G", "L", "Z", "M", "A"];
    const carencia = posicoes
      .map((pos) => {
        const naPos = elenco.filter((j) => j.posicao === pos).sort((a, b) => b.forca - a.forca);
        const titulares = pos === "M" ? 4 : pos === "G" ? 1 : 2;
        const ultimoTitular = naPos[titulares - 1]?.forca ?? 0;
        return { pos, falta: forca - ultimoTitular };
      })
      .sort((a, b) => b.falta - a.falta)[0];
    if (carencia.falta < 3) continue;
    const orcamento = clube.caixa * 0.35;
    const alvos = Object.values(estado.jogadores).filter((j) => {
      if (j.posicao !== carencia.pos || j.clubeId === clube.id || j.clubeId === estado.tecnico.clubeId || j.emprestimo) return false;
      // Quem joga fora dos clubes do jogo (ligado à seleção) não está no mercado.
      if (j.clubeId?.startsWith("sel-")) return false;
      if (j.forca < forca - 3 || j.forca > forca + 8 || j.idade > 32) return false;
      if (motivoDosEstrangeiros(estado, clube, j.nacionalidade, estrangeiros.get(clube.id) ?? 0)) return false;
      return precoPedido(estado, j) <= orcamento && podeSair(estado, j, contagem);
    });
    if (!alvos.length) continue;
    const alvo = rng.escolherPeso(alvos, (j) => j.forca - forca + 6);
    const valor = precoPedido(estado, alvo);
    const origem = alvo.clubeId ? estado.clubes[alvo.clubeId] : null;
    if (alvo.clubeId) mudarContagem(contagem, alvo.clubeId, alvo.posicao, -1);
    mudarContagem(contagem, clube.id, alvo.posicao, 1);
    if (contaComoEstrangeiro(clube, alvo.nacionalidade)) estrangeiros.set(clube.id, (estrangeiros.get(clube.id) ?? 0) + 1);
    if (origem && contaComoEstrangeiro(origem, alvo.nacionalidade) && estrangeiros.has(origem.id)) estrangeiros.set(origem.id, estrangeiros.get(origem.id)! - 1);
    transferir(estado, alvo, clube.id, valor, data);
    if (valor > 0 && origem) noticias.push(`${alvo.nome} troca ${comArtigo("o", origem)} ${comArtigo("pelo", clube)} (R$ ${(valor / 1_000_000).toFixed(1).replace(".", ",")} mi).`);
  }
  return noticias;
}

/** Mantém uma lista de jogadores livres no mercado. */
export function completarLivres(estado: EstadoJogo, chave: string, quantidade = 45) {
  const rng = rngPara(estado.semente, `livres/${chave}`);
  const atuais = livres(estado);
  for (let i = atuais.length; i < quantidade; i++) {
    const id = estado.proximoIdJogador++;
    estado.jogadores[id] = gerarLivre(rng, id, 30, 66);
  }
}
