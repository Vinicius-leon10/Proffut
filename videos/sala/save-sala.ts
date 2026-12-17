// Save só para as capturas do vídeo da sala de troféus (dez/2026): a Ponte Preta com uma carreira montada à mão de
// 2026 a 2030 no histórico (Série C até o Mundial), para a estante aparecer cheia. Não é usado no jogo nem nos testes.
//   npx tsx videos/sala/save-sala.ts > /tmp/sala.json
import { novoJogo } from "../../src/engine/jogo";
import { exportarTexto } from "../../src/save/salvamento";
import type { RegistroTemporada } from "../../src/engine/tipos";

const eu = "ponte-preta";
const estado = novoJogo({ nomeTecnico: "Vinicius", clubeId: eu, semente: 9 });
const outro = "flamengo";
const reg = (temporada: number, serie: "A" | "B" | "C", extra: Partial<RegistroTemporada>): RegistroTemporada => ({
  temporada,
  campeoes: { A: outro, B: "coritiba", C: "guarani", [serie]: eu },
  artilheiros: { A: null, B: null, C: null },
  promovidos: { A: [], B: serie === "B" ? [eu] : [], C: serie === "C" ? [eu] : [] },
  rebaixados: { A: [], B: [], C: [] },
  tecnico: { clubeId: eu, serie, competicao: `Série ${serie}`, posicao: 1, objetivo: "Ser campeão", cumpriu: true },
  ...extra,
});
estado.historico = [
  reg(2026, "C", { torneios: { "E-SP": { campeao: eu } } }),
  reg(2027, "B", { copas: { "K-SUL": { campeao: eu, vice: "racing" } } }),
  reg(2028, "A", { copa: { campeao: eu, vice: outro } }),
  reg(2029, "A", { copas: { "K-LIB": { campeao: eu, vice: "river-plate" } }, torneios: { "E-SP": { campeao: eu } } }),
  reg(2030, "A", { copas: { "K-MUN": { campeao: eu, vice: "real-madrid" }, "K-REC": { campeao: eu, vice: "racing" } }, copa: { campeao: outro, vice: eu } }),
];
process.stdout.write(exportarTexto(estado));
