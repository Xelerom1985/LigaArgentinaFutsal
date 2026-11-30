import { useState } from 'react'
import { db, ref, update, ACT, mensajeError } from '../firebase'
import { fechaCorta } from '../data/categorias'
import { canchaDe, respuestaDe } from '../data/fixture'
import { nombreZonas } from './ListaPartidos'
import Escudo, { useEscudo } from './Escudo'

// Partidos asignados al árbitro que todavía no aceptó ni rechazó
export const pendientesDe = (partidos, uid) => partidos.filter(p => p.arbitroUid === uid && p.estado !== 'cerrado' && respuestaDe(p) === 'pendiente')

// El árbitro acepta o rechaza el compromiso de dirigir el partido (el admin lo ve en la lista y en el partido)
export default function ConfirmarPartidos({ partidos, uid, demo }) {
  const escudo = useEscudo()
  const [rechazando, setRechazando] = useState(null) // { id, motivo }
  const [msg, setMsg] = useState('')
  const [hechos, setHechos] = useState({}) // en demo, para ver el efecto sin base
  const lista = pendientesDe(partidos, uid).filter(p => !hechos[p.id]).sort((a, b) => a.fecha.localeCompare(b.fecha))
  if (!lista.length) return msg ? <p className="text-sm text-emerald-300 mb-3">{msg}</p> : null

  const responder = async (p, estado, motivo = '') => {
    try {
      if (!demo) await update(ref(db, 'partidos/' + p.id), {
        respuesta: { estado, uid, cuando: Date.now(), ...(motivo.trim() ? { motivo: motivo.trim().slice(0, 200) } : {}) }, act: ACT(),
      })
      setHechos(h => ({ ...h, [p.id]: estado })); setRechazando(null)
      setMsg(estado === 'aceptado' ? `Aceptaste ${p.local} vs ${p.visitante}. ¡Gracias!` : `Rechazaste ${p.local} vs ${p.visitante}. La Liga va a asignar otro árbitro.`)
    } catch (e) { setMsg(mensajeError(e)) }
  }

  return (
    <section className="mb-4 rounded-2xl border-2 border-amber-300/70 bg-amber-300/[0.08] p-3 flex flex-col gap-3 float-in">
      <div className="flex items-center gap-2">
        <span className="w-6 h-6 rounded-full bg-red-500 text-white text-xs font-black flex items-center justify-center">{lista.length}</span>
        <p className="font-bold text-amber-200 text-sm">{lista.length === 1 ? 'Te asignaron un partido nuevo' : 'Te asignaron partidos nuevos'}: ¿lo podés dirigir?</p>
      </div>
      {lista.map(p => (
        <div key={p.id} className="rounded-xl bg-noche-dark/80 border border-white/10 p-3">
          <p className="text-[11px] uppercase tracking-wider text-amber-300/80">{fechaCorta(p.fecha)}{p.hora ? ` · ${p.hora} hs` : ''} · {nombreZonas(p)}</p>
          <div className="flex items-center gap-2 mt-2">
            <Escudo src={escudo(p.local, p.zonaId)} nombre={p.local} className="w-8 h-8" />
            <span className="text-sm font-bold flex-1 min-w-0 truncate">{p.local}</span>
            <span className="text-white/35 text-xs font-bold">VS</span>
            <span className="text-sm font-bold flex-1 min-w-0 truncate text-right">{p.visitante}</span>
            <Escudo src={escudo(p.visitante, p.visitanteZonaId || p.zonaId)} nombre={p.visitante} className="w-8 h-8" />
          </div>
          <p className="text-[11px] text-white/50 mt-1.5">📍 {canchaDe(p)} · {(p.categorias || []).length} categorías</p>
          {rechazando?.id === p.id ? (
            <div className="mt-3 flex flex-col gap-2">
              <input autoFocus value={rechazando.motivo} onChange={e => setRechazando({ ...rechazando, motivo: e.target.value })} maxLength={200}
                placeholder="Motivo (opcional): ej. estoy de viaje"
                className="rounded-xl px-3 py-2.5 bg-white/5 border border-white/15 text-[16px] outline-none focus:border-red-400" />
              <div className="flex gap-2">
                <button onClick={() => setRechazando(null)} className="flex-1 rounded-xl py-2.5 bg-white/10 text-sm">Volver</button>
                <button onClick={() => responder(p, 'rechazado', rechazando.motivo)} className="flex-1 rounded-xl py-2.5 bg-red-600 text-white text-sm font-bold">Confirmar rechazo</button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 mt-3">
              <button onClick={() => setRechazando({ id: p.id, motivo: '' })} className="rounded-xl py-3 bg-red-600/90 text-white text-sm font-bold">✕ Rechazar</button>
              <button onClick={() => responder(p, 'aceptado')} className="rounded-xl py-3 bg-emerald-500 text-white text-sm font-black">✓ Aceptar</button>
            </div>
          )}
        </div>
      ))}
      {msg && <p className="text-sm text-emerald-300">{msg}</p>}
    </section>
  )
}
