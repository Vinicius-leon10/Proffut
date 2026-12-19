import { useEffect, useRef, useState } from "react";
import { formatarData } from "../../engine/calendario";
import { FICHAS } from "../../engine/jogo";
import { prontoParaOffline } from "../../save/aparelho";
import { apagarJogo, carregar, espacoLivre, importarTexto, ligarOContinuar, listarSaves, podeTrocarOContinuar, type ResumoSave } from "../../save/salvamento";
import { Escudo } from "../componentes";
import { esperarGravacaoAoSair, useLoja } from "../store";
import { fecharNovidade, INSTAGRAM, novidadeAberta } from "../novidade";

function ehIphone(): boolean {
  return /iPhone|iPad|iPod/.test(navigator.userAgent);
}

function instalado(): boolean {
  return (navigator as Navigator & { standalone?: boolean }).standalone === true || window.matchMedia("(display-mode: standalone)").matches;
}

export function Inicio() {
  const { iniciar, irParaTela, avisar } = useLoja();
  const [saves, setSaves] = useState<ResumoSave[] | null>(null);
  const arquivo = useRef<HTMLInputElement>(null);

  const [offline, setOffline] = useState(false);
  // Os jogos salvos ficam numa folha (R159), aberta pelo botão "Jogos salvos".
  const [verSalvos, setVerSalvos] = useState(false);
  const [novidade, setNovidade] = useState(novidadeAberta);

  useEffect(() => {
    // Antes de listar: o jogo do Continuar vai para um espaço, se ainda não estiver (saves antigos, R86).
    esperarGravacaoAoSair().then(ligarOContinuar).then(listarSaves).then(setSaves).catch(() => setSaves([]));
    prontoParaOffline().then(setOffline).catch(() => setOffline(false));
  }, []);

  const abrir = async (r: ResumoSave) => {
    try {
      // Abrir um espaço troca o jogo do Continuar: se aquele não está em nenhum espaço, pergunta antes (R85).
      if (r.espaco !== "auto" && r.espaco !== auto?.ligado && !(await podeTrocarOContinuar())) return;
      // O espaço ligado ao Continuar abre o Continuar: é o mesmo jogo, e o Continuar pode estar mais novo (na partida
      // ao vivo só ele é gravado a cada minuto; o app fechado no meio do jogo deixa o espaço no começo dela).
      const estado = await carregar(r.espaco === auto?.ligado ? "auto" : r.espaco);
      // O espaço aberto passa a acompanhar o jogo; o Continuar segue o espaço ligado a ele (R84).
      if (estado) iniciar(estado, r.espaco === "auto" ? r.ligado ?? null : r.espaco);
    } catch (e) {
      avisar((e as Error).message);
    }
  };

  const importar = async (f: File | undefined) => {
    if (!f) return;
    try {
      const estado = importarTexto(await f.text());
      if (!(await podeTrocarOContinuar())) return;
      iniciar(estado, (await espacoLivre()) ?? null);
      avisar("Save importado!");
    } catch (e) {
      avisar((e as Error).message);
    }
  };

  const apagarSave = async (r: ResumoSave) => {
    const mesmo = r.espaco === "auto" ? r.ligado : r.espaco === auto?.ligado ? "auto" : undefined;
    const onde = r.espaco === "auto" ? "o jogo do Continuar" : `o Espaço ${r.espaco}`;
    const junto = mesmo ? (r.espaco === "auto" ? ` e o Espaço ${mesmo} (é o mesmo jogo)` : " e o Continuar (é o mesmo jogo)") : "";
    if (!window.confirm(`Apagar ${onde}${junto}: ${r.clube}, técnico ${r.tecnico}? Não dá para desfazer.`)) return;
    await apagarJogo(r.espaco);
    setSaves(await listarSaves());
    avisar("Jogo apagado.");
  };

  const auto = saves?.find((s) => s.espaco === "auto");
  const espacos = saves?.filter((s) => s.espaco !== "auto") ?? [];
  const ficha = (id: string) => FICHAS.find((f) => f.id === id);
  // Uma lista só (R149): o jogo do Continuar aparece uma vez, em primeiro. Ligado a um espaço, é a linha desse espaço;
  // fora dos espaços, a linha do próprio Continuar.
  const ligado = auto?.ligado && espacos.some((r) => r.espaco === auto.ligado) ? auto.ligado : undefined;
  const linhas = [
    ...(auto && !ligado ? [{ r: auto, continuar: true }] : []),
    ...espacos.filter((r) => r.espaco === ligado).map((r) => ({ r, continuar: true })),
    ...espacos.filter((r) => r.espaco !== ligado).map((r) => ({ r, continuar: false })),
  ];

  const ultimo = linhas.find((l) => l.continuar)?.r;
  // Apagou o último jogo da folha: ela fecha.
  useEffect(() => {
    if (saves && linhas.length === 0) setVerSalvos(false);
  }, [saves, linhas.length]);

  const lixeira = (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" />
    </svg>
  );
  const iconeImportar = (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v12M17 8l-5-5-5 5M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    </svg>
  );
  const importarSave = (
    <button className="linha-abertura" onClick={() => arquivo.current?.click()}>{iconeImportar}<span>Importar save de arquivo</span></button>
  );

  const enderecoAntigo = noEnderecoAntigo();
  const iconeInstagram = (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  );

  return (
    <main className="inicio">
      {/* Estádio ao amanhecer (imagem escolhida pelo usuário) descendo para o verde-floresta. */}
      <div className="fundo-abertura" style={{ backgroundImage: "url(./abertura/estadio-amanhecer.webp)" }} aria-hidden="true" />
      <div className="marca">
        <h1>Proffut</h1>
        <p>Seja o técnico.</p>
        {offline && <span className="mini" data-offline="pronto">Funciona sem internet</span>}
        {novidade && !enderecoAntigo && (
          <a className="pilula-novidade" href={INSTAGRAM} target="_blank" rel="noopener noreferrer">
            <span className="selo-novo">NOVO</span>
            <span>{novidade.curto} ›</span>
          </a>
        )}
      </div>

      <div className="acoes-abertura">
        {ultimo ? (
          <>
            <button className="botao grande cheio primario continuar-abertura" onClick={() => abrir(ultimo)}>
              <span>Continuar</span>
              <span className="mini">{ultimo.clube} · {formatarData(ultimo.data)} · {ultimo.temporada}</span>
            </button>
            <button className="botao grande cheio contorno-abertura" onClick={() => irParaTela("novo")}>Novo jogo</button>
          </>
        ) : (
          <button className="botao grande cheio primario" onClick={() => irParaTela("novo")}>Novo jogo</button>
        )}
        {linhas.length > 0 ? (
          <button className="linha-abertura centro" onClick={() => setVerSalvos(true)}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h10" />
            </svg>
            <span>Jogos salvos · {linhas.length}</span>
          </button>
        ) : (
          saves && importarSave
        )}
      </div>
      <input ref={arquivo} type="file" className="oculto" onChange={(e) => importar(e.target.files?.[0])} />

      <div className="pe-abertura">
        {ehIphone() && !instalado() && !enderecoAntigo && (
          <p className="mini">Para instalar no iPhone: <b>Compartilhar</b> e depois <b>Adicionar à Tela de Início</b>.</p>
        )}
        {enderecoAntigo ? (
          <div className="aviso-endereco" role="alert">
            <p className="titulo-aviso">ATENÇÃO</p>
            <p>O Proffut vai mudar de endereço. Antes, salve seu jogo: dentro do jogo, em <b>Configurações → Exportar save</b>.</p>
            <p>O link novo vai estar no Instagram <b>@proffutoficial</b>.</p>
            <a className="botao cheio primario" href="https://www.instagram.com/proffutoficial" target="_blank" rel="noopener noreferrer">
              Abrir o Instagram
            </a>
          </div>
        ) : novidade ? (
          <div className="cartao-novidade">
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">
              <span className="icone-insta">{iconeInstagram}</span>
              <span className="cresce">
                <span className="rotulo-novidade">SAIU ATUALIZAÇÃO</span>
                <span className="titulo-novidade">{novidade.titulo}</span>
                <span className="mini">Veja o vídeo no @proffutoficial</span>
              </span>
              <span className="seta-novidade" aria-hidden="true">›</span>
            </a>
            <button className="fechar-novidade" aria-label="Fechar a novidade" onClick={() => { fecharNovidade(); setNovidade(null); }}>✕</button>
          </div>
        ) : (
          <a className="link-instagram" href="https://www.instagram.com/proffutoficial" target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
            </svg>
            <span>Siga <b>@proffutoficial</b></span>
            <span className="abrir-insta">Abrir</span>
          </a>
        )}
      </div>

      {verSalvos && linhas.length > 0 && (
        <div className="veu-salvos" onClick={() => setVerSalvos(false)}>
          <div className="folha-salvos" role="dialog" aria-modal="true" aria-label="Jogos salvos" onClick={(e) => e.stopPropagation()}>
            <div className="cabeca-salvos">
              <h2>Jogos salvos</h2>
              <button className="fechar-salvos" aria-label="Fechar" onClick={() => setVerSalvos(false)}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="lista jogos-salvos">
              {linhas.map(({ r, continuar }) => (
                <div key={r.espaco} className="item" data-espaco={r.espaco} data-continuar={continuar ? "" : undefined}>
                  <button className="linha cresce abrir-jogo" onClick={() => abrir(r)}>
                    {ficha(r.clubeId) && <Escudo clube={ficha(r.clubeId)!} tamanho={34} />}
                    <div className="cresce">
                      <div className="nome-jogo"><span>{r.clube}</span>{continuar && <span className="selo-ultimo">Último jogo</span>}</div>
                      <div className="mini">{r.tecnico} · {r.temporada} · {formatarData(r.data)}</div>
                      <div className="mini fraco-salvos">
                        {r.espaco === "auto" ? "Fora dos espaços" : continuar ? `Espaço ${r.espaco} · salva sozinho` : `Espaço ${r.espaco}`}
                      </div>
                    </div>
                    <span className={`botao pequeno${continuar ? " primario" : " contorno-abertura"}`}>{continuar ? "Jogar" : "Abrir"}</span>
                  </button>
                  <button className="lixeira" onClick={() => apagarSave(r)}
                    aria-label={`Apagar ${r.clube} (${r.espaco === "auto" ? "Continuar" : `Espaço ${r.espaco}`})`}>
                    {lixeira}
                  </button>
                </div>
              ))}
            </div>
            {importarSave}
            <p className="mini fraco-salvos">
              Cada espaço guarda um jogo e salva sozinho a cada rodada. Clubes e jogadores reais (força calculada pelo jogo);
              os escudos pertencem aos clubes. Projeto pessoal, sem fins comerciais.
            </p>
          </div>
        </div>
      )}
    </main>
  );
}

/**
 * R184: o site vai para proffut.com.br e o save fica no aparelho por endereço. No endereço antigo (github.io) a
 * abertura avisa para exportar o save e buscar o link novo no Instagram. `__ENDERECO_ANTIGO__` é só para o teste.
 */
function noEnderecoAntigo() {
  return location.hostname.endsWith("github.io") || (window as unknown as { __ENDERECO_ANTIGO__?: boolean }).__ENDERECO_ANTIGO__ === true;
}
