import React from "react"; (globalThis as any).React = React;
import { renderToStaticMarkup } from "react-dom/server";
import { writeFileSync } from "node:fs";
import { Trofeu, type ModeloDeTrofeu, type Metal } from "../src/ui/desenhosDeTrofeus";

const lista: [ModeloDeTrofeu, string, Metal?][] = [
  ["brasileirao", "Brasileirão Série A"], ["serie", "Série B", "prata"], ["serie", "Série C", "bronze"], ["serie", "Série D", "bronze"],
  ["copa-do-brasil", "Copa do Brasil"], ["libertadores", "Libertadores"], ["sul-americana", "Sul-Americana"], ["supercopa", "Supercopa / Recopa"],
  ["regional", "Nordeste, Verde, Sul-Sudeste"], ["estadual", "Estaduais"], ["liga", "Ligas de outros países"], ["copa-europa", "Copas nacionais da Europa"],
  ["orelhuda", "Liga dos Campeões"], ["liga-europa", "Liga Europa"], ["conference", "Conference League"], ["mundial", "Mundial de Clubes"],
  ["copa-do-mundo", "Copa do Mundo"], ["taca-alta", "Copa América"], ["euro", "Eurocopa"], ["acesso", "Acesso"], ["vice", "Vice"],
];
const css = `body{margin:0;background:#f3f3ec;font-family:-apple-system,system-ui,sans-serif;color:#10221a}
h1{font-family:Georgia,serif;font-weight:400;margin:0 0 4px}.g{display:grid;grid-template-columns:repeat(4,1fr);gap:18px 10px}
.c{background:#fbfbf7;border:1px solid #dde1d6;border-radius:16px;padding:10px 4px;text-align:center;font-size:13px;font-weight:600}
.c svg{display:block;margin:0 auto 6px}`;
const galeria = renderToStaticMarkup(<div style={{ padding: 20, width: 560 }}><h1>Troféus do Proffut</h1><p style={{ margin: "0 0 16px", color: "#55645b" }}>Desenhados no jogo, no formato dos troféus de verdade</p>
  <div className="g">{lista.map(([m, n, metal], i) => <div key={i} className="c"><Trofeu modelo={m} metal={metal} tamanho={78} />{n}</div>)}</div></div>);
writeFileSync("/tmp/prev/galeria.html", `<!doctype html><meta charset=utf-8><style>${css}</style>${galeria}`);

// Tela: a estante do clube.
const estante: [ModeloDeTrofeu, string, string, Metal?][] = [
  ["brasileirao", "Série A", "2029 · 2031"], ["copa-do-brasil", "Copa do Brasil", "2030"], ["libertadores", "Libertadores", "2031"],
  ["serie", "Série B", "2028", "prata"], ["estadual", "Pernambucano", "2027 · 2028 · 2030"], ["regional", "Copa do Nordeste", "2029"],
  ["acesso", "Acesso à Série A", "2028"], ["acesso", "Acesso à Série B", "2027"], ["vice", "Vice da Sul-Americana", "2030"],
];
const contagem = [2, 1, 1, 1, 3, 1, 1, 1, 1];
const css2 = `body{margin:0;background:#143826;font-family:-apple-system,system-ui,sans-serif;color:#10221a}
.tela{width:390px;min-height:844px;background:#f3f3ec}.topo{background:#143826;color:#fff;padding:54px 16px 14px}
.topo b{font-family:Georgia,serif;font-weight:400;font-size:23px;display:block}.topo span{opacity:.75;font-size:13px}
.cartao{margin:14px;background:#fbfbf7;border:1px solid #dde1d6;border-radius:16px;padding:14px;box-shadow:0 6px 18px rgb(16 34 26/4%)}
h2{font-family:Georgia,serif;font-weight:400;font-size:20px;margin:0 0 2px}.sub{font-size:12px;color:#627067;margin-bottom:12px}
.prat{display:grid;grid-template-columns:repeat(3,1fr);align-items:end;padding:0 2px;position:relative}
.prat::after{content:"";position:absolute;left:-6px;right:-6px;bottom:44px;height:9px;border-radius:3px;background:linear-gradient(#8a5a33,#5a3a22);box-shadow:0 4px 6px rgb(0 0 0/18%)}
.t{text-align:center;position:relative;padding-top:8px}.t svg{display:block;margin:0 auto 12px;position:relative;z-index:1}
.n{font-size:12px;font-weight:700;line-height:1.15;height:30px;display:flex;align-items:center;justify-content:center}.a{font-size:11px;color:#627067;height:14px}
.x{position:absolute;top:2px;right:10px;background:#143826;color:#f5c72c;font-weight:800;font-size:11px;border-radius:10px;padding:1px 6px;z-index:2}
.resumo{display:flex;gap:16px;font-size:12px;color:#55645b;margin-top:10px}.resumo b{color:#10221a;font-size:16px;display:block}`;
const tela = renderToStaticMarkup(<div className="tela"><div className="topo"><b>Sala de troféus</b><span>Santa Cruz</span></div>
  <div className="cartao"><h2>Títulos</h2><div className="sub">Toque num troféu para ver as temporadas</div>
    {[0, 3, 6].map((ini) => <div key={ini} className="prat" style={{ marginBottom: 16 }}>{estante.slice(ini, ini + 3).map(([m, n, a, metal], i) => (
      <div key={i} className="t">{contagem[ini + i] > 1 && <span className="x">{contagem[ini + i]}×</span>}<Trofeu modelo={m} metal={metal} tamanho={58} /><div className="n">{n}</div><div className="a">{a}</div></div>))}</div>)}
    <div className="resumo"><div><b>9</b>títulos</div><div><b>2</b>acessos</div><div><b>1</b>vice</div></div>
  </div>
  <div className="cartao"><h2>Recordes</h2><div className="sub">Maior goleada · 6 x 0 contra o Náutico · Pernambucano 2028</div></div></div>);
writeFileSync("/tmp/prev/tela.html", `<!doctype html><meta charset=utf-8><style>${css2}</style>${tela}`);
