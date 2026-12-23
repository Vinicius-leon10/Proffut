// Filme em 3D do Proffut: uma tomada só, conduzida pela bolinha dourada do "P.".
// Tudo é função do tempo: window.quadro(t) desenha sempre a mesma imagem para o mesmo t.
import * as THREE from 'three'
import { TTFLoader } from 'three/examples/jsm/loaders/TTFLoader.js'
import { Font } from 'three/examples/jsm/loaders/FontLoader.js'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { b } from './tempo.js'

const LARGURA = 1080, ALTURA = 1920
const OURO = '#fbc90a'
const V = (x, y, z) => new THREE.Vector3(x, y, z)

// ---------- curvas ----------
const lim = (x, a = 0, c = 1) => Math.min(c, Math.max(a, x))
const mix = (a, c, k) => a + (c - a) * k
const suave = (x) => { x = lim(x); return x * x * (3 - 2 * x) }
const trecho = (t, a, c) => lim((t - a) / (c - a))
const expoOut = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * lim(x)))
const mola = (t, amort = 0.5, vel = 16) => {
  if (t <= 0) return 0
  const w = vel * Math.sqrt(1 - amort * amort)
  return 1 - Math.exp(-amort * vel * t) * (Math.cos(w * t) + ((amort * vel) / w) * Math.sin(w * t))
}
const sorteio = (s) => () => { s = (s + 0x6d2b79f5) | 0; let r = Math.imul(s ^ (s >>> 15), 1 | s); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296 }

// Curva que passa por todos os pontos sem passar do ponto (velocidade contínua).
function trilho(chaves) {
  const n = chaves.length, T = chaves.map((c) => c[0]), D = chaves[0].length - 1
  const inclin = []
  for (let d = 1; d <= D; d++) {
    const y = chaves.map((c) => c[d]), m = [], s = []
    for (let i = 0; i < n - 1; i++) s.push((y[i + 1] - y[i]) / (T[i + 1] - T[i]))
    m[0] = 0; m[n - 1] = 0
    for (let i = 1; i < n - 1; i++) {
      if (s[i - 1] * s[i] <= 0) m[i] = 0
      else { const h0 = T[i] - T[i - 1], h1 = T[i + 1] - T[i], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; m[i] = (w1 + w2) / (w1 / s[i - 1] + w2 / s[i]) }
    }
    inclin.push(m)
  }
  return (t) => {
    if (t <= T[0]) return chaves[0].slice(1)
    if (t >= T[n - 1]) return chaves[n - 1].slice(1)
    let i = 0; while (t > T[i + 1]) i++
    const h = T[i + 1] - T[i], u = (t - T[i]) / h, u2 = u * u, u3 = u2 * u
    return inclin.map((m, k) => (2 * u3 - 3 * u2 + 1) * chaves[i][k + 1] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * chaves[i + 1][k + 1] + (u3 - u2) * h * m[i + 1])
  }
}

// ---------- lugares do mundo ----------
const R = 0.5
const CEL = { z: -33, l: 5.4, a: 11.7, y: 0.25 }
const BOTAO = V((0.795 - 0.5) * CEL.l, CEL.y + (1 - 0.372) * CEL.a, CEL.z + 0.3)
const GOL = { z: -62, l: 11, a: 4.7 }
const NOREDE = V(3.3, 3.1, GOL.z - 1.7)
const FIM = -134

// Largura das letras do nome final, para a bola pousar no lugar certo.
let letrasFim = [], xPonto = () => 0

// ---------- caminho da bola: pulos (h = altura do pulo), rolando quando h = 0 ----------
const chao = (x, z) => V(x, R, z)
let CAMINHO = []
function montarCaminho() {
  const P0 = V(0, 11, 0)
  CAMINHO = [
    { a: -0.45, c: b(1), de: P0, ate: chao(0, 1), queda: 1 },
    { a: b(1), c: b(3), de: chao(0, 1), ate: chao(0, 3.6), h: 3.4 },
    { a: b(3), c: b(4), de: chao(0, 3.6), ate: chao(0, 3.6), h: 0.5 },
    { a: b(4), c: b(6), de: chao(0, 3.6), ate: chao(0, -9), h: 6.2 },
    { a: b(6), c: b(10), de: chao(0, -9), ate: chao(0, -26.5), h: 0, onda: 1 },
    { a: b(10), c: b(12), de: chao(0, -26.5), ate: chao(0, -28), h: 5.5 },
    { a: b(12), c: b(14), de: chao(0, -28), ate: chao(-1.3, -29.6), h: 1.4 },
    { a: b(14), c: b(15), de: chao(-1.3, -29.6), ate: chao(-1.3, -29.6), h: 1 },
    { a: b(15), c: b(17), de: chao(-1.3, -29.6), ate: chao(-1.3, -29.6), h: 1.6 },
    { a: b(17), c: b(19), de: chao(-1.3, -29.6), ate: BOTAO.clone().add(V(0, 0, R)), h: 2.0 },
    { a: b(19), c: b(21), de: BOTAO.clone().add(V(0, 0, R)), ate: chao(0, -28.5), h: 0.9 },
    { a: b(21), c: b(23), de: chao(0, -28.5), ate: chao(-3.4, -36), h: 0 },
    { a: b(23), c: b(25), de: chao(-3.4, -36), ate: chao(3.6, -41), h: 0 },
    { a: b(25), c: b(27), de: chao(3.6, -41), ate: chao(-1, -48.5), h: 0 },
    { a: b(27), c: b(29.8), de: chao(-1, -48.5), ate: chao(-0.6, -50), h: 1.5 },
    { a: b(29.8), c: b(31), de: chao(-0.6, -50), ate: NOREDE, h: 1.2, reto: 1 },
    { a: b(31), c: b(32.5), de: NOREDE, ate: chao(3.1, GOL.z - 1.2), queda: 1 },
    { a: b(32.5), c: b(33.5), de: chao(3.1, GOL.z - 1.2), ate: chao(2.4, GOL.z - 1), h: 0.7 },
    { a: b(33.5), c: b(35), de: chao(2.4, GOL.z - 1), ate: chao(1.2, GOL.z - 1.2), h: 0.12 },
    { a: b(35), c: b(37), de: chao(1.2, GOL.z - 1.2), ate: chao(0, -76), h: 3.4 },
    { a: b(37), c: b(39), de: chao(0, -76), ate: chao(0.7, -88), h: 3.6 },
    { a: b(39), c: b(41), de: chao(0.7, -88), ate: chao(-0.7, -100), h: 3.6 },
    { a: b(41), c: b(43), de: chao(-0.7, -100), ate: chao(0, -111), h: 3 },
    { a: b(43), c: b(45), de: chao(0, -111), ate: chao(0, -124), h: 7.4 },
    { a: b(45), c: b(47), de: chao(0, -124), ate: V(xPonto(0), R, FIM), h: 3.4 },
  ]
  for (let i = 1; i < letrasFim.length; i++) CAMINHO.push({ a: b(46.5 + i / 2), c: b(47 + i / 2), de: V(xPonto(i - 1), R, FIM), ate: V(xPonto(i), R, FIM), h: 0.75 })
  const u = b(46.5 + letrasFim.length / 2), pf = V(xPonto(letrasFim.length - 1), R, FIM)
  CAMINHO.push({ a: u, c: u + 0.34, de: pf, ate: pf, h: 0.55 }, { a: u + 0.34, c: u + 0.54, de: pf, ate: pf, h: 0.14 })
}
function bola(t) {
  let s = CAMINHO[0]
  for (const c of CAMINHO) if (t >= c.a) s = c
  const u = trecho(t, s.a, s.c), p = V(0, 0, 0)
  // rolando, freia no fim e sai rápido (toque de passe); no ar, anda no mesmo passo
  const k = s.onda ? suave(u) * 0.35 + u * 0.65 : s.h === 0 ? 1 - Math.pow(1 - u, 2.1) : s.reto ? u : u
  p.lerpVectors(s.de, s.ate, k)
  if (s.queda) p.y = mix(s.de.y, s.ate.y, u * u)
  else p.y += 4 * (s.h || 0) * u * (1 - u)
  if (s.onda) p.x -= 1.9 * Math.sin(u * Math.PI) ** 2
  return p
}
const toques = () => CAMINHO.filter((c) => c.c < b(60) && (c.h || c.queda)).map((c) => c.c)

// ---------- cena ----------
const cena = new THREE.Scene()
const tela = document.createElement('canvas'); tela.width = LARGURA; tela.height = ALTURA; document.body.append(tela)
const gl = new THREE.WebGLRenderer({ canvas: tela, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' })
gl.setPixelRatio(1); gl.setSize(LARGURA, ALTURA, false)
gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap
gl.toneMapping = THREE.NoToneMapping
gl.outputColorSpace = THREE.LinearSRGBColorSpace
const pmrem = new THREE.PMREMGenerator(gl)
cena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
cena.environmentIntensity = 0.42
const camera = new THREE.PerspectiveCamera(45, LARGURA / ALTURA, 0.1, 260)
const ceu = new THREE.HemisphereLight('#ffffff', '#33443a', 0.75); cena.add(ceu)
const sol = new THREE.DirectionalLight('#fffaf0', 2.55); cena.add(sol, sol.target)
sol.castShadow = true; sol.shadow.mapSize.set(1536, 1536); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.04
Object.assign(sol.shadow.camera, { left: -17, right: 17, top: 24, bottom: -24, near: 1, far: 90 })
cena.fog = new THREE.Fog('#000', 30, 90)

// Mundos: a cor do chão muda numa onda que sai de onde a bola bateu.
const MUNDOS = [
  { t: -1, x: 0, z: 0, chao: '#08341d', ceu: '#04130b', linhas: 0 },
  { t: b(1), x: 0, z: 0, chao: '#128a4a', ceu: '#0b4a2a', linhas: 1 },
  { t: b(14), x: -1.3, z: -29.6, chao: '#0a4fb8', ceu: '#06327c', linhas: 0 },
  { t: b(21), x: 0, z: -28.5, chao: '#128a4a', ceu: '#0a3f26', linhas: 1 },
  { t: b(37), x: 0, z: -76, chao: '#c4101f', ceu: '#7d0713', linhas: 0 },
  { t: b(39), x: 0.7, z: -88, chao: '#f0b90f', ceu: '#c48a05', linhas: 0 },
  { t: b(41), x: -0.7, z: -100, chao: '#0a4fb8', ceu: '#06327c', linhas: 0 },
  { t: b(43), x: 0, z: -111, chao: '#128a4a', ceu: '#0a4f26', linhas: 0 },
  { t: b(45), x: 0, z: -124, chao: '#0c5230', ceu: '#072617', linhas: 0 },
].map((m) => ({ ...m, chao: new THREE.Color(m.chao), ceu: new THREE.Color(m.ceu) }))

function texturaDoCampo() {
  const E = 24, c = document.createElement('canvas'); c.width = 40 * E; c.height = 84 * E
  const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height)
  // canal verde: faixas do gramado; canal vermelho: linhas
  for (let i = 0; i < 12; i++) if (i % 2) { g.fillStyle = 'rgb(0,255,0)'; g.fillRect(0, i * 7 * E, c.width, 7 * E) }
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgb(255,0,0)'; g.lineWidth = 0.17 * E
  const X = (x) => (x + 20) * E, Z = (z) => (z + 74) * E // z de -74 a 10
  const ret = (x, z, l, a) => g.strokeRect(X(x), Z(z), l * E, a * E)
  ret(-14, GOL.z, 28, 66)
  g.beginPath(); g.moveTo(X(-14), Z(-28)); g.lineTo(X(14), Z(-28)); g.stroke()
  g.beginPath(); g.arc(X(0), Z(-28), 5 * E, 0, 7); g.stroke()
  ret(-9.5, GOL.z, 19, 10.5); ret(-7, GOL.z, 14, 4)
  g.beginPath(); g.arc(X(0), Z(GOL.z + 8), 4.4 * E, 0.62, Math.PI - 0.62); g.stroke()
  g.beginPath(); g.arc(X(0), Z(0), 3 * E, 0, 7); g.stroke()
  const x = new THREE.CanvasTexture(c); x.anisotropy = 8; return x
}
const uni = { uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uC: { value: new THREE.Vector3() }, uLA: { value: 0 }, uLB: { value: 0 }, uCampo: { value: texturaDoCampo() }, uOnda: { value: new THREE.Vector4() } }
const matChao = new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0, envMapIntensity: 0.12 })
matChao.onBeforeCompile = (s) => {
  Object.assign(s.uniforms, uni)
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvMundo=(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
    varying vec3 vMundo; uniform vec3 uA,uB,uC; uniform float uLA,uLB; uniform sampler2D uCampo; uniform vec4 uOnda;`)
    .replace('#include <color_fragment>', `
    float d=distance(vMundo.xz,uC.xy); float k=1.-smoothstep(uC.z-.35,uC.z,d);
    vec2 uv=vec2((vMundo.x+20.)/40.,(vMundo.z+74.)/84.); vec2 tx=texture2D(uCampo,vec2(uv.x,1.-uv.y)).rg;
    float dentro=step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.); tx*=dentro;
    float L=mix(uLA,uLB,k); vec3 cor=mix(uA,uB,k);
    cor*=1.+.13*tx.g*L; cor=mix(cor,vec3(.93),tx.r*L*.9);
    float anel=smoothstep(.9,0.,abs(d-uC.z+.5))*step(uC.z,60.); cor=mix(cor,vec3(1.,.82,.25),anel*.55*uOnda.x);
    diffuseColor.rgb=cor;`)
}
const piso = new THREE.Mesh(new THREE.PlaneGeometry(260, 330), matChao); piso.rotation.x = -Math.PI / 2; piso.position.z = -80; piso.receiveShadow = true; cena.add(piso)

// ---------- bola (cores do Proffut; gira de verdade) ----------
const FI = (1 + Math.sqrt(5)) / 2
const PENT = []; for (const s of [-1, 1]) for (const r of [-1, 1]) PENT.push(V(0, s, r * FI), V(s, r * FI, 0), V(r * FI, 0, s))
const HEX = []; for (const x of [-1, 1]) for (const y of [-1, 1]) { for (const z of [-1, 1]) HEX.push(V(x, y, z)); HEX.push(V(0, x / FI, y * FI), V(x / FI, y * FI, 0), V(y * FI, 0, x / FI)) }
const uLisa = { value: 0 }
const matBola = new THREE.MeshPhysicalMaterial({ color: OURO, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.2, emissive: OURO, emissiveIntensity: 0.12 })
matBola.onBeforeCompile = (s) => {
  s.uniforms.uP = { value: PENT.map((v) => v.clone().normalize()) }; s.uniforms.uH = { value: HEX.map((v) => v.clone().normalize()) }; s.uniforms.uLisa = uLisa
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj=position;')
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj; uniform vec3 uP[12]; uniform vec3 uH[20]; uniform float uLisa;')
    .replace('#include <color_fragment>', `vec3 n0=normalize(vObj); float m1=0.,m2=0.; float pent=0.;
    for(int i=0;i<12;i++){float v=dot(n0,uP[i])/2.327; if(v>m1){m2=m1;m1=v;pent=1.;}else if(v>m2)m2=v;}
    for(int i=0;i<20;i++){float v=dot(n0,uH[i])/2.267; if(v>m1){m2=m1;m1=v;pent=0.;}else if(v>m2)m2=v;}
    float costura=1.-smoothstep(.004,.010,m1-m2);
    vec3 base=diffuseColor.rgb; vec3 c=mix(base,vec3(.012,.05,.028),pent); c=mix(c,vec3(.02,.05,.03),costura*(1.-pent)*.8);
    diffuseColor.rgb=mix(c,base,uLisa);`)
    .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance*=mix(1.-pent,2.2,uLisa);')
}
const gBola = new THREE.Group(), esfera = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 40), matBola); esfera.castShadow = true; gBola.add(esfera); cena.add(gBola)
const matRastro = new THREE.MeshBasicMaterial({ color: '#ffcf3a', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, vertexColors: true, fog: false })
const NR = 40, NL = 8, geoR = new THREE.BufferGeometry()
geoR.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NR * NL * 3), 3)); geoR.setAttribute('color', new THREE.BufferAttribute(new Float32Array(NR * NL * 3), 3))
{ const ix = []; for (let i = 0; i < NR - 1; i++) for (let j = 0; j < NL; j++) { const a = i * NL + j, c = i * NL + ((j + 1) % NL); ix.push(a, c, a + NL, c, c + NL, a + NL) } geoR.setIndex(ix) }
const rastro = new THREE.Mesh(geoR, matRastro); rastro.frustumCulled = false; cena.add(rastro)

// giro da bola: somado uma vez, com passo fixo
const PASSO = 1 / 240, giros = []
function prepararGiro() {
  const q = new THREE.Quaternion(), dq = new THREE.Quaternion(), eixo = V(0, 0, 0)
  let ant = bola(-0.5)
  for (let i = 0; i < 28 / PASSO; i++) {
    const p = bola(-0.5 + i * PASSO), dx = p.x - ant.x, dz = p.z - ant.z, d = Math.hypot(dx, dz)
    if (d > 1e-6) { eixo.set(dz / d, 0, -dx / d); dq.setFromAxisAngle(eixo, d / R * 0.75) } else dq.setFromAxisAngle(V(1, 0, 0.3).normalize(), i * PASSO < 9 ? 0.012 : 0)
    q.premultiply(dq); giros.push(q.clone()); ant = p
  }
}

// ---------- letras em 3D ----------
let fonte
const branco = new THREE.MeshPhysicalMaterial({ color: '#fbfaf3', roughness: 0.38, clearcoat: 0.4, clearcoatRoughness: 0.3 })
const dourado = new THREE.MeshPhysicalMaterial({ color: OURO, roughness: 0.35, clearcoat: 0.5, emissive: OURO, emissiveIntensity: 0.1 })
function palavra(txt, alt, mat, prof = 0.45) {
  const g = new THREE.Group(), letras = []; let x = 0
  const esc = alt / (fonte.data.capAltura || 0.686)
  for (const ch of txt) {
    const gl0 = fonte.data.glyphs[ch] || fonte.data.glyphs[' '], av = gl0.ha * esc / fonte.data.resolution
    if (ch !== ' ') {
      const geo = new TextGeometry(ch, { font: fonte, size: esc, depth: prof * alt, curveSegments: 8, bevelEnabled: true, bevelThickness: alt * 0.03, bevelSize: alt * 0.018, bevelSegments: 3 })
      geo.translate(-av / 2, 0, -prof * alt / 2)
      const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true
      const p = new THREE.Group(); p.position.x = x + av / 2; p.add(m); g.add(p); letras.push({ g: p, x: x + av / 2, av })
    }
    x += av
  }
  g.userData = { largura: x }; letras.forEach((l) => { l.g.position.x -= x / 2; l.x -= x / 2 })
  g.letras = letras; cena.add(g); return g
}

// ---------- imagens ----------
const carregar = new THREE.TextureLoader()
const tex = (u) => new Promise((ok, erro) => carregar.load(u, (x) => { x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; ok(x) }, undefined, () => erro(new Error(u))))
function recorte(x, alt, pe = true) { // imagem com fundo transparente, em pé, com sombra
  const l = alt * x.image.width / x.image.height, geo = new THREE.PlaneGeometry(l, alt); if (pe) geo.translate(0, alt / 2, 0)
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: x, alphaTest: 0.5, roughness: 0.7, side: THREE.DoubleSide, envMapIntensity: 0.6, emissive: '#fff', emissiveMap: x, emissiveIntensity: 0.22 }))
  m.castShadow = true; return m
}

const pecas = {}
async function montar() {
  const j = await new TTFLoader().loadAsync('archivo.ttf'); fonte = new Font(j)
  { const h = fonte.generateShapes('H', 1); let m = 0; h.forEach((s) => s.getPoints().forEach((p) => (m = Math.max(m, p.y)))); fonte.data.capAltura = m }

  pecas.voce = palavra('VOCÊ É', 0.98, branco); pecas.tecnico = palavra('O TÉCNICO', 1.14, dourado)
  pecas.monte = palavra('MONTE', 1.9, branco, 0.3); pecas.time = palavra('O TIME', 1.9, dourado, 0.3)
  pecas.gol = palavra('GOL!', 3.5, dourado, 0.35)
  pecas.quase = palavra('QUASE', 1.5, branco); pecas.tresmil = palavra('3 MIL', 2.7, dourado); pecas.clubes = palavra('CLUBES', 1.9, branco)

  // nome final: o P chega primeiro e as outras letras empurram o ponto
  pecas.nome = palavra('Proffut', 1.56, branco, 0.4)
  letrasFim = pecas.nome.letras
  const folga = R + 0.24, larg = pecas.nome.userData.largura
  xPonto = (i) => letrasFim[i].x + letrasFim[i].av / 2 + folga - (R + folga) / 2
  letrasFim.forEach((l) => (l.x -= (R + folga) / 2))
  pecas.larguraNome = larg

  const [gremio, saopaulo, clube, j1, j2] = await Promise.all(['camisas/gremio.png', 'camisas/sao-paulo.png', 'visual/clube-gremio.png', 'visual/jogo-0x0.png', 'visual/jogo-2x1.png'].map(tex))
  // time em 4-3-3
  const pos = [[1.7, -10.2], [-4.4, -13.6], [-1.75, -13], [1.75, -13], [4.4, -13.6], [-3.6, -18], [0.2, -17.2], [3.6, -18], [-3.9, -22.6], [0.2, -23.6], [3.9, -22.6]]
  pecas.time11 = pos.map(([x, z]) => { const m = recorte(gremio, 2.5); m.position.set(x, 0, z); cena.add(m); return { m, x, z, t: b(6) + (b(10) - b(6)) * lim((-z - 9.6) / 17) } })
  // jogo: quem recebe o passe e quem marca
  pecas.meus = [[-4.3, -36.9], [4.6, -41.9], [-2.1, -49.4]].map(([x, z], i) => { const m = recorte(gremio, 2.7); m.position.set(x, 0, z); cena.add(m); return { m, x, z, t: b(20.6 + i * 0.5), toque: b(23 + i * 2) } })
  pecas.rivais = [[0.4, -34], [-2, -41.4], [2.4, -47], [-4.6, -52.5], [3.7, -54]].map(([x, z], i) => { const m = recorte(saopaulo, 2.6); m.position.set(x, 0, z); cena.add(m); return { m, x, z, t: b(20.8 + i * 0.4) } })
  pecas.goleiro = recorte(saopaulo, 2.7); pecas.goleiro.material.color.set('#ffd84a'); pecas.goleiro.position.set(-0.6, 0, GOL.z + 0.9); cena.add(pecas.goleiro)

  // celular
  const cel = new THREE.Group()
  const corpo = new THREE.Mesh(new RoundedBoxGeometry(CEL.l + 0.42, CEL.a + 0.42, 0.55, 8, 0.27), new THREE.MeshPhysicalMaterial({ color: '#0b0d0c', roughness: 0.25, metalness: 0.6, clearcoat: 1 }))
  { // cantos arredondados do corpo e da tela
    const f = (l, a, r) => { const s = new THREE.Shape(), x = -l / 2, y = -a / 2; s.moveTo(x + r, y); s.lineTo(x + l - r, y); s.absarc(x + l - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + l, y + a - r); s.absarc(x + l - r, y + a - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + a); s.absarc(x + r, y + a - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s }
    corpo.geometry = new THREE.ExtrudeGeometry(f(CEL.l + 0.3, CEL.a + 0.3, 0.85), { depth: 0.4, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 4, curveSegments: 20 }); corpo.geometry.translate(0, 0, -0.28)
    const gt = new THREE.ShapeGeometry(f(CEL.l, CEL.a, 0.72), 20), p = gt.attributes.position, uv = gt.attributes.uv
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / CEL.l + 0.5, p.getY(i) / CEL.a + 0.5)
    pecas.telas = [clube, j1, j2].map((x, i) => { const m = new THREE.Mesh(gt, new THREE.MeshBasicMaterial({ map: x, transparent: true, toneMapped: false, color: new THREE.Color(0.92, 0.92, 0.92) })); m.position.z = 0.21 + i * 0.006; m.renderOrder = i + 1; cel.add(m); return m })
  }
  corpo.castShadow = true; cel.add(corpo); cel.position.set(0, CEL.y + CEL.a / 2, CEL.z); cena.add(cel); pecas.cel = cel
  pecas.aneis = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 72), new THREE.MeshBasicMaterial({ color: '#ffe07a', transparent: true, depthWrite: false })); m.renderOrder = 9; cena.add(m); return m })

  // gol com rede
  const trave = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.25, clearcoat: 0.8 }), gol = new THREE.Group(), r = 0.13
  const tubo = (a, c, rr = r) => { const d = c.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, d.length(), 20), trave); m.position.copy(a).add(c).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.castShadow = true; gol.add(m) }
  const L = GOL.l / 2, A = GOL.a, F = 2.4
  tubo(V(-L, 0, 0), V(-L, A, 0)); tubo(V(L, 0, 0), V(L, A, 0)); tubo(V(-L - r, A, 0), V(L + r, A, 0)); tubo(V(-L, 0, -F), V(L, 0, -F), 0.05)
  gol.position.z = GOL.z; cena.add(gol); pecas.traves = gol
  const pts = [], NX = 34, NY = 16, NZ = 7, ponto = (i, k) => { const x = -L + (GOL.l * i) / NX; return k <= NY ? V(x, A * k / NY, -F + 0.9 * k / NY) : V(x, A, (-F + 0.9) * (1 - (k - NY) / NZ)) }
  for (let i = 0; i <= NX; i++) for (let k = 0; k < NY + NZ; k++) pts.push(ponto(i, k), ponto(i, k + 1))
  for (let k = 0; k <= NY + NZ; k++) for (let i = 0; i < NX; i++) pts.push(ponto(i, k), ponto(i + 1, k))
  for (const x of [-L, L]) { for (let k = 0; k <= NY; k += 1) pts.push(V(x, A * k / NY, 0), V(x, A * k / NY, -F + 0.9 * k / NY)); for (let i = 1; i < 6; i++) pts.push(V(x, 0, -F * i / 6), V(x, A, (-F + 0.9) * i / 6)) }
  const gr = new THREE.BufferGeometry().setFromPoints(pts); pecas.redeBase = gr.attributes.position.array.slice()
  pecas.rede = new THREE.LineSegments(gr, new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.62 })); pecas.rede.position.z = GOL.z; pecas.rede.frustumCulled = false; cena.add(pecas.rede)

  // corredor de escudos
  const rnd = sorteio(11), nomes = window.ESCUDOS, xs = await Promise.all(nomes.map((n) => tex('escudos/' + n + '.png')))
  pecas.escudos = xs.map((x, i) => {
    const m = recorte(x, 2.5 + rnd() * 0.5, false), lado = i % 2 ? 1 : -1, fila = Math.floor(i / 2), andar = fila % 4
    const px = lado * ([2.7, 3.4, 3.0, 3.7][andar] + rnd() * 0.5), py = 1.6 + andar * 2.75 + rnd() * 0.5, pz = -69 - Math.floor(fila / 4) * 4.1 - andar * 0.95 - rnd() * 0.8
    m.position.set(px, py, pz); cena.add(m); return { m, px, py, pz, lado, t: b(35.2) + (-pz - 69) / 40 * (b(40.4) - b(35.2)), f: rnd() * 6 }
  })

  pecas.site = placa('proffut.com.br'); cena.add(pecas.site)
  montarCaminho(); prepararGiro()
}
function placa(txt) {
  const c = document.createElement('canvas'); c.width = 1200; c.height = 220; const g = c.getContext('2d')
  g.fillStyle = OURO; g.beginPath(); g.roundRect(6, 6, 1188, 208, 104); g.fill(); g.fillStyle = '#10281b'; g.font = '132px Filme'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 600, 116)
  const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8
  return new THREE.Mesh(new THREE.PlaneGeometry(5.6, 5.6 * 220 / 1200), new THREE.MeshBasicMaterial({ map: x, transparent: true, depthTest: false, fog: false }))
}

// ---------- câmera (posição, alvo, abertura, foco em cima da bola = 1) ----------
const CAMERA = trilho([
  //  t       posição             alvo               abertura
  [0,        0.6, 9.2, 5.2,      0, 8.6, 0,         40],
  [b(1),     1.0, 1.5, 6.2,      0, 1.2, 0,         44],
  [b(2.4),   -1.0, 2.7, 17.4,    0, 2.3, -2,        42],
  [b(4),     -0.3, 3.0, 17.4,    0, 2.1, -2.6,      42],
  [b(5.2),   0.2, 5.8, 8.4,      0, 3.2, -7,        46],
  [b(6.3),   0.3, 5.8, -3.2,     0, 1.2, -13,       48],
  [b(8.4),   0.2, 5.2, -9.8,     0, 0.9, -20,       50],
  [b(10.6),  0, 25, -6.5,        0, 0, -15.6,       50],
  [b(12.3),  0, 26, -6.5,        0, 0, -15.8,       50],
  [b(14),    -3.2, 4.2, -15.5,   0, 5.4, CEL.z,     46],
  [b(16),    1.4, 6.2, -16.2,    0, 6.1, CEL.z,     46],
  [b(17.8),  3.2, 7.2, -25.4,    1.0, 7.2, CEL.z,   40],
  [b(19.1),  2.4, 7.7, -27.2,    1.3, 7.5, CEL.z,   38],
  [b(20.4),  0, 6.6, -17.2,      0, 5.6, CEL.z,     46],
  [b(21.6),  0, 5.4, -18.4,      0, 2.4, -34,       46],
  [b(23.4),  -1.4, 6.0, -25.2,   -1.4, 1.2, -39,    47],
  [b(25.4),  1.4, 5.6, -30.6,    1.2, 1.2, -45,     47],
  [b(27.4),  -0.6, 4.2, -38.2,   -0.6, 1.8, -54,    46],
  [b(29.6),  -1.9, 1.5, -42.6,   0, 2.9, GOL.z,     48],
  [b(31),    -0.8, 1.9, -40.8,   0.6, 3.9, GOL.z,   48],
  [b(33.6),  0.4, 2.6, -37.2,    0, 5.0, GOL.z,     47],
  [b(34.8),  0.4, 2.7, -37.6,    0.2, 4.0, -66,     48],
  [b(37),    0.2, 2.9, -63.6,    0, 3.4, -78,       58],
  [b(39),    0.5, 3.6, -76,      0, 4.0, -92,       60],
  [b(41.2),  -0.4, 3.4, -88.5,   0, 4.2, -106,      54],
  [b(42.9),  0, 3.9, -95.4,      0, 4.4, -115,      50],
  [b(44.2),  0, 9.8, -107,       0, 5.4, -122,      50],
  [b(45.1),  0, 9.4, -116.8,     0, 2.6, -128,      50],
  [b(46.2),  -0.8, 4.4, -121,    -1.4, 1.2, -132,   48],
  [b(47.4),  -1.6, 2.2, -122,    -1.2, 1.0, FIM,    44],
  [b(50.4),  0, 2.0, -113.2,     0, 0.7, FIM,       39],
  [b(55),    0, 1.9, -112.2,     0, 0.7, FIM,       39],
])
const BATIDAS_FORTES = [[b(1), 0.16], [b(19), 0.1], [b(31), 0.34], [b(32), 0.1], [b(33), 0.1], [b(34), 0.16], [b(47), 0.12]]

function posicionarCamera(t) {
  const [x, y, z, ax, ay, az, f] = CAMERA(t)
  let sx = 0, sy = 0
  for (const [q, amp] of BATIDAS_FORTES) { const d = t - q; if (d > 0 && d < 1) { const e = amp * Math.exp(-7 * d); sx += e * Math.sin(d * 61); sy += e * Math.cos(d * 73) } }
  const mao = 1 - suave(trecho(t, b(49), b(51))) * 0.8
  camera.position.set(x + sx + mao * 0.07 * Math.sin(t * 1.7), y + sy + mao * 0.05 * Math.sin(t * 2.3 + 1), z)
  camera.fov = f; camera.up.set(0, 1, 0)
  camera.lookAt(ax + sx * 0.6, ay + sy * 0.6, az)
  const rol = 0.05 * Math.sin((t - b(20)) * 1.1) * suave(trecho(t, b(21), b(23))) * (1 - suave(trecho(t, b(28), b(30)))) + 0.04 * Math.sin(t * 2) * suave(trecho(t, b(36), b(37))) * (1 - suave(trecho(t, b(41), b(43))))
  camera.rotateZ(rol)
  camera.updateMatrixWorld()
}

// ---------- estado do mundo no instante t ----------
const ESC = V(1, 1, 1), tmp = V(0, 0, 0)
function letra(l, base, t, t0, alt, giro = 0) { // letra que brota do chão com mola
  const k = mola(t - t0, 0.46, 15)
  l.g.visible = t > t0; l.g.position.x = l.x
  l.g.scale.set(1 + (1 - k) * 0.12, Math.max(0.001, k), 1); l.g.rotation.y = giro * (1 - lim(k)); void base; void alt
}
const perto = (z) => suave((camera.position.z - z - 2.2) / 2.6)
function estado(t) {
  // mundo
  let i = 0; while (i < MUNDOS.length - 1 && t >= MUNDOS[i + 1].t) i++
  const m = MUNDOS[i], a = MUNDOS[Math.max(0, i - 1)], dt = t - m.t
  uni.uA.value.copy(a.chao); uni.uB.value.copy(m.chao); uni.uLA.value = a.linhas; uni.uLB.value = m.linhas
  uni.uC.value.set(m.x, m.z, i ? 0.3 + 62 * Math.pow(dt, 1.35) : 999); uni.uOnda.value.x = i ? 1 - trecho(dt, 0.35, 0.9) : 0
  const kc = suave(dt / 0.6); cena.background = tmpCor.copy(a.ceu).lerp(m.ceu, i ? kc : 1); cena.fog.color.copy(cena.background)
  cena.fog.near = mix(26, 14, suave(trecho(t, b(35), b(37)))); cena.fog.far = mix(80, 50, suave(trecho(t, b(35), b(37))))
  const fimK = suave(trecho(t, b(44), b(46))); cena.fog.near = mix(cena.fog.near, 26, fimK); cena.fog.far = mix(cena.fog.far, 78, fimK)

  // bola
  const p = bola(t), v = bola(t + 0.004).sub(bola(t - 0.004)).multiplyScalar(125), vel = v.length()
  gBola.position.copy(p)
  let ama = 0; for (const q of toques()) { const d = t - q; if (d > -0.03 && d < 0.35) ama += (d < 0 ? 1 + d / 0.03 : Math.exp(-13 * d) * Math.cos(d * 34)) * 0.3 }
  if (t > b(47)) ama *= 0.55
  const est = Math.min(0.24, vel * 0.0062) * (1 - lim(Math.abs(ama) * 3))
  gBola.quaternion.identity(); esfera.quaternion.copy(giros[Math.min(giros.length - 1, Math.max(0, Math.round((t + 0.5) / PASSO)))])
  if (ama) { gBola.scale.set(1 + ama * 0.5, 1 - ama, 1 + ama * 0.5); gBola.position.y -= (p.y < R + 0.4 ? ama * R : 0) }
  else gBola.scale.set(1, 1, 1)
  if (est > 0.02 && !ama) { gBola.quaternion.setFromUnitVectors(V(0, 1, 0), tmp.copy(v).normalize()); gBola.scale.set(1 - est * 0.45, 1 + est, 1 - est * 0.45); esfera.quaternion.premultiply(gBola.quaternion.clone().invert()) }
  uLisa.value = suave(trecho(t, b(46.3), b(47.4)))
  matBola.emissiveIntensity = 0.12 + 0.05 * uLisa.value

  // rastro de luz
  const P = geoR.attributes.position.array, C = geoR.attributes.color.array, forca = suave((vel - 7) / 12)
  for (let k = 0; k < NR; k++) {
    const s = k / (NR - 1), q = bola(t - s * 0.42), q2 = bola(t - s * 0.42 - 0.01), d = q.clone().sub(q2); if (d.lengthSq() < 1e-9) d.set(0, 0, -1); d.normalize()
    const u = V(0, 1, 0).cross(d); if (u.lengthSq() < 1e-4) u.set(1, 0, 0); u.normalize(); const w = d.clone().cross(u), r = 0.27 * Math.pow(1 - s, 0.8)
    for (let j = 0; j < NL; j++) { const an = j / NL * Math.PI * 2, o = (k * NL + j) * 3, cx = Math.cos(an) * r, sx = Math.sin(an) * r; P[o] = q.x + u.x * cx + w.x * sx; P[o + 1] = q.y + u.y * cx + w.y * sx; P[o + 2] = q.z + u.z * cx + w.z * sx; const f = Math.pow(1 - s, 1.8); C[o] = C[o + 1] = C[o + 2] = f }
  }
  geoR.attributes.position.needsUpdate = geoR.attributes.color.needsUpdate = true
  matRastro.opacity = 0.5 * forca; rastro.visible = forca > 0.01

  // 1. "Você é o técnico"
  const v1 = t < b(9)
  pecas.voce.visible = pecas.tecnico.visible = v1
  if (v1) {
    pecas.tecnico.position.set(0, 0, -3); pecas.voce.position.set(0, 1.31, -3)
    pecas.tecnico.letras.forEach((l, n) => letra(l, 0, t, b(1) + 0.05 + Math.abs(n - 3.5) * 0.045, 1, 0.5))
    pecas.voce.letras.forEach((l, n) => { const t0 = b(2) + n * 0.05, k = mola(t - t0, 0.5, 14); l.g.visible = t > t0; l.g.position.set(l.x, (1 - k) * 4, 0); l.g.scale.setScalar(1); l.g.rotation.x = (1 - lim(k)) * 0.9 })
    // a bola bate de volta e as letras sentem
    const e = t - b(3); if (e > 0) pecas.tecnico.letras.forEach((l) => { l.g.scale.y *= 1 + 0.08 * Math.exp(-6 * e) * Math.sin(e * 24 - Math.abs(l.x)) })
  }

  // 2. o time
  const vt = t > b(5.5) && t < b(14.5), inc = Math.atan2(camera.position.y - 1, Math.max(0.01, camera.position.z + 18)), deita = -lim(inc * 0.85 - 0.12, 0, 1.15)
  pecas.time11.forEach((c) => { const k = mola(t - c.t, 0.42, 15), s = (1 - suave(trecho(t, b(12.6) + (c.z + 24) * 0.01, b(13.6)))) * (t < b(9.6) ? perto(c.z) : 1); c.m.visible = vt && t > c.t && s > 0.01; c.m.scale.set(1 + (1 - k) * 0.2, Math.max(0.001, k * s), 1); c.m.rotation.x = deita; c.m.position.y = 0.02 })
  pecas.monte.visible = pecas.time.visible = vt && t > b(9.4)
  pecas.monte.position.set(0, 0.3, -7.6 + 0); pecas.time.position.set(0, 0.3, -5.2)
  for (const [g, t0] of [[pecas.monte, b(10)], [pecas.time, b(10.7)]]) { g.rotation.x = -Math.PI / 2 + 0.25; g.letras.forEach((l, n) => { const k = mola(t - t0 - n * 0.045, 0.5, 15); l.g.visible = t > t0 + n * 0.045; l.g.position.x = l.x; l.g.scale.setScalar(Math.max(0.001, k * (1 - suave(trecho(t, b(12.6), b(13.4)))))) }) }

  // 3. celular
  const sobe = mola(t - b(12), 0.62, 9), cai = trecho(t, b(20.4), b(22)), cel = pecas.cel
  cel.visible = t > b(12) && t < b(22)
  cel.position.set(0, mix(-CEL.a / 2 - 1, CEL.y + CEL.a / 2, sobe) - cai * cai * 13.5, CEL.z)
  cel.rotation.set(0.05 * (1 - lim(sobe)) , 0.5 * (1 - suave(trecho(t, b(12), b(15.5)))), 0)
  const toque = t - b(19); if (toque > 0) cel.rotation.x -= 0.075 * Math.exp(-5 * toque) * Math.sin(toque * 17)
  pecas.telas[1].material.opacity = suave(trecho(toque, 0.1, 0.34)); pecas.telas[1].visible = toque > 0.1; pecas.telas[2].visible = false
  pecas.aneis.forEach((r, n) => { const d = toque - n * 0.1, k = expoOut(d / 0.75); r.visible = d > 0 && d < 0.75; r.position.copy(BOTAO).add(V(0, 0, 0.06)); r.scale.setScalar(0.3 + k * (3.4 - n)); r.material.opacity = (1 - trecho(d, 0.1, 0.75)) * 0.9 })

  // 4. a jogada
  const vj = t > b(20.5) && t < b(37)
  const some = 1 - suave(trecho(t, b(31.2), b(32.4)))
  pecas.meus.forEach((c) => { const k = mola(t - c.t, 0.45, 14), d = t - c.toque, pulo = d > -0.12 ? 0.55 * Math.exp(-5 * Math.max(0, d)) * Math.max(0, Math.cos(Math.max(0, d) * 9)) * suave((d + 0.12) / 0.12) : 0; c.m.visible = vj && t > c.t && some > 0.01; c.m.position.set(c.x, pulo, c.z); c.m.scale.set(1, Math.max(0.001, k * some * perto(c.z)), 1) })
  pecas.rivais.forEach((c, n) => { const k = mola(t - c.t, 0.45, 14), px = bola(t - 0.25); c.m.visible = vj && t > c.t && some > 0.01; c.m.position.x = c.x + lim(px.x - c.x, -1, 1) * 0.55 * suave(trecho(t, b(22), b(24))) * (n < 3 ? 1 : 0.4); c.m.rotation.z = -lim(px.x - c.x, -1, 1) * 0.1; c.m.scale.set(1, Math.max(0.001, k * some * perto(c.z)), 1) })
  const g = pecas.goleiro, mg = trecho(t, b(30.1), b(31.1)); g.visible = t > b(20.5) && t < b(37) && some > 0.01
  g.position.set(-0.6 + 2.6 * (1 - Math.pow(1 - mg, 2)) + 0.5 * Math.sin(t * 5) * (1 - mg) * 0.5, 1.5 * Math.sin(mg * Math.PI * 0.62), GOL.z + 0.9); g.rotation.z = -1.05 * suave(mg); g.scale.set(1, Math.max(0.001, some), 1)
  pecas.traves.visible = pecas.rede.visible = t > b(19) && t < b(37.4)
  { // a rede estica onde a bola bate
    const B = pecas.redeBase, A2 = pecas.rede.geometry.attributes.position.array, d = t - b(31), amp = d > -0.03 ? 1.5 * Math.exp(-3.2 * Math.max(0, d)) * Math.cos(Math.max(0, d) * 13) * lim((d + 0.03) / 0.03) : 0
    const l0 = t - b(35.6), amp2 = l0 > 0 ? 5 * suave(l0 / 0.5) : 0
    for (let n = 0; n < B.length; n += 3) { const x = B[n], y = B[n + 1], q = Math.exp(-((x - NOREDE.x) ** 2 + (y - NOREDE.y) ** 2) / 3.2) * amp; A2[n] = x; A2[n + 1] = y + q * 0.25 + amp2 * (1 - y / GOL.a) * (B[n + 2] < -0.2 ? 1 : 0); A2[n + 2] = B[n + 2] - q * (B[n + 2] < -0.2 ? 1 : 0) }
    pecas.rede.geometry.attributes.position.needsUpdate = true; pecas.rede.material.opacity = 0.62 * (1 - suave(trecho(t, b(35.6), b(36.6))))
  }
  pecas.gol.visible = t > b(30.9) && t < b(37.4); pecas.gol.position.set(0, GOL.a + 0.13, GOL.z)
  pecas.gol.letras.forEach((l, n) => { const t0 = b(31 + n), q = trecho(t, t0 - 0.24, t0), d = t - t0; l.g.visible = t > t0 - 0.24; l.g.position.set(l.x, (1 - q * q) * 11, 0); const s = d > 0 ? 0.24 * Math.exp(-7 * d) * Math.cos(d * 25) : 0; l.g.scale.set(1 + s * 0.55, 1 - s, 1 + s * 0.4); l.g.rotation.z = (1 - q) * (n % 2 ? -0.4 : 0.4) })

  // 5. corredor dos clubes
  pecas.escudos.forEach((c) => { const k = mola(t - c.t, 0.55, 9), s = 1 - suave(trecho(t, b(41.2), b(42.6))); c.m.visible = t > c.t && s > 0.02 && c.pz < camera.position.z + 1; c.m.position.set(c.px + c.lado * (1 - k) * 7, c.py + 0.14 * Math.sin(t * 2 + c.f), c.pz); c.m.rotation.y = -c.lado * 0.42 + c.lado * (1 - k) * 1.6; c.m.scale.setScalar(Math.max(0.001, s)) })
  const vq = t > b(38) && t < b(46)
  pecas.quase.position.set(0, 5.45, -116); pecas.tresmil.position.set(0, 2.35, -116); pecas.clubes.position.set(0, 0, -116)
  ;[[pecas.clubes, b(39.4)], [pecas.tresmil, b(40)], [pecas.quase, b(40.6)]].forEach(([w, t0], n) => { w.visible = vq; w.letras.forEach((l, j) => { const k = mola(t - t0 - j * 0.04, 0.5, 13); l.g.visible = t > t0 + j * 0.04; if (n) { l.g.position.set(l.x, (1 - k) * 9, 0); l.g.scale.setScalar(1) } else letra(l, 0, t, t0 + j * 0.04, 1, 0) }) })

  // 6. o nome
  pecas.nome.visible = t > b(44.5); pecas.nome.position.set(0, 0, FIM)
  letrasFim.forEach((l, n) => {
    const t0 = n ? b(46.5 + n / 2) : b(45.2), k = mola(t - t0, 0.5, n ? 20 : 13); l.g.visible = t > t0
    l.g.position.x = l.x; l.g.scale.set(1, Math.max(0.001, k), 1); l.g.rotation.y = 0
  })
  const s0 = b(51), ks = mola(t - s0, 0.6, 14); pecas.site.visible = t > s0; pecas.site.position.set(0, -1.5, FIM + 1.2); pecas.site.scale.set(Math.max(0.001, 0.16 + 0.84 * lim(ks, 0, 1.1)), Math.max(0.001, Math.min(1, ks * 1.6)), 1); pecas.site.quaternion.copy(camera.quaternion)
}
const tmpCor = new THREE.Color()

// ---------- acúmulo: arrasto do movimento, foco e serrilhado saem das mesmas amostras ----------
const alvo = (w, h, prof) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: !!prof, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter })
let rtCena, rtSoma, rtA, rtB
const quadCena = new THREE.Scene(), quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quadCena.add(quad)
const VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}'
const mSoma = new THREE.ShaderMaterial({ uniforms: { x: { value: null }, k: { value: 1 } }, vertexShader: VS, fragmentShader: 'varying vec2 vUv;uniform sampler2D x;uniform float k;void main(){gl_FragColor=vec4(min(texture2D(x,vUv).rgb,vec3(6.))*k,1.);}', blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false, transparent: true })
const mBorra = new THREE.ShaderMaterial({ uniforms: { x: { value: null }, d: { value: new THREE.Vector2() }, corte: { value: 0 } }, vertexShader: VS, fragmentShader: 'varying vec2 vUv;uniform sampler2D x;uniform vec2 d;uniform float corte;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-8;i<=8;i++){float g=exp(-float(i*i)/26.);vec3 c=texture2D(x,vUv+d*float(i)).rgb;s+=max(c-corte,0.)*g;w+=g;}gl_FragColor=vec4(s/w,1.);}', depthTest: false })
const mFim = new THREE.ShaderMaterial({ uniforms: { x: { value: null }, brilho: { value: null }, clarao: { value: 0 }, q: { value: 0 } }, vertexShader: VS, depthTest: false, fragmentShader: `varying vec2 vUv;uniform sampler2D x,brilho;uniform float clarao,q;
  vec3 tom(vec3 c){float s=.76,d=.15;float p=max(c.r,max(c.g,c.b));if(p<s)return c;float D=1.-s;float n=1.-D*D/(p+D-s);c*=n/p;float g=1.-1./(d*(p-n)+1.);return mix(c,vec3(n),g);}
  float rd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+q)*43758.5453);}
  void main(){vec3 c=texture2D(x,vUv).rgb+texture2D(brilho,vUv).rgb*.55;vec2 e=vUv-.5;c*=1.-.5*smoothstep(.25,.85,length(e*vec2(.8,1.)));c+=clarao*vec3(1.,.9,.6);
  c=tom(c);c=mix(12.92*c,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));c+=(rd(gl_FragCoord.xy)-.5)*.012;gl_FragColor=vec4(c,1.);}` })
function passar(mat, destino) { quad.material = mat; gl.setRenderTarget(destino); gl.render(quadCena, quadCam) }

const HALTON = (i, base) => { let f = 1, r = 0; while (i > 0) { f /= base; r += f * (i % base); i = Math.floor(i / base) } return r }
let tam = [0, 0]
window.quadro = (t, amostras = 10, w = LARGURA, h = ALTURA) => {
  if (tam[0] !== w) { tam = [w, h]; tela.width = w; tela.height = h; gl.setSize(w, h, false); rtCena = alvo(w, h, 1); rtSoma = alvo(w, h); rtA = alvo(w >> 2, h >> 2); rtB = alvo(w >> 2, h >> 2) }
  gl.autoClear = true; gl.setClearColor(0, 1); gl.setRenderTarget(rtSoma); gl.clear()
  const obt = 0.5 / 30
  for (let n = 0; n < amostras; n++) {
    const ts = t + ((n + 0.5) / amostras - 0.5) * obt
    posicionarCamera(ts); estado(ts)
    // foco: na bola, abrindo a profundidade nas cenas de perto; no nome, tudo nítido
    const foco = Math.max(2, camera.position.distanceTo(tmp.copy(gBola.position).lerp(V(0, 5.5, -116), suave(trecho(ts, b(39.5), b(41))) * (1 - suave(trecho(ts, b(43), b(44)))))))
    const abre = 0.035 * (1 - suave(trecho(ts, b(9), b(10.4))) * (1 - suave(trecho(ts, b(12.4), b(14)))))
    const an = HALTON(n + 1, 3) * Math.PI * 2, ra = Math.sqrt(HALTON(n + 1, 2)) * abre * (foco < 9 ? 1.5 : 1)
    const alvoF = tmp.set(0, 0, -foco).applyMatrix4(camera.matrixWorld).clone(), dir = V(Math.cos(an) * ra, Math.sin(an) * ra, 0).applyQuaternion(camera.quaternion), up = V(0, 1, 0).applyQuaternion(camera.quaternion)
    camera.position.add(dir); camera.up.copy(up); camera.lookAt(alvoF)
    camera.setViewOffset(w, h, HALTON(n + 1, 2) - 0.5, HALTON(n + 1, 3) - 0.5, w, h); camera.updateProjectionMatrix()
    // luz com tamanho: a sombra fica macia
    const cz = camera.position.z - 11; sol.target.position.set(0, 0, cz); sol.position.set(-13 + Math.cos(an) * ra * 16, 27, cz + 13 + Math.sin(an) * ra * 16)
    gl.setRenderTarget(rtCena); gl.render(cena, camera)
    mSoma.uniforms.x.value = rtCena.texture; mSoma.uniforms.k.value = 1 / amostras
    gl.autoClear = false; passar(mSoma, rtSoma); gl.autoClear = true
  }
  mBorra.uniforms.x.value = rtSoma.texture; mBorra.uniforms.corte.value = 0.85; mBorra.uniforms.d.value.set(5 / w, 0); passar(mBorra, rtA)
  mBorra.uniforms.x.value = rtA.texture; mBorra.uniforms.corte.value = 0; mBorra.uniforms.d.value.set(0, 5 / h); passar(mBorra, rtB)
  mFim.uniforms.x.value = rtSoma.texture; mFim.uniforms.brilho.value = rtB.texture; const dg = t - b(31); mFim.uniforms.clarao.value = dg > 0 ? 0.35 * Math.exp(-9 * dg) : 0; mFim.uniforms.q.value = (t * 30) % 97
  passar(mFim, null)
  return tela.toDataURL('image/jpeg', 0.95)
}
window.pronto = document.fonts.load('40px Filme').then(montar).then(() => true)
