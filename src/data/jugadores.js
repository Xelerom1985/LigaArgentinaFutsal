// Consulta de jugadores habilitados (sistema de fichas de la Liga: ligaargentina.net).
// Pedido de la Liga (28/11/2026): integrar la consulta por DNI en esta app.
// OJO: su servidor solo acepta consultas desde https://ligaargentina.net (CORS). Hasta que su
// programador agregue https://liga-argentina-futsal.web.app, el navegador bloquea la consulta
// y la app ofrece abrir su página (resultado { tipo: 'bloqueado' }).
export const API_JUGADORES = 'https://api.ligaargentina.net'
export const WEB_JUGADORES = 'https://ligaargentina.net'

const SEXO = { M: 'Masculino', F: 'Femenino', X: 'X' }
const fecha = iso => { if (!iso) return ''; const [a, m, d] = String(iso).slice(0, 10).split('-'); return `${d}/${m}/${a}` }
const fechaHora = iso => iso ? new Date(iso).toLocaleDateString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', day: '2-digit', month: '2-digit', year: 'numeric' }) : ''

// Normaliza la respuesta de su API a lo que muestra la app
export function aJugador(p) {
  return {
    dni: p.dni,
    nombre: [p.firstName, p.lastName].filter(Boolean).join(' '),
    nacimiento: fecha(p.birthDate),
    sexo: SEXO[p.sex] || p.sex || '',
    foto: p.photoUrl ? (/^https?:\/\//.test(p.photoUrl) ? p.photoUrl : API_JUGADORES + p.photoUrl) : null,
    liga: p.league || '',
    torneos: (p.subscriptions || []).map(s => ({
      torneo: s.tournament,
      club: s.club,
      habilitado: !!s.canPlayNow,
      motivo: [s.tournamentBanReason?.trim() || null, s.tournamentBanUntil ? 'hasta ' + fechaHora(s.tournamentBanUntil) : null].filter(Boolean).join(' — '),
    })),
  }
}

// { tipo: 'ok', jugador } | { tipo: 'no-existe' } | { tipo: 'muchas' } | { tipo: 'bloqueado' } | { tipo: 'error' }
export async function buscarJugador(dni) {
  const limpio = String(dni).replace(/\D/g, '')
  if (import.meta.env.DEV && new URLSearchParams(location.search).get('demo')) {
    const { jugadorDemo } = await import('../demo')
    await new Promise(r => setTimeout(r, 400))
    return limpio === '11111111' ? { tipo: 'ok', jugador: aJugador(jugadorDemo(false)) }
      : limpio === '22222222' ? { tipo: 'ok', jugador: aJugador(jugadorDemo(true)) }
      : { tipo: 'no-existe' }
  }
  const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 10000)
  let r
  try { r = await fetch(`${API_JUGADORES}/public/players/${encodeURIComponent(limpio)}`, { signal: ctrl.signal }) }
  catch { return { tipo: ctrl.signal.aborted ? 'error' : 'bloqueado' } } // sin conexión o CORS: no se distinguen
  finally { clearTimeout(t) }
  if (r.status === 404) return { tipo: 'no-existe' }
  if (r.status === 429) return { tipo: 'muchas' }
  if (!r.ok) return { tipo: 'error' }
  try { return { tipo: 'ok', jugador: aJugador(await r.json()) } } catch { return { tipo: 'error' } }
}
