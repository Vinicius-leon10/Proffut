/**
 * Lista de todos os campeonatos do jogo com as páginas da Wikipédia onde o robô procura a imagem (o símbolo) de cada um.
 *
 *     npx tsx tools/ligas/lista.ts
 *
 * Grava tools/ligas/competicoes.json, que o robô (tools/ligas/baixar.py, workflow elencos.yml, fase "ligas") lê.
 * A chave de cada campeonato é o nome do arquivo da imagem em public/ligas/<chave>.png:
 *   "A", "B", "C", "D", "CB" (Séries e Copa do Brasil), "E-SP" (estaduais), "L-AR", "L-AR2" (ligas de fora),
 *   "K-LIB" (copas de clubes) e "S-copa-do-mundo" (competições de seleções, pelo tipo: os anos mudam).
 * Cada candidato é "língua:título". Página de temporada ("2025–26 Premier League") também serve: o robô sobe pelo Wikidata
 * até a página da liga.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { novoJogo } from "../../src/engine/jogo";
import { nomeDoTorneio } from "../../src/engine/torneios";
import { DEFINICOES } from "../../src/engine/copas";
import { nomeDaCompeticao } from "../../src/engine/competicoes";

const RAIZ = join(import.meta.dirname, "..", "..");

/** Páginas das ligas e copas que as sementes do robô não trazem (ou que valem mais que a página da temporada). */
const MANUAL: Record<string, string[]> = {
  A: ["en:Campeonato Brasileiro Série A", "pt:Campeonato Brasileiro de Futebol - Série A"],
  B: ["en:Campeonato Brasileiro Série B", "pt:Campeonato Brasileiro de Futebol - Série B"],
  C: ["en:Campeonato Brasileiro Série C", "pt:Campeonato Brasileiro de Futebol - Série C"],
  D: ["en:Campeonato Brasileiro Série D", "pt:Campeonato Brasileiro de Futebol - Série D"],
  CB: ["en:Copa do Brasil", "pt:Copa do Brasil de Futebol"],
  "L-EN": ["en:Premier League"], "L-ES": ["en:La Liga"], "L-IT": ["en:Serie A"], "L-DE": ["en:Bundesliga"],
  "L-FR": ["en:Ligue 1"], "L-PT": ["en:Primeira Liga"], "L-NL": ["en:Eredivisie"],
  "L-AT": ["en:Austrian Football Bundesliga"], "L-BE": ["en:Belgian Pro League"], "L-CH": ["en:Swiss Super League"],
  "L-CZ": ["en:Czech First League"], "L-DK": ["en:Danish Superliga"], "L-GR": ["en:Super League Greece"],
  "L-HR": ["en:Croatian Football League"], "L-NO": ["en:Eliteserien"], "L-PL": ["en:Ekstraklasa"], "L-RO": ["en:Liga I"],
  "L-RS": ["en:Serbian SuperLiga"], "L-RU": ["en:Russian Premier League"], "L-SE": ["en:Allsvenskan"],
  "L-TR": ["en:Süper Lig"], "L-UA": ["en:Ukrainian Premier League"], "L-XS": ["en:Scottish Premiership"],
  "L-EN2": ["en:EFL Championship"], "L-EN3": ["en:EFL League One"], "L-ES2": ["en:Segunda División"],
  "L-ES3": ["en:Primera Federación"], "L-IT2": ["en:Serie B"], "L-IT3": ["en:Serie C"], "L-DE2": ["en:2. Bundesliga"],
  "L-DE3": ["en:3. Liga"], "L-FR2": ["en:Ligue 2"], "L-FR3": ["en:Championnat National"], "L-PT2": ["en:Liga Portugal 2"],
  "L-PT3": ["en:Liga 3 (Portugal)"], "L-NL2": ["en:Eerste Divisie"], "L-NL3": ["en:Tweede Divisie"],
  "L-AR": ["en:Argentine Primera División"], "L-AR2": ["en:Primera Nacional"], "L-AR3": ["en:Primera B Metropolitana"],
  "L-BO": ["en:Bolivian Primera División"], "L-CL": ["en:Chilean Primera División"], "L-CO": ["en:Categoría Primera A"],
  "L-CO2": ["en:Categoría Primera B"], "L-EC": ["en:Ecuadorian Serie A"], "L-PY": ["en:Paraguayan Primera División"],
  "L-PE": ["en:Liga 1 (Peru)"], "L-UY": ["en:Uruguayan Primera División"], "L-VE": ["en:Venezuelan Primera División"],
  "L-MX": ["en:Liga MX"], "L-MX2": ["en:Liga de Expansión MX"], "L-US": ["en:Major League Soccer"],
  "L-US2": ["en:USL Championship"], "L-US3": ["en:USL League One"], "L-CA": ["en:Canadian Premier League"],
  "L-JP": ["en:J1 League"], "L-KR": ["en:K League 1"], "L-SA": ["en:Saudi Pro League"], "L-AU": ["en:A-League Men"],
  "K-SUP": ["en:Supercopa do Brasil"], "K-REC": ["en:Recopa Sudamericana"], "K-LIB": ["en:Copa Libertadores"],
  "K-SUL": ["en:Copa Sudamericana"], "K-NE": ["en:Copa do Nordeste"], "K-VER": ["en:Copa Verde"],
  "K-SSE": ["en:Copa Sul-Sudeste", "pt:Copa Sul-Sudeste"], "K-CONC": ["en:CONCACAF Champions Cup"], "K-LEAG": ["en:Leagues Cup"],
  "K-CAM": ["en:CONCACAF Central American Cup"], "K-CAR": ["en:CONCACAF Caribbean Cup"], "K-AR": ["en:Copa Argentina"],
  "K-CL": ["en:Copa Chile"], "K-CO": ["en:Copa Colombia"], "K-EC": ["en:Copa Ecuador"], "K-PY": ["en:Copa Paraguay"],
  "K-UY": ["en:Copa AUF Uruguay"], "K-VE": ["en:Copa Venezuela"], "K-US": ["en:U.S. Open Cup"], "K-CA": ["en:Canadian Championship"],
  "K-USC": ["en:UEFA Super Cup"], "K-UCL": ["en:UEFA Champions League"], "K-UEL": ["en:UEFA Europa League"],
  "K-UECL": ["en:UEFA Conference League"], "K-AFC": ["en:AFC Champions League Elite"], "K-CAF": ["en:CAF Champions League"],
  "K-MUN": ["en:FIFA Club World Cup"], "K-SEN": ["en:FA Community Shield"], "K-EN": ["en:FA Cup"],
  "K-SES": ["en:Supercopa de España"], "K-ES": ["en:Copa del Rey"], "K-SIT": ["en:Supercoppa Italiana"],
  "K-IT": ["en:Coppa Italia"], "K-SDE": ["en:DFL-Supercup"], "K-DE": ["en:DFB-Pokal"], "K-SFR": ["en:Trophée des Champions"],
  "K-FR": ["en:Coupe de France"], "K-SPT": ["en:Supertaça Cândido de Oliveira"], "K-PT": ["en:Taça de Portugal"],
  "K-SNL": ["en:Johan Cruyff Shield"], "K-NL": ["en:KNVB Cup"],
  "S-copa-do-mundo": ["en:FIFA World Cup"], "S-copa-america": ["en:Copa América"], "S-copa-ouro": ["en:CONCACAF Gold Cup"],
  "S-liga-das-nacoes": ["en:UEFA Nations League"], "S-eurocopa": ["en:UEFA European Championship"],
  "S-copa-africana": ["en:Africa Cup of Nations"], "S-copa-da-asia": ["en:AFC Asian Cup"], "S-copa-da-oceania": ["en:OFC Nations Cup"],
  "S-eliminatorias-sul": ["en:FIFA World Cup qualification (CONMEBOL)"],
  "S-eliminatorias-concacaf": ["en:FIFA World Cup qualification (CONCACAF)"],
  "S-eliminatorias-euro": ["en:UEFA European Championship qualifying"], "S-eliminatorias-uefa": ["en:FIFA World Cup qualification (UEFA)"],
  "S-eliminatorias-caf": ["en:FIFA World Cup qualification (CAF)"], "S-eliminatorias-afc": ["en:FIFA World Cup qualification (AFC)"],
  "S-eliminatorias-ofc": ["en:FIFA World Cup qualification (OFC)"],
  "S-repescagem-mundial": ["en:FIFA World Cup qualification (inter-confederation play-offs)"],
};

const NOMES_SELECOES: Record<string, string> = {
  "copa-do-mundo": "Copa do Mundo", "copa-america": "Copa América", "copa-ouro": "Copa Ouro", "liga-das-nacoes": "Liga das Nações",
  eurocopa: "Eurocopa", "copa-africana": "Copa Africana de Nações", "copa-da-asia": "Copa da Ásia", "copa-da-oceania": "Copa da Oceania",
  "eliminatorias-sul": "Eliminatórias da Conmebol", "eliminatorias-concacaf": "Eliminatórias da Concacaf",
  "eliminatorias-euro": "Eliminatórias da Eurocopa", "eliminatorias-uefa": "Eliminatórias da Europa",
  "eliminatorias-caf": "Eliminatórias da África", "eliminatorias-afc": "Eliminatórias da Ásia",
  "eliminatorias-ofc": "Eliminatórias da Oceania", "repescagem-mundial": "Repescagem mundial",
};

/** Páginas de temporada das sementes do robô dos times: liga ("AR", "est-SP"...) -> ["língua:título"]. */
function daSementes(): Map<string, string[]> {
  const arquivos = ["tools/times/sementes.json", "tools/times/sementes-america.json", "tools/times/sementes-mundo.json",
    "tools/europa/sementes-resto.json", "tools/europa/sementes-segundas.json", "tools/europa/sementes-terceiras.json"];
  const mapa = new Map<string, string[]>();
  for (const a of arquivos) {
    for (const s of JSON.parse(readFileSync(join(RAIZ, a), "utf8")).sementes) {
      const chave = s.liga ?? s.id;
      const lista = mapa.get(chave) ?? [];
      for (const t of (s.titulos ?? []).slice(0, 2)) lista.push(`${s.lang}:${t}`);
      mapa.set(chave, lista);
    }
  }
  return mapa;
}

const sementes = daSementes();
const estado = novoJogo({ nomeTecnico: "T", clubeId: "flamengo", semente: 1 });
const lista: { chave: string; nome: string; candidatos: string[] }[] = [];
for (const s of ["A", "B", "C", "D", "CB"] as const) lista.push({ chave: s, nome: s === "D" ? "Série D" : nomeDaCompeticao(s as never), candidatos: MANUAL[s] });
for (const id of Object.keys(estado.torneios ?? {}).sort()) {
  if (id === "D") continue;
  const semente = id.startsWith("E-") ? sementes.get(`est-${id.slice(2)}`) : sementes.get(id.slice(2));
  lista.push({ chave: id, nome: nomeDoTorneio(id as never), candidatos: [...(MANUAL[id] ?? []), ...(semente ?? [])] });
}
for (const d of DEFINICOES) lista.push({ chave: d.id, nome: d.nome, candidatos: MANUAL[d.id] ?? [] });
for (const [tipo, nome] of Object.entries(NOMES_SELECOES)) lista.push({ chave: `S-${tipo}`, nome, candidatos: MANUAL[`S-${tipo}`] });

const sem = lista.filter((c) => !c.candidatos?.length).map((c) => c.chave);
writeFileSync(join(RAIZ, "tools/ligas/competicoes.json"), JSON.stringify(lista, null, 1) + "\n");
console.log(`${lista.length} campeonatos; sem página: ${sem.join(", ") || "nenhum"}`);
