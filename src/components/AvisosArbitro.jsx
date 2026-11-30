import { useEffect, useState } from 'react'
import { estadoPush, activarPush, desactivarPush } from '../data/push'

// Tarjeta en el panel del árbitro para prender/apagar los avisos de partidos asignados
export default function AvisosArbitro({ uid, demo }) {
  const [estado, setEstado] = useState(demo ? 'apagado' : null)
  const [trabajando, setTrabajando] = useState(false)
  const [msg, setMsg] = useState('')
  useEffect(() => { if (!demo && uid) estadoPush(uid).then(setEstado) }, [uid, demo])
  if (!estado || estado === 'sin-configurar' || estado === 'no-soportado') return null

  const prender = async () => {
    setTrabajando(true); setMsg('')
    try { setEstado(demo ? 'listo' : await activarPush(uid)) } catch (e) { setMsg(e.message || 'No se pudo activar') } finally { setTrabajando(false) }
  }
  const apagar = async () => { setTrabajando(true); try { setEstado(demo ? 'apagado' : await desactivarPush(uid)) } finally { setTrabajando(false) } }

  const txt = {
    listo: ['🔔 Avisos activados', 'Te llega una notificación cuando te asignen un partido.'],
    apagado: ['🔕 Activá los avisos', 'Para enterarte al instante cuando te asignen un partido, aunque tengas la app cerrada.'],
    bloqueado: ['🔕 Avisos bloqueados', 'Los bloqueaste en este celular. Habilitalos en Ajustes → Notificaciones del navegador/app y volvé a entrar.'],
    instalar: ['🔕 Avisos en iPhone', 'Primero instalá la app (Compartir → Agregar a inicio) y abrila desde el ícono. Ahí vas a poder activarlos.'],
  }[estado]

  return (
    <div className={`mb-4 rounded-2xl border px-4 py-3 flex items-center gap-3 ${estado === 'listo' ? 'border-emerald-400/30 bg-emerald-400/[0.07]' : 'border-amber-300/40 bg-amber-300/[0.08]'}`}>
      <div className="flex-1 min-w-0">
        <p className="font-bold text-sm">{txt[0]}</p>
        <p className="text-[11px] text-white/55 leading-snug">{msg || txt[1]}</p>
      </div>
      {estado === 'apagado' && <button onClick={prender} disabled={trabajando} className="shrink-0 rounded-xl px-3.5 py-2 bg-amber-300 text-noche text-sm font-black disabled:opacity-50">{trabajando ? '…' : 'Activar'}</button>}
      {estado === 'listo' && <button onClick={apagar} disabled={trabajando} className="shrink-0 text-[11px] text-white/45 underline">Apagar</button>}
    </div>
  )
}
