import { mkdirSync, mkdtempSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { abrirSite, expect, test } from "./ajuda";

// R163: na checagem do site publicado, as imagens pesadas (escudos, camisas, símbolos) saem de uma cópia local dos
// arquivos publicados: com o app baixando os ~3.000 escudos em cada teste, o GitHub Pages respondia 429 e a checagem
// falhava inteira desde 12/nov/2026. A cópia aqui é de mentira (outra imagem) para dar para ver de onde ela veio.
const pasta = mkdtempSync(join(tmpdir(), "proffut-imagens-"));
mkdirSync(join(pasta, "escudos"));
// Um PNG de 1 × 1 diferente do escudo do jogo.
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);
writeFileSync(join(pasta, "escudos", "flamengo.png"), PNG);

test.use({ pastaDeImagensLocais: pasta });

test("R163 checagem do site publicado: com a pasta de imagens locais, o escudo vem dela, também o que o service worker guarda no aparelho", async ({ page }) => {
  await abrirSite(page);
  // Pedido da página.
  const tamanhoNaPagina = await page.evaluate(async () => (await (await fetch("escudos/flamengo.png")).arrayBuffer()).byteLength);
  expect(tamanhoNaPagina).toBe(PNG.length);
  expect(tamanhoNaPagina).not.toBe(statSync("public/escudos/flamengo.png").size);
  // Pedido do service worker (os ~3.000 escudos que ele guarda são o que estourava o limite do site).
  await page.evaluate(() => navigator.serviceWorker.ready);
  const noCache = () =>
    page.evaluate(async () => {
      for (const nome of await caches.keys()) {
        if (!nome.startsWith("escudos")) continue;
        const r = await (await caches.open(nome)).match(new URL("escudos/flamengo.png", document.baseURI).href);
        if (r) return (await r.arrayBuffer()).byteLength;
      }
      return 0;
    });
  await expect.poll(noCache, { message: "escudo guardado pelo service worker", timeout: 90_000 }).toBe(PNG.length);
  // Um escudo que a pasta não tem continua vindo do site.
  const outro = await page.evaluate(async () => (await (await fetch("escudos/palmeiras.png")).arrayBuffer()).byteLength);
  expect(outro).toBe(readFileSync("public/escudos/palmeiras.png").length);
});
