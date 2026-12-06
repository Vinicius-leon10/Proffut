# Fundos das copas: prompts para a Manus

Dez imagens de fundo, uma para cada copa que já tem visual próprio no jogo (`src/ui/temasDasCopas.ts`, R162). A ideia é
usá-las no dia do jogo daquela copa, como a imagem do estádio ao amanhecer da abertura
(`public/abertura/estadio-amanhecer.webp`).

## Por que estas 10

São as copas que já mudam a cor da tela no dia do jogo. Ficaram de fora:

- **Estaduais:** por decisão sua, eles ficam com o visual normal.
- **Copa do Mundo:** tem o Modo Copa, com tela própria.

As outras 13 com tema vão num segundo lote, no fim deste arquivo.

## Como mandar

1. Anexe na Manus a imagem da abertura (`estadio-amanhecer`) como **referência de estilo**.
2. Cole a mensagem do fim deste arquivo, que já tem o bloco comum e os 10 prompts.
3. Peça os arquivos com o nome do código de cada copa: `CB.png`, `K-LIB.png` e assim por diante. É o mesmo nome dos
   símbolos (`public/ligas`), assim o jogo acha cada imagem sem eu precisar renomear.

## O que torna as 10 parecidas com a abertura

A imagem da abertura é uma pintura no estilo de anime, com céu pintado e nuvens com luz nas bordas. O estádio está vazio,
e a vista é do centro do gramado, ao nível do chão, com a linha do meio indo até o gol. Cada parte ocupa uma faixa da
imagem:

| Faixa da imagem | O que tem |
|---|---|
| Metade de cima | Céu |
| Meio | Arquibancada, refletores e um gol |
| Parte de baixo (~40%) | Gramado listrado |

O jogo escurece a parte de baixo com um degradê e põe os botões ali. Por isso as 10 mantêm **o mesmo enquadramento** e
mudam só o que dá o clima de cada copa: a hora do dia, o tempo, a luz, as cores e os enfeites (bandeirões, fumaça, papel
picado). Assim a tela continua igual e só o "clima" troca.

Regras que valem para todas:

- **Sem texto, sem logos e sem taças que imitem as de verdade.** O site é público, e os símbolos das ligas são marcas. Já
  usamos os símbolos pequenos e não precisamos de mais.
- **Sem gente visível.** Uma torcida pintada de longe sai com rostos estranhos. As arquibancadas ficam vazias e o clima
  vem das luzes, da fumaça e dos bandeirões.
- **Cores puxadas do tema da copa no jogo**, para a imagem combinar com os botões daquele dia (as cores estão em cada
  item).

## Os 10 prompts

### 1. Copa do Brasil (`CB`)

Cores do jogo: azul-royal `#0b2177`, dourado `#fcb40c` e verde `#0c9c3c`. Clima: noite de mata-mata, com o estádio
"preparado para a decisão".

```
Night version: deep royal blue night sky with scattered stars and soft violet clouds lit from below, floodlights on and glowing warm gold, thin haze over the pitch catching the light, long green and gold fabric banners hanging from the stand roof, a few golden paper confetti pieces resting on the grass, decisive knockout-night mood.
```

### 2. Copa do Nordeste (`K-NE`)

Cores do jogo: azul-mar `#0c3c6c`, amarelo-sol `#f5b021` e azul-claro `#2a8fd6`. Clima: fim de tarde quente no litoral.

```
Late afternoon by the coast: warm orange and turquoise sky with the sun low on the horizon, tall coconut palm trees instead of the regular trees behind the stands, a hint of blue ocean visible between the stands on the right, small colorful triangular festival flags (bandeirinhas) strung along the stand roof, joyful northeastern Brazil summer mood.
```

### 3. Libertadores (`K-LIB`)

Cores do jogo: preto `#141414`, dourado-velho `#cc9c3c` e marrom `#6c3c24`. Clima: noite de Libertadores, com fumaça e a
cordilheira ao fundo.

```
Dramatic night: almost black sky with a faint golden glow on the horizon, snow-capped Andes mountain silhouettes far behind the stadium instead of trees, thick drifting smoke from flares in amber and dark red rolling over the stands, white paper streamers scattered on the grass near the touchline, floodlights burning warm gold, intense and epic South American mood.
```

### 4. Sul-Americana (`K-SUL`)

Cores do jogo: azul-marinho `#0b1b3f`, prata `#d5dbe5` e azul `#2f6fd6`. Clima: anoitecer frio, com o céu de viagem.

```
Blue hour just after sunset: deep navy sky fading to a thin silver-blue line on the horizon, first stars appearing, cool blue floodlights just switched on, light wind moving long navy and silver banners on the stand roof, a distant airplane trail crossing the sky, calm continental journey mood.
```

### 5. Supercopa do Brasil (`K-SUP`)

Cores do jogo: bronze-escuro `#3a2810`, dourado `#e4b454` e cobre `#cc843c`. Clima: abertura da temporada, final de um
jogo só, com fogos.

```
Season-opening final at dusk: warm copper and bronze sky, golden fireworks bursting high above the stadium, gold sparks drifting down, a long golden carpet line laid along the halfway line toward the camera, floodlights glowing amber, celebratory one-match final mood.
```

### 6. Liga dos Campeões (`K-UCL`)

Cores do jogo: azul-noite `#0c0c54`, ciano `#3ad1ff` e magenta `#e0218a`. Clima: noite europeia de gala, com estrelas.

```
Elegant European night: deep midnight blue sky full of bright stars, a subtle aurora of cyan and magenta light ribbons across the sky, a giant dark blue fabric covering the center circle decorated with a simple pattern of white stars, cool white floodlights, polished modern stadium roof, majestic and prestigious mood.
```

### 7. Liga Europa (`K-UEL`)

Cores do jogo: preto `#1a1a1a`, laranja `#fc6c0c` e ferrugem `#5a2a0a`. Clima: quinta-feira à noite no outono, com
chuva fina.

```
Cold autumn Thursday night: dark charcoal sky with low clouds, light rain falling and shining in the beams of strong orange floodlights, wet grass reflecting the orange light, old European city rooftops and a church spire behind the stands instead of trees, a few orange autumn leaves on the pitch, gritty continental night mood.
```

### 8. Conference League (`K-UECL`)

Cores do jogo: preto `#121212`, verde-neon `#12d13a` e verde-escuro `#0a3d1a`. Clima: estádio menor, noite limpa e
moderna.

```
Clear cool night at a smaller modern stadium: black sky with a soft green glow on the horizon, a thin crescent moon, floodlights casting slightly green-white light, a pine forest silhouette behind the stands, light ground mist over the grass glowing faintly green, fresh and modern underdog mood.
```

### 9. Mundial de Clubes (`K-MUN`)

Cores do jogo: preto `#121212`, dourado `#d4af37` e marfim `#f5f1e6`. Clima: a final do mundo, a mais grandiosa de todas.

```
Grand world final at night: black sky with golden light beams sweeping upward from the stadium roof, ivory and gold fireworks, a large modern stadium roof with a glowing golden rim, golden confetti falling slowly and resting on the grass, a few small flags of many countries hanging along the stand edge, the most luxurious and important night of the year.
```

### 10. Copa América (`S-copa-america`)

Cores do jogo: azul `#0c2484`, vermelho `#fc2424` e azul-claro `#0c6ce4`. Clima: torneio de seleções no verão, num fim
de tarde festivo.

```
Festive summer evening tournament: vivid blue sky turning red and orange at the horizon after sunset, many small national flags of South American and North American countries strung in lines above the stands, red and blue smoke drifting gently from the corners, floodlights just turned on, colorful continental celebration mood.
```

## Mensagem para colar na Manus

```
Create 10 vertical background images for my football manager mobile game. I attached a reference image: all 10 must look like the same artist painted them.

STYLE AND COMPOSITION (same for all 10, copy the reference exactly):
- Anime-style painted background (painterly, soft clouds with light on the edges, rich color, high detail), like the reference.
- Portrait 9:16, 1080 x 1920 pixels, PNG.
- Camera at ground level standing in the center of the pitch, looking straight along the white halfway line toward one goal.
- Top half: sky. Middle: empty stands, roof, two floodlight towers, one goal. Bottom 40%: striped green grass with the halfway line in the center.
- Keep the bottom 40% simple and calm (just grass), because the game puts buttons there.
- Empty stadium: NO people, NO crowd, NO players.
- NO text, NO letters, NO numbers, NO logos, NO club crests, NO real trophies.

Change only the mood of each image, as described below. File name in brackets.

1 [CB.png] Night version: deep royal blue night sky with scattered stars and soft violet clouds lit from below, floodlights on and glowing warm gold, thin haze over the pitch catching the light, long green and gold fabric banners hanging from the stand roof, a few golden paper confetti pieces resting on the grass, decisive knockout-night mood.

2 [K-NE.png] Late afternoon by the coast: warm orange and turquoise sky with the sun low on the horizon, tall coconut palm trees instead of the regular trees behind the stands, a hint of blue ocean visible between the stands on the right, small colorful triangular festival flags strung along the stand roof, joyful northeastern Brazil summer mood.

3 [K-LIB.png] Dramatic night: almost black sky with a faint golden glow on the horizon, snow-capped Andes mountain silhouettes far behind the stadium instead of trees, thick drifting smoke from flares in amber and dark red rolling over the stands, white paper streamers scattered on the grass near the touchline, floodlights burning warm gold, intense and epic South American mood.

4 [K-SUL.png] Blue hour just after sunset: deep navy sky fading to a thin silver-blue line on the horizon, first stars appearing, cool blue floodlights just switched on, light wind moving long navy and silver banners on the stand roof, a distant airplane trail crossing the sky, calm continental journey mood.

5 [K-SUP.png] Season-opening final at dusk: warm copper and bronze sky, golden fireworks bursting high above the stadium, gold sparks drifting down, a long golden carpet line laid along the halfway line toward the camera, floodlights glowing amber, celebratory one-match final mood.

6 [K-UCL.png] Elegant European night: deep midnight blue sky full of bright stars, a subtle aurora of cyan and magenta light ribbons across the sky, a giant dark blue fabric covering the center circle decorated with a simple pattern of white stars, cool white floodlights, polished modern stadium roof, majestic and prestigious mood.

7 [K-UEL.png] Cold autumn Thursday night: dark charcoal sky with low clouds, light rain falling and shining in the beams of strong orange floodlights, wet grass reflecting the orange light, old European city rooftops and a church spire behind the stands instead of trees, a few orange autumn leaves on the pitch, gritty continental night mood.

8 [K-UECL.png] Clear cool night at a smaller modern stadium: black sky with a soft green glow on the horizon, a thin crescent moon, floodlights casting slightly green-white light, a pine forest silhouette behind the stands, light ground mist over the grass glowing faintly green, fresh and modern underdog mood.

9 [K-MUN.png] Grand world final at night: black sky with golden light beams sweeping upward from the stadium roof, ivory and gold fireworks, a large modern stadium roof with a glowing golden rim, golden confetti falling slowly and resting on the grass, a few small flags of many countries hanging along the stand edge, the most luxurious and important night of the year.

10 [S-copa-america.png] Festive summer evening tournament: vivid blue sky turning red and orange at the horizon after sunset, many small national flags of South American and North American countries strung in lines above the stands, red and blue smoke drifting gently from the corners, floodlights just turned on, colorful continental celebration mood.

Deliver the 10 PNG files with exactly these names, in one zip.
```

## Quando as imagens chegarem

Eu confiro cada uma numa prancha. Fica de fora a que tiver:

- texto, letras ou números;
- logo ou taça parecida com a de verdade;
- gente com rosto;
- o enquadramento diferente da abertura;
- botões que não ficariam legíveis na parte de baixo.

As outras eu preparo no tamanho e no peso certos (WebP, como a abertura). Depois a conversa do jogo as coloca no dia do
jogo de cada copa, com teste antes.

## Segundo lote (depois, se você quiser)

As outras 13 copas que já têm tema no jogo:

- Recopa Sul-Americana (`K-REC`)
- Supercopa da UEFA (`K-USC`)
- Copa do Rei (`K-ES`)
- FA Cup (`K-EN`)
- Copa da Itália (`K-IT`)
- Copa da Alemanha (`K-DE`)
- Copa da França (`K-FR`)
- Taça de Portugal (`K-PT`)
- Liga dos Campeões da Ásia (`K-AFC`)
- Liga dos Campeões da África (`K-CAF`)
- Eurocopa (`S-eurocopa`)
- Copa Africana de Nações (`S-copa-africana`)
- Copa da Ásia (`S-copa-da-asia`)
