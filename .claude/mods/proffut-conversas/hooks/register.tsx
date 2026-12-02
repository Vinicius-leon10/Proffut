import { atom, read, update } from 'claude-code'
import type { Engine, Register } from 'claude-code'

import type { EstadoJogo } from '../types'

const PAINEL = 'proffut-conversas'
const REPO = 'Vinicius-leon10/Proffut'

const estado = atom({ plugin: 'proffut-conversas', key: 'estado' } as const, null, {
  shape: 'estado-1',
})
const soLeitura = atom({ plugin: 'proffut-conversas', key: 'soLeitura' } as const, false)
const copiado = atom({ plugin: 'proffut-conversas', key: 'copiado' } as const, '')

type Conversa = { n: number; nome: string; serve: string; modelo: string; prompt: string }

const REGRA_LEITURA =
  'Esta conversa é SÓ DE LEITURA: não crie, não altere e não apague nenhum arquivo, não faça commit nem push. ' +
  'Logo no começo, digite /so-leitura para o painel bloquear edições aqui.'

const CONVERSAS: Conversa[] = [
  {
    n: 1,
    nome: 'Vídeos',
    serve: 'Roteiros e reels do Proffut.',
    modelo: 'Sonnet · médio',
    prompt:
      'Conversa 1 do Proffut: VÍDEOS. Aqui só faço roteiros, reels, legendas e música dos vídeos do jogo. ' +
      'Não mexa no código do jogo (src/, tests/, public/) nem publique nada. Fale em português simples e curto. ' +
      'Antes de cada pedido, use a skill escolher-modelo.',
  },
  {
    n: 2,
    nome: 'Stores',
    serve: 'App Store e Google Play: textos, capturas, publicação.',
    modelo: 'Sonnet · médio (só texto: Haiku · baixo)',
    prompt:
      'Conversa 2 do Proffut: STORES. Aqui cuido da App Store e do Google Play: textos da página, capturas de tela ' +
      'e os passos de publicação. Não mexa no código do jogo (src/, tests/, public/). Nada é enviado às lojas sem o ' +
      'meu ok. Fale em português simples e curto. Antes de cada pedido, use a skill escolher-modelo.',
  },
  {
    n: 3,
    nome: 'Atualizações',
    serve: 'O que mudou e o que vem na próxima versão.',
    modelo: 'Haiku · baixo',
    prompt:
      'Conversa 3 do Proffut: ATUALIZAÇÕES. Leia o CLAUDE.md e o git (main) e me diga o que mudou e o que vem na ' +
      'próxima versão, com o próximo teste R. Não mexa no código do jogo (src/, tests/, public/). Fale em português ' +
      'simples e curto. Antes de cada pedido, use a skill escolher-modelo.',
  },
  {
    n: 4,
    nome: 'Mexer no jogo',
    serve: 'A única conversa que altera o código.',
    modelo: 'Sonnet · alto (função nova: Opus · médio; save/dinheiro: Opus · alto)',
    prompt:
      'Conversa 4 do Proffut: MEXER NO JOGO. Esta é a ÚNICA conversa que altera o código. Siga as regras do ' +
      'CLAUDE.md (teste R novo, verificar antes de publicar). Faça um passo por vez e me peça para conferir. ' +
      'Fale em português simples e curto. Antes de cada pedido, use a skill escolher-modelo.',
  },
  {
    n: 5,
    nome: 'Pesquisar no Google',
    serve: 'Só pesquisa. Nunca altera arquivo.',
    modelo: 'Sonnet · médio (comparar e decidir: Opus · médio)',
    prompt:
      'Conversa 5 do Proffut: PESQUISAR NO GOOGLE. Aqui só pesquiso e trago o resultado com as fontes. ' +
      REGRA_LEITURA +
      ' Fale em português simples e curto. Antes de cada pedido, use a skill escolher-modelo.',
  },
  {
    n: 6,
    nome: 'Revisar o código',
    serve: 'Só lê e aponta problemas. Não altera.',
    modelo: 'Sonnet · baixo (bug difícil: Opus · médio)',
    prompt:
      'Conversa 6 do Proffut: REVISAR O CÓDIGO. Aqui só leio o código e aponto problemas, com arquivo e linha; quem ' +
      'corrige é a conversa 4. ' +
      REGRA_LEITURA +
      ' Fale em português simples e curto. Antes de cada pedido, use a skill escolher-modelo.',
  },
]

// Comandos de terminal que gravam ou apagam arquivos, ou mexem no git.
const GRAVA =
  /(^|[^<2])>{1,2}(?!&)|\b(rm|rmdir|mv|cp|touch|mkdir|tee|truncate|chmod|del|copy|move|ren)\b|sed\s+-i|\bgit\s+(commit|push|add|reset|checkout|switch|merge|rebase|restore|stash|branch\s+-[dD]|tag)\b|Set-Content|Add-Content|Out-File|New-Item|Remove-Item|Move-Item|Copy-Item|Rename-Item|npm\s+(i|install|run\s+(build|deploy))|\bgh\s+(pr|release|repo)\s+(create|merge|edit|delete)/i

function curto(texto: string, max: number): string {
  const limpo = texto.replace(/\*\*/g, '').replace(/`/g, '').replace(/\s+/g, ' ').trim()
  if (limpo.length <= max) return limpo
  const corte = limpo.slice(0, max)
  return corte.slice(0, corte.lastIndexOf(' ')) + '…'
}

function lerClaudeMd(md: string): { teste: string; espera: string[] } {
  const testes = [...md.matchAll(/Próximo teste:\s*\*\*R(\d+)\*\*/g)].map(m => Number(m[1]))
  const teste = testes.length > 0 ? `R${Math.max(...testes)}` : '(não achei no CLAUDE.md)'
  const espera: string[] = []
  for (const rotulo of ['Pedido em aberto:', 'Pendentes:']) {
    const i = md.indexOf(`**${rotulo}**`)
    if (i >= 0) espera.push(curto(md.slice(i + rotulo.length + 4, i + 600), 170))
  }
  return { teste, espera }
}

async function lerEstado($: Engine): Promise<EstadoJogo> {
  const agora = new Date().toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
  try {
    const c = await $.process.run(
      ['gh', 'api', `repos/${REPO}/commits/main`, '--jq', '.sha[0:7]+"|"+.commit.author.date+"|"+(.commit.message|split("\\n")[0])'],
      { timeoutMs: 30000 },
    )
    const md = await $.process.run(
      ['gh', 'api', `repos/${REPO}/contents/CLAUDE.md?ref=main`, '-H', 'Accept: application/vnd.github.raw'],
      { timeoutMs: 30000 },
    )
    if (c.exitCode !== 0 || md.exitCode !== 0) throw new Error((c.stderr || md.stderr).trim().slice(0, 120))
    const [sha, data, ...msg] = c.stdout.trim().split('|')
    const quando = new Date(data).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
    const { teste, espera } = lerClaudeMd(md.stdout)
    return { commit: `${sha} · ${curto(msg.join('|'), 110)}`, quando, teste, espera, lidoEm: agora }
  } catch (err) {
    return { commit: '', quando: '', teste: '', espera: [], lidoEm: agora, erro: String(err).slice(0, 160) }
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    // Só nas conversas abertas na pasta do Proffut (ou numa cópia dele).
    if (!/proffut/i.test(e.cwd)) return next(e)
    await $.command.register({ name: 'proffut', description: 'Abre o painel das 6 conversas do Proffut' })
    await $.command.register({
      name: 'so-leitura',
      description: 'Liga ou desliga o bloqueio de alterar arquivos nesta conversa (conversas 5 e 6)',
    })
    void $.ui.open({ id: PAINEL, title: 'Proffut · conversas' })
    void lerEstado($).then(novo => update($, estado, () => novo))
    return next(e)
  })

  on('command.run', { command: 'proffut' }, async $ => {
    await $.ui.open({ id: PAINEL, title: 'Proffut · conversas' })
    return { text: 'Painel do Proffut aberto.' }
  })

  on('command.run', { command: 'so-leitura' }, async $ => {
    const agora = await update($, soLeitura, v => !v).then(() => read($, soLeitura))
    $.ui.status(agora ? '🔒 Só leitura' : undefined)
    return {
      text: agora
        ? 'Só leitura LIGADO: nesta conversa o Claude não consegue editar nem criar arquivos.'
        : 'Só leitura DESLIGADO: esta conversa volta a poder alterar arquivos.',
    }
  })

  // Bloqueio das conversas só de leitura.
  on('tool.call', async ($, e, next) => {
    if (!(await read($, soLeitura))) return next(e)
    const nome = $.plugin.name
    if (e.tool === 'Edit' || e.tool === 'Write' || e.tool === 'NotebookEdit') {
      return { deny: `${nome}: conversa só de leitura. Alterar arquivos é só na conversa 4 (Mexer no jogo).` }
    }
    if ((e.tool === 'Bash' || e.tool === 'PowerShell') && GRAVA.test(String((e as { command?: unknown }).command ?? ''))) {
      return { deny: `${nome}: conversa só de leitura. Esse comando grava ou apaga arquivos; peça na conversa 4.` }
    }
    return next(e)
  }).catch(($, e, next) => (next.called ? next(e) : { deny: `${$.plugin.name}: o bloqueio falhou, por segurança nada foi feito.` }))

  on('ui.render', { component: 'Pane', requestId: PAINEL }, async ($, e) => {
    const { Box, Text, Button } = $.ui.resolve(e)
    const jogo = await read($, estado)
    const ultimo = await read($, copiado)
    const leitura = await read($, soLeitura)

    const copiar = (c: Conversa) => async (press: { surface?: Parameters<Engine['ui']['copy']>[0]['surface'] }) => {
      await $.ui.copy({ text: c.prompt, surface: press.surface })
      await update($, copiado, () => c.nome)
    }
    const atualizar = async () => {
      await update($, estado, () => null)
      const novo = await lerEstado($)
      await update($, estado, () => novo)
    }

    return (
      <Box flexDirection="column" gap={1}>
        <Box flexDirection="column">
          <Text bold>Estado do jogo</Text>
          {jogo === null && <Text dimColor>Lendo o GitHub…</Text>}
          {jogo !== null && jogo.erro !== undefined && (
            <Text color="red">Não consegui ler o GitHub: {jogo.erro}</Text>
          )}
          {jogo !== null && jogo.erro === undefined && (
            <Box flexDirection="column">
              <Text>Último commit na main ({jogo.quando}):</Text>
              <Text dimColor>{jogo.commit}</Text>
              <Text>
                Próximo teste: <Text bold>{jogo.teste}</Text>
              </Text>
              <Text>Espera decisão sua:</Text>
              {jogo.espera.length === 0 && <Text dimColor>nada anotado no CLAUDE.md</Text>}
              {jogo.espera.map(item => (
                <Text dimColor>• {item}</Text>
              ))}
            </Box>
          )}
          <Box flexDirection="row" gap={1}>
            <Button onPress={atualizar}>Atualizar</Button>
            {jogo !== null && <Text dimColor>lido às {jogo.lidoEm}</Text>}
          </Box>
        </Box>

        <Box flexDirection="column">
          <Text bold>As 6 conversas</Text>
          <Text dimColor>Pergunta em qualquer uma: Haiku · baixo. Ação: o modelo abaixo.</Text>
        </Box>

        {CONVERSAS.map(c => (
          <Box flexDirection="column">
            <Text bold>
              {c.n}. {c.nome}
            </Text>
            <Text>{c.serve}</Text>
            <Text dimColor>Ação: {c.modelo}</Text>
            <Button onPress={copiar(c)}>{ultimo === c.nome ? 'Copiado ✓' : 'Copiar prompt'}</Button>
          </Box>
        ))}

        <Text dimColor>
          Nesta conversa: {leitura ? '🔒 só leitura ligado' : 'pode alterar arquivos'}. Digite /so-leitura para trocar.
        </Text>
      </Box>
    )
  })
}
