// npm run verificar: só os testes que a mudança envolve (tools/ci/o-que-testar.mjs), mais a verificação de tipos e o build.
// npm run verificar:tudo roda todos.
import { execSync } from "node:child_process";
const r = JSON.parse(execSync("node tools/ci/o-que-testar.mjs", { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] }));
const rodar = (c) => execSync(c, { stdio: "inherit" });
try {
  if (r.motor) rodar("npm test");
  else console.log("Testes do motor: a mudança não mexe no que eles leem.");
  rodar("npm run build");
  rodar(r.telas === "tudo" ? "npx playwright test" : `npx playwright test ${r.telas.join(" ")}`);
} catch {
  process.exit(1);
}
