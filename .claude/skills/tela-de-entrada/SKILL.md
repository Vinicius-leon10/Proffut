---
name: tela-de-entrada
description: "Monta ou refaz a primeira tela de um app (login, entrar, cadastro, criar conta, abertura, boas-vindas, onboarding, splash) para ela parecer feita por um designer e não por uma IA. Corta o que denuncia IA (degradê roxo, 'Bem-vindo de volta! 👋', abas Entrar/Criar conta, campos demais, emoji) e aplica o que funciona: Apple e Google primeiro, e-mail como botão, arte de verdade no fundo, termos em letra pequena e selo do último login. Use SEMPRE que o usuário pedir uma tela de login, cadastro, entrada, abertura ou onboarding de qualquer app, site ou protótipo, ou disser que a tela 'está com cara de IA', 'está feia', 'está genérica', mesmo sem citar a palavra login."
---

# Tela de entrada sem cara de IA

A primeira tela decide se a pessoa confia no app. Quando uma IA faz essa tela sem direção, ela sai quase sempre igual: fundo roxo em degradê, "Bem-vindo de volta! 👋", duas abas "Entrar" e "Criar conta", três campos, um botão gigante e três ícones de redes sociais perdidos embaixo. A pessoa reconhece o padrão em um segundo e desconfia. Esta skill existe para trocar esse padrão por decisões de verdade, do jeito do app em questão.

Respeite o que já existe: se o projeto tem identidade (cores, fonte, componentes, um CLAUDE.md ou design system), ela manda. As regras abaixo preenchem o que falta e nunca desfazem uma tela que o usuário já aprovou.

## Como trabalhar

1. **Entenda o app antes de desenhar.** Pergunte só o que não dá para descobrir olhando o projeto, no máximo 3 perguntas por vez, em português simples:
   - o que o app faz e quem usa (o clima: sério, caloroso, divertido, técnico);
   - as cores e a fonte da marca, se houver;
   - como a pessoa entra de verdade: Apple, Google, e-mail, telefone, ou sem conta.
   Dê a sua recomendação em cada pergunta, para o usuário poder só aceitar.
2. **Proponha 2 versões curtas** (descreva ou mostre como prévia visual em tela de celular) antes de construir. Diferenciem-se em algo que o usuário sinta, como o clima da arte ou a ordem dos botões, não em detalhes mínimos. Espere a escolha.
3. **Construa a versão escolhida** com o que o projeto já usa (React, HTML, SwiftUI...).
4. **Confira com a lista do fim** e diga ao usuário, em uma linha, o que mudou em relação ao padrão de IA.

## O que fazer

**1. Um caminho só, sem abas.** Troque "Entrar | Criar conta" por um único "Continuar". Conta nova ou existente se resolve depois da escolha do método. Menos decisão na primeira tela, mais gente passa dela.

**2. Apple e Google primeiro.** Os botões de login social vêm em cima, grandes, com o logotipo oficial de cada um e o texto "Continuar com Apple" e "Continuar com Google". São o caminho mais rápido, e quem usa vê o seu método sem procurar. Se o app for para a App Store e tiver login social, confira a regra atual da Apple sobre oferecer "Entrar com a Apple".

**3. E-mail vira um botão.** "Continuar com e-mail" é um botão como os outros; o campo só aparece depois do toque. Na primeira tela não entram "Lembrar de mim", "Esqueci a senha" nem campo de senha. Quando fizer sentido, prefira código por e-mail ou link mágico em vez de senha. Se o campo aparecer, use o tipo certo de teclado (`type="email"`, `autocomplete`) e rótulo visível, não só texto de exemplo.

**4. Tire o texto brega.** Sem "Bem-vindo de volta! 👋", sem exclamação, sem emoji, sem "Que bom te ver de novo". O título diz o nome do app ou o que ele faz em poucas palavras ("Entre no Proffut", "Suas corridas, num lugar só"). Texto de botão é verbo ou ação clara, sem ponto final.

**5. Arte de verdade.** O fundo não é degradê roxo nem bolhas. Use uma ilustração ou foto do mundo do app, nas cores da marca, com a parte de baixo calma para os botões ficarem legíveis (escureça ou esmaeça a base se precisar). Escreva primeiro, em uma frase, o que a imagem mostra ("um gramado ao amanhecer com a prancheta do técnico"); se não conseguir dizer em uma frase, ainda não está claro. Como conseguir a imagem:
   - peça ao usuário, ou use a que o projeto já tem;
   - se houver ferramenta de gerar imagem, mostre o prompt, o modelo e o tamanho e peça o "ok" antes de gerar (pode custar);
   - sem imagem, deixe um bloco liso da cor da marca, do tamanho exato, sem texto, e entregue o prompt pronto ao usuário. Nunca invente decoração para disfarçar a falta.

**6. Privacidade e termos em letra pequena.** Uma linha embaixo: "Ao continuar, você aceita os Termos de uso e a Política de privacidade", com os dois links. Pequena, mas legível (contraste bom), nunca escondida.

**7. Selo do último acesso.** Lembre como a pessoa entrou da última vez: um selo discreto no botão ("Último acesso") ou "Continuar como Nome". Com conta salva no aparelho, essa é a ação principal da tela. Ajuda quem esqueceu qual método usou.

**8. Um destaque só.** Um botão principal; os outros com contorno. A cor de destaque aparece uma ou duas vezes na tela, onde significa algo. Alvos de toque de 44 a 48 px, espaçamento em múltiplos de 4 ou 8, uma família de letra e poucos pesos (400 e 500, no máximo 600 para o botão).

## Variações

- **Cadastro.** Peça o mínimo para entrar (método de login). Nome, foto e preferências vêm depois, dentro do app. Cada campo a mais na primeira tela custa gente.
- **Abertura e onboarding.** Uma a três telas, com "Pular" visível desde a primeira. Sem carrossel de seis slides, sem promessa vaga ("Descubra uma nova experiência"). Cada tela mostra uma coisa concreta que o app faz.
- **App sem conta** (o jogo salva no próprio aparelho, por exemplo). Não invente login. A tela mostra o nome, a arte, um "Novo" ou "Continuar" em destaque e, se houver, a lista do que já foi começado, com o selo do último. Termos e privacidade seguem em letra pequena.
- **Erros e espera.** Mensagem diz o que houve e o que fazer ("Não achamos esse e-mail. Confira ou crie a conta."). Botão em espera mostra o estado, não some.

## Conferência final

Antes de entregar, confira cada item. Se algum falhar, corrija:
- [ ] Sem degradê roxo, brilho, bolhas ou fundo genérico.
- [ ] Sem emoji, sem exclamação, sem "Bem-vindo de volta".
- [ ] Sem abas Entrar / Criar conta.
- [ ] Apple e Google primeiro (quando o app tem login social), e-mail como botão.
- [ ] Um botão principal só e um destaque de cor.
- [ ] Arte própria do app, ou bloco liso com o prompt entregue ao usuário.
- [ ] Termos e privacidade em linha pequena, com links.
- [ ] Selo do último acesso, quando houver conta salva.
- [ ] Contraste de texto de pelo menos 4,5 para 1 e rótulos visíveis nos campos.
- [ ] Funciona em tela de celular de 390 de largura sem rolar para achar o botão principal.

## Quando não usar

Telas de dentro do app (painéis, listas, configurações) pedem outro cuidado. Aqui o assunto é só a porta de entrada. Para limpar o visual do app inteiro, use uma skill de revisão de design.

## Créditos

As oito regras vêm das dicas do reel de @ericsampx sobre a tela de login que a IA entrega e como corrigi-la. A lista de "sinais de design de IA" (gradientes, brilhos, emoji, maiúsculas espaçadas, textos de saudação) segue o trabalho da skill unslop, de Damir Sokolovsky (@heydamir), licença CC BY 4.0: mantenha esse crédito em cópias e adaptações.
