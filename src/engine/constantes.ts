// Números que regulam o jogo. Ajuste aqui e confira o efeito com `npm run sim`.
import type { Estilo, FaseCopa, Posicao, SerieId } from "./tipos";

export const TEMPORADA_INICIAL = 2026;

// ---- partida ---------------------------------------------------------------
/** Chance de acontecer algo relevante a cada minuto. */
export const CHANCE_EVENTO = 0.15;
/** Pesos dos tipos de lance quando algo acontece. */
export const PESO_LANCE = { chance: 50, escanteio: 18, falta: 32 };
/** Conversão máxima de uma chance em gol (multiplica a disputa ataque × defesa). */
export const CONVERSAO = 0.52;
/** Expoente que amplia a diferença de força nas disputas (1 = proporcional). */
export const EXPOENTE_DISPUTA = 3.8;
/** Expoente da disputa pelo meio-campo: quem fica com a bola no lance do minuto. */
export const EXPOENTE_POSSE = 5;

/**
 * Simulação rápida (rapida.ts) dos campeonatos que o usuário só acompanha: média de gols de cada time, vantagem de jogar
 * em casa e peso de cada ponto de força de diferença. Ajustados para dar os números da simulação completa nas ligas de
 * fora (nov/2026: ~2,25 gols por jogo, mandante vence ~43%, ~29% de empates).
 */
export const RAPIDA = { gols: 1.11, mando: 0.13, inclinacao: 0.05 };
/** Vantagem do mandante, multiplicando a força de cada setor. */
export const MANDO = { ataque: 1.05, meio: 1.03, defesa: 1.035 };
export const PROB_CABECEIO_ESCANTEIO = 0.28;
export const PROB_PENALTI_FALTA = 0.06;
export const PROB_AMARELO_FALTA = 0.6;
export const PROB_VERMELHO_FALTA = 0.008;
export const CONVERSAO_PENALTI = 0.76;
export const PROB_ASSISTENCIA = 0.7;
/**
 * Chance de lesão por partida inteira (R197, pedido do usuário, 20/dez/2026): a de contato (pancada, entorse, joelho, LCA) não
 * depende do cansaço; a muscular vale `muscular` para quem está inteiro e é multiplicada pela energia do momento
 * (`MULTIPLICADOR_MUSCULAR`), pela volta de lesão muscular (`recaida`) e pela idade (31+). Descansado: ~1,3% por jogo (antes 1,6%
 * para todos); cansado, 3 a 4 vezes isso.
 */
export const LESAO_POR_JOGO = { contato: 0.006, muscular: 0.005, recaida: 2, veterano: 1.25, idadeVeterano: 31 };
/** Energia do momento → quanto a chance de lesão muscular sobe (o primeiro par cuja energia mínima o jogador alcança). */
export const MULTIPLICADOR_MUSCULAR: [number, number][] = [[75, 1], [55, 2.5], [40, 5], [0, 8]];
/** Risco de lesão antes do jogo (R197): energia abaixo de `medio` conta 1 ponto, abaixo de `alto` 2; recaída +1; 31+ anos +0,5. */
export const RISCO_DE_LESAO = { medio: 75, alto: 55, diasDeRecaida: 14 };
/**
 * Tipos de lesão com o tempo de verdade (R197; Ekstrand 2012 nas lesões da coxa por grau: 8, 17, 22 e 73 dias; LCA mediana de 222
 * dias no Campeonato Alemão; ~0,43 LCA por clube por temporada nos clubes de elite da Europa). `peso` sorteia o tipo entre os do
 * mesmo grupo (muscular ou contato); nas musculares, por risco (leve, médio, alto).
 */
export const LESOES = {
  desconforto: { nome: "Desconforto muscular", muscular: true, dias: [5, 10], peso: [20, 13, 8] },
  estiramento: { nome: "Estiramento muscular", muscular: true, dias: [10, 24], peso: [55, 55, 47] },
  "muscular-moderada": { nome: "Lesão muscular moderada", muscular: true, dias: [15, 35], peso: [23, 28, 37] },
  ruptura: { nome: "Ruptura muscular", muscular: true, dias: [42, 98], peso: [2, 4, 8] },
  pancada: { nome: "Pancada", muscular: false, dias: [2, 7], peso: [42, 42, 42] },
  entorse: { nome: "Entorse no tornozelo", muscular: false, dias: [7, 28], peso: [27, 27, 27] },
  colateral: { nome: "Lesão no ligamento do lado do joelho", muscular: false, dias: [28, 56], peso: [11, 11, 11] },
  menisco: { nome: "Lesão no menisco", muscular: false, dias: [42, 84], peso: [6, 6, 6] },
  fratura: { nome: "Fratura no pé", muscular: false, dias: [56, 90], peso: [4, 4, 4] },
  lca: { nome: "Ruptura do ligamento cruzado (LCA)", muscular: false, dias: [180, 270], peso: [9, 9, 9] },
  aquiles: { nome: "Ruptura do tendão de Aquiles", muscular: false, dias: [200, 270], peso: [1, 1, 1] },
} satisfies Record<string, { nome: string; muscular: boolean; dias: [number, number]; peso: [number, number, number] }>;
/** Onde foi a lesão muscular (só para o texto). */
export const LOCAIS_MUSCULARES = ["na coxa", "na coxa", "na panturrilha", "na virilha", "na parte da frente da coxa"];
export const MAX_SUBSTITUICOES = 5;

/** Multiplicadores de cada estilo nos setores e no gasto de energia por minuto. */
export const ESTILOS: Record<Estilo, { nome: string; defesa: number; meio: number; ataque: number; energia: number }> = {
  // R197 ("Moderado"): ~40 de energia num jogo equilibrado, ~37 na posse (antes ~29) e ~52 no ataque total.
  equilibrado: { nome: "Equilibrado", defesa: 1.0, meio: 1.0, ataque: 1.0, energia: 0.44 },
  ofensivo: { nome: "Ofensivo", defesa: 0.92, meio: 1.0, ataque: 1.1, energia: 0.5 },
  defensivo: { nome: "Defensivo", defesa: 1.12, meio: 0.98, ataque: 0.86, energia: 0.4 },
  "contra-ataque": { nome: "Contra-ataque", defesa: 1.08, meio: 0.9, ataque: 1.0, energia: 0.42 },
  "ataque-total": { nome: "Ataque total", defesa: 0.82, meio: 1.0, ataque: 1.22, energia: 0.56 },
  posse: { nome: "Posse de bola", defesa: 1.0, meio: 1.12, ataque: 0.92, energia: 0.4 },
};
export const PRESSAO = { meio: 1.05, defesa: 1.02, energia: 1.18, faltas: 1.35 };

/**
 * Opções do R199 ("mais táticas, mais opções"): o que cada uma multiplica nos setores, no gasto de energia, nas
 * faltas e na quantidade de lances do jogo (`eventos`, a média dos dois times). "normal" não muda nada.
 */
type Efeito = { defesa?: number; meio?: number; ataque?: number; energia?: number; faltas?: number; eventos?: number };
export const EFEITO_LINHA: Record<"recuada" | "alta", Efeito> = {
  recuada: { defesa: 1.04, meio: 0.98, ataque: 0.98, energia: 0.95 },
  alta: { defesa: 0.96, meio: 1.04, ataque: 1.03, energia: 1.06 },
};
export const EFEITO_MARCACAO_RECUADA: Efeito = { defesa: 1.04, meio: 0.95, energia: 0.9, faltas: 0.8 };
export const EFEITO_RITMO: Record<"cadenciado" | "acelerado", Efeito> = {
  cadenciado: { meio: 1.03, ataque: 0.98, energia: 0.92, eventos: 0.94 },
  acelerado: { meio: 0.97, ataque: 1.04, energia: 1.1, eventos: 1.08 },
};
/** Bola longa pula o meio-campo (o peso do ataque muda em forca.ts). */
export const EFEITO_BOLA_LONGA: Efeito = { meio: 0.97 };
/** Laterais que apoiam correm mais. */
export const ENERGIA_LATERAL_APOIA = 1.1;
/** Escanteio na área: a chance de cabeceio sobe por jogador bom de cabeça (Z e A com CAB), até o teto. Curto: menos cabeceio e às vezes um chute. */
export const BOLA_PARADA = { porCabeceador: 0.06, teto: 1.3, curtaCabeceio: 0.75, curtaChute: 0.12 };
/** Táticas que se enfrentam (R199, parte 2): quanto cada regra de `confrontos` (taticas.ts) muda o setor. */
export const CONFRONTO = { forte: 0.06, medio: 0.04, fraco: 0.025, porVelocista: 0.03, maxVelocistas: 2 };

// ---- estatísticas da partida (só para mostrar: não mudam placar nem lances) ----------
/**
 * O que a tela de estatísticas soma a cada minuto além dos lances narrados: de 0 a `ataquesPorMinuto` ataques,
 * divididos pela posse de bola; a parte que vira ataque perigoso (base + peso × disputa ataque × defesa); e o
 * que um ataque perigoso sem lance vira: chute (no gol: base + peso × disputa) ou escanteio.
 */
export const ESTATISTICAS = {
  ataquesPorMinuto: 4,
  perigo: { base: 0.3, peso: 0.4 },
  chute: 0.17,
  noGol: { base: 0.12, peso: 0.2 },
  escanteio: 0.1,
  /** Quanto a posse de bola varia de um minuto para o outro (desvio). */
  variacaoPosse: 0.1,
};
/**
 * Aviso de pressão na partida, pelos ataques perigosos dos últimos `minutos`: liga quando o adversário tem pelo
 * menos `liga` e o triplo dos seus; desliga quando cai abaixo de `desliga` ou do dobro dos seus (não pisca).
 * Assim aparece em ~1 de 5 jogos entre times iguais e em ~4 de 5 contra um time bem mais forte.
 */
export const AVISO_PRESSAO = { minutos: 15, liga: 14, desliga: 10, proporcao: 3, proporcaoDesliga: 2 };

// ---- carreira do técnico ------------------------------------------------------
/**
 * Cargo: com a confiança da diretoria em `aviso` ou menos chega o recado de cargo em risco (um por mês); em
 * `demissao` ou menos, demissão depois de um jogo, se o técnico já tem `carenciaDias` no clube (e na virada, se
 * não cumpriu o objetivo). Com o computador no lugar do usuário: ~12% das temporadas, todas abaixo do objetivo.
 */
export const CARGO = { aviso: 35, demissao: 20, carenciaDias: 30 };
/** Reputação do técnico (0–100): muda na virada da temporada e na demissão; decide quem faz convite e proposta. */
export const REPUTACAO = { cumpriu: 4, naoCumpriu: -4, acesso: 6, titulo: 6, tituloA: 10, copa: 6, libertadores: 10, continental: 6, regional: 2, rebaixamento: -6, demissao: -6, minimo: 30, maximo: 99 };
/**
 * Convites (no meio da fase de liga e na virada, para quem vai bem): clubes da mesma série ou acima, com reputação
 * maior que a do clube atual + `folga` e até a do técnico + `alcance`. Valem `validadeDias` dias.
 */
export const CONVITES = { folga: 3, alcance: 10, validadeDias: 10, meioDaLiga: 1, virada: 2 };

// ---- contratos --------------------------------------------------------------------
/**
 * Contratos: no jogo novo terminam em uma das `anosIniciais` temporadas a partir da primeira (menos para os mais
 * velhos); reforço e renovação valem até `anos` temporadas a mais, conforme a idade. Para renovar o jogador pede
 * o salário de mercado (× titular, × promessa, × veterano) e não aceita ganhar menos do que ganha antes dos
 * `semCorteAte` anos (depois, até `corteVeterano` a menos). O aviso dos contratos terminando chega em `aviso` (mês-dia).
 */
export const CONTRATOS = { anosIniciais: 4, titular: 1.15, promessa: 1.1, veterano: 0.85, semCorteAte: 30, corteVeterano: 0.8, aviso: "09-01" };

// ---- empréstimos ------------------------------------------------------------------
/**
 * Empréstimo até o fim da temporada: quem recebe paga o salário (e, ao pegar emprestado, uma taxa de `taxa` × o
 * valor de mercado ao dono). Um clube aceita um jogador emprestado se a força dele for pelo menos a do time menos
 * `margemForca` (mais `margemJovem` para quem tem até 21 anos) e houver vaga no elenco; titulares não são emprestados.
 */
export const EMPRESTIMOS = { taxa: 0.1, margemForca: 8, margemJovem: 6 };

// ---- notas dos jogadores (só para mostrar: não mudam placar nem lances) ------------
/**
 * Nota de 0 a 10 de quem entrou em campo: parte de `base`, soma o resultado do time e os lances dele (gol, passe,
 * chute no gol, defesa do goleiro, cartão, pênalti...), gol sofrido e jogo sem sofrer gol (goleiro e defensores), a
 * força dele perto da média da partida (÷ `forca`) e uma variação do jogo (desvio `variacao`). Quem jogou menos que o
 * tempo de jogo até ali (no máximo `minutosCheios`) fica mais perto da base. Melhor em campo: maior nota com pelo menos
 * `minutosMelhor` minutos.
 */
export const NOTAS = {
  base: 6.6, vitoria: 0.2, derrota: -0.2, gol: 1.0, golDePenalti: 0.7, passe: 0.6, chuteNoGol: 0.25, chuteFora: 0.05,
  defesa: 0.35, penaltiDefendido: 1.0, golSofridoGoleiro: -0.35, golSofridoDefensor: -0.15, semSofrerGoleiro: 0.6,
  semSofrerDefensor: 0.4, amarelo: -0.3, vermelho: -1.5, penaltiPerdido: -0.8, penaltiCometido: -0.6,
  forca: 25, variacao: 0.3, minutosCheios: 60, minutosMelhor: 30,
};

// ---- energia e recuperação --------------------------------------------------
/** R197: 7 por dia (antes 9): quem joga quarta e domingo sem descanso vai caindo; uma semana de folga deixa inteiro. */
export const RECUPERACAO_POR_DIA = 7;

/** Venda rápida (leilão, R154): até `clubes` dão lance, cada um entre `minimo` e `maximo` do valor de mercado. */
export const LEILAO = { clubes: 4, minimo: 0.8, maximo: 1.15 };

// ---- evolução da força (R152) ---------------------------------------------------------------
/** Ninguém passa disso (jogadores de verdade, criados, da base e de saves antigos). */
export const FORCA_MAXIMA = 99;
/**
 * Evolução depois dos 80 (pedido do usuário, nov/2026: o 99 "muito difícil", os jovens chegando a 90 num meio-termo).
 * De 80 a 89 o ganho da idade vale `fator80` (quem jogou menos de `jogosParaEvoluir`, `fator80JogandoPouco`). De 90 a 94
 * sobe 1 ponto com a chance da temporada boa ou excelente; de 95 a 99, só com temporada excelente, `chance95` mais
 * `chance95PorSeguida` por excelente seguida antes dela (até `chance95Maxima`). Acima de `idadeMaximaNoTopo` não sobe mais.
 * `temporada`: o que faz a temporada ser boa ou excelente (`nivelDaTemporada`, temporada.ts). Sem nota (simulação rápida),
 * a nota não entra e os pontos pedidos caem `semNota`.
 */
export const EVOLUCAO = {
  jogosParaEvoluir: 20, fator80: 0.8, fator80JogandoPouco: 0.5,
  chance90Boa: 0.4, chance90Excelente: 0.8, chance95: 0.35, chance95PorSeguida: 0.15, chance95Maxima: 0.8,
  idadeMaximaNoTopo: 29,
  temporada: {
    jogosMinimos: 25, jogosMuitos: 30, lesaoLonga: 25, avaliadosMinimos: 10, notaBoa: 7.0, notaExcelente: 7.4,
    /** Gols + meio passe por jogo (atacante) e gols + passes por jogo (meia): [boa, excelente]. */
    producaoAtacante: [0.4, 0.55] as const, producaoMeia: [0.25, 0.45] as const,
    /** Jogos sem sofrer gol por jogo (goleiro, zagueiro e lateral): [boa, excelente]. */
    semSofrer: [0.3, 0.42] as const,
    defesasPorJogo: 3,
    pontosBoa: 3, pontosExcelente: 5, semNota: { pontosBoa: 2, pontosExcelente: 3 },
  },
};

// ---- elenco -----------------------------------------------------------------
export const ELENCO_MAXIMO = 32;
/** Mínimo por posição: abaixo disso o clube não vende nem dispensa. */
export const MINIMO_POSICAO: Record<Posicao, number> = { G: 2, L: 2, Z: 3, M: 4, A: 2 };

// ---- dinheiro -----------------------------------------------------------------
export const PRECO_REFERENCIA: Record<SerieId, number> = { A: 60, B: 35, C: 25 };
export const COTA_TV_RODADA: Record<SerieId, number> = { A: 350_000, B: 120_000, C: 70_000 };
/**
 * Cota de TV por jogo do estadual, para os clubes das Séries A, B e C (os estaduais, de janeiro a março, somam dois
 * meses de salário à temporada).
 */
export const COTA_TV_ESTADUAL: Record<SerieId, number> = { A: 250_000, B: 160_000, C: 70_000 };
/**
 * Direitos de TV por mês dos clubes da Europa (só o do usuário tem contas): valor da liga × (reputação/100)³. A base
 * de cada liga é a folha salarial típica dela (a mediana de folha ÷ (reputação/100)³ no jogo novo), para o clube
 * empatar as contas com a bilheteria e o patrocínio por cima; os grandes ganham muito mais que os pequenos.
 */
export const TV_EUROPA_MES: Record<string, number> = {
  EN: 21_500_000, ES: 11_500_000, IT: 14_000_000, DE: 12_500_000, FR: 12_500_000, PT: 8_000_000, NL: 7_000_000,
  // 2ª divisão (nov/2026): bem menos, como lá; os pequenos recebem pelo menos 35% da base (`TV_PISO_SEGUNDA`).
  EN2: 9_000_000, ES2: 3_500_000, IT2: 3_500_000, DE2: 4_500_000, FR2: 3_500_000, PT2: 2_200_000, NL2: 1_600_000,
  // Outros países (só a 1ª divisão): a folha típica de cada liga.
  TR: 9_000_000, RU: 7_000_000, BE: 5_000_000, AT: 3_000_000, CH: 3_500_000, DK: 3_000_000, GR: 4_000_000, HR: 2_000_000,
  NO: 2_000_000, PL: 2_500_000, RO: 2_000_000, XS: 4_000_000, SE: 2_000_000, RS: 2_000_000, CZ: 2_500_000, UA: 2_500_000,
  EN3: 2_500_000, ES3: 900_000, IT3: 900_000, DE3: 1_400_000, FR3: 900_000, PT3: 500_000, NL3: 400_000,
  // Ásia (nov/2026): o mesmo cálculo, pela folha típica de cada liga.
  SA: 9_000_000, JP: 3_500_000, KR: 2_500_000, AU: 1_500_000,
  QA: 4_000_000, AE: 4_000_000, CN: 3_000_000, EG: 1_500_000, MA: 1_500_000, IR: 1_200_000, ZA: 1_500_000, DZ: 1_000_000,
  TN: 1_000_000, UZ: 800_000, IQ: 700_000, TH: 900_000, ID: 800_000, IN: 900_000, MY: 600_000, VN: 500_000, KW: 600_000,
  JO: 400_000, BH: 400_000, TZ: 400_000, NG: 300_000, GH: 300_000, AO: 400_000, ZM: 250_000, KE: 250_000,
  // O resto da Europa e a Nova Zelândia (parte 4, nov/2026), pela folha típica de cada liga no jogo novo (a mediana de
  // folha ÷ (reputação/100)³): na 1ª divisão, a folha inteira (os grandes fecham o ano perto do zero, os pequenos sobram
  // um pouco); na 2ª, 55% dela, porque os pequenos recebem o piso de `TV_PISO_SEGUNDA`.
  TR2: 3_800_000, RU2: 4_000_000, BE2: 3_900_000, GR2: 2_900_000, XS2: 2_500_000, AT2: 2_800_000, CH2: 3_000_000,
  DK2: 2_900_000, PL2: 2_200_000, CZ2: 2_200_000, NO2: 2_300_000, SE2: 2_900_000, UA2: 2_700_000, HR2: 3_000_000,
  RO2: 2_700_000, RS2: 3_200_000,
  HU: 7_200_000, IL: 6_700_000, CY: 6_400_000, SK: 6_300_000, SI: 5_900_000, BG: 5_400_000, KZ: 5_700_000, AZ: 6_500_000,
  BA: 6_100_000, IE: 5_200_000, FI: 5_400_000, BY: 5_700_000, GE: 5_000_000, AM: 5_100_000, AL: 4_900_000, IS: 4_800_000,
  LV: 5_500_000, XN: 5_000_000, MD: 4_200_000, XK: 5_200_000, ME: 5_600_000, MK: 5_100_000, LT: 4_900_000, EE: 4_800_000,
  XW: 4_400_000, LU: 5_900_000, MT: 4_900_000, FO: 5_600_000, AD: 5_200_000, GI: 5_900_000, SM: 4_500_000, NZ: 4_600_000,
};
/** Na 2ª divisão da Europa, a TV paga a todos pelo menos esta fração da base da liga (senão os pequenos quebram). */
export const TV_PISO_SEGUNDA = 0.35;
export const PATROCINIO_MES: Record<SerieId, number> = { A: 1_200_000, B: 350_000, C: 150_000 };
/** Patrocínio da Série D, como fração do da Série C. */
export const PATROCINIO_SERIE_D = 0.6;
export const MANUTENCAO_POR_LUGAR = 4;
/**
 * Folha cara (R138, pedido do usuário, nov/2026: com livres bons um time da Série C ganhava tudo e juntava dinheiro).
 * Encargos (impostos e direitos) sobre a folha do clube do usuário, todo mês: os clubes do computador ficam como antes.
 */
export const ENCARGOS_FOLHA = 0.3;
/** Luvas do jogador livre: meses do salário novo pagos na assinatura. */
export const LUVAS_MESES = 6;
/** A diretoria só aprova contratar se a folha com os encargos couber nesta parte da receita do mês (estimada). */
export const LIMITE_FOLHA_RECEITA = 0.75;
/** Clube grande, com a folha acima da receita do mês: a diretoria aprova até esta folga sobre a folha de quando o técnico chegou. */
export const FOLGA_FOLHA_INICIAL = 0.1;
/** Para a estimativa da receita do mês: rodadas de liga por mês e jogos em casa por mês. */
export const RODADAS_POR_MES = 4;
export const JOGOS_EM_CASA_POR_MES = 2;
/** Público potencial por ponto de torcida (antes do preço e da capacidade). */
export const PUBLICO_POR_TORCIDA = 550;
/** Premiação por posição final (1º leva o primeiro valor, o último leva o último). */
export const PREMIACAO: Record<SerieId, { primeiro: number; ultimo: number }> = {
  A: { primeiro: 30_000_000, ultimo: 3_000_000 },
  B: { primeiro: 5_000_000, ultimo: 500_000 },
  C: { primeiro: 1_500_000, ultimo: 150_000 },
};

/**
 * Copa do Brasil: cota por fase disputada, com os valores da CBF em 2026 multiplicados por
 * ESCALA_COPA (a economia do jogo é menor que a de verdade). Até a 4ª fase, [Série B, demais].
 */
export const ESCALA_COPA = 0.5;
export const COTA_COPA: Record<Exclude<FaseCopa, "final">, [serieB: number, demais: number]> = {
  fase1: [400_000, 400_000],
  fase2: [1_380_000, 830_000],
  fase3: [1_530_000, 950_000],
  fase4: [1_680_000, 1_070_000],
  fase5: [2_000_000, 2_000_000],
  oitavas: [3_000_000, 3_000_000],
  quartas: [4_000_000, 4_000_000],
  semi: [9_000_000, 9_000_000],
};
export const PREMIO_FINAL_COPA = { campeao: 78_000_000, vice: 34_000_000 };

// ---- calendário -------------------------------------------------------------
/** Semanas (contando a partir de 0) que têm rodada no meio de semana. */
export const SEMANAS_COM_MEIO_DE_SEMANA = [5, 10, 15, 20, 25];
export const SABADOS_POR_TEMPORADA = 35;
/**
 * Série C (R182, regulamento da CBF): 24 clubes em 2027 e 28 em 2028. Cresce `crescimento` clubes por ano (a Série D sobe
 * 2 + 4) até `tamanhoFinal`; depois a D sobe só os 2 que repõem os `caem` rebaixados.
 */
export const SERIE_C = { tamanhoFinal: 28, crescimento: 4, caem: 2 };

/**
 * Base do clube do usuário (R194, pedido de 20/dez/2026). Os jovens ficam fora do elenco até subirem; o teto de cada um é a
 * média dos 18 melhores do elenco quando ele chega (as estrelas mexem um pouco); a joia rara chega à média dos 11 melhores.
 */
export const BASE = {
  vagas: 8,
  iniciais: 3,
  /** Quantos chegam em cada virada (até encher as vagas). */
  chegam: [2, 4] as [number, number],
  /** Com essa idade o jovem deixa a base: sobe sozinho (se houver vaga no elenco) ou sai. */
  idadeDeSair: 19,
  /** Pontos de força por mês em cada treino (sem, leve, normal, intenso) e o custo, em salários de um jogador do teto. */
  ganho: [0, 1, 2, 3],
  custo: [0, 0.4, 0.8, 1.5],
  maxIntenso: 2,
  /** Ajuste do teto pelas estrelas (1 a 5) e chance de joia. */
  ajusteEstrelas: [-3, -2, -1, 1, 2],
  chanceJoia: [0.03, 0.04, 0.05, 0.065, 0.08],
  /** Quanto abaixo do teto o jovem chega (a joia chega mais perto). */
  abaixo: [10, 18] as [number, number],
  abaixoJoia: [4, 8] as [number, number],
  /** Ao subir: contrato, salário de jovem, luvas e a folga sorteada acima do teto para crescer jogando. */
  anosDeContrato: 3,
  salarioJovem: 0.6,
  luvasSalarios: 2,
  folga: [8, 15] as [number, number],
  /** Quem sobe só pode ser vendido depois desse tempo no profissional (senão a base vira fábrica de dinheiro). */
  diasSemVenda: 365,
} as const;

/** Multa da dispensa (R194): metade dos salários que faltam no contrato, entre 1 e 12 salários. */
export const MULTA_DISPENSA = { fracao: 0.5, minimo: 1, maximo: 12 } as const;
