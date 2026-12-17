import { expect, test } from "./ajuda";

// R179: o site publicado leva o arquivo CNAME com o domínio próprio. A publicação apaga e refaz a branch gh-pages a cada
// envio: sem o CNAME no site, o GitHub Pages esqueceria o domínio e voltaria para o endereço do github.io.
test("R179 o site publicado carrega o domínio próprio (proffut.com.br) no arquivo CNAME", async ({ page }) => {
  const resposta = await page.request.get("CNAME");
  expect(resposta.ok()).toBe(true);
  expect((await resposta.text()).trim()).toBe("proffut.com.br");
});
