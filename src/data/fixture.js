// Fixture: hora y cancha de cada partido (29/11/2026).
// En la base: partidos/{id}.cancha = texto (opcional). SIN hora: Fernando no la quiere (30/11).
// Si no hay cancha cargada, se juega en la cancha del LOCAL y "Cómo llegar" usa la ubicación de ese club.
import { mapsUrl } from './zonas'
import { CATEGORIAS } from './categorias'

export const canchaDe = p => (p.cancha || '').trim() || `Cancha de ${p.local}`
export const clubLocal = (p, clubes) => clubes.find(c => c.nombre === p.local && c.zonaId === p.zonaId)
// Link de Google Maps: dirección escrita a mano, o la ubicación del club local
export function comoLlegar(p, clubes) {
  const c = (p.cancha || '').trim()
  if (c) return /^https?:/i.test(c) ? c : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(c)
  const club = clubLocal(p, clubes)
  return club ? mapsUrl(club) : null
}
// Sin hora (pedido de Fernando 30/11): los partidos van en el orden en que se cargaron
export const ordenPartidos = (a, b) => (a.creado || 0) - (b.creado || 0)

// Puntos del partido sumando categorías (3 gana, 1 empate) y detalle por categoría
export function resumenPartido(p) {
  const cats = p.categorias || CATEGORIAS
  const res = p.resultados || {}
  let pl = 0, pv = 0, jugadas = 0
  const detalle = cats.map((c, i) => {
    const r = res[i]
    if (r === 'L') { pl += 3; jugadas++ } else if (r === 'V') { pv += 3; jugadas++ } else if (r === 'E') { pl++; pv++; jugadas++ }
    return { categoria: c, r: r || null }
  })
  return { pl, pv, jugadas, total: cats.length, detalle }
}

// Respuesta del árbitro al partido asignado
export const respuestaDe = p => p.arbitroUid ? (p.respuesta?.uid === p.arbitroUid ? p.respuesta.estado : 'pendiente') : null
export const RESPUESTA = {
  aceptado: { txt: 'Aceptó', icono: '✅', color: 'text-emerald-300' },
  rechazado: { txt: 'Rechazó', icono: '❌', color: 'text-red-300' },
  pendiente: { txt: 'Sin responder', icono: '⏳', color: 'text-amber-300' },
}
