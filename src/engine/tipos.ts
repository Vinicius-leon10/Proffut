export type Posicao = "G" | "L" | "Z" | "M" | "A";
export type Lado = "D" | "E";
export type SerieId = "A" | "B" | "C";
/**
 * Onde o clube joga: uma das séries nacionais (A a D), só o estadual ("estadual": clube brasileiro fora das séries
 * nacionais) ou a primeira divisão de outro país da Conmebol ("exterior", com `Clube.liga`). As seleções (selecoes.ts) também são "clubes", com a série
 * "selecao" e o id "sel-" + o país.
 */
export type SerieClube = SerieId | "D" | "estadual" | "exterior" | "selecao";
/**
 * Competição de uma partida: uma das séries A, B e C, a Copa do Brasil ("CB"), um dos torneios de
 * `EstadoJogo.torneios` (a Série D "D", um estadual "E-SP" ou a liga de outro país "L-AR") ou uma das copas de clubes de
 * `EstadoJogo.copas` ("K-LIB": Libertadores, Sul-Americana, as copas regionais e as nacionais dos outros países).
 */
export type Competicao = SerieId | "CB" | "D" | `E-${string}` | `L-${string}` | IdCopa | IdCompeticaoSelecoes;
/** Competição de seleções (selecoes.ts): "S-ELI-SUL-2030", "S-AME-2028", "S-OURO-2027", "S-CAN-2027", os amistosos "S-AMI". */
export type IdCompeticaoSelecoes = `S-${string}`;
export type TipoCompeticaoSelecoes =
  | "eliminatorias-sul" | "eliminatorias-concacaf" | "copa-america" | "copa-ouro"
  /** Europa (nov/2026): Liga das Nações, Eliminatórias da Eurocopa, Eurocopa e Eliminatórias da Copa do Mundo. */
  | "liga-das-nacoes" | "eliminatorias-euro" | "eurocopa" | "eliminatorias-uefa"
  /** Copa do Mundo (nov/2026): Eliminatórias da África, Ásia e Oceania, a repescagem mundial e a Copa. */
  | "eliminatorias-caf" | "eliminatorias-afc" | "eliminatorias-ofc" | "repescagem-mundial" | "copa-do-mundo"
  /** Torneios dos outros continentes (nov/2026, R112): Copa Africana de Nações, Copa da Ásia e Copa da Oceania. */
  | "copa-africana" | "copa-da-asia" | "copa-da-oceania";
/** Copa de clubes de `EstadoJogo.copas` (copas.ts): "K-LIB", "K-SUL", "K-NE", "K-AR"... */
export type IdCopa = `K-${string}`;
/** Torneio de `EstadoJogo.torneios`: Série D, estadual ou liga de outro país. */
export type IdTorneio = "D" | `E-${string}` | `L-${string}`;
export type FaseCopa = "fase1" | "fase2" | "fase3" | "fase4" | "fase5" | "oitavas" | "quartas" | "semi" | "final";

/** As 14 características do modelo do Brasfoot (4 de goleiro, 10 de linha). */
export type Caracteristica =
  | "COL" // colocação
  | "REF" // reflexo
  | "SAI" // saída do gol
  | "PEN" // defesa de pênalti
  | "ARM" // armação
  | "CAB" // cabeceio
  | "CRU" // cruzamento
  | "DES" // desarme
  | "DRI" // drible
  | "FIN" // finalização
  | "MAR" // marcação
  | "PAS" // passe
  | "RES" // resistência
  | "VEL"; // velocidade

export type Estilo = "equilibrado" | "ofensivo" | "defensivo" | "contra-ataque" | "ataque-total" | "posse";
export type Marcacao = "recuada" | "normal" | "pressao";
export type Jogadas = "meio" | "pontas" | "longa";
export type Formacao =
  | "4-4-2" | "4-3-3" | "3-5-2" | "4-5-1" | "5-3-2" | "4-2-4"
  | "4-2-3-1" | "4-1-4-1" | "4-3-1-2" | "3-4-3" | "3-4-2-1" | "5-4-1";
/** Linha de defesa (R199): recuada fecha os espaços atrás; alta aperta o adversário e sofre com atacante rápido. */
export type LinhaDefesa = "recuada" | "normal" | "alta";
/** Ritmo do time (R199): cadenciar troca passes e cansa menos; acelerar cria mais lances e cansa mais. */
export type Ritmo = "cadenciado" | "normal" | "acelerado";
/** Escanteios e faltas (R199): bola alta na área (vale cabeceio) ou cobrança curta. */
export type BolaParada = "area" | "curta";
/** Funções por setor (R199; parte 3). Falta = "normal". */
export interface Funcoes {
  laterais?: "apoiam" | "normal" | "ficam";
  meias?: "chegam" | "normal" | "protegem";
  centroavante?: "fixo" | "normal" | "sai";
}
/** Quando uma ordem do plano de jogo vale (R199; parte 3). */
export type SituacaoDoPlano = "perdendo" | "empatando" | "ganhando" | "um-a-menos";
/** Uma ordem do plano de jogo: na situação e a partir do minuto, o auxiliar muda a tática assim. */
export interface OrdemDoPlano {
  quando: SituacaoDoPlano;
  /** A partir deste minuto (1 a 90). Na "um-a-menos", vale a qualquer hora. */
  minuto: number;
  ligada: boolean;
  muda: Partial<Pick<Tatica, "estilo" | "marcacao" | "linha" | "ritmo" | "jogadas">>;
}

export interface Tatica {
  formacao: Formacao;
  estilo: Estilo;
  marcacao: Marcacao;
  jogadas: Jogadas;
  /** Campos do R199, opcionais (saves antigos e clubes do computador de antes: "normal"). */
  linha?: LinhaDefesa;
  ritmo?: Ritmo;
  bolaParada?: BolaParada;
  funcoes?: Funcoes;
  /** Plano de jogo do usuário (falta = o plano padrão, `PLANO_PADRAO`). */
  plano?: OrdemDoPlano[];
}

export interface EstatisticasJogador {
  jogos: number;
  gols: number;
  assistencias: number;
  amarelos: number;
  vermelhos: number;
  /** Soma das notas e quantos jogos tiveram nota (a média é uma pela outra). Faltam nos saves antigos. */
  notas?: number;
  avaliados?: number;
  /** Jogos sem sofrer gol de quem jogou na defesa (goleiro, zagueiro e lateral; R152). Faltam nos saves antigos. */
  semSofrer?: number;
  /** Defesas do goleiro (só nas partidas completas; R152). */
  defesas?: number;
  /** A lesão mais longa da temporada, em dias (R152: lesão longa atrapalha a evolução de quem já passou de 90). */
  lesaoMaisLonga?: number;
}

export interface Jogador {
  id: number;
  nome: string;
  nacionalidade: string;
  posicao: Posicao;
  lado: Lado;
  idade: number;
  forca: number;
  /** Oculto na interface: até onde a força pode crescer. */
  potencial: number;
  caracteristicas: Caracteristica[];
  energia: number;
  clubeId: string | null;
  salario: number;
  lesaoDias: number;
  /**
   * A lesão de agora (R197): o tipo (chave de `LESOES` em constantes.ts), onde, o tempo total, o dia e o risco com que ele
   * jogava. Falta nos saves antigos e nas lesões de antes (a tela mostra só os dias).
   */
  lesao?: { tipo: import("./lesoes").TipoDeLesao; local?: string; dias: number; data: string; risco?: import("./lesoes").Risco };
  /** Dias com risco de recaída depois de uma lesão muscular (R197). */
  recaida?: number;
  suspensaoJogos: number;
  /** Amarelos acumulados para suspensão (3 = um jogo de gancho). */
  amarelosAcumulados: number;
  aVenda: boolean;
  temporada: EstatisticasJogador;
  carreira: EstatisticasJogador;
  /**
   * Última temporada do contrato: no fim dela, quem joga no clube do usuário e não renovou sai de graça (os clubes
   * do computador renovam). Livres não têm. Falta nos saves antigos: ganham ao abrir o jogo (`migrar`).
   */
  contratoAte?: number;
  /** Temporadas excelentes seguidas (R152): quem já passou de 95 sobe mais fácil com elas. Falta = nenhuma. */
  excelentesSeguidas?: number;
  /** Data da última evolução de força (virada do ciclo do clube): evita evoluir duas vezes no mesmo ano ao mudar de ciclo. */
  evoluiuEm?: string;
  /** Emprestado: joga no `clubeId` até a virada da temporada `ate` e então volta ao clube `de` (dono do contrato). */
  emprestimo?: { de: string; ate: number };
  /**
   * Joga fora dos clubes do jogo (Europa, Ásia...): o clube de verdade e o país dele. O `clubeId` é o da seleção ("sel-BR"):
   * não joga por clube nenhum, só pela seleção.
   */
  clubeFora?: { nome: string; pais: string };
  /** Jogos e gols pela seleção (os de verdade até 2026, mais os do jogo). Falta em quem nunca foi convocado. */
  selecao?: { jogos: number; gols: number };
  /** Com a seleção agora (o id dela): não joga pelo clube até voltar (selecoes.ts, `atualizarConcentracoes`). */
  convocado?: string;
  /** Subiu da base do usuário (R194): até essa data não pode ser vendido. */
  daBaseAte?: string;
}

export type TipoLancamento =
  | "bilheteria"
  | "tv"
  | "patrocinio"
  | "salarios"
  | "estadio"
  | "transferencia"
  | "premiacao"
  | "rescisao";

export interface Lancamento {
  data: string;
  tipo: TipoLancamento;
  descricao: string;
  valor: number;
}

export interface Escalacao {
  /** Um jogador por posição da formação (mesma ordem de `FORMACOES[formacao]`). */
  titulares: (number | null)[];
  reservas: number[];
}

export interface ObraEstadio {
  tipo: "ampliacao" | "modernizacao";
  /** Lugares a mais (ampliação). */
  lugares?: number;
  terminaEm: string;
}

export interface Estadio {
  nome: string;
  capacidade: number;
  /** Nível de conforto (0 a 3): cada nível atrai 10% a mais de público. */
  conforto?: number;
  obra?: ObraEstadio;
}

export interface Clube {
  id: string;
  nome: string;
  sigla: string;
  cidade: string;
  estado: string;
  serie: SerieClube;
  cores: { primaria: string; secundaria: string };
  estadio: Estadio;
  fundacao: number;
  rival: string | null;
  torcida: number;
  reputacao: number;
  forcaElenco: { min: number; max: number };
  caixa: number;
  precoIngresso: number;
  moral: number;
  tatica: Tatica;
  escalacao: Escalacao;
  extrato: Lancamento[];
  /** Soma por tipo de lançamento na temporada atual. */
  resumoFinanceiro: Partial<Record<TipoLancamento, number>>;
  /** Clube da Série D com elenco montado só para a Copa do Brasil (sai na virada da temporada). */
  elencoDaCopa?: boolean;
  /** Batedor de pênalti escolhido pelo usuário (fora de campo ou sem escolha: cobra o melhor batedor em campo). */
  batedor?: number;
  /** Capitão escolhido pelo usuário (fora dos titulares ou sem escolha: o titular mais experiente). Só aparece na tela. */
  capitao?: number;
  /** País do clube, quando não é do Brasil ("AR", "UY"...). */
  pais?: string;
  /**
   * Liga de outro país que o clube joga: o código do país na primeira divisão ("AR") e com 2 no fim na segunda
   * ("AR2"). Muda na virada, com o acesso e a queda.
   */
  liga?: string;
  /**
   * Clube leve (divisões de baixo, nov/2026): fica no jogo sem jogadores, com a força da faixa da ficha (simulação
   * rápida), para o save não crescer com milhares de elencos. Ganha o elenco quando precisa (`garantirElenco`): quando o
   * técnico o assume ou quando ele entra numa partida com a simulação completa.
   */
  leve?: boolean;
  /** Estadual que o clube joga no começo do ano (a sigla do estado), se joga a primeira divisão do estado. */
  estadual?: string;
}

export type TipoEvento =
  | "gol"
  | "gol-penalti"
  | "penalti"
  | "penalti-perdido"
  | "amarelo"
  | "vermelho"
  | "lesao"
  | "substituicao"
  | "defesa"
  | "chance"
  | "lance"
  | "intervalo"
  | "fim";

export interface EventoPartida {
  /** Minuto já formatado para exibir ("45+2"). */
  min: string;
  tipo: TipoEvento;
  /** 0 = mandante, 1 = visitante. */
  lado: 0 | 1;
  jogador?: number;
  outro?: number;
  texto: string;
}

export interface Partida {
  id: string;
  serie: Competicao;
  fase: string;
  grupo?: number;
  /** Mata-mata: número do confronto e se é o jogo de ida (1) ou de volta (2). */
  chave?: number;
  perna?: 1 | 2;
  rodada: number;
  data: string;
  mandante: string;
  visitante: string;
  jogada: boolean;
  gm: number;
  gv: number;
  penaltis?: [number, number];
  /** Final da Copa do Brasil: campo neutro, sem vantagem de mando nem bilheteria. */
  neutro?: boolean;
  publico?: number;
  /** Gols, cartões e lesões (o resto da narração não é guardado). */
  eventos: EventoPartida[];
  /** O melhor em campo (maior nota entre quem jogou pelo menos 30 minutos). */
  melhor?: number;
}

export type FaseSerie = "liga" | "playoff" | "quadrangulares" | "final" | "encerrada";

/**
 * Torneio da temporada fora das Séries A, B e C e da Copa: a Série D (grupos e mata-mata em ida e volta), um
 * estadual (no começo do ano: pontos corridos ou grupos, e mata-mata em jogo único) ou a liga de outro país.
 */
/** Um dos dois torneios do ano (Clausura e Apertura do México e da América Central) e o seu campeão. */
export interface TurnoDeTorneio {
  nome: "Clausura" | "Apertura";
  campeao: string;
  vice?: string;
}

export interface EstadoTorneio {
  id: IdTorneio;
  tipo: "serie-d" | "estadual" | "liga";
  nome: string;
  clubes: string[];
  /** Fase de grupos (Série D e estaduais grandes). */
  grupos?: string[][];
  /** "liga", "grupos" ou a fase do mata-mata ("segunda", "terceira", "oitavas", "quartas", "semi", "final"). */
  fase: string;
  /** Ligas de dois torneios por ano (México, América Central): quantas rodadas tem cada um (o Clausura é a 1ª metade). */
  rodadasPorTurno?: number;
  /** Os torneios já decididos: Clausura (janeiro a maio) e Apertura (julho a dezembro). */
  turnos?: TurnoDeTorneio[];
  /** Quem foi para o mata-mata, da melhor campanha para a pior: decide os confrontos e o mando. */
  semeados?: string[];
  campeao?: string;
  vice?: string;
  /** Ligas que cruzam o ano (agosto a maio): o ano em que a temporada começou (2026 na 2026/27). */
  inicio?: number;
  /** Série D: os que sobem para a Série C (os finalistas). */
  promovidos?: string[];
}

export interface EstadoSerie {
  id: SerieId;
  nome: string;
  clubes: string[];
  fase: FaseSerie;
  /** Quadrangulares da Série C. */
  grupos?: string[][];
  campeao?: string;
  promovidos: string[];
  rebaixados: string[];
}

export type TipoMensagem = "diretoria" | "proposta" | "lesao" | "noticia" | "temporada" | "mercado" | "convite";

export interface Mensagem {
  id: number;
  data: string;
  tipo: TipoMensagem;
  titulo: string;
  texto: string;
  lida: boolean;
  /** Proposta de compra recebida por um jogador do usuário. */
  proposta?: {
    jogadorId: number;
    clubeId: string;
    valor: number;
    validaAte: string;
    resolvida?: "aceita" | "recusada" | "expirada" | "retirada";
    /** Veio do leilão da venda rápida (R154): sai quando o jogador sai da venda. */
    leilao?: boolean;
    /** Primeira oferta (guardada quando o usuário pede mais) e quantas vezes ele já pediu. */
    inicial?: number;
    pedidos?: number;
  };
  /** Convite de outro clube para o técnico. */
  convite?: {
    clubeId: string;
    validaAte: string;
    resolvido?: "aceito" | "recusado" | "expirado";
  };
}

export interface Objetivo {
  descricao: string;
  /** Posição máxima aceitável na fase de liga. */
  posicaoAlvo: number;
}

/** Copa do Brasil da temporada (falta nos saves de antes da Copa: ela começa na temporada seguinte). */
export interface EstadoCopa {
  fase: FaseCopa | "encerrada";
  /** Os 126 clubes, do mais bem colocado no ranking ao pior: define potes e mando. */
  ranking: string[];
  /** Quem entra em cada fase (os outros vêm da fase anterior). */
  entram: Partial<Record<FaseCopa, string[]>>;
  campeao?: string;
  vice?: string;
}

/**
 * Copa de clubes da temporada (copas.ts): continentais (Libertadores, Sul-Americana, Recopa, as da Concacaf), regionais do
 * Brasil (Supercopa, Copa do Nordeste, Copa Verde, Copa Sul-Sudeste) e as nacionais dos outros países. Cada uma segue
 * as fases da definição dela (`DEFINICOES`).
 */
export interface EstadoCopaClubes {
  id: IdCopa;
  nome: string;
  /** Fase em andamento (a última jogada, enquanto a próxima espera os transferidos de outra copa); "encerrada" no fim. */
  fase: string;
  /** Todos os clubes que jogam (os que entram em qualquer fase, inclusive os transferidos de outra copa). */
  clubes: string[];
  /** Quem entra em cada fase (os outros vêm da fase anterior). */
  entram: Record<string, string[]>;
  /** Quem passou da fase em andamento e espera a próxima começar (na ordem dos confrontos ou da campanha). */
  classificados?: string[];
  /** Grupos de cada fase de grupos ("grupos" → [[...], [...]]). */
  grupos?: Record<string, string[][]>;
  /** Do mais forte ao mais fraco (potes do sorteio e mando quando a campanha empata). */
  ranking: string[];
  /** A temporada (o ano do ciclo "ano" ou o ano em que ela começou) em que a copa foi montada: as semanas das fases saem dele. */
  inicio?: number;
  /** Formato das fases (2: copas da UEFA com prévias e fase de liga, R167); sem ele, uma copa da UEFA de antes termina no formato antigo. */
  formato?: number;
  campeao?: string;
  vice?: string;
}

/** Competição de seleções em andamento (selecoes.ts): Eliminatórias (atravessam as temporadas), Copa América ou Copa Ouro. */
export interface EstadoCompeticaoSelecoes {
  id: IdCompeticaoSelecoes;
  tipo: TipoCompeticaoSelecoes;
  nome: string;
  /** Ano da Copa do Mundo (Eliminatórias) ou do torneio. */
  ano: number;
  /** "liga" (Eliminatórias da Conmebol), "fase1" a "fase3" (Concacaf), "grupos", "ligas" (Liga das Nações), "oitavas", "quartas", "semi", "final", "rep-semi" e "rep-final" (repescagem da Europa); "encerrada" no fim. */
  fase: string;
  /** Todas as seleções que jogam, da mais forte para a mais fraca no começo. */
  selecoes: string[];
  /** Copa do Mundo: as listas finais de 26 já saíram (o dia da convocação, 10 dias antes da abertura; R131). */
  listasFinais?: boolean;
  /** Quem entra em cada fase (Concacaf). */
  entram?: Record<string, string[]>;
  /** Grupos de cada fase de grupos. */
  grupos?: Record<string, string[][]>;
  /** Sede do torneio (a única que joga em casa). */
  sede?: string;
  /** Copa do Mundo: as sedes (todas jogam em casa; a primeira também em `sede`). */
  sedes?: string[];
  /** Eliminatórias: os que vão à Copa do Mundo e os da repescagem. */
  classificados?: string[];
  repescagem?: string[];
  campeao?: string;
  vice?: string;
}

/** As seleções (selecoes.ts). Falta nos saves de antes delas: entram ao abrir o jogo. */
export interface EstadoSelecoes {
  /** Pontos do ranking (Elo) de cada seleção. */
  ranking: Record<string, number>;
  /** Convocados de cada seleção: os da concentração em andamento ou os da última. */
  convocados: Record<string, number[]>;
  /** Seleções concentradas agora (os convocados estão fora dos clubes). */
  concentradas: string[];
  /** O técnico já escolheu os convocados da próxima concentração da seleção dele (senão o auxiliar convoca). */
  convocacaoFeita?: boolean;
  /** Data do jogo do último recado de convocação mandado ao técnico. */
  avisoConvocacao?: string;
  /** Seleções que ainda vão usar a convocação de verdade (a última de 2026) na primeira concentração. */
  primeiraConvocacao?: string[];
  /** Competições em andamento e as que acabaram na temporada (saem na virada). */
  competicoes: Partial<Record<IdCompeticaoSelecoes, EstadoCompeticaoSelecoes>>;
  /** Jogos das próximas temporadas: entram em `partidas` na virada do ano deles. */
  agenda: Partida[];
  /** Última data da data FIFA com os amistosos já marcados. */
  amistososAte?: string;
  /** Quantos de cada posição cada seleção tinha fora dos clubes do jogo no começo: a base de fora se mantém. */
  base: Record<string, Partial<Record<Posicao, number>>>;
  /** Liga de cada seleção da Europa na Liga das Nações (1 = A ... 4 = D): muda no fim de cada edição, com o sobe e desce. */
  ligaDasNacoes?: Record<string, number>;
}

export interface RegistroTemporada {
  temporada: number;
  campeoes: Record<SerieId, string>;
  copa?: { campeao: string; vice: string };
  artilheiros: Record<SerieId, { jogadorId: number; nome: string; clubeId: string; gols: number } | null>;
  promovidos: Record<SerieId, string[]>;
  rebaixados: Record<SerieId, string[]>;
  /** `competicao`: nome do campeonato do clube ("Série A", "Campeonato Argentino"; falta nas temporadas antigas). */
  tecnico: { clubeId: string; serie: SerieClube; competicao?: string; posicao: number; objetivo: string; cumpriu: boolean; emAndamento?: boolean };
  /** Campeões e vices da Série D, dos estaduais e das ligas de fora (falta nas temporadas de antes deles). */
  torneios?: Partial<Record<IdTorneio, { campeao: string; vice?: string; turnos?: TurnoDeTorneio[] }>>;
  /** Campeões e vices das copas de clubes (Libertadores, Sul-Americana...; falta nas temporadas de antes delas). */
  copas?: Partial<Record<IdCopa, { campeao: string; vice?: string }>>;
  /** Competições de seleções que acabaram no ano: campeão e vice (torneios) ou quem foi à Copa do Mundo (Eliminatórias). */
  selecoes?: Partial<Record<IdCompeticaoSelecoes, { campeao?: string; vice?: string; classificados?: string[]; repescagem?: string[] }>>;
  /** Seleção que o técnico treinava no fim da temporada. */
  selecaoDoTecnico?: string;
}

/** Um jogo que virou recorde de um clube. */
export interface JogoRecorde {
  temporada: number;
  data: string;
  adversario: string;
  /** Gols do clube e do adversário. */
  pro: number;
  contra: number;
  competicao: Competicao;
  publico?: number;
}

/** Recordes de um clube, somados jogo a jogo. */
export interface RecordesClube {
  maiorVitoria?: JogoRecorde;
  piorDerrota?: JogoRecorde;
  /** Maior público em casa. */
  maiorPublico?: JogoRecorde;
  /** Gols pelo clube: os 20 primeiros e quem ainda está no clube (o nome fica depois que o jogador sai ou se aposenta). */
  artilheiros: { id: number; nome: string; gols: number }[];
}

export interface Tecnico {
  /** Folha com encargos de quando o técnico chegou ao clube (R138): a diretoria aprova até 10% acima dela. */
  folhaAprovada?: number;
  nome: string;
  clubeId: string;
  confiancaDiretoria: number;
  confiancaTorcida: number;
  /** Prestígio (0–100): decide quem faz convite e proposta. Falta nos saves antigos: vale a do clube atual. */
  reputacao?: number;
  /** Quando assumiu o clube atual (no primeiro mês não há demissão). Falta nos saves antigos: marcada no primeiro jogo. */
  desde?: string;
  /** Último recado de cargo em risco (no máximo um por mês). */
  avisoDeRisco?: string;
  /** Clubes que já treinou antes do atual, na ordem (falta nos saves antigos: vem do histórico na primeira troca). */
  clubesAnteriores?: string[];
  /** Demitido: escolhe um destes clubes antes de seguir (o `clubeId` ainda é o do clube que o demitiu). */
  demissao?: { data: string; clubeId: string; propostas: string[] };
  /** Seleção que o técnico treina junto com o clube (o id dela, "sel-BR"). */
  selecao?: string;
  /** Quando assumiu a seleção. */
  selecaoDesde?: string;
  /** Seleções que já treinou. */
  selecoesAnteriores?: string[];
}

export interface Configuracoes {
  velocidade: 1 | 2;
  escalacaoAutomatica: boolean;
  /** Sons da partida (apito, torcida e narrador). Falta nos saves antigos: ligados. */
  som?: boolean;
}

export interface EstadoJogo {
  versao: 1;
  semente: number;
  /** Ano do ciclo "ano" (ano civil). As temporadas que cruzam o ano ("2026/27") saem de `anoDoCiclo` (ciclos.ts). */
  temporada: number;
  data: string;
  tecnico: Tecnico;
  objetivo: Objetivo;
  clubes: Record<string, Clube>;
  jogadores: Record<number, Jogador>;
  proximoIdJogador: number;
  series: Record<SerieId, EstadoSerie>;
  copa?: EstadoCopa;
  /**
   * Série D, estaduais e ligas dos outros países da Conmebol da temporada. Falta nos saves de antes deles: os
   * clubes chegam ao abrir o jogo e os torneios começam na temporada seguinte.
   */
  torneios?: Partial<Record<IdTorneio, EstadoTorneio>>;
  /** O clube do usuário é de um campeonato de agosto a maio e a temporada dele acabou em 1º de julho: o próximo Avançar abre o fim da temporada. */
  fimDeTemporadaPendente?: boolean;
  /** O último campeão de cada copa que cruza o ano (Liga dos Campeões, Ásia, África...): o Mundial de Clubes de janeiro o usa. */
  ultimosCampeoes?: Partial<Record<IdCopa, string>>;
  /**
   * Tabela final da última temporada encerrada das ligas que cruzam o ano ("EN" → clubes do 1º ao último), guardada na
   * virada de 1º de julho: as vagas das copas da virada de dezembro saem dela (a liga do ano está no meio).
   */
  ultimaTabela?: Record<string, string[]>;
  /**
   * Copas de clubes da temporada (Libertadores, Sul-Americana, Recopa, as da Concacaf, as regionais do Brasil e as
   * nacionais dos outros países). Falta nos saves de antes delas: começam na temporada seguinte.
   */
  copas?: Partial<Record<IdCopa, EstadoCopaClubes>>;
  /** Seleções: ranking, convocações e competições (Eliminatórias, Copa América, Copa Ouro). Falta nos saves de antes delas. */
  selecoes?: EstadoSelecoes;
  partidas: Partida[];
  mensagens: Mensagem[];
  proximoIdMensagem: number;
  historico: RegistroTemporada[];
  config: Configuracoes;
  /**
   * Sala de troféus: recordes de cada clube das Séries A, B e C, contados desde a temporada `desde` (falta nos saves
   * antigos: ao abrir, começa pelos jogos já disputados na temporada em andamento).
   */
  recordes?: { desde: number; clubes: Record<string, RecordesClube> };
  /** Tutorial rápido por ver: o jogo novo começa com ele (some ao terminar ou pular; Configurações mostra de novo). */
  tutorial?: boolean;
  /**
   * Modo Copa do Mundo (nov/2026): a temporada em que o usuário já viu a abertura da Copa e a em que ele voltou ao clube
   * depois do campeão; `assistir` é a final que ele escolheu ver ao vivo (fica fora da simulação rápida).
   */
  modoCopa?: { abertura?: number; fim?: number; assistir?: string };
  /** Base do clube do usuário (R194): jovens fora do elenco, treinando até subir. Falta nos saves antigos: nasce ao abrir. */
  base?: BaseDoClube;
}

/** Treino de um jovem da base: 0 sem, 1 leve, 2 normal, 3 intenso. */
export type TreinoDaBase = 0 | 1 | 2 | 3;

export interface JovemDaBase {
  /** Fora de `estado.jogadores` (id negativo, sem clube) até subir: mercado, seleções e escalação não o veem. */
  jogador: Jogador;
  teto: number;
  treino: TreinoDaBase;
  joia?: boolean;
  chegouEm: string;
}

export interface BaseDoClube {
  clubeId: string;
  jovens: JovemDaBase[];
  /** Contador dos ids (negativos) dos jovens. */
  proximoId: number;
}
