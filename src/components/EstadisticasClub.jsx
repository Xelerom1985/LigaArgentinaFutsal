import { useMemo, useState } from 'react'
import { CATEGORIAS, fechaCorta } from '../data/categorias'

// Estadísticas de Mi club (como en La Pulga Futsal): General + una por categoría.
// `jugados` = partidos del club con cats [{ cat, r: 'G'|'E'|'P'|'C'|null }], esLocal, rival, fecha.
const COL = { G: 'bg-green-500 text-white', E: 'bg-amber-400 text-noche', P: 'bg-red-500 text-white' }
const pct = s => (s.pj ? Math.round((s.pts / (s.pj * 3)) * 100) : null)

function sumar(lista) {
  const s = { pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 }
  for (const r of lista) {
    if (r === 'G') { s.pg++; s.pts += 3 } else if (r === 'E') { s.pe++; s.pts++ } else if (r === 'P') s.pp++
    else continue
    s.pj++
  }
  return s
}

// Por categoría: historial (más nuevo primero) con el resultado de esa categoría
function porCategoria(jugados) {
  const m = {}
  for (const p of jugados) for (const c of p.cats) {
    if (!c.r || c.r === 'C') continue
    ;(m[c.cat] = m[c.cat] || []).push({ id: p.id, fecha: p.fecha, rival: p.rival, esLocal: p.esLocal, r: c.r })
  }
  return CATEGORIAS.filter(c => m[c]).map(cat => {
    const hist = m[cat]
    return {
      cat, hist,
      tot: sumar(hist.map(h => h.r)),
      local: sumar(hist.filter(h => h.esLocal).map(h => h.r)),
      visit: sumar(hist.filter(h => !h.esLocal).map(h => h.r)),
      racha: hist.slice(0, 5).map(h => h.r),
    }
  })
}

const Caja = ({ titulo, children }) => (
  <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-4">
    {titulo && <p className="text-xs font-black uppercase tracking-widest text-white/50 mb-3">{titulo}</p>}
    {children}
  </div>
)
function Numeros({ s }) {
  return (
    <div className="grid grid-cols-6 gap-1 text-center">
      {[['PJ', s.pj, 'text-white'], ['PG', s.pg, 'text-green-400'], ['PE', s.pe, 'text-amber-300'], ['PP', s.pp, 'text-red-400'], ['PTS', s.pts, 'text-white'], ['%', pct(s) ?? '—', 'text-celeste']].map(([l, v, c]) => (
        <div key={l}><p className={`font-black text-xl ${c}`}>{v}</p><p className="text-[10px] text-white/45">{l}</p></div>
      ))}
    </div>
  )
}
const Barra = ({ valor, color }) => (
  <div className="h-2.5 rounded-full bg-white/10 overflow-hidden"><div className="h-full rounded-full transition-all" style={{ width: `${valor || 0}%`, background: color }} /></div>
)
const Racha = ({ lista }) => (
  <div className="flex gap-1.5">
    {lista.map((r, i) => <span key={i} className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-black ${COL[r]}`}>{r}</span>)}
  </div>
)

export default function EstadisticasClub({ jugados, color = '#74a9dd' }) {
  const cats = useMemo(() => porCategoria(jugados), [jugados])
  const [sel, setSel] = useState('general')
  if (!cats.length) return <p className="text-center text-white/40 text-sm py-8">Todavía no hay resultados cargados para armar estadísticas.</p>
  const general = sumar(cats.flatMap(c => c.hist.map(h => h.r)))
  const ranking = [...cats].sort((a, b) => (pct(b.tot) - pct(a.tot)) || (b.tot.pts - a.tot.pts))
  const c = cats.find(x => x.cat === sel)

  return (
    <div className="flex flex-col gap-4">
      {/* Selector: General ancho completo + categorías en 3 columnas */}
      <div className="grid grid-cols-3 gap-2">
        {[{ cat: 'general' }, ...cats].map(x => (
          <button key={x.cat} onClick={() => setSel(x.cat)}
            className={`rounded-xl px-2 py-2.5 text-xs font-bold border transition ${x.cat === 'general' ? 'col-span-3' : ''} ${sel === x.cat ? 'text-noche border-transparent' : 'border-white/15 bg-white/5 text-white/75'}`}
            style={sel === x.cat ? { background: color } : undefined}>
            {x.cat === 'general' ? 'General · todas las categorías' : x.cat}
          </button>
        ))}
      </div>

      {sel === 'general' ? (
        <>
          <Caja titulo="Totales del club"><Numeros s={general} /><div className="mt-3"><Barra valor={pct(general)} color={color} /></div></Caja>
          <Caja titulo="Rendimiento por categoría">
            <div className="flex flex-col gap-2.5">
              {ranking.map((x, i) => (
                <button key={x.cat} onClick={() => setSel(x.cat)} className="text-left">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold"><span className="text-white/40 mr-1.5">{i + 1}.</span>{x.cat}</span>
                    <span className="text-white/60">{x.tot.pts} pts · <b className="text-white">{pct(x.tot)}%</b></span>
                  </div>
                  <Barra valor={pct(x.tot)} color={i === 0 ? '#22c55e' : color} />
                </button>
              ))}
            </div>
          </Caja>
        </>
      ) : c && (
        <>
          <Caja titulo={c.cat}><Numeros s={c.tot} /><div className="mt-3"><Barra valor={pct(c.tot)} color={color} /></div></Caja>
          <Caja titulo="Racha · últimos partidos"><Racha lista={c.racha} /></Caja>
          <Caja titulo="Local vs visitante">
            {[['De local', c.local], ['De visitante', c.visit]].map(([l, s]) => (
              <div key={l} className="flex items-center gap-3 py-1.5">
                <span className="text-sm w-24 shrink-0">{l}</span>
                <span className="text-xs text-white/60 flex-1">{s.pj ? `${s.pg}G · ${s.pe}E · ${s.pp}P` : 'Sin partidos'}</span>
                <span className="font-black text-sm w-12 text-right">{pct(s) == null ? '—' : pct(s) + '%'}</span>
              </div>
            ))}
          </Caja>
          <Caja titulo="Historial">
            <div className="flex flex-col divide-y divide-white/5">
              {c.hist.map(h => (
                <div key={h.id} className="flex items-center gap-3 py-2 text-sm">
                  <span className="text-white/45 text-xs w-16 shrink-0">{fechaCorta(h.fecha)}</span>
                  <span className="flex-1 min-w-0 truncate">{h.esLocal ? 'vs' : 'en'} {h.rival}</span>
                  <span className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-black ${COL[h.r]}`}>{h.r}</span>
                </div>
              ))}
            </div>
          </Caja>
        </>
      )}
    </div>
  )
}
