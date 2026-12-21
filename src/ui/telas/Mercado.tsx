import { useEffect, useMemo, useState } from "react";
import { comArtigo } from "../../engine/artigos";
import { formatarData } from "../../engine/calendario";
import { contratosTerminando } from "../../engine/contratos";
import { NOMES_CARACTERISTICA, NOMES_POSICAO } from "../../engine/forca";
import { aprovaSalario, folhaSalarial, formatarDinheiro, limiteDaFolha, motivoDaDiretoria } from "../../engine/financas";
import { ENCARGOS_FOLHA, LUVAS_MESES } from "../../engine/constantes";
import { valorMercado } from "../../engine/gerador";
import { motivoParaNaoPegar, pegarEmprestado, taxaDeEmprestimo } from "../../engine/emprestimos";
import { elencoDe, fazerOferta, leiloar, livres, luvasDoLivre, podeSair, precoPedido, propostasPendentes, salarioDoLivre, salarioDoReforco } from "../../engine/mercado";
import { estrangeirosNoElenco, fimDaJanela, limiteDeEstrangeiros, motivoDaJanela, motivoDosEstrangeiros, proximaAbertura } from "../../engine/regras";
import type { Clube, Jogador, Posicao } from "../../engine/tipos";
import { BandeiraJogador, ComFichaAoLado, Escudo, Folha, Opcoes, Pos, Segmentado } from "../componentes";
import { NOMES_NACIONALIDADE } from "../formatos";
import { useJogo, useLoja } from "../store";
import { NOME_REGIAO, PAISES, type Regiao } from "../../engine/torneios";
import { FolhaJogador, LinhaJogador, Situacao } from "./Elenco";

const POSICAO_MINUSCULA: Record<Posicao, string> = { G: "goleiro", L: "lateral", Z: "zagueiro", M: "meia", A: "atacante" };

/** O anel da força pelo nível: 85+ dourado, 75–84 verde, 65–74 azul, abaixo cinza (R186). */
function nivelDaForca(f: number): string {
  return f >= 85 ? "ouro" : f >= 75 ? "prata" : f >= 65 ? "bronze" : "base";
}

/**
 * A linha do jogador no Mercado (R186, prévia "E" escolhida pelo usuário): o escudo do clube com a posição, a bandeira e
 * o nome, o clube e a idade, quanto ele melhora o meu time ("▲ +N sobre seu goleiro"), o preço com "cabe no bolso" ou
 * "acima do caixa" (ou "acima da folha", quando o preço cabe mas a diretoria não aprova o salário, R195) e a força num anel.
 */
function LinhaMercado({ j, clube, preco, rotuloPreco, cabe, ganho, escolhido, aoTocar }: { j: Jogador; clube?: Clube; preco: number; rotuloPreco: string; cabe: "sim" | "caixa" | "folha"; ganho: number; escolhido?: boolean; aoTocar: () => void }) {
  return (
    <button className={`item linha-mercado${escolhido ? " escolhido" : ""}`} onClick={aoTocar} aria-current={escolhido || undefined}>
      <div className="clube-do-jogador">
        {clube ? <Escudo clube={clube} tamanho={26} /> : <span className="sem-clube">Livre</span>}
        <Pos pos={j.posicao} />
      </div>
      <div className="cresce">
        <div className="linha" style={{ gap: 6 }}>
          <BandeiraJogador nacionalidade={j.nacionalidade} />
          <span className="negrito corta pequeno">{j.nome}</span>
          <Situacao j={j} />
        </div>
        <div className="mini fraco corta">
          {clube ? `${clube.nome} · ` : ""}{j.idade} anos{j.posicao === "L" ? ` · ${j.lado === "D" ? "direita" : "esquerda"}` : ""}
        </div>
        {ganho > 0 && <span className="melhora">▲ +{ganho} sobre seu {POSICAO_MINUSCULA[j.posicao]}</span>}
      </div>
      <div className="preco-mercado">
        <span className={`num${cabe === "sim" ? "" : " vermelho"}`}>{formatarDinheiro(preco)}{rotuloPreco}</span>
        <span className={`cabe-no-bolso${cabe === "sim" ? " sim" : ""}`}>{cabe === "sim" ? "cabe no bolso" : cabe === "caixa" ? "acima do caixa" : "acima da folha"}</span>
      </div>
      <div className={`forca anel ${nivelDaForca(j.forca)}`}>{j.forca}</div>
    </button>
  );
}
import { AcoesDaProposta } from "./Mensagens";

type Vista = "buscar" | "livres" | "venda";

function FolhaOferta({ j, aoFechar }: { j: Jogador; aoFechar: () => void }) {
  const estado = useJogo();
  const { atualizar, avisar } = useLoja();
  const meu = estado.clubes[estado.tecnico.clubeId];
  const pedido = precoPedido(estado, j);
  const [oferta, setOferta] = useState(pedido);
  const clube = j.clubeId ? estado.clubes[j.clubeId] : undefined;
  const vende = podeSair(estado, j);

  const enviar = () => {
    const r = fazerOferta(estado, j.id, oferta);
    avisar(r.texto);
    atualizar();
    if (r.ok) aoFechar();
  };
  const naoEmpresta = clube ? motivoParaNaoPegar(estado, j) : null;
  const pedirEmprestado = () => {
    const r = pegarEmprestado(estado, j.id);
    avisar(r.texto);
    atualizar();
    if (r.ok) aoFechar();
  };

  return (
    <Folha titulo={j.nome} aoFechar={aoFechar}>
      <div className="linha" style={{ flexWrap: "wrap", gap: 6 }}>
        <Pos pos={j.posicao} />
        <span className="pequeno">{NOMES_POSICAO[j.posicao]} · {j.idade} anos · <BandeiraJogador nacionalidade={j.nacionalidade} /> {NOMES_NACIONALIDADE[j.nacionalidade] ?? j.nacionalidade} · força <b>{j.forca}</b></span>
        <Situacao j={j} />
      </div>
      <div className="opcoes">{j.caracteristicas.map((c) => <span key={c} className="chip verde">{NOMES_CARACTERISTICA[c]}</span>)}</div>
      <div className="linha pequeno" style={{ gap: 6 }}>
        {clube ? <><Escudo clube={clube} tamanho={22} /><span>{clube.nome}</span></> : <span className="chip">Sem clube</span>}
        <span className="fraco">· valor {formatarDinheiro(valorMercado(j))} · salário {formatarDinheiro(j.salario)}/mês</span>
      </div>
      {clube ? (
        <>
          {!vende && <p className="chip vermelho" style={{ whiteSpace: "normal" }}>{comArtigo("O", clube)} não vende: ficaria sem opções na posição.</p>}
          <label className="coluna" style={{ gap: 6 }}>
            <span className="pequeno fraco">Sua oferta: <b className="amarelo">{formatarDinheiro(oferta)}</b> (eles pedem cerca de {formatarDinheiro(pedido)})</span>
            <input type="number" inputMode="numeric" step={50_000} min={0} value={oferta} onChange={(e) => setOferta(Math.max(0, Number(e.target.value)))} />
          </label>
          <div className="opcoes">
            {[0.8, 0.9, 1, 1.1, 1.25].map((f) => (
              <button key={f} className="opcao" onClick={() => setOferta(Math.round((pedido * f) / 10_000) * 10_000)}>{f === 1 ? "Pedido" : `${Math.round(f * 100)}%`}</button>
            ))}
          </div>
          <p className="mini muito-fraco">Seu caixa: {formatarDinheiro(meu.caixa)}. O salário dele passa a ser {formatarDinheiro(salarioDoReforco(j))}/mês.</p>
          <LimiteDaFolha salario={salarioDoReforco(j)} j={j} />
          <button className="botao primario cheio" disabled={!vende || oferta > meu.caixa || !!motivoDeRegra(estado, j) || !!motivoDaDiretoria(estado, meu, salarioDoReforco(j))} onClick={enviar}>
            {oferta > meu.caixa ? "Caixa insuficiente" : `Oferecer ${formatarDinheiro(oferta)}`}
          </button>
          <button className="botao cheio" disabled={!!naoEmpresta} onClick={pedirEmprestado}>
            Pedir emprestado até o fim da temporada · taxa {formatarDinheiro(taxaDeEmprestimo(j))}
          </button>
          <p className="mini muito-fraco">{naoEmpresta ?? `Emprestado, ele joga por você até o fim de ${estado.temporada} (o salário é seu) e depois volta.`}</p>
        </>
      ) : (
        <>
          <p className="pequeno fraco">Jogador livre: não há custo de transferência. Ele pede {formatarDinheiro(salarioDoLivre(j))}/mês (com os encargos de {Math.round(ENCARGOS_FOLHA * 100)}%, {formatarDinheiro(salarioDoLivre(j) * (1 + ENCARGOS_FOLHA))}/mês) e <b>Luvas de {formatarDinheiro(luvasDoLivre(j))}</b> para assinar ({LUVAS_MESES} salários).</p>
          <LimiteDaFolha salario={salarioDoLivre(j)} j={j} livre />
          <button className="botao primario cheio" disabled={!!motivoDeRegra(estado, j, true) || !!motivoDaDiretoria(estado, meu, salarioDoLivre(j)) || meu.caixa < luvasDoLivre(j)} onClick={enviar}>
            {meu.caixa < luvasDoLivre(j) ? "Contratar · caixa insuficiente para as luvas" : "Contratar"}
          </button>
        </>
      )}
    </Folha>
  );
}

/** Janela fechada (compra) ou limite de estrangeiros (R139): o motivo da recusa, ou null. */
function motivoDeRegra(estado: ReturnType<typeof useJogo>, j: Jogador, livre?: boolean): string | null {
  const meu = estado.clubes[estado.tecnico.clubeId];
  return (livre ? null : motivoDaJanela(estado, meu)) ?? motivoDosEstrangeiros(estado, meu, j.nacionalidade);
}

/** O que a diretoria aprova de folha, e se ela aprova este salário (R138). */
function LimiteDaFolha({ salario, j, livre }: { salario: number; j: Jogador; livre?: boolean }) {
  const estado = useJogo();
  const meu = estado.clubes[estado.tecnico.clubeId];
  const recusa = motivoDeRegra(estado, j, livre) ?? motivoDaDiretoria(estado, meu, salario);
  if (recusa) return <p className="chip vermelho" style={{ whiteSpace: "normal" }}>{recusa}</p>;
  const folha = folhaSalarial(estado, meu.id) * (1 + ENCARGOS_FOLHA);
  return (
    <p className="mini muito-fraco">
      A diretoria aprova uma folha de até {formatarDinheiro(limiteDaFolha(estado, meu))}/mês com os encargos; hoje ela está em {formatarDinheiro(folha)}/mês.
    </p>
  );
}

/** Se a janela de transferências do clube está aberta, até quando, ou quando abre (R139). */
function SeloDaJanela() {
  const estado = useJogo();
  const meu = estado.clubes[estado.tecnico.clubeId];
  const limite = limiteDeEstrangeiros(meu);
  const fim = fimDaJanela(estado.data, meu);
  return (
    <p className="pequeno janela-de-transferencias">
      {fim
        ? <span className="chip verde">Janela aberta até {formatarData(fim)}</span>
        : <span className="chip vermelho">Janela fechada · abre em {formatarData(proximaAbertura(estado.data, meu))} · só livres</span>}
      {limite !== undefined && <span className="fraco"> · Estrangeiros {estrangeirosNoElenco(estado, meu)}/{limite}</span>}
    </p>
  );
}

/** Jogadores por página na busca do Mercado (R156). */
const POR_PAGINA = 50;

export function Mercado() {
  const estado = useJogo();
  const paisesComClube = new Set(Object.values(estado.clubes).flatMap((c) => (c.pais && c.serie !== "selecao" ? [c.pais] : [])));
  const versao = useLoja((s) => s.versao);
  const meuId = estado.tecnico.clubeId;
  const meu = estado.clubes[meuId];
  // Com proposta esperando resposta, o Mercado abre direto em Meus à venda (R63).
  const [vista, setVista] = useState<Vista>(() => (propostasPendentes(estado).length ? "venda" : "buscar"));
  const [posicao, setPosicao] = useState<Posicao | "todas">("todas");
  // Faixa de força (R151): "Força" = todas; senão de N a N + 9 (40 a 49 ... 90 a 99). Nada abaixo de 40 (decisão do usuário).
  const [forcaMin, setForcaMin] = useState(0);
  // Páginas e ordem (R156): a lista mostra todos, de 50 em 50; "Do mais forte" (do 49 para baixo) ou "Do mais fraco".
  const [pagina, setPagina] = useState(1);
  const [crescente, setCrescente] = useState(false);
  const [filtrosAbertos, setFiltrosAbertos] = useState(false);
  const [idadeMax, setIdadeMax] = useState(40);
  // Onde o jogador joga: "todas", uma série (A a D), "estadual" (clubes só do estadual) ou "pais:AR" (clubes de outro
  // país, das duas divisões).
  const [serie, setSerie] = useState<string>("todas");
  const [busca, setBusca] = useState("");
  // Nacionalidade do jogador (R191): "todas" ou o código ("ARG").
  const [nacionalidade, setNacionalidade] = useState("todas");
  // "Cabe no bolso" (R186): só quem dá para pagar (o preço pedido; nos livres, as luvas), até o "Preço até" (o caixa todo).
  const [bolso, setBolso] = useState(false);
  const [limiteBolso, setLimiteBolso] = useState<number | null>(null);
  const [aberto, setAberto] = useState<Jogador | null>(null);
  // A ficha de um jogador meu (a mesma do Elenco), aberta de Meus à venda (R65).
  const [ficha, setFicha] = useState<number | null>(null);
  const abrirFicha = (id: number) => { setAberto(null); setFicha(id); };

  // A proposta que está valendo por cada jogador meu (R62).
  const propostaPor = useMemo(() => new Map(propostasPendentes(estado).map((m) => [m.proposta!.jogadorId, m])), [estado, versao]);
  // No último ano de contrato e ainda fora da venda: dá para pôr à venda daqui (R64).
  const terminando = useMemo(
    () => contratosTerminando(estado).filter((j) => !j.aVenda && !propostaPor.has(j.id)).sort((a, b) => b.forca - a.forca),
    [estado, versao, propostaPor],
  );
  const { atualizar, avisar } = useLoja();
  const colocarAVenda = (j: Jogador) => {
    // Venda rápida (leilão, R154): o maior lance já vira proposta, aqui em Meus à venda.
    const r = leiloar(estado, j.id);
    atualizar();
    avisar(r.texto);
  };
  const caixaPositivo = Math.max(0, meu.caixa);
  const limite = Math.min(limiteBolso ?? caixaPositivo, caixaPositivo);
  // O que cada jogador custa agora: o preço pedido, ou as luvas do livre.
  const custo = (j: Jogador) => (j.clubeId ? precoPedido(estado, j) : luvasDoLivre(j));
  // O melhor do meu elenco em cada posição: o reforço "melhora o time" quando passa dele.
  const melhorMeu = useMemo(() => {
    const m: Record<Posicao, number> = { G: 0, L: 0, Z: 0, M: 0, A: 0 };
    for (const j of elencoDe(estado, meuId)) m[j.posicao] = Math.max(m[j.posicao], j.forca);
    return m;
  }, [estado, versao, meuId]);
  const filtrados = useMemo(() => {
    // Meus à venda: todos (os filtros não aparecem aqui), mais quem recebeu proposta sem estar à venda (R63); quem
    // tem proposta primeiro (R62).
    if (vista === "venda") {
      return elencoDe(estado, meuId)
        .filter((j) => j.aVenda || propostaPor.has(j.id))
        .sort((a, b) => Number(propostaPor.has(b.id)) - Number(propostaPor.has(a.id)) || b.forca - a.forca);
    }
    const termo = busca.trim().toLowerCase();
    const base = vista === "livres" ? livres(estado) : Object.values(estado.jogadores).filter((j) => {
      if (!j.clubeId || j.clubeId === meuId || j.emprestimo?.de === meuId) return false;
      const c = estado.clubes[j.clubeId];
      // Quem joga fora dos clubes do jogo (ligado à seleção) não está à venda.
      if (c.serie === "selecao") return false;
      // "Brasil" (R158): os clubes das Séries A a D e os que só jogam o estadual.
      if (serie === "pais:BR") return ["A", "B", "C", "D", "estadual"].includes(c.serie);
      return serie === "todas" || (serie.startsWith("pais:") ? c.pais === serie.slice(5) : c.serie === serie);
    });
    return base
      .filter((j) => (posicao === "todas" || j.posicao === posicao) && (!forcaMin || (j.forca >= forcaMin && j.forca <= forcaMin + 9)) && j.idade <= idadeMax && (nacionalidade === "todas" || j.nacionalidade === nacionalidade) && (!termo || j.nome.toLowerCase().includes(termo)))
      .sort((a, b) => (crescente ? a.forca - b.forca : b.forca - a.forca) || a.id - b.id);
  }, [estado, versao, vista, posicao, forcaMin, idadeMax, nacionalidade, serie, busca, meuId, propostaPor, crescente]);
  // As nacionalidades de quem está no Mercado (clubes e livres), pelo nome do país; o Brasil primeiro.
  const nacionalidades = useMemo(() => {
    const cods = new Set<string>();
    for (const j of Object.values(estado.jogadores)) {
      if (j.clubeId && estado.clubes[j.clubeId]?.serie === "selecao") continue;
      cods.add(j.nacionalidade);
    }
    const nome = (c: string) => NOMES_NACIONALIDADE[c] ?? c;
    return [...cods].sort((a, b) => Number(b === "BRA") - Number(a === "BRA") || nome(a).localeCompare(nome(b), "pt-BR")).map((c) => ({ codigo: c, nome: nome(c) }));
  }, [estado, versao]);
  // Quem a diretoria aprova (R195): o preço (ou as luvas) cabe no caixa e o salário cabe no limite da folha.
  const aprova = useMemo(() => aprovaSalario(estado, meu), [estado, versao, meu]);
  const salario = (j: Jogador) => (j.clubeId ? salarioDoReforco(j) : salarioDoLivre(j));
  const cabe = (j: Jogador): "sim" | "caixa" | "folha" => (custo(j) > caixaPositivo ? "caixa" : aprova(salario(j)) ? "sim" : "folha");
  // Quem cabe entre os filtrados (para o destaque e para o filtro).
  const quemCabe = useMemo(() => (vista === "venda" ? [] : filtrados.filter((j) => cabe(j) === "sim")), [filtrados, vista, caixaPositivo, aprova]);
  const resultados = useMemo(
    () => (vista !== "venda" && bolso ? quemCabe.filter((j) => custo(j) <= limite) : filtrados),
    [filtrados, quemCabe, vista, bolso, limite],
  );
  // "Cabem no seu bolso": os 3 mais fortes que cabem no caixa e melhoram o time.
  const destaques = useMemo(() => quemCabe.filter((j) => j.forca > melhorMeu[j.posicao]).sort((a, b) => b.forca - a.forca).slice(0, 3), [quemCabe, melhorMeu]);
  const totalPaginas = Math.max(1, Math.ceil(resultados.length / POR_PAGINA));
  // Filtro novo volta para a página 1; a página nunca passa da última.
  useEffect(() => setPagina(1), [vista, posicao, forcaMin, idadeMax, nacionalidade, serie, busca, crescente, bolso, limite]);
  const paginaAtual = Math.min(pagina, totalPaginas);
  const visiveis = vista === "venda" ? resultados : resultados.slice((paginaAtual - 1) * POR_PAGINA, paginaAtual * POR_PAGINA);
  const paginas = vista !== "venda" && resultados.length > 0 && (
    <div className="paginas linha entre">
      <span className="pequeno fraco">
        {((paginaAtual - 1) * POR_PAGINA + 1).toLocaleString("pt-BR")}–{Math.min(paginaAtual * POR_PAGINA, resultados.length).toLocaleString("pt-BR")} de {resultados.length.toLocaleString("pt-BR")}
      </span>
      <div className="linha" style={{ gap: 6 }}>
        <button className="botao pequeno" aria-label="Página anterior" disabled={paginaAtual <= 1} onClick={() => setPagina(paginaAtual - 1)}>‹</button>
        <select value={paginaAtual} onChange={(e) => setPagina(Number(e.target.value))} aria-label="Ir para a página">
          {Array.from({ length: totalPaginas }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1} / {totalPaginas}</option>)}
        </select>
        <button className="botao pequeno" aria-label="Próxima página" disabled={paginaAtual >= totalPaginas} onClick={() => setPagina(paginaAtual + 1)}>›</button>
      </div>
    </div>
  );
  // Filtros ligados (R158): viram etiquetas com ✕ e o número no botão de filtro.
  const nomeOnde = serie === "todas" ? "" : serie === "pais:BR" ? "Brasil" : serie.startsWith("pais:") ? PAISES[serie.slice(5)]?.pais ?? serie : serie === "estadual" ? "Só estadual" : `Série ${serie}`;
  const ligados = [
    ...(forcaMin ? [{ rotulo: `Força ${forcaMin} a ${forcaMin + 9}`, tirar: () => setForcaMin(0) }] : []),
    ...(vista === "buscar" && serie !== "todas" ? [{ rotulo: nomeOnde, tirar: () => setSerie("todas") }] : []),
    ...(nacionalidade !== "todas" ? [{ rotulo: NOMES_NACIONALIDADE[nacionalidade] ?? nacionalidade, tirar: () => setNacionalidade("todas") }] : []),
    ...(idadeMax !== 40 ? [{ rotulo: `Até ${idadeMax} anos`, tirar: () => setIdadeMax(40) }] : []),
    ...(crescente ? [{ rotulo: "Do mais fraco", tirar: () => setCrescente(false) }] : []),
  ];
  const limparFiltros = () => { setForcaMin(0); setSerie("todas"); setIdadeMax(40); setNacionalidade("todas"); setCrescente(false); };

  return (
    <ComFichaAoLado
      vazio="Toque num jogador para ver a ficha dele aqui."
      ficha={aberto ? <FolhaOferta j={aberto} aoFechar={() => setAberto(null)} /> : ficha != null ? <FolhaJogador jogadorId={ficha} aoFechar={() => setFicha(null)} /> : null}
    >
      <div className="linha entre">
        <h2>Mercado</h2>
        <span className="pequeno fraco caixa-do-mercado">Caixa <b className={meu.caixa < 0 ? "vermelho" : "verde"}>{formatarDinheiro(meu.caixa)}</b></span>
      </div>
      <SeloDaJanela />
      <Segmentado
        opcoes={[
          { valor: "buscar", rotulo: "Buscar" },
          { valor: "livres", rotulo: "Livres" },
          { valor: "venda", rotulo: <>Meus à venda{propostaPor.size > 0 && <span className="selo-numero">{propostaPor.size}</span>}</> },
        ]}
        valor={vista}
        aoMudar={setVista}
      />
      {vista !== "venda" && (
        <div className="coluna">
          <div className="busca-mercado">
            <input placeholder="Buscar por nome" value={busca} onChange={(e) => setBusca(e.target.value)} />
            <button className="botao-filtro" aria-label={ligados.length ? `Filtros (${ligados.length} ${ligados.length === 1 ? "ligado" : "ligados"})` : "Filtros"} onClick={() => setFiltrosAbertos(true)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4" /></svg>
              {ligados.length > 0 && <span className="selo-filtro">{ligados.length}</span>}
            </button>
          </div>
          <div className="chips-do-mercado">
            <button className={`chip-bolso${bolso ? " ligado" : ""}`} aria-pressed={bolso} onClick={() => setBolso(!bolso)}>
              💰 Cabe no bolso{bolso ? " ✕" : ""}
            </button>
            <Opcoes opcoes={[{ valor: "todas", rotulo: "Todas" }, ...(["G", "L", "Z", "M", "A"] as Posicao[]).map((p) => ({ valor: p, rotulo: p }))]} valor={posicao} aoMudar={setPosicao} />
          </div>
          {bolso && caixaPositivo > 0 && (
            <label className="preco-ate">
              <span className="linha entre mini fraco">
                <span>Preço até</span>
                <b>{formatarDinheiro(limite)}{limite >= caixaPositivo ? " (todo o caixa)" : ""}</b>
              </span>
              <input type="range" aria-label="Preço até" min={0} max={caixaPositivo} step={50_000} value={limite} onChange={(e) => setLimiteBolso(Number(e.target.value))} />
            </label>
          )}
          {ligados.length > 0 && (
            <div className="filtros-ligados">
              {ligados.map((f) => <button key={f.rotulo} className="chip-filtro" onClick={f.tirar}>{f.rotulo} ✕</button>)}
            </div>
          )}
        </div>
      )}
      {filtrosAbertos && vista !== "venda" && (
        <Folha titulo="Filtros" aoFechar={() => setFiltrosAbertos(false)}>
          <div className="grupo-filtro" role="group" aria-label="Força">
            <div className="mini fraco">Força</div>
            <Opcoes opcoes={[0, 40, 50, 60, 70, 80, 90].map((f) => ({ valor: String(f), rotulo: f ? `${f} a ${f + 9}` : "Todas" }))} valor={String(forcaMin)} aoMudar={(v) => setForcaMin(Number(v))} />
          </div>
          {vista === "buscar" && (
            <label className="grupo-filtro">
              <span className="mini fraco">Onde joga</span>
              <select value={serie} onChange={(e) => setSerie(e.target.value)} aria-label="Onde joga">
                <option value="todas">Mundo inteiro</option>
                <option value="pais:BR">Brasil (Séries A a D)</option>
                <option value="A">Série A</option>
                <option value="B">Série B</option>
                <option value="C">Série C</option>
                <option value="D">Série D</option>
                <option value="estadual">Só estadual</option>
                {/* Só os países com clubes no jogo, por região. */}
                {(Object.keys(NOME_REGIAO) as Regiao[]).map((r) => {
                  const daRegiao = Object.entries(PAISES).filter(([codigo, p]) => p.regiao === r && paisesComClube.has(codigo));
                  return daRegiao.length ? (
                    <optgroup key={r} label={NOME_REGIAO[r]}>
                      {daRegiao.map(([codigo, p]) => <option key={codigo} value={`pais:${codigo}`}>{p.pais}</option>)}
                    </optgroup>
                  ) : null;
                })}
              </select>
            </label>
          )}
          <label className="grupo-filtro">
            <span className="mini fraco">Nacionalidade</span>
            <select value={nacionalidade} onChange={(e) => setNacionalidade(e.target.value)} aria-label="Nacionalidade">
              <option value="todas">Todas</option>
              {nacionalidades.map((n) => <option key={n.codigo} value={n.codigo}>{n.nome}</option>)}
            </select>
          </label>
          <div className="grupo-filtro" role="group" aria-label="Idade">
            <div className="mini fraco">Idade</div>
            <Opcoes opcoes={[40, 21, 24, 27, 30, 33].map((i) => ({ valor: String(i), rotulo: i === 40 ? "Todas" : `Até ${i}` }))} valor={String(idadeMax)} aoMudar={(v) => setIdadeMax(Number(v))} />
          </div>
          <div className="grupo-filtro" role="group" aria-label="Ordem">
            <div className="mini fraco">Ordem</div>
            <Opcoes opcoes={[{ valor: "desc", rotulo: "Do mais forte" }, { valor: "asc", rotulo: "Do mais fraco" }]} valor={crescente ? "asc" : "desc"} aoMudar={(v) => setCrescente(v === "asc")} />
          </div>
          <div className="linha" style={{ gap: 8 }}>
            <button className="botao cresce" onClick={limparFiltros}>Limpar</button>
            <button className="botao primario cresce" onClick={() => setFiltrosAbertos(false)}>
              Ver {resultados.length.toLocaleString("pt-BR")} {resultados.length === 1 ? "jogador" : "jogadores"}
            </button>
          </div>
        </Folha>
      )}
      {vista === "buscar" && !bolso && !busca.trim() && destaques.length > 0 && (
        <section className="cabem-no-bolso">
          <div className="linha entre">
            <h3>Cabem no seu bolso</h3>
            <button className="ver-todos" onClick={() => setBolso(true)}>Ver todos ›</button>
          </div>
          {destaques.map((j) => (
            <button key={j.id} className="destaque" onClick={() => { setFicha(null); setAberto(j); }}>
              {j.clubeId && <Escudo clube={estado.clubes[j.clubeId]} tamanho={24} />}
              <div className="cresce">
                <div className="negrito corta pequeno">{j.nome}</div>
                <div className="mini corta"><span className="ganho">▲ +{j.forca - melhorMeu[j.posicao]} no time</span> · {NOMES_POSICAO[j.posicao]} · {j.idade} anos</div>
              </div>
              <span className="num">{formatarDinheiro(custo(j))}</span>
              <span className="forca-destaque">{j.forca}</span>
            </button>
          ))}
        </section>
      )}
      {vista !== "venda" && bolso && (
        <h3 className="contagem-bolso">{resultados.length.toLocaleString("pt-BR")} {resultados.length === 1 ? "cabe" : "cabem"} no bolso</h3>
      )}
      {vista === "venda" && <p className="mini muito-fraco">Coloque jogadores à venda pela tela do Elenco. As propostas aparecem aqui, embaixo de cada jogador, e também nas mensagens.</p>}
      {paginas}
      <div className="lista">
        {resultados.length === 0 && <p className="vazio">{vista === "venda" ? "Nenhum jogador seu à venda." : "Nenhum jogador encontrado."}</p>}
        {vista === "venda" && resultados.map((j) => {
          const m = propostaPor.get(j.id);
          const comprador = m ? estado.clubes[m.proposta!.clubeId] : undefined;
          return (
            <div key={j.id} className="a-venda">
              <LinhaJogador j={j} semAVenda aoTocar={() => abrirFicha(j.id)} direita={<span className="mini fraco num">{formatarDinheiro(valorMercado(j))}</span>} />
              {m && comprador ? (
                <div className="proposta-a-venda">
                  <div className="linha pequeno" style={{ gap: 6 }}>
                    <Escudo clube={comprador} tamanho={18} />
                    <span>Proposta {comArtigo("do", comprador)}: <b>{formatarDinheiro(m.proposta!.valor)}</b> · vale até {formatarData(m.proposta!.validaAte)}</span>
                  </div>
                  {m.proposta!.leilao && <span className="mini fraco">{m.texto}</span>}
                  {!j.aVenda && <span className="mini fraco">Ele não estava à venda.</span>}
                  <AcoesDaProposta m={m} />
                </div>
              ) : (
                <p className="mini muito-fraco sem-proposta">Sem proposta por enquanto.</p>
              )}
            </div>
          );
        })}
        {vista === "venda" && terminando.length > 0 && (
          <div className="contrato-terminando">
            <h3 className="pequeno fraco">Contrato terminando</h3>
            <p className="mini muito-fraco">Saem de graça no fim de {estado.temporada} se você não renovar. À venda, chegam propostas por eles.</p>
            {terminando.map((j) => (
              <div key={j.id} className="item">
                {/* Tocar no jogador abre a ficha; o botão do lado põe à venda direto. */}
                <button className="abrir-ficha cresce" onClick={() => abrirFicha(j.id)}>
                  <Pos pos={j.posicao} />
                  <div className="cresce">
                    <div className="linha" style={{ gap: 6 }}><BandeiraJogador nacionalidade={j.nacionalidade} /><span className="negrito corta pequeno">{j.nome}</span></div>
                    <div className="mini fraco corta">{j.idade} anos · força {j.forca}</div>
                  </div>
                </button>
                <button className="botao pequeno" onClick={() => colocarAVenda(j)}>Colocar à venda</button>
              </div>
            ))}
          </div>
        )}
        {vista !== "venda" && visiveis.map((j) => {
          const c = j.clubeId ? estado.clubes[j.clubeId] : undefined;
          const preco = vista === "livres" ? salarioDoLivre(j) : precoPedido(estado, j);
          return (
            <LinhaMercado
              key={j.id}
              j={j}
              clube={c}
              preco={preco}
              rotuloPreco={vista === "livres" ? "/mês" : ""}
              cabe={cabe(j)}
              ganho={j.forca - melhorMeu[j.posicao]}
              escolhido={aberto?.id === j.id}
              aoTocar={() => { setFicha(null); setAberto(j); }}
            />
          );
        })}
      </div>
      {paginas}
    </ComFichaAoLado>
  );
}
