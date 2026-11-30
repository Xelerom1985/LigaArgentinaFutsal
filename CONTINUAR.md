# CHECKPOINT — Liga Argentina de Futsal (app UNIFICADA)
_Última actualización: 30/11/2026 noche — checkpoint completo, sigue en la NOTEBOOK con Blaze (ver "SEGUIR MAÑANA")_ · antes: 29/11/2026 noche (PC de casa: ficha de jugador por DNI + interruptor en Backoffice + icono Web; todo publicado, HEAD be45e60 + este checkpoint)_
> ## ▶ SEGUIR MAÑANA EN LA NOTEBOOK (checkpoint 30/11, HEAD f4ee672, Firebase = index-Dd5wGkyd.js): ACTIVAR BLAZE
> 1. `cd C:\Users\fflsonct\LigaArgentinaFutsal` → `git pull origin main` → `npm install` (hay dependencias nuevas: qrcode) → `cd functions` → `npm install` → `cd ..`.
> 2. **Fernando**: pasar el proyecto a Blaze (https://console.firebase.google.com/project/liga-argentina-futsal/usage/details, usar la cuenta de facturación de JF-PDF Licencias, que ya es Blaze) y crear presupuesto USD 5 con avisos 50/90/100 % SOLO para este proyecto.
> 3. **Fernando**: generar clave Web Push (Configuración del proyecto → Cloud Messaging → Certificados web push → Generar par de claves) y pasarla (es pública).
> 4. Claude: poner la clave en `src/data/push.js` (VAPID) y `PUSH_ACTIVO = true` en `vite.config.js`; `firebase deploy --only functions` (aceptar limpieza automática de imágenes viejas de Artifact Registry), `--only database`, build + `--only hosting`.
> 5. Probar con un árbitro de prueba en celular real (Android y, si hay, iPhone con la app instalada): Activar avisos → asignarle un partido desde Admin → que llegue la notificación → Aceptar/Rechazar → el admin ve ✅/❌.
> 6. Backups: escribir la Cloud Function de backup semanal (lunes madrugada) a la carpeta de Drive `1NtGGdTbF_Be1CFQ-EJA43AkKf-sgto-b`; Fernando comparte esa carpeta como Editor con la cuenta de servicio del proyecto (pasarle el mail). Después, "Cerrar torneo" (antes del fin del Apertura).
> 7. Pendientes chicos para antes de febrero: lista de partidos del admin agrupada/plegada por fecha; separar código de Admin/Backoffice (carga diferida) para que el público no lo baje.
>
> **30/11 (PC de casa) — FIXTURE + COMPARTIR + ÁRBITROS ACEPTAN (publicado, reglas incluidas):**
> - **SIN HORA (Fernando, 30/11): no quiere hora en los partidos, ni al asignar ni en el Fixture. Se sacó todo; el botón dice "Día y cancha de cada partido". Orden = orden de carga (`ordenPartidos`). La regla `hora` quedó en database.rules.json pero no se usa.**
> - Partidos tienen `cancha` (texto ≤120; vacía = "Cancha de <local>" y "Cómo llegar" usa la ubicación del club local; si es texto, busca esa dirección en Maps). Se cargan en Asignar partido (paso final) y se editan en el partido (admin, "Hora y cancha"). Helpers en `src/data/fixture.js` (canchaDe, comoLlegar, ordenHora, resumenPartido, respuestaDe, RESPUESTA).
> - Botón **Fixture** en el inicio (debajo de Mi club) → `#fixture` (`src/components/Fixture.jsx`): chips de fechas del torneo en curso (arranca en la próxima), filtro por grupo, por zona con hora, escudos, puntos si hay resultados, cancha + Cómo llegar + Compartir.
> - **Compartir como imagen** (`src/data/compartir.js`, PNG 1080x1350 con logo): "Compartir esta tabla" en cada tabla y "Compartir" en cada partido con resultados del Fixture. Usa el menú de compartir del celular (WhatsApp/IG) o descarga en PC. Backoffice cuenta `compartio-imagen`.
> - **Árbitros aceptan/rechazan:** `partidos/{id}/respuesta` {estado aceptado|rechazado, uid, cuando, motivo?} (escribe solo el árbitro asignado y activo; uid debe ser el asignado). Al cambiar árbitro el admin la borra (respuesta: null). En el panel del árbitro aparece arriba "Te asignaron partidos nuevos" con ✓ Aceptar / ✕ Rechazar (motivo opcional) y en el inicio el botón "Mis partidos" muestra un globo rojo con la cantidad. El admin ve ✅ Aceptó / ❌ Rechazó / ⏳ Sin responder en la lista y en el partido (con motivo). **Es aviso DENTRO de la app; la notificación push con la app cerrada necesita Cloud Functions = plan Blaze (como Recordatorios). Pendiente decidir.**
> - **BACKUPS (30/11, decisión de Fernando):** al terminar cada torneo → botón "Cerrar torneo" (SuperAdmin): backup (Excel con tablas finales + partidos, y JSON completo de la base) + borrar partidos del torneo + aviso a los celulares para vaciar su caché + arrancar el siguiente. Clubes/escudos/árbitros/admins quedan. Público ve solo el torneo en curso. **TODOS los backups van a esta carpeta de Drive:** https://drive.google.com/drive/folders/1NtGGdTbF_Be1CFQ-EJA43AkKf-sgto-b (id `1NtGGdTbF_Be1CFQ-EJA43AkKf-sgto-b`). Plan: Cloud Function (requiere Blaze) con la cuenta de servicio del proyecto compartida como Editor en esa carpeta → backup semanal automático + backup al cerrar torneo. Hacer antes del fin del Apertura.
> **29/11:** al pie del inicio hay 4 iconos: Facebook, Instagram, Mail y **Web** (https://ligaargentina2026.shop/, globo verde). Ver también secciones 0000 (ficha de jugador) y 000 (lanzamiento PWA).

> Para la próxima sesión de Claude: leé este archivo completo antes de hacer nada.
> El usuario (Fernando) habla en español rioplatense, quiere todo guardado en Drive y no le gusta que le pidan confirmación.
> Inauguración: **febrero 2027 con el Torneo Apertura 2027**; Clausura desde mitad de año hasta fin de 2027. Hay tiempo: se siguen haciendo mejoras.

## 0000. Ficha de jugador por DNI (28/11/2026, PC de casa) — PUBLICADO, FALTA HABILITACIÓN DEL OTRO SISTEMA
**Fernando le hace la app a la misma Liga; la Liga pidió integrar la consulta de DNI** de su sistema de fichas `https://ligaargentina.net` (Next.js en AWS, otro programador; registro de jugadores con login de la Liga, multi-liga).
- API pública: `GET https://api.ligaargentina.net/public/players/{dni}` → 200 `{dni, firstName, lastName, birthDate, sex, photoUrl ("/public/players/{dni}/photo"), league, subscriptions:[{tournament, club, canPlayNow, tournamentBanned, tournamentBanUntil, tournamentBanReason}]}`; 404 `{error:"No existe un jugador con ese DNI."}`; límite 30 consultas/min por IP (429).
- **BLOQUEO:** CORS responde `access-control-allow-origin: https://ligaargentina.net` → desde nuestra app el navegador la bloquea. **Pedirle a la Liga/su programador que agregue `https://liga-argentina-futsal.web.app`** (y si se puede `http://localhost:5181` para probar). Un proxy no sirve: Firebase Functions pide plan Blaze y todos compartirían la IP del proxy (límite 30/min). La foto sí carga (es `<img>`).
- En la app: tarjeta **"Ficha de jugador"** en el inicio (debajo de Mi club) y botón **"Consultar jugador por DNI"** en el panel del árbitro → `#jugador` o `#jugador/<dni>` (`src/components/ConsultaJugador.jsx`, `src/data/jugadores.js`). Muestra foto, nombre, DNI, nacimiento, sexo, liga y **estado por torneo** (verde HABILITADO / rojo INHABILITADO con motivo y fecha). Mientras siga el bloqueo (28/11, commit da897e3): al abrir la ficha se hace una consulta de prueba (`buscarJugador('0')`); si el navegador la bloquea, muestra **la página de ligaargentina.net adentro de la app (iframe)** con nuestro encabezado (su sitio no tiene X-Frame-Options ni CSP, se puede embeber; si lo agregan, se rompe). En cuanto habiliten el origen, se usa sola nuestra ficha (no hay que publicar nada). Mensaje para su programador ya armado (pedido de CORS para liga-argentina-futsal.web.app y localhost:5181).
- Dev: `?demo=…` con DNI 11111111 (habilitado) y 22222222 (inhabilitado). DNI real de prueba: el de Fernando (pasado por él; no guardarlo en el código).
- Backoffice cuenta "Consultas de jugador por DNI". No se guarda nada de los jugadores en Firebase.
- Botón del inicio: celeste con letras oscuras, círculo verde con tilde blanco y flecha blanca (pedido de Fernando).
- **29/11: interruptor SÍ / NO** en Backoffice → Resumen ("Botón Ficha de jugador"): guarda `/config/fichaJugador` (booleano; solo SuperAdmin escribe, regla `.validate isBoolean`; si no existe = SÍ). Con NO desaparece de la pantalla principal para todos al instante; el botón del panel de árbitros sigue (Fernando pidió solo la pantalla principal). Hook: `useTorneos().fichaJugador`, `ponerFichaJugador(v)` en `src/data/torneo.js`. En `?demo=super` se prueba sin tocar la base.

## 000. Lanzamiento como PWA + instalación (27/11/2026, PC de casa) — PUBLICADO
**Decisión (27/11): se lanza en febrero como PWA, sin tiendas.** Play Store queda para después (ideal con cuenta de ORGANIZACIÓN a nombre de la Liga: USD 25 una vez + D-U-N-S, evita la prueba cerrada de 12 personas x 14 días de las cuentas personales; empaquetar como TWA con PWABuilder + `assetlinks.json` en Firebase). App Store solo si se suman notificaciones push (si no, Apple rechaza "web envuelta"; USD 99/año + Mac o Codemagic).
- **Inicio, abajo de todo** (arriba de "Desarrollada por"): botón **"¿Cómo instalar la app?"** (si ya está instalada dice "Compartí la app") y 3 iconos: **Facebook** (facebook.com/LigaArgentinaFutbolSala), **Instagram** (@ligaargentinadefutbolsala), **Mail** (oficial@ligaargentinadefutsal.com). Componentes `BotonInstalar` y `Redes` en `Home.jsx`.
- **Página `#instalar`** (`src/components/ComoInstalar.jsx`): pestañas Android / iPhone (se elige sola), pasos con dibujitos que marcan dónde tocar, botón "Instalar ahora" cuando Chrome lo permite, aviso si se abrió desde Instagram/Facebook/WhatsApp (ahí no se puede instalar), QR, Compartir / Copiar link, "Bajar cartel con QR para imprimir" (PNG A4 hecho en el navegador).
- `src/data/instalacion.js`: guarda el aviso `beforeinstallprompt` para usarlo desde el cartel de abajo y desde la página (`useInstalacion`). El cartel de iPhone (`Instalar.jsx`) tiene link "Ver cómo".
- Dependencia nueva: **`qrcode@1.5.4`**. Backoffice cuenta la acción "compartio".
- **Cartel para imprimir/redes** en `G:\Mi unidad\.claude\liga-argentina-futsal\cartel\`: `Cartel-QR-Liga-Futsal.pdf` (A4), `.png` (300 dpi), `(para Instagram).jpg`; fondo hecho con **Gemini** (`fondo-gemini.png`, cancha techada + pelota con destellos), logo, cinta amarilla "¡DESCARGÁ LA APP!", QR con logo al centro → `https://liga-argentina-futsal.web.app/#instalar` (verificado que se lee, también achicado). `cartel.py` lo regenera: `python cartel.py <logo.png> <qr.png> <salida.png> [fondo.png]` (Pillow, fuentes Impact y Segoe UI Bold). A Fernando le gustó ("quedó excelente").

## 00. Backoffice del SuperAdmin (25/11/2026, notebook) — PUBLICADO
Pedido de Fernando: **el SuperAdmin es para controlar/monitorear la app (backoffice)**; partidos, fechas, árbitros, clubes y planillas son del **Admin de la Liga**.
- Al entrar con el PIN de SuperAdmin, `#admin` muestra **`src/super/Backoffice.jsx`**. Pestañas:
  - **Resumen:** celulares con la app abierta ahora, personas por día / nuevas / aperturas (hoy, 7 y 30 días), gráfico de 30 días, Android/iPhone/PC, app instalada vs navegador, horas de uso. Casilla "No contar este celular".
  - **Qué miran:** pantallas, tablas por zona, zonas, clubes de Mi club, "Cómo llegar", instalaciones.
  - **Consumo:** medidores contra el plan gratis (descarga de la base 10 GB/mes con proyección, hosting 360 MB/día, espacio 1 GB con planillas), qué hay en la base (partidos y cuántos son de prueba, clubes, planillas, árbitros, admins), links a la consola de Firebase.
  - **Errores** (errores JS de los celulares, 14 días, botón Borrar), **Accesos** y **Torneo** (se sacaron del panel de Admin).
  - Botón "Abrir el panel de Admin" → `#gestion` (el panel de Admin normal, con botón "Backoffice" para volver).
- **Métricas anónimas** en `src/data/metricas.js` (nada personal, solo contadores; no corre en dev ni en demo):
  - `/metricas/d/{dia AR}/{grupo}/{clave}` = número. Grupos fijos: gen, disp, modo, horas, vistas, zonas, tablas, miclub, acc, kb. Se mandan juntos con `increment()` cada 15 s o al salir.
  - `/metricas/e/{dia}/{hash}` {msg, n} errores (máx. 5 por sesión). `/metricas/vivo/{celular}` con onDisconnect.
  - Consumo **estimado**: `contarBajada(val)` en cada lectura de la base (partidos, clubes, config, admin, planillas) x1,2 por protocolo; hosting por `transferSize` + `__APP_KB__` (vite.config.js) la primera vez que se instala el service worker. **Si se agrega otra lectura de la base, llamar `contarBajada`.**
  - Las planillas nuevas guardan `tam` en `partidos/{id}/hojas/{i}` (las viejas se estiman 700 KB).
  - El celular del SuperAdmin no cuenta en uso (`localStorage laf_m_staff`).
- **Reglas** `metricas`: lectura y borrado solo SuperAdmin; contadores solo suben (máx. +50000 por escritura) y con claves `[a-z0-9-]`. Probado con curl: leer/borrar/grupo inventado/salto grande → Permission denied; contador válido OK.
- Probar: `?demo=super` (métricas de prueba en `src/demo.js`).
- En la notebook se corrió `npm install` (en la copia local, faltaba jszip) y **`firebase deploy` anda desde la notebook**.

## 0. Zonas Baby y Femenino 8va eliminadas (25/11/2026) — APLICADO Y PUBLICADO
**Se sacaron de la app las zonas "Baby · Cat. 2013" (Zona 1 y 2) y "Femenino · 8va" (Lanús, Zona 1, Zona 2).**
Commit `ed5c889` (hecho desde la nube, vía GitHub). Aplicado en la PC de casa el 25/11: pull, build y deploy hechos;
bundle regenerado, `src/` de Drive al día y escudos `baby-*`/`fem-*` borrados de Drive.
**Falta:** que Fernando entre una vez a Admin → Clubes en la app publicada (ahí se borran de Firebase los clubes de esas zonas). **Verificado 25/11 a la noche: siguen los 45** (baby-1 8, baby-2 7, fem-1 10, fem-2 11, fem-lanus 9; total 179). Como SuperAdmin: Backoffice → "Abrir el panel de Admin" → Clubes.

Qué cambió:
- `src/data/zonas.js`: sin los grupos `baby` y `femenino`.
- `src/data/escudos.js`: sin los alias "Mismo club escrito distinto en Baby / Femenino".
- `public/escudos/baby-*` y `fem-*` (9 imágenes) borradas.
- `src/components/Home.jsx` y `src/admin/NuevoPartido.jsx`: el regex del nombre corto ya no menciona Femenino/Baby.
- `src/data/clubes.js`: `aLista` ignora clubes cuya `zonaId` no existe (exporta `zonaValida`).
  → Los clubes de Baby/Femenino que siguen en Firebase **no se ven** en ningún lado.
- `src/admin/AdminClubes.jsx`: `asegurarBase()` **borra de /clubes** los clubes de zonas inexistentes
  la primera vez que un admin abre la pestaña Clubes después del deploy. (Entrar a Admin → Clubes una vez.)
- **NO** se tocaron las categorías "Reserva Femenino" y "1ra Femenino" (son categorías de los partidos de las zonas normales).
- Si hay partidos de prueba en zonas baby-*/fem-* van a mostrar el id de zona; igual hay que borrar los de prueba antes de febrero.
- Probado en navegador (modo Pixel 7): inicio sin Baby/Femenino, buscador sin esos clubes, admin sin errores.

## 1. Dónde está todo
- **Producción:** https://liga-argentina-futsal.web.app (Firebase `liga-argentina-futsal`, Hosting + Realtime Database + Auth email/password).
- **Código — FUENTE PRINCIPAL: GitHub** `https://github.com/Xelerom1985/LigaArgentinaFutsal` (privado, rama `main`).
  - Flujo: **`git pull` al empezar y `git push` al terminar cada cambio.** Hay otra sesión de Claude en la nube que trabaja sobre el mismo repo.
  - PC de casa: `C:\Users\Fernando Flores\LigaArgentinaFutsal` (remoto `github`, `main` sigue a `github/main`; launch "LigaArgentinaFutsal" en `~\.claude\launch.json`, puerto 5181).
  - Notebook: `C:\Users\fflsonct\LigaArgentinaFutsal` (AL DÍA desde 25/11; ahí el remoto se llama **`origin`** → `git pull origin main`; node_modules instalado; launch "LigaArgentinaFutsal" puerto 5181).
  - `CONTINUAR.md` del repo es copia de este archivo (para la sesión de la nube): si se cambia uno, copiar al otro.
  - **Respaldo** en Drive (esta carpeta): copia de `src/` + `database.rules.json` + `liga-argentina-futsal.bundle` (repo completo; regenerarlo en los checkpoints con `git bundle create … --all`).
- **No correr `npm install` dentro de Drive.**
- Deploy: `npm run build` + `firebase deploy --only hosting` (y `--only database` si cambian las reglas). Anda en la PC de casa y en la notebook.
- Probar sin PIN (solo en dev): `?demo=super`, `?demo=admin`, `?demo=arbitro` (datos de `src/demo.js`).
- La app vieja de árbitros (`liga-argentina-arbitros.web.app`, repo `C:\Users\Fernando Flores\LigaArgentinaArbitros`) ahora solo **redirige** a la unificada.

## 2. Qué tiene la app
- **Inicio:** logo, cartel "TORNEO APERTURA 2027", tarjeta **★ Mi club**, selector **Clubes y ubicaciones / Tablas de posiciones**, zonas en botones (Elite, Premier, Diamante, Copas).
  - Arriba a la **izquierda: Admin** (SuperAdmin y Admin de la Liga). Arriba a la **derecha: Árbitros**.
- **Clubes y ubicaciones:** zonas → clubes → "Cómo llegar" (Google Maps). Buscador.
- **Tablas:** por zona, **General** (suma todas las categorías) + las 11 categorías siempre visibles. 3 pts ganado, 1 empate, 0 perdido, sin goles. Desempate: más PG, menos PP. Cada club suma en su zona (partidos entre zonas cuentan para los dos). Filtradas por torneo (selector si hay más de uno).
- **Mi club:** se elige y se guarda en el celular. Pestañas Resumen, Tabla, Partidos, Ubicación.
- **Árbitros (PIN 4 dígitos):** "Mis partidos" → semáforo por categoría, **✕ roja para cancelar una categoría con motivo**, clip para subir la planilla firmada, "Guardar resultados". Opción de **entrar con huella** después del PIN.
- **Admin:**
  - **SuperAdmin = Fernando**, cuenta `admin@liga-argentina-futsal.app`. PIN inicial 2026; Fernando lo cambia él mismo a uno de **9 dígitos** desde Accesos → "Cambiar mi PIN" (no guardarlo en archivos).
  - **Admin de la Liga** = PIN de 4 dígitos, creado por el SuperAdmin en **Accesos**. Puede hacer TODO menos cambiar el torneo y ver Accesos.
  - SuperAdmin entra al **Backoffice** (ver sección 00); desde ahí abre el panel de Admin.
  - Panel de Admin, pestañas: **Partidos**, **Árbitros**, **Planillas** (ZIP por fecha), **Clubes**.
- **Planillas firmadas:** se borran **todos los domingos a las 6:00 (hora argentina)**.
- **Ahorro de descarga:** **cualquier escritura nueva sobre /partidos tiene que poner `act: ACT()`.** Borrar un partido = `{ borrado: true, act }`.

## 3. Base de datos (Realtime Database)
- `/clubes/{id}` {nombre, zonaId, escudo, ubicacion}: lectura pública.
- `/partidos/{id}` {fecha, zonaId, visitanteZonaId, local, visitante, categorias[], resultados{i: L|E|V|C}, cancelaciones{i: {motivo}}, hojas{i: meta}, arbitroUid, arbitroNombre, estado, torneo, act, borrado}: lectura pública.
- `/hojas/{pid}/{i}` (data URL de la planilla): privado.
- `/arbitros/{uid}`, `/admins/{uid}`, `/config` {torneoActual, torneos}.
- `/metricas` {d, e, vivo}: métricas anónimas, lectura solo SuperAdmin (ver sección 00).
- Reglas en `database.rules.json`. La misma cuenta de "semana" está en `src/data/limpieza.js`.

## 4. Pendientes / ideas
1. ~~Entrar una vez a Admin → Clubes~~ HECHO: el 28/11 el Backoffice muestra 134 clubes (antes 179) → los 45 de Baby/Femenino ya se borraron. Consumo al 28/11: base 598 KB de 10 GB este mes, hosting peor día 5,2 MB de 360 MB, espacio 19 KB de 1 GB; 6 personas nuevas en 7 días, 22 aperturas, 63% Android y app instalada.
2. **Datos que hay que pedir a la Liga** (lista rearmada el 25/11 en 7 bloques: zonas y clubes, escudos, sedes, fixture, árbitros, administradores, reglamento de puntos): árbitros, PIN de Admin, zonas y clubes definitivos 2027, nombres oficiales unificados, direcciones de sedes, escudos, logo HD, fixture, día/hora/cancha, reglamento de puntos (W.O., suspendidos, sanciones, desempate), quién baja las planillas.
3. **Puntos de categorías canceladas**: hoy NO suman. Definir a quién se asignan.
4. **2026 reservado**: liberarlo para la Liga cuando Fernando confirme que su PIN de SuperAdmin ya es el de 9 dígitos (sacar `PIN_ADMIN_RESERVADO`).
5. Probar en celular real: huella, recepción en vivo de un resultado, ZIP con planillas reales.
6. Borrar los partidos de prueba de noviembre antes de febrero (hoy cuentan para el Apertura 2027).
7. Escudos faltantes: Los Amigos, San José Sur, Sin Fronteras y Bouchard ya NO hacen falta (eran de Baby/Femenino). Revisar los deducidos cuando lleguen los oficiales.
8. ~~Crear el repo de GitHub~~ HECHO 25/11 (Xelerom1985/LigaArgentinaFutsal, privado).
9. Mejoras propuestas el 25/11 (Fernando todavía no eligió): hora y cancha del partido + fixture público "esta fecha", W.O./suspendido/descuentos, historial de cambios de resultados, botón "empezar el torneo de cero" (borrar partidos de prueba), compartir tabla/resultado como imagen por WhatsApp, avisos de la Liga en el inicio, push para Mi club, copia de seguridad semanal descargable.
10. Mirar el Backoffice en unos días: que se llenen las métricas y que el consumo estimado se parezca al de la consola de Firebase (ajustar `PROTOCOLO` en Backoffice.jsx si no).
11. Probar en un iPhone real los pasos de "Cómo instalar" (que coincidan con lo que muestra Safari).
12. Cuando la Liga decida: Play Store como TWA (ver sección 000).
13. **Que el programador de ligaargentina.net habilite nuestro origen (CORS)** → probar la ficha con el DNI de Fernando en la app publicada. Ideas después: verificar jugador desde el partido del árbitro, plantel por club en Mi club (requiere acuerdo, hay menores).
