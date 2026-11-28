import { useEffect, useRef, useState } from 'react'
import { Atras, Lupa, Check, Cruz, Usuario } from './Iconos'
import { buscarJugador, WEB_JUGADORES } from '../data/jugadores'
import { contarAccion } from '../data/metricas'

// Ficha virtual: ¿el jugador está habilitado? (consulta por DNI al sistema de fichas de la Liga)
// ¿ligaargentina.net ya acepta consultas desde nuestra app? Se recuerda en el celular para abrir directo
const CLAVE = 'laf_api_jugadores'
const leerPermiso = () => { try { return localStorage.getItem(CLAVE) } catch { return null } }
const guardarPermiso = v => { try { localStorage.setItem(CLAVE, v) } catch {} }
const enDemo = () => import.meta.env.DEV && !!new URLSearchParams(location.search).get('demo')

export default function ConsultaJugador({ volver, dniInicial = '', arbitro = false }) {
  const [dni, setDni] = useState(dniInicial)
  // Sin permiso confirmado: se abre DIRECTO la página oficial (sin esperar la prueba)
  const [estado, setEstado] = useState(() => (dniInicial || enDemo() || leerPermiso() === 'si') ? { tipo: 'nada' } : { tipo: 'bloqueado' })
  const input = useRef(null)

  const buscar = async (valor = dni) => {
    const limpio = String(valor).replace(/\D/g, '')
    if (limpio.length < 6) return setEstado({ tipo: 'corto' })
    setEstado({ tipo: 'buscando' })
    contarAccion('consulta-dni')
    setEstado(await buscarJugador(limpio))
    input.current?.blur()
  }
  useEffect(() => {
    if (dniInicial) return void buscar(dniInicial)
    input.current?.focus()
    if (enDemo()) return
    // En segundo plano: ¿ya nos habilitaron? Si sí, la próxima vez (y ahora, si no empezó a usar su página) va nuestra ficha
    buscarJugador('0').then(r => {
      const ok = r.tipo === 'no-existe' || r.tipo === 'ok'
      if (r.tipo === 'bloqueado' || ok) guardarPermiso(ok ? 'si' : 'no')
      if (ok) setEstado(e => e.tipo === 'bloqueado' ? { tipo: 'nada' } : e)
      else if (r.tipo === 'bloqueado') setEstado(e => e.tipo === 'nada' ? r : e)
    })
  }, []) // eslint-disable-line

  return (
    <div className="flex flex-col">
      <header className="sticky top-0 z-20 safe-top" style={{ background: 'rgba(6,20,42,0.92)', backdropFilter: 'blur(10px)' }}>
        <div className="flex items-center gap-2 px-2 py-3 max-w-md mx-auto">
          <button onClick={volver} className="w-10 h-10 flex items-center justify-center rounded-full active:bg-white/10" aria-label="Volver">
            <Atras className="w-6 h-6" />
          </button>
          <div className="min-w-0">
            <p className="font-display text-2xl leading-none tracking-wide">Ficha de jugador</p>
            <p className="text-[11px] text-white/45">{arbitro ? 'Verificá si puede jugar antes del partido' : '¿Está habilitado para jugar?'}</p>
          </div>
        </div>
      </header>

      {estado.tipo === 'bloqueado' ? <PaginaOficial /> : (
      <div className="px-4 max-w-md mx-auto w-full flex flex-col gap-4 pb-10 pt-2">
        <form onSubmit={e => { e.preventDefault(); buscar() }}
          className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] p-1.5 pl-4 focus-within:border-celeste">
          <Lupa className="w-5 h-5 text-white/40 shrink-0" />
          <input ref={input} value={dni} onChange={e => setDni(e.target.value.replace(/\D/g, '').slice(0, 9))}
            inputMode="numeric" autoComplete="off" placeholder="DNI del jugador"
            className="flex-1 min-w-0 bg-transparent outline-none text-[20px] tracking-[0.08em] font-bold placeholder:font-normal placeholder:tracking-normal placeholder:text-white/35 placeholder:text-base" />
          <button type="submit" disabled={estado.tipo === 'buscando'}
            className="rounded-full bg-celeste text-noche font-bold text-sm px-5 py-2.5 disabled:opacity-50">
            {estado.tipo === 'buscando' ? 'Buscando…' : 'Buscar'}
          </button>
        </form>

        <Resultado estado={estado} />

        <p className="text-[11px] text-white/35 text-center leading-relaxed">
          Datos del registro oficial de jugadores de la Liga ({WEB_JUGADORES.replace('https://', '')}).
          Si algo no coincide, consultalo con la Liga.
        </p>
      </div>
      )}
    </div>
  )
}

// Mientras ligaargentina.net no habilite nuestra app (CORS): su página de consulta adentro de la nuestra
function PaginaOficial() {
  const [cargo, setCargo] = useState(false)
  return (
    <div className="flex flex-col w-full max-w-md mx-auto px-3 pb-3" style={{ height: 'calc(100dvh - 72px)' }}>
      <p className="text-[11px] text-white/45 text-center py-2">Registro oficial de jugadores de la Liga · escribí el DNI abajo</p>
      <div className="relative flex-1 rounded-2xl overflow-hidden border border-white/10 bg-white">
        {!cargo && <div className="absolute inset-0 flex items-center justify-center text-noche/50 text-sm">Cargando…</div>}
        <iframe src={WEB_JUGADORES} title="Consulta de jugadores - Liga Argentina de Futsal" onLoad={() => setCargo(true)}
          className="w-full h-full border-0" referrerPolicy="no-referrer" />
      </div>
    </div>
  )
}

function Resultado({ estado }) {
  const caja = 'rounded-2xl border px-4 py-4 text-sm leading-relaxed'
  switch (estado.tipo) {
    case 'nada': return (
      <div className={`${caja} border-white/10 bg-white/[0.04] text-white/55 text-center`}>
        Escribí el DNI sin puntos y tocá <b className="text-white/80">Buscar</b>.
      </div>
    )
    case 'corto': return <p className="text-sm text-amber-300 text-center">Revisá el DNI: tiene que tener al menos 6 números.</p>
    case 'buscando': return <div className="h-40 rounded-2xl bg-white/[0.05] animate-pulse" />
    case 'no-existe': return (
      <div className={`${caja} border-white/15 bg-white/[0.05] text-center`}>
        <p className="font-bold">No hay ningún jugador con ese DNI.</p>
        <p className="text-white/50 text-xs mt-1">Revisá el número o consultalo con la Liga.</p>
      </div>
    )
    case 'muchas': return <p className={`${caja} border-amber-300/40 bg-amber-300/10 text-center`}>Muchas búsquedas seguidas. Esperá un minuto y volvé a intentar.</p>
    case 'error': return <p className={`${caja} border-red-400/40 bg-red-400/10 text-center`}>No se pudo consultar. Revisá la conexión y probá de nuevo.</p>
    case 'bloqueado': return (
      <div className={`${caja} border-amber-300/40 bg-amber-300/10 flex flex-col gap-3`}>
        <p><b className="text-amber-200">La consulta todavía no se puede hacer desde esta app</b> (o no hay conexión). Mientras tanto podés consultarlo en la página oficial de fichas:</p>
        <a href={WEB_JUGADORES} target="_blank" rel="noopener noreferrer"
          className="rounded-xl bg-amber-300 text-noche font-bold text-center py-2.5">Abrir ligaargentina.net</a>
      </div>
    )
    case 'ok': return <Ficha j={estado.jugador} />
    default: return null
  }
}

function Ficha({ j }) {
  const [sinFoto, setSinFoto] = useState(false)
  const alguno = j.torneos.some(t => t.habilitado)
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.05] overflow-hidden float-in">
      <div className="flex gap-4 p-4">
        <div className="w-24 aspect-[4/5] rounded-xl overflow-hidden bg-noche-dark border border-white/10 shrink-0 flex items-center justify-center">
          {j.foto && !sinFoto
            ? <img src={j.foto} alt="Foto del jugador" className="w-full h-full object-cover" onError={() => setSinFoto(true)} />
            : <Usuario className="w-10 h-10 text-white/25" />}
        </div>
        <div className="min-w-0 flex flex-col">
          <p className="font-display text-[26px] leading-none tracking-wide">{j.nombre}</p>
          <p className="text-xs text-white/50 font-mono mt-1">DNI {j.dni}</p>
          <dl className="mt-2 text-xs flex flex-col gap-0.5">
            {j.nacimiento && <div><dt className="inline text-white/40">Nacimiento </dt><dd className="inline font-bold">{j.nacimiento}</dd></div>}
            {j.sexo && <div><dt className="inline text-white/40">Sexo </dt><dd className="inline font-bold">{j.sexo}</dd></div>}
          </dl>
          {j.liga && <p className="text-[11px] text-celeste mt-auto pt-2 font-bold">{j.liga}</p>}
        </div>
      </div>

      <div className="px-4 pb-4 flex flex-col gap-2">
        <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Estado por torneo</p>
        {!j.torneos.length && <p className="text-sm text-white/55">Sin torneos activos: no figura inscripto en ningún torneo.</p>}
        {j.torneos.map(t => (
          <div key={t.torneo + t.club} className={`rounded-xl border px-3 py-3 flex items-center gap-3 ${t.habilitado ? 'border-emerald-400/40 bg-emerald-400/10' : 'border-red-400/45 bg-red-500/10'}`}>
            <span className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${t.habilitado ? 'bg-emerald-400 text-noche' : 'bg-red-500 text-white'}`}>
              {t.habilitado ? <Check className="w-5 h-5" /> : <Cruz className="w-5 h-5" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] uppercase tracking-widest text-white/45 font-bold">Torneo {t.torneo}</p>
              <p className="font-bold truncate">{t.club}</p>
              <p className={`text-xs font-black tracking-wide ${t.habilitado ? 'text-emerald-300' : 'text-red-300'}`}>
                {t.habilitado ? 'HABILITADO' : 'INHABILITADO'}{!t.habilitado && t.motivo ? <span className="font-normal text-white/70"> · {t.motivo}</span> : null}
              </p>
            </div>
          </div>
        ))}
        {j.torneos.length > 0 && !alguno && <p className="text-xs text-red-300">No puede jugar en ningún torneo por ahora.</p>}
      </div>
    </div>
  )
}
