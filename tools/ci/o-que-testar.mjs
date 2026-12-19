// Diz quais testes uma mudança precisa, comparando com a main (ou com o commit dado).
// Pedido do usuário (19/dez/2026): "agora a gente fez só uma atualização na tela inicial. Será que a gente teria que estar
// fazendo todos os testes do jogo?" e "sempre que fizer alguma atualização, a gente só roda ... testes específicos que
// envolvem aquela atualização"; os testes completos rodam todo domingo às 22h (workflow "Testes completos da semana").
//
// Motor (vitest): roda se mudou algo que ele lê (src/engine, src/save, data, tools, src/ui/formatos.ts, configurações).
// Tela (Playwright): os essenciais (ESSENCIAIS) + os .spec.ts que mudaram + os da tela que mudou (src/ui/telas/Mercado.tsx →
// tests/mercado*.spec.ts) + os de tela larga e deitada se mudou o estilo. Tudo, se mudou o que todos usam (tests/ajuda.ts,
// configurações, pacotes) ou se não há a main para comparar.
// Uso: node tools/ci/o-que-testar.mjs [base] → imprime {"motor":true,"telas":"tudo"|["tests/x.spec.ts",...]}.
// Com GITHUB_OUTPUT grava motor=sim|nao e telas=tudo|<arquivos separados por espaço>.
import { execSync } from "node:child_process";
import { appendFileSync, existsSync, readdirSync } from "node:fs";

export const ESSENCIAIS = [
  "tests/fluxo-principal.spec.ts",
  "tests/save-e-offline.spec.ts",
  "tests/iphone-safari.spec.ts",
  "tests/telas-iphone.spec.ts",
  "tests/inicio.spec.ts",
  "tests/tela-inicial.spec.ts",
  "tests/visual.spec.ts",
];
const DO_ESTILO = [
  "tests/telas-largas.spec.ts",
  "tests/tela-toda.spec.ts",
  "tests/tela-deitada-menor.spec.ts",
  "tests/partida-deitada.spec.ts",
];

// Arquivos que os testes do motor não leem.
const SEM_MOTOR = [
  /^src\/ui\/(?!formatos\.ts$)/,
  /^src\/main\.tsx$/,
  /^tests\//,
  /^public\//,
  /^index\.html$/,
  /^playwright\.config\.ts$/,
  /^docs\//,
  /^videos\//,
  /^lotes\//,
  /^\.claude\//,
  /^\.github\//,
  /^tools\/ci\//,
  /\.md$/,
];
// Arquivos que todos os testes de tela usam: mudou, roda todos.
const TODAS_AS_TELAS = [
  /^tests\/(ajuda|resumo)\.ts$/,
  /^tests\/saves\//,
  /^playwright\.config\.ts$/,
  /^vite\.config\.ts$/,
  /^package(-lock)?\.json$/,
  /^tsconfig\.json$/,
  /^index\.html$/,
  /^src\/main\.tsx$/,
  /^src\/ui\/store\.ts$/,
];

export function oQueTestar(arquivos) {
  if (arquivos === null || arquivos.length === 0) return { motor: true, telas: "tudo" };
  const motor = arquivos.some((a) => !SEM_MOTOR.some((r) => r.test(a)));
  if (arquivos.some((a) => TODAS_AS_TELAS.some((r) => r.test(a)))) return { motor, telas: "tudo" };
  const specs = existsSync("tests") ? readdirSync("tests").filter((f) => f.endsWith(".spec.ts")) : [];
  const telas = new Set(ESSENCIAIS);
  for (const a of arquivos) {
    if (/^tests\/.*\.spec\.ts$/.test(a) && existsSync(a)) telas.add(a);
    if (/^src\/ui\/estilo\.css$/.test(a)) DO_ESTILO.forEach((s) => telas.add(s));
    const tela = a.match(/^src\/ui\/telas\/([A-Za-z]+)\.tsx$/);
    if (tela) {
      const nome = tela[1].replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
      for (const s of specs) if (s.startsWith(nome)) telas.add(`tests/${s}`);
    }
  }
  return { motor, telas: [...telas].filter((s) => existsSync(s)).sort() };
}

function arquivosMudados(base) {
  try {
    const inicio = execSync(`git merge-base ${base} HEAD`, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    return execSync(`git diff --name-only ${inicio} HEAD`, { encoding: "utf8" }).split("\n").filter(Boolean);
  } catch {
    return null;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const base = process.argv[2] || "origin/main";
  const mudados = arquivosMudados(base);
  const r = oQueTestar(mudados);
  console.log(JSON.stringify(r));
  console.error(
    mudados === null ? "Sem a main para comparar: roda tudo." :
    `${mudados.length} arquivos mudaram. Motor: ${r.motor ? "sim" : "não"}. Tela: ${r.telas === "tudo" ? "todos" : r.telas.length + " arquivos"}.`,
  );
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, `motor=${r.motor ? "sim" : "nao"}\ntelas=${r.telas === "tudo" ? "tudo" : r.telas.join(" ")}\n`);
  }
}
