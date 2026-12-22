# Proffut: guia para continuar o trabalho

Leia isto antes de mexer no projeto. Detalhes de design em [PLANO.md](PLANO.md); estudo do Brasfoot em [docs/REFERENCIA_BRASFOOT.md](docs/REFERENCIA_BRASFOOT.md); como jogar e publicar em [README.md](README.md); lista dos testes em [tests/README.md](tests/README.md).

## Regras para toda mudança (pedido do usuário, out/2026: valem sempre)

1. **Teste antes da correção.** Todo bug corrigido ou comportamento ajustado ganha um teste com o próximo número
   (R15, R16…), escrito **primeiro** em `tests/`. Rode e confirme que ele **falha** sem a correção; depois corrija e
   confirme que **passa**. Acrescente a linha dele em `tests/README.md` (o que garante e de onde veio o pedido, com a
   frase do usuário).
2. **Antes de publicar:** `npm run verificar` (testes do motor, verificação de tipos, build e testes de ponta a ponta)
   passando 100%. Nunca desligar, pular (`test.skip`, `test.only`, `retries`) ou apagar um teste para ficar verde.
   Para ganhar tempo (pedido do usuário, nov/2026: "Vc num tinha feito um modo de acelerar isso?"), o envio para a
   branch pode ir assim que o build passar, com a verificação daqui rodando ao mesmo tempo que o "Testes" do GitHub;
   a `main` só recebe com as duas verdes. **Só os testes da mudança (pedido do usuário, 19/dez/2026: "sempre que fizer alguma atualização,
   a gente só roda ... testes específicos que envolvem aquela atualização"):** `tools/ci/o-que-testar.mjs` compara com a
   `main`: o motor só roda se mudou o que ele lê (src/engine, src/save, data, tools...); de tela, os essenciais
   (`ESSENCIAIS`), os `.spec.ts` que mudaram, os da tela mexida (`Mercado.tsx` → `mercado*.spec.ts`) e os de tela larga
   se mudou o estilo; tudo se mudou o que todos usam (`tests/ajuda.ts`, configurações, pacotes). Vale no `npm run verificar`
   e no "Testes"; `npm run verificar:tudo` roda tudo. O "Testes" não roda na `main` e o "Publicar site" publica direto quando
   o mesmo commit já passou no "Testes" da branch. **Testes completos todo domingo às 22h** (Maceió; workflow
   `testes-da-semana.yml`, motor e tela inteiros na `main`); a tarefa agendada do Claude confere, corrige o que quebrou sem
   pedir permissão (com teste R antes, como sempre) e manda o relatório na segunda às 6h30 (pedido do usuário).
3. **Sem versão de teste.** O usuário decidiu não ter versão de teste separada ("Não precisa criar uma versão de teste")
   e escolheu que cada mudança vá **direto para a oficial, só se todos os testes passarem**. Fluxo:
   trabalhar na branch `claude/plano-do-jogo` → push → esperar o workflow "Testes" ficar verde nela no GitHub →
   avançar a `main` (`git push origin claude/plano-do-jogo:main`). A `main` roda tudo de novo e só publica se passar.
   Nunca levar para a `main` algo com teste vermelho.
4. **Depois de cada mudança**, avise o usuário: o que mudou e como testar no celular (fechar e abrir o app no iPhone
   para pegar a versão nova).
5. **Ferramentas só para avaliar** (atalhos, telas de diagnóstico, "liberar tudo") nunca entram no jogo publicado.
   Como não há versão de teste, se o usuário pedir uma, avise e proponha montar a versão de teste antes.
6. **Converse em português, com palavras simples** (o usuário não é programador). Ele testa no iPhone e manda listas
   curtas de ajustes. Quando não der para ver o problema, corrija pelo mais provável e peça uma captura de tela.

9. **Toda atualização publicada sai com o aviso e o vídeo (pedido do usuário, 19/dez/2026: "Toda atualização, quando
   terminar, você vai botar na tela inicial e o vídeo"):** ao terminar cada atualização do jogo, trocar `NOVIDADE` em
   `src/ui/novidade.ts` (`curto` e `titulo` da novidade) na mesma publicação, e fazer o vídeo de divulgação para o
   Instagram @proffutoficial (conversa de vídeos), sem ele pedir.

8. **Publicar sem perguntar (pedido do usuário, 20/nov/2026: "Sempre que tudo estiver ok, ja é um ok pra publicar"):**
   com o `npm run verificar` daqui 100% e o "Testes" do GitHub verde, levar para a `main` sem esperar outro "ok" e depois
   avisar como testar no iPhone. Com qualquer teste vermelho, não publicar.

7. **Pergunta ou ação, e qual modelo (skill `escolher-modelo`, nov/2026):** a cada pedido, dizer se é pergunta (responde direto, com o modelo mais barato que serve) ou ação (dizer em uma linha o modelo e o esforço e esperar o "ok"), para ele gastar o mínimo de crédito. Tabela em `.claude/skills/escolher-modelo/SKILL.md`.

## Conversas do Proffut (decisão do usuário, 01/dez/2026)

- **Duas conversas fixas:**
  - **Mexer no jogo:** a ÚNICA que altera o código. Segue as regras acima (teste R antes, verificar, publicar).
  - **Vídeos:** roteiros, reels, legendas e música. Não mexe em `src/`, `tests/` nem `public/` e não publica.
- **Fora disso, uma conversa nova por tarefa**, no modelo e no esforço da skill `escolher-modelo`; perguntas rápidas no
  Haiku. Motivo: conversa longa encarece cada mensagem e compactar perde detalhe. Terminou a tarefa, abra outra em vez de
  compactar. O que mais economiza crédito é o modelo certo, não o número de conversas.
- **Pelo celular (Remote Control):** o usuário pede numa conversa do PC "abre a conversa de vídeos" ou "abre a de mexer
  no jogo", e o Claude abre uma conversa nova no PC já com o prompt, o modelo e o esforço certos. Uma conversa não digita
  comandos (`/…`) dentro de outra.
- **Mod `proffut-conversas` (teste de 01/12/2026):** um painel ao lado do chat com as conversas, o modelo sugerido de
  cada uma, um botão "Copiar prompt" e o estado do jogo lido do GitHub (último commit da `main`, próximo teste R, o que
  espera decisão). Também tem o comando `/so-leitura`, que bloqueia alterar arquivos na conversa onde foi digitado.
  Guardado na branch `claude/teste-mods` (`.claude/mods/proffut-conversas/`; nunca na `main`). No PC do usuário ele
  liga pela linha `CLAUDE_CODE_PLUGIN_DIRS` no `env` de `~/.claude/settings.json`, apontando para
  `C:\Users\vinic\.claude\mods\proffut-conversas`, e só aparece em conversas da pasta Proffut. Para desligar, basta tirar
  essa linha. Ainda lista as 6 conversas do teste. Limites de um mod: não abre conversas, não troca o modelo de verdade,
  não enxerga a janela do Claude, e o `/so-leitura` só vale onde o mod está ligado e é um filtro, não um bloqueio total.

## Endereços

- **Oficial:** https://proffut.com.br/ (domínio do Registro.br, dez/2026; `public/CNAME`, R179; DNS: 4 registros A e 4 AAAA do GitHub Pages e `www` CNAME para vinicius-leon10.github.io). O endereço antigo (vinicius-leon10.github.io/Proffut/) redireciona para ele. O save fica no aparelho por endereço: quem trocar de endereço exporta o save no antigo e importa no novo. Branch `main` → workflow → branch `gh-pages`.
- **Teste:** não existe, por decisão do usuário. Se um dia ele pedir: branch `teste` publicando numa subpasta
  (`/teste/`) da `gh-pages`, build com `APP_ENV=teste`, selo "VERSÃO DE TESTE", commit no rodapé e dados com prefixo
  próprio no IndexedDB.

## O que é

Jogo de técnico de futebol para uso pessoal e recreativo do dono do repositório, inspirado no Brasfoot (referência, não cópia).
Site PWA instalado na tela inicial do iPhone, funciona sem internet, save no próprio aparelho.
Clubes brasileiros das Séries A, B, C e D de 2026 (regulamentos de 2026), os clubes que só jogam os 27 estaduais e a
primeira e a segunda divisão de 2026 dos outros 9 países da Conmebol (com acesso e queda), com os jogadores reais (`data/brasil-2026/jogadores.json` e
`data/america-do-sul-2026/jogadores.json`); a força de cada jogador é calculada por nós.

## Situação (out/2026)

Pronto e publicado: partida ao vivo, tática, elenco, mercado, finanças, estádio (ampliar/modernizar), diretoria,
virada de temporada sem fim, rebaixamento para a Série D com propostas de emprego, checagem automática no app,
elencos reais nos jogos novos, Copa do Brasil, "Pedir mais" nas propostas recebidas (que ficam em Mercado → Meus à venda,
embaixo de cada jogador, com Aceitar, Pedir mais e Recusar: `AcoesDaProposta` em `Mensagens.tsx`, R62; saíram do painel
do Clube: o botão Mercado da barra de baixo mostra quantas há, `propostasPendentes` em `mercado.ts`, e o Mercado abre
em Meus à venda, que lista também quem recebeu proposta sem estar à venda, R63), sons da partida, escudos dos
clubes (os que o usuário mandou), time titular do adversário antes do jogo (toque no escudo dele no painel ou no
placar), visual claro "opção 3", estatísticas da partida com aviso de pressão, campo 2D na partida, demissão e convites de clubes maiores
(reputação do técnico), contratos com renovação, empréstimos, batedor de pênalti e capitão, notas dos jogadores,
sala de troféus e recordes, tutorial rápido no jogo novo, força média no placar, tática e campinho da escalação antes do
jogo (arrastar para trocar, toque para pôr um reserva, barrinha de energia, escolha por posição e botão Reservas), testes de ponta a
ponta R01–R121 rodando a cada mudança, antes
de publicar e todo dia no site publicado. Bandeira pequena do país do jogador ao lado do nome (`BandeiraJogador` em `componentes.tsx`,
`bandeiraDaNacionalidade` em `formatos.ts`: código de 3 letras do jogo → emoji; no Elenco, ficha, Mercado e Convocação;
no campinho não, por falta de espaço; R97).

**Último pedido (out/2026), concluído:** da lista de mudanças o usuário escolheu "1, 2, 4, 5, 7, 8, 16, 19": demissão
(1) e convites (2), contratos (4), empréstimos (5), batedor/capitão (7), notas (8), sala de troféus (16) e tutorial
rápido (19), todos publicados.

**Visual "opção 3" (out/2026, `src/ui/estilo.css`; trocado em 22/dez/2026 pela repaginada, R200, ver abaixo: a base e as regras do iPhone continuam):** design system que o usuário mandou (pacote
`proffut-design-system-opcao-3.zip`, "Aplique"): editorial claro. Tokens no `:root`: `--fundo` marfim `#f3f3ec`,
`--cartao` `#fbfbf7`, `--floresta` `#143826` (topo, abas, segmento escolhido, aviso), `--dourado` `#f5c72c` (botão
principal, aba ativa, filtro escolhido), `--esmeralda` `#34b777` (barras), texto `#10221a`/`#55645b`/`#627067`.
`--verde`, `--amarelo`, `--vermelho` e `--azul` são cores de TEXTO sobre o claro (contraste ≥ 4,5:1); para fundo e
barra use `--esmeralda`/`--dourado`. Títulos de página e de folha (`h1`, `h2`, `.topo .titulo`) em DM Serif Display
(`@fontsource/dm-serif-display`, só o latino, guardada pelo service worker); o resto na letra do sistema. O campinho
continua verde com as cores claras nos números (fixas no CSS). **Topo no iPhone:** o iPhone escolhe a cor da hora e
da bateria pela página, não pela meta `black-translucent`: com a página clara ele punha letras pretas e uma névoa
branca por cima do topo verde (captura do usuário, "Ajuste esse topo"). Por isso a página se declara escura
(`color-scheme: dark` no `:root`, `html`/`body` verde-floresta) e as telas pintam o marfim por cima (`.app`,
`.tela-cheia`, `.inicio`); campos (`input`, `select`) com `color-scheme: light`; o topo é verde-floresta e
`body::before` pinta uma faixa verde atrás da hora em toda tela (o início não tem topo). R32. No app do iPhone o
topo e o placar descem mais 16 px (`--folga: min(var(--topo), 16px)`; o aviso desce junto): colados na barra, ficavam
"sobrepostos no topo" (R33). No navegador `--topo` é 0 e nada muda. As referências do pacote ficam fora do git.

**Sons da partida (out/2026, `src/ui/sons.ts`):** apito, torcida e vaia sintetizados com Web Audio, narrador com a
voz pt-BR do aparelho (`speechSynthesis`); nada baixado nem copiado. Apito no início e na volta do intervalo, 2 no
intervalo, 3 no fim; no pênalti: apito, burburinho e "Pênalti!"; no gol, sem narrador (o usuário achou a voz
robótica feia): gol do meu time = festa da torcida (`FESTA`, o som mais alto: ~−14 dB contra ~−16 dB do apito), gol do
adversário = `vaia()` (16 vozes graves com vibrato nos formantes do "u", ~−18 dB); pênalti perdido: "uhhh". O pênalti é marcado num minuto (evento `penalti`) e cobrado no minuto
seguinte (`PartidaViva.penaltiPendente`; o tempo não acaba antes da cobrança) e a partida espera 2,5 s antes da
cobrança. No intervalo, `noIntervalo` (AoVivo) segura o relógio até o toque no ▶: dois toques do relógio antes de a
tela parar passavam do intervalo (R57). No iPhone o som só sai depois de um toque (`liberarSom` em "Começar o jogo" e no ▶) e a chave do
silencioso cala o apito e a torcida. Liga/desliga: botão de som na partida e Configurações → Sons da partida
(`config.som`, opcional: falta = ligado). Os testes (R25, R27; `escutarSons` em `tests/ajuda.ts`) escutam os sons
trocando `OscillatorNode.start`, `AudioBufferSourceNode.start` e `speechSynthesis.speak` no navegador de teste, e
anotam o volume de cada som (maior valor marcado nos ganhos por onde ele passa) e os sons do mesmo instante.

**Estatísticas da partida (out/2026, `partida.ts` e `AoVivo.tsx`):** fixas na tela do jogo e travadas em cima, fora da
área que rola: só os lances rolam embaixo (R59; sem abas:
fica só a caixa Rodada, que abre os outros jogos numa folha sem parar o jogo, e a Notas no fim; R56), no modelo da
captura que o usuário mandou e reduzidas ao print dele (R58): os dois times, ataques, ataques perigosos e posse em anéis;
escanteios e cartões. Chutes (no gol e para fora ou bloqueados) e a pressão dos últimos 15 minutos saíram da tela, mas o
motor ainda os calcula (a pressão liga o aviso; os chutes têm teste no motor). Mandante à esquerda como no placar; meu time em verde
(`--esmeralda`), o adversário em azul (`--azul`). Contam os lances de verdade (cada `finalizacao` e pênalti vira chute,
cartões saem de `LadoVivo.amarelos`/`expulsos`) e, a cada minuto, `estatisticasDoMinuto` soma a posse e os ataques que não
viram lance, pelas mesmas forças do jogo (meio para a posse, ataque × defesa para o perigo) com sorteio próprio
(`estatisticas/<id>`): **placar e lances não mudam** (impressão digital de uma temporada igual antes e depois, e teste no
motor). Números em `ESTATISTICAS` (`constantes.ts`): ~100 ataques, ~50 perigosos, ~13 chutes (~4,5 no gol) e ~5
escanteios por time. Só a partida do usuário tem `PartidaViva.estatisticas` (as outras não aparecem; calcular em todas
deixava a temporada simulada 68% mais lenta). Aviso de pressão (`sobPressao`, `AVISO_PRESSAO`): liga com o adversário
com 14+ ataques perigosos nos últimos 15 minutos e o triplo dos meus, desliga abaixo de 10 ou do dobro (não pisca);
some no intervalo e no fim. Aparece em ~1 de 5 jogos entre times iguais e em ~4 de 5 contra time bem mais forte. R34, R35.

**Campo 2D da partida (nov/2026, `src/engine/campo.ts`, tela `CampoDaPartida.tsx`):** no estilo dos campos ao vivo dos
aplicativos que o usuário mandou (capturas): campo deitado com a bola e o caminho dela no minuto, a sombra do time com a
bola (do gol dele até a bola, no mínimo o meio-campo, com a ponta virada para o ataque) e o rótulo do lance ("Em posse",
"Bola segura", "Ataque", "Ataque perigoso", "Chute para fora", "Chute defendido", "GOL!", "Escanteio", "Falta", "Pênalti!",
"Cartão amarelo"...) com o escudo e o nome do time e, perto da bola, o nome do jogador. Fica no alto da tela da partida, de
ponta a ponta, no lugar do placar grande e dos escudos, com o relógio numa caixinha em cima (pedido e captura de exemplo
do usuário); o placar vira uma barra embaixo do campo, numa linha só (`.placar.ao-vivo`: escudos de 30 px, nome, gols e a
cor de cada time nas pontas; o escudo do adversário ainda abre o time titular). Sem a força média na partida, para o campo
ter mais espaço (R61): o campo tem 60 de largura por 105 e a competição e a rodada ficam num texto pequeno embaixo, no
campo. O rótulo do lance
fica no meio do lado do campo longe da bola, com o nome do jogador embaixo; a bola tem a cor do time com ela. Antes do
jogo o placar grande continua (R46). O motor: `PartidaViva.campo` (só na partida do usuário, só na
memória) guarda o `LanceDoCampo` do último minuto; no fim de `avancarMinuto`, `lanceDoMinuto` desenha o minuto a partir
do lance principal decidido pelo jogo (`FocoDoMinuto`: chance, escanteio, falta ou cobrança de pênalti), da narração do
minuto (gol > pênalti perdido > pênalti marcado > chute > cartão > fim do tempo > falta > escanteio) e, sem lance
narrado, dos ataques e da posse do minuto nas estatísticas (quem atacou mais e até onde: segura, posse, ataque, perigo).
x vai de 0 (gol do mandante, à esquerda) a 100; o mandante ataca para a direita o jogo todo. A bola sai de onde parou.
Sorteio próprio (`campo/<partida>`): **placar, lances e estatísticas não mudam** (teste no motor). A bola anda com
transição de 80% do minuto. A caixa Rodada foi para a linha do Substituir e da Tática, para sobrar espaço para os lances.
R60.

**Carreira do técnico (out/2026, `src/engine/carreira.ts`):** `Tecnico.reputacao` (0–100; começa com a do clube; save
antigo usa a do clube atual), `desde` (carência: no primeiro mês não há demissão; save antigo marca no primeiro jogo),
`avisoDeRisco`, `demissao` ({ data, clubeId, propostas }). Depois de cada jogo do usuário (`depoisDoMeuJogo`): confiança da
diretoria ≤ 35 → mensagem "Cargo em risco" (uma por mês; o painel mostra o aviso); ≤ 20 depois da carência → demitido:
reputação −6 e três propostas de clubes A/B/C com reputação até a dele. Na virada: abaixo do objetivo e confiança ≤ 20
→ demitido. Quem cai para a D continua no clube (o técnico treina qualquer clube desde nov/2026, R81; antes, no R72, era
obrigado a escolher um clube da Série C). Enquanto `demissao` existe,
`Principal` mostra a tela `Demissao` no lugar do painel (continua depois de fechar o app). Convites (`Mensagem.convite`, tipo
"convite"): no meio da fase de liga (jogo nº metade) para quem está "encaminhado" (1 convite) e na virada para quem
cumpriu, subiu ou foi campeão (2); clubes da mesma série ou acima, com reputação > a do clube atual + 3 e ≤ a do técnico
+ 10; valem 10 dias; aceitar (`responderConvite`) chama `assumirClube` com confiança 65 e derruba os outros convites e as
propostas pelos jogadores do clube antigo. Números em `CARGO`, `REPUTACAO` e `CONVITES` (`constantes.ts`). Com o
computador no lugar do usuário, demitido em ~12% das temporadas (todas abaixo do objetivo), por volta do 25º jogo. R36, R37.

**Contratos (out/2026, `src/engine/contratos.ts`):** `Jogador.contratoAte` = última temporada do contrato (livres e os
elencos da Série D montados para a Copa não têm). Jogo novo: termina em 2026–2029 (`garantirContratos`, pelo id;
~25% na primeira temporada; os mais velhos, menos). Save antigo: `migrar` (salvamento.ts) dá contrato a partir da
temporada seguinte (ninguém sai na temporada em andamento). Reforço (`transferir`): `contratoNovo` = temporada +
`anosMaximos(idade)` (3; 2 dos 30 aos 32; 1 a partir dos 33). Dispensa e excedentes da IA: `liberar` (sem contrato).
Renovação só no último ano (`renovarContrato`; o jogador pede `pedidoDeRenovacao`: salário de mercado × titular ×
promessa × veterano, nunca menos do que ganha antes dos 30 anos), na ficha do jogador (Elenco), onde o cartão do
contrato tem também "Colocar à venda"; em Mercado → Meus à venda, a seção "Contrato terminando" lista quem está no último
ano e ainda não está à venda, com o mesmo botão (R64). Tocar no jogador em Meus à venda (na lista e em "Contrato
terminando") abre a ficha do Elenco (`FolhaJogador`), com "Tirar da venda" e "Renovar contrato" (R65; antes não
abria nada). Em 1º de setembro chega a
lista "Contratos terminando"; "Encerrar a temporada" pergunta antes citando quem sai. Na virada (`encerrarContratos`):
no clube do usuário, quem não renovou sai de graça e não volta pelo "mínimo da posição"; os clubes do computador
renovam todos por 1 a 3 temporadas (o mundo fica como antes). O salário dos jogadores do usuário não é mais
recalculado na virada (vale o do contrato); o dos outros clubes, sim. R38.

**Empréstimos (out/2026, `src/engine/emprestimos.ts`):** `Jogador.emprestimo` = { de: clube dono, ate: temporada da
volta }; o `clubeId` é o clube onde ele joga, que paga o salário (a folha já vem do `clubeId`). Só até o fim da
temporada. Emprestar (ficha do jogador no Elenco): jogador meu, fora do último ano de contrato e sem deixar a posição
abaixo do mínimo, para um dos três clubes mais fortes que o aceitam (força dele ≥ a do time − 8, ou − 14 até 21 anos;
vaga no elenco). Pegar emprestado (ficha no Mercado): reserva de outro clube (titular não sai), pagando 10% do valor ao
dono (`EMPRESTIMOS`). Emprestado não é comprado, vendido, dispensado, renovado nem levado pela IA; os meus emprestados
saem da lista do Mercado. Na virada (`encerrarEmprestimos`, antes dos contratos) todos voltam e chega "Fim dos
empréstimos". R39.

**Batedor de pênalti e capitão (out/2026):** `Clube.batedor` e `Clube.capitao` (opcionais; só o usuário escolhe, no
cartão da Tática). `LadoVivo.batedor` vem do clube; `cobradores` (partida.ts) põe o escolhido primeiro se estiver em
campo e depois ordena por `notaCobrador`: vale para o pênalti no jogo e para a disputa por pênaltis. Sem escolha a
ordem é a de antes (resultados iguais). O capitão é só da tela: `capitaoDoTime` (forca.ts) = o escolhido se for
titular, senão o titular mais experiente (jogos na carreira); braçadeira "C" (`.vaga .capitao`) no campinho de antes
do jogo e no time titular do adversário. Escolha de quem saiu do clube conta como automático. R40.

**Notas dos jogadores (out/2026, `src/engine/notas.ts`):** `notasDaPartida` dá a nota (3 a 10, uma casa) de quem entrou,
pelos lances narrados (gol, passe, chute no gol/fora, defesa e pênalti defendido do goleiro, cartões, pênalti perdido
ou cometido), gols sofridos e jogo sem sofrer gol (goleiro e defensores), o placar, a força perto da média da partida e
uma variação com sorteio próprio (`notas/<partida>/<jogador>`: placar e lances não mudam). Minutos pela narração
(trocas, vermelho, lesão; no máximo 90); quem jogou menos que o tempo até ali (máx. 60) fica perto da base. Melhor em
campo: maior nota com 30+ minutos. Na caixa Notas da partida (abre numa folha), que só aparece no fim do jogo (pedido do
usuário: "Notas deixe pra aparecer apenas no final da partida", R45); no fim de cada jogo (todos os jogos) a nota entra
em `EstatisticasJogador.notas`/`avaliados` (média na ficha, coluna Nota) e `Partida.melhor`. Números em `NOTAS`
(constantes.ts): média ~6,75, melhor em campo ~8,4, quem fez gol ~7,9, quem perdeu ~6,3. R41.

**Sala de troféus e recordes (out/2026, `src/engine/trofeus.ts`, tela `Trofeus.tsx`, botão no painel):** recordes de
cada clube das Séries A, B e C em `EstadoJogo.recordes` = { desde, clubes } (opcional): depois de cada jogo
(`registrarRecordes`, no fim de `aplicarResultado`) a maior vitória e a pior derrota (pelo saldo, depois pelos gols), o
maior público em casa (sem campo neutro) e os gols pelo clube em todas as competições (`artilheiros`: os 20 primeiros e
quem ainda é do clube ou está emprestado por ele; o nome fica depois que o jogador sai ou se aposenta). Clubes da Série
D não entram. Save antigo: `migrar` chama `montarRecordes` (só os jogos já disputados da temporada em andamento; a tela
diz "Contando os jogos desde"). Títulos (campeão das séries, Copa e vice, acesso) e a carreira do técnico saem do
`historico` (`titulosDoClube`, `carreiraDoTecnico`; o clube do técnico em cada fim de temporada) e de
`Tecnico.clubesAnteriores` (preenchido em `assumirClube`). Placar e lances não mudam; ~60 KB no save. R42.

**Tutorial rápido (out/2026, `src/ui/telas/Tutorial.tsx`):** seis passos numa folha (bem-vindo com o objetivo da
diretoria, Avançar, Tática, partida, Elenco e Mercado, save), com "Pular", "Próximo" e "Começar a jogar". Aparece com
`EstadoJogo.tutorial` (opcional), que só a tela de Novo jogo liga (o `novoJogo` do motor não: os saves montados pelos
testes e os jogos antigos não mostram); terminar ou pular apaga o campo. Configurações → "Ver o tutorial" liga de novo.
Nos testes, `novoJogo` (`ajuda.ts`) pula o tutorial com `pularTutorial`, que espera o save guardar o jogo sem ele (o
jogo salva 400 ms depois; um teste que recarregasse antes veria o tutorial de novo). R43.

**Antes do jogo: placar, tática e campinho da escalação (out/2026, capturas do usuário):** a força média de cada time
(`forcaMediaDoTime` em `Tatica.tsx`: a força de quem está em campo, sem posição nem cansaço) fica em cima do escudo, no
placar da partida antes do jogo (`MediaDoTime`; na partida saiu da barra do placar, R61) (R46). No conteúdo antes do jogo (`PreJogo` em `AoVivo.tsx`)
ficam só os botões "Mudar a tática" e "Reservas" (o cartão com o resumo dos times, a dica do escudo e a regra da Copa
saiu, R50), o campinho e, embaixo dele, só "Começar o jogo" e "Voltar ao clube" (sem texto: a explicação do número e
das cores e a linha "Hoje:" saíram, R55; o tutorial explica). "Mudar a tática" abre `PainelTatica antesDoJogo` ("Tática do seu time"):
muda a tática do clube com `mudarTaticaDoClube` (a mesma da aba Tática; trocando a formação, `redistribuir`) e monta de
novo o lado da partida com `montarLado` (R47). O campinho (`CampoDaEscalacao` em `Tatica.tsx`) mostra quem vai jogar (o
lado da partida, já sem lesionados e suspensos, vaga por vaga) no lugar da lista de titulares (R52): arrastar uma camisa
até outra troca os dois (pointer events nas vagas com `data-vaga` e `touch-action: none`; depois de 8 px vira arrasto, o
alvo sai de `elementsFromPoint`; o clique logo depois de soltar é ignorado) (R48); um toque abre `EscolherJogador` para pôr
outro na vaga, um reserva por exemplo, com a lista em grupos pela posição em campo (`ListaPorPosicao`: o grupo da posição
da vaga primeiro, depois goleiros, laterais, zagueiros, meias e atacantes) (R53); embaixo do nome, a barrinha de energia
(`Barra`, `.vaga .cansaco`) (R49). "Reservas" abre `FolhaDosReservas`: os 7 do banco do lado da partida, pela posição
em campo; um toque escolhe (também por posição, entre quem está fora do time e do banco) quem entra no lugar dele (R54). Toda mudança grava
`clube.escalacao` (titulares e reservas) e monta de novo o lado da partida (ainda no minuto 0). A aba
Tática ficou sem campinho e sem reservas (R51): "Escalar automático", Força do time, Batedor e capitão, Formação, Estilo,
Marcação e jogadas e "Escalar automaticamente antes de cada jogo".

**Copa do Brasil (out/2026, `src/engine/copa.ts`):** regulamento de 2026 com 126 clubes: 1ª fase com os 28 piores do
ranking, 2ª com mais 74, 3ª com mais 4 (em 2026 os de verdade: Paysandu, Ponte Preta, Barra-SC, Confiança; depois, os
4 que subiram da Série C), 5ª com a Série A. Ranking = série + reputação. Jogo único até a 4ª fase na casa do pior
colocado (empate: pênaltis, sem prorrogação); ida e volta da 5ª à semi (melhor ranking decide em casa; empate no
agregado: pênaltis); final em jogo único e campo neutro (`Partida.neutro`: sem mando nem bilheteria). Datas: quartas-
feiras das semanas 0–4, 6, 13–14, 18–19, 28–29 e 34 da temporada (fora das semanas 5, 10, 15, 20 e 25 das séries).
Os 66 clubes da Série D que entram jogam com o elenco deles (desde nov/2026 todo clube da D tem elenco; o elenco só da
Copa, `gerarElencoCopa`/`Clube.elencoDaCopa`, sobrou para saves antigos e sai ao abrir o jogo).
Premiação = valores da CBF de 2026 × `ESCALA_COPA` (0,5), paga no sorteio de cada fase; campeão e vice na final.
`Partida.serie` agora é `Competicao` ("A" | "B" | "C" | "CB"). Save antigo sem `estado.copa`: a Copa começa na
temporada seguinte (`temporadaEncerrada` ignora a Copa que não existe).

**Elencos reais (out/2026):** o robô `.github/workflows/elencos.yml` (rodar à mão no GitHub) baixa Cartola, súmulas
da CBF de 2023–2025 (programa do BrazilianFootball/data, MIT), transfermarkt-datasets e Wikidata para a branch
`dados-elencos`; `npx tsx tools/elencos/montar.ts <pasta da branch>` grava `data/brasil-2026/jogadores.json` e
imprime um relatório (fontes, acerto das posições deduzidas, erro da idade estimada). Série A: elenco atual do
Cartola. Séries B e C: quem jogou em 2025 (o site da CBF não entrega as súmulas de 2026 ao GitHub; decidimos não
contornar o bloqueio nem disfarçar o robô de navegador). Posição sem fonte é deduzida das escalações (~3 em 4 certas,
4 em 5 entre titulares); idade sem fonte vem do número de registro na CBF (erro típico ~1,3 ano). Força: faixa do
clube + uso + valor, nunca de outro jogo. `novoJogo` usa `elencoReal` (`gerador.ts`) e completa posições com gerados.
Jogos já começados continuam com os jogadores que tinham (não há migração de save).

**Times novos (nov/2026, `src/engine/torneios.ts`, `tools/times/`):** pedido "Vamos adicionar os times da serie D, times do
estaduais e os times dos países da América do Sul ( só a serie A de cada pais ). Traga os jogadores reais"; ele escolheu
"Tudo jogando já". `Clube.serie` ganhou "estadual" (clube brasileiro só do estadual) e "exterior" (com `Clube.pais` e
`Clube.liga`, código do país: AR, BO, CL, CO, EC, PY, PE, UY, VE); `Clube.estadual` = sigla do estado cujo estadual o clube
joga. `EstadoJogo.torneios` (opcional) guarda os torneios da temporada (`EstadoTorneio`; ids "D", "E-SP", "L-AR"), criados
em `criarTemporada` por `criarTorneios`: **Série D** (os clubes da D com elenco, em grupos regionais de 6 de norte a sul,
turno e returno, 4 de cada grupo passam; mata-mata em ida e volta com a volta na casa da melhor campanha; sobem para a
C os dois finalistas, tantos quantos a C rebaixa; domingos a partir de abril), **estaduais** (no começo do ano, domingos das
semanas −12 a −2 antes das séries, no máximo 11 datas: até 6 clubes turno e returno e final; 7 a 10 turno único,
semifinal e final; 11 ou mais, dois grupos, quartas, semi e final; mata-mata em jogo único na casa da melhor campanha,
pênaltis no empate) e **ligas de fora** (pontos corridos aos domingos, turno e returno até 18 clubes, turno único acima;
o primeiro é o campeão; sem acesso nem rebaixamento). Com estaduais, a temporada começa em janeiro (`inicioDoAno`: uma
semana antes do primeiro domingo do estadual; o jogo novo começa em 3 de janeiro de 2026) e as séries seguem em abril
como antes. `avancar` passa direto (simulando) pelos dias só com jogos que o usuário não acompanha
(`competicoesDoUsuario`: A, B, C, Copa e os torneios do clube dele); Resultados do dia e a caixa Rodada mostram só esses.
Cota de TV do estadual para os clubes das séries (`COTA_TV_ESTADUAL`: os estaduais somam dois meses de salário); a D tem
patrocínio de 60% do da C; clubes só do estadual e de fora não têm contas mensais (fora o do usuário). Rebaixado para a D, o
técnico continua no clube (R81). A IA das
séries pode comprar jogadores de qualquer clube; só os clubes das séries compram, emprestam e contratam técnico. Recordes
contam os clubes de A a D. A virada mantém o elenco mínimo, a base e os excedentes de todos os clubes (os de fora com
jovens do próprio país); os excedentes saem um a um, e a posição de quem sai fica com pelo menos um a mais que o mínimo
(antes, a conta era feita uma vez só e um clube podia ficar sem goleiro, R75). Save antigo: `migrar` chama `juntarAoSaveAntigo` (jogo.ts): entram os clubes que faltam com os
elencos (os da D trocam o elenco só da Copa por um de verdade) e os torneios ficam para a temporada seguinte (se a temporada
nem começou, a D e as ligas de fora já valem). Telas: Tabelas em Séries (com Série D), Copa, Estaduais (escolhe o estado) e
Outros países (escolhe o país); Mercado → "Onde joga" (Séries A a D, "Só estadual" e cada país); painel com o cartão do
estadual em andamento; fim da temporada com campeões da D, dos estaduais e das ligas. Números: 418 clubes, ~11.600
jogadores, ~4.300 jogos por temporada (temporada simulada ~10 s aqui), save de 6 a 10 MB. **Dados**: o robô
`.github/workflows/elencos.yml` com a fase "times" baixa da Wikipédia as páginas de 2026 (Série D, estaduais, ligas; os
participantes vêm das seções de grupos ou de participantes, com as ligações já montadas: na Wikipédia em português os
clubes vêm de predefinições), as páginas dos clubes (ficha e elenco atual: "fs player" em inglês, "Jugador de fútbol" em
espanhol, com nascimento), o Wikidata (clubes, inclusive poliesportivos, e jogadores) e o transfermarkt-datasets (Argentina
e Colômbia) para a branch `dados-times`; `npx tsx tools/times/montar.ts <dados-times> <pasta com as súmulas, inclusive as da
Copa>` grava `clubes-estaduais.json`, `estaduais.json` e os elencos novos de `jogadores.json` (os 60 das séries não mudam) em
`data/brasil-2026/` e `clubes.json` e `jogadores.json` em `data/america-do-sul-2026/`. Os clubes brasileiros novos têm o
elenco das súmulas da CBF (Série D e Copa do Brasil de 2023 a 2025, pelo programa dos elencos das séries, sem quem já está
nas séries); sem súmulas, elenco gerado. Estaduais sem página (AC, AL, ES, MT, TO) usam os clubes do estado no jogo e nas
súmulas. **Listas corrigidas (nov/2026, pedido "Veja o que faltar"):** a seção de participantes das páginas pega também os
clubes citados no texto e nas subseções ("Promovidos e rebaixados": os rebaixados do ano anterior; "Desistências"; quem
perdeu a final da segunda divisão). `montar.ts` agora prefere a tabela das equipes (`SECAO_DE_TABELA`: informações,
estádios, localização) e, nas ligas, a lista de tabela ganha no empate e o clube sem país no Wikidata fica (Real Oruro,
Anzoátegui). Saíram 11 clubes de 7 estaduais (AP, BA, CE, DF, MS, RN, RR) e 5 de fora (IN San Juan, Jorge Wilstermann,
Deportes Quindío, Titanes, Yaracuyanos); entraram Real Oruro e Anzoátegui. O relatório do `montar.ts` também compara a
Série D do jogo com a página de 2026: a diferença era o Ivinhema (na D de 2026) no lugar do Pantanal (que ficou só no
estadual), trocado em `serie-d-reserva.json`. Saves com os times novos: `migrar` chama `acertarParticipantes` (jogo.ts):
entram os clubes que faltam e cada clube fica com o estadual e a liga das listas atuais (vale na próxima temporada; quem
saiu continua no jogo, sem campeonato; a Série D do save não muda). Cidades que as fontes não dão: `MANUAL_CIDADES`. R74.
`docs/TIMES_NOVOS.md` (gerado por `tools/times/lista.py`) lista os escudos que faltam (todos os clubes do jogo, de
qualquer série); os dos 276 times novos chegaram em nov/2026 (R73). R66–R69.

**Segunda divisão da América do Sul (nov/2026):** pedido "Conseguimos esta colocando as outras series dos paises da
america do sul ?"; ele escolheu "Com acesso e queda". 150 clubes: Argentina 36 (Primera Nacional, turno único), Bolívia 14
(Copa Simón Bolívar), Chile 16, Colômbia 16, Equador 11, Paraguai 16 (Intermedia), Peru 17, Uruguai 14 e Venezuela 10, sem
os times B (reservas de clubes da primeira, que não sobem: Monagas B, Zamora B, Sport Huancayo II) e sem quem a página só
cita (o Atlético Huila virou o Independiente Valle del Cauca; o Coopsol caiu para a 3ª). O Deportes Quindío e o
Yaracuyanos, que saíram da primeira no R74, voltam aqui com o mesmo id e escudo. **Motor:** `Clube.liga` = "AR" na primeira
e "AR2" na segunda (a ficha tem `liga` só na segunda); torneio `L-AR2` (`nomeDoTorneio`: "Campeonato Argentino – 2ª
divisão"), jogado como as ligas de fora. Na virada, `trocarDivisoes` (torneios.ts, logo depois do acesso da Série D): os
últimos da primeira descem e os primeiros da segunda sobem, pela tabela da temporada (sem playoffs nem médias),
`SOBEM_E_CAEM` por país (Uruguai 3, Venezuela 1, os outros 2; `vagasEntreDivisoes` limita pelo tamanho). Save antigo:
`acertarParticipantes` põe os clubes da segunda com `liga` "XX2" (vale na temporada seguinte) e, nos países em que o save já
tem a segunda (algum clube com "XX2"), a divisão do save manda: abrir o jogo não desfaz o acesso e a queda (R78). Base e
completar elenco usam a nacionalidade de `Clube.pais` (não de `liga`). **Telas:** Tabelas → Outros países: escolhe o país
e, com as duas divisões, "1ª divisão" ou "2ª divisão" (abre na 1ª); a zona de queda (vermelha) na 1ª e a de acesso
(verde) na 2ª, com a regra embaixo (R77). Mercado → "Onde joga" com o país pega as duas divisões (`Clube.pais`). Fim da
temporada: campeões só das primeiras divisões. **Fim do ano:** a 2ª da Argentina (35 rodadas) termina depois da final da
Série C num save sem a Copa; o `avancar` que joga os últimos jogos de fora devolve `fim-dos-jogos` e para (o painel mostra
"Encerrar a temporada", que pergunta quem sai de graça); antes ele fazia a virada direto (R79). **Desempenho:** o
`aplicarResultado` procurava o elenco dos dois times varrendo os ~16 mil jogadores a cada partida, e o mercado do
computador contava o elenco de cada vendedor do mesmo jeito (`podeSair`); agora os elencos do dia saem uma vez só
(`concluirJogos`) e o mercado conta uma vez por janela (`contarElencos`): mesmos resultados (impressão digital de duas
temporadas igual) e 30% mais rápido. Números: 568 clubes, ~16.000 jogadores, ~6.700 jogos por temporada (temporada
simulada ~11 s aqui; antes, sem a segunda, ~10 s), save de 9 a 14 MB. **Dados:** fase "segundas" do robô
(`elencos.yml`, sementes `liga2-XX-en`/`-es`) grava a branch `dados-segundas`; `npx tsx tools/times/montar.ts <dados-times>
<súmulas> <dados-segundas>` junta os dados (o que já veio da `dados-times` fica: a primeira divisão sai igual, byte a byte)
e monta as segundas (`TAMANHO_DA_SEGUNDA`, `PESO_SEGUNDA`: o melhor da segunda fica um pouco abaixo do mais fraco da
primeira; `MANUAL_NOMES_SEGUNDA`: Estudiantes de Buenos Aires, Flamengo de Sucre, Santos de Nasca...; cidades em
`MANUAL_CIDADES`). 130 dos 150 têm elenco da Wikipédia; os outros, gerado. **Escudos:** os 148 novos chegaram no pacote
`escudos-novos-148.zip` que a IA da Manus montou (FotMob, Football-Logos e outras; fonte de cada um no fim de
`docs/ESCUDOS_TIMES_NOVOS_FONTES.csv`), preparados com `tools/escudos/preparar.py --quantizar` (0,7 MB; já vinham sem
fundo).

**Técnico de qualquer clube e simulação rápida (nov/2026):** pedido "E vamos permitir que podemos ser técnico de qualquer
time... na hora de escolher o país, veja também a parte da bandeira". Jogo novo (`NovoJogo.tsx`, em três páginas desde nov/2026, R94: nome do
técnico → continente (R96: só a América por enquanto) → lista dos países em ordem, com busca → divisões e clubes do país): país pela bandeira (emoji pelos indicadores regionais,
`bandeira`), divisão (Brasil: A, B, C, D, "Só estadual"; fora: 1ª, 2ª e 3ª) e clube (R80). Nos testes,
`escolherPaisNoJogoNovo` (`ajuda.ts`) faz as duas primeiras páginas. O
técnico treina qualquer clube: rebaixado para a D continua nele (R81; o R72 saiu, `propostasDeEmprego` também). Clube fora
das séries: `torneioPrincipal`, `tabelaDoClube` e `nomeDaLigaDoClube` (competicoes.ts) dão o campeonato dele (Série D, liga
de fora, estadual); `objetivoNoTorneio` (diretoria.ts) pela força entre os clubes do campeonato; o clube do usuário tem
contas do mês mesmo fora das séries; acesso e queda de fora contam como subiu/caiu; o histórico guarda `competicao`. Convites
de clubes maiores continuam só das séries. **Simulação rápida** (`src/engine/rapida.ts`, `RAPIDA` em constantes.ts): os
jogos das ligas de fora que o usuário não acompanha (`simulacaoRapida` em torneios.ts) saem em `concluirJogos` pela força dos
11 melhores (Poisson), com os autores dos gols e sem cartões, lesões nem cansaço; números ajustados aos da simulação
completa (~2,25 gols, mandante ~43%, empates ~29%). Temporada simulada 11 s → 8 s, save no fim do ano 13,5 → 11,8 MB.
**América toda (em andamento, nov/2026):** pedido "traga tudo que tem da América... e a seleção de todos esses países".
Robô: fase "america" (`tools/times/sementes_america.py` gera `sementes-america.json`; branch `dados-america`): ligas da
Concacaf, 3ª divisões, 2ª dos estaduais, copas e convocações das 51 seleções. **Feito (etapa 2, esperando escudos):**
`montar.ts <dados-times> <súmulas> <dados-segundas> <dados-america>` monta a Concacaf (México 3 divisões, MLS com os 3
canadenses, USL Championship e League One, Canadá, os 7 da América Central com a 2ª de HN/GT/SV/PA, Caribe) e as 3ª da
Argentina (Primera B), Chile, Peru e Uruguai: 429 clubes novos (`LIGAS_AMERICA`, `PESO_PAIS`/`pesoDoNivel`), os antigos
iguais. **Clubes leves** (`Clube.leve`/`FichaNova.leve`, `ehLeve`): 3ª divisões, 2ª da América Central e Caribe (menos
Jamaica, Trinidad e Haiti) entram sem jogadores; jogam pela simulação rápida com a força da ficha; ganham elenco
(`garantirElenco`, jogo.ts) quando o técnico assume ou numa partida completa. Motor: `PAISES` com a Concacaf e a região
(`Regiao`, `NOME_REGIAO`), `divisaoDaLiga`/`ligaDoNivel` ("AR3"), `SOBEM_E_CAEM` por nível (MLS, Canadá e México fechados),
`trocarDivisoes` em todos os níveis; nomes ingleses, franceses e holandeses para os jogadores criados (nomes.ts). Telas: jogo
novo e Tabelas por região, divisões até a 3ª (R82, R83). Números: 998 clubes, ~21 mil jogadores, ~11 mil jogos por
temporada, temporada simulada ~9 s, save de 12,5 a 16 MB. **Falta:** 227 dos 429 escudos (202 chegaram nos pacotes parciais da Manus: 122 no `escudos-novos-429` e 80 no
`escudos-lote1-pronto`, preparados com `preparar.py --quantizar`; ficaram de fora 13, que continuam na lista: no primeiro,
foto, dois escudos numa imagem e um pedaço; no lote 1, Chapelton Maroons com o escudo do Humble Lions, Monterrey e Pumas
UNAM com faixa ou história, S.V. Sophia e SNL em miniatura, Vere United e Waterhouse com anúncio, Montego Bay United
branco sobre transparente, Atlético Pantoja e Atlético San Cristóbal com fundo de mapa ou foto; as fontes do lote 1
ainda vão ser consolidadas pela Manus) (`docs/TIMES_NOVOS.md`; até chegarem, o escudo é desenhado e o R73 aceita só os da
lista; nov/2026: mais 44 no `escudos_lote_01.zip`, preparados com `preparar.py --quantizar`, e o do Mineros de Zacatecas recusado, por ser o logotipo de uma copa; depois mais 53 do `escudos_completos_227.zip`, com o Mineros recusado de novo; depois mais 10 do `escudos_atualizados_lote_01.zip`, com o Mineros recusado pela terceira vez; o Huracán Buceo do `escudos_atualizados_lote_02.zip`; mais 12 do `escudos_lote_1_verificados.zip`; e mais 19 do `escudos_lote_2_parcial.zip`, com o Mineros de Zacatecas enfim certo e o Chimaltenango deixado de fora por dúvida (um pato sem nome do clube); e mais 10 do `escudos_lote_30_verificados.zip`, com o mesmo pato do Chimaltenango de fora de novo; e mais 54 do `escudos-faltantes-78.zip` (Google Imagens), com Alto Perú (bandeira), D Espartano (logotipo de uma corrida, sobre foto) e Juventud Santo Domingo (cortado) de fora; e mais 17 do `escudos-faltantes-24.zip`, com o Chimaltenango enfim certo (cisne com o nome) e Central-TT (embaçado) e Italiano (retângulo que parece bandeira) de fora; e mais 4 do `escudos-resto-4.zip` (Botopasi, Real Destroyer, Palestino, Ucayali); e mais 2 do `escudos-ultimos-3.zip` (Central-TT e Juventus de Huamachuco); e o do Italiano do Uruguai, mandado pelo usuário (o "D. Italiano" com a bandeira da Itália): todos os clubes têm escudo) e a 2ª divisão dos estaduais (as páginas do robô eram quase todas a da 1ª; o usuário disse que não precisa por
enquanto). As copas e as seleções ficaram prontas (abaixo; pedido "Faça 1 e 2. O 3 e 4 são desnecessários por enquanto" e
"Faça tudo, depois trago o restante dos escudos"). Publicado sem os 227 escudos que faltam, a pedido do usuário ("Pode
deixar tudo no jogo, depois colocamos os escudos"): quando chegarem, `preparar.py --quantizar`, `tools/times/lista.py`
(a lista encolhe) e publicar.

**Copas de clubes da América (nov/2026, `src/engine/copas.ts`, R88–R89):** Libertadores, Sul-Americana, Recopa,
Supercopa do Brasil, Copa do Nordeste, Copa Verde, Copa Sul-Sudeste, as da Concacaf (Copa dos Campeões, Leagues Cup,
Centro-Americana, Caribe) e as copas nacionais (Argentina, Chile, Colômbia, Equador, Paraguai, Uruguai, Venezuela, U.S.
Open Cup, Canadá). Cada copa é uma lista de fases (`DEFINICOES`): grupos (turno único ou turno e returno), grupos
cruzados (Nordeste, Leagues Cup) ou mata-mata (jogo único ou ida e volta, pênaltis no empate, volta na casa da melhor
campanha, final em campo neutro nas da Conmebol). Os eliminados da 3ª fase da Libertadores vão aos grupos da
Sul-Americana e os 3º dos grupos à repescagem dela (`aoTerminar`, `depois`). Datas em semanas da temporada
(`diaDaSemana`); se o clube já joga no dia antes ou depois, `escolherData` passa para outro dia da semana. Quem joga em
2026: as listas de verdade (`data/copas-2026/participantes.json`, de `tools/copas/montar.ts`); depois, pelas tabelas e
campeões do jogo (`vagasDasCopas`, na virada). Prêmios por fase; títulos na sala de troféus, reputação do técnico
(`REPUTACAO.libertadores` etc.), fim de temporada e histórico. Tabelas → Copas com o seletor em grupos e o Painel com o
cartão "Copas". Jogos entre dois clubes de fora pela simulação rápida; os dos brasileiros, completos (bilheteria, cansaço,
recordes). Save antigo: as copas começam na temporada seguinte.

**Seleções da América (nov/2026, `src/engine/selecoes.ts`, tela `Selecao.tsx`, R90–R93):** as 51 seleções (10 da
Conmebol e 41 da Concacaf) são "clubes" com a série "selecao" e o id "sel-" + o país (assim partida, placar, tabelas e
escudo funcionam como nos clubes; o escudo é a bandeira em emoji). As convocações de verdade vêm de
`data/selecoes-2026/convocados.json` (`tools/selecoes/montar.ts <dados-america>`: a seção "Current squad" de cada página
da Wikipédia em inglês, 1.228 convocados). Quem joga num clube do jogo continua nele (ganha a nacionalidade da seleção e
os jogos por ela, `Jogador.selecao`); quem joga fora (Europa, Ásia...) fica ligado à seleção (`clubeId` "sel-BR",
`Jogador.clubeFora`), sem contrato, fora do mercado e dos clubes, com a força calculada pelo nível da seleção (Elo), o porte
do clube e da liga, os jogos pela seleção e a idade (`forcaDeFora`); envelhece, se aposenta e jovens de fora tomam o lugar
(`completarBases`, na virada). A primeira concentração de cada seleção usa a convocação de verdade (no máximo 26); depois o
computador chama os 23 melhores por posição (`convocarAutomatico`). Datas FIFA (quinta e terça): março (semanas −2/−1),
junho (8/9, fora dos anos de Copa do Mundo), setembro (21/22), outubro (26/27) e novembro (31/32). Concentração
(`atualizarConcentracoes`, a cada dia): de 3 dias antes de cada jogo até o jogo, e entre dois jogos com até 6 dias;
os convocados ficam com `Jogador.convocado` e `disponivel(j)` os tira dos clubes (o Brasileirão não para; o elenco mostra
o selo "Seleção URU"). Pela seleção só a lesão conta (`disponivel(j, true)`); os jogos e gols contam em `Jogador.selecao`, não
na temporada do clube. Competições (`EstadoJogo.selecoes.competicoes`; as Eliminatórias atravessam as temporadas: os jogos
dos anos seguintes ficam em `selecoes.agenda` e os jogados ficam em `partidas` na virada, `guardarJogosQueContinuam` e
`anoNovoDasSelecoes`): Eliminatórias da Conmebol (os 10 em turno e returno, 18 rodadas, de setembro de 3 anos antes da
Copa a setembro do ano anterior; 6 vão à Copa e o 7º à repescagem), da Concacaf (só membros da FIFA: 1ª fase com os 4
piores em ida e volta em março, 2ª com 30 em 6 grupos de 5 de junho a outubro, 3ª com 12 em 3 grupos de 4 no ano
seguinte; os 3 melhores do ranking entram na 3ª; os primeiros vão à Copa e os 2 melhores segundos à repescagem), Copa
América (anos múltiplos de 4: as 10 da Conmebol e as 6 melhores da Concacaf; sede sorteada na Conmebol) e Copa Ouro (anos
ímpares: as 16 melhores da Concacaf, sede nos Estados Unidos), em junho e julho (semanas 10 a 13: 4 grupos de 4,
quartas, semi e final em jogo único). Nas datas sem jogo oficial, amistosos entre seleções de força parecida
(`marcarAmistosos`, marcados só depois de jogada a data anterior). A Copa do Mundo (com os outros continentes) ainda não
está no jogo: as Eliminatórias dizem quem vai. Ranking do tipo Elo (`atualizarRanking`: amistoso 20, eliminatórias 40,
torneio 50, final 60). Jogos de seleções pela simulação rápida (com cansaço e um pouco de lesão), menos os da seleção do
técnico. **Técnico de seleção** (regra do usuário: "pra ser chamado para ser técnico de qualquer seleção tenho que ganhar a
liga principal de um país"): na virada, quem já ganhou a Série A ou a 1ª divisão de outro país (`jaGanhouLigaPrincipal`,
pelo histórico) e não treina seleção recebe 2 convites (`convitesDeSelecoes`, seleções até a reputação dele + 8);
aceitar (`assumirSelecao`) deixa ele com a seleção e o clube (`Tecnico.selecao`). No dia do jogo da seleção, o técnico
dirige a seleção ao vivo e o auxiliar dirige o clube (sem mexer na escalação guardada). Painel com o cartão da seleção
(próximo jogo, posição, ranking, "Convocar", "Deixar a seleção"); tela Convocação (os convocados e os 25 melhores de cada
posição; "Convocar os melhores"); sem convocar, o auxiliar convoca na concentração. Fora da Copa nas Eliminatórias (sendo
favorita) ou nos grupos do torneio (entre as 4 mais fortes): a federação o dispensa. Tabelas → Seleções: ranking,
competições e amistosos. Fim de temporada e histórico com os campeões e os classificados. Save antigo: as seleções
entram ao abrir (`juntarSelecoes`), com as competições que ainda não começaram e os amistosos da próxima data. Números:
~22.400 jogadores (885 de fora), temporada simulada ~7,5 s, save de 13 a 15 MB.

**Europa (nov/2026, etapa 1):** pedido "Vamos fazer primeiro as 7 ligas principais da Europa e apenas a primeira divisão
dessas ligas. Mas já introduza os principais campeonatos da Europa". **Dados:** fase "europa" do robô (`elencos.yml`,
`tools/europa/filtrar.py`) baixa do transfermarkt-datasets (CC0) os clubes, jogadores e jogos das ligas e das copas da UEFA
para a branch `dados-europa` (a rede daqui bloqueia a base); `npx tsx tools/europa/montar.ts <dados-europa>` grava
`data/europa-2026/clubes.json` (132 clubes da temporada 2025/26: Inglaterra, Espanha e Itália com 20, Alemanha, França,
Portugal e Holanda com 18), `jogadores.json` (os 30 mais valiosos de cada clube, guardando o mínimo por posição; força pelo
valor de mercado e a idade: € 1 mi → 66, € 20 mi → 84, € 50 mi → 90, € 100 mi → 94, `forcaPeloValor`), `copas.json` (os
classificados de 2026 pela tabela final de 2025/26) e liga em `data/selecoes-2026/convocados.json` os convocados da América
que jogam nesses clubes (120; por nome, sobrenome no clube ou data de nascimento). Nomes como se fala no Brasil, siglas,
cidades, cores, torcida e reputação: `tools/europa/fichas.ts` (ids com sufixo quando o nome já existia: `barcelona-esp`,
`liverpool-ing`, `everton-ing`, `juventus-ita`, `real-sociedad-esp`, `porto-por`, `santa-clara-por`, `nacional-por`).
**Motor:** `PAISES` com EN, ES, IT, DE, FR, PT e NL (`regiao: "europa"`, `NOME_REGIAO.europa`); os clubes entram em
`FICHAS_EXTERIOR` e os elencos em `ELENCOS_REAIS` (jogo.ts). As ligas da Europa são sempre em turno e returno e começam
em janeiro (`SEMANA_ESTADUAIS`, domingos até setembro). Sem segunda divisão: não há acesso nem queda. Jogos pela simulação
rápida, menos os do clube do técnico. O clube da Europa do técnico recebe "Direitos de TV do mês" (`TV_EUROPA_MES` ×
(reputação/100)³: a base de cada liga é a folha típica dela). Nacionalidades de fora da América em
`src/engine/nacionalidades.ts` (`NACIONALIDADES_MUNDO`: código, nome e bandeira; `emojiDaBandeira` faz a da Inglaterra,
Escócia e País de Gales). Save antigo: `acertarParticipantes` cria os clubes (a liga vale na temporada seguinte) e
`juntarQuemJogavaFora` junta o jogador que a seleção tinha como "jogando fora" ao do elenco novo (mesmo nome e nacionalidade:
fica o do save, com a convocação). **Copas da UEFA** (`copas.ts`, grupo "uefa", Tabelas → Copas → Europa): Liga dos Campeões
(32: 8 grupos de 4 em turno e returno, oitavas, quartas, semi em ida e volta e final em campo neutro, às terças), Liga Europa
e Conference League (16: 4 grupos, quartas, semi e final, às quintas), de janeiro a maio; vagas por liga em `VAGAS_UEFA`
(Inglaterra, Espanha, Itália e Alemanha 5 na Liga dos Campeões...); Supercopa da UEFA (campeões das duas primeiras, em
janeiro, a partir de 2027: a base não tem as finais de 2025/26). Prêmios grandes (Liga dos Campeões: 30 mi nos grupos, 120 mi
ao campeão); a Liga dos Campeões dá a reputação da Libertadores. **Telas:** jogo novo com o continente Europa (7 países);
Tabelas → Outros países com o grupo Europa. **Escudos:** os 132 chegaram no `escudos-europa.zip` (Google Imagens, pelo Claude no Chrome; fonte no fim de `docs/ESCUDOS_TIMES_NOVOS_FONTES.csv`), todos certos.
Números: 1.180 clubes, ~26 mil jogadores, temporada simulada ~11 s, save ~20 MB. Testes R98 e R99 e "Europa" no motor.
**Feito depois (abaixo):** a 2ª e a 3ª divisão das 7 ligas, a 1ª de outros 16 países, as seleções e a Copa do Mundo. Falta: vagas dos outros países nas copas da UEFA e as divisões de baixo deles.

**Seleções da Europa (nov/2026, etapa 2 da Europa; `selecoes.ts`, R101–R102):** pedido "Vamos começar a europa" → ele escolheu
"Tudo, nessa ordem" (seleções, depois a 2ª divisão das 7 ligas, depois outros países). As 55 da UEFA em `DADOS_EUROPA`
(`conf: "uefa"`; `confederacao` devolve "uefa"; `ehDaEuropa`): os 7 países com liga usam o código da liga (EN, ES...); os
outros, o de duas letras do país (`PAISES_SO_COM_SELECAO`: nome e nacionalidade; Escócia XS, Gales XW, Irlanda do Norte XN;
`bandeira` dá a própria de cada uma). Convocações de verdade: fase "selecoes-europa" do robô (`tools/selecoes/baixar.py`,
`sementes-europa.json`, branch `dados-selecoes-europa`); `npx tsx tools/selecoes/montar.ts <dados-america>
<dados-selecoes-europa>` e depois `npx tsx tools/europa/montar.ts <dados-europa>` (liga os convocados aos elencos da Europa).
54 das 55 têm a lista (a página da Escócia não tem a seção "Current squad": ela convoca os melhores do jogo); sem lista, a
base de fora garante uma convocação inteira. 1.409 convocados da Europa; os que jogam fora dos clubes do jogo ficam ligados à
seleção, como na América. **Competições:** Liga das Nações (`S-LN-<ano>`, anos pares, de setembro a novembro: ligas A, B e
C com 16 em 4 grupos e D com 7 em 2, turno e returno; `EstadoSelecoes.ligaDasNacoes` guarda a liga de cada uma, do ranking
na primeira vez e depois com sobe e desce; os 4 primeiros da Liga A jogam semifinal e final em junho do ano seguinte, campo
neutro); Eliminatórias da Eurocopa (`S-ELI-EURO-<ano>`, no ano anterior, março a novembro: 54 sem a sede em 10 grupos de 5
ou 6; 2 primeiros classificados; repescagem em março do ano da Euro com os terceiros e os 2 melhores quartos, 3 vagas);
Eurocopa (`S-EURO-<ano>`, anos múltiplos de 4, criada quando a repescagem acaba: 24 em 6 grupos, os 2 primeiros e os 4
melhores terceiros, oitavas, quartas, semi e final; sede entre as 8 melhores, `sedeDaEuro`); Eliminatórias da Europa para a
Copa (`S-ELI-UEFA-<ano>`, no ano anterior: 55 em 12 grupos de 4 ou 5; os 12 primeiros classificados; repescagem em março
do ano da Copa com os segundos e os 4 melhores terceiros, 4 vagas: 16 da Europa na Copa). Fases novas: "ligas",
"oitavas", "rep-semi", "rep-final" (jogo único na casa do melhor, pênaltis no empate). `marcarGrupos` usa as últimas datas
FIFA do ano (turno único se o save entrou no meio do ano). Amistosos por continente (`amistososDaJanela`: América entre
si, com o sorteio de antes; Europa entre si). Save com as seleções da América e sem as da Europa: `juntarSelecoes` →
`criarSelecoes` cria só as que faltam, com as competições que ainda têm datas e os amistosos da próxima data. Telas:
Tabelas → Seleções com o filtro Todas / América / Europa no ranking e as competições novas (`nomeDoGrupoDeSelecoes`:
"Liga A · Grupo 2"). Números: 106 seleções, ~27.200 jogadores. A Copa do Mundo, as
seleções dos outros continentes e a 1ª divisão de outros 16 países ficaram prontas (acima).

**2ª e 3ª divisão das 7 ligas da Europa (nov/2026, R103):** pedido "Tudo, nessa ordem" e "todas as ligas, A e B, e das
principais, se tiver a C também". **2ª divisão** (132 clubes, sem os times B: Championship 24, Segunda 21, Serie B 20,
2. Bundesliga 18, Ligue 2 18, Liga Portugal 2 15, Eerste Divisie 16): fase "europa-segundas" do robô
(`tools/europa/sementes-segundas.json`, branch `dados-europa-segundas`); `npx tsx tools/europa/segundas.ts
<dados-europa-segundas> <dados-europa>` grava `data/europa-2026/clubes-segundas.json` e `jogadores-segundas.json` (nomes,
cores e reputação em `tools/europa/fichas-segundas.ts`; elenco da página de cada clube na Wikipédia em inglês, com o
Wikidata e o valor do transfermarkt-datasets; força pela faixa da liga, `ALVO`: o melhor da 2ª abaixo da média da 1ª).
Depois rodar `tools/europa/montar.ts`, que liga os convocados também aos elencos da 2ª. **3ª divisão** (188 clubes leves:
League One 24, Primera Federación 32, Serie C 57, 3. Liga 20, National 17, Liga 3 20, Tweede Divisie 18; a página da
Espanha e a da Itália não trazem todos): fase "europa-terceiras" (`sementes-terceiras.json`, branch
`dados-europa-terceiras`); `npx tsx tools/europa/terceiras.ts <dados-europa-terceiras>` grava `clubes-terceiras.json`
(nomes limpos com `MANUAL_NOMES`). Divisões de mais de 24 clubes jogam turno único e as de mais de 30, duas rodadas por
semana (domingo e quarta). `SOBEM_E_CAEM` da Europa: Inglaterra 3 e 3, Espanha 3 e 4, Itália 3 e 4, Alemanha, França e
Portugal 2 e 2, Holanda 2 e 0. TV da 2ª e da 3ª em `TV_EUROPA_MES` ("EN2", "EN3"...), com piso de 35% da base
(`TV_PISO_SEGUNDA`): os pequenos fecham o ano perto do zero. Os 320 escudos novos estão na lista dos que faltam
(`docs/TIMES_NOVOS.md`); até chegarem, o escudo é desenhado.

**Outros países da Europa (nov/2026, R106):** pedido "todos os times que tem da Europa". A 1ª divisão de 16 países (236
clubes): Áustria (AT), Bélgica (BE), Suíça (CH), Dinamarca (DK), Grécia (GR), Croácia (HR), Noruega (NO), Polônia (PL),
Romênia (RO), Rússia (RU), Escócia (XS, o mesmo código da seleção), Suécia (SE), Sérvia (RS), Turquia (TR), Tchéquia (CZ) e
Ucrânia (UA), em `PAISES` com `regiao: "europa"`. Dados: fase "europa-outros" do robô (`tools/europa/filtrar.py` com as
ligas no 3º argumento; branch `dados-europa-outros`); `npx tsx tools/europa/montar.ts <dados-europa> <dados-europa-outros>`
grava também `clubes-outros.json` e `jogadores-outros.json` (fichas em `tools/europa/fichas-outros.ts`; força pelo valor de
mercado, como nas 7 ligas) e liga os convocados a eles. Sem 2ª divisão nesses países (não há acesso nem queda); vagas nas
copas da UEFA desde o R107 (abaixo). TV do mês em `TV_EUROPA_MES`. **Ordem dos montadores:**
`tools/selecoes/montar.ts` → `tools/europa/segundas.ts` → `tools/europa/montar.ts` (com as duas pastas) →
`tools/europa/terceiras.ts` → `tools/europa/tabelas.ts`.

**Copa do Mundo e as seleções do mundo (nov/2026, `selecoes.ts`, `selecoes-mundo.ts`, R104–R105):** pedido "coloque todos
os times que participam de Copa do Mundo, todas as seleções, já com jogadores, porque eu quero que deixe a parte de
seleções de Copa do Mundo já funcionando". As 111 seleções da África (54), Ásia (46) e Oceania (11) em `SELECOES_MUNDO`
(nome, nacionalidade, sigla, cores, capital, Elo, confederação "caf"/"afc"/"ofc", artigo, nome em inglês); as
nacionalidades novas entram em `NACIONALIDADES_MUNDO`. Convocações: fase "selecoes-mundo" do robô
(`tools/selecoes/sementes-mundo.json`, branch `dados-selecoes-mundo`); `npx tsx tools/selecoes/montar.ts <dados-america>
<dados-selecoes-europa> <dados-selecoes-mundo>` (110 das 111; o Butão não tem a seção e convoca os melhores do jogo).
Seleção com menos de 23 convocados de verdade ganha base de fora para uma convocação inteira. Total: 217 seleções.
**Competições:** Eliminatórias da África (`S-ELI-CAF-<copa>`, 9 grupos de 6), da Ásia (`S-ELI-AFC`, 8 grupos) e da
Oceania (`S-ELI-OFC`, 2 grupos), no ano anterior à Copa, turno e returno nas datas FIFA; os primeiros vão à Copa (na
Oceania, o melhor primeiro) e o melhor segundo (na Oceania, o outro primeiro) à **repescagem mundial** (`S-INT-<copa>`,
março do ano da Copa, campo neutro: as 6 que vieram da Conmebol, Concacaf, África, Ásia e Oceania; as 2 melhores do
ranking esperam na final). **Copa do Mundo** (`S-COPA-<ano>`, tipo "copa-do-mundo"): criada no ano anterior na fase
"aguardando", com as sedes (`SEDES_DA_COPA`: 2026 EUA, México e Canadá; 2030 Espanha, Portugal e Marrocos; 2034 Arábia
Saudita; depois uma das 24 melhores de outro continente); cada Eliminatória que acaba põe os classificados nela
(`registrarNaCopa`, chamado em `depoisDaCompeticao`). Quando a repescagem mundial e a da Europa acabam (ou 10 dias antes),
`montarCopa` fecha 48 (faltando, as melhores do continente das sedes), sorteia 12 grupos de 4 (`sortearGruposDaCopa`:
potes pelo ranking, as sedes nos grupos A, B, C; no máximo 2 da Europa e 1 de cada outro continente por grupo) e marca os
jogos de 11 de junho a 19 de julho (`DATAS_COPA`): grupos em turno único, os 2 primeiros e os 8 melhores terceiros vão aos
16 avos (chaves de `ordemDasChaves`: os 2 melhores só se cruzam na final; dois do mesmo grupo não se pegam logo), oitavas,
quartas, semifinal e final em jogo único (pênaltis no empate). As sedes jogam em casa; o resto em campo neutro.
**2026:** o jogo novo já tem as 42 classificadas de verdade (`COPA_2026`), a repescagem da Europa de março (os 4 caminhos
de verdade, `S-ELI-UEFA-2026`) e a mundial (Nova Caledônia x Jamaica e Bolívia x Suriname; RD Congo e Iraque esperam). O
save que chega antes de junho de 2026 ganha a Copa; com março já passado, as vagas da repescagem vão às melhores do
ranking. Amistosos por continente (`gruposDeAmistosos`: América, Europa, África, Ásia com a Oceania); amistoso marcado que
bate com jogo oficial novo sai. Ranking: Copa 60 (final 70), repescagem 40. Técnico de seleção: título da Copa +12 de
reputação; favorita (entre as 4 mais fortes do grupo) que cai nos grupos, dispensado. Tabelas → Seleções: filtros Todas,
América, Europa, África, Ásia e Oceania; a Copa no seletor (na fase "aguardando", a lista das classificadas). A Copa
Africana, a Copa da Ásia e a Copa da Oceania entraram depois (R112, abaixo).

**Espaços que acompanham o jogo (nov/2026, `salvamento.ts`, `store.ts`):** pedido "Quero que esse save embaixo seja
automático, a cada rodada, posso alterna entre os saves sem me preocupar" (ele abriu um espaço antigo e perdeu o jogo
mais avançado do Continuar). O jogo aberto tem um espaço ligado (`Loja.espaco`, guardado em `resumo:auto.ligado`):
`salvar("auto", estado, ligado)` grava o automático e o espaço na mesma gravação; na partida ao vivo só o automático (o
espaço vai ao fechar a partida). Jogo novo e importado vão para o primeiro espaço livre (`espacoLivre`); Configurações →
Salvar liga o jogo ao espaço escolhido (pergunta se lá há outro jogo: `ResumoSave.semente` identifica o jogo).
Trocar o Continuar por outro jogo quando ele está fora dos espaços pergunta antes (`podeTrocarOContinuar`). Voltar ao
menu grava antes, e o menu espera (`esperarGravacaoAoSair`). Ao abrir o menu, `ligarOContinuar` liga o Continuar que
ainda não tem espaço (saves antigos) ao espaço que é cópia dele (`mesmoPonto`: clube, técnico e data) ou o copia para
um livre (R86). O espaço ligado ao Continuar abre o Continuar, que pode estar mais novo (R87). R84–R87. No menu, "Apagar" em cada espaço e "Apagar o Continuar" (`apagarJogo`: o Continuar e o espaço ligado a ele saem juntos, R95).

**Narrador com voz gravada (nov/2026, retirado):** o usuário pediu a narração do gol, do pênalti e do cartão vermelho
(e depois do início e do fim do jogo) com voz melhor em português; foram feitos com a ElevenLabs (chave só no ambiente
de nuvem "Padrão", `ELEVENLABS_API_KEY`; plano grátis: só vozes padrão, e a chave não lista vozes), mas as vozes padrão
ficaram robóticas ou com sotaque de Portugal, e ele pediu "Tire esses audios novos por enquanto, não gostei como ficou.
Pare a geração de audios". O trabalho ficou no histórico (commits 46ddd8e, d96ddb4 e 466418d: `public/narrador/`,
`narrar` e `carregarNarrador` em `sons.ts`, R88 e o save `gol-penalti-vermelho.ts`) e foi desfeito antes de ir para a
`main`. Não gerar áudios sem ele pedir. Ele pode mandar áudios gravados (a voz dele ou de quem deixar usar; nada de
narração da TV ou do rádio): para voltar, refazer a partir desses commits com os arquivos dele no lugar dos gerados.

**Vídeos do TikTok (nov/2026, pasta `videos/`, fora do jogo):** série de bastidores ("estou criando meu jogo, inspirado no
Brasfoot"; roteiros dos 12 episódios combinados com o usuário). Feitos com Remotion (`videos/src`, `npm run render` lá dentro, com
`--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`), em pé
(1080 × 1920), no estilo do exemplo que ele mandou (fundo escuro, frases curtas animadas, pedaços do jogo ampliados, contadores e
um botão no fim). Voz: ElevenLabs, voz "Liam" (`TX3LPaxmHKxFdv7VOQHJ`, `eleven_multilingual_v2`), escolhida por ele entre 5; a
chave fica só na variável de ambiente. Os tempos de cada cena seguem as pausas da voz (`silencedetect` do ffmpeg). As telas vêm
do jogo rodando (Playwright, iPhone 13, capturas em alta resolução). **Música (pedido do usuário):** "Sempre traga musicas de futebol para cada video": a cada
vídeo, sugerir músicas de jogos de futebol (trilhas de FIFA, músicas de estádio e de Copa), para ele pôr pela biblioteca do
TikTok, bem baixinha sob a voz. Já usadas: episódio 1 com "Love Me Again" (John Newman, FIFA 14). Não repetir sem ele pedir. **Modelo visual escolhido (nov/2026): a Versão D do episódio 1** (`videos/src/variantes/VersaoCompleta.tsx`, composição `Ep01-D-Completo`): "o melhor das três (mural 3D no gancho, objetos flutuando, legenda palavra por palavra). Foi a melhor, ajuste para as próximas ficar nesse modelo". Os próximos vídeos seguem a Versão D (mural 3D na abertura, `Flutua`/`Cartao3D`/`Pilula` de `VersaoFlutuante.tsx`, `Legenda` palavra por palavra de `variantes/comum.tsx`) com as transições e os sons do padrão abaixo. Sem a voz daqui, a legenda palavra por palavra segue o texto da fala no ritmo de ~2,6 palavras por segundo, cena por cena (a voz do CapCut acompanha a cena; se ficar fora, ele usa as legendas automáticas do CapCut). **Padrão de todo vídeo (pedido do usuário, nov/2026: "sempre for gerar um vídeo, você vai gerar com essas animações, com essas transições, com esses sons, para não ter que ficar pedindo de novo"):** o modelo é `videos/src/Episodio04.tsx`: cenas com frases animadas (`Palavras`, `Selo`), troca de cena com impacto (`Troca`: zoom e desfoque na entrada, sai empurrada para cima) e flash branco no corte (`Flashes`), e efeitos sonoros de `videos/public/sfx` (`Sons`/`EFEITOS`: whoosh antes de cada corte, riser e boom nos números e revelações, tecla nos itens de lista, tique no relógio, apito, torcida nas conquistas, vaia nas derrotas), baixos (pico ~−2 dB, média ~−20 dB) para a voz ficar por cima. **Voz:** os créditos da ElevenLabs acabaram (nov/2026); o usuário põe a voz no CapCut ou grava a do app do Claude: entregar o vídeo sem voz e o texto da fala **puro, sem os segundos** (senão a voz lê os números), além da legenda e da música. Não mandar prévia: o vídeo final direto (pedido para gastar menos). **Sem legenda no vídeo (pedido do usuário, nov/2026, a partir do episódio 7):** "Os próximos vídeos você vai criar sem legenda, porque no CapCut eu estou tendo dificuldade de ajustar a fala com a legenda": não pôr a `Legenda` palavra por palavra nem o degradê escuro de baixo; ele põe a fala no CapCut e gera as legendas automáticas lá (é um teste; ver como fica no próximo vídeo). Deixar a parte de baixo da tela livre para a legenda do CapCut. **Ordem da entrega (pedido do usuário, nov/2026):** primeiro o vídeo pronto e a legenda do post (com a música); a narração **não** vai junto. Quando ele pedir "mande a narração", mandar **só a narração pura**, numa mensagem sem mais nada (sem título, explicação, segundos nem bloco de código): ele toca a mensagem com a voz do app, grava a tela e tira o som para o vídeo.

**Tela de abertura enxuta e Instagram (20/nov/2026, R149–R150, `Inicio.tsx`):** pedido "Tem muita informação, duplica o save e o jogar" (opção 2 escolhida): "Novo jogo" em cima e uma lista só, "Seus jogos" (`.item` com `data-espaco` e, no do Continuar, `data-continuar`): o jogo do Continuar aparece uma vez, em primeiro, com o selo "Continuar" e o "Jogar" (ligado a um espaço, é a linha do espaço); os outros com "Abrir"; uma lixeira em cada linha (`window.confirm` antes, como antes). No rodapé, "Siga @proffut.jogo" com o botão "Abrir" (link para https://www.instagram.com/proffut.jogo, a conta do jogo). A caixa do nome do técnico no jogo novo ficou sem texto de exemplo; os testes acham o campo por `getByLabel("Nome do técnico")`. **Copas da UEFA no formato real (só pesquisado):** o robô `elencos.yml`, fase `uefa` (`tools/uefa/baixar.py`, branch `dados-uefa`), baixou as regras de vaga e o calendário de 2026/27; resumo em `docs/UEFA_2026_27.md`. A construção no jogo (fase de liga de 36, prévias com os 55 países) espera o pedido dele. Um teste de robô de camisas no Wikimedia Commons foi descartado (só desenhos de 38 × 59 sem mangas); a branch `dados-camisas` ficou no GitHub (o apagar daqui foi recusado).
**Força máxima 99, evolução por temporadas, convites, filtro e leilão (20/nov/2026, R151–R154; publicado na `main`, commit 543057b):** pedidos de 20/nov (plano abaixo) mais a venda rápida. Prompt dos stories dessas novidades entregue ao usuário (para a conversa de vídeos e redes).
(R151) Mercado: filtro "Faixa de força" com `Força`, `40 a 49` ... `90 a 99` (`Mercado.tsx`). (R152) `FORCA_MAXIMA` 99 e `EVOLUCAO` (constantes.ts);
`evoluir` (temporada.ts): de 80 a 89 o ganho da idade × 0,8 (× 0,5 com menos de 20 jogos), parando em 90; de 90 a 94 sobe 1 com a chance da temporada
boa (0,4) ou excelente (0,8); de 95 a 99 só excelente, 0,35 + 0,15 por excelente seguida (`Jogador.excelentesSeguidas`), até 29 anos.
`nivelDaTemporada`: jogos (25+, 30+ conta), nota média, gols e passes (A e M), jogos sem sofrer gol (G, Z, L) e defesas (G); lesão de 25+ dias zera;
sem nota (simulação rápida) pede menos pontos. `EstatisticasJogador` ganhou `semSofrer`, `defesas` e `lesaoMaisLonga` (opcionais; `anotarLesao`
em gerador.ts; a lesão mais longa não soma na carreira). `migrar` desce força e potencial acima de 99. Nada de `delete` em jogador no laço da virada
(deixou a temporada 20% mais lenta). Medição (`npm run medir-forca`, sementes 2 e 3, 10 anos): jovens de 75–82 que jogam muito chegam a 90 em 19%
(antes 4%), em ~7 anos; 99 ninguém; ≥ 90 no mundo 105 → ~200 (ano 5) → ~110 (ano 10) (antes caía a ~47); ≥ 95 cai de 9 para 2 (os craques
envelhecem). (R153) `primeiraTemporadaNoClube` (carreira.ts): o convite do meio da fase de liga só depois da primeira virada no clube.
(R154) Venda rápida: `leiloar` (mercado.ts, `LEILAO`): pôr à venda (ficha do Elenco ou Mercado) faz o leilão na hora com até 4 clubes de qualquer
país (com elenco, dinheiro, vaga e força parecida), lances de 80% a 115% do valor; o maior vira proposta em Meus à venda (Aceitar, Pedir mais,
Recusar); sorteio pelo dia e pelo jogador (pôr de novo no mesmo dia dá o mesmo leilão). Não olha a janela de transferências (como as propostas de
sempre). **Achado da medição, corrigido (R155):** na semente 1 o motor quebrava em março de 2030: o Marrocos (sede da Copa de 2030,
já classificado) jogou as Eliminatórias da África e ganhou a vaga da repescagem mundial, que ficou com 5 seleções e uma
semifinal contra "ninguém". `completarRepescagem` (selecoes.ts) dá a vaga que sobra à melhor do mesmo continente fora da Copa.
Simplificação que ficou: as sedes jogam as Eliminatórias. Save que já tem a repescagem quebrada (criada em novembro do ano
anterior com o código velho) não é consertado.
**Símbolos dos campeonatos (30/nov/2026, R161):** pedido "toda liga tem uma imagem da liga... vai aparecer também o símbolo do
Brasileirão da Série A" e "Faça pelo github, vc confere depois e buscamos no claude desktop as que faltarem". `tools/ligas/lista.ts`
grava `tools/ligas/competicoes.json` (os 253 campeonatos: Séries, Copa do Brasil, estaduais, ligas, copas e as competições de
seleções pelo tipo, com as páginas da Wikipédia); o robô (`elencos.yml`, fase `ligas`, `tools/ligas/baixar.py`) pega a imagem do
quadro da página e, pelo Wikidata, a da liga (da página da temporada) e grava até 3 por campeonato na branch `dados-ligas`.
Conferidos na prancha: 184 certos, preparados com `tools/escudos/preparar.py --quantizar` em `public/ligas/<chave>.png` (chave
"A", "CB", "E-SP", "L-AR2", "K-LIB", "S-copa-ouro"); fonte de cada um em `docs/SIMBOLOS_FONTES.csv`; os 69 que faltam (bandeira,
taça, foto, mapa ou sem imagem) foram para o Claude no Chrome: o `lotes/simbolos-lote-01` (branch `claude/ecstatic-thompson-nw204h`) trouxe 41, todos certos (as Eliminatórias Sul e Oceania usam a imagem da CAF, com o círculo preto: a enviada era branca sem fundo); o `simbolos-lote-02` mais 8 (Mineiro 2025, Pernambucano 2024, Acreano 2025: os de 2026 não existiam; a Challenge League é o pictograma da Swiss Football League); 233 no jogo; os 20 que faltam em `docs/SIMBOLOS_QUE_FALTAM.md` ficam sem símbolo por enquanto (pedido do usuário). No jogo: `SimboloDaLiga` e
`chaveDoSimbolo` (`componentes.tsx`, lista `__LIGAS__` do vite.config.ts, fora da fila do service worker, cache `ligas-<hash>`),
no painel (faixa do campeonato, jogo do dia, estadual e copas), num fundo branco pequeno.
**Visual de cada copa no dia do jogo (1º/dez/2026, R162; prévia aprovada no artifact claude.ai/artifact/ExnRArkS3y1ftuLNFx6ECR, "Gostei,
aplique"):** pedido "vai jogar a Copa do Brasil, muda a tela para a Copa do Brasil... jogou aquela partida, voltou para o Brasileirão,
o jogo volta ao normal" e "tomando a tela do jogo toda, pesquise as cores das copas". `src/ui/temasDasCopas.ts`: `TEMAS_DAS_COPAS` (23:
Copa do Brasil, Nordeste, Libertadores, Sul-Americana, Recopa, Supercopa do Brasil, as 4 da UEFA, as copas da Espanha, Inglaterra,
Itália, Alemanha, França e Portugal, Mundial, Liga dos Campeões da Ásia e da África, Copa América, Eurocopa, Copa Africana e Copa da
Ásia; sem estaduais nem Copa Ouro, decisão dele; a Copa do Mundo tem o Modo Copa), com degradê, destaque, tinta e segunda cor
(tiradas dos símbolos de `public/ligas` e do que as ligas divulgam; aproximadas), `chaveDaCompeticao` (a mesma chave do símbolo),
`temaDaCompeticao`, `estiloDoTema` (variáveis `--copa-*`) e `useFaixaDoTopo` (a faixa atrás da hora no iPhone, `--cor-faixa-topo`).
`Principal`: no dia do jogo de copa (`meuJogoHoje`) e na aba Clube, `.app.tema-copa` com `data-copa`; `Painel` troca o "Jogo de hoje"
pela `.faixa-da-copa` (símbolo, nome e o h3 "Jogo de hoje", que os testes procuram); `AoVivo`: `.tela-cheia.tema-copa` e o símbolo
no alto antes do jogo. CSS `.tema-copa` em estilo.css (tokens escuros, como o Modo Copa; o campinho continua verde). Próximo teste: **R163**.
**Animações (6/dez/2026, R164; "Botão B, tela C, folha C, escudo B" na página de exemplos):** `src/ui/movimento.ts` e o bloco
`@media (prefers-reduced-motion: no-preference)` do estilo.css: botão, ícone e aba afundam a 0,92 e voltam com mola (0,45 s,
`cubic-bezier(0.34, 1.8, 0.5, 1)`); troca de aba por View Transition (`irParaAba` → `trocarComTransicao`; `.app > .conteudo` com
`view-transition-name: tela`, a nova entra de 0,94 e a velha sai a 1,04, 260 ms); folhas sobem em 340 ms (`subir-folha`), véu
`rgb(0 0 0 / 50%)` e, com folha aberta, `body.com-folha #root` desfoca 2 px e recua para 0,93 (`marcarFolhas` na `Folha`); o escudo do
adversário no Painel voa num arco até o topo da folha do time titular (`voarEscudo`, FLIP de 480 ms; `FolhaDoTime` com
`origemDoEscudo` e o escudo no título). Com "Reduzir movimento" (e em todos os testes, menos o R164), nada disso.
**Disputa de pênaltis do usuário (6/dez/2026, R165):** `cobrancasDaDisputa` (partida.ts; os mesmos sorteios de `disputarPenaltis`,
com a ordem escolhida de um lado e um sorteio só da tela para "o goleiro pega" ou "para fora"), `vaiParaOsPenaltis` e
`disputaDoUsuario` (jogo.ts; guarda em `PartidaViva.disputa`, que `aplicarResultado` e as seleções registram). Tela
`src/ui/telas/Penaltis.tsx` (`DisputaDePenaltisNaTela`), no lugar dos lances em `AoVivo` quando o mata-mata do usuário termina
empatado: ordem dos batedores (▲ ▼, os 5 primeiros marcados), "Começar a disputa", cobranças a cada 1,8 s no campo 2D (relógio
"Pênaltis") com o placar da disputa, a torcida e a vaia, "Pular a disputa" e o vencedor; aí volta o Continuar. Sem mudar a ordem,
o mesmo resultado de antes; os jogos do computador não mudam. Save de teste: `tests/saves/disputa-de-penaltis.ts` (final do
Sergipano do Confiança).
**Fundos pintados das copas (6/dez/2026, R166):** o usuário manda os fundos (estádio de cada copa, 1080 × 1920) em lotes
(`fundos-das-copas-lote-1.zip`: CB, K-LIB, K-SUL, K-NE, K-SUP, K-MUN, K-UCL, K-UEL, K-UECL, S-copa-america; "mando mais 10").
Preparar: 720 × 1280, WebP qualidade 72, em `public/fundos-copas/<chave>.webp` (a chave do símbolo; ~45 KB cada, vão na fila do
service worker); a lista sai sozinha da pasta (`__FUNDOS_COPAS__` no vite.config.ts). `classesDoTema` põe `com-fundo` e
`estiloDoTema(tema, chave)` a variável `--copa-imagem` com o endereço completo (um `url()` relativo numa variável é lido a partir de
`assets/` e a imagem sumia). CSS: imagem atrás do `.app`/`.tela-cheia` com a camada da copa por cima, área que rola transparente,
topo, placar e cartões semitransparentes. Copa sem fundo: o degradê do R162. Lote 2 (dez/2026): mais 10. Lote 3 (10/dez/2026, `fundos_3_copas_restantes.zip`, gerados pelo usuário a partir dos pedidos em `/mnt/project-files/fundos-copas/prompts-3-copas.md`): Liga dos Campeões da África, Copa Africana e Copa da Ásia; as 23 copas com tema têm fundo.
**Copas da UEFA no formato real (6/dez/2026, R167, `copas.ts`):** plano aprovado ("Faça parte 4"). `RANKING_UEFA` (os 55 da
UEFA de 2026/27, com `null` na Rússia e no Liechtenstein), `vagasDoPais` (as vagas de cada posição do ranking, como em
docs/UEFA_2026_27.md), `vagasDaUefa` (por país, na ordem; quem já tem vaga melhor passa a dele ao próximo da tabela; o campeão da
copa nacional nos 7 países com copa; nos outros, o próximo da tabela), `VAGA_EXTRA_UEFA` (EN e ES). Fases (`copaDaUefa`): q1, q2,
q3 e playoff (ida e volta, potes; caminho dos campeões e da liga numa chave só), "liga" (tipo novo: `FaseCopa.liga` = { jogos,
clubes }; as primeiras rodadas de um `turnoUnico` sorteado entre os 36; `completarFaseDeLiga` deixa sempre 36), "playoff-liga"
(pares "playoff-da-liga": 9º x 24º...), "oitavas" (pares "oitavas-da-liga": o 1º contra quem passou de 16º x 17º), quartas, semi,
final neutra. Semanas de 2026/27 em `SEMANAS_UEFA` (em ano de Copa do Mundo as prévias vão para depois dela). `DESCEM`: os
eliminados das prévias vão à copa de baixo (os 4 de mais reputação da 3ª prévia da Liga dos Campeões direto à fase de liga da Liga
Europa); `depois` aceita uma lista. Save com a copa da UEFA antiga em andamento: `EstadoCopaClubes.formato` (2 nas novas);
`fasesDe(def, copa)` devolve `fasesAntigas` (grupos de 4) para a copa sem formato, que termina assim. Tela: Tabelas → Copas com
"Fase de liga" numa tabela de 36 (8 primeiros em verde, 9º a 24º na cor do playoff). Simplificações: ranking fixo; caminhos
juntos; adversários da fase de liga sem potes; vaga de copa só nos 7 países com copa; a fase de liga sempre com 36.
Fundos das copas: todos os 23 no jogo.
**Jogo em qualquer tela (10/dez/2026, R168–R176; pedido "funcione no notebook... com a tela cheia... no celular, se eu virar a
tela... tablets, tanto o modo retrato como paisagem" e "Pode fazer"):** o manifesto ficou com `orientation: "any"`. Tudo pela
largura e pela altura (não por modelo de aparelho). Até 767 px (celular em pé) nada muda. **Tela larga** (`@media (min-width:
768px), (min-width: 560px) and (max-height: 520px)`, no fim do estilo.css): `.app` e `.tela-cheia` sem o limite de 560 px; topo,
conteúdo e `.rodape` (NovoJogo) com as margens `--margem-e`/`--margem-d` (coluna de até 760 px no meio, com o recorte da câmera
do celular deitado); `.app.com-menu` (Principal) vira grade com o menu (`nav.abas`) numa coluna de 88 px à esquerda; as folhas
viram janela no meio (`.veu` centrado, sem a alça); a abertura numa coluna de 440 px com o estádio centrado; o campinho até
440 px. Celular deitado (`max-height: 520px`): topo e menu mais baixos. **Tela cheia e instalar** (`src/ui/telaLarga.ts`): botão
"Tela cheia" no topo do Principal (`.so-tela-larga`, só na tela larga e só com `document.fullscreenEnabled`) e o cartão
"Instalar" nas Configurações quando o Chrome ou o Edge manda o `beforeinstallprompt` (`ouvirInstalacao` no main.tsx). **Partida
deitada** (`@media (orientation: landscape) and (min-width: 560px)`): `AoVivo` sempre tem `.coluna-do-campo` (placar com o
campo 2D e as estatísticas) e `.coluna-dos-lances` (controles e lances ou a disputa); em pé elas são `display: contents` com
`order` (a ordem de sempre), deitada ficam lado a lado; as mesmas peças nos dois jeitos para virar a tela não recomeçar nada.
Antes do jogo deitado (`.partida.antes`, `.pre-jogo` com `display: contents`): placar e botões à esquerda, campinho da altura da
tela à direita. Tablet em pé: a partida numa coluna de 620 px no meio. **Ficha ao lado** (`ComFichaAoLado` em componentes.tsx,
`useColunas`: 1000 px de largura e 600 de altura): Elenco e Mercado em duas colunas, e a `Folha` da ficha, dentro do contexto
`FolhaNaPagina`, vira um painel da página (`.folha-na-pagina`, preso no alto); o jogador escolhido fica marcado
(`LinhaJogador escolhido`). Testes: `tests/telas-largas.spec.ts` e `partida-deitada.spec.ts` (notebook 1366 × 768, "iPad (gen 7)"
em pé e deitado, dobrável 780 × 900, "iPhone 13 landscape"; `aparelho()` tira o `defaultBrowserType`). Capturas de conferência:
`tools/e2e/capturas/telas-largas.mjs` e `partida-deitada.mjs` (fora do git, com o `vite preview` na 4173). `continuarDepoisDoJogo`
(`tests/ajuda.ts`) passa pela disputa de pênaltis quando o jogo do usuário vai aos pênaltis (o R21 travava). Ideias que ficaram:
o Painel e as Tabelas em duas colunas no notebook; o Modo Copa e a tela da seleção na tela larga não foram revistos um a um.
**A tela toda (10/dez/2026, R177–R178; exemplos aprovados com "Ok"):** pedidos "a tela quando virar ele vai modificar para
ficar outra coisa... fique tudo visível sem precisar arrastar", "Não ficar com espaços" e "Coloque pra ocupar o canto esquerdo
todo tbm". Sem a coluna de 760 px: na tela larga o conteúdo vai de ponta a ponta (`--margem-e`/`--margem-d` = `--respiro` +
o lado; ao lado do menu a margem é só o `--respiro`, senão sobrava a margem da câmera entre o menu e o conteúdo) e a partida no
tablet em pé ocupa a largura toda. Margens seguras em `--seguro-e`/`--seguro-d` (no `:root`); deitado, o iPhone dá 59 px dos
dois lados, e `marcarRecorte` (telaLarga.ts) põe `data-recorte="esquerda"|"direita"` no `<html>` pelo giro da tela
(`screen.orientation.angle` 90 = câmera à esquerda): do outro lado fica só a folga do canto (12 px). **Painel**
(`.painel` > `.painel-jogo` e `.painel-resto`, `display: contents` em pé, com Troféus e Histórico no fim por `order`):
deitado, duas colunas da altura da tela; no celular deitado tudo compacto e sem rolar; nas telas altas (768 × 600 ou mais) o
jogo do dia vira um cartaz com escudos grandes e a `.mini-tabela` (`so-tela-alta`: a classificação a partir de 2 linhas acima
do clube, com as linhas que não cabem sumindo num degradê) ocupa o resto. **Partida no celular deitado:** estatísticas numa
faixa baixa (anéis de 28 px, sem os nomes) e o gramado e o placar até a borda esquerda (o `.campo-2d` tem `padding-left` da
câmera com a cor do gramado). Antes do jogo, as camisas do campinho a 80% e o goleiro 16 px acima. Os testes simulam a câmera
com `:root { --seguro-e: 59px; --seguro-d: 12px }` (`comCameraAEsquerda` em `tela-toda.spec.ts`). Capturas:
`tools/e2e/capturas/tela-toda.mjs` (fora do git). **Tudo menor no celular deitado (11/dez/2026, R180; o R179 é o do domínio, na branch `claude/project-thread-druszo`; "Esta tudo muito grande, ajuste tbm"):** no bloco `(min-width: 560px) and (max-height: 520px)` do fim do estilo.css a letra do `:root` vai a 14 px e botões, campos, ícones do topo, cartões, listas e o menu ficam mais baixos; `.cartoes-em-colunas` (Finanças, Tática e Configurações) é `display: contents` em pé e, com a tela deitada, uma grade de duas colunas (R181: com `columns: 2` o Safari do iPhone deixava tudo na coluna da esquerda; em Finanças, `.financas`, o estádio ocupa 3 linhas à esquerda e o extrato vai embaixo de ponta a ponta). O Chromium dos testes não mostra os defeitos de desenho do Safari: no CSS do iPhone, prefira grade e flex. Capturas: `tools/e2e/capturas/deitado.mjs <sufixo>` (fora do git). **Próximo teste: R182.**
**Troféus reais na sala de troféus (16/dez/2026, R183):** pedido "Quero os troféus reais"; ele aprovou usar as fotos mesmo
sem licença livre ("ok, pode aplicar no jogo", como nos escudos). 40 fotos (Séries A a D, Copa do Brasil, copas da Conmebol, UEFA,
Concacaf, AFC e CAF, Mundial, 7 copas nacionais da Europa e a da Argentina, 8 ligas e 6 torneios de seleções) do lote
`lotes/trofeus-lote-01` (Claude no Chrome, Google Imagens; origem de cada uma em `docs/TROFEUS_FONTES.csv`), sem fundo com o
rembg (`isnet-general-use`; `birefnet-general` em B, K-AFC, K-CAF, K-SUP, K-REC e L-NL; a perna ao lado do prato da Eredivisie
cortada), em `public/trofeus/<chave>.webp` (até 400 × 420, ~30 KB, fora da fila do service worker como os símbolos, cache `trofeus-<hash>`: na fila passava do limite do R76; lista em `__TROFEUS__`). A chave
é a do símbolo do campeonato. `Titulo` ganhou `chave`, `tipo` e `nome`; `estanteDeTrofeus` junta os iguais; a sala conta a
Série D, os estaduais e as ligas de fora (`r.torneios`). Tela: `.estante` em Trofeus.tsx com `TrofeuDoTitulo`
(`src/ui/desenhosDeTrofeus.tsx`: a foto ou, sem ela, o desenho em SVG no formato do troféu real; acesso = bandeira, vice =
medalha, estaduais e copas menores = desenho). Prévia dos desenhos: `npx tsx tools/previa-trofeus.tsx`. Próximo teste: **R206** (R204–R205: o arredondado e os botões no dia de copa; R200–R203: a repaginada, abaixo; R199: mais táticas, abaixo; R198: tela do clube sem rolar no app do iPhone e sem zoom, 21/dez/2026: tudo mais justo em pé, as competições que não cabem viram "+N competições" (`useSemRolarEmPe` em Painel.tsx) e o zoom travado (meta, `touch-action`, `src/ui/semZoom.ts`); R197: cansaço e risco de lesão, abaixo; R196: tela principal em pé na opção A, "jogo e tabela", 21/dez/2026: o jogo numa linha, a classificação de 4 linhas em volta do clube logo embaixo com o campeonato, o selo e a meta, o Caixa e a Confiança em dois cartões; em `@media (max-width: 767px) and (orientation: portrait)` no estilo.css; deitado e telas largas como antes; R195: "Cabe no bolso" também pela folha salarial, 20/dez/2026; R191: filtro Nacionalidade no Mercado, 19/dez/2026; R186: Mercado em lista com "Cabe no bolso", 18/dez/2026, publicado no sábado 19/dez às 8h a pedido do usuário).
**Repaginada do visual (22/dez/2026, R200–R203; é o visual atual, no lugar da "opção 3"):** pedido "irei lhe dar o esforço alto para você fazer uma repaginada no jogo, deixando mais bonito, me mande como ficaria"; aprovou as 5 imagens (`/mnt/project-files/previas-repaginada/`): "Ficou muito bom, pode aplicar agora essas novas telas". **O jogo fica nas cores do clube:** `src/ui/coresDoClube.ts` (OKLCH: `coresDoClube` escurece até a letra branca ter 4,5:1; `coresDoConfronto` dá as cores dos dois times, trocando a do adversário quando são parecidas) põe `--clube*` e `--floresta` no `.app`; topo, faixa da hora, aba, segmentos e a minha linha da tabela usam essas variáveis. **`src/ui/repaginada.css`** é importado depois do `estilo.css` e manda no visual novo (peças comuns primeiro; depois celular em pé, telas largas, deitado). Letra Archivo (`@fontsource-variable/archivo`, estreita e forte nos números; a DM Serif ficou só na abertura). Peças: `Cartaz` (`telas/Cartaz.tsx`: os dois times, cada um na cor dele, com as listras das camisas no corte; na tela do clube e antes do jogo), placar estilo TV na partida (`.placar.ao-vivo`), `Prancheta` (`telas/Prancheta.tsx`: a formação, a linha de defesa e as setas das jogadas), camisas nas listas do Elenco, medidores (Diretoria, Torcida, Moral, Reputação). Dourado só no botão principal. Dia de copa (`tema-copa`) e Modo Copa (azul-noite) mandam por cima. A tela do clube cabe sem rolar: `useSemRolarEmPe` esconde as copas que não cabem e depois aperta (`data-aperto` 1 a 3). O nome do clube fica no topo embaixo da data quando o cartaz está na tela (`clubeNoTopo` em `tests/ajuda.ts`). **Arredondado (mesmo dia, R204: "gostava do visual mais arredondado", exemplo aprovado com "Melhor, gostei"):** `src/ui/arredondado.css`, importado por último, é quem manda na forma: blocos soltos das bordas com `--canto` (22 px; 18 no celular deitado), botões, campos, filtros e abas de dentro ovais, topo e menu de baixo com os cantos redondos e o ícone da aba escolhida numa pílula na cor do clube; o campo da partida deitado continua até a borda esquerda. Peça nova: cor e letra no `repaginada.css`, forma no `arredondado.css`. No dia de copa, nada de fundo branco fixo em botão (R205).
**Mais táticas (22/dez/2026, R199, `src/engine/taticas.ts`, telas `Tatica.tsx` e `OpcoesDaTatica.tsx`):** pedido "Vamos dar mais táticas, mais opções"; ele escolheu as 3 partes e aprovou a imagem da aba. 12 formações (`ORDEM_FORMACOES` em forca.ts); `Tatica` com `linha` (recuada/normal/alta), `marcacao` recuada/normal/pressão, `ritmo`, `jogadas` meio/pontas/longa, `bolaParada` (área/curta), `funcoes` (laterais, meias, centroavante: `PESO_FUNCAO`) e `plano` (ordens por situação: perdendo, empatando, ganhando, um a menos; começam desligadas; `seguirPlano` em partida.ts; mexer na tática à mão desliga o plano no jogo). Campos opcionais: tática antiga dá os mesmos números (`fatoresDaTatica`). Táticas que se enfrentam: `REGRAS`/`confronto` (13 regras pelos números do time e características VEL/CAB, `CONFRONTO` em constantes.ts), também nas forças do minuto; cartão "Contra o próximo adversário" na aba. O computador: `taticaDoComputador` (opções novas pelo estilo, sorteio fixo por clube, sem mudar o sorteio de antes). Equilíbrio: A 2,5 gols, B 2,4, C 2,0.
**Aviso da mudança de endereço (17/dez/2026, R184):** antes de publicar o domínio, a abertura no endereço antigo (`noEnderecoAntigo` em Inicio.tsx: hostname `github.io`; nos testes `__ENDERECO_ANTIGO__`) mostra o cartão ATENÇÃO (`.aviso-endereco`, `role="alert"`): exportar o save e pegar o link novo no Instagram @proffutoficial (R185; antes @proffut.jogo). Tirar quando ninguém mais usar o endereço antigo.
**Novidade na abertura (19/dez/2026, R192–R193, `src/ui/novidade.ts`):** pedido "quando a gente fazer essas atualizações na página inicial, você coloque alguma informação indicando para ir ver a atualização que saiu nova no Instagram"; ele juntou dois exemplos (pílula no alto e cartão no rodapé): pílula "NOVO · <curto> ›" na `.marca` e cartão `.cartao-novidade` ("SAIU ATUALIZAÇÃO", `titulo`, "Veja o vídeo no @proffutoficial") no lugar do "Siga", os dois abrindo o Instagram. Fica fixo até a próxima atualização, sem botão de fechar (R193: "Não é para sumir, é para ficar fixo na tela... Até próximas atualizações"). Os testes abrem sem o aviso (`__SEM_NOVIDADE__`, fixture `semNovidade`). Próximo teste: **R194**.
**Base do clube (20/dez/2026, R194, `src/engine/base.ts`, tela `src/ui/telas/Base.tsx`):** pedido "aba de base, jogadores da base, ali na parte de elenco, onde vai ser possível treinar esses jogadores... com custo"; plano fechado com ele (prévia aprovada em `/mnt/project-files/previas-base/aba-da-base.png`). Elenco com as abas Profissional | Base (`AbasDoElenco`, pronta para mais abas). `EstadoJogo.base` (`BaseDoClube`: só o clube do usuário; `garantirBase` no `novoJogo`, no `migrar` e todo dia em `processarDias`, que também cria a base nova quando ele troca de clube e sobe os jovens no antigo). Os jovens (`JovemDaBase`) ficam FORA de `estado.jogadores` (id negativo, sem clube): mercado, seleções e escalação não os veem. Estrelas (`estrelasDaBase`): série 40, estádio 25, caixa 20 (meses de folha com encargos), reputação 15. Teto na chegada = média dos 18 melhores do elenco + `BASE.ajusteEstrelas`; joia (`BASE.chanceJoia`, 3% a 8%) = média dos 11 melhores; chegam de 10 a 18 abaixo do teto (joia 4 a 8). Treino na virada do mês (`treinarBase`: "Treino da base", `salarioBase(teto)` × 0,4/0,8/1,5; +1/+2/+3; só 2 no intenso; caixa no vermelho para tudo). `subirDaBase` a qualquer hora (decisão dele): contrato de 3 anos, 60% do salário, luvas de 2 salários, potencial = teto + 8 a 15, `Jogador.daBaseAte` (1 ano sem venda: `travadoPelaBase` em mercado.ts barra leilão, propostas e aceitar). Na virada do ciclo do clube (`viradaDaBase` em `virarJogadores`): aniversário, aos 19 sobe sozinho (ou sai sem vaga), chegam 2 a 4 (até 8). Os jovens do computador entram no elenco como antes (o sorteio dos outros clubes não muda: o do usuário é sorteado e descartado). **Multa da dispensa** (`multaDaDispensa`, `MULTA_DISPENSA`): metade dos salários que faltam no contrato, de 1 a 12 (antes, sempre 3). Próximo teste: **R195**.
**Cansaço e risco de lesão (21/dez/2026, R197, `src/engine/lesoes.ts`):** pedido "posse de bola... esses jogadores não cansam... esse cansaço vai influenciar no risco do jogador ter uma lesão... alto, médio e leve" e "o tempo de lesão fosse correspondente ao real"; ele escolheu o nível "Moderado". Gasto por minuto maior em `ESTILOS` (posse 0,31 → 0,4; equilibrado 0,44; ataque total 0,56) e `RECUPERACAO_POR_DIA` 9 → 7: o titular aguenta ~3 jogos seguidos antes do risco médio. `riscoDeLesao` (energia < 75 médio, < 55 alto; +1 nos 14 dias depois de voltar de lesão muscular, `Jogador.recaida`; +0,5 a partir dos 31 anos). Lesão no minuto (`chanceNoMinuto`, `LESAO_POR_JOGO`: contato 0,6% por jogo, fixa; muscular 0,5% × `MULTIPLICADOR_MUSCULAR` pela energia, até ×8). Tipos em `LESOES` com tempos reais (Ekstrand 2012 para as musculares; entorse, colateral, menisco, fratura no pé; LCA 180–270 dias e Aquiles raras e só de contato). `Jogador.lesao` = { tipo, local, dias, data, risco } (opcional). Medido: ~9 lesões por clube por temporada, ~28 dias cada, LCA em ~0,3 clube por ano (o real é ~0,43). O computador poupa (`PESO_DO_RISCO` em `escalarAutomatico`). Seleções (`desgaste`) com tipo também. Tela: Elenco com as abas Jogadores | Titulares | Médico (contador vermelho) | Base; risco ao lado da força e faixa colorida na linha; ficha com o cartão da lesão (tipo, desde, faltam, volta) ou o do risco com "Poupar no próximo jogo" (sem escalação automática); Titulares é o `CampoDaEscalacao` com aviso; Médico com o anel de dias e "Jogava cansado"/"Lesão de azar"; "!" amarelo/vermelho no campinho (`.vaga .risco-marca`). Save de teste: `tests/saves/cansaco-e-lesao.ts`.
**Arrastar para trocar de aba (18/dez/2026, R189, `src/ui/arrastarAbas.ts`):** pedido "Vamos colocar pra poder trocar de tela arrastando pro lado". Na tela principal (`Principal`, no `main.conteudo`), arrastar o dedo para a esquerda vai à próxima aba do menu de baixo e para a direita volta (eventos de toque passivos; a troca é o `irParaAba`, com a mesma animação). Só conta arrasto de 60 px ou mais e com o dobro do que andou na vertical, sem a área ter rolado; não começa em `[data-vaga]` (campinho), campos, `[data-sem-arrasto]` nem em algo que rola para o lado. Nos testes, `Input.dispatchTouchEvent` pelo CDP.
**Checagem do site (6/dez/2026, R163):** falhava desde 12/nov porque cada teste abria o site do zero e o app baixava os ~3.000
escudos: o GitHub Pages respondia 429 ("Rate limit exceeded") e 128 de 148 testes caíam. Agora (`checagem-diaria.yml`, nome
"Checagem do site") a branch gh-pages vai para `site-publicado/` e `IMAGENS_LOCAIS` faz a fixture `imagensLocais` (`tests/ajuda.ts`)
servir dela os escudos, camisas, símbolos e imagens do estádio e da abertura (também os pedidos do service worker); o app, os dados
e o service worker vêm do site publicado. Roda depois de cada "Publicar site" verde (espera o Pages servir o `index.html` da
gh-pages) e aos domingos, não mais todo dia (decisão: o site só muda quando há publicação, e a publicação já testa tudo antes).
O "Preparando o mundo…" no iPhone está ok (resposta do usuário, 6/dez): saiu das pendências.
**Onde parou (1º/dez/2026; branch `claude/focused-wright-8ynop9`, publicado na `main`, commit 869eceb):** símbolos dos
campeonatos (R161, 233 de 253) e visual de cada copa no dia do jogo (R162) no site oficial. Próximo teste: **R163**.
Esperando o usuário: escolher os estilos de animação na página de exemplos (artifact claude.ai/artifact/84pFECGNPJYtZ3o2aL83HH).
A divulgação passou para uma conversa nova ("Proffut – vídeos e redes"), começando com 10 temas de vídeos; o jogo segue aqui.
**Onde parou (30/nov/2026; branch `claude/focused-wright-8ynop9`, publicado na `main`, commit 542f98e):** abertura nova com o
estádio (R159) e o selo "Abaixo" do painel (R160) no site oficial; skill `tela-de-entrada` no git. Próximo teste: **R161**.
**Pedido em aberto:** "Como colocamos transição, animação quando clica nos botões" → ele quer **uma página de exemplos** (artifact,
sem mexer no jogo) com 3 ou 4 estilos de microinterações para tocar e escolher: feedback de toque nos botões, transição entre telas
(deslizar/View Transitions do Safari), entrada das folhas (com e sem "mola") e, talvez, elemento que viaja entre telas (escudo do
Painel virando o topo). Hoje o jogo tem: botão encolhe 2% (`.botao:active`), folhas sobem (`subir`), avisos descem, fade de 0,15–0,2 s,
tudo desligado com "Reduzir movimento". Depois da escolha dele: teste antes, verificar e publicar. A revisão unslop do app inteiro
(artifact EDCqQsBsRmEQzLJDPVzP3y) ele não gostou e vai refazer com o Opus quando quiser. Auditoria das skills do repositório
(29/nov): nada malicioso; a leitura linha a linha das grandes (`unslop`, `onetake`) não foi feita.
**Onde parou (20/nov/2026, tarde; branch `claude/focused-wright-8ynop9`, publicado na `main` o commit 6727206: tela de abertura em lista só, @proffut.jogo com botão Abrir, nome do técnico em branco, R149–R150; o site oficial já tem essa versão):** pedidos novos do usuário, **ainda não feitos** (próximo teste: R151). Plano combinado por ele: **(1) só medir** (conversa com Sonnet, esforço alto, sem mudar o jogo), trazer os números; **(2) depois implementar** (ele escolheu Opus, esforço baixo, talvez em conversa nova).
 (a) **Filtro de força do Mercado** (`Mercado.tsx` linha ~204, hoje `[0, 40, 50, 60, 65, 70, 75, 80, 85]` com "Força N+"): trocar por faixas fechadas "Força 40 a 49", "50 a 59", "60 a 69", "70 a 79", "80 a 89", "90 a 99" (e "Força" = todas); **nada abaixo de 40** (decisão dele). O filtro hoje é `j.forca >= forcaMin`; passa a ter mínimo e máximo.
 (b) **Teto de 99 e chegar lá muito difícil:** ninguém passa de 99 (jogadores atuais, da base, criados e de saves antigos: quem estiver acima de 99 desce para 99, em `migrar`); até 90 a evolução continua como hoje; de 90 a 99 cada ponto custa muito mais; os últimos pontos (95 a 99) dependem da temporada do jogador: jogos, nota média, gols, e para goleiro as defesas e os jogos sem sofrer gol (**decisão dele: goleiro conta defesas e jogo sem tomar gol**), e sem lesão longa; um jovem de 80 aos 19 anos chega a ~90 mas só chega a 99 com várias temporadas excelentes. Os melhores jogadores reais de hoje, já perto do topo, ficam como estão. Hoje: `evoluir` em `src/engine/temporada.ts` (linhas 39–56: delta por idade, acima de 80 o ganho cai a 0,7 e acima de 86 a 0,4; `forca = min(potencial, forca + delta)`; `potencial` criado com `limitar(..., 99)` em `gerador.ts`, a base com teto 95).
 (c) **Convites de clubes só depois da primeira virada:** no primeiro ano nenhum clube chama o técnico (ele recebeu, no meio da primeira temporada na Série C, um convite de um clube da Série B). Hoje `gerarConvites`/`CONVITES` em `carreira.ts` e `constantes.ts` mandam convite "no meio da fase de liga (jogo nº metade) para quem está encaminhado"; o do meio da temporada não deve sair na primeira temporada do técnico no clube (`Tecnico.desde`), só depois da primeira virada. Teste antes.
 **A medição (passo 1):** com `tools/sim/simular.ts` como modelo (`novoJogo` + laço `avancar`/`simularDia` até `nova-temporada`; 1 temporada simulada leva ~10 s), escrever um script só de medida (fora do jogo, em `tools/sim/`) que simula ~8 a 10 temporadas e imprime, por temporada: quantos jogadores com força ≥ 85, ≥ 90, ≥ 95 e = 99; o maior; quantos têm `potencial` > força; e a trajetória dos jovens (até 21 anos, força 75–82 no começo): quantos chegam a 90 e a 99 em 5 e em 10 anos, separando quem joga muito (30+ jogos) de quem joga pouco. Trazer os números ao usuário e esperar o "ok" antes de mudar `evoluir`.
 Também: robô da UEFA (fase `uefa`, `docs/UEFA_2026_27.md`) feito; a construção das copas da UEFA com tabela única de 36 espera pedido; branch `dados-camisas` sobrou no GitHub (o apagar daqui foi recusado); publicação dá, às vezes, teste do motor estourando 60 s no GitHub (o `08-rebaixado-para-a-serie`): rodar de novo só o que falhou (`rerun_failed_jobs`) resolveu.
**Onde parou (19/nov/2026, noite; branch `claude/focused-wright-8ynop9`, tudo publicado na `main`, commit 8a7bebd):** as **temporadas
reais do mundo todo** estão prontas (etapas 1 a 6, R140–R148; detalhes em "Plano das temporadas reais" abaixo e em
`docs/PLANO_TEMPORADAS_REAIS.md`). **Esperando o usuário:** (1) dizer quanto tempo leva o "Preparando o mundo…" no iPhone dele num jogo
novo na Europa (aqui 15–25 s; se passar de 1 min, acelerar a pré-simulação sem tirar nada, por exemplo com a simulação rápida nos jogos
que ele não acompanha); (2) a checagem diária do site (opções 1, 2 ou 3, mais abaixo). **Simplificações das temporadas reais que ele
pode querer mudar:** sem liguilha no México e na América Central; o Caribe (fora a Rep. Dominicana) no ano civil; convite de clube de
outro ciclo leva o técnico ao meio da temporada; amistosos de pré-temporada ficaram para depois (decisão dele). **Próximo combinado
(quando ele pedir):** terminar a Europa (vagas dos 31 países menores nas copas da UEFA, 2ª divisão dos 31 menores e 3ª dos 16 médios,
copas nacionais deles, as 80 camisas da Europa para refazer). Guardados: convites mais difíceis (lista de 17/nov, item 3), parte 5 do "jogo completo", liga online.
**Onde parou (18/nov/2026, tarde; branch `claude/focused-wright-8ynop9`, publicado na `main`, commit 292822c):** camisas da
Europa (Inglaterra à Ucrânia, 588 de 668; 80 para refazer em `docs/RETORNO_DOS_LOTES.md`) e a folha cara (R138, abaixo). Os
5 stories do Instagram sobre essas mudanças foram para uma conversa nova de vídeos e redes. Próximo no jogo: vagas dos 31
países menores nas copas da UEFA (item 3 da Europa), quando o usuário pedir.
**Onde parou (18/nov/2026, branch `claude/focused-wright-8ynop9`; tudo publicado na `main`, commit fe3ef2f):**
**tela inicial na opção D** (R135–R137, `Painel.tsx`; pedido "Aplique a D em um cenário real" e "Aplique"): o jogo
frente a frente com os dois escudos e o botão largo (`.placar-do-dia`, `.frente-a-frente`), a faixa com campeonato, Caixa
(abre Finanças) e Confiança (`.faixa-status`), as competições em linhas curtas (`situacaoCurtaNaCopa` em copas.ts) e a última
mensagem (`.lista-do-painel`), e Troféus e Histórico (`.botoes-duplos`); tudo sem rolar no iPhone (menos de 600 pt).
Prévias em `docs/previas/` (`tela-d-cenarios-reais.png`, `telas-iniciais-def.png`). Notado e não corrigido: antes do 1º jogo
da Série A o painel já mostra "Abaixo da meta" (cálculo da diretoria, `situacaoDoObjetivo`; já era assim antes). **Testes
mais rápidos:** o `motor.test.ts` virou 41 arquivos em `src/engine/testes/` (em paralelo; aqui 20 → 7 min) e no GitHub roda
em 3 máquinas (conferência inteira ~6 min); regra 2 nova: enviar para a branch junto com a verificação daqui. **Skill
`escolher-modelo`** (pergunta ou ação, modelo e esforço) em `.claude/skills/` e salva no Claude do usuário. **Esperando o
usuário:** checagem diária do site (opções 1, 2 ou 3, acima); a lista de ajustes de 17/nov (abaixo). **Próximo combinado:
terminar a Europa** (numa conversa nova): (1) vagas nas copas da UEFA para os 31 países menores (hoje `VAGAS_UEFA` tem 22
ligas; a Liga dos Campeões de verdade tem fases prévias com os campeões desses países); (2) 2ª divisão dos 31 países menores
(com acesso e queda) e 3ª divisão dos 16 países médios, pelo robô (fase nova no `elencos.yml`, como a "europa-resto"); (3)
copas nacionais dos 16 médios e dos 31 menores (hoje só as 7 grandes, `COPAS_DA_EUROPA`); (4) camisas da Europa que
chegarem nos lotes `lotes/camisas-*` da branch `claude/ecstatic-thompson-nw204h` (último conferido: 897c433, ucrania-02; da Inglaterra à Ucrânia, 588 de 668 entraram em 18/nov e 80 voltaram para refazer).
**Onde parou (14/nov/2026, branch `claude/focused-wright-8ynop9`; publicado na `main`):** campinho com as camisas oficiais
(R133) e escudos trocados do Tirol e do Bala Town (R134). Camisas no jogo: 545 (Brasil 226 de 260, Argentina, Bolívia, Chile,
Colômbia, Equador, Paraguai, Peru, Uruguai, Venezuela, México, EUA, Canadá, Costa Rica, América Central e Caribe, com as
seleções; o que voltou para refazer está em `docs/RETORNO_DOS_LOTES.md`). Os lotes chegam em `lotes/camisas-*` da branch
`claude/ecstatic-thompson-nw204h` (último conferido: commit 9d81f45, antigua-e-barbuda-01); conferir camisa ao lado do
escudo, tirar as no cabide/manequim/tortas/estragadas e as de fundo que não sai, `preparar.py --quantizar` direto em
`public/camisas`, fontes em `docs/CAMISAS_FONTES.csv`, retorno, verificar e publicar (regra do usuário: cada país vai
direto para o jogo). **Checagem diária do site falhando desde 12/nov:** não é o jogo: o GitHub Pages responde "Rate limit
exceeded" porque cada um dos 127 testes abre o site do zero e o app baixa os ~3.000 escudos. O commit 95b1bd3 (só na
branch) mostra no registro o que a página tinha quando o teste falha. Esperando o usuário escolher: (1) rodar a checagem
com um teste por vez (recomendado), (2) só os testes principais no site publicado, (3) deixar como está. Tirar testes da
checagem sem ele decidir foi bloqueado (regra: nunca tirar teste). **Outros:** skill `grill-me` (sabatina do plano em
português) em `.claude/skills/grill-me`; Instagram pelo conector Windsor.ai: dá para postar reels, stories e responder
comentários, mas a conta do Instagram ainda não apareceu ligada no Windsor (o conector caiu nesta conversa e precisa ser
autorizado de novo em claude.ai/customize/connectors; continuar na conversa de vídeos e redes). Story da novidade das
camisas feito (não fica no git). Avaliados e descartados: Habblaud (escritório de agentes em pixel art, só no
computador) e o plugin do Codex da OpenAI (precisa de conta paga da OpenAI).
**Onde parou (13/nov/2026, branch `claude/intelligent-franklin-m1mk5p`; tudo publicado na `main`):** estádios (R122,
R125), bandeiras em imagem e escudos das 217 seleções (R124), nacionalidades corrigidas (R123), partidas mais lentas (R128),
troca manual do machucado (R129; os testes que fazem o relógio andar usam `andar`/`fecharLesao` de `tests/ajuda.ts`), menos
zebras (R126), jovens evoluindo mais devagar (R127), jogador em dois clubes (R130) e convocação final de 26 da Copa
(R131–R132). Guardado para quando ele pedir: camisas no campinho (estilo D, ver "Camisas no campinho"). Ideias de
repositórios (só se ele pedir): openfootball/players (CC0) para conferir/completar jogadores, zengm-games/facesjs (Apache)
para rostos dos jogadores. Próximas ideias da lista: treino da semana, mais estatísticas, gráfico da pressão, patrocínio,
vários técnicos, editor; parte 5 do "jogo completo" (jogadores reais da 3ª divisão).
**Onde parou (12/nov/2026):** nesta conversa (branch `claude/peaceful-noether-c45i5p`): todos os escudos (lotes 18 a 37;
nenhum clube sem escudo), os elencos de 2026 das Séries B, C e 24 clubes da D pelo Transfermarkt (R119, R120;
`tools/elencos/transfermarkt.ts`), o "Alshariqa" virou Al-Nasr (R121). Os lotes chegam na pasta `lotes/` da branch
`claude/ecstatic-thompson-nw204h` (o Claude do computador do usuário manda lá); o retorno fica em `docs/RETORNO_DOS_LOTES.md`.
**Escudos das seleções e bandeiras em imagem (12/nov/2026, R124):** pedido "O escudo e a bandeira dos países são
diferentes. Então, a bandeira vai para o jogador ali para dizer nacionalidade. E os escudos eu quero que você use quando eu
for técnico e for na Copa do Mundo" e "o jogo no pc não tem as bandeira" (o Windows não desenha a bandeira em emoji). Os 6
lotes `lotes/selecoes-lote-01` a `06` (217 escudos do football-logos.cc e 217 bandeiras do flagcdn.com, lista em
`docs/ESCUDOS_SELECOES.md`) conferidos, todos certos. Escudos: `public/escudos/sel-<PAÍS>.png` (o id da seleção, maiúsculo;
`preparar.py --quantizar`); `Escudo` usa a imagem e, só se ela falhar, a bandeira. Bandeiras: uma folha só,
`public/bandeiras.png` (60 × 40 cada, 52 KB, vai com o app no service worker), posições em `src/ui/bandeiras.json`
(`tools/bandeiras/folha.py`); componente `Bandeira` (`componentes.tsx`, `data-pais` com o código da seleção: "BR", "EN",
"XS"...; sem o país na folha, o emoji), usado em `BandeiraJogador`, no jogo novo e nas sedes do Modo Copa (no chaveamento e
na campeã do Modo Copa, o escudo). `bandeiraDaNacionalidade` (formatos.ts) devolve o código da seleção.
**Nacionalidades corrigidas (12/nov/2026, R123):** "Cristiano Ronaldo estava com bandeira da Arábia Saudita": os
montadores (`tools/asia`, `tools/mundo`, `tools/times`, `tools/europa/resto.ts` e `segundas.ts`) davam a nacionalidade do
país do clube a quem vinha de um país que a lista deles não conhecia. Agora usam `tools/comum/nacionalidades.ts`
(`nacionalidadeDaFonte`: código da FIFA, ISO de 3 ou 2 letras, nome em inglês, espanhol ou português; ISO em
`tools/comum/paises-iso.json`, do pacote i18n-iso-countries, MIT; "GBR" fica sem). Rodados de novo e levada para as listas
só a troca de nacionalidade (os nomes acertados à mão ficaram): ~1.200 jogadores (132 da Ásia, 724 da África e do resto da
Ásia, 307 da América, 43 da Europa). Save começado: `acertarNacionalidades` (jogo.ts, em `migrar`) corrige quem ainda está
com a do país do clube e o tira da convocação da seleção errada.
**Jogador em dois clubes (12/nov/2026, R130):** as listas da Wikipédia traziam jogadores que já tinham saído (ou emprestados)
também no clube antigo (o Mahrez no Al-Ahli e no Al-Shamal). `npx tsx tools/elencos/repetidos.ts` tira as cópias de todos os
`data/*/jogadores*.json`: mesma pessoa = nome de duas palavras ou mais, mesma nacionalidade (a da lista ou a do país do clube) e
idade a até 1 ano; fica o clube da convocação de verdade (`clubeDoJogo`), senão a lista do Transfermarkt (Europa 7 ligas e
outros 16, Ásia, Brasil A–D), senão a força maior; duas listas atuais do Transfermarkt com o mesmo nome são duas pessoas
(o "Luiz Felipe" do Decisão; tirá-lo deixava a D abaixo do R120). Saíram ~2.160 (América 751, resto da Europa 675, 2ª da Europa
474, mundo 226, Brasil 26). Rodar de novo depois de qualquer montador: ele acrescenta as cópias tiradas (clube|nome) em
`data/repetidos-removidos.json`, e no save começado `tirarRepetidos` (jogo.ts, em `migrar`) tira só essas (sem a lista, abrir
um jogo novo tirava jogadores criados pelo jogo com o nome de um de verdade).
**Imagens dos estádios (12/nov/2026, R122, branch `claude/intelligent-franklin-m1mk5p`):** as 8 imagens que o usuário
mandou (`estadios-evolucao.zip`, maquete 3D low-poly isométrica, PLANO.md) ficam em `public/estadios/estadio-1.webp` a
`estadio-8.webp` (`tools/estadios/preparar.py`: corta a margem, fundo marfim vira branco, 640 px, WebP, ~460 KB; vão no
service worker, `webp` em `globPatterns`). `nivelDoEstadio` (`estadio.ts`, `NIVEIS_ESTADIO`): até 3 mil, 8 mil, 15 mil,
25 mil, 40 mil, 55 mil, 70 mil e acima. Tela: `ImagemDoEstadio` no cartão Estádio de Finanças (`.estadio-imagem`, com
`mix-blend-mode: multiply` para o fundo sumir no cartão), com o nome do nível, "Nível N de 8", "Próximo nível com X
lugares" e o selo "Modernizado ★☆☆" (`.selo-modernizacao`, só com conforto ≥ 1). **Estádio no alto de Finanças (12/nov/2026, R125;
prévia aprovada: "Aplique esse mudança da área finanças, gostei de como ficou"):** o cartão Estádio é o primeiro (imagem,
lugares, conforto, público esperado com barrinha, obra em andamento) e termina com "Ampliar ou modernizar" e o botão
Melhorar, que abre a `Folha` "Melhorar o Castelão" (`MelhorarEstadio` em Financas.tsx; `artigoDoEstadio`: "a Arena...")
com o caixa, "Fechar" escrito, as três ampliações e a modernização, como a imagem que ele mandou ("Quero assim"). **Próximo:** parte 5 do "jogo completo" (só quando ele pedir); estilo de vídeo (de sempre ou onetake).

**Onde parou (11/nov/2026, noite):** publicados na `main` o Modo Copa (partes 1 e 2, R115–R118) e 839 escudos dos lotes
do Claude no computador do usuário (lotes 01–17; em 12/nov mais 33 do lote 18 323 dos lotes 19–25 384 dos lotes 26–34 28 do lote 35 5 do lote 36 e o do Al-Nasr no lote 37: todos os clubes têm escudo; o "Alshariqa" dos Emirados era o Al-Nasr de Dubai, nome corrigido em `NOME_CERTO` de `tools/mundo/montar.ts` com o mesmo id, R121; retorno e o que falta em `docs/RETORNO_DOS_LOTES.md`; o outro Claude manda
os lotes na pasta `lotes/` da branch, que não roda a conferência). O repositório voltou a ser **público** (privado, os
3.000 minutos do Actions do Pro acabaram). GitHub otimizado: 5 partes de tela, cache do navegador, conferência antiga
cancelada, `.md` e `lotes/` não rodam. **Vídeo do Modo Copa** (Instagram/TikTok) com a voz do usuário: estilo de sempre
(`videos/src/ModoCopaVideo.tsx`, efeitos a 30%) e uma versão com a skill **onetake** (instalada em `.claude/skills/onetake`,
licença não comercial; filme em `videos/onetake/copa/comp.html`: a bola dourada conduz a câmera, um take só; render com
`python3 .claude/skills/onetake/scripts/render.py comp.html --width 1080 --height 1920`, precisa de `pip install playwright
scipy` e, aqui, `PLAYWRIGHT_BROWSERS_PATH` apontando para o Chromium de /opt/pw-browsers). O usuário ainda vai dizer qual
estilo prefere. **Pendentes:** convocação final de 26 do Modo Copa; imagens dos estádios (8 faixas de capacidade + selo de
modernização); parte 5 do "jogo completo" (jogadores reais dos clubes leves), só quando ele pedir; os escudos que faltam.

**Episódios dos bastidores já feitos (nov/2026):** 1 "Estou criando meu jogo" (Versão D), 2 "Placar de basquete"
(equilíbrio), 3 "O iPhone não colaborava" (voz curta do Liam; créditos da ElevenLabs acabaram), 4 "100 testes" (sem voz; padrão
de sons e transições), 5 "Os jogadores reais" (Versão D com legenda), 6 "O visual novo e a hora que sumiu" (Versão D com
legenda; texto em `FALAS` de cada `EpisodioNN.tsx`, peças comuns em `videos/src/padrao.tsx`). **Próximo: o 7, "O narrador robô",
já sem legenda.** Músicas já sugeridas (não repetir): Love Me Again (usada no 1), Waka Waka, Kids (MGMT), Seven Nation Army,
Song 2, Club Foot, We Are One (Ole Ola), Kernkraft 400, Bad Habit, Wavin' Flag, Chelsea Dagger, Feel Good Inc. A skill
`gatilhos-retencao` (do usuário) pode ser usada nos roteiros, se ele quiser.
**Nome do jogo nas falas (pedido do usuário, 1º/dez/2026):** "Para os próximos vídeos não diga meu jogo, fale No Proffut": nas falas, legendas e telas dos vídeos, dizer "o Proffut"/"no Proffut", nunca "meu jogo". Vídeo "Cada copa muda o jogo" feito (`videos/src/CadaCopa.tsx`, voz do usuário em `public/voz-copas.mp3`; música sugerida: La Copa de la Vida e, de reserva, Jerk It Out).
**Stories do Instagram (nov/2026):** composição `Stories` em `videos/src/Stories.tsx` (1080 × 1920, uma imagem por quadro,
telas do jogo em `videos/public/stories/`, capturadas com o Playwright no `vite preview`, que serve na raiz `/`). Plano
semanal combinado: segunda bastidor com enquete, terça repost do vídeo, quarta quiz, quinta Do Zero ao Topo, sexta caixinha de
perguntas, fim de semana leve; destaques Comece, Bastidor, Santa, Novidades, Dúvidas; sem link do jogo por enquanto.
**Organização das conversas (nov/2026):** uma conversa para o jogo e outra para vídeos e redes; não mexer no projeto nas duas
ao mesmo tempo; abrir conversa nova quando o contexto passar de ~30–40% (anotar antes aqui o que importa).

**Série "Do zero ao topo" (TikTok, nov/2026):** pedido "Podemos criar uma serie de um club da serie c e vendo como ele vai
prosseguindo" e "Uma simulação, mas ainda vamos continuar criando os videos da serie tbm". Carreira simulada do Santa Cruz
(`videos/carreira/simular.ts`, semente 2026, escalação automática; o jogo decide tudo e o vídeo é fiel ao resultado):
`dados/temporada-2026.json` tem um registro por jogo (placar, gols, posição na C e no Pernambucano, caixa, confiança).
`antes-do-jogo N` imprime o save do dia do N-ésimo jogo, que o Playwright importa e grava ao vivo (o placar ao vivo bate
com a simulação). 2026: 1º e invicto no grupo do Pernambucano, final perdida para o Náutico (0 x 3), queda na 3ª fase da
Copa do Brasil, 7º na C, sem acesso no quadrangular (objetivo era até 4º; não foi demitido). Episódios em
`videos/src/carreira/` (estilo da versão D), voz do Liam com o tempo de cada palavra (`with-timestamps`).

**Elencos (nov/2026):** o usuário testou pegar os elencos de 2026 da Série A pelo Claude no Chrome (CSV do Transfermarkt:
clube, nome, posição, nascimento, nacionalidade, camisa, fonte; 97% dos 560 do jogo continuam nos clubes) e decidiu: "Jogadores
vou esperar a próxima janela de transferências". Depois da janela: o mesmo comando para as Séries A, B e C e atualizar os
elencos (só valem em jogo novo). **Série B feita (12/nov/2026):** o Claude do computador do usuário mandou os elencos de 2026 pelo
Transfermarkt (lotes de jogadores na pasta `lotes/`: clube_id, nome, posição G/L/Z/M/A, nascimento, país, camisa, fonte),
guardados em `data/brasil-2026/transfermarkt/serie-b-2026.csv`; `npx tsx tools/elencos/transfermarkt.ts <csv...>` troca os
elencos desses clubes em `jogadores.json` (até 30 por clube, o mínimo por posição garantido). A força do time continua a de
antes: os jogadores são ordenados (força de antes se já estavam no clube; de outro clube só com nome único, mesma posição e
idade; os outros pela idade e pela camisa) e recebem as forças que o elenco antigo tinha, do melhor ao pior (sem isso a B
ficava ~5 pontos mais fraca). R119. **Séries C e D (12/nov/2026):** a lista refeita só com quem está no clube hoje (até
18 com quem jogou em 2026); os 20 da C e 24 clubes da D que tinham elenco gerado (`transfermarkt/serie-c-2026.csv` e
`serie-d-2026.csv`). Clube sem elenco antigo: forças do topo ao fim da faixa dele (relevância^0,9); posição com pouca
gente é completada pelo `elencoReal` com reservas gerados. Os países vêm de `NOMES_NACIONALIDADE`. R120. Ficaram de fora da
D (lista curta no Transfermarkt): abecat, crac, guapore, guarany-de-bage, primavera-mt, serra-branca.

**Camisas no campinho (guardado para depois, 12/nov/2026):** o usuário aprovou a prévia "Campinho com camisas"
(artifact claude.ai/artifact/NwJwK2gbN7JeJS1BDSsD75, estilo **D · Faixa**): "Gostei dessa, guarde que usaremos outro
momento". **A imagem de referência que ele mandou ("Esse aqui"): `docs/previas/campinho-camisas-estilo-d.png`** (a prévia
inteira em `docs/previas/campinho-com-camisas.html`). Não fazer sem ele pedir. Como ficou: no lugar da bolinha, a camisa do clube desenhada no jogo (SVG próprio, nada
copiado: corpo, mangas e gola; modelos liso, listras horizontais, listras verticais, faixa diagonal e meio a meio, nas cores
`Clube.cores`; o goleiro com outra cor) com o **número real da camisa** (das listas: Transfermarkt da Série B quase toda,
súmulas da CBF, páginas da Wikipédia; sem número, um pela posição, sem repetir no clube); o **nome em cima** da camisa; e a
**força numa faixinha colorida embaixo** (verde bem, amarelo cansado/improvisado, vermelho muito cansado ou fora de posição);
o "C" do capitão no canto esquerdo. Onde: campinho antes do jogo, escolha de quem entra e time titular do adversário.
Falta saber o modelo de cada clube (listrada, faixa...): acertar à mão os conhecidos e escolher pelos tons nos outros. **Mudança de plano (13/nov/2026):** o usuário vai trazer as
**camisas oficiais** de cada clube pelo Claude no Chrome do computador dele (busca no Google Imagens, como os escudos), em
lotes na pasta `lotes/` da branch `claude/ecstatic-thompson-nw204h`: a imagem da camisa oficial (titular) no lugar da camisa
desenhada, com o número real e a força na faixinha (estilo D). Conferir cada lote na prancha, como os escudos (os errados
ficam de fora e o desenho vale para eles), preparar as imagens (fundo transparente, tamanho pequeno, cache como o dos
escudos) e então aplicar o campinho com camisas, com teste antes. Combinar com ele o nome dos arquivos (o id do clube, como
nos escudos) se o outro Claude perguntar.

**Camisas oficiais (13/nov/2026):** modelo aprovado ("Pronto, esse vai ser o modelo que vamos usar"): o do Gemini refeito
com as camisas oficiais (prévia em `docs/previas/campinho-camisas-modelo.html`): placar grande em cima, botões "Mudar a tática" e
"Reservas", campinho com a camisa oficial, o número branco **sem fundo** com contorno escuro fino (11 px), a força num anel
(verde/amarelo/vermelho) logo embaixo, o nome por último (com "..." se não couber) e o "C" amarelo no canto da camisa; goleiro com
camisa desenhada amarela. Lotes `lotes/camisas-*` (um país por lote): conferir na prancha, `preparar.py --quantizar` para
`data/camisas/<id>.png`, retorno em `docs/RETORNO_DOS_LOTES.md`. Regra do usuário: "Assim que ele terminar o lote do Brasil vc ja
coloca no jogo e vai colocando por país" (montar o campinho quando o Brasil estiver completo; depois, cada país que chegar vai
direto para o jogo). **No jogo desde 13/nov/2026 (R133):** `public/camisas/<id>.png` (lotes 01 e 02 do Brasil e a seleção
brasileira: 226 dos 260 clubes do Brasil e `sel-BR`), fora da fila do service worker (`globIgnores`) e num cache só delas
(`camisas-<hash>`, `runtimeCaching`), lista em `__CAMISAS__` (vite.config.ts). `Uniforme` e `CamisaDesenhada` em `Tatica.tsx`
(clube sem a oficial ou imagem que falha: desenhada em `Clube.cores`; goleiro amarelo `#f2cf3c`); `numerosDoTime` dá o número
pela posição (os melhores com 1, 2/6, 3/4, 5/8/10/7, 9/11; os outros do 13 em diante; só depende do elenco). Os testes
olham `.vaga .uniforme` (img ou `svg.camisa-desenhada`, `.numero`) e `.vaga .camisa` continua sendo a força (agora o anel).
Campinho mais alto (`aspect-ratio: 0.7`). Novo lote: conferir, `preparar.py --quantizar` direto em `public/camisas`, fontes em
`docs/CAMISAS_FONTES.csv`, retorno, verificar e publicar. Números reais das camisas ainda não (o jogador não guarda o número).
Camisa reserva (18/nov/2026, "Se não encontrar a camisa principal podemos usar as reservas, desde que seja atual"): vale a reserva de 2025-26 ou 2026 quando não houver a titular (regra 5 do "Padrão do LEIA"). Escudos trocados (R134): o Tirol estava com o do Decisão e o Bala Town com o do Barry Town; saíram (desenhados até chegar o certo).

**Tela inicial nova (guardado para depois, 14/nov/2026):** pedido "Mande exemplos de como podemos melhorar essa tela
inicial, otimizar as informações, tem muita coisa, temos que rolar muito pra baixo". Das seis prévias (A a F) ele escolheu a
**C · Blocos**: "Gostei letra C, guarde a informação, utilizaremos depois". Imagem: `docs/previas/tela-inicial-opcao-c.png`
(as três primeiras lado a lado em `tela-inicial-opcoes-abc.png`). Como é: tudo numa tela, sem rolar. Jogo de hoje numa linha
(escudo do adversário, "HOJE · Série C · 2ª rodada", "x Caxias (10º)", "Em casa") com o botão "Jogar ▶" dourado ao lado;
quatro blocos 2 × 2: Série C (posição grande, selo Encaminhado, meta), Confiança (barras de diretoria e torcida, reputação),
Caixa (valor e folha) e Copas (resumo); Mensagens (a última e "9+ novas ›"); botões Troféus e Histórico. Não fazer sem ele
pedir. Hoje o `Painel.tsx` tem os cartões Jogo de hoje, seleção, convites, estadual, Copas, Liga, Clube, Últimas mensagens e
os botões de troféus e histórico (os da seleção, convites e estadual precisam de lugar no novo modelo).

**Elenco novo, opção A (no jogo desde 20/nov/2026, R157; antes guardado):** das prévias de Elenco e Mercado (artifact
claude.ai/artifact/FNFbwMYMENFvzkFRv72Cqo; o Mercado ainda sem escolha) ele guardou a **A · Por setor, com resumo**. Como é: no alto
um resumo em 4 colunas (força média, idade média, contratos no fim, lesionados); chips de posição numa linha só com a contagem
("G 3", "L 4"...); a lista separada por setor (Goleiros, Laterais...) com a média de cada um no cabeçalho e o setor mais fraco
marcado ("setor mais fraco", vermelho); força num anel colorido como no campinho (verde, amarelo cansado, vermelho); selos "à
venda", "contrato no fim" e "lesão" na linha; barrinha de energia pequena. Não fazer sem ele pedir.

**unslop (skill instalada, 21/nov/2026; só ideia, nada aplicado ao jogo):** pedido "Veja isso" (reel do @igao.ia) e "instalar e pedir exemplos". A skill
`heydamir/unslop` (CC BY 4.0, autor Damir Sokolovsky; manter o crédito) está em `.claude/skills/unslop` (SKILL.md, references/, scripts/ de captura; li antes de instalar: só
roda Chrome local). Ela audita os "sinais de design de IA", propõe uma direção e refaz as telas em 9 passes (espaço, cor, ícones, texto, tipo, layout, detalhes,
visual, movimento); com pouca "cara de IA" entra em modo de polimento (mantém paleta, fonte e ordem). Prévia do Painel e da Tática (hoje x depois):
artifact claude.ai/artifact/X6BakUHMc941PPk81tz9Wd. Achados no Painel/Tática: emojis como ícones, títulos em caixa alta com letras espaçadas, "Bem-vindo à
Ponte Preta!", negrito 700–800, cartões todos iguais, botão amarelo gigante, barras verdes grossas. **Pedido seguinte (numa conversa nova):** revisão completa do
app com a unslop, só com exemplos, **sem aplicar nada**; ele escolhe o que aplicar depois.

**Abertura nova com o estádio (29/nov/2026, R159; pedido "O proffut, não tera login, vamos construir essa tela nova"):** a
skill `tela-de-entrada` (`.claude/skills/tela-de-entrada` e o `.skill` em `.claude/skills-zip/`, feita a partir do reel do @ericsampx; sem login, arte de verdade,
um destaque só) guiou as prévias (artifact claude.ai/artifact/VUo9JXjC2B3V9k4ExuzNGC). Ele escolheu a imagem do estádio ao
amanhecer (`public/abertura/estadio-amanhecer.webp`, gerada por ele a partir do prompt "A · Pintura"), a versão C com os
botões no meio e a folha "Jogos salvos" transparente verde. `Inicio.tsx`: `.fundo-abertura` (imagem + degradê para o
verde-floresta), "Proffut" em DM Serif, "Continuar" dourado com clube e data do último jogo (o jogo do Continuar), "Novo jogo"
com contorno e "Jogos salvos · N" (abre `.folha-salvos`, `role="dialog"` com o nome "Jogos salvos", dentro do `.inicio`, não
no portal da `Folha`, para os testes acharem `.inicio .item`); sem jogo, "Novo jogo" dourado e "Importar save" na tela. O
selo do jogo do Continuar diz "Último jogo". Nos testes, `abrirJogosSalvos` (`tests/ajuda.ts`) abre a folha. O aviso "Jogo
guardado no aparelho" da primeira visita ainda aparece por cima do "Proffut" (era assim antes; R11 manda o aviso no topo).
Na mesma publicação, o R136 falhou 1 vez em 6: o selo "Abaixo da meta" do painel quebrava em duas linhas; agora diz "Abaixo"
e não quebra (R160).

**Ideia para o futuro: liga online privada (15/nov/2026, só anotado):** pedido "pensei em a gente futuramente criar um modo
que seja online privado... eu crio uma liga com 20 jogadores, pegando times da série C, e eles vão jogando online junto com o
campeonato brasileiro... todas quartas e domingo... se dois jogadores fossem se enfrentar, como é que ia funcionar essa
partida? É algo pra gente pensar pro futuro". Não começar sem ele pedir. O que pensar quando vier: o jogo hoje roda só no
aparelho (sem servidor); online precisa de um lugar comum para guardar a liga (servidor ou banco na nuvem) e de contas para os
amigos. Jeitos de jogar o confronto entre dois jogadores: (a) prazo, cada um deixa escalação e tática até a hora da rodada e o
jogo simula sozinho no horário (o mais simples, como as ligas de fantasy; o mesmo resultado para os dois pela semente igual);
(b) ao vivo, os dois entram na hora marcada e mexem durante a partida (precisa dos dois online ao mesmo tempo); (c) misto,
simula no horário e quem estiver online pode mexer. Recomendação inicial: (a), com (c) depois.

**Cronograma (18/dez/2026):** PLANO.md §14 tem o que já está no jogo e o que falta; atualize lá.

**Esperando o usuário:** em aberto no PLANO.md §11: nome final
("Proffut" é provisório?). O 2D da partida começou (R60) e
segue pelo que ele pedir. Se ele quiser os elencos de 2026 das Séries B e C, falta uma fonte livre que o GitHub alcance.

**Próximas ideias:** o resto da lista de mudanças (PLANO.md §13: 3, 6, 9–15, 17, 18, 20), quando o usuário escolher, e
ajustes de equilíbrio pelo que ele sentir jogando.

**Projeto "jogo completo" (combinado em 11/nov/2026, a fazer numa conversa nova, esforço Alto):** pedido "trazer tudo que
está faltando, para deixar o jogo agora completo". Ordem, publicando cada parte: 1) copas nacionais da Europa (FA Cup, Copa
do Rei, Copa da Itália, DFB-Pokal, Copa da França, Taça de Portugal, Copa da Holanda e supercopas) e vagas nas copas da UEFA
para os 16 países novos; 2) clubes da Ásia e da África (transfermarkt-datasets tem Arábia Saudita, Japão, Coreia e
Austrália; o resto pela Wikipédia no robô) com Liga dos Campeões da Ásia e da África e o Mundial de Clubes; 3) Copa
Africana, Copa da Ásia e Copa da Oceania; 4) 2ª divisão dos 16 países novos, os ~30 países da Europa que faltam e a Nova
Zelândia; 5) jogadores reais para os clubes leves (3ª divisões). Se o limite acabar, salvar (commit e push) e anotar aqui
onde parou. No fim, listar o que não deu (jogadores reais para o usuário buscar com o Google, e os escudos).
**Onde parou (11/nov/2026):** testes mais rápidos e as partes 1 a 4 feitas (R107–R114; ver abaixo). **Próximo: a parte
5** (jogadores reais para os clubes leves), só quando o usuário pedir: depois da parte 4 ele disse "Termine apenas a 4". O que não deu até aqui: Costa do Marfim, Senegal, Líbia, Omã, Sudão, Camarões,
Mali e RD Congo (sem lista na página do robô) e os escudos dos clubes da Ásia e da África (na lista dos que faltam).

**Testes mais rápidos (pedido do usuário, 11/nov/2026, "Deixe anotado para deixar mais rápido"; feito na mesma noite):**
com o mundo todo a conferência no GitHub tinha passado de ~13 para ~35 minutos. Feito: `ci.yml` e `pages.yml` rodam os
testes do motor numa máquina e os de tela em 5 partes ao mesmo tempo (eram 3 até nov/2026) (`--shard`, job `tela` com `matrix.parte`); o
workflow só fica verde com as 6 verdes e a publicação (job `publicar`, com `needs`) só vem depois delas. Saves de teste:
`montarSave(script, ...args)` (`tests/ajuda.ts`) guarda cada save montado pelo motor numa pasta da rodada
(`SAVES_DA_RODADA`, criada no `playwright.config.ts` a cada execução: nunca um save de outra versão do jogo). Depois (nov/2026, pedido "temos como otimizar o github?"; o repositório virou privado, os 3.000 minutos do Pro
acabaram e o usuário o deixou público de novo): envio novo cancela a conferência em andamento da mesma branch
(`concurrency`), envios só com `lotes/**` ou `.md` não rodam o "Testes" (`paths-ignore`), o navegador do Playwright fica em
cache (`actions/cache`, chave pela versão) e o "Testes" pode ser rodado à mão (`workflow_dispatch`). Ideias que
ficou: a gravação do save mais leve. Feito em 17/nov/2026: o `motor.test.ts` (2.800 linhas) virou 41 arquivos em
`src/engine/testes/` (separados por `describe`, com os imports de cada um), rodando em paralelo (aqui 1.237 s → 420 s) e,
no GitHub, em 3 máquinas (`--shard`, job `motor` com `matrix.parte`). Esperar a mudança no save com
`esperarNoSave` ou lendo o resumo do espaço, nunca só `esperarSalvar` antes de recarregar (R36 e R84 falharam no GitHub
por isso).

**Copas nacionais da Europa e vagas dos países novos nas copas da UEFA (nov/2026, parte 1 do "jogo completo", R107,
`copas.ts`):** FA Cup, Copa do Rei, Copa da Itália, Copa da Alemanha, Copa da França, Taça de Portugal e Copa da Holanda
(`COPAS_DA_EUROPA`, `copaNacional` com `SEMANAS_EUROPA` [-8, -4, 0, 7, 12, 16], às quartas, fora das semanas das copas da
UEFA e das datas FIFA): os clubes das divisões do país, menos a que joga também às quartas (mais de 30 clubes: a 3ª da Espanha e a da Itália, `MAXIMO_UMA_RODADA_POR_SEMANA`), 64 (Inglaterra) ou 32, jogo único na casa do
pior, final em campo neutro; prêmio do campeão 4 mi. Supercopas (`K-SEN`, `K-SES`...: campeão da liga x campeão da copa,
ou o vice da liga), semana −12, a partir de 2027 (`vagasDasSupercopasDaEuropa`). O campeão da copa fica com a vaga da Liga
Europa do país se não tem vaga melhor. **UEFA:** `VAGAS_UEFA` com 22 ligas (a Rússia fica de fora, suspensa pela UEFA):
Liga dos Campeões com 26 direto nos grupos (Inglaterra, Espanha, Itália e Alemanha 4, França 3, Portugal e Holanda 2, e os
campeões da Bélgica, da Turquia e da Áustria) e um **playoff** (semanas −12/−11, ida e volta, potes) entre os campeões de
12 países (Suíça, Dinamarca, Grécia, Croácia, Noruega, Polônia, Romênia, Escócia, Suécia, Sérvia, Tchéquia e Ucrânia): 6
vão aos grupos. Liga Europa e Conference continuam com 16 (4 grupos), com os vices e terceiros dos países novos. Em 2026,
as vagas saem da tabela de 2025/26 de cada liga (`data/europa-2026/copas.json` agora guarda `tabelas`, gravado por
`npx tsx tools/europa/tabelas.ts <dados-europa> <dados-europa-outros>`; o `montar.ts` não grava mais esse arquivo). Save
antigo: as copas novas começam na temporada seguinte; uma Liga dos Campeões em andamento continua como estava.

**Ásia, primeira etapa (nov/2026, parte 2 do "jogo completo", R108):** a 1ª divisão do Japão (JP, 20 clubes da J1), da
Coreia do Sul (KR, 12), da Arábia Saudita (SA, 18) e da Austrália (AU, 12, com o Auckland FC e o Wellington Phoenix, da Nova
Zelândia), em `PAISES` com `regiao: "asia"` (`NOME_REGIAO.asia` = "Ásia"): sem acesso nem queda, liga aos domingos a partir de
abril (como a América), simulação rápida fora o clube do técnico, TV do mês em `TV_EUROPA_MES` (SA 9 mi, JP 3,5 mi, KR 2,5
mi, AU 1,5 mi). **Dados:** fase "asia-africa" do robô (`elencos.yml`; `tools/times/sementes_mundo.py` gera
`sementes-mundo.json`; branch `dados-asia-africa`: pasta `tm` com o transfermarkt-datasets das 4 ligas e, da Wikipédia e do
Wikidata, ~30 ligas da África, da Ásia e a da Nova Zelândia, com 1.488 elencos, e as páginas das copas de lá); `npx tsx
tools/asia/montar.ts <dados-asia-africa>` grava `data/asia-2026/clubes.json` e `jogadores.json` (fichas em
`tools/asia/fichas.ts`; força pelo valor de mercado, como na Europa, com piso por liga, `PISO`) e liga em
`data/selecoes-2026/convocados.json` os convocados que jogam nesses clubes (69; rodar depois de `tools/europa/montar.ts`).
Jogo novo com o continente Ásia (`NovoJogo.tsx`, 🌏); Tabelas → Outros países com o grupo Ásia depois da Europa. Save antigo:
`acertarParticipantes` cria os clubes (a liga vale na temporada seguinte). Os escudos chegaram nos lotes 01 a 09 do Claude no computador do usuário (417 da Ásia e da África e, nos lotes 10 a 17, 400 da Europa e da Nova Zelândia, nov/2026; ver `docs/RETORNO_DOS_LOTES.md`).
**Liga dos Campeões da Ásia e Mundial de Clubes (R109, `copas.ts`):** `K-AFC` (grupo "afc", Tabelas → Copas → Ásia): 16
clubes (`VAGAS_AFC`: Arábia Saudita 5, Japão 4, Coreia do Sul 4, Austrália 3; em 2026 pela reputação, depois pela tabela), 4
grupos de 4 em turno e returno às terças (semanas 1–7, fora das datas FIFA), quartas e semi em ida e volta, final em campo
neutro (semana 24). `K-MUN` (grupo "mundial"): os campeões do ano anterior da Liga dos Campeões, da Libertadores, da Concacaf e
da Ásia, semifinal (semana −10) e final (−9) em campo neutro, a partir de 2027; vale a reputação da Libertadores.
**África e o resto da Ásia (R110, `data/mundo-2026/`):** a 1ª divisão de 25 países, das páginas da Wikipédia em inglês da
branch `dados-asia-africa`: África (Egito, Marrocos, Argélia, Tunísia, África do Sul, Nigéria, Gana, Tanzânia, Angola, Zâmbia,
Quênia; `regiao: "africa"`, `NOME_REGIAO.africa`) e Ásia (China, Irã, Catar, Emirados, Uzbequistão, Índia, Tailândia, Iraque,
Malásia, Indonésia, Vietnã, Jordânia, Kuwait, Bahrein). `npx tsx tools/mundo/montar.ts <dados-asia-africa>` (rodar depois de
`tools/asia/montar.ts`): a lista dos clubes é a seção da página com o tamanho mais perto do da liga (`LIGAS`), a ordem pelo
número de ligações no Wikidata dá a força (`forca`: do topo ao último) e a reputação; o elenco é o da página do clube
(`lerElenco`, com o Wikidata), a força pela fama dentro da faixa; nacionalidade pelo código FIFA (`SELECOES_MUNDO`). 385
clubes, 284 com elenco da página (7.852 jogadores; os outros, criados) e 280 convocados ligados. Ficaram de fora a Costa do
Marfim, Senegal, Líbia, Omã e Sudão (a página não trouxe a lista), Camarões, Mali e RD Congo (outra temporada ou só parte) e
a Nova Zelândia (três ligas regionais; os dois clubes profissionais jogam a liga australiana). Jogo novo com o continente
África. TV em `TV_EUROPA_MES`. **Liga dos Campeões da África (R111):** `K-CAF` (grupo "caf"), 16 clubes (`VAGAS_CAF`: Egito 3,
Marrocos 3, África do Sul 2, Tunísia 2, Argélia 2, Nigéria, Gana, Tanzânia e Angola 1), no formato da asiática, às quartas.
O Mundial de Clubes ganhou um playoff (semana −11) entre os campeões da Ásia e da África; o vencedor vai à semifinal com os da
Liga dos Campeões, da Libertadores e da Concacaf. **Parte 2 concluída.** A parte 3 também (R112, abaixo).

**Copa Africana, Copa da Ásia e Copa da Oceania (nov/2026, parte 3 do "jogo completo", R112, `selecoes.ts`):** em junho e
julho, como a Copa América, sem eliminatórias (a sede e as melhores do continente pelo ranking, como na Copa Ouro;
`CONTINENTAIS`, `criarTorneioContinental`). Copa Africana de Nações (`S-CAN-<ano>`, anos ímpares) e Copa da Ásia
(`S-ASIA-<ano>`, 2027, 2031...; a de verdade é em janeiro): 24 em 6 grupos de 4, os 2 primeiros e os 4 melhores terceiros
vão às oitavas, nas datas da Eurocopa (`DATAS_EURO`). Copa da Oceania (`S-OCE-<ano>`, 2028, 2032...): 8 em 2 grupos de 4,
semifinal (1º A x 2º B) e final. Sedes de verdade em 2027 (Quênia, Uganda e Tanzânia, as três em casa, `sedes`; Arábia
Saudita); depois, sorteada entre as 12 melhores do continente (na Oceania, as 4). As sedes ficam no pote 1 (grupos
diferentes, a primeira no grupo A) e jogam em casa; o resto em campo neutro (`mandoNaCopa` com `sedesDoTorneio`). Técnico
de seleção: título +6; favorita (entre as 4 mais fortes) que cai nos grupos, dispensado. Save aberto antes de junho do ano
de uma delas: entra ao abrir (`juntarSelecoes` → `criarTorneiosContinentais`). Tabelas → Seleções com a regra e as sedes.

**O resto da Europa e a Nova Zelândia (nov/2026, parte 4 do "jogo completo", R113–R114, `data/europa-2026/clubes-resto.json`):**
a 2ª divisão dos 16 países que já tinham a 1ª (Áustria, Bélgica, Suíça, Dinamarca, Grécia, Croácia, Noruega, Polônia,
Romênia, Rússia, Escócia, Suécia, Sérvia, Turquia, Tchéquia e Ucrânia; `Clube.liga` "AT2"...; `SOBEM_E_CAEM` como em
2025/26: 1 na Áustria, Suíça, Croácia e Escócia, 3 na Polônia e na Turquia, 2 nos outros), a 1ª divisão dos 31 países
da Europa que faltavam (o Liechtenstein não tem liga; a Irlanda do Norte é XN e o País de Gales XW, como as seleções; sem
acesso nem queda) e a liga da Nova Zelândia (a fase nacional, 9 clubes; região nova "oceania", `NOME_REGIAO.oceania`, e o
continente Oceania no jogo novo). 610 clubes, 588 com o elenco da página do clube (15.466 jogadores); 377 convocados
ligados. **Dados:** fase "europa-resto" do robô (`tools/europa/sementes_resto.py` gera `sementes-resto.json`; branch
`dados-europa-resto`); `npx tsx tools/europa/resto.ts <dados-europa-resto>` (rodar com `data/selecoes-2026/convocados.json`
antes da ligação: o montador só liga quem ainda não está ligado). O robô passou a reconhecer as seções "Stadiums",
"Locations", "Team overview" e "Venues" (`PARTICIPANTES` em `wikipedia.py`; sem isso a 2ª da Rússia e da Tchéquia e o Chipre
vinham vazios). O montador escolhe a seção com o tamanho mais perto do da liga (ou junta as de `secoes`: os dois grupos da
2ª da Grécia; a "Personnel" da Nova Zelândia), tira times B (`RESERVAS`) e os conferidos à mão (`EXCLUIR`: times B ligados à
página do clube principal, clubes que subiram ou caíram e já estão na outra divisão, uma ligação errada), usa o título da
página em inglês (o rótulo do Wikidata do Tre Penne vinha vandalizado) e os nomes de `MANUAL_NOMES` (Ferencváros, HJK,
KuPS, KR Reykjavík...). Força e reputação por liga em `LIGAS` (a 2ª abaixo do mais fraco da 1ª). TV do mês em
`TV_EUROPA_MES` pela folha típica de cada liga (1ª: a folha inteira; 2ª: 55%, com o piso). O pacote do jogo passou de
6 MB: `maximumFileSizeToCacheInBytes` em 12 MB (`vite.config.ts`). Números: 2.959 clubes, ~70 mil jogadores, save de ~31 → ~41 MB
no começo e ~50 MB no fim do ano. **Desempenho:** com as ligas novas a temporada simulada foi de ~33 s para ~49 s nesta
máquina e 6 testes do motor estouraram o tempo; o perfil mostrou que cada torneio e cada copa procuravam os próprios jogos na
lista inteira, todo dia (`faseCompleta`, `resultadoDaFase`). Agora `fasesCompletas` (torneios.ts) e o índice `porFase`
(`avancarCopasDeClubes`) fazem uma passada só por dia, e o jogo novo monta os elencos de todos os clubes numa passada só: a
temporada caiu para ~31 s (mais rápida que antes da parte 4) e o jogo novo para ~3,8 s, com a mesma impressão digital de
uma temporada inteira (placares, campeões e caixas iguais). Os escudos dos 610 estão
na lista dos que faltam (`docs/TIMES_NOVOS.md`, 1.613 no total). Faltam as vagas dos países novos nas copas da UEFA.

**Modo Copa do Mundo (nov/2026, em andamento):** pedido "quero criar um ambiente diferente no jogo quando acontecer uma Copa
do Mundo... o jogo todo vai parar para esse evento"; proposta com telas de exemplo no artifact "Modo Copa do Mundo"
(claude.ai/artifact/VZDR4ZuLHSceJ93YauexT5), aprovada: "Gostei, tá aprovado. Vamos deixar um ambiente assim diferente só da
Copa do Mundo" (as outras competições ficam como estão), com as 7 sugestões (1a a 7a) e os clubes parando durante a Copa
("Param durante a Copa (A)"). **Parte 1, o calendário (R115, `calendario.ts`):** `janelaDaCopa` (anos de Copa: da quinta
da semana 9 ao domingo da semana 15; 11 de junho a 19 de julho em 2026), `rodadasForaDaCopa` (as rodadas que caíam na
janela vão para quartas depois da Copa, ou quintas e terças, a 2 dias de qualquer outra data do campeonato e das quartas da
Copa do Brasil; o campeonato acaba na mesma data), `semanasForaDaCopa` (copas: as fases da janela vão para a semana
depois dela e as seguintes andam o necessário; `semanasDaFase` em copas.ts, `semanasDaCopaDoBrasil`, com
`SEMANAS_COPA_DO_BRASIL` agora em calendario.ts) e `depoisDaCopa` (mata-mata dos torneios). Séries (`datasDaTemporada`: a
A e a B com as quartas novas; a C, só aos sábados, acaba umas semanas depois), Série D, estaduais, ligas e copas.
Para ninguém jogar em dias seguidos (o teste das copas confere isso em 2026): as rodadas extras só vão para semanas sem
copa de clubes (`SEMANAS_COM_COPAS`, preenchido por copas.ts e pela Copa do Brasil) e, faltando lugar, para depois da última
rodada (a A de 2026 acaba em 5 de dezembro e o playoff da B vai até 19 de dezembro); as fases de copa empurradas pulam as
semanas com rodada das séries no meio da semana (20 e 25); a Copa do Brasil, só em ano de Copa, escolhe o dia (quinta para
quem joga a Libertadores, terça para quem joga a Sul-Americana, `dataDoJogo` em copa.ts) e o `escolherData` das copas, só
em ano de Copa, tenta também segunda e sexta, as duas semanas seguintes e, por fim, o primeiro dia livre (fora da janela). As
seleções não mudam. Save em andamento: os jogos já marcados ficam; a pausa vale nas temporadas novas. **Parte 2, as telas (R116–R118,
`src/engine/modoCopa.ts`, tela `ModoCopa.tsx`):** com a Copa montada e a data na janela, a aba do clube vira a tela da
Copa (`emModoCopa`; `main.conteudo.modo-copa` redefine os tokens: azul-noite e dourado). O Avançar que passaria da
abertura para nela (`pararNaAberturaDaCopa`, chamado em `avancarJogo` antes do `avancar` do motor, que não mudou). Abertura
(sedes, 48 seleções, datas, o clube para e volta em tal dia; "Entrar na Copa" grava `EstadoJogo.modoCopa.abertura`).
Técnico de seleção viva: painel da Copa (jogo de hoje, o grupo, Convocação, "Grupos e chaveamento") e o Avançar de
sempre. Espectador (ou técnico eliminado): uma fase por toque (`avancarNaCopa`), zebra da fase, chaveamento das quartas à
final, "Pular para o campeão"; antes da final, "Assistir à final ao vivo" (`modoCopa.assistir`: a final sai da simulação
rápida e ganha estatísticas e campo 2D; AoVivo sem Substituir nem Tática) ou "Ver o resultado". Campeã com os prêmios
(`premiosDaCopa`: artilheiro, melhor jogador, melhor goleiro, zebra) e "Continuar a temporada" (`modoCopa.fim`). Quem
passa da Copa sem entrar (simulando) não vê a tela depois. **Convocação final de 26 (12/nov/2026, R131–R132):** no dia da
convocação (10 dias antes da abertura, `atualizarConcentracoes`, `EstadoCompeticaoSelecoes.listasFinais`) as 48 anunciam a
lista final (`convocarAutomatico(..., copa)`, `CONVOCACAO_COPA`: 3 goleiros, 4 laterais, 5 zagueiros, 8 meias e 6 atacantes;
`CONVOCADOS_NA_COPA`); a do técnico sai pelo auxiliar, com mensagem, e ele muda na Convocação até a concentração (3 dias
antes da estreia; a tela pede no máximo 26 e avisa com menos de 3 goleiros). Concentrada para a Copa, a lista fica fechada
(`listaDaCopaFechada`, `confirmarConvocacao` devolve false; a tela desliga os botões); antes da estreia, lesão de mais de 7
dias (`DIAS_PARA_CORTE`) corta o jogador e entra o melhor da posição; depois da estreia ninguém muda (na volta da
concentração entre fases a lista não é refeita). Modo Copa: "Listas dos 26" (`BotaoListas`) mostra os 26 de cada seleção.

**Folha cara (18/nov/2026, R138, `financas.ts`, `mercado.ts`):** pedido "consegui contratar muito jogador a nível acima no
livre, subi para a Série B e meu caixa tá muito alto... a ideia é gerar essa dificuldade"; das 6 ideias ele escolheu 1, 3 e 4.
(1) Encargos: o clube do usuário paga `ENCARGOS_FOLHA` (30%) sobre a folha todo mês ("Encargos sobre a folha", tipo salários);
os do computador não (o mundo fica igual). (3) Luvas: o livre cobra `LUVAS_MESES` (6) salários na assinatura (`luvasDoLivre`).
(4) Limite da diretoria: `motivoDaDiretoria` barra contratar (livre, compra e empréstimo) se a folha com encargos passar de
`LIMITE_FOLHA_RECEITA` (75%) de `receitaDoMes` (patrocínio + TV, as séries com 4 rodadas + bilheteria de 2 jogos em casa com o
público esperado; sem copas) ou, se for maior, `Tecnico.folhaAprovada` (a folha com encargos de quando o técnico chegou, +10%,
`FOLGA_FOLHA_INICIAL`; marcada no jogo novo e em `assumirClube`; save antigo marca na primeira consulta): sem isso o Flamengo e
outros grandes, com folha acima da receita do mês, não contratariam ninguém. O R39 busca o goleiro emprestado na Série C. O Confiança no começo arrecada ~865 mil/mês e tinha folha de ~330 mil: agora traz 1 ou 2 livres
bons. Não escolhidas (podem vir depois): bicho por vitória, dívida com juros, prêmios das copas menores para os pequenos.

**Princípio do jogo (19/nov/2026, "Eu quero criar o jogo com experiência mais real, mas de forma jogável e divertida"):** realismo só até onde o jogo continua jogável e divertido; na dúvida, simplificar e dizer ao usuário o que foi simplificado.

**Plano das temporadas reais no mundo todo (19/nov/2026, só plano, nada mudado no jogo; `docs/PLANO_TEMPORADAS_REAIS.md`):** pedido "Em
relação a data da temporada, a Europa e a América são diferentes" e "monte já no mundo todo... quando eu escolher o europeu, o jogo vai
gerar com a pré-temporada e com a opção de pular para o início da temporada... já vai gerar uma simulação de todas as outras temporadas
que começaram no início do ano... em qualquer região do mundo, em qualquer time que eu escolher". Hoje o jogo tem uma temporada só
(janeiro a dezembro, início sempre em 3/jan/2026). O plano: tabela `CALENDARIO_DO_MUNDO` por país; dois ciclos ("ano" e "agosto", viradas em
dezembro e junho); o jogo começa na pré-temporada do clube escolhido (Brasil 3/jan, Europa ~1º/jul, Austrália ~1º/set) com o botão "Pular para o
início da temporada" e **pré-simulação do mundo** com barra de progresso; 6 etapas (8 a 10 conversas). Esperando o usuário responder as 3
perguntas do fim do documento. As janelas de transferência da Europa (R139) estão ajustadas ao calendário do jogo e passam a ser as reais na
etapa 6.
**Execução (19/nov/2026, decidido pelo usuário: pré-simulação na criação do jogo; amistosos de pré-temporada depois; tabela de
ciclos aprovada; idade em 1º de janeiro para todos). Etapa 1 feita (R140, `src/engine/ciclos.ts`):** `CALENDARIO_DO_MUNDO`
(país → ciclo "ano" | "torneios" | "agosto" | "outubro", pré-temporada, abertura, fim, pausa, em "MM-DD"; `VIRADA_DO_CICLO`),
`cicloDoPais`, `cicloDoClube`, `cicloDaCompeticao`, `rotuloDaTemporada` ("2026/27"), `anoDoCiclo`, `viradaDoCiclo`,
`inicioDaPreTemporada`. `semanaNoJogo` guarda a semana em que a liga começa HOJE (Europa −12, o resto 0) e é o que
`criarTorneios` lê (`semanaDaLigaNoJogo`): mesma impressão digital de uma temporada inteira. Na etapa 2 as ligas passam a
usar abertura e fim reais. Simplificação: o Caribe (fora a Rep. Dominicana) fica no ano civil.
**Etapa 2a feita (R141):** as ligas de fora saem de `datasDaLiga` (torneios.ts: domingos da abertura ao fim, espalhados, fora da
pausa, das datas FIFA, da janela da Copa e dos dias em que um clube da liga já joga; quartas se faltar). `semanaNoJogo` saiu.
Ligas que cruzam o ano (`ligaCruzaOAno`, ciclo agosto/outubro): `EstadoTorneio.inicio` = ano em que começaram; a virada de
dezembro as guarda (`criarTorneios` sem `so` mantém as em andamento; `criarTemporada` mantém os jogos delas;
`torneiosEncerrados` não as conta); o `avancar` com a temporada encerrada joga antes os jogos que faltam antes da temporada
nova (`inicioDaProximaTemporada`, temporada.ts) e só então devolve `fim-dos-jogos`/vira. Em 1º de julho (`processarDias`),
`viradaDasLigas`: tabela final em `EstadoJogo.ultimaTabela` (as vagas das copas da virada de dezembro saem dela, ou da 2025/26 de
verdade, em `ordemDaLiga` de copas.ts), campeão no `historico` da temporada em que começou, `trocarDivisoes` e a temporada
nova (`criarTorneios` com `so`). México e América Central: uma liga no ano com pausa de junho a julho (os dois torneios ficam
para depois). Jogadores, contratos e técnico ainda viram só em dezembro (etapa 2b e 5). Próximo: etapa 2b (jogadores e
contratos por ciclo).
**Etapa 2b feita (R142):** `temporadaDoClube` (contratos.ts: ano civil, ou o ano em que a temporada de agosto a maio começou) manda em
`ultimoAno`, `contratoNovo`, `renovarContrato`, `avisarContratos` (1º/set no ano civil, 1º/mar na Europa), nos empréstimos (`ate`
pela temporada do clube dono) e no rótulo da tela ("Contrato até 2026/27"). `virarJogadores` (temporada.ts) é a virada dos jogadores
por ciclo: em 31/12 (`encerrarTemporada`) para clubes "ano"/"torneios", livres e quem joga fora; em 1º de julho
(`virarJogadoresDoCiclo`, chamada em `processarDias` antes de `viradaDasLigas`) para "agosto"/"outubro": evolução, aposentadoria,
empréstimos, contratos, base, elenco mínimo, excedentes e livres. A idade sobe uma vez por ano para todos, só em dezembro
(`evoluir(rng, j, false)` não envelhece). `Jogador.evoluiuEm`: quem mudou de ciclo não evolui de novo em menos de 270 dias.
Save antigo: a Europa evolui mais uma vez em julho (aceito). **Etapa 2c feita (R143):** México e América Central (ciclo "torneios", divisões em turno e returno com 6+ rodadas): `EstadoTorneio.rodadasPorTurno`
e `turnos` ({nome "Clausura"|"Apertura", campeao, vice}); `criarTorneios` marca o Clausura de 10/jan a 24/mai e o Apertura de 11/jul a
13/dez (`datasDaLiga` com `janela`); `tabelaDoTurno`; `avancarTorneios` grava cada campeão (`fasesCompletas` ganhou a chave
`L-MX|liga|1`/`2`); histórico com `turnos`. Sem liguilha. Tela: Tabelas com Ano todo/Clausura/Apertura.
**Etapa 3 feita (R144):** `dataDeInicioDoClube` (jogo.ts, pela tabela de ciclos), `preSimularMundo(estado, ate)` (gerador que devolve a fração
0–1 a cada dia de jogos; `prepararMundoAte` roda de uma vez) e `emPreTemporada` (nenhum jogo do clube nos últimos 30 dias e o próximo a 4+
dias; o botão do painel mostra "Pular para o início da temporada", que é o Avançar). `novoJogo` continua montando o mundo em 3/jan e é a
tela `NovoJogo.tsx` que roda o gerador em pedaços de 40 ms com "Preparando o mundo…" e a barra; a pré-simulação devolve o caixa, o extrato,
a confiança e a reputação do clube do usuário e apaga as mensagens dela, e põe `Tecnico.desde` no dia de início. `competicoesDoUsuario` só
inclui Séries A a C e a Copa do Brasil para quem treina clube do Brasil. Testes de tela: `playwright.config.ts` com 120 s por teste e
`pularTutorial` esperando até 100 s (a pré-simulação de um clube da Europa leva de 15 s a ~1 min). As copas da UEFA ainda vão de janeiro
a maio (etapa 4): o clube europeu pode ter jogado a de 2026 na pré-simulação com escalação automática. **Etapa 4 feita (R145; saiu junto com a 3 para o R98 e o R107 manterem a conferência inteira):** `cicloDaCopa`/`cicloDaCopaId`/`competicaoCruzaOAno`
(copas.ts: UEFA, AFC, CAF e as copas nacionais e supercopas da Europa são "agosto"; as da América e o Mundial, o ano civil). As copas de
agosto a maio usam semanas contadas do 1º sábado de abril do ano em que começam (`EstadoCopaClubes.inicio`; `iniciarFase` e `escolherData`
usam esse ano, não `estado.temporada`): Liga dos Campeões playoff 19–20, grupos [23,25,28,30,33,35], oitavas [45,47], quartas [53,54],
semi [57,58], final 60; Liga Europa e Conference grupos iguais, quartas [46,48], semi [55,56], final 59; Ásia e África grupos iguais,
quartas [46,48], semi [53,55], final 58; copas nacionais da Europa `SEMANAS_EUROPA` [24,29,34,38,49,59]; supercopas na semana 19; Supercopa
da UEFA na 20. `criarCopasDeClubes(estado, vagas, parte)` e `vagasDasCopas(estado, parte)` têm "ano" (virada de dezembro), "agosto" (1º de
julho, `viradaDasCopasDoCiclo`) e "todas" (jogo novo); `criarTemporada` mantém as copas de agosto a maio em andamento e os jogos delas;
`copasEncerradas`/`temporadaEncerrada` não as contam. `EstadoJogo.ultimosCampeoes` guarda o último campeão de cada copa de agosto a maio
(o Mundial de Clubes de janeiro usa); o histórico da temporada em que a copa começou recebe o campeão em 1º de julho. Save sem copas: a
temporada seguinte de agosto a maio as cria (só quando as ligas da Europa viram em 1º de julho). `avancar`: com a temporada já encerrada ao
tocar no botão, os jogos que sobram são simulados e a virada vem no mesmo toque (`jaEncerrada`). As seleções não mudaram (o calendário
internacional já é do ano civil).
**Etapa 5 feita (R146):** `temporadaDoUsuarioEncerrada` (jogo.ts) manda no botão "Encerrar a temporada" (Painel e `avancarJogo`): só o clube do ano civil. Para o
clube de agosto a maio, `encerrarTemporada` (dezembro) pula o técnico (`usuarioDoAno`: confiança, reputação, demissão, convites, objetivo e as
mensagens dele; o histórico fica com `tecnico.emAndamento`), e o `avancar` vira o mundo sozinho (sem `nova-temporada`). Em 1º de julho,
`processarDias`: `capturarResultadoDoTecnico` (antes de as ligas virarem) e `fecharTemporadaDoTecnico` (depois: acesso/queda pelo nível da liga,
confiança, reputação com as copas, demissão ou convites, `definirObjetivo`, mensagens "Fim da temporada 2026/27" e "Objetivo para 2027/28",
`EstadoJogo.fimDeTemporadaPendente`, que faz o próximo `avancar` devolver `nova-temporada`). Convite de clube de outro ciclo: o técnico chega
no meio da temporada do clube novo (não esperei a pré-temporada).
**Etapa 6 (R147, R148):** `regras.ts` — janelas por ciclo (`JANELAS_DE_AGOSTO`: 1º/jul–31/ago e janeiro; `JANELAS_DE_OUTUBRO`: jul–set e janeiro; o ano civil
não muda). `acertarCiclos` (jogo.ts, chamada em `migrar`): ligas e copas de agosto a maio de um save antigo ganham `inicio` e a liga que já
acabou grava `ultimaTabela`. Falta: medir o desempenho (`npm run sim`, jogo novo na Europa no iPhone) e ajustar o equilíbrio se precisar.

**Ajustes para depois (segunda lista à mão do usuário, 17/nov/2026, "Guarde isso para depois"):** não começar sem ele
pedir. (1) e (2) feitos em 18/nov (folha cara, acima). (3) Ficar mais
difícil outros clubes chamarem o técnico (convites, `CONVITES` em constantes.ts e `carreira.ts`).

**Guardado para fazer no futuro (18/nov/2026, "Coisas para guardar para a gente fazer futuramente"; não começar sem ele pedir):**
(1) **Disputa de pênaltis do usuário: feito em 6/dez/2026 (R165), ver acima.** Texto original: num jogo de mata-mata ou final que empatou e foi aos pênaltis, o usuário escolhe quem
bate e a ordem das cobranças (hoje `cobradores` em `partida.ts` ordena sozinho, só com o `Clube.batedor` na frente) e vê as
cobranças uma a uma, com dramatização (placar da disputa, a bola, comemoração e lamento; ligar com os sons e o campo 2D).
(2) e (3) **feitos em 19/nov/2026 (R139, `src/engine/regras.ts`, pesquisa em `docs/PESQUISA_JANELAS_E_ESTRANGEIROS.md`):** `JANELAS` por país/região (Brasil e América do Sul jan–mar e jul–2/set; Europa, África e Oceania jan–25/mar e 15/jun–15/jul, ajustadas ao calendário do jogo; México, América Central e Caribe jun–ago e dez–jan; MLS fev–abr e jul–ago); fora da janela `fazerOferta` e `motivoParaNaoPegar` recusam (livre assina sempre); `LIMITE_ESTRANGEIROS` no elenco (Espanha e França contam só os de fora da UE), para o usuário e para o mercado do computador (que já só roda em julho e na pré-temporada); limite em campo e a regra italiana (2 de fora da UE por janela) ficaram de fora. Mercado com `SeloDaJanela`. Os testes que pegam emprestado no fim da temporada usam uma data com a janela aberta. Texto original: (2) **Janela de transferências:** hoje o mercado funciona o ano todo; passar a ter janelas parecidas com as do mundo real. Antes,
pesquisar quantas janelas há em cada região do mundo e como funcionam (datas de abertura e fechamento, duração, janela extra,
empréstimos e livres fora da janela): Brasil, América do Sul, Concacaf, Europa (por liga), Ásia, África e Oceania. O pedido da
pesquisa faz parte desta tarefa; fazer quando ele pedir (pergunta, Sonnet médio basta; a mudança no jogo, Opus alto).
(3) **Limite de jogadores estrangeiros (pedido de 18/nov/2026: "igual à realidade"):** cada país tem uma regra de quantos
estrangeiros um clube pode ter no elenco ou em campo; pesquisar a regra de cada país (e das copas continentais) e aplicar no
mercado e na escalação (hoje não há limite). Pesquisar junto com as janelas de transferência (item 2).

**Ajustes para mais tarde (lista à mão do usuário, 10/nov/2026, "Ajuste pra mais tarde"):** guardados, não começar sem
ele pedir. (1) Terminar as seleções para a Copa do Mundo: feito em nov/2026 (abaixo).
(2) a (5) feitos em 12/nov/2026 ("Pode aplicar o 4,5,6,7"): **partidas mais lentas** (R128: `INTERVALO_MS` em AoVivo.tsx,
1x 1,3 s e 2x 650 ms por minuto; eram 700 e 340), **troca manual do machucado** (R129: `PartidaViva.lesaoNoMeuTime`, o
auxiliar põe um reserva como antes e a tela para com `FolhaDaLesao` para o usuário manter ou trocar por outro do banco,
`trocarQuemEntrou`, sem gastar outra substituição; o motor e o sorteio não mudam), **menos zebras** (R126: `EXPOENTE_DISPUTA`
3,8, `EXPOENTE_POSSE` 5 no lance do minuto, `MANDO` { ataque 1,05, meio 1,03, defesa 1,035 }, `RAPIDA.inclinacao` 0,05; por
diferença de força 8–15: o forte vence 80% (era 62%), 16–23: 93% (era 80%), 24+: 96–98%, empates de 15% a 2–6%) e **evolução
dos jovens mais lenta** (R127: `evoluir` em temporada.ts, até 21 anos +0 a +4 por temporada, 22–25 anos +0 a +3, acima de 80
de força o ganho cai; potencial dos jovens criados `margem` 4–20; um 70 de 18 anos chega a ~80 em 5 anos, antes ~90). Um item riscado no papel ("Mercado de clubes"?) ficou de fora.

## Regras fixas do jogo

- **Tamanho e peso (pedido do usuário, nov/2026):** "Quero que não se preocupe com isso agora, vamos construir da maneira
  que ele seja completo, se futuramente ele ficar lento ou pesado iremos ajustar isso, mas tenho iphone 15 e com memória,
  então o momento não é pra se preocupar em limitar o jogo, lógico que podemos otimizar, mas de uma maneira que não afete
  a funcionalidade do jogo". Construir completo; otimizar só sem tirar nada do jogo.

- **Fonte dos escudos (nov/2026):** "Não usaremos mais a manus pra isso". Os escudos agora vêm do Claude no Chrome do
  computador do usuário, por busca rápida no Google Imagens (comando com a lista e o nome do arquivo de cada clube; sem
  entrar nos sites dos clubes); a conferência é feita aqui, na prancha. Não sugerir a Manus.
- **Escudos que chegam (pedido do usuário, nov/2026):** "Assim que receber os escudos e verificar se estão corretos já va
  colocando no jogo": a cada pacote, conferir na prancha, preparar (`preparar.py --quantizar`), atualizar a lista
  (`tools/times/lista.py`), verificar e publicar sem esperar outra ordem; os errados ficam de fora e ele é avisado.

- **Não extrair nada do Brasfoot** (arquivos, APK, listas de jogadores, imagens). O usuário pediu e foi recusado; ele aceitou.
- **Escudos: os que o usuário mandou** (out/2026). Antes a regra era não usar escudos oficiais; ele mandou uma prancha
  com os oficiais e decidiu: "Não, quero que use os escudos que mandei agora. O app é particular, uso individual. Use os escudos que mandei, é uma ordem". Foi avisado de que o site e o
  repositório são públicos e os escudos são marcas dos clubes (se vier reclamação, o GitHub pode pedir para tirar; aí
  volta o escudo desenhado). Os 156 ficam em `public/escudos/<id>.png` (`tools/escudos/recortar.py` recorta a prancha;
  a prancha não vai para o git). Em nov/2026 os 20 da Série A foram trocados por imagens maiores (`escudos_serie_a_2026.zip`, do
  Google Imagens; 128 px em vez dos ~79 do recorte; fonte no mesmo CSV): Santos sem a coroa, Vitória sem a estrela e Mirassol
  e Palmeiras com a estrela da versão oficial. Em nov/2026 ele mandou os 276 dos times novos (`escudos-novos-276.zip`: um PNG por
  clube com o nome da lista, a prancha e o manifesto com a fonte de cada um, guardado em
  `docs/ESCUDOS_TIMES_NOVOS_FONTES.csv`; o zip e a prancha ficam fora do git): `tools/escudos/preparar.py` converte para
  sRGB, deixa transparente o fundo liso claro, corta a margem e reduz para 128 px e 256 cores (18 MB → 1,25 MB, iguais na
  tela); Galo Maringá, Maranguape e São Raimundo-PA ficam com o fundo branco (`MANTER_FUNDO`: o branco de dentro encosta
  na borda). Com a correção das listas dos campeonatos (R74) entraram o Real Oruro e o Anzoátegui, e ele mandou os dois
  escudos (`escudos-faltantes-2.zip`, FootyLogos, fonte no mesmo CSV); depois, os 148 da segunda divisão da América do Sul
(`escudos-novos-148.zip`, montado pela IA da Manus). Todo clube do jogo tem escudo (582 arquivos: os 14
  clubes que saíram das listas continuam nos saves antigos; R73 confere os arquivos e as tabelas, também sem internet). `Escudo` usa: o importado no aparelho (Configurações → Escudos, `src/save/escudos.ts`)
  > o do jogo > o desenhado com as cores e a sigla (só se a imagem não carregar). Clube novo sem imagem: desenhado.
- As fichas dos clubes vêm do remake MIT denisvick-dev/brasfoot (aviso de licença em `data/brasil-2026/LEIAME.md`).
- Saves antigos precisam continuar abrindo: campo novo em `EstadoJogo` deve ser opcional ou ganhar correção em
  `repararEstado` (`src/engine/checagem.ts`). O usuário já tem um jogo em andamento no iPhone.

## Como trabalhar

```bash
npm install
npm run verificar   # tudo o que tem de passar antes de cada envio (os quatro abaixo, na ordem)
npm test            # testes do motor (vitest, src/engine/testes/: um arquivo por assunto, em paralelo)
npm run build       # verificação de tipos (tsc) + site em dist/
npm run test:e2e    # testes de ponta a ponta com tela de iPhone (Playwright, pasta tests/; precisa do build)
npm run sim         # simula temporadas; use depois de mexer em constantes.ts
npm run capturas    # captura cada tela jogando (tools/e2e/capturas/, fora do git; precisa do vite preview na 4173)
```

Testar o site publicado: `BASE_URL=https://vinicius-leon10.github.io/Proffut/ npm run test:e2e` (daqui não dá: a rede
bloqueia `*.github.io`; o workflow "Checagem do site" faz isso aos domingos às 22h, e pode ser disparado à mão).
Resultado dos testes em `tests/resultado/` (fora do git): `resumo.md`, relatório HTML e, quando falha, captura e gravação.

**Workflows:** `ci.yml` "Testes" (todo push e PR), `pages.yml` (main: testa e publica na `gh-pages`),
`checagem-diaria.yml` "Checagem do site" (domingo 22h de Maceió, no site publicado; imagens da gh-pages, R163), `testes-da-semana.yml` "Testes completos da semana" (domingo 22h, tudo na `main`). Use as ferramentas MCP do GitHub para ver execuções e
logs (não há `gh` neste ambiente).

**Limites do ambiente:** a rede bloqueia `pt.wikipedia.org`, `en.wikipedia.org`, Wikidata, Cartola e `*.github.io`;
o GitHub (git, raw) funciona. Playwright 1.63 já vem com o Chromium (`/opt/pw-browsers`): `playwright` e
`@playwright/test` ficam fixos em 1.63.0 para bater com ele.

## Mapa do código

| Onde | O quê |
|---|---|
| `src/engine/` | Regras em TypeScript puro, sem interface. Tudo aleatório usa `rngPara(semente, chave)` (`rng.ts`): mesma semente, mesmo resultado |
| `tipos.ts` | Modelo de dados (`EstadoJogo`, `Clube`, `Jogador`, `Partida`...) |
| `constantes.ts` | Todos os números de equilíbrio. Mexeu? Rode `npm run sim` (`ESTATISTICAS` e `AVISO_PRESSAO` só mudam o que a tela mostra) |
| `artigos.ts` | Artigo do clube nos textos: `comArtigo("do", clube)` dá "do Flamengo" ou "da Chapecoense"; `concorda` para campeão/campeã. A lista `CLUBES_FEMININOS` vai pelo id |
| `gerador.ts`, `nomes.ts` | `elencoReal` (elencos de `jogadores.json`), jogadores gerados (base, livres, quem completa elenco), salário (`salarioBase`), valor de mercado |
| `forca.ts` | Força efetiva: força × posição × energia × características |
| `partida.ts` | Simulação minuto a minuto; disputa = a^k/(a^k+b^k), k = `EXPOENTE_DISPUTA`. Estatísticas da partida do usuário (`estatisticasDoMinuto`, `posseDeBola`, `cartoes`, `pressaoRecente`, `sobPressao`) |
| `calendario.ts`, `competicoes.ts` | Tabelas, turno/returno com mando equilibrado, playoff da B, quadrangulares e final da C |
| `copa.ts` | Copa do Brasil: participantes, sorteio por potes, jogos, quem passa, premiação, textos do confronto |
| `copas.ts` | Copas de clubes da América (Libertadores, Sul-Americana, Recopa, Supercopa, Nordeste, Verde, Sul-Sudeste, Concacaf, copas nacionais): fases, grupos, mata-mata, datas, transferências entre copas, prêmios, quem joga no ano seguinte (`vagasDasCopas`) |
| `selecoes.ts` | Seleções: dados das 51, base de fora, convocação, concentração nas datas FIFA, Eliminatórias, Copa América, Copa Ouro, amistosos, ranking Elo, convites e técnico de seleção |
| `torneios.ts` | Série D, estaduais e ligas de fora (primeira e segunda divisão): participantes, jogos, grupos, mata-mata, campeões, acesso e queda entre as divisões de fora (`trocarDivisoes`), `competicoesDoUsuario`, `inicioDoAno` |
| `financas.ts`, `estadio.ts` | Bilheteria, TV, patrocínio, salários; obras de ampliação e modernização |
| `mercado.ts`, `mensagens.ts`, `diretoria.ts` | Compra e venda, propostas (e "Pedir mais": `pedirMais`, `limiteDaProposta`), caixa de mensagens, objetivo e confiança |
| `carreira.ts` | Reputação do técnico, cargo em risco, demissão e propostas de emprego, convites de clubes maiores, `assumirClube` |
| `contratos.ts` | Fim de contrato, renovação (pedido do jogador), contrato de reforço, aviso de setembro e o que acaba na virada |
| `emprestimos.ts` | Emprestar até o fim da temporada (quem aceita), pegar emprestado (taxa), volta na virada |
| `notas.ts` | Nota de cada jogador na partida (ao vivo e no fim), melhor em campo, nota média |
| `campo.ts` | Campo 2D da partida do usuário: o lance de cada minuto (bola, caminho, sombra, rótulo), com sorteio próprio |
| `trofeus.ts` | Sala de troféus: recordes de cada clube (jogo a jogo), títulos do clube e carreira do técnico (do histórico) |
| `temporada.ts` | Virada: acesso/rebaixamento, idade, evolução, aposentadoria, base, Série D (`serie-d-reserva.json`) |
| `jogo.ts` | Orquestra: `novoJogo`, `avancar`, `prepararJogos`/`concluirJogos`, `provavelTime` (escalação do computador sem mudar o jogo), propostas de emprego, obras do dia |
| `checagem.ts` | `checarEstado`, `repararEstado`, `testarPartida` (roda sozinha ao abrir um jogo) |
| `testes/` | Testes do motor, um arquivo por assunto (`01-calendario.test.ts` a `41-...`), rodando em paralelo; no GitHub em 3 partes |
| `src/save/` | `salvamento.ts`: IndexedDB (`proffut`/`saves`, chaves `jogo:auto`, `resumo:auto`...), exportar/importar `.json`. `aparelho.ts`: checagem do aparelho. `escudos.ts`: escudos importados pelo usuário, que trocam os do jogo só no aparelho (chave `escudos`, id do clube → imagem) |
| `src/ui/` | React + Zustand. `store.ts` (estado, telas sobrepostas, salvamento 400 ms após cada mudança), `acoes.ts`, `componentes.tsx`, `estilo.css` (visual "opção 3": tokens no `:root`), `sons.ts` (apito, torcida, narrador), `telas/*.tsx` |
| `tests/` | Testes de ponta a ponta R01…: `*.spec.ts`, passos comuns em `ajuda.ts`, relatório em português em `resumo.ts`, lista em `README.md` |
| `public/escudos/` | Os 1008 escudos dos clubes (`<id>.png`): 156 recortados da prancha que o usuário mandou e 628 dos pacotes dos times novos (`tools/escudos/preparar.py`); ficam fora da fila do service worker, num cache só deles (`guardarEscudos`), para jogar sem internet |
| `data/brasil-2026/` | `clubes.json` (60), `serie-d-reserva.json` (96), `competicoes.json`, `jogadores.json` (elencos reais, gerado por `tools/elencos`), `LEIAME.md` (fontes e licenças) |
| `tools/` | `times/` (times novos: `wikipedia.py` é o robô da Wikipédia e do Wikidata, `montar.ts` monta clubes e elencos, `wiki.ts` lê fichas e elencos das páginas), `sim/` (calibragem), `e2e/` (capturas de tela), `icones/`, `dados/` (scripts Python dos clubes), `elencos/` (robô dos elencos: `montar.ts` monta `jogadores.json`, `sumulas.ts` lê as súmulas, `fontes-clubes.ts` diz como cada fonte chama os clubes, scripts Python do workflow), `escudos/` (`recortar.py`: prancha de escudos → `public/escudos/<id>.png`, ou um pacote `.json` para importar), `copas/` (`montar.ts`: quem joga cada copa em 2026), `selecoes/` (`montar.ts`: as convocações das 51 seleções) |

## Calibragem atual (`npm run sim`)

~2,3 gols por jogo, mandante vence 42–45%, empates 25–29%, correlação força × pontos 0,57–0,79, nenhum clube no vermelho
(nov/2026, com menos zebras, R126: Série A 2,45 gols, mandante 44%, empates 22%, correlação 0,83, o mais forte termina em
média em 1,7º; Série C 2,1 gols, 2 de 120 clubes da C com caixa pouco abaixo de zero; zebras na Copa 24%)
(conferido de novo com os elencos reais, com a Copa e, em nov/2026, com os estaduais, a Série D e as ligas de fora; a Série
C fica no limite: mandante ~40–43%, empates ~28–31%). 3 temporadas × 2 sementes levam ~80 s.
Copa do Brasil no `npm run sim`: campeão quase sempre da Série A, ~30% de zebras por confronto, ~20% dos jogos nos
pênaltis, campeão leva ~47 mi somando as fases. Save com ~2,5 MB (elencos da Série D na Copa).
Obras do estádio se pagam em 3 a 4 temporadas.

## Armadilhas já resolvidas (não desfazer)

- **iPhone:** telas usam `100dvh` (não `100vh`); `html, body` com `overflow: hidden` e a rolagem fica em `.conteudo`;
  folhas com `max-height: 88dvh`; respiro no fim de `.tela-cheia .conteudo`; `flex-shrink: 0` nos filhos de `.conteudo`.
  Avisos (toast) logo abaixo do topo, nunca por cima dele. Os testes R08–R11 e R15 protegem isso. Aviso que não vem de
  um toque (o "Jogo guardado no aparelho" do service worker) usa `avisarDepois` (`store.ts`): espera a tela aberta por
  cima, as folhas abertas (`folhasAbertas`, contadas pela `Folha`; o tutorial é uma) e o aviso que já está na tela
  (o do placar) acabarem, e sai da frente quando uma folha abre; senão cobre o Continuar dos resultados do dia e o
  Fechar das fichas, ou toma o lugar do aviso do placar (R44).
- **Folhas (`Folha` em `componentes.tsx`) vão direto no `<body>` (portal).** Dentro de uma área com rolagem o
  Safari do iPhone as desenha por baixo da barra de abas (WebKit 261302), mesmo com z-index maior. O Chromium
  não faz isso; por isso `tests/ajuda.ts` força essas camadas em todos os testes (R16, R17).
- **Altura da tela:** use sempre `var(--altura)`, nunca `100vh`/`100dvh` direto. No modo app do iPhone o
  Safari informa a altura sem a barra de status; `src/ui/telaInteira.ts` mede a tela e põe `--altura-app` (R18).
- Não usar `-webkit-overflow-scrolling` (inútil desde o iOS 13 e piora as camadas).
- Seletor de arquivo do iOS: o `<input type="file">` de importar não tem `accept` (com ele o iPhone esconde o `.json`).
- Testes: botões com `exact: true` ("Voltar", "Continuar"), títulos por `getByRole("heading")`, buscas dentro de
  `.tela-cheia` ou do `dialog`; para esperar o salvamento use `esperarSalvar` (não `waitForTimeout`). Para conferir
  uma mudança depois de recarregar, `esperarNoSave` (espera a mudança no save): `esperarSalvar` com um salvamento de
  antes no meio (o de abrir a partida) recarregava sem ela (R48 falhava 1 vez em 12). Compare nomes exatos
  (`allTextContents`), não pedaço de texto ("Pedro" está em "João Pedro"). Teste que joga a partida: a substituição
  automática de quem se machuca chama qualquer reserva, até o do meu time; antes de dizer que alguém não jogou, veja na
  narração se ele entrou ("Substituição: entra Fulano,", `entrouNoJogo` no R52).
- Esperar o save logo depois do jogo novo: `esperarSalvar(page, inicio)` com a hora de antes do `novoJogo`, nunca "os
  últimos 5 s" (`agora(page) - 5_000`): com o save de 20 MB, numa máquina lenta o `pularTutorial` termina com o save já
  mais velho que isso e a espera não acaba (R20 falhou na publicação, nov/2026).
- O save (`salvar` em `salvamento.ts`) marca no resumo a hora do jogo guardado (antes de gravar) e grava o jogo e o
  resumo juntos (`setMany`). Com a hora do fim da gravação, o save grande dos times novos (6 a 10 MB) fazia o
  salvamento de quando o jogo abre parecer mais novo do que a partida: o `esperarSalvar` do R07 aceitava esse e
  recarregava antes da hora (falhou no GitHub, nov/2026). R71 simula o aparelho lento para gravar (`gravacaoLenta`).
- **Escudos fora da fila do service worker** (nov/2026): o Workbox guarda os arquivos do app um por vez; com os 434
  escudos na fila, a versão nova levava quase um minuto para ficar pronta no site publicado (a checagem diária falhou no
  R44, que espera o service worker). Agora `globIgnores` tira `escudos/` da fila (fica só o app, 16 arquivos), o escudo
  que aparece na tela é guardado na hora (`runtimeCaching` CacheFirst no cache `escudos-<hash do conteúdo>`, nome
  calculado no `vite.config.ts`) e, com o service worker pronto, `guardarEscudos` (`src/ui/guardarEscudos.ts`, em
  `main.tsx`) manda a lista para ele: `public/guardar-escudos.js` (no `importScripts` do sw.js) baixa os que faltam, 8 ao
  mesmo tempo, fora da tela, e apaga caches de escudos antigos. Escudo novo não precisa de mais nada. R76. Testes com
  `page.clock`: pausar o relógio antes do apito (`pauseAt` antes de "Começar o jogo"); deixar a partida correr em tempo
  real até a contagem fazia o R60 chegar ao gol antes dela quando a máquina ficava mais lenta (e o R25 contar o apito de um
  pênalti logo no começo como o do início, nov/2026).
- GitHub Actions: usar `actions/*@v7` e Node 22 (Node 20 foi removido do Actions).
- **Virada só no botão:** o `avancar` faz a virada apenas quando é chamado com a temporada já encerrada (o botão
  "Encerrar a temporada", que pergunta antes quem sai de graça). Se ele mesmo joga os últimos jogos do ano (todos de fora
  do Brasil), devolve `fim-dos-jogos` e para (R79). Laço que simula temporadas: trate `fim-dos-jogos` como "acabou o ano".
- **Nada de `elencoDe` nem de `estado.partidas.filter` dentro de laço grande:** eles varrem os ~70 mil jogadores e os
  ~15 mil jogos do ano (nov/2026: torneios e copas faziam isso todo dia, um por um). Para muitos clubes ou muitas perguntas,
  monte os elencos (ou as contagens) uma vez, como `concluirJogos` e `transferenciasDaIa` fazem.
- Ao rodar comandos, não use `pkill` genérico (já derrubou o próprio terminal). Nem `pgrep -f "<texto>"` seguido
  de `kill`: o próprio terminal tem o texto na linha de comando. Guarde o PID ao abrir o processo (`$!`).
- `esperarInteiroNaTela` rola o elemento até o meio da área com rolagem: com o topo de altura fracionada, parar na
  beirada deixava 0,4 px de fora (rolagem em pixels inteiros) sem esconder nada.
- Visual claro: nunca usar `--dourado`/`--esmeralda` como cor de texto sobre fundo claro (some); o R31 confere as
  cores principais e o contraste. Não declarar a página clara (`color-scheme: light` no `:root` ou fundo claro no
  `html`/`body`): no iPhone a hora fica preta e uma névoa branca cobre o topo (R32); tela nova pinta o próprio fundo.
- Texto com nome de clube: nunca "o ${clube.nome}" fixo; use `comArtigo` e `concorda` (`artigos.ts`): Chapecoense,
  Ponte Preta, Ferroviária, Inter de Limeira, Portuguesa, Tuna Luso, Aparecidense e Juazeirense são "a" (R26).
  Nome de estádio vai sem artigo ("Arena Condá agora tem...").
