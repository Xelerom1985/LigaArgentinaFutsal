// Avisos push para árbitros: cuando el admin le asigna un partido, le llega una notificación al celular
// (aunque tenga la app cerrada). La manda la Cloud Function `avisarPartidoAsignado` (functions/index.js).
// Cada celular guarda su "token" en /avisos/{uid}/{token} (solo el propio árbitro lo escribe).
import { getMessaging, getToken, isSupported } from 'firebase/messaging'
import { getApp } from 'firebase/app'
import { db, ref, set, remove } from '../firebase'

// Clave pública de Web Push (Firebase → Configuración del proyecto → Cloud Messaging → Certificados web push).
// No es secreta. Mientras esté vacía, la opción de avisos no aparece.
export const VAPID = ''

const CLAVE = uid => 'laf_push_' + uid
const leer = k => { try { return localStorage.getItem(k) } catch { return null } }
const guardar = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch {} }
const esIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent)
const instalada = () => window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true

// 'listo' | 'apagado' | 'bloqueado' | 'instalar' (iPhone sin instalar) | 'no-soportado' | 'sin-configurar'
export async function estadoPush(uid) {
  if (!VAPID) return 'sin-configurar'
  if (esIOS() && !instalada()) return 'instalar'
  if (!('Notification' in window) || !(await isSupported().catch(() => false))) return 'no-soportado'
  if (Notification.permission === 'denied') return 'bloqueado'
  return Notification.permission === 'granted' && leer(CLAVE(uid)) ? 'listo' : 'apagado'
}

export async function activarPush(uid) {
  const permiso = await Notification.requestPermission()
  if (permiso !== 'granted') return permiso === 'denied' ? 'bloqueado' : 'apagado'
  const registro = await navigator.serviceWorker.ready
  const token = await getToken(getMessaging(getApp()), { vapidKey: VAPID, serviceWorkerRegistration: registro })
  if (!token) throw new Error('No se pudo activar en este celular')
  const viejo = leer(CLAVE(uid))
  if (viejo && viejo !== token) await remove(ref(db, `avisos/${uid}/${viejo}`)).catch(() => {})
  await set(ref(db, `avisos/${uid}/${token}`), { cuando: Date.now(), disp: esIOS() ? 'iphone' : /android/i.test(navigator.userAgent) ? 'android' : 'pc' })
  guardar(CLAVE(uid), token)
  return 'listo'
}

export async function desactivarPush(uid) {
  const t = leer(CLAVE(uid))
  if (t) await remove(ref(db, `avisos/${uid}/${t}`)).catch(() => {})
  guardar(CLAVE(uid), null)
  return 'apagado'
}
