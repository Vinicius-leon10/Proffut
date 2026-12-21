// Monta com o motor do jogo um jogo novo do Flamengo com a escalação automática desligada, dois titulares cansados (um
// com risco alto, outro com risco médio de lesão) e dois lesionados (uma lesão muscular e uma do ligamento cruzado), e
// imprime o save no formato de exportação. O teste R197 confere o Elenco (Jogadores, Titulares e Médico).
//   npx tsx tests/saves/cansaco-e-lesao.ts > save.json
import { FORMACOES } from "../../src/engine/forca";
import { novoJogo } from "../../src/engine/jogo";
import { aplicarLesao } from "../../src/engine/lesoes";
import { exportarTexto } from "../../src/save/salvamento";

const estado = novoJogo({ nomeTecnico: "Teste", clubeId: "flamengo", semente: 1 });
estado.config.escalacaoAutomatica = false;
const clube = estado.clubes.flamengo;
const vagas = FORMACOES[clube.tatica.formacao];
const titulares = clube.escalacao.titulares.map((id) => estado.jogadores[id!]);
// Um atacante com risco alto e um meia com risco médio.
const atacante = titulares.find((_, i) => vagas[i].pos === "A")!;
const meia = titulares.find((_, i) => vagas[i].pos === "M")!;
atacante.energia = 50;
meia.energia = 70;
// Dois lesionados de fora do time titular.
const fora = Object.values(estado.jogadores).filter((j) => j.clubeId === "flamengo" && !clube.escalacao.titulares.includes(j.id) && j.posicao !== "G");
aplicarLesao(fora[0], { tipo: "estiramento", local: "na coxa", dias: 17 }, estado.data, "alto");
aplicarLesao(fora[1], { tipo: "lca", dias: 222 }, estado.data, "leve");
clube.escalacao.reservas = clube.escalacao.reservas.filter((id) => id !== fora[0].id && id !== fora[1].id);
console.error(JSON.stringify({ atacante: atacante.nome, meia: meia.nome, muscular: fora[0].nome, lca: fora[1].nome }));
process.stdout.write(exportarTexto(estado));
