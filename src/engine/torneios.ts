// Série D, estaduais e ligas dos outros países da Conmebol: quem joga, os jogos, as fases e os campeões.
//
// - Série D: grupos regionais de 6 em turno e returno (os 4 melhores passam) e mata-mata em ida e volta, com a volta
//   na casa da melhor campanha e pênaltis se empatar no agregado. Sobem para a Série C os dois finalistas (tantos
//   quantos a Série C rebaixa). Domingos, a partir da semana 0 (abril).
// - Estaduais: no começo do ano, aos domingos antes das séries, no máximo 11 datas (como em 2026). Até 6 clubes:
//   turno e returno e final; de 7 a 10: turno único, semifinal e final; 11 ou mais: dois grupos em turno único,
//   quartas, semifinal e final. Mata-mata em jogo único na casa da melhor campanha, com pênaltis se empatar.
// - Ligas de fora: pontos corridos, em turno e returno quando cabe nos domingos da temporada (até 18 clubes) e em
//   turno único nas maiores; as da Europa sempre em turno e returno, de janeiro em diante. O campeão é o primeiro.
import { cruzaOAno, cicloDoPais, ligaCruzaOAno, periodoDaLiga } from "./ciclos";
import { comArtigo, concorda } from "./artigos";
import { depoisDaCopa, inicioDaTemporada, naJanelaDaCopa, rodadasForaDaCopa, somarDias, turnoEReturno, turnoUnico, type Confronto } from "./calendario";
import { chavesDaFase, classificacao, vencedorDaChave, type LinhaTabela } from "./competicoes";
import { hashTexto, rngPara } from "./rng";
import { SERIE_C } from "./constantes";
import { anoDeCopa, competicoesDaSelecao, datasDaJanela } from "./selecoes";
import type { Clube, Competicao, EstadoJogo, EstadoTorneio, IdTorneio, Partida } from "./tipos";

export const NOME_ESTADUAL: Record<string, string> = {
  AC: "Acriano", AL: "Alagoano", AP: "Amapaense", AM: "Amazonense", BA: "Baiano", CE: "Cearense", DF: "Brasiliense",
  ES: "Capixaba", GO: "Goiano", MA: "Maranhense", MT: "Mato-Grossense", MS: "Sul-Mato-Grossense", MG: "Mineiro",
  PA: "Paraense", PB: "Paraibano", PR: "Paranaense", PE: "Pernambucano", PI: "Piauiense", RJ: "Carioca", RN: "Potiguar",
  RS: "Gaúcho", RO: "Rondoniense", RR: "Roraimense", SC: "Catarinense", SP: "Paulista", SE: "Sergipano", TO: "Tocantinense",
};

/** Região do país na América (para agrupar nas telas). */
export type Regiao = "sul" | "norte" | "central" | "caribe" | "europa" | "asia" | "africa" | "oceania";
export const NOME_REGIAO: Record<Regiao, string> = {
  sul: "América do Sul", norte: "América do Norte", central: "América Central", caribe: "Caribe", europa: "Europa", asia: "Ásia", africa: "África",
  oceania: "Oceania",
};

/**
 * Os outros países da América: nome do país, do campeonato (em português), a nacionalidade dos jogadores (código de 3
 * letras) e a região. Conmebol desde nov/2026; a Concacaf (América do Norte, Central e Caribe) também, a pedido de
 * "traga tudo que tem da América".
 */
export const PAISES: Record<string, { pais: string; liga: string; nacionalidade: string; regiao: Regiao }> = {
  AR: { pais: "Argentina", liga: "Campeonato Argentino", nacionalidade: "ARG", regiao: "sul" },
  BO: { pais: "Bolívia", liga: "Campeonato Boliviano", nacionalidade: "BOL", regiao: "sul" },
  CL: { pais: "Chile", liga: "Campeonato Chileno", nacionalidade: "CHI", regiao: "sul" },
  CO: { pais: "Colômbia", liga: "Campeonato Colombiano", nacionalidade: "COL", regiao: "sul" },
  EC: { pais: "Equador", liga: "Campeonato Equatoriano", nacionalidade: "EQU", regiao: "sul" },
  PY: { pais: "Paraguai", liga: "Campeonato Paraguaio", nacionalidade: "PAR", regiao: "sul" },
  PE: { pais: "Peru", liga: "Campeonato Peruano", nacionalidade: "PER", regiao: "sul" },
  UY: { pais: "Uruguai", liga: "Campeonato Uruguaio", nacionalidade: "URU", regiao: "sul" },
  VE: { pais: "Venezuela", liga: "Campeonato Venezuelano", nacionalidade: "VEN", regiao: "sul" },
  MX: { pais: "México", liga: "Campeonato Mexicano", nacionalidade: "MEX", regiao: "norte" },
  US: { pais: "Estados Unidos", liga: "MLS", nacionalidade: "EUA", regiao: "norte" },
  CA: { pais: "Canadá", liga: "Campeonato Canadense", nacionalidade: "CAN", regiao: "norte" },
  CR: { pais: "Costa Rica", liga: "Campeonato Costarriquenho", nacionalidade: "CRC", regiao: "central" },
  HN: { pais: "Honduras", liga: "Campeonato Hondurenho", nacionalidade: "HON", regiao: "central" },
  GT: { pais: "Guatemala", liga: "Campeonato Guatemalteco", nacionalidade: "GUA", regiao: "central" },
  SV: { pais: "El Salvador", liga: "Campeonato Salvadorenho", nacionalidade: "SLV", regiao: "central" },
  PA: { pais: "Panamá", liga: "Campeonato Panamenho", nacionalidade: "PAN", regiao: "central" },
  NI: { pais: "Nicarágua", liga: "Campeonato Nicaraguense", nacionalidade: "NCA", regiao: "central" },
  BZ: { pais: "Belize", liga: "Campeonato Belizenho", nacionalidade: "BLZ", regiao: "central" },
  JM: { pais: "Jamaica", liga: "Campeonato Jamaicano", nacionalidade: "JAM", regiao: "caribe" },
  TT: { pais: "Trinidad e Tobago", liga: "Campeonato Trinitino", nacionalidade: "TRI", regiao: "caribe" },
  HT: { pais: "Haiti", liga: "Campeonato Haitiano", nacionalidade: "HAI", regiao: "caribe" },
  DO: { pais: "República Dominicana", liga: "Campeonato Dominicano", nacionalidade: "DOM", regiao: "caribe" },
  CU: { pais: "Cuba", liga: "Campeonato Cubano", nacionalidade: "CUB", regiao: "caribe" },
  PR: { pais: "Porto Rico", liga: "Campeonato Porto-Riquenho", nacionalidade: "PUR", regiao: "caribe" },
  SR: { pais: "Suriname", liga: "Campeonato Surinamês", nacionalidade: "SUR", regiao: "caribe" },
  GY: { pais: "Guiana", liga: "Campeonato Guianense", nacionalidade: "GUY", regiao: "caribe" },
  CW: { pais: "Curaçao", liga: "Campeonato de Curaçao", nacionalidade: "CUW", regiao: "caribe" },
  AW: { pais: "Aruba", liga: "Campeonato Arubano", nacionalidade: "ARU", regiao: "caribe" },
  SX: { pais: "São Martinho (Países Baixos)", liga: "Campeonato de São Martinho", nacionalidade: "SXM", regiao: "caribe" },
  BQ: { pais: "Bonaire", liga: "Campeonato de Bonaire", nacionalidade: "BOE", regiao: "caribe" },
  MQ: { pais: "Martinica", liga: "Campeonato Martinicano", nacionalidade: "MTQ", regiao: "caribe" },
  GP: { pais: "Guadalupe", liga: "Campeonato de Guadalupe", nacionalidade: "GLP", regiao: "caribe" },
  GF: { pais: "Guiana Francesa", liga: "Campeonato da Guiana Francesa", nacionalidade: "GUF", regiao: "caribe" },
  MF: { pais: "São Martinho (França)", liga: "Campeonato de Saint-Martin", nacionalidade: "SMN", regiao: "caribe" },
  BB: { pais: "Barbados", liga: "Campeonato Barbadiano", nacionalidade: "BRB", regiao: "caribe" },
  BS: { pais: "Bahamas", liga: "Campeonato Bahamense", nacionalidade: "BAH", regiao: "caribe" },
  BM: { pais: "Bermudas", liga: "Campeonato Bermudense", nacionalidade: "BER", regiao: "caribe" },
  KY: { pais: "Ilhas Cayman", liga: "Campeonato das Ilhas Cayman", nacionalidade: "CAY", regiao: "caribe" },
  LC: { pais: "Santa Lúcia", liga: "Campeonato Santa-Lucense", nacionalidade: "LCA", regiao: "caribe" },
  GD: { pais: "Granada", liga: "Campeonato Granadino", nacionalidade: "GRN", regiao: "caribe" },
  VC: { pais: "São Vicente e Granadinas", liga: "Campeonato São-Vicentino", nacionalidade: "VIN", regiao: "caribe" },
  KN: { pais: "São Cristóvão e Névis", liga: "Campeonato de São Cristóvão e Névis", nacionalidade: "SKN", regiao: "caribe" },
  AG: { pais: "Antígua e Barbuda", liga: "Campeonato Antiguano", nacionalidade: "ATG", regiao: "caribe" },
  DM: { pais: "Dominica", liga: "Campeonato Dominiquense", nacionalidade: "DMA", regiao: "caribe" },
  MS: { pais: "Montserrat", liga: "Campeonato de Montserrat", nacionalidade: "MSR", regiao: "caribe" },
  AI: { pais: "Anguila", liga: "Campeonato de Anguila", nacionalidade: "AIA", regiao: "caribe" },
  VG: { pais: "Ilhas Virgens Britânicas", liga: "Campeonato das Ilhas Virgens Britânicas", nacionalidade: "VGB", regiao: "caribe" },
  VI: { pais: "Ilhas Virgens Americanas", liga: "Campeonato das Ilhas Virgens Americanas", nacionalidade: "VIR", regiao: "caribe" },
  TC: { pais: "Turks e Caicos", liga: "Campeonato de Turks e Caicos", nacionalidade: "TCA", regiao: "caribe" },
  // Europa (nov/2026): as primeiras divisões das 7 ligas principais ("Vamos fazer primeiro as 7 ligas principais").
  EN: { pais: "Inglaterra", liga: "Campeonato Inglês", nacionalidade: "ING", regiao: "europa" },
  ES: { pais: "Espanha", liga: "Campeonato Espanhol", nacionalidade: "ESP", regiao: "europa" },
  IT: { pais: "Itália", liga: "Campeonato Italiano", nacionalidade: "ITA", regiao: "europa" },
  DE: { pais: "Alemanha", liga: "Campeonato Alemão", nacionalidade: "ALE", regiao: "europa" },
  FR: { pais: "França", liga: "Campeonato Francês", nacionalidade: "FRA", regiao: "europa" },
  PT: { pais: "Portugal", liga: "Campeonato Português", nacionalidade: "POR", regiao: "europa" },
  NL: { pais: "Holanda", liga: "Campeonato Holandês", nacionalidade: "HOL", regiao: "europa" },
  // Outros 16 países da Europa (nov/2026, só a 1ª divisão); a Escócia é XS, como a seleção.
  AT: { pais: "Áustria", liga: "Campeonato Austríaco", nacionalidade: "AUT", regiao: "europa" },
  BE: { pais: "Bélgica", liga: "Campeonato Belga", nacionalidade: "BEL", regiao: "europa" },
  CH: { pais: "Suíça", liga: "Campeonato Suíço", nacionalidade: "SUI", regiao: "europa" },
  DK: { pais: "Dinamarca", liga: "Campeonato Dinamarquês", nacionalidade: "DIN", regiao: "europa" },
  GR: { pais: "Grécia", liga: "Campeonato Grego", nacionalidade: "GRE", regiao: "europa" },
  HR: { pais: "Croácia", liga: "Campeonato Croata", nacionalidade: "CRO", regiao: "europa" },
  NO: { pais: "Noruega", liga: "Campeonato Norueguês", nacionalidade: "NOR", regiao: "europa" },
  PL: { pais: "Polônia", liga: "Campeonato Polonês", nacionalidade: "POL", regiao: "europa" },
  RO: { pais: "Romênia", liga: "Campeonato Romeno", nacionalidade: "ROU", regiao: "europa" },
  RU: { pais: "Rússia", liga: "Campeonato Russo", nacionalidade: "RUS", regiao: "europa" },
  XS: { pais: "Escócia", liga: "Campeonato Escocês", nacionalidade: "ESC", regiao: "europa" },
  SE: { pais: "Suécia", liga: "Campeonato Sueco", nacionalidade: "SUE", regiao: "europa" },
  RS: { pais: "Sérvia", liga: "Campeonato Sérvio", nacionalidade: "SRB", regiao: "europa" },
  TR: { pais: "Turquia", liga: "Campeonato Turco", nacionalidade: "TUR", regiao: "europa" },
  CZ: { pais: "Tchéquia", liga: "Campeonato Tcheco", nacionalidade: "TCH", regiao: "europa" },
  UA: { pais: "Ucrânia", liga: "Campeonato Ucraniano", nacionalidade: "UCR", regiao: "europa" },
  // Ásia (projeto "jogo completo", nov/2026): a 1ª divisão, sem acesso nem queda. A Austrália tem dois clubes da Nova Zelândia.
  JP: { pais: "Japão", liga: "Campeonato Japonês", nacionalidade: "JAP", regiao: "asia" },
  KR: { pais: "Coreia do Sul", liga: "Campeonato Sul-Coreano", nacionalidade: "COR", regiao: "asia" },
  SA: { pais: "Arábia Saudita", liga: "Campeonato Saudita", nacionalidade: "SAU", regiao: "asia" },
  AU: { pais: "Austrália", liga: "Campeonato Australiano", nacionalidade: "AUS", regiao: "asia" },
  // África e o resto da Ásia (nov/2026): a 1ª divisão, sem acesso nem queda (data/mundo-2026, tools/mundo/montar.ts).
  EG: { pais: "Egito", liga: "Campeonato Egípcio", nacionalidade: "EGI", regiao: "africa" },
  MA: { pais: "Marrocos", liga: "Campeonato Marroquino", nacionalidade: "MAR", regiao: "africa" },
  DZ: { pais: "Argélia", liga: "Campeonato Argelino", nacionalidade: "ALG", regiao: "africa" },
  TN: { pais: "Tunísia", liga: "Campeonato Tunisiano", nacionalidade: "TUN", regiao: "africa" },
  ZA: { pais: "África do Sul", liga: "Campeonato Sul-Africano", nacionalidade: "RSA", regiao: "africa" },
  NG: { pais: "Nigéria", liga: "Campeonato Nigeriano", nacionalidade: "NGA", regiao: "africa" },
  GH: { pais: "Gana", liga: "Campeonato Ganês", nacionalidade: "GAN", regiao: "africa" },
  TZ: { pais: "Tanzânia", liga: "Campeonato Tanzaniano", nacionalidade: "TAN", regiao: "africa" },
  AO: { pais: "Angola", liga: "Campeonato Angolano", nacionalidade: "ANG", regiao: "africa" },
  ZM: { pais: "Zâmbia", liga: "Campeonato Zambiano", nacionalidade: "ZAM", regiao: "africa" },
  KE: { pais: "Quênia", liga: "Campeonato Queniano", nacionalidade: "KEN", regiao: "africa" },
  CN: { pais: "China", liga: "Campeonato Chinês", nacionalidade: "CHN", regiao: "asia" },
  IR: { pais: "Irã", liga: "Campeonato Iraniano", nacionalidade: "IRN", regiao: "asia" },
  QA: { pais: "Catar", liga: "Campeonato Catariano", nacionalidade: "QAT", regiao: "asia" },
  AE: { pais: "Emirados Árabes", liga: "Campeonato Emiradense", nacionalidade: "EAU", regiao: "asia" },
  UZ: { pais: "Uzbequistão", liga: "Campeonato Uzbeque", nacionalidade: "UZB", regiao: "asia" },
  IN: { pais: "Índia", liga: "Campeonato Indiano", nacionalidade: "IND", regiao: "asia" },
  TH: { pais: "Tailândia", liga: "Campeonato Tailandês", nacionalidade: "THA", regiao: "asia" },
  IQ: { pais: "Iraque", liga: "Campeonato Iraquiano", nacionalidade: "IRQ", regiao: "asia" },
  MY: { pais: "Malásia", liga: "Campeonato Malaio", nacionalidade: "MAS", regiao: "asia" },
  ID: { pais: "Indonésia", liga: "Campeonato Indonésio", nacionalidade: "IDN", regiao: "asia" },
  VN: { pais: "Vietnã", liga: "Campeonato Vietnamita", nacionalidade: "VIE", regiao: "asia" },
  JO: { pais: "Jordânia", liga: "Campeonato Jordaniano", nacionalidade: "JOR", regiao: "asia" },
  KW: { pais: "Kuwait", liga: "Campeonato Kuwaitiano", nacionalidade: "KUW", regiao: "asia" },
  BH: { pais: "Bahrein", liga: "Campeonato Bareinita", nacionalidade: "BHR", regiao: "asia" },
  // O resto da Europa (projeto "jogo completo", parte 4, nov/2026): a 1ª divisão dos 31 países que faltavam (o Liechtenstein
  // não tem liga), sem acesso nem queda; a Irlanda do Norte é XN e o País de Gales XW, como as seleções.
  AL: { pais: "Albânia", liga: "Campeonato Albanês", nacionalidade: "ALB", regiao: "europa" },
  AD: { pais: "Andorra", liga: "Campeonato Andorrano", nacionalidade: "AND", regiao: "europa" },
  AM: { pais: "Armênia", liga: "Campeonato Armênio", nacionalidade: "ARM", regiao: "europa" },
  AZ: { pais: "Azerbaijão", liga: "Campeonato Azeri", nacionalidade: "AZE", regiao: "europa" },
  BY: { pais: "Belarus", liga: "Campeonato Bielorrusso", nacionalidade: "BLR", regiao: "europa" },
  BA: { pais: "Bósnia", liga: "Campeonato Bósnio", nacionalidade: "BIH", regiao: "europa" },
  BG: { pais: "Bulgária", liga: "Campeonato Búlgaro", nacionalidade: "BUL", regiao: "europa" },
  CY: { pais: "Chipre", liga: "Campeonato Cipriota", nacionalidade: "CYP", regiao: "europa" },
  EE: { pais: "Estônia", liga: "Campeonato Estoniano", nacionalidade: "EST", regiao: "europa" },
  FO: { pais: "Ilhas Faroé", liga: "Campeonato Faroense", nacionalidade: "FRO", regiao: "europa" },
  FI: { pais: "Finlândia", liga: "Campeonato Finlandês", nacionalidade: "FIN", regiao: "europa" },
  GE: { pais: "Geórgia", liga: "Campeonato Georgiano", nacionalidade: "GEO", regiao: "europa" },
  GI: { pais: "Gibraltar", liga: "Campeonato Gibraltarino", nacionalidade: "GIB", regiao: "europa" },
  HU: { pais: "Hungria", liga: "Campeonato Húngaro", nacionalidade: "HUN", regiao: "europa" },
  IS: { pais: "Islândia", liga: "Campeonato Islandês", nacionalidade: "ISL", regiao: "europa" },
  IE: { pais: "Irlanda", liga: "Campeonato Irlandês", nacionalidade: "IRL", regiao: "europa" },
  IL: { pais: "Israel", liga: "Campeonato Israelense", nacionalidade: "ISR", regiao: "europa" },
  KZ: { pais: "Cazaquistão", liga: "Campeonato Cazaque", nacionalidade: "CAZ", regiao: "europa" },
  XK: { pais: "Kosovo", liga: "Campeonato Kosovar", nacionalidade: "KOS", regiao: "europa" },
  LV: { pais: "Letônia", liga: "Campeonato Letão", nacionalidade: "LVA", regiao: "europa" },
  LT: { pais: "Lituânia", liga: "Campeonato Lituano", nacionalidade: "LTU", regiao: "europa" },
  LU: { pais: "Luxemburgo", liga: "Campeonato Luxemburguês", nacionalidade: "LUX", regiao: "europa" },
  MT: { pais: "Malta", liga: "Campeonato Maltês", nacionalidade: "MLT", regiao: "europa" },
  MD: { pais: "Moldávia", liga: "Campeonato Moldávio", nacionalidade: "MDA", regiao: "europa" },
  ME: { pais: "Montenegro", liga: "Campeonato Montenegrino", nacionalidade: "MNE", regiao: "europa" },
  MK: { pais: "Macedônia do Norte", liga: "Campeonato Macedônio", nacionalidade: "MKD", regiao: "europa" },
  XN: { pais: "Irlanda do Norte", liga: "Campeonato Norte-Irlandês", nacionalidade: "NIR", regiao: "europa" },
  SM: { pais: "San Marino", liga: "Campeonato Samarinês", nacionalidade: "SMR", regiao: "europa" },
  SK: { pais: "Eslováquia", liga: "Campeonato Eslovaco", nacionalidade: "SVK", regiao: "europa" },
  SI: { pais: "Eslovênia", liga: "Campeonato Esloveno", nacionalidade: "SVN", regiao: "europa" },
  XW: { pais: "País de Gales", liga: "Campeonato Galês", nacionalidade: "GAL", regiao: "europa" },
  // Oceania: a liga nacional da Nova Zelândia (os dois clubes profissionais de lá jogam a liga australiana).
  NZ: { pais: "Nova Zelândia", liga: "Campeonato Neozelandês", nacionalidade: "NZL", regiao: "oceania" },
};

/** País e divisão de um código de liga: "AR" é a 1ª da Argentina, "AR2" a 2ª, "MX3" a 3ª do México. */
export function divisaoDaLiga(liga: string): { pais: string; nivel: number } {
  return { pais: liga.slice(0, 2), nivel: Number(liga.slice(2)) || 1 };
}

/** Semana do primeiro domingo dos estaduais (as séries começam na semana 0, o primeiro sábado de abril). */
export const SEMANA_ESTADUAIS = -12;
/** Datas dos estaduais (como em 2026). */
const DATAS_ESTADUAL = 11;
/** Tamanho dos grupos da Série D (16 grupos de 6 com 96 clubes, como em 2026). */
const GRUPO_SERIE_D = 6;
/** Quantos passam de cada grupo (Série D e estaduais grandes). */
const PASSAM_DO_GRUPO = 4;
/** Ordem dos estados de norte a sul: os grupos da Série D são regionais. */
const ORDEM_REGIONAL = ["AC", "AM", "RR", "RO", "AP", "PA", "TO", "MA", "PI", "CE", "RN", "PB", "PE", "AL", "SE", "BA",
  "MT", "MS", "GO", "DF", "MG", "ES", "RJ", "SP", "PR", "SC", "RS"];
/** Fases do mata-mata pelo número de clubes que entram nela. */
const FASE_DO_MATA_MATA: Record<number, string> = { 64: "segunda", 32: "terceira", 16: "oitavas", 8: "quartas", 4: "semi", 2: "final" };
export const NOME_FASE_TORNEIO: Record<string, string> = {
  liga: "Pontos corridos", grupos: "Fase de grupos", segunda: "2ª fase", terceira: "3ª fase", oitavas: "Oitavas de final",
  quartas: "Quartas de final", semi: "Semifinal", final: "Final", encerrada: "Encerrado", playoff: "Playoff de acesso",
};

/**
 * Quantos sobem da Série D: os 2 que repõem os rebaixados da C e, enquanto a C cresce, mais 4 (6 em 2026 e 2027: os 4
 * semifinalistas e os 2 vencedores do playoff entre quem caiu nas quartas). Conta a Série C de agora (antes da virada).
 */
export function vagasDaSerieD(estado: EstadoJogo): number {
  const naC = Object.values(estado.clubes).filter((c) => c.serie === "C").length;
  return SERIE_C.caem + Math.max(0, Math.min(SERIE_C.crescimento, SERIE_C.tamanhoFinal - naC));
}

export function ehTorneio(c: Competicao): c is IdTorneio {
  return c === "D" || c.startsWith("E-") || c.startsWith("L-");
}

/** "Série D", "Campeonato Paulista", "Campeonato Argentino", "Campeonato Argentino – 2ª divisão". */
export function nomeDoTorneio(id: IdTorneio): string {
  if (id === "D") return "Série D";
  if (id.startsWith("E-")) return `Campeonato ${NOME_ESTADUAL[id.slice(2)] ?? id.slice(2)}`;
  const { pais, nivel } = divisaoDaLiga(id.slice(2));
  const nome = PAISES[pais]?.liga ?? `Liga ${pais}`;
  return nivel > 1 ? `${nome} – ${nivel}ª divisão` : nome;
}

/**
 * Quantos sobem e caem na virada em cada país, entre a 1ª e a 2ª divisão e entre a 2ª e a 3ª (como em 2026, sem os
 * playoffs e as médias de pontos: pela tabela da temporada). Ligas fechadas, sem acesso nem queda: MLS, Canadá e México
 * (a Liga MX está sem rebaixamento). Os países que não aparecem: 2 e 2.
 */
export const SOBEM_E_CAEM: Record<string, number[]> = {
  AR: [2, 2], BO: [2, 2], CL: [2, 2], CO: [2, 2], EC: [2, 2], PY: [2, 2], PE: [2, 2], UY: [3, 2], VE: [1, 2],
  MX: [0, 0], US: [0, 0], CA: [0, 0],
  // Europa (nov/2026, como em 2025/26, sem os playoffs): 3 na Inglaterra, Espanha e Itália; 2 nos outros.
  EN: [3, 3], ES: [3, 4], IT: [3, 4], DE: [2, 2], FR: [2, 2], PT: [2, 2], NL: [2, 0],
  // A 2ª divisão dos outros 16 países (parte 4, nov/2026): os que sobem direto em 2025/26 (com o playoff, um a mais).
  AT: [1], BE: [2], CH: [1], DK: [2], GR: [2], HR: [1], NO: [2], PL: [3], RO: [2], RU: [2], XS: [1], SE: [2], RS: [2], TR: [3],
  CZ: [2], UA: [2],
};

/** Código da liga do país na divisão `nivel` ("AR", "AR2", "AR3"). */
export function ligaDoNivel(pais: string, nivel: number): string {
  return nivel === 1 ? pais : `${pais}${nivel}`;
}

/** Quantos sobem e caem entre as divisões `nivel` e `nivel + 1` do país nesta temporada (0 se as duas não jogam). */
export function vagasEntreDivisoes(estado: EstadoJogo, pais: string, nivel = 1): number {
  const cima = estado.torneios?.[`L-${ligaDoNivel(pais, nivel)}`];
  const baixo = estado.torneios?.[`L-${ligaDoNivel(pais, nivel + 1)}`];
  if (!cima || !baixo) return 0;
  const n = (SOBEM_E_CAEM[pais] ?? [2, 2])[nivel - 1] ?? 2;
  return Math.max(0, Math.min(n, baixo.clubes.length, cima.clubes.length - 2));
}

/**
 * Na virada, em cada país com as divisões jogadas: os últimos de cada divisão descem e os primeiros da de baixo sobem
 * (`SOBEM_E_CAEM`). Devolve quem subiu e quem caiu, por liga de cima ("AR", "AR2").
 */
export function trocarDivisoes(estado: EstadoJogo): Record<string, { sobem: string[]; caem: string[] }> {
  const trocas: Record<string, { sobem: string[]; caem: string[] }> = {};
  for (const pais of Object.keys(PAISES)) {
    for (let nivel = 1; nivel <= 4; nivel++) {
      const cima = estado.torneios?.[`L-${ligaDoNivel(pais, nivel)}`];
      const baixo = estado.torneios?.[`L-${ligaDoNivel(pais, nivel + 1)}`];
      if (!cima || !baixo || cima.fase !== "encerrada" || baixo.fase !== "encerrada") continue;
      const n = vagasEntreDivisoes(estado, pais, nivel);
      if (!n) continue;
      trocas[ligaDoNivel(pais, nivel)] = {
        caem: tabelaDoTorneio(estado, cima).slice(-n).map((l) => l.clubeId),
        sobem: tabelaDoTorneio(estado, baixo).slice(0, n).map((l) => l.clubeId),
      };
    }
    // As tabelas são lidas antes de mudar alguém de divisão (um clube não sobe e cai no mesmo ano).
    for (const [liga, { sobem, caem }] of Object.entries(trocas)) {
      if (divisaoDaLiga(liga).pais !== pais) continue;
      const { nivel } = divisaoDaLiga(liga);
      for (const id of caem) estado.clubes[id].liga = ligaDoNivel(pais, nivel + 1);
      for (const id of sobem) estado.clubes[id].liga = ligaDoNivel(pais, nivel);
    }
  }
  return trocas;
}

/** Domingo da semana `semana` da temporada (contando do primeiro sábado de abril). */
export function domingo(ano: number, semana: number): string {
  return somarDias(inicioDaTemporada(ano), semana * 7 + 1);
}

/** Divisão da Europa com mais clubes que isso joga duas rodadas por semana (domingo e quarta). */
export const MAXIMO_UMA_RODADA_POR_SEMANA = 30;

/** Dia em que a temporada começa: uma semana antes dos estaduais. */
export function inicioDoAno(ano: number): string {
  return somarDias(domingo(ano, SEMANA_ESTADUAIS), -8);
}

// ---- quem joga ----------------------------------------------------------------------------

/** Clubes que jogam cada torneio nesta temporada, pela série, pelo estadual e pela liga de cada clube. */
export function participantes(estado: EstadoJogo): Partial<Record<IdTorneio, string[]>> {
  const lista: Partial<Record<IdTorneio, string[]>> = {};
  const temElenco = new Set(Object.values(estado.jogadores).map((j) => j.clubeId));
  const juntar = (id: IdTorneio, c: Clube) => { (lista[id] ??= []).push(c.id); };
  for (const c of Object.values(estado.clubes)) {
    // Clube sem jogadores não joga, fora os leves (das divisões de baixo, com a simulação rápida).
    if (!temElenco.has(c.id) && !c.leve) continue;
    if (c.serie === "D") juntar("D", c);
    if (c.estadual) juntar(`E-${c.estadual}`, c);
    if (c.serie === "exterior" && c.liga) juntar(`L-${c.liga}`, c);
  }
  for (const id of Object.keys(lista) as IdTorneio[]) {
    lista[id]!.sort();
    // Torneio com menos de 4 clubes não se joga.
    if (lista[id]!.length < 4) delete lista[id];
  }
  return lista;
}

// ---- jogos ----------------------------------------------------------------------------------

function partidasDasRodadas(ano: number, id: IdTorneio, fase: string, rodadas: Confronto[][], datas: string[], grupo?: number): Partida[] {
  const lista: Partida[] = [];
  rodadas.forEach((jogos, r) => {
    jogos.forEach(([mandante, visitante], i) => {
      lista.push({
        id: `${ano}-${id}-${fase}${grupo ? `g${grupo}` : ""}-${r + 1}-${i}`,
        serie: id, fase, rodada: r + 1, data: datas[r], mandante, visitante, jogada: false, gm: 0, gv: 0, eventos: [],
        ...(grupo ? { grupo } : {}),
      });
    });
  });
  return lista;
}

/** Divide em grupos de tamanho quase igual, na ordem dada (para a Série D, de norte a sul). */
function dividir(ordem: string[], tamanho: number): string[][] {
  const quantos = Math.max(1, Math.round(ordem.length / tamanho));
  const grupos: string[][] = Array.from({ length: quantos }, () => []);
  const base = Math.floor(ordem.length / quantos);
  const sobra = ordem.length % quantos;
  let i = 0;
  grupos.forEach((g, k) => { const n = base + (k < sobra ? 1 : 0); g.push(...ordem.slice(i, i + n)); i += n; });
  return grupos;
}

/** Dia da semana de uma data "AAAA-MM-DD" (0 = domingo, 3 = quarta). */
function diaDaSemanaDe(iso: string): number {
  return new Date(`${iso}T12:00:00Z`).getUTCDay();
}

/** As datas FIFA (de quinta a terça) dos anos dados: as ligas param nelas. */
function diasFifa(anos: number[]): Set<string> {
  const dias = new Set<string>();
  for (const ano of anos) {
    for (const janela of ["mar", "jun", "set", "out", "nov"] as const) {
      if (janela === "jun" && anoDeCopa(ano)) continue;
      const [quinta] = datasDaJanela(ano, janela);
      for (let i = 0; i <= 5; i++) dias.add(somarDias(quinta, i));
    }
  }
  return dias;
}

/**
 * Datas das `rodadas` de uma liga de fora na temporada que começa em `ano`, pelo calendário do país (ciclos.ts): domingos da
 * abertura ao fim, espalhados por igual, fora da pausa, das datas FIFA, da janela da Copa do Mundo e dos dias em que algum
 * clube da liga já joga (na véspera, no dia ou no dia seguinte); faltando domingos, entram quartas. Se nem assim couber,
 * a liga segue depois do fim (antes da pausa do fim de ano).
 */
export function datasDaLiga(pais: string, ano: number, rodadas: number, ocupado: (dia: string) => boolean = () => false, janela?: { de: string; ate: string }): string[] {
  const periodo = periodoDaLiga(pais, ano);
  // Com `janela` (um dos dois torneios do ano), vale ela e a pausa do país não conta.
  const { de, ate } = janela ?? periodo;
  const pausa = janela ? undefined : periodo.pausa;
  const fifa = diasFifa([ano, ano + 1]);
  const livre = (d: string) => !(pausa && d >= pausa.de && d <= pausa.ate) && !fifa.has(d) && !naJanelaDaCopa(d) && !ocupado(d);
  const dias = (ate2: string, quartas: boolean) => {
    const lista: string[] = [];
    for (let d = de; d <= ate2; d = somarDias(d, 1)) {
      const dia = diaDaSemanaDe(d);
      if ((dia === 0 || (quartas && dia === 3)) && livre(d)) lista.push(d);
    }
    return lista;
  };
  let candidatas = dias(ate, false);
  if (candidatas.length < rodadas) candidatas = dias(ate, true);
  // Não coube: estica até o limite do ciclo (meados de dezembro no ano civil; fim de junho nos que cruzam o ano).
  if (candidatas.length < rodadas && !janela) candidatas = dias(cruzaOAno(cicloDoPais(pais)) ? `${ano + 1}-06-25` : `${ano}-12-18`, true);
  if (candidatas.length < rodadas) {
    // Último recurso: domingos seguidos depois do fim, sem olhar mais nada.
    let d = somarDias(candidatas[candidatas.length - 1] ?? de, 7 - diaDaSemanaDe(candidatas[candidatas.length - 1] ?? de) || 7);
    while (candidatas.length < rodadas) { candidatas.push(d); d = somarDias(d, 7); }
  }
  if (rodadas <= 1) return candidatas.slice(0, rodadas);
  // Espalhadas por igual da abertura ao fim.
  return Array.from({ length: rodadas }, (_, r) => candidatas[Math.round((r * (candidatas.length - 1)) / (rodadas - 1))]);
}

/** Dias em que cada clube já joga (para não marcar a rodada na véspera, no dia ou no dia seguinte). */
function diasOcupados(estado: EstadoJogo): Map<string, Set<string>> {
  const ocupados = new Map<string, Set<string>>();
  for (const p of estado.partidas) {
    for (const id of [p.mandante, p.visitante]) {
      let dias = ocupados.get(id);
      if (!dias) ocupados.set(id, (dias = new Set()));
      dias.add(somarDias(p.data, -1)).add(p.data).add(somarDias(p.data, 1));
    }
  }
  return ocupados;
}

/**
 * Monta os torneios da temporada (Série D, estaduais e ligas de fora) e todos os jogos da primeira fase.
 * `semEstaduais`: num save antigo que ganha os torneios com a temporada já em março, os estaduais ficam para a próxima.
 * `so`: monta só esses (os outros ficam como estão); sem ele, as ligas que cruzam o ano e estão em andamento ficam (os
 * jogos delas também: `criarTemporada` os guarda) e o resto é montado de novo.
 */
export function criarTorneios(estado: EstadoJogo, { semEstaduais = false, so }: { semEstaduais?: boolean; so?: (id: IdTorneio) => boolean } = {}) {
  const ano = estado.temporada;
  const torneios: Partial<Record<IdTorneio, EstadoTorneio>> = so ? { ...(estado.torneios ?? {}) } : {};
  if (!so) for (const t of Object.values(estado.torneios ?? {})) if (t && ligaCruzaOAno(t.id) && t.fase !== "encerrada") torneios[t.id] = t;
  const lista = participantes(estado);
  const reputacao = (id: string) => estado.clubes[id].reputacao;
  const ocupados = diasOcupados(estado);
  const novos = new Set<IdTorneio>();
  for (const id of Object.keys(lista) as IdTorneio[]) {
    if (semEstaduais && id.startsWith("E-")) continue;
    if (so ? !so(id) : !!torneios[id]) continue;
    novos.add(id);
    if (so) estado.partidas = estado.partidas.filter((p) => p.serie !== id);
    const clubes = lista[id]!;
    const rng = rngPara(estado.semente, `torneio/${ano}/${id}`);
    const t: EstadoTorneio = { id, tipo: id === "D" ? "serie-d" : id.startsWith("E-") ? "estadual" : "liga", nome: nomeDoTorneio(id), clubes, fase: "liga" };
    if (t.tipo === "serie-d") {
      const regiao = (c: string) => ORDEM_REGIONAL.indexOf(estado.clubes[c].estado);
      const ordem = [...clubes].sort((a, b) => regiao(a) - regiao(b) || estado.clubes[a].estado.localeCompare(estado.clubes[b].estado) || reputacao(b) - reputacao(a) || a.localeCompare(b));
      t.grupos = dividir(ordem, GRUPO_SERIE_D);
      t.fase = "grupos";
      t.grupos.forEach((g, k) => {
        const rodadas = turnoEReturno(g, rngPara(estado.semente, `torneio/${ano}/${id}/grupo${k}`));
        estado.partidas.push(...partidasDasRodadas(ano, id, "grupos", rodadas, rodadasForaDaCopa(rodadas.map((_, r) => domingo(ano, r))), k + 1));
      });
    } else if (t.tipo === "estadual") {
      const datas = Array.from({ length: DATAS_ESTADUAL }, (_, r) => domingo(ano, SEMANA_ESTADUAIS + r));
      if (clubes.length >= 11) {
        // Dois grupos equilibrados pela reputação (1º e 4º num, 2º e 3º no outro...), turno único dentro do grupo.
        const ordem = [...clubes].sort((a, b) => reputacao(b) - reputacao(a) || a.localeCompare(b));
        t.grupos = [[], []];
        ordem.forEach((c, i) => t.grupos![[0, 1, 1, 0][i % 4]].push(c));
        t.fase = "grupos";
        t.grupos.forEach((g, k) => {
          estado.partidas.push(...partidasDasRodadas(ano, id, "grupos", turnoUnico(g, rngPara(estado.semente, `torneio/${ano}/${id}/grupo${k}`)), datas, k + 1));
        });
      } else {
        const rodadas = clubes.length <= 6 ? turnoEReturno(clubes, rng) : turnoUnico(clubes, rng);
        estado.partidas.push(...partidasDasRodadas(ano, id, "liga", rodadas, datas));
      }
    } else {
      const ida = turnoUnico(clubes, rng);
      // As ligas da Europa são sempre em turno e returno (38 rodadas com 20 clubes).
      const pais = divisaoDaLiga(id.slice(2)).pais;
      const europa = PAISES[pais]?.regiao === "europa";
      // Na Europa, as divisões de mais de 24 clubes (a 3ª da Espanha e da Itália, que lá são em grupos) jogam turno único,
      // e as de mais de 30 entram também às quartas (`datasDaLiga`).
      const grande = europa && clubes.length > 24;
      const rodadas = (europa && !grande) || 2 * ida.length <= 35 ? [...ida, ...ida.map((jogos) => jogos.map(([a, b]) => [b, a] as Confronto))] : ida;
      // Datas pelo calendário do país (ciclos.ts): de agosto a maio na Europa, de fevereiro a novembro no ano civil...
      const doClube = clubes.map((c) => ocupados.get(c)).filter((d): d is Set<string> => !!d);
      const ocupado = (d: string) => doClube.some((dias) => dias.has(d));
      // México e América Central: dois torneios no ano, Clausura (de janeiro a maio) e Apertura (de julho a dezembro), cada
      // um em turno único (a 2ª metade é a volta, com o mando trocado). Sem liguilha: o líder de cada torneio é o campeão.
      const doisTorneios = cicloDoPais(pais) === "torneios" && rodadas.length === 2 * ida.length && ida.length >= 6;
      const datas = doisTorneios
        ? [
          ...datasDaLiga(pais, ano, ida.length, ocupado, { de: `${ano}-01-10`, ate: `${ano}-05-24` }),
          ...datasDaLiga(pais, ano, ida.length, ocupado, { de: `${ano}-07-11`, ate: `${ano}-12-13` }),
        ]
        : datasDaLiga(pais, ano, rodadas.length, ocupado);
      if (doisTorneios) t.rodadasPorTurno = ida.length;
      estado.partidas.push(...partidasDasRodadas(ano, id, "liga", rodadas, datas));
      if (ligaCruzaOAno(id)) t.inicio = ano;
    }
    torneios[id] = t;
  }
  estado.torneios = torneios;
  estado.partidas.sort((x, y) => x.data.localeCompare(y.data) || x.serie.localeCompare(y.serie));
  return novos;
}

// ---- classificação --------------------------------------------------------------------------

/** Tabela de um dos dois torneios do ano (1 = Clausura, 2 = Apertura) das ligas do México e da América Central. */
export function tabelaDoTurno(estado: EstadoJogo, t: EstadoTorneio, turno: 1 | 2): LinhaTabela[] {
  const n = t.rodadasPorTurno ?? 0;
  return classificacao(estado, t.id, "liga", t.clubes, undefined, turno === 1 ? [1, n] : [n + 1, 2 * n]);
}

export function tabelaDoTorneio(estado: EstadoJogo, t: EstadoTorneio, grupo?: number): LinhaTabela[] {
  if (grupo != null && t.grupos) return classificacao(estado, t.id, "grupos", t.grupos[grupo - 1], grupo);
  return classificacao(estado, t.id, "liga", t.clubes);
}

/** Posição do clube na fase de classificação do torneio (no grupo dele, se há grupos); 0 se não joga. */
export function posicaoNoTorneio(estado: EstadoJogo, t: EstadoTorneio, clubeId: string): number {
  const g = t.grupos?.findIndex((x) => x.includes(clubeId)) ?? -1;
  const tabela = t.grupos ? (g >= 0 ? tabelaDoTorneio(estado, t, g + 1) : []) : tabelaDoTorneio(estado, t);
  return tabela.find((l) => l.clubeId === clubeId)?.pos ?? 0;
}

/** Quem passa da fase de classificação, da melhor campanha para a pior. */
function classificados(estado: EstadoJogo, t: EstadoTorneio, quantos: number): string[] {
  const sorteio = (id: string) => hashTexto(`${estado.temporada}/${t.id}/${id}`, estado.semente);
  if (!t.grupos) return tabelaDoTorneio(estado, t).slice(0, quantos).map((l) => l.clubeId);
  const linhas = t.grupos.flatMap((_, g) => tabelaDoTorneio(estado, t, g + 1).slice(0, PASSAM_DO_GRUPO));
  linhas.sort((a, b) => a.pos - b.pos || b.pts - a.pts || b.v - a.v || b.sg - a.sg || b.gp - a.gp || sorteio(a.clubeId) - sorteio(b.clubeId));
  return linhas.slice(0, quantos).map((l) => l.clubeId);
}

// ---- mata-mata --------------------------------------------------------------------------------

const ultimaData = (estado: EstadoJogo, id: IdTorneio) =>
  estado.partidas.reduce((d, p) => (p.serie === id && p.data > d ? p.data : d), "");

/** Monta a fase do mata-mata: o melhor contra o pior que restam (1 x último, 2 x penúltimo...). */
function criarMataMata(estado: EstadoJogo, t: EstadoTorneio, clubes: string[]) {
  const ano = estado.temporada;
  const fase = FASE_DO_MATA_MATA[clubes.length] ?? `fase${clubes.length}`;
  const ordem = [...clubes].sort((a, b) => t.semeados!.indexOf(a) - t.semeados!.indexOf(b));
  // Sem jogo na janela da Copa do Mundo (R115): a fase que cairia lá fica para a semana depois da final.
  const proximo = depoisDaCopa(somarDias(ultimaData(estado, t.id), 7));
  const idaEVolta = t.tipo === "serie-d";
  const base = { serie: t.id, fase, jogada: false, gm: 0, gv: 0, eventos: [] };
  for (let i = 0; i < ordem.length / 2; i++) {
    const [melhor, pior] = [ordem[i], ordem[ordem.length - 1 - i]];
    const chave = i + 1;
    if (idaEVolta) {
      estado.partidas.push({ ...base, id: `${ano}-${t.id}-${fase}-${chave}-ida`, chave, rodada: 1, perna: 1, data: proximo, mandante: pior, visitante: melhor });
      estado.partidas.push({ ...base, id: `${ano}-${t.id}-${fase}-${chave}-volta`, chave, rodada: 2, perna: 2, data: depoisDaCopa(somarDias(proximo, 7)), mandante: melhor, visitante: pior });
    } else {
      estado.partidas.push({ ...base, id: `${ano}-${t.id}-${fase}-${chave}`, chave, rodada: 1, data: proximo, mandante: melhor, visitante: pior });
    }
  }
  t.fase = fase;
  estado.partidas.sort((x, y) => x.data.localeCompare(y.data) || x.serie.localeCompare(y.serie));
}

/**
 * Playoff de acesso da Série D (R182, como em 2026): os 4 que caíram nas quartas, pela campanha, 1º x 4º e 2º x 3º, em ida e
 * volta nas datas da semifinal, com a volta na casa da melhor campanha; empate no agregado: sobe a melhor campanha.
 */
function criarPlayoffDaSerieD(estado: EstadoJogo, t: EstadoTorneio, perdedores: string[]) {
  const ano = estado.temporada;
  const ordem = [...perdedores].sort((a, b) => t.semeados!.indexOf(a) - t.semeados!.indexOf(b));
  const proximo = depoisDaCopa(somarDias(ultimaData(estado, t.id), 7));
  const base = { serie: t.id, fase: "playoff", jogada: false, gm: 0, gv: 0, eventos: [] };
  for (let i = 0; i < ordem.length / 2; i++) {
    const [melhor, pior] = [ordem[i], ordem[ordem.length - 1 - i]];
    const chave = i + 1;
    estado.partidas.push({ ...base, id: `${ano}-${t.id}-playoff-${chave}-ida`, chave, rodada: 1, perna: 1, data: proximo, mandante: pior, visitante: melhor });
    estado.partidas.push({ ...base, id: `${ano}-${t.id}-playoff-${chave}-volta`, chave, rodada: 2, perna: 2, data: depoisDaCopa(somarDias(proximo, 7)), mandante: melhor, visitante: pior });
  }
}

/** Quem passou num confronto do mata-mata (jogo único ou ida e volta); null se ainda não acabou. */
export function vencedorNoTorneio(estado: EstadoJogo, id: IdTorneio, fase: string, chave: number): string | null {
  const jogos = estado.partidas.filter((p) => p.serie === id && p.fase === fase && p.chave === chave);
  if (jogos.length === 1) {
    const [p] = jogos;
    if (!p.jogada) return null;
    if (p.gm !== p.gv) return p.gm > p.gv ? p.mandante : p.visitante;
    if (p.penaltis) return p.penaltis[0] > p.penaltis[1] ? p.mandante : p.visitante;
    return p.mandante;
  }
  const confronto = chavesDaFase(estado, id, fase).find((c) => c.chave === chave);
  return confronto ? vencedorDaChave(confronto) : null;
}

/** Mata-mata dos torneios: empate no jogo único ou no agregado da volta vai para os pênaltis. */
export function torneioDecidePorPenaltis(p: Partida): boolean {
  if (!ehTorneio(p.serie) || p.fase === "liga" || p.fase === "grupos") return false;
  // Playoff de acesso da Série D: sem pênaltis, empate no agregado sobe a melhor campanha (R182).
  if (p.fase === "playoff") return false;
  return p.perna !== 1;
}

// ---- andamento ------------------------------------------------------------------------------

/**
 * Fases dos torneios em que todos os jogos já foram jogados ("L-AR|liga"), numa passada só pelos jogos do ano: com ~200
 * torneios, procurar os jogos de cada um na lista inteira, todo dia, era a parte mais lenta do dia simulado (nov/2026).
 */
function fasesCompletas(estado: EstadoJogo): Set<string> {
  const tudoJogado = new Map<string, boolean>();
  for (const p of estado.partidas) {
    if (!ehTorneio(p.serie)) continue;
    const chave = `${p.serie}|${p.fase}`;
    tudoJogado.set(chave, (tudoJogado.get(chave) ?? true) && p.jogada);
    // Ligas de dois torneios por ano: cada metade também conta como uma fase (`L-MX|liga|1`).
    const meio = estado.torneios?.[p.serie as IdTorneio]?.rodadasPorTurno;
    if (meio) {
      const turno = `${chave}|${p.rodada <= meio ? 1 : 2}`;
      tudoJogado.set(turno, (tudoJogado.get(turno) ?? true) && p.jogada);
    }
  }
  return new Set([...tudoJogado].filter(([, ok]) => ok).map(([chave]) => chave));
}

/** Torneios que o clube do usuário joga nesta temporada. */
export function torneiosDoClube(estado: EstadoJogo, clubeId: string): EstadoTorneio[] {
  return Object.values(estado.torneios ?? {}).filter((t): t is EstadoTorneio => !!t && t.clubes.includes(clubeId));
}

/**
 * Depois de cada dia de jogos: fase encerrada vira a próxima (ou o título). Notícias só do que interessa ao usuário:
 * os torneios dele, quem sobe da Série D e os campeões estaduais (numa mensagem só, quando o último termina).
 */
export function avancarTorneios(estado: EstadoJogo): string[] {
  const noticias: string[] = [];
  const meu = estado.tecnico.clubeId;
  const nome = (id: string) => estado.clubes[id]?.nome ?? id;
  let acabouUmEstadual = false;
  // As fases completas no começo do dia (as fases novas que um torneio cria aqui só são vistas no dia seguinte, como antes).
  const completas = fasesCompletas(estado);
  for (const t of Object.values(estado.torneios ?? {})) {
    // México e América Central: cada torneio do ano (Clausura e Apertura) tem o seu campeão, o líder do turno (R143).
    if (t?.rodadasPorTurno && t.fase !== "encerrada") {
      for (const turno of [1, 2] as const) {
        if ((t.turnos?.length ?? 0) >= turno) continue;
        if (!completas.has(`${t.id}|liga|${turno}`)) break;
        const tab = tabelaDoTurno(estado, t, turno);
        (t.turnos ??= []).push({ nome: turno === 1 ? "Clausura" : "Apertura", campeao: tab[0].clubeId, ...(tab[1] ? { vice: tab[1].clubeId } : {}) });
        if (t.clubes.includes(meu)) {
          const c = estado.clubes[tab[0].clubeId];
          noticias.push(`${c.nome} é ${concorda(c, "campeão", "campeã")} do ${t.turnos.at(-1)!.nome} do ${t.nome}!`);
        }
      }
    }
    if (!t || t.fase === "encerrada" || !completas.has(`${t.id}|${t.fase}`)) continue;
    if (t.tipo === "serie-d" && t.fase === "semi" && estado.partidas.some((p) => p.serie === t.id && p.fase === "playoff" && !p.jogada)) continue;
    const doUsuario = t.clubes.includes(meu);
    if (t.fase === "liga" || t.fase === "grupos") {
      if (t.tipo === "liga") {
        const tabela = tabelaDoTorneio(estado, t);
        t.campeao = tabela[0].clubeId;
        t.vice = tabela[1]?.clubeId;
        t.fase = "encerrada";
        continue;
      }
      // Estadual pequeno: final entre os dois primeiros; médio: semifinal com 4; grande e Série D: 4 de cada grupo.
      const quantos = t.grupos ? 2 ** Math.floor(Math.log2(t.grupos.length * PASSAM_DO_GRUPO)) : t.clubes.length <= 6 ? 2 : 4;
      t.semeados = classificados(estado, t, quantos);
      criarMataMata(estado, t, t.semeados);
      const fase: string = t.fase;
      if (doUsuario) {
        noticias.push(t.semeados.includes(meu)
          ? `${t.nome}: ${comArtigo("o", estado.clubes[meu])} passou para ${fase === "final" ? "a final" : `${fase === "quartas" || fase === "oitavas" ? "as" : "a"} ${NOME_FASE_TORNEIO[fase].toLowerCase()}`}.`
          : `${t.nome}: ${comArtigo("o", estado.clubes[meu])} ficou fora do mata-mata.`);
      }
      continue;
    }
    // Mata-mata: quem passou de cada confronto.
    const chaves = [...new Set(estado.partidas.filter((p) => p.serie === t.id && p.fase === t.fase).map((p) => p.chave!))].sort((a, b) => a - b);
    const vencedores = chaves.map((c) => vencedorNoTorneio(estado, t.id, t.fase, c)!).filter(Boolean);
    const estavaNaFase = estado.partidas.some((p) => p.serie === t.id && p.fase === t.fase && (p.mandante === meu || p.visitante === meu));
    if (t.fase === "final") {
      const final = estado.partidas.find((p) => p.serie === t.id && p.fase === "final")!;
      t.campeao = vencedores[0];
      t.vice = final.mandante === t.campeao ? final.visitante : final.mandante;
      t.fase = "encerrada";
      if (t.tipo === "estadual") acabouUmEstadual = true;
      const campeao = estado.clubes[t.campeao];
      if (doUsuario || t.id === "D") noticias.push(`${campeao.nome} é ${concorda(campeao, "campeão", "campeã")} ${t.id === "D" ? "da" : "do"} ${t.nome} ${estado.temporada}!`);
      continue;
    }
    if (t.tipo === "serie-d" && t.fase === "quartas" && vagasDaSerieD(estado) >= 4) {
      // Os 4 semifinalistas sobem; com mais vagas, quem caiu nas quartas joga o playoff (ida e volta, nas datas da semifinal).
      t.promovidos = [...vencedores];
      noticias.push(`Sobem para a Série C: ${vencedores.map(nome).join(", ")}.`);
      const perdedores = [...new Set(estado.partidas.filter((p) => p.serie === t.id && p.fase === "quartas").flatMap((p) => [p.mandante, p.visitante]))]
        .filter((c) => !vencedores.includes(c));
      if (vagasDaSerieD(estado) > 4) criarPlayoffDaSerieD(estado, t, perdedores);
    } else if (t.tipo === "serie-d" && t.fase === "semi") {
      const playoff = [...new Set(estado.partidas.filter((p) => p.serie === t.id && p.fase === "playoff").map((p) => p.chave!))];
      if (playoff.length && t.promovidos?.length) {
        const ganhadores = playoff.sort((a, b) => a - b).map((c) => vencedorNoTorneio(estado, t.id, "playoff", c)).filter((c): c is string => !!c);
        t.promovidos.push(...ganhadores);
        noticias.push(`Playoff da Série D: ${ganhadores.map(nome).join(" e ")} também sobem para a Série C.`);
      } else if (!t.promovidos?.length) {
        t.promovidos = vencedores;
        noticias.push(`Sobem para a Série C: ${vencedores.map(nome).join(" e ")}.`);
      }
    }
    if (estavaNaFase && !vencedores.includes(meu)) {
      const clube = estado.clubes[meu];
      noticias.push(`${comArtigo("O", clube)} foi ${concorda(clube, "eliminado", "eliminada")} ${t.id === "D" ? "da" : "do"} ${t.nome} ${["quartas", "oitavas"].includes(t.fase) ? "nas" : "na"} ${NOME_FASE_TORNEIO[t.fase]?.toLowerCase() ?? t.fase}.`);
    }
    criarMataMata(estado, t, vencedores);
  }
  // Quando o último estadual acaba, uma mensagem com todos os campeões.
  const estaduais = Object.values(estado.torneios ?? {}).filter((t): t is EstadoTorneio => t?.tipo === "estadual");
  if (acabouUmEstadual && estaduais.every((t) => t.fase === "encerrada")) {
    noticias.push(`Campeões estaduais de ${estado.temporada}: ${estaduais.map((t) => `${nome(t.campeao!)} (${t.id.slice(2)})`).join(", ")}.`);
  }
  return noticias;
}

/** Os torneios do ano acabaram? As ligas que cruzam o ano (agosto a maio) não contam: viram em 30 de junho. */
export function torneiosEncerrados(estado: EstadoJogo): boolean {
  return Object.values(estado.torneios ?? {}).every((t) => !t || t.fase === "encerrada" || ligaCruzaOAno(t.id));
}

/**
 * Virada das ligas que cruzam o ano (de agosto ou outubro a maio), no dia 1º de julho: as que acabaram guardam a tabela
 * final (vagas das copas: `ultimaTabela`), põem o campeão no histórico da temporada em que começaram, fazem o acesso e a
 * queda entre as divisões e começam a temporada nova (da abertura de agosto em diante). Devolve as notícias do usuário.
 */
export function viradaDasLigas(estado: EstadoJogo): string[] {
  const ano = Number(estado.data.slice(0, 4));
  const acabaram = Object.values(estado.torneios ?? {}).filter((t): t is EstadoTorneio => !!t && ligaCruzaOAno(t.id) && t.fase === "encerrada");
  if (!acabaram.length) return [];
  const meu = estado.tecnico.clubeId;
  const noticias: string[] = [];
  for (const t of acabaram) {
    const liga = t.id.slice(2);
    (estado.ultimaTabela ??= {})[liga] = tabelaDoTorneio(estado, t).map((l) => l.clubeId);
    const registro = estado.historico.find((h) => h.temporada === (t.inicio ?? ano - 1));
    if (registro && t.campeao) (registro.torneios ??= {})[t.id] = { campeao: t.campeao, ...(t.vice ? { vice: t.vice } : {}) };
    if (t.campeao === meu) noticias.push(`${estado.clubes[meu].nome} é ${concorda(estado.clubes[meu], "campeão", "campeã")} do ${t.nome}!`);
  }
  const trocas = trocarDivisoes(estado);
  for (const [liga, { sobem, caem }] of Object.entries(trocas)) {
    const { pais, nivel } = divisaoDaLiga(liga);
    if (sobem.includes(meu)) noticias.push(`Acesso! ${comArtigo("O", estado.clubes[meu])} sobe para a ${nivel === 1 ? "1ª" : `${nivel}ª`} divisão ${PAISES[pais] ? `(${PAISES[pais].pais})` : ""}.`.replace(" .", "."));
    if (caem.includes(meu)) noticias.push(`${comArtigo("O", estado.clubes[meu])} foi ${concorda(estado.clubes[meu], "rebaixado", "rebaixada")} para a ${nivel + 1}ª divisão.`);
  }
  // As ligas que acabaram (e as do mesmo país, que mudaram de clubes) começam de novo, da abertura deste ano em diante.
  const paises = new Set(acabaram.map((t) => divisaoDaLiga(t.id.slice(2)).pais));
  criarTorneios(estado, { so: (id) => ligaCruzaOAno(id) && paises.has(divisaoDaLiga(id.slice(2)).pais) });
  return noticias;
}

/**
 * Jogo pela simulação rápida (rapida.ts): os das ligas de fora do Brasil e os das copas de clubes (copas.ts) entre dois
 * clubes de fora, nas competições que o usuário não acompanha (o time dele, se jogar uma delas, tem a simulação completa).
 */
export function simulacaoRapida(estado: EstadoJogo, p: Partida, acompanha = competicoesDoUsuario(estado)): boolean {
  if (acompanha.has(p.serie)) return false;
  // A final da Copa do Mundo que o espectador escolheu assistir ao vivo (Modo Copa).
  if (p.id === estado.modoCopa?.assistir) return false;
  if (p.serie.startsWith("L-")) return true;
  // Jogos de seleções: só os da seleção do técnico têm a simulação completa (os outros, nem a competição ele acompanha).
  if (p.serie.startsWith("S-")) return !(estado.tecnico.selecao && (p.mandante === estado.tecnico.selecao || p.visitante === estado.tecnico.selecao));
  // Nas copas, só os jogos entre clubes de fora do Brasil: os brasileiros têm a bilheteria, o cansaço e os recordes de sempre.
  return p.serie.startsWith("K-") && !!estado.clubes[p.mandante]?.pais && !!estado.clubes[p.visitante]?.pais;
}

/** Competições que o usuário acompanha: os dias só com jogos de outras passam sem parar (Série D dos outros, os outros estaduais e as ligas de fora). */
export function competicoesDoUsuario(estado: EstadoJogo): Set<Competicao> {
  const meu = estado.tecnico.clubeId;
  const lista = new Set<Competicao>();
  // As Séries A a C e a Copa do Brasil só param o Avançar de quem treina um clube do Brasil: quem treina um clube de fora vê
  // as competições do clube dele (a pré-temporada e a Série A dos outros passam sem parar, R144).
  if (estado.clubes[meu]?.serie !== "exterior") for (const id of ["A", "B", "C", "CB"] as const) lista.add(id);
  for (const t of torneiosDoClube(estado, meu)) lista.add(t.id);
  // As copas de clubes que o clube do usuário joga (Libertadores, Copa do Nordeste...).
  for (const c of Object.values(estado.copas ?? {})) if (c?.clubes.includes(meu)) lista.add(c.id);
  // As competições da seleção do técnico (e os amistosos dela).
  if (estado.tecnico.selecao) for (const id of competicoesDaSelecao(estado, estado.tecnico.selecao)) lista.add(id);
  return lista;
}
