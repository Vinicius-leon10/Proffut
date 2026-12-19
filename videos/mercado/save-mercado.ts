// Save só para as capturas do vídeo do Mercado novo (dez/2026, R186): jogo novo na Ponte Preta em 3 de janeiro de 2026
// (janela aberta). Não é usado no jogo nem nos testes.
//   npx tsx videos/mercado/save-mercado.ts > /tmp/mercado.json
import { novoJogo } from "../../src/engine/jogo";
import { exportarTexto } from "../../src/save/salvamento";

const estado = novoJogo({ nomeTecnico: "Vinicius", clubeId: "ponte-preta", semente: 9 });
process.stdout.write(exportarTexto(estado));
