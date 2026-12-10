import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { hashTexto } from "../engine/rng";
import { bandeira, ehSelecao, paisDaSelecao } from "../engine/selecoes";
import type { Clube, EstadoJogo, Posicao } from "../engine/tipos";
import FOLHA_BANDEIRAS from "./bandeiras.json";
import { bandeiraDaNacionalidade } from "./formatos";
import { marcarFolhas } from "./movimento";
import { useLoja } from "./store";
import { chaveDaCompeticao } from "./temasDasCopas";
import { useColunas } from "./telaLarga";

// ---- bandeiras ----------------------------------------------------------------------

const POSICAO_NA_FOLHA = new Map(FOLHA_BANDEIRAS.codigos.map((c, i) => [c, i]));

/**
 * Bandeira de um país (o código das seleções do jogo: "BR", "EN", "XS"...), da folha `public/bandeiras.png`
 * (`tools/bandeiras/folha.py`): imagem, porque o Windows não desenha a bandeira em emoji (R124). Sem o país na folha, o
 * emoji. `altura` em px; a largura é 3:2.
 */
export function Bandeira({ pais, altura = 14, className = "bandeira", titulo }: { pais?: string; altura?: number; className?: string; titulo?: string }) {
  const codigo = pais?.toUpperCase();
  const i = codigo ? POSICAO_NA_FOLHA.get(codigo) : undefined;
  const acessivel = titulo ? { title: titulo, role: "img", "aria-label": titulo } : { "aria-hidden": true };
  if (i === undefined) {
    return <span className={className} data-pais={codigo ?? ""} {...acessivel}>{codigo ? bandeira(codigo) : "🏳️"}</span>;
  }
  const f = FOLHA_BANDEIRAS;
  const escala = altura / f.altura;
  const style = {
    display: "inline-block", flexShrink: 0, verticalAlign: "middle",
    width: Math.round(f.largura * escala), height: altura,
    backgroundImage: "url(bandeiras.png)", backgroundRepeat: "no-repeat",
    backgroundSize: `${f.colunas * f.largura * escala}px ${f.linhas * f.altura * escala}px`,
    backgroundPosition: `-${(i % f.colunas) * f.largura * escala}px -${Math.floor(i / f.colunas) * f.altura * escala}px`,
  };
  return <span className={className} data-pais={codigo} style={style} {...acessivel} />;
}

/** A bandeira pequena do país do jogador, ao lado do nome (pedido do usuário, R97). */
export function BandeiraJogador({ nacionalidade }: { nacionalidade: string }) {
  const { codigo, pais } = bandeiraDaNacionalidade(nacionalidade);
  return <Bandeira pais={codigo} altura={12} className="bandeira-jogador" titulo={pais} />;
}

// ---- escudo ------------------------------------------------------------------------

function luminancia(hex: string): number {
  const v = parseInt(hex.replace("#", ""), 16);
  const [r, g, b] = [(v >> 16) & 255, (v >> 8) & 255, v & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Escudo do clube: o importado neste aparelho, se houver; senão o do jogo (`public/escudos/<id>.png`, da
 * prancha que o usuário mandou); se a imagem não carregar, um escudo desenhado com as cores e a sigla.
 */
/** Imagens de escudo que não carregaram nesta sessão (os clubes sem escudo não tentam de novo a cada tela). */
const ESCUDOS_QUE_FALTAM = new Set<string>();

export function Escudo({ clube, tamanho = 32 }: { clube: Pick<Clube, "id" | "sigla" | "cores">; tamanho?: number }) {
  const importado = useLoja((s) => s.escudos[clube.id]);
  const [falharam, setFalharam] = useState<string[]>([]);
  const imagem = [importado, `escudos/${clube.id}.png`].find((src): src is string => !!src && !falharam.includes(src) && !ESCUDOS_QUE_FALTAM.has(src));
  if (imagem) {
    return (
      <img className="escudo" src={imagem} width={tamanho} height={tamanho} alt="" style={{ flexShrink: 0, objectFit: "contain" }}
        onError={() => { ESCUDOS_QUE_FALTAM.add(imagem); setFalharam((f) => [...f, imagem]); }} />
    );
  }
  // Seleção sem a imagem do escudo (`escudos/sel-<país>.png`, R124): a bandeira do país, no mesmo tamanho.
  if (ehSelecao(clube.id)) {
    return (
      <span className="escudo bandeira-escudo" aria-hidden="true" style={{ width: tamanho, height: tamanho }}>
        <Bandeira pais={paisDaSelecao(clube.id)} altura={Math.round(tamanho * 0.6)} className="bandeira" />
      </span>
    );
  }
  const { primaria, secundaria } = clube.cores;
  const modelo = hashTexto(clube.id) % 4;
  const corTexto = luminancia(primaria) > 0.45 ? "#111" : "#fff";
  const contorno = "M10 6 H90 V46 C90 74 68 88 50 96 C32 88 10 74 10 46 Z";
  const idClip = `e-${clube.id}`;
  return (
    <svg className="escudo" width={tamanho} height={tamanho} viewBox="0 0 100 100" aria-hidden="true" style={{ flexShrink: 0 }}>
      <defs>
        <clipPath id={idClip}><path d={contorno} /></clipPath>
      </defs>
      <g clipPath={`url(#${idClip})`}>
        <rect width="100" height="100" fill={primaria} />
        {modelo === 0 && <rect y="58" width="100" height="14" fill={secundaria} />}
        {modelo === 1 && [20, 50, 80].map((x) => <rect key={x} x={x - 6} width="12" height="100" fill={secundaria} opacity="0.9" />)}
        {modelo === 2 && <path d="M0 30 L30 0 L48 0 L0 48 Z M100 70 L70 100 L52 100 L100 52 Z" fill={secundaria} />}
        {modelo === 3 && <rect x="50" width="50" height="100" fill={secundaria} />}
        {(modelo === 1 || modelo === 3) && <rect y="34" width="100" height="30" fill={primaria} />}
      </g>
      <path d={contorno} fill="none" stroke="rgb(255 255 255 / 0.55)" strokeWidth="4" />
      <text
        x="50" y="50" textAnchor="middle" dominantBaseline="middle"
        fontSize={clube.sigla.length > 3 ? 22 : 27} fontWeight="800"
        fill={corTexto}
        fontFamily="-apple-system, system-ui, sans-serif"
      >
        {clube.sigla}
      </text>
    </svg>
  );
}

// ---- ícones ---------------------------------------------------------------------------

const CAMINHOS: Record<string, ReactNode> = {
  clube: <path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3z" />,
  elenco: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" /><circle cx="17" cy="9" r="2.5" /><path d="M16 14.2c2.8.3 5 2.6 5 5.8" /></>,
  tatica: <><rect x="3.5" y="3.5" width="17" height="17" rx="2" /><path d="M3.5 12h17" /><circle cx="12" cy="12" r="3" /></>,
  tabelas: <><path d="M7 4h10v4a5 5 0 01-10 0V4z" /><path d="M7 6H4v1a3 3 0 003 3M17 6h3v1a3 3 0 01-3 3M12 13v4M8 20h8" /></>,
  mercado: <><path d="M4 8h13l-3-3M20 16H7l3 3" /></>,
  config: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z" /></>,
  mensagens: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
  voltar: <path d="M15 18l-6-6 6-6" />,
  subir: <path d="M12 19V5M6 11l6-6 6 6" />,
  fechar: <path d="M6 6l12 12M18 6L6 18" />,
  dinheiro: <><rect x="2.5" y="6" width="19" height="12" rx="2" /><circle cx="12" cy="12" r="2.6" /></>,
  historico: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  play: <path d="M8 5l11 7-11 7V5z" fill="currentColor" />,
  pausa: <><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" /><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" /></>,
  troca: <path d="M7 4v13l-3-3M17 20V7l3 3" />,
  busca: <><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4 4" /></>,
  som: <><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12" /></>,
  "tela-cheia": <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />,
  "sair-tela-cheia": <path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5" />,
  mudo: <><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M17 9l5 6M22 9l-5 6" /></>,
};

export function Icone({ nome }: { nome: keyof typeof CAMINHOS | string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {CAMINHOS[nome]}
    </svg>
  );
}

// ---- blocos ----------------------------------------------------------------------------

export function Cartao({ titulo, acao, children, compacto }: { titulo?: string; acao?: ReactNode; children: ReactNode; compacto?: boolean }) {
  return (
    <section className={`cartao${compacto ? " compacto" : ""}`}>
      {(titulo || acao) && (
        <div className="cabeca">
          {titulo && <h3>{titulo}</h3>}
          {acao}
        </div>
      )}
      {children}
    </section>
  );
}

/**
 * Folha que sobe de baixo. Fica direto no <body>: dentro de uma área com rolagem, o Safari do
 * iPhone a desenharia por baixo da barra de abas (teste R16).
 */
export function Folha({ titulo, aoFechar, children }: { titulo?: ReactNode; aoFechar: () => void; children: ReactNode }) {
  // Na tela larga, a ficha do jogador fica ao lado da lista, na própria página (R176): sem véu nem janela.
  const naPagina = useContext(FolhaNaPagina);
  // Com a folha aberta, o aviso que chegou sozinho sai da frente e os próximos esperam ela fechar (R44).
  useEffect(() => {
    if (naPagina) return;
    useLoja.setState((s) => ({ folhasAbertas: s.folhasAbertas + 1, aviso: s.aviso?.sozinho ? null : s.aviso }));
    marcarFolhas(useLoja.getState().folhasAbertas);
    return () => {
      useLoja.setState((s) => ({ folhasAbertas: s.folhasAbertas - 1 }));
      marcarFolhas(useLoja.getState().folhasAbertas);
    };
  }, [naPagina]);
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") aoFechar(); };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [aoFechar]);
  const cabeca = titulo && (
    <div className="cabeca-folha">
      <h2 className="cresce">{titulo}</h2>
      <button className="icone-botao" onClick={aoFechar} aria-label="Fechar"><Icone nome="fechar" /></button>
    </div>
  );
  if (naPagina) {
    return (
      <section className="folha folha-na-pagina" aria-label={typeof titulo === "string" ? titulo : undefined}>
        {cabeca}
        {children}
      </section>
    );
  }
  return createPortal(
    <div className="veu" onClick={aoFechar} role="presentation">
      <div className="folha" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="alca" />
        {cabeca}
        {children}
      </div>
    </div>,
    document.body,
  );
}

/** Dentro dele, a `Folha` vira um painel na própria página (a ficha ao lado da lista, R176). */
const FolhaNaPagina = createContext(false);

/**
 * A lista com a ficha ao lado (R176): no notebook e no tablet deitado, a ficha do jogador (uma `Folha`) fica numa coluna à
 * direita da lista, sem cobrir nada; no celular e no tablet em pé, ela abre por cima, como sempre.
 */
export function ComFichaAoLado({ ficha, vazio, children }: { ficha: ReactNode; vazio: string; children: ReactNode }) {
  const colunas = useColunas();
  if (!colunas) return <>{children}{ficha}</>;
  return (
    <div className="em-colunas">
      <div className="coluna-principal">{children}</div>
      <aside className="ao-lado" aria-label="Ficha do jogador">
        <FolhaNaPagina.Provider value={true}>
          {ficha || <p className="vazio ficha-vazia">{vazio}</p>}
        </FolhaNaPagina.Provider>
      </aside>
    </div>
  );
}

export function Segmentado<T extends string>({ opcoes, valor, aoMudar }: { opcoes: { valor: T; rotulo: ReactNode }[]; valor: T; aoMudar: (v: T) => void }) {
  return (
    <div className="segmentado" role="tablist">
      {opcoes.map((o) => (
        <button key={o.valor} role="tab" aria-selected={o.valor === valor} className={o.valor === valor ? "ativo" : ""} onClick={() => aoMudar(o.valor)}>
          {o.rotulo}
        </button>
      ))}
    </div>
  );
}

export function Opcoes<T extends string>({ opcoes, valor, aoMudar }: { opcoes: { valor: T; rotulo: ReactNode }[]; valor: T; aoMudar: (v: T) => void }) {
  return (
    <div className="opcoes">
      {opcoes.map((o) => (
        <button key={o.valor} className={`opcao${o.valor === valor ? " ativa" : ""}`} aria-pressed={o.valor === valor} onClick={() => aoMudar(o.valor)}>
          {o.rotulo}
        </button>
      ))}
    </div>
  );
}

export function Barra({ valor, cor }: { valor: number; cor?: string }) {
  const v = Math.max(0, Math.min(100, valor));
  const c = cor ?? (v >= 70 ? "var(--esmeralda)" : v >= 45 ? "var(--dourado)" : "var(--vermelho)");
  return <div className="barra" role="meter" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100}><div style={{ width: `${v}%`, background: c }} /></div>;
}

export function Pos({ pos }: { pos: Posicao }) {
  return <span className={`posicao ${pos}`}>{pos}</span>;
}

export function Topo({ titulo, sub, aoVoltar, direita }: { titulo: ReactNode; sub?: ReactNode; aoVoltar?: () => void; direita?: ReactNode }) {
  return (
    <header className="topo">
      {aoVoltar && <button className="icone-botao" onClick={aoVoltar} aria-label="Voltar"><Icone nome="voltar" /></button>}
      <div className="cresce">
        <div className="titulo corta">{titulo}</div>
        {sub && <div className="sub corta">{sub}</div>}
      </div>
      {direita}
    </header>
  );
}

export function Aviso() {
  const aviso = useLoja((s) => s.aviso);
  const limpar = () => useLoja.setState({ aviso: null });
  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(limpar, 3500);
    return () => clearTimeout(t);
  }, [aviso]);
  if (!aviso) return null;
  return <div className="aviso" role="status" onClick={limpar} key={aviso.id}>{aviso.texto}</div>;
}

/** Os campeonatos com o símbolo em public/ligas (R161). */
const LIGAS = new Set(__LIGAS__);

/**
 * Chave do símbolo de um campeonato: a própria competição ("A", "CB", "E-SP", "L-AR2", "K-LIB"); nas de seleções, o tipo
 * ("S-copa-do-mundo"), que vale para todos os anos. Sem símbolo no jogo: undefined.
 */
export function chaveDoSimbolo(estado: EstadoJogo | undefined, competicao: string | undefined): string | undefined {
  const chave = chaveDaCompeticao(estado, competicao);
  return chave && LIGAS.has(chave) ? chave : undefined;
}

/** O símbolo do campeonato (o do Brasileirão, o da Libertadores...), pequeno, ao lado do nome; sem símbolo, nada. */
export function SimboloDaLiga({ competicao, tamanho = 22 }: { competicao: string | undefined; tamanho?: number }) {
  const estado = useLoja((s) => s.estado) ?? undefined;
  const chave = chaveDoSimbolo(estado, competicao);
  const [falhou, setFalhou] = useState(false);
  if (!chave || falhou) return null;
  return (
    <img className="simbolo-liga" data-liga={chave} src={`ligas/${chave}.png`} alt="" aria-hidden="true"
      style={{ height: tamanho }} onError={() => setFalhou(true)} />
  );
}
