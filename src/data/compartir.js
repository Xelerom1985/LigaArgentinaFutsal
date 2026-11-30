// Compartir como imagen (WhatsApp, Instagram): arma un PNG 1080 x 1350 (4:5, el de Instagram)
// con el logo de la Liga y lo pasa al menú de compartir del celular (o lo descarga en la PC).
import { contarAccion } from './metricas'

const W = 1080, H = 1350
const NOCHE = '#0b1f3a', NOCHE2 = '#06142a', CELESTE = '#74a9dd', AMARILLO = '#fcd34d'

const cargar = src => new Promise(r => { if (!src) return r(null); const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => r(i); i.onerror = () => r(null); i.src = src })
async function fuentes() { try { await document.fonts?.ready; await document.fonts?.load('48px "Bebas Neue"'); await document.fonts?.load('bold 24px Inter') } catch {} }

function lienzo() {
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const x = c.getContext('2d')
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#14305a'); g.addColorStop(1, NOCHE2)
  x.fillStyle = g; x.fillRect(0, 0, W, H)
  return { c, x }
}
const texto = (x, t, px, y, { size = 40, color = '#fff', font = 'Inter', weight = 'bold', align = 'center', max } = {}) => {
  x.font = `${weight} ${size}px "${font}", Arial, sans-serif`; x.fillStyle = color; x.textAlign = align
  let s = String(t)
  if (max) while (x.measureText(s).width > max && s.length > 3) s = s.slice(0, -2) + '…'
  x.fillText(s, px, y)
}
async function encabezado(x, titulo, subtitulo) {
  const logo = await cargar('./logo.png')
  if (logo) x.drawImage(logo, 60, 44, 150, 150)
  texto(x, 'LIGA ARGENTINA DE FUTSAL', 236, 112, { size: 64, font: 'Bebas Neue', weight: 'normal', align: 'left' })
  texto(x, subtitulo, 238, 160, { size: 30, color: CELESTE, align: 'left', max: 780 })
  texto(x, titulo, W / 2, 278, { size: 78, font: 'Bebas Neue', weight: 'normal', color: AMARILLO, max: 980 })
}
function pie(x) {
  x.fillStyle = 'rgba(255,255,255,0.08)'; x.fillRect(0, H - 92, W, 92)
  texto(x, 'App Oficial Liga Argentina de Futsal', W / 2, H - 36, { size: 32, color: CELESTE })
}
async function escudo(x, src, cx, cy, r) {
  const i = await cargar(src)
  if (i) { const k = Math.min((2 * r) / i.width, (2 * r) / i.height); x.drawImage(i, cx - (i.width * k) / 2, cy - (i.height * k) / 2, i.width * k, i.height * k) }
  else { x.fillStyle = 'rgba(116,169,221,0.25)'; x.beginPath(); x.arc(cx, cy, r * 0.8, 0, 7); x.fill() }
}

async function entregar(c, nombre, titulo) {
  const blob = await new Promise(r => c.toBlob(r, 'image/png'))
  const archivo = new File([blob], nombre + '.png', { type: 'image/png' })
  contarAccion('compartio-imagen')
  if (navigator.canShare?.({ files: [archivo] })) {
    try { await navigator.share({ files: [archivo], title: titulo }); return 'compartido' } catch (e) { if (e?.name === 'AbortError') return 'cancelado' }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = archivo.name; a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 4000)
  return 'descargado'
}
const archivoDe = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '')

// Tabla: filas = [{ nombre, escudo, pj, pg, pe, pp, pts }]
export async function compartirTabla({ zona, categoria, torneo, filas, color = CELESTE }) {
  await fuentes()
  const { c, x } = lienzo()
  await encabezado(x, `${zona} · ${categoria}`, torneo)
  const top = 322, alto = Math.min(78, Math.floor((H - top - 130) / Math.max(filas.length + 1, 1)))
  const cols = [85, 150, 640, 725, 805, 885, 975] // P, equipo, PJ, PG, PE, PP, PTS
  x.fillStyle = color; x.fillRect(40, top, W - 80, alto)
  ;['P', 'EQUIPO', 'PJ', 'PG', 'PE', 'PP', 'PTS'].forEach((t, i) => texto(x, t, cols[i], top + alto * 0.64, { size: alto * 0.36, color: NOCHE, align: i === 1 ? 'left' : 'center' }))
  for (let i = 0; i < filas.length; i++) {
    const f = filas[i], y = top + alto * (i + 1)
    x.fillStyle = i % 2 ? '#eef4fb' : '#ffffff'; x.fillRect(40, y, W - 80, alto)
    const m = y + alto * 0.66, s = alto * 0.36
    texto(x, i + 1, cols[0], m, { size: s, color: i === 0 && f.pts ? '#d97706' : NOCHE })
    await escudo(x, f.escudo, cols[1] + alto * 0.36, y + alto / 2, alto * 0.36)
    texto(x, f.nombre.toUpperCase(), cols[1] + alto * 0.85, m, { size: s * 0.92, color: NOCHE, align: 'left', max: 365 })
    ;[f.pj, f.pg, f.pe, f.pp].forEach((v, k) => texto(x, v, cols[k + 2], m, { size: s, color: '#334155', weight: '600' }))
    texto(x, f.pts, cols[6], m, { size: s * 1.15, color: NOCHE })
  }
  pie(x)
  return entregar(c, archivoDe(`tabla-${zona}-${categoria}`), `Tabla ${zona} · ${categoria}`)
}

// Resultado de un partido: { local, visitante, escudoL, escudoV, zona, fecha, torneo, pl, pv, detalle: [{categoria, r}] }
export async function compartirResultado(d) {
  await fuentes()
  const { c, x } = lienzo()
  await encabezado(x, 'RESULTADO', `${d.zona} · ${d.fecha}`)
  await escudo(x, d.escudoL, 250, 440, 105); await escudo(x, d.escudoV, W - 250, 440, 105)
  texto(x, d.local.toUpperCase(), 250, 590, { size: 34, max: 400 }); texto(x, d.visitante.toUpperCase(), W - 250, 590, { size: 34, max: 400 })
  texto(x, `${d.pl}  -  ${d.pv}`, W / 2, 470, { size: 120, font: 'Bebas Neue', weight: 'normal' })
  texto(x, 'PUNTOS', W / 2, 520, { size: 28, color: CELESTE })
  const filas = d.detalle, top = 640, alto = Math.min(52, Math.floor((H - top - 120) / Math.max(filas.length, 1)))
  filas.forEach((f, i) => {
    const y = top + i * alto
    x.fillStyle = i % 2 ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.09)'; x.fillRect(60, y, W - 120, alto - 4)
    const m = y + alto * 0.64
    const marca = (lado) => f.r === 'C' ? '✕' : f.r === 'E' ? '=' : f.r === lado ? 'G' : f.r ? 'P' : '–'
    const col = (lado) => f.r === lado ? '#4ade80' : f.r === 'E' ? AMARILLO : f.r === 'C' ? '#f87171' : f.r ? '#f87171' : 'rgba(255,255,255,0.35)'
    texto(x, marca('L'), 130, m, { size: alto * 0.5, color: col('L') })
    texto(x, f.categoria + (f.r === 'C' ? ' (cancelada)' : ''), W / 2, m, { size: alto * 0.42, color: '#e2e8f0', weight: '600' })
    texto(x, marca('V'), W - 130, m, { size: alto * 0.5, color: col('V') })
  })
  pie(x)
  return entregar(c, archivoDe(`resultado-${d.local}-vs-${d.visitante}`), `${d.local} vs ${d.visitante}`)
}
