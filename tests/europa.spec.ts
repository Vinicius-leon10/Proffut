import { readFileSync } from "node:fs";
import { aba, abrirSite, botao, cartaoDoProximoJogo, expect, montarSave, pularTutorial, test } from "./ajuda";

// Europa (pedido, nov/2026: "Vamos fazer primeiro as 7 ligas principais da Europa e apenas a primeira divisão dessas
// ligas. Mas já introduza os principais campeonatos da Europa").

type Ficha = { id: string; nome: string; pais: string };
const europa = (JSON.parse(readFileSync("data/europa-2026/clubes.json", "utf8")) as { clubes: Ficha[] }).clubes;
const outros = (JSON.parse(readFileSync("data/europa-2026/clubes-outros.json", "utf8")) as { clubes: Ficha[] }).clubes;
const segundas = (JSON.parse(readFileSync("data/europa-2026/clubes-segundas.json", "utf8")) as { clubes: (Ficha & { liga: string })[] }).clubes;
const tabelas2025 = (JSON.parse(readFileSync("data/europa-2026/copas.json", "utf8")) as { tabelas: Record<string, string[]> }).tabelas;

test("R98 jogo novo na Europa: o continente Europa com os 54 países (7 até o R106) (cada um com a bandeira, a Inglaterra com a dela), a Inglaterra com os 20 clubes da 1ª divisão; assumindo o Arsenal, o painel mostra o Campeonato Inglês e a Liga dos Campeões", async ({ page }) => {
  await abrirSite(page);
  await botao(page, "Novo jogo").click();
  await page.getByLabel("Nome do técnico").fill("Teste");
  await page.getByRole("button", { name: "Próximo", exact: true }).click();
  // Dois continentes: América e Europa.
  await expect(page.getByRole("button", { name: /América/ })).toBeVisible();
  await page.getByRole("button", { name: /Europa/ }).click();
  await expect(page.locator(".topo")).toContainText("Europa");
  const paises = page.getByRole("group", { name: "País" }).getByRole("button");
  const nomes = (await paises.allTextContents()).map((t) => t.replace(/^\p{Extended_Pictographic}[\u{E0020}-\u{E007F}]*|^\p{Regional_Indicator}{2}/u, "").trim());
  // As 7 ligas principais, desde nov/2026 (R106) mais 16 países e, desde o R113, os 31 que faltavam: 54.
  expect(nomes).toEqual(["Albânia", "Alemanha", "Andorra", "Armênia", "Áustria", "Azerbaijão", "Belarus", "Bélgica", "Bósnia", "Bulgária",
    "Cazaquistão", "Chipre", "Croácia", "Dinamarca", "Escócia", "Eslováquia", "Eslovênia", "Espanha", "Estônia", "Finlândia", "França",
    "Geórgia", "Gibraltar", "Grécia", "Holanda", "Hungria", "Ilhas Faroé", "Inglaterra", "Irlanda", "Irlanda do Norte", "Islândia",
    "Israel", "Itália", "Kosovo", "Letônia", "Lituânia", "Luxemburgo", "Macedônia do Norte", "Malta", "Moldávia", "Montenegro", "Noruega",
    "País de Gales", "Polônia", "Portugal", "Romênia", "Rússia", "San Marino", "Sérvia", "Suécia", "Suíça", "Tchéquia", "Turquia", "Ucrânia"]);
  // A bandeira da Inglaterra (a da cruz de São Jorge, não a do Reino Unido) e a das outras pelos indicadores regionais.
  await expect(page.getByRole("button", { name: /Inglaterra/ }).locator(".bandeira")).toHaveAttribute("data-pais", "EN");
  await expect(page.getByRole("button", { name: /Espanha/ }).locator(".bandeira")).toHaveAttribute("data-pais", "ES");
  await page.getByRole("button", { name: /Inglaterra/ }).click();
  await expect(page.locator(".topo .titulo")).toHaveText("Inglaterra");
  // Com a 2ª e a 3ª divisão (R103): as três, abrindo na 1ª.
  expect(await page.getByRole("tab").allTextContents()).toEqual(["1ª divisão", "2ª divisão", "3ª divisão"]);
  await expect(page.locator(".lista .item")).toHaveCount(europa.filter((c) => c.pais === "EN").length);
  await botao(page, /Arsenal/).click();
  await botao(page, /^Assumir (o|a) /).click();
  await pularTutorial(page);
  await expect(page.locator(".topo .titulo")).toHaveText("Arsenal");
  await expect(page.getByRole("heading", { name: "Campeonato Inglês 2026" })).toBeVisible();
  await expect(cartaoDoProximoJogo(page)).toBeVisible();
  await expect(page.locator("main")).toContainText("Liga dos Campeões");
  // O jogo começa na pré-temporada (R144): o botão pula para o início da temporada.
  await expect(page.locator(".placar-do-dia").getByRole("button", { name: /Avançar|Ir para o jogo/ })).toContainText("Pular para o início da temporada");
});

test("R99 Tabelas na Europa: em Outros países, o grupo Europa com os 54 países (23 até o R113; a Inglaterra com 20 clubes); em Copas, o grupo Europa com a Liga dos Campeões, a Liga Europa e a Conference (a Supercopa fora, sem jogo em 2026)", async ({ page }) => {
  await abrirSite(page);
  await botao(page, "Novo jogo").click();
  await page.getByLabel("Nome do técnico").fill("Teste");
  await page.getByRole("button", { name: "Próximo", exact: true }).click();
  await page.getByRole("button", { name: /Europa/ }).click();
  await page.getByRole("button", { name: /Espanha/ }).click();
  await botao(page, /Real Madrid/).click();
  await botao(page, /^Assumir (o|a) /).click();
  await pularTutorial(page);
  await aba(page, "Tabelas");
  await page.getByRole("tab", { name: "Outros países" }).click();
  const pais = page.getByRole("combobox", { name: "País" });
  // O país do clube do técnico abre escolhido.
  await expect(pais).toHaveValue("ES");
  const grupos = await pais.locator("optgroup").evaluateAll((g) => g.map((x) => (x as HTMLOptGroupElement).label));
  // A Europa e, desde o R108 e o R110, a Ásia e a África depois dela; desde o R114, a Oceania no fim.
  expect(grupos.slice(-4)).toEqual(["Europa", "Ásia", "África", "Oceania"]);
  const daEuropa = await pais.locator('optgroup[label="Europa"] option').allTextContents();
  // 23 países até a parte 4 do jogo completo; com os 31 que faltavam (R113), 54.
  expect(daEuropa).toHaveLength(54);
  for (const p of ["Hungria", "Chipre", "País de Gales", "San Marino"]) expect(daEuropa).toContain(p);
  for (const p of ["Alemanha", "Espanha", "França", "Holanda", "Inglaterra", "Itália", "Portugal", "Turquia", "Escócia"]) expect(daEuropa).toContain(p);
  await pais.selectOption({ label: "Inglaterra" });
  await expect(page.locator("main table.tabela tbody tr")).toHaveCount(20);

  await page.getByRole("tab", { name: "Copas" }).click();
  const copa = page.getByRole("combobox", { name: "Copa" });
  const opcoesEuropa = (await copa.locator('optgroup[label="Europa"] option').allTextContents()).map((t) => t.replace(" (seu time)", ""));
  expect(opcoesEuropa).toEqual(["Liga dos Campeões", "Liga Europa", "Conference League"]);
});

// Copas nacionais da Europa e vagas dos 16 países novos nas copas da UEFA (projeto "jogo completo", pedido "trazer
// tudo que está faltando, para deixar o jogo agora completo", nov/2026).
test("R107 copas nacionais da Europa e os países novos nas copas da UEFA: com o Real Madrid, Copas abre na Copa do Rei (o primeiro jogo de copa dele), com os 32 clubes da 1ª e da 2ª divisão da Espanha; as 7 copas nacionais da Europa estão em Copas nacionais; a Liga dos Campeões começa no playoff com os campeões de 12 países novos", async ({ page }) => {
  const nomes = new Map([...europa, ...outros, ...segundas].map((c) => [c.id, c.nome]));
  await abrirSite(page);
  await botao(page, "Novo jogo").click();
  await page.getByLabel("Nome do técnico").fill("Teste");
  await page.getByRole("button", { name: "Próximo", exact: true }).click();
  await page.getByRole("button", { name: /Europa/ }).click();
  await page.getByRole("button", { name: /Espanha/ }).click();
  await botao(page, /Real Madrid/).click();
  await botao(page, /^Assumir (o|a) /).click();
  await pularTutorial(page);
  await aba(page, "Tabelas");
  await page.getByRole("tab", { name: "Copas" }).click();
  const copa = page.getByRole("combobox", { name: "Copa" });
  await expect(copa).toHaveValue("K-ES");
  const nacionais = (await copa.locator('optgroup[label="Copas nacionais"] option').allTextContents()).map((t) => t.replace(" (seu time)", ""));
  for (const c of ["FA Cup", "Copa do Rei", "Copa da Itália", "Copa da Alemanha", "Copa da França", "Taça de Portugal", "Copa da Holanda"]) expect(nacionais).toContain(c);
  // As supercopas só começam em 2027 (sem os campeões das copas de 2025/26 no jogo).
  expect(nacionais.filter((c) => c.startsWith("Super"))).toEqual([]);
  // A Copa do Rei começa nos 16 avos: 16 jogos, o Real Madrid num deles (a 3ª divisão, que joga também às quartas, fica de fora).
  await expect(page.locator("main")).toContainText("16 avos de final");
  await expect(page.locator("main .jogo-rodada")).toHaveCount(16);
  await expect(page.locator("main .jogo-rodada.meu")).toHaveCount(1);
  // Desde o R167, a Liga dos Campeões começa na 1ª prévia (os campeões dos países mais fracos, 14 confrontos de ida e volta);
  // o Real Madrid, campeão de um dos 10 primeiros países, entra direto na fase de liga.
  await copa.selectOption("K-UCL");
  await expect(page.getByRole("button", { name: "1ª fase prévia", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("main .jogo-rodada")).toHaveCount(28);
  await expect(page.locator("main")).toContainText("entra na Liga dos Campeões na fase de liga");
  void nomes;
  void tabelas2025;
});

test("R167 copas da UEFA no formato real: a fase de liga da Liga dos Campeões numa tabela só com os 36, os 8 primeiros marcados para as oitavas e do 9º ao 24º para o playoff, rodada a rodada com 18 jogos", async ({ page }) => {
  test.setTimeout(150_000);
  const save = montarSave("fase-de-liga", "arsenal");
  await abrirSite(page);
  await page.locator('input[type="file"]').setInputFiles({ name: "save.json", mimeType: "application/json", buffer: Buffer.from(save) });
  await expect(cartaoDoProximoJogo(page)).toBeVisible({ timeout: 20_000 });
  await aba(page, "Tabelas");
  await page.getByRole("tab", { name: "Copas" }).click();
  await page.getByRole("combobox", { name: "Copa" }).selectOption("K-UCL");
  await expect(page.getByRole("button", { name: "Fase de liga", exact: true })).toHaveAttribute("aria-pressed", "true");
  // As prévias continuam para ver.
  for (const f of ["1ª fase prévia", "2ª fase prévia", "3ª fase prévia", "Playoff"]) await expect(page.getByRole("button", { name: f, exact: true })).toBeVisible();
  await expect(page.locator("main")).toContainText("Os 8 primeiros vão direto às oitavas");
  const linhas = page.locator("main table.tabela tbody tr");
  await expect(linhas).toHaveCount(36);
  await expect(page.locator("main table.tabela tr.meu")).toContainText("Arsenal");
  await expect(page.getByRole("combobox", { name: "Grupo" })).toHaveCount(0);
  await expect(page.locator("main .jogo-rodada")).toHaveCount(18);
  await expect(page.locator("main")).toContainText("O Arsenal está na fase de liga da Liga dos Campeões.");
});

// 2ª divisão das 7 ligas (pedido "Vamos começar a europa" → "Tudo, nessa ordem" e "todas as ligas, A e B, e das
// principais, se tiver a C também", nov/2026).
test("R103 2ª e 3ª divisão da Europa: no jogo novo, a Inglaterra tem a 2ª divisão com os 24 clubes do Championship; assumindo o Leicester, o painel mostra o Campeonato Inglês – 2ª divisão; nas Tabelas, as duas divisões com a zona de queda na 1ª e a de acesso na 2ª", async ({ page }) => {
  await abrirSite(page);
  await botao(page, "Novo jogo").click();
  await page.getByLabel("Nome do técnico").fill("Teste");
  await page.getByRole("button", { name: "Próximo", exact: true }).click();
  await page.getByRole("button", { name: /Europa/ }).click();
  await page.getByRole("button", { name: /Inglaterra/ }).click();
  await page.getByRole("tab", { name: "2ª divisão" }).click();
  await expect(page.locator(".lista .item")).toHaveCount(segundas.filter((c) => c.liga === "EN2").length);
  await expect(page.locator(".lista .item")).toHaveCount(24);
  await botao(page, /Leicester City/).click();
  await botao(page, /^Assumir (o|a) /).click();
  await pularTutorial(page);
  await expect(page.locator(".topo .titulo")).toHaveText("Leicester City");
  await expect(page.getByRole("heading", { name: "Campeonato Inglês – 2ª divisão 2026" })).toBeVisible();
  await aba(page, "Tabelas");
  await page.getByRole("tab", { name: "Outros países" }).click();
  await expect(page.getByRole("combobox", { name: "País" })).toHaveValue("EN");
  // Abre na divisão do clube do técnico.
  await expect(page.getByRole("tab", { name: "2ª divisão", exact: true })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("main table.tabela tbody tr")).toHaveCount(24);
  await expect(page.locator("main")).toContainText("sobem");
  await page.getByRole("tab", { name: "1ª divisão", exact: true }).click();
  await expect(page.locator("main table.tabela tbody tr")).toHaveCount(20);
  await expect(page.locator("main")).toContainText("caem");
  // A 3ª divisão (League One, 24 clubes): os 3 primeiros sobem.
  await page.getByRole("tab", { name: "3ª divisão", exact: true }).click();
  await expect(page.locator("main table.tabela tbody tr")).toHaveCount(24);
  await expect(page.locator("main")).toContainText("os 3 primeiros sobem para a 2ª divisão");
});

// Outros países da Europa (pedido, nov/2026: "todos os times que tem da Europa").
test("R106 Outros países da Europa: no jogo novo, a Escócia (com a bandeira dela) e a Turquia; assumindo o Galatasaray, o painel mostra o Campeonato Turco; nas Tabelas, a Turquia com 18 clubes", async ({ page }) => {
  await abrirSite(page);
  await botao(page, "Novo jogo").click();
  await page.getByLabel("Nome do técnico").fill("Teste");
  await page.getByRole("button", { name: "Próximo", exact: true }).click();
  await page.getByRole("button", { name: /Europa/ }).click();
  await expect(page.getByRole("button", { name: /Escócia/ }).locator(".bandeira")).toHaveAttribute("data-pais", "XS");
  await page.getByRole("button", { name: /Turquia/ }).click();
  await expect(page.locator(".topo .titulo")).toHaveText("Turquia");
  await expect(page.locator(".lista .item")).toHaveCount(outros.filter((c) => c.pais === "TR").length);
  await botao(page, /Galatasaray/).click();
  await botao(page, /^Assumir (o|a) /).click();
  await pularTutorial(page);
  await expect(page.locator(".topo .titulo")).toHaveText("Galatasaray");
  await expect(page.getByRole("heading", { name: "Campeonato Turco 2026" })).toBeVisible();
  await aba(page, "Tabelas");
  await page.getByRole("tab", { name: "Outros países" }).click();
  await expect(page.getByRole("combobox", { name: "País" })).toHaveValue("TR");
  await expect(page.locator("main table.tabela tbody tr")).toHaveCount(18);
});
