// Avisos push para árbitros (Firebase Cloud Messaging).
// No es un service worker aparte: el SW de la PWA (sw.js) lo carga con importScripts
// (vite.config.js → workbox.importScripts). Nunca registrar dos service workers en el mismo scope.
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js')

firebase.initializeApp({
  apiKey: 'AIzaSyCVnGRisj-41Ow6RFFIE_UGPdOE-Ik8vAQ',
  authDomain: 'liga-argentina-futsal.firebaseapp.com',
  projectId: 'liga-argentina-futsal',
  messagingSenderId: '203619958560',
  appId: '1:203619958560:web:43edb096026476e9d72145',
})
// Los mensajes traen "notification": Firebase muestra el aviso solo. Al tocarlo abre webpush.fcm_options.link.
firebase.messaging()
