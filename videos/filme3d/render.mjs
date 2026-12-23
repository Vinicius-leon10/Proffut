// Desenha o filme quadro a quadro no Chromium e junta com o som.
//   node render.mjs --fotos 1,2.5,4 [--escala 0.5]      folha de fotos em saida/fotos/
//   node render.mjs --som som.wav --saida filme.mp4     filme inteiro (1080 x 1920, 30 qps)
import { build } from 'esbuild'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { spawn } from 'node:child_process'
import { DURACAO, FPS } from './tempo.js'
const { chromium } = createRequire('/')('playwright')

const aqui = path.dirname(new URL(import.meta.url).pathname), raiz = path.resolve(aqui, '../..')
const arg = (n, p) => { const i = process.argv.indexOf('--' + n); return i < 0 ? p : process.argv[i + 1] }
fs.mkdirSync(path.join(aqui, 'saida/fotos'), { recursive: true })
await build({ entryPoints: [path.join(aqui, 'filme.js')], bundle: true, format: 'esm', outfile: path.join(aqui, 'saida/filme.bundle.js'), logLevel: 'error' })

const CONHECIDOS = 'flamengo palmeiras corinthians sao-paulo santos vasco fluminense botafogo gremio internacional cruzeiro atletico-mg bahia vitoria sport nautico santa-cruz ceara fortaleza athletico-pr coritiba goias vila-nova ponte-preta guarani remo paysandu avai figueirense criciuma chapecoense juventude caxias crb csa abc america botafogo-pb confianca sergipe real-madrid barcelona-esp manchester-city liverpool-ing arsenal bayern paris-saint-germain juventus-ita milan inter-de-milao ajax benfica porto-por boca-juniors river-plate penarol nacional-uy colo-colo'.split(' ')
const todos = fs.readdirSync(path.join(raiz, 'public/escudos')).filter((f) => f.endsWith('.png') && !f.startsWith('sel-')).map((f) => f.slice(0, -4))
const lista = CONHECIDOS.filter((n) => todos.includes(n)); for (let i = 7; lista.length < 80; i += 131) { const n = todos[i % todos.length]; if (!lista.includes(n)) lista.push(n) }

const html = `<!doctype html><meta charset=utf-8><style>@font-face{font-family:Filme;src:url(archivo.ttf)}body{margin:0}canvas{display:block}</style><body><script>window.ESCUDOS=${JSON.stringify(lista.slice(0, 80))}</script><script type=module src=saida/filme.bundle.js></script>`
const pastas = [aqui, path.join(raiz, 'public'), path.join(raiz, 'videos/public')]
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') return r.setHeader('content-type', 'text/html'), r.end(html)
  for (const p of pastas) { const f = path.join(p, u); if (fs.existsSync(f)) { r.setHeader('content-type', { '.js': 'text/javascript', '.png': 'image/png' }[path.extname(f)] || 'application/octet-stream'); return r.end(fs.readFileSync(f)) } }
  r.statusCode = 404; r.end()
}).listen(0)
await new Promise((ok) => srv.once('listening', ok))
const url = `http://localhost:${srv.address().port}/`
async function pagina() {
  const nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await nav.newPage()
  p.on('console', (m) => m.type() === 'error' && console.log('[página]', m.text().slice(0, 600))); p.on('pageerror', (e) => console.log('[erro]', e.message))
  await p.goto(url); await p.waitForFunction(() => window.pronto); await p.evaluate(() => window.pronto); return { nav, p }
}
const dado = (s) => Buffer.from(s.slice(s.indexOf(',') + 1), 'base64')

if (arg('fotos')) {
  const e = +arg('escala', 0.4), w = Math.round(1080 * e / 2) * 2, h = Math.round(1920 * e / 2) * 2, { nav, p } = await pagina()
  const ts = arg('fotos').split(','); let i = 0
  for (const t of ts) { const a = Date.now(); const s = await p.evaluate(([t, n, w, h]) => window.quadro(t, n, w, h), [+t, +arg('amostras', 4), w, h]); fs.writeFileSync(path.join(aqui, `saida/fotos/f${String(i++).padStart(3, '0')}.jpg`), dado(s)); if (i < 4) console.log(t, Date.now() - a, 'ms') }
  await nav.close()
} else {
  // cada quadro fica guardado em saida/quadros: se parar no meio, rode de novo com --continuar
  const total = Math.round(DURACAO * FPS), N = +arg('processos', 3), t0 = Date.now(), pasta = path.join(aqui, 'saida/quadros'), nome = (n) => path.join(pasta, String(n).padStart(4, '0') + '.jpg')
  if (!process.argv.includes('--continuar')) fs.rmSync(pasta, { recursive: true, force: true })
  fs.mkdirSync(pasta, { recursive: true })
  const fila = []; for (let n = 0; n < total; n++) if (!fs.existsSync(nome(n))) fila.push(n)
  const quantos = fila.length; let feitos = 0
  await Promise.all(Array.from({ length: N }, async () => {
    const { nav, p } = await pagina()
    while (fila.length) {
      const n = fila.shift(), q = dado(await p.evaluate(([t, a]) => window.quadro(t, a), [n / FPS, +arg('amostras', 10)]))
      fs.writeFileSync(nome(n) + '.tmp', q); fs.renameSync(nome(n) + '.tmp', nome(n))
      if (++feitos % 60 === 0) console.log(feitos, '/', quantos, Math.round((Date.now() - t0) / 1000) + 's')
    }
    await nav.close()
  }))
  const saida = arg('saida', path.join(aqui, 'saida/filme.mp4')), som = arg('som')
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-framerate', String(FPS), '-i', path.join(pasta, '%04d.jpg'), ...(som ? ['-i', som, '-c:a', 'aac', '-b:a', '256k'] : []), '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-vf', 'scale=in_range=pc:out_range=tv', '-pix_fmt', 'yuv420p', '-t', String(DURACAO), '-movflags', '+faststart', saida], { stdio: 'inherit' })
  await new Promise((ok) => ff.on('close', ok)); console.log('pronto', saida)
}
srv.close()
