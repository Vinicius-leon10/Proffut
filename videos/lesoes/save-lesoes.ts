// Save só para as capturas do vídeo "Cansaço e lesões" (dez/2026, R197): Flamengo no dia do jogo, com titulares em
// energias diferentes (risco leve, médio e alto) e três lesionados de tipos diferentes (estiramento pelo cansaço,
// entorse de azar e LCA). Não é usado no jogo nem nos testes.
//   npx tsx videos/lesoes/save-lesoes.ts > /tmp/lesoes.json
import { FORMACOES } from "../../src/engine/forca";
import { novoJogo } from "../../src/engine/jogo";
import { aplicarLesao } from "../../src/engine/lesoes";
import { exportarTexto } from "../../src/save/salvamento";

const estado = novoJogo({ nomeTecnico: "Vinicius", clubeId: "flamengo", semente: 1 });
estado.config.escalacaoAutomatica = false;
const clube = estado.clubes.flamengo;
const vagas = FORMACOES[clube.tatica.formacao];
const titulares = clube.escalacao.titulares.map((id) => estado.jogadores[id!]);
const energias = [96, 88, 82, 91, 78, 70, 85, 66, 93, 50, 80];
titulares.forEach((j, i) => { j.energia = energias[i] ?? 90; });
const atacante = titulares.find((_, i) => vagas[i].pos === "A")!;
atacante.energia = 48;
const fora = Object.values(estado.jogadores).filter((j) => j.clubeId === "flamengo" && !clube.escalacao.titulares.includes(j.id) && j.posicao !== "G");
aplicarLesao(fora[0], { tipo: "estiramento", local: "na coxa", dias: 17 }, estado.data, "alto");
aplicarLesao(fora[1], { tipo: "lca", dias: 222 }, estado.data, "leve");
aplicarLesao(fora[2], { tipo: "entorse", dias: 12 }, estado.data, "leve");
const tirar = new Set([fora[0].id, fora[1].id, fora[2].id]);
clube.escalacao.reservas = clube.escalacao.reservas.filter((id) => !tirar.has(id!));
console.error(JSON.stringify({ atacante: atacante.nome, lesionados: fora.slice(0, 3).map((j) => j.nome), tit: titulares.map((j) => `${j.posicao} ${j.nome} ${j.energia}`) }));
process.stdout.write(exportarTexto(estado));
