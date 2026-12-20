import { Fragment, useMemo, useState } from "react";
import { comArtigo } from "../../engine/artigos";
import { rotuloDaTemporada } from "../../engine/ciclos";
import { anosMaximos, cicloDoClubeId, pedidoDeRenovacao, renovarContrato, ultimoAno } from "../../engine/contratos";
import { emprestar, interessadosNoEmprestimo, motivoParaNaoEmprestar } from "../../engine/emprestimos";
import { forcaDoTime } from "../../engine/forca";
import { NOMES_CARACTERISTICA, NOMES_POSICAO, fatorEnergia } from "../../engine/forca";
import { formatarDinheiro } from "../../engine/financas";
import { formatarNota, notaMedia } from "../../engine/notas";
import { valorMercado } from "../../engine/gerador";
import { dispensar, elencoDe, leiloar, multaDaDispensa, podeSair, precoPedido, tirarDaVenda } from "../../engine/mercado";
import { BASE } from "../../engine/constantes";
import { BaseDoClube } from "./Base";
import type { Jogador, Posicao } from "../../engine/tipos";
import { BandeiraJogador, Barra, Cartao, ComFichaAoLado, Escudo, Folha, Opcoes, Pos } from "../componentes";
import { NOMES_NACIONALIDADE } from "../formatos";
import { useJogo, useLoja } from "../store";

const ORDEM: Posicao[] = ["G", "L", "Z", "M", "A"];
const nota = (n?: number) => (n == null ? "–" : formatarNota(n));

/** `semAVenda`: em Meus à venda (Mercado) todos estão à venda, e a etiqueta só tiraria espaço do nome. */
export function Situacao({ j, semAVenda }: { j: Jogador; semAVenda?: boolean }) {
  const estado = useJogo();
  const meu = j.clubeId === estado.tecnico.clubeId;
  const fimDeContrato = meu && !j.emprestimo && ultimoAno(estado, j);
  return (
    <>
      {meu && j.emprestimo && <span className="chip azul" title="Volta ao clube dono no fim da temporada">Emprestado</span>}
      {fimDeContrato && <span className="chip amarelo" title="Contrato termina nesta temporada">Fim de contrato</span>}
      {j.lesaoDias > 0 && <span className="chip vermelho" title="Lesionado">Lesão {j.lesaoDias}d</span>}
      {j.suspensaoJogos > 0 && <span className="chip vermelho" title="Suspenso">Suspenso</span>}
      {j.amarelosAcumulados === 2 && j.suspensaoJogos === 0 && <span className="chip amarelo" title="Pendurado com 2 amarelos">2 CA</span>}
      {j.aVenda && !semAVenda && <span className="chip amarelo">À venda</span>}
      {j.convocado && estado.clubes[j.convocado] && (
        <span className="chip azul" title="Está com a seleção e não joga pelo clube até voltar">Seleção {estado.clubes[j.convocado].sigla}</span>
      )}
    </>
  );
}

export function LinhaJogador({ j, aoTocar, direita, semAVenda, anel, escolhido }: { j: Jogador; aoTocar?: () => void; direita?: React.ReactNode; semAVenda?: boolean; anel?: boolean; escolhido?: boolean }) {
  // No Elenco (R157), a força vai num anel como no campinho: verde, amarelo cansado e vermelho fora de combate.
  const corDoAnel = j.lesaoDias > 0 || j.suspensaoJogos > 0 ? "vermelho" : j.energia < 70 ? "amarelo" : "verde";
  return (
    <button className={`item${escolhido ? " escolhido" : ""}`} onClick={aoTocar} aria-current={escolhido || undefined}>
      <Pos pos={j.posicao} />
      <div className="cresce">
        <div className="linha" style={{ gap: 6 }}>
          <BandeiraJogador nacionalidade={j.nacionalidade} />
          <span className="negrito corta pequeno">{j.nome}</span>
          <Situacao j={j} semAVenda={semAVenda} />
        </div>
        <div className="mini fraco corta">
          {j.idade} anos{j.posicao === "L" ? ` · ${j.lado === "D" ? "direita" : "esquerda"}` : ""}
          {j.caracteristicas.length ? ` · ${j.caracteristicas.map((c) => NOMES_CARACTERISTICA[c]).join(", ")}` : ""}
        </div>
        <div style={{ width: 70, marginTop: 4 }}><Barra valor={j.energia} /></div>
      </div>
      {direita}
      {anel ? <div className={`forca anel ${corDoAnel}`}>{j.forca}</div> : <div className="forca" style={{ fontSize: "1.1rem" }}>{j.forca}</div>}
    </button>
  );
}

/** Renovação no último ano do contrato: o salário que ele pede e por quantas temporadas. */
function Renovacao({ j, aoVoltar }: { j: Jogador; aoVoltar: () => void }) {
  const estado = useJogo();
  const { atualizar, avisar } = useLoja();
  const maximo = anosMaximos(j.idade);
  const [anos, setAnos] = useState(String(Math.min(2, maximo)));
  const pedido = pedidoDeRenovacao(estado, j);
  const renovar = () => {
    const r = renovarContrato(estado, j.id, Number(anos));
    avisar(r.texto);
    atualizar();
    if (r.ok) aoVoltar();
  };
  return (
    <>
      <p className="pequeno">{j.nome} pede <b>{formatarDinheiro(pedido)}/mês</b> para renovar. Hoje ganha {formatarDinheiro(j.salario)}/mês.</p>
      <div className="pequeno fraco">Por quanto tempo?</div>
      <Opcoes opcoes={Array.from({ length: maximo }, (_, i) => ({ valor: String(i + 1), rotulo: i ? `${i + 1} anos` : "1 ano" }))} valor={anos} aoMudar={setAnos} />
      {maximo < 3 && <p className="mini fraco">Com {j.idade} anos, ele aceita no máximo {maximo === 1 ? "1 ano" : `${maximo} anos`}.</p>}
      <button className="botao primario cheio" onClick={renovar}>Renovar até {estado.temporada + Number(anos)} por {formatarDinheiro(pedido)}/mês</button>
      <button className="botao cheio" onClick={aoVoltar}>Voltar</button>
    </>
  );
}

/** Os clubes que aceitam o jogador emprestado até o fim da temporada. */
function Emprestimo({ j, aoVoltar, aoFechar }: { j: Jogador; aoVoltar: () => void; aoFechar: () => void }) {
  const estado = useJogo();
  const { atualizar, avisar } = useLoja();
  const clubes = useMemo(() => interessadosNoEmprestimo(estado, j), [estado, j]);
  const escolher = (id: string) => {
    const r = emprestar(estado, j.id, id);
    avisar(r.texto);
    atualizar();
    if (r.ok) aoFechar();
  };
  return (
    <>
      <p className="pequeno">Quem recebe {j.nome} paga o salário dele até o fim de {estado.temporada}, e ele ganha jogos. Na virada ele volta.</p>
      {clubes.length ? (
        <div className="lista">
          {clubes.map((id) => {
            const c = estado.clubes[id];
            return (
              <button key={id} className="item" onClick={() => escolher(id)} aria-label={`Emprestar ${comArtigo("ao", c)}`}>
                <Escudo clube={c} tamanho={30} />
                <div className="cresce">
                  <div className="negrito pequeno">{c.nome}</div>
                  <div className="mini fraco">Série {c.serie} · força do time {Math.round(forcaDoTime(elencoDe(estado, id)))}</div>
                </div>
              </button>
            );
          })}
        </div>
      ) : <p className="pequeno fraco">Nenhum clube quer {j.nome} emprestado agora.</p>}
      <button className="botao cheio" onClick={aoVoltar}>Voltar</button>
    </>
  );
}

export function FolhaJogador({ jogadorId, aoFechar }: { jogadorId: number; aoFechar: () => void }) {
  const estado = useJogo();
  const { atualizar, avisar } = useLoja();
  const [renovando, setRenovando] = useState(false);
  const [emprestando, setEmprestando] = useState(false);
  const j = estado.jogadores[jogadorId];
  if (!j) return null;
  const meu = j.clubeId === estado.tecnico.clubeId;
  const clube = j.clubeId ? estado.clubes[j.clubeId] : undefined;
  const t = j.temporada;
  if (meu && renovando) {
    return (
      <Folha titulo={`Renovar com ${j.nome}`} aoFechar={aoFechar}>
        <Renovacao j={j} aoVoltar={() => setRenovando(false)} />
      </Folha>
    );
  }
  if (meu && emprestando) {
    return (
      <Folha titulo={`Emprestar ${j.nome}`} aoFechar={aoFechar}>
        <Emprestimo j={j} aoVoltar={() => setEmprestando(false)} aoFechar={aoFechar} />
      </Folha>
    );
  }
  const naoEmpresta = meu && !j.emprestimo ? motivoParaNaoEmprestar(estado, j) : null;
  const terminando = meu && !j.emprestimo && ultimoAno(estado, j);
  const alternarVenda = () => {
    // Pôr à venda faz o leilão na hora (venda rápida, R154): o maior lance aparece em Mercado → Meus à venda.
    let texto: string;
    if (j.aVenda) { tirarDaVenda(estado, j.id); texto = `${j.nome} saiu da lista de venda.`; }
    else texto = leiloar(estado, j.id).texto;
    atualizar();
    avisar(texto);
  };
  return (
    <Folha titulo={j.nome} aoFechar={aoFechar}>
      <div className="linha" style={{ flexWrap: "wrap", gap: 6 }}>
        <Pos pos={j.posicao} />
        <span className="pequeno">{NOMES_POSICAO[j.posicao]}{j.posicao === "L" ? ` (${j.lado === "D" ? "direita" : "esquerda"})` : ""}</span>
        <span className="pequeno fraco">· {j.idade} anos · <BandeiraJogador nacionalidade={j.nacionalidade} /> {NOMES_NACIONALIDADE[j.nacionalidade] ?? j.nacionalidade}</span>
        <Situacao j={j} />
      </div>
      <div className="linha" style={{ gap: 6 }}>
        {j.clubeFora ? (
          // Joga fora dos clubes do jogo (Europa, Ásia...): só joga pela seleção.
          <span className="pequeno">{j.clubeFora.nome}{j.clubeFora.pais ? ` (${j.clubeFora.pais})` : ""} <span className="fraco">· fora dos clubes do jogo</span></span>
        ) : clube ? <><Escudo clube={clube} tamanho={22} /><span className="pequeno">{clube.nome}</span></> : <span className="chip">Sem clube</span>}
        {clube && !j.clubeFora && j.contratoAte != null && <span className="pequeno fraco">· Contrato até {rotuloDaTemporada(cicloDoClubeId(estado, j.clubeId), j.contratoAte)}</span>}
      </div>
      {j.selecao && (j.selecao.jogos > 0 || j.convocado) && (
        <p className="pequeno">Pela seleção: {j.selecao.jogos} {j.selecao.jogos === 1 ? "jogo" : "jogos"} e {j.selecao.gols} {j.selecao.gols === 1 ? "gol" : "gols"}.</p>
      )}
      {j.emprestimo && clube && (
        <p className="pequeno">
          Emprestado {comArtigo("pelo", estado.clubes[j.emprestimo.de])} {comArtigo("ao", clube)} até o fim de {rotuloDaTemporada(cicloDoClubeId(estado, j.emprestimo.de), j.emprestimo.ate)}. Na virada ele volta.
        </p>
      )}
      {/* No último ano: renovar ou pôr à venda, lado a lado (R64). */}
      {terminando && (
        <div className="cartao compacto">
          <p className="pequeno">O contrato termina no fim de {estado.temporada}. Sem renovar, ele sai de graça na virada: renove ou ponha à venda.</p>
          <div className="linha" style={{ marginTop: 8, gap: 8 }}>
            <button className="botao primario pequeno cresce" onClick={() => setRenovando(true)}>Renovar contrato</button>
            <button className="botao pequeno cresce" onClick={alternarVenda}>{j.aVenda ? "Tirar da venda" : "Colocar à venda"}</button>
          </div>
        </div>
      )}
      <div className="cartao compacto">
        <div className="linha entre">
          <div className="centro"><div className="forca" style={{ fontSize: "1.8rem" }}>{j.forca}</div><div className="mini fraco">força</div></div>
          <div className="centro"><div className="negrito num">{Math.round(j.energia)}%</div><div className="mini fraco">energia</div></div>
          <div className="centro"><div className="negrito num">{formatarDinheiro(j.salario)}</div><div className="mini fraco">salário/mês</div></div>
          <div className="centro"><div className="negrito num">{formatarDinheiro(valorMercado(j))}</div><div className="mini fraco">valor</div></div>
        </div>
        <div style={{ marginTop: 10 }}><Barra valor={j.energia} /></div>
        <p className="mini muito-fraco" style={{ marginTop: 6 }}>Com essa energia ele rende {Math.round(fatorEnergia(j.energia) * 100)}% da força.</p>
      </div>
      <div className="opcoes">
        {j.caracteristicas.length ? j.caracteristicas.map((c) => <span key={c} className="chip verde">{NOMES_CARACTERISTICA[c]}</span>) : <span className="pequeno fraco">Sem características especiais.</span>}
      </div>
      <table className="tabela">
        <thead><tr><th></th><th>Jogos</th><th>Gols</th><th>Assist.</th><th>CA</th><th>CV</th><th>Nota</th></tr></thead>
        <tbody>
          <tr><td className="clube pequeno">Temporada</td><td>{t.jogos}</td><td>{t.gols}</td><td>{t.assistencias}</td><td>{t.amarelos}</td><td>{t.vermelhos}</td><td>{nota(notaMedia(t))}</td></tr>
          <tr><td className="clube pequeno">Carreira</td><td>{j.carreira.jogos + t.jogos}</td><td>{j.carreira.gols + t.gols}</td><td>{j.carreira.assistencias + t.assistencias}</td><td>{j.carreira.amarelos + t.amarelos}</td><td>{j.carreira.vermelhos + t.vermelhos}</td><td>{nota(notaMedia({ notas: (j.carreira.notas ?? 0) + (t.notas ?? 0), avaliados: (j.carreira.avaliados ?? 0) + (t.avaliados ?? 0) }))}</td></tr>
        </tbody>
      </table>
      {meu && !j.emprestimo && (
        <div className="coluna">
          <button className="botao cheio" disabled={!!naoEmpresta} onClick={() => setEmprestando(true)}>Emprestar até o fim da temporada</button>
          {naoEmpresta && <p className="mini fraco">{naoEmpresta}</p>}
          {!terminando && <button className="botao cheio" onClick={alternarVenda}>{j.aVenda ? "Tirar da venda" : "Colocar à venda"}</button>}
          <button
            className="botao perigo cheio"
            disabled={!podeSair(estado, j)}
            onClick={() => {
              const multa = multaDaDispensa(estado, j);
              if (!confirm(`Dispensar ${j.nome}? O clube paga ${formatarDinheiro(multa)} de multa (${multa / Math.max(1, j.salario)} ${multa === j.salario ? "salário" : "salários"}, metade do que falta no contrato).`)) return;
              const r = dispensar(estado, j.id);
              avisar(r.texto);
              atualizar();
              if (r.ok) aoFechar();
            }}
          >
            Dispensar
          </button>
        </div>
      )}
      {!meu && clube && <p className="pequeno fraco">Preço pedido {comArtigo("pelo", clube)}: <b>{formatarDinheiro(precoPedido(estado, j))}</b></p>}
    </Folha>
  );
}

/** Abas do Elenco (R194): a lista aceita mais abas depois (Titulares, Médico...). */
type AbaDoElenco = "jogadores" | "base";

function AbasDoElenco({ aba, aoMudar }: { aba: AbaDoElenco; aoMudar: (a: AbaDoElenco) => void }) {
  const estado = useJogo();
  const naBase = estado.base?.jovens.length ?? 0;
  return (
    <div className="abas-elenco">
      <Opcoes<AbaDoElenco>
        opcoes={[{ valor: "jogadores", rotulo: "Profissional" }, { valor: "base", rotulo: `Base · ${naBase}/${BASE.vagas}` }]}
        valor={aba}
        aoMudar={aoMudar}
      />
    </div>
  );
}

export function Elenco() {
  const [aba, setAba] = useState<AbaDoElenco>("jogadores");
  const topo = (
    <>
      <div className="linha entre"><h2>Elenco</h2></div>
      <AbasDoElenco aba={aba} aoMudar={setAba} />
    </>
  );
  if (aba === "base") return <BaseDoClube topo={topo} />;
  return <ElencoProfissional topo={topo} />;
}

function ElencoProfissional({ topo }: { topo: React.ReactNode }) {
  const estado = useJogo();
  const [filtro, setFiltro] = useState<Posicao | "todos">("todos");
  const [aberto, setAberto] = useState<number | null>(null);
  const versao = useLoja((s) => s.versao);
  const elenco = useMemo(
    () => elencoDe(estado, estado.tecnico.clubeId).sort((a, b) => ORDEM.indexOf(a.posicao) - ORDEM.indexOf(b.posicao) || b.forca - a.forca),
    [estado, versao],
  );
  const mediaDe = (js: Jogador[]) => Math.round(js.reduce((s, j) => s + j.forca, 0) / Math.max(1, js.length));
  const media = mediaDe(elenco);
  const idadeMedia = elenco.reduce((s, j) => s + j.idade, 0) / Math.max(1, elenco.length);
  const lesionados = elenco.filter((j) => j.lesaoDias > 0).length;
  const terminando = elenco.filter((j) => !j.emprestimo && ultimoAno(estado, j)).length;
  const meuId = estado.tecnico.clubeId;
  const fora = useMemo(() => Object.values(estado.jogadores).filter((j) => j.emprestimo?.de === meuId), [estado, versao, meuId]);
  // Setores (R157): cada posição com a média; o de menor média é o "setor mais fraco".
  const setores = ORDEM.map((p) => ({ p, js: elenco.filter((j) => j.posicao === p) })).filter((s) => s.js.length);
  const maisFraco = setores.length > 1 ? setores.reduce((a, b) => (mediaDe(b.js) < mediaDe(a.js) ? b : a)).p : undefined;
  const mostrados = filtro === "todos" ? setores : setores.filter((s) => s.p === filtro);

  return (
    <ComFichaAoLado vazio="Toque num jogador para ver a ficha dele aqui." ficha={aberto !== null && <FolhaJogador jogadorId={aberto} aoFechar={() => setAberto(null)} />}>
      {topo}
      <div className="pequeno fraco">{elenco.length} jogadores</div>
      <div className="resumo-elenco">
        <div><b>{media}</b><span>força média</span></div>
        <div><b>{idadeMedia.toFixed(1).replace(".", ",")}</b><span>idade média</span></div>
        <div><b>{terminando}</b><span>contrato no fim</span></div>
        <div><b>{lesionados}</b><span>lesionados</span></div>
      </div>
      <div className="filtro-posicao">
        <Opcoes
          opcoes={[{ valor: "todos", rotulo: "Todos" }, ...setores.map((s) => ({ valor: s.p, rotulo: `${s.p} ${s.js.length}` }))]}
          valor={filtro}
          aoMudar={setFiltro}
        />
      </div>
      {terminando > 0 && (
        <p className="mini fraco">
          {terminando === 1 ? "1 jogador está" : `${terminando} jogadores estão`} no último ano de contrato: toque no jogador para renovar ou pôr à venda, ou ele sai de graça no fim da temporada.
        </p>
      )}
      <div className="lista">
        {mostrados.map((s) => (
          <Fragment key={s.p}>
            <div className="grupo-elenco">
              <span>{NOMES_POSICAO[s.p]}s · média {mediaDe(s.js)}</span>
              {s.p === maisFraco && <span className="vermelho">setor mais fraco</span>}
            </div>
            {s.js.map((j) => <LinhaJogador key={j.id} j={j} anel escolhido={j.id === aberto} aoTocar={() => setAberto(j.id)} />)}
          </Fragment>
        ))}
      </div>
      {fora.length > 0 && (
        <Cartao titulo="Emprestados a outros clubes">
          <div className="coluna" style={{ gap: 8 }}>
            {fora.map((j) => (
              <div key={j.id} className="linha pequeno">
                <Pos pos={j.posicao} />
                <div className="cresce" style={{ minWidth: 0 }}>
                  <div className="linha" style={{ gap: 6 }}><BandeiraJogador nacionalidade={j.nacionalidade} /><span className="negrito corta">{j.nome}</span></div>
                  <div className="mini fraco corta">{estado.clubes[j.clubeId!].nome} · volta no fim de {j.emprestimo!.ate}</div>
                </div>
                <Escudo clube={estado.clubes[j.clubeId!]} tamanho={24} />
              </div>
            ))}
          </div>
        </Cartao>
      )}
    </ComFichaAoLado>
  );
}
