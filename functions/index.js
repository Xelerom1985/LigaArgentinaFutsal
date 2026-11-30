// Avisos push para árbitros (30/11/2026).
// Cuando a un partido se le asigna un árbitro (nuevo partido con árbitro, o cambio de árbitro),
// se le manda una notificación a todos sus celulares con avisos activados (/avisos/{uid}/{token}).
import { onValueWritten } from 'firebase-functions/v2/database'
import { initializeApp } from 'firebase-admin/app'
import { getDatabase } from 'firebase-admin/database'
import { getMessaging } from 'firebase-admin/messaging'

initializeApp()
const APP = 'https://liga-argentina-futsal.web.app/'
const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
const fechaCorta = iso => { const [a, m, d] = String(iso || '').split('-').map(Number); if (!a) return ''; return `${DIAS[new Date(a, m - 1, d).getDay()]} ${d}/${m}` }

export const avisarPartidoAsignado = onValueWritten(
  { ref: '/partidos/{id}/arbitroUid', region: 'us-central1', instance: 'liga-argentina-futsal-default-rtdb' },
  async ev => {
    const antes = ev.data.before.val(), uid = ev.data.after.val()
    if (!uid || uid === antes) return
    const db = getDatabase()
    const [ps, ts] = await Promise.all([db.ref(`partidos/${ev.params.id}`).get(), db.ref(`avisos/${uid}`).get()])
    const p = ps.val() || {}
    const tokens = Object.keys(ts.val() || {})
    if (!tokens.length || p.borrado) return
    const cuando = [fechaCorta(p.fecha), p.hora ? `${p.hora} hs` : ''].filter(Boolean).join(' · ')
    const r = await getMessaging().sendEachForMulticast({
      tokens,
      notification: { title: '⚽ Te asignaron un partido', body: `${p.local} vs ${p.visitante}${cuando ? ' — ' + cuando : ''}. Entrá para aceptarlo o rechazarlo.` },
      webpush: {
        fcmOptions: { link: APP + '#arbitro' },
        notification: { icon: APP + 'icons/icon-192.png', badge: APP + 'icons/icon-192.png', tag: 'partido-' + ev.params.id, requireInteraction: true },
        headers: { Urgency: 'high' },
      },
      data: { partido: ev.params.id },
    })
    // Tokens viejos (desinstaló la app, cambió de celular): se borran
    const viejos = {}
    r.responses.forEach((x, i) => {
      const c = x.error?.code || ''
      if (c.includes('registration-token-not-registered') || c.includes('invalid-registration-token') || c.includes('invalid-argument')) viejos[tokens[i]] = null
    })
    if (Object.keys(viejos).length) await db.ref(`avisos/${uid}`).update(viejos)
    console.log(`partido ${ev.params.id}: ${r.successCount} avisos enviados, ${r.failureCount} fallidos`)
  },
)
