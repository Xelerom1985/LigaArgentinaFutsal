import { useMemo, useState } from 'react'
import { usePartidos } from '../data/partidos'
import { useClubes } from '../data/clubes'
import { useTorneos, torneoDe } from '../data/torneo'
import { grupos, todasLasZonas } from '../data/zonas'
import { fechaCorta, hoyISO } from '../data/categorias'
import { canchaDe, comoLlegar, ordenHora, resumenPartido } from '../data/fixture'
import { compartirResultado } from '../data/compartir'
import { nombreZonas } from './ListaPartidos'
import { useEscudo } from './Escudo'
import { Escudo } from './ClubRow'
import { Atras, Pin, Compartir } from './Iconos'

// Fixture público: fecha → partidos por zona con hora, cancha, "Cómo llegar" y resultado (para compartir)
export default function Fixture({ volver }) {
  const partidos = usePartidos()
  const clubes = useClubes()
  const torneos = useTorneos()
  const escudo = useEscudo()
  const delTorneo = useMemo(() => partidos.filter(p => torneoDe(p) === torneos.actual), [partidos, torneos.actual])
  const hoy = hoyISO()
  const fechas = useMemo(() => [...new Set(delTorneo.map(p => p.fecha))].sort(), [delTorneo])
  const porDefecto = fechas.find(f => f >= hoy) || fechas[fechas.length - 1] || ''
  const [fechaSel, setFechaSel] = useState('')
  const fecha = fechas.includes(fechaSel) ? fechaSel : porDefecto
  const [grupo, setGrupo] = useState('todos')
  const [msg, setMsg] = useState('')

  const delDia = delTorneo.filter(p => p.fecha === fecha && (grupo === 'todos' || todasLasZonas.find(z => z.id === p.zonaId)?.grupo?.id === grupo))
  const porZona = todasLasZonas.map(z => ({ z, lista: delDia.filter(p => p.zonaId === z.id).sort(ordenHora) })).filter(x => x.lista.length)

  const compartir = async p => {
    const r = resumenPartido(p)
    setMsg('Armando la imagen…')
    try {
      await compartirResultado({
        local: p.local, visitante: p.visitante, escudoL: escudo(p.local, p.zonaId), escudoV: escudo(p.visitante, p.visitanteZonaId || p.zonaId),
        zona: nombreZonas(p), fecha: fechaCorta(p.fecha), pl: r.pl, pv: r.pv, detalle: r.detalle,
      })
      setMsg('')
    } catch { setMsg('No se pudo armar la imagen') }
  }

  return (
    <div className="flex flex-col">
      <header className="sticky top-0 z-20 safe-top" style={{ background: 'rgba(6,20,42,0.92)', backdropFilter: 'blur(10px)' }}>
        <div className="flex items-center gap-2 px-2 py-3 max-w-md mx-auto">
          <button onClick={volver} className="w-10 h-10 flex items-center justify-center rounded-full active:bg-white/10" aria-label="Volver"><Atras className="w-6 h-6" /></button>
          <div className="min-w-0">
            <p className="font-display text-2xl leading-none tracking-wide">Fixture</p>
            <p className="text-[11px] text-amber-300/80">{torneos.nombreActual}</p>
          </div>
        </div>
        {fechas.length > 0 && (
          <div className="flex gap-2 overflow-x-auto px-4 pb-2 max-w-md mx-auto no-scrollbar">
            {fechas.map(f => (
              <button key={f} onClick={e => { setFechaSel(f); e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }) }}
                ref={el => f === fecha && el?.scrollIntoView({ inline: 'center', block: 'nearest' })}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold border ${f === fecha ? 'bg-amber-300 text-noche border-amber-300' : 'border-white/15 text-white/65 bg-white/5'}`}>
                {fechaCorta(f)}{f === hoy ? ' · HOY' : ''}
              </button>
            ))}
          </div>
        )}
        <div className="flex gap-2 overflow-x-auto px-4 pb-3 max-w-md mx-auto no-scrollbar">
          {[{ id: 'todos', nombre: 'Todas', color: '#74a9dd' }, ...grupos].map(g => (
            <button key={g.id} onClick={() => setGrupo(g.id)}
              className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold border ${grupo === g.id ? 'text-noche border-transparent' : 'border-white/15 text-white/60'}`}
              style={grupo === g.id ? { background: g.color } : undefined}>{g.nombre}</button>
          ))}
        </div>
      </header>

      <div className="px-4 max-w-md mx-auto w-full flex flex-col gap-5 pt-3 pb-10">
        {!fechas.length && <p className="text-white/50 text-sm text-center py-12">Todavía no hay partidos programados.</p>}
        {fechas.length > 0 && !porZona.length && <p className="text-white/50 text-sm text-center py-12">No hay partidos de esta zona en la fecha elegida.</p>}
        {porZona.map(({ z, lista }) => (
          <section key={z.id}>
            <h3 className="font-display text-xl tracking-wider mb-2 flex items-center gap-2" style={{ color: z.grupo?.color }}>
              <span className="inline-block w-1.5 h-4 rounded-full" style={{ background: z.grupo?.color }} />{z.nombre}
            </h3>
            <div className="flex flex-col gap-2">
              {lista.map(p => {
                const r = resumenPartido(p)
                const link = comoLlegar(p, clubes)
                return (
                  <div key={p.id} className="rounded-2xl border border-white/10 bg-white/[0.06] px-3 py-3">
                    <div className="flex items-center justify-between text-[11px] mb-2">
                      <span className="font-black text-base text-amber-300 tabular-nums">{p.hora || 'Hora a confirmar'}</span>
                      {p.visitanteZonaId && p.visitanteZonaId !== p.zonaId && <span className="text-white/40 uppercase tracking-wider truncate ml-2">{nombreZonas(p)}</span>}
                    </div>
                    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                      {[[p.local, p.zonaId, r.pl], null, [p.visitante, p.visitanteZonaId || p.zonaId, r.pv]].map((x, i) => x === null
                        ? <span key={i} className="font-display text-xl text-white/35 text-center">{r.jugadas ? `${r.pl} - ${r.pv}` : 'VS'}</span>
                        : (
                          <div key={i} className="flex flex-col items-center text-center gap-1 min-w-0">
                            <Escudo club={{ nombre: x[0], escudo: escudo(x[0], x[1]) }} size="w-11 h-11" />
                            <span className="text-xs font-bold leading-tight break-words">{x[0]}</span>
                          </div>
                        ))}
                    </div>
                    {r.jugadas > 0 && <p className="text-[10px] text-white/40 text-center mt-1">Puntos sumando {r.jugadas} de {r.total} categorías</p>}
                    <div className="flex items-center gap-2 mt-3 pt-2.5 border-t border-white/10">
                      <span className="flex-1 min-w-0 text-xs text-white/65 truncate"><Pin className="w-3.5 h-3.5 inline -mt-0.5 text-celeste" /> {canchaDe(p)}</span>
                      {link && <a href={link} target="_blank" rel="noopener noreferrer" className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold bg-celeste/20 text-celeste">Cómo llegar</a>}
                      {r.jugadas > 0 && <button onClick={() => compartir(p)} className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold bg-white/10 flex items-center gap-1"><Compartir className="w-3.5 h-3.5" /> Compartir</button>}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        ))}
      </div>
      {msg && <div className="fixed bottom-6 left-4 right-4 z-50 max-w-md mx-auto bg-white text-noche text-sm font-bold rounded-xl px-4 py-2 shadow-xl text-center">{msg}</div>}
    </div>
  )
}
