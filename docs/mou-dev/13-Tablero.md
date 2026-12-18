---

kanban-plugin: board
mou-board-version: 1

---

## 📥 Backlog

- [ ] **F-15** [P2] Modo oscuro completo en panel doctor — **parada 2026-12-02**: Gorka quiere sólo modo claro (D18) #frontend
- [ ] **B-17** [P1] Documento legal para director médico (Gorka). Borradores listos en `legal/`: [[carta-direccion-hospital|carta]], [[consentimiento-informado|hoja de información + consentimiento]] y [[anexo-tratamiento-datos|anexo técnico de tratamiento de datos]]. **Bloqueado por 5 decisiones que no son técnicas** y que hay que resolver con el hospital: (1) quién es el responsable del tratamiento y si hace falta contrato de encargo art. 28 con Mou; (2) región del proyecto Supabase (si no es UE, transferencia internacional); (3) plazo de conservación; (4) contactos reales del responsable y del DPD; (5) si procede comité de ética/EIPD. ⚠️ Corregida en la carta la frase «no se tratarán datos reales ni personales»: los datos están **seudonimizados, no anonimizados**, y siguen siendo datos de salud bajo RGPD — decirle lo contrario al DPD nos deja en mal lugar. Los tres documentos necesitan revisión del DPD antes de enviarse #backend
- [ ] **IA-08** [P1] Indicador en vivo de ángulo durante ejercicio (cubierto por F-13) #ia
- [ ] **IA-10** [P2] Estimación de calidad de movimiento (velocidad, suavidad) #ia
- [ ] **IA-12** [P2] Modo "espejo" autovalidación #ia
- [ ] **OPS-1** [P0] Validación con goniómetro de los `measuredOpen/measuredClosed` (Javi) — **parcialmente hecho 2026-09-09** (IA-19): PIP (R² 0,976 · medio 5,3° · máx 7,9°) y DIP (R² 0,994 · 2,7° / 4,1°) pasan el gate con holgura; **el MCP lo pasa raspando** (10,0° / 14,9°) porque su lectura 2D satura por encima de ~45°. Falta: **más puntos de captura del MCP**, la **hiperextensión** (`clinicalMin −30°`, sin ninguna pose medida) y la **muñeca** (sin calibrar, la herramienta no la mide) #infra
- [ ] **OPS-9** [P2] Migrar `ExerciseSession` y `CalibrationView` a las reglas de react-hooks 7.1 (54 errores: `refs`, `immutability`, `preserve-manual-memoization`) y retirar el `overrides` de OPS-8; valorar también quitar `jspdf` (sin usos en `src/`) #infra #frontend
- [ ] **OPS-7** [P1] **Dos proyectos Vercel desplegando el mismo repo a producción**: `mou-app-v1` y `mou-v1`, ambos vivos (`mou-app-v1.vercel.app` y `mou-v1.vercel.app`) y ambos contra la MISMA base de datos. Decidir cuál es la buena, apagar la otra y fijar `NEXT_PUBLIC_APP_URL` — hoy el QR del paciente embebe el host desde el que lo generó el médico, así que según por dónde entre Javi el paciente recibe una URL u otra #infra
- [ ] **OPS-2** [P1] Deploy a Vercel preview el 2026-05-14 + QA en iPhone real #infra
- [ ] **IA-15** [P2] [Fase 2] D15: cámara mide MCP+PIP+DIP por dedo afectado (extiende FB-3, sólo afectados) #ia
- [ ] **IA-16** [P2] [Fase 2] D15: HUD legible de MCP/PIP/DIP por dedo afectado + payload 3 articulaciones #ia
- [ ] **F-20** [P2] [Fase 2] D15: progresión de ROM por articulación × dedo afectado en panel doctor #frontend
- [ ] **F-21** [P2] [Fase 2] D15: informe/PDF con ROM completo (MCP/PIP/DIP) por dedo afectado #frontend
- [ ] **OPS-4** [P2] [Fase 2] D15: validación goniómetro de calibración PIP/DIP (y definir muñeca) con Javi #infra
- [ ] **IA-11** [P2] **REABIERTA 2026-09-09** — el aviso one-shot de mano equivocada nunca llegó a cablearse. Estaban el estado (`expectedHand`), los refs (`handednessSamplesRef`, `handednessFiredRef`, `expectedHandRef`) y las constantes, pero no había ninguna llamada a `readHandedness` ni ningún toast: `handednessFiredRef` no se pone a `true` en ningún sitio y `expectedHandRef.current` no se lee nunca. Se dio por hecha el 2026-05-09 sin estarlo. Además `setExpectedHand` no se llama desde ningún sitio (no existe el selector de mano en el intro), así que activarlo hoy avisaría en falso a todo paciente operado de la mano izquierda: hay que **añadir antes el selector de mano** (o derivarla de `patients`). OPS-8 (2026-10-26) borró `setExpectedHand` y las constantes sin uso `HANDEDNESS_SAMPLE_TARGET = 5` / `HANDEDNESS_MIN_SCORE = 0.7`: recuperarlos al cablear. El muestreo sí funciona ya — IA-18 lo dejó alimentando `handednessSamplesRef` #ia
- [ ] **IA-20** [P1] Renombrar/mapear las articulaciones del **pulgar** si entra en Fase 2: en `FINGERS` el "MCP" del pulgar es en realidad la **CMC**, su "PIP" es la **MP** clínica y su "DIP" es la **IP** (el pulgar sólo tiene 2 falanges). Hoy fuera de alcance y sus lecturas son sólo informativas; antes de enseñar números de pulgar al cirujano hay que alinear la nomenclatura (ver [[12-Convencion-angular]]) #ia
- [ ] **IA-21** [P1] Recalibrar antes del piloto con **más puntos y más sujetos**: el ajuste 2026-09-09 tiene sólo 3 posiciones por articulación, un dedo (índice), un único sujeto (una sola mano sana) y fotos comprimidas de WhatsApp. Añadir posiciones intermedias del **MCP** (satura > ~45°), al menos una pose de **hiperextensión** para medir `clinicalMin`, y repetir con 2–3 manos distintas #ia


## 🔧 En curso



## 🧪 En revisión

- [ ] **OPS-10** [P1] `e2e:cleanup` borra también el **`audit_log` del doctor e2e** (decisión de Gorka en GORA-3): los triggers de B-16 dejaban copias de `external_id` y `pathology_code` en `audit_log.payload` en cada corrida (RGPD). Borrado acotado por `doctor_id` en la misma transacción, con recuento por tabla en el log y test que impide DELETE sin acotar (GORA-16) #infra
- [ ] **OPS-8** [P1] Actualizar dependencias vulnerables (2 críticas): next 16.4.3, jspdf 4.2.1, zod 4.6.7 + `npm audit fix` (0 vulnerabilidades), lint a 0 avisos y `next build` local en verde (el `ReferenceError` de zod desaparece con zod 4.6.x + next 16.4.3). `eslint-plugin-react-hooks` fijado en 7.0.1 vía `overrides` (7.1.1 añade 54 errores en `ExerciseSession`/`CalibrationView`) #infra
- [ ] **IA-23** [P0] Bug de **lado de la mano** en el signo de flexión (sesión de Javi en iPhone 2026-09-14: índice recto → 28°, MCP a 90° → −30°). IA-18 anclaba el signo sólo a la handedness, pero enseñar la misma mano por el canto del meñique (ulnar) en vez del pulgar (radial) invierte el giro 2D sin cambiar la etiqueta. Fix: `readViewSide()` por profundidad de los nudillos 5/17 + `flexionSignFor(chirality, viewSide)` + seguimiento con histéresis en la sesión; calibración re-ejecutada sin cambios. **Falta**: que Javi lo valide en el iPhone y un set de fotos de goniómetro por el lado ulnar (ver [[12-Convencion-angular]]) #ia
- [ ] **IA-24** [P0] **Motor exacto contra el goniómetro** en todas las imágenes del cirujano (petición de Gorka 2026-09-16). (1) Bug de proporción: los ángulos se medían en coordenadas normalizadas, deformados según el aspecto de cada imagen/vídeo → ahora `toImagePixels` + ángulo 2D en el plano de imagen (el mejor de 4 métodos comparados). (2) Calibración por **tabla a tramos** que pasa por cada punto de goniómetro, con tabla propia del **pulgar**; DIP tope 80°→90°. Resultado: **15/15 fotos con error 0°** (`calibrate-from-photos.ts --check` + test) y sesión en vivo de Javi recto −3° / 90° → 90° (antes +28° / −30°). **Falta**: validación de Javi en iPhone y más sujetos/posturas (IA-21) — ver [[12-Convencion-angular]] #ia
- [ ] **F-23** [P1] El médico puede **editar la patología** del paciente desde la ficha (`PathologyControl` + `pathology_code` en el `PATCH`, `null` la borra). Necesario para completar los 30 pacientes vacíos `P-001…P-030` (GORA-12) #frontend #backend
- [ ] **F-22** [P1] **Quitar el desenfocado del fondo** en la sesión del paciente (petición de Javi 2026-09-14): el vídeo se ve nítido y sin recorte elíptico. Revierte la parte visual de PRIV-2; el vídeo sigue sin grabarse ni transmitirse (PRIV-1) #frontend


## ✅ Hecho

- [x] **F-25** [P1] **Paridad píxel a píxel** de la app con la memoria del estudio (GORA-27, D18): uñas de la mano, encabezados numerados «1.», etiquetas mono sin mayúsculas, texto en tinta 1,55 y logotipo a 9 mm ✓ 2026-12-13 (PR #6) #frontend
- [x] **F-24** [P1] **Estética de la memoria del estudio en toda la app** (GORA-27, D18): Sora + JetBrains Mono, turquesa, escala de calor, logotipo y mano del PDF; login tipo portada, ficha con secciones numeradas, sólo modo claro ✓ 2026-12-03 (PR #4) #frontend
- [x] **IA-18** [P0] Bug de **quiralidad** en el signo de flexión: el cross-product 2D medía el giro en el espacio de la imagen, así que se invertía al espejar la mano o cambiar de mano (verificado: espejando las 15 fotos de goniómetro se invirtieron las 15 lecturas; handedness cambió en 14/15). En producción hacía que un puño completo se clavara en `clinicalMin` (−30°) en vez de ~90°. Fix: `sign(cross2D) · parity(handedness)` — `HandChirality`, `flexionSignFor()` y quiralidad **suavizada por sesión** (D17) ✓ 2026-09-09 #ia
- [x] **IA-19** [P0] **Calibración goniométrica por foto** + script reproducible `npx tsx scripts/calibrate-from-photos.ts` (mismo MediaPipe y misma `calculateJointAngles` del producto, en modo IMAGE; ajuste `clinical = m·raw + b`). 15 fotos del cirujano con goniómetro en `docs/mou-dev/calibration/`. Nuevos `JOINT_CALIBRATION`: MCP −11,8/88 · PIP −1,3/76,8 · DIP −8/52,9. **Cierra OPS-1 sólo parcialmente** (ver nota en OPS-1) ✓ 2026-09-09 #ia #infra
- [x] **OPS-5** [P1] Limpieza de **datos de test acumulados**: 430 pacientes del doctor e2e hacían que la lista midiese ~34.000 px y que los screenshots de Playwright caducasen. Datos limpiados y `npm run e2e` ejecuta ahora `e2e:cleanup` antes de cada corrida ✓ 2026-09-09 #infra
- [x] **OPS-6** [P0] E2E de **sesión de medición real**: cámara falsa que pinta las fotos de goniómetro (`tests/patient/fake-camera.ts`) → MediaPipe detecta mano de verdad, se calculan ángulos, se normalizan, la histéresis cuenta repeticiones, la sesión llega a `done` y POSTea, y el doctor la lee de vuelta. Hasta ahora **ningún test tocaba el pipeline de medición** (los specs paran en la intro), que es justo lo que el cirujano juzga. Además es el guardián de regresión de IA-18: con el signo invertido un puño normaliza a −30° y el test falla ✓ 2026-09-09 #infra #ia
- [x] **IA-22** [P0] Herramienta `/dev/calibration` extendida a **PIP y DIP** (antes sólo MCP): selector de articulación, overlay que dibuja los dos segmentos y el arco del vértice de la articulación elegida, límites clínicos leídos de `JOINT_CALIBRATION` (90/100/80) y invalidación de puntos al cambiar de dedo **o** de articulación. Quiralidad cableada en vídeo y en modo foto, con aviso si no hay handedness utilizable (los puntos no serían comparables). `h1` estable «Calibración articular (IA-04)» + spec e2e actualizado ✓ 2026-09-09 #ia #frontend
- [x] **IA-17** [P0] Interfaz de calibración MCP rehecha: por dedo, overlay metacarpiano/falange/arco, captura multipunto goniómetro-referenciada (ajuste lineal + R²/error) y **calibración por foto** (subir fotos de Javi → MediaPipe modo imagen → mismo ajuste). Geometría OK; recalibración con datos reales pendiente de OPS-1 ✓ 2026-06-15 #ia
- [x] **PRIV-2** Privacidad de la cámara: fondo difuminado (CSS) con ventana nítida de la mano (recorte elíptico del frame crudo) + recordatorio persistente "mano de perfil" en la sesión ✓ 2026-06-15 — **desenfocado retirado 2026-09-16 (F-22)**, se mantiene el recordatorio #frontend
- [x] **B-20** [P0] FB-3: migración `rep_measurements.finger` (nullable + check 5 dedos); `amputated_fingers` deprecada ✓ 2026-06-15 #backend #infra
- [x] **B-21** [P0] FB-3: `patient_progression` agrupa por `(día, articulación, dedo)`, retrocompat `finger NULL` ✓ 2026-06-15 #backend
- [x] **B-22** [P0] FB-3: `POST sessions` acepta `finger`; CSV export con columna `finger` ✓ 2026-06-15 #backend
- [x] **B-23** [P0] FB-3: validación `injured_fingers >= 1` en `createPatientSchema`/`patchPatientSchema` ✓ 2026-06-15 #backend
- [x] **B-24** FB-3 (review): migración backfill `amputated_fingers → injured_fingers` (D14: amputados se miden); 0 amputados restantes ✓ 2026-06-15 #backend #infra
- [x] **F-17** [P0] FB-3: picker dedos N/L (retirado Amputado), contrato simplificado a `injured[]` ✓ 2026-06-15 #frontend
- [x] **F-18** [P0] FB-3: obligatorio ≥1 dedo lesionado en NewPatientDialog + FingerStatusControl (cliente + backend) ✓ 2026-06-15 #frontend
- [x] **F-19** [P0] FB-3: progresión angular por `(articulación × dedo)` en panel doctor + fix de extensión nunca dibujada (signo negativo) ✓ 2026-06-15 #frontend
- [x] **IA-13** [P0] FB-3: cámara mide y muestra el MCP de cada dedo lesionado por separado (HUD + etiquetas canvas revividas) ✓ 2026-06-15 #ia
- [x] **IA-14** [P0] FB-3: payload de sesión por `(rep × dedo × articulación)`; resumen `done` por dedo ✓ 2026-06-15 #ia
- [x] **PRIV-1** Aviso explícito en la sesión del paciente: el vídeo no se graba ni se almacena, solo se miden los datos del ejercicio (intro + preparing) ✓ 2026-06-15 #frontend
- [x] **FB-1** [P1] Dedos afectados múltiples: `injured_fingers[]` + `amputated_fingers[]`, picker N/L/A, driver multi-dedo, amputados excluidos ✓ 2026-06-06 #backend #frontend
- [x] **FB-2** [P2] Contraste de títulos en done-screen del paciente (gray-900) ✓ 2026-06-06 #frontend
- [x] **CAL-1** Primera calibración real (MCP/PIP/DIP de Gorka) + normalización de pendiente única + gate `CALIBRATION_KEY` operativo en Vercel ✓ 2026-06-06 #ia #infra
- [x] **UX-5** [P2] Ficha clínica: `surgery_date` + `surgery_note` en alta y ficha ("IQ 19/5/26 · Tenorrafia FDP 5º dedo"), PATCH multi-campo, NO expuesta al paciente (D3) ✓ 2026-05-20 #backend #frontend
- [x] **UX-1** [P1] Copy "3 series de 20 repeticiones, 4 veces al día" en home e intro (plural-aware) ✓ 2026-05-20 #frontend
- [x] **UX-2** [P1] Sesión por series: fase `resting`, "Repetición X de N · Serie Y de Z", descanso entre series ✓ 2026-05-20 #frontend
- [x] **UX-4** [P1] Dedo lesionado: `patients.injured_finger` + PATCH + selector en alta + control inline en ficha + driver de medición + naranja en sesión ✓ 2026-05-20 #backend #frontend
- [x] **UX-6** [P2] Espacios internos en el ID de paciente (regex backend = frontend) ✓ 2026-05-20 #backend #frontend
- [x] **CLÍNICA-1a** [P1] Seed "Flexión activa de dedos" (protocolo flexor semana 3+) ✓ 2026-05-20 #backend
- [x] **REVIEW-FIX** Closure obsoleto en `finishSession` (rAF pipeline): guard por `phaseRef` — sin esto la sesión con cámara real nunca llegaba a `done` ni POSTeaba ✓ 2026-05-20 #frontend
- [x] **BUG-1** [P0] Cámara en negro 1ª sesión: fase `preparing`, video pre-montado, getUserMedia+MediaPipe en paralelo, watchdog 4s + "Reintentar" ✓ 2026-05-20 #frontend
- [x] **BUG-2** [P0] Botón "Terminar" bajo el notch: safe-area inset + HUD en 2 filas ✓ 2026-05-20 #frontend
- [x] **BUG-3** [P1] Coaching no disparaba: `updateRepCoaching` estaba importado pero sin llamar — cableado al cierre de rep con warm-up 3 reps ✓ 2026-05-20 #frontend #ia
- [x] **BUG-4** [P1] Extensión interfalángica: PIP/DIP con signo + `clinicalMin -30` + persistencia de `max_extension_deg` en negativo (coherente con B-14 `min()`) ✓ 2026-05-20 #ia
- [x] **UX-3** [P0] Aviso "mano DE PERFIL" en intro y preparing ✓ 2026-05-20 #frontend
- [x] **G-5** `/dev/calibration` gateada por `CALIBRATION_KEY` (no por NODE_ENV) → accesible en Vercel con `?key=`; review ✓ + tester ✓ ✓ 2026-05-11 #infra
- [x] **FIX-1** Modal centrado: regla `dialog[open] { margin: auto }` global (Tailwind 4 preflight) + `m-auto` por dialog ✓ 2026-05-11 #frontend
- [x] **FIX-2** `button { cursor: pointer }` globales en `@layer base` (Tailwind 4 los quitó por defecto) ✓ 2026-05-11 #frontend
- [x] **FIX-3** `duration_days` opcional: migración + Zod + `B-11/B-13/B-18` open-ended + UI con pill "Sin fecha de fin" ✓ 2026-05-11 #backend #frontend
- [x] **B-18** [P2] `GET /api/doctor/alerts` (función `stale_patients`, threshold configurable) ✓ 2026-05-09 #backend
- [x] **B-19** [P2] `GET /api/doctor/patients/:id/export.csv` (RFC 4180, BOM UTF-8, cap 50k filas) ✓ 2026-05-09 #backend
- [x] **F-prog** Gráfico Recharts de progresión angular en detalle de paciente ✓ 2026-05-09 #frontend
- [x] **F-adh-7d** Adherencia 7d junto a Total (cards en detalle, caption en lista) ✓ 2026-05-09 #frontend
- [x] **F-16** [P2] "Última sesión hace X" en cada fila + LastSessionBadge ✓ 2026-05-09 #frontend
- [x] **F-12 / IA-07** Animaciones SVG (`FlexionPasivaDedos`, `ExtensionActivaDedos`, `GenericHand`) en cards e intro ✓ 2026-05-09 #ia
- [x] **IA-09** [P1] Detección de "ejercicio mal hecho": `createRepCoaching`/`updateRepCoaching` + toast en sesión ✓ 2026-05-09 #ia
- [x] **B-13** [P1] Adherencia 7d/total: `patient_adherence_window(N)` + view `patient_adherence_breakdown` ✓ 2026-05-09 #backend
- [x] **B-14** [P1] `GET /api/doctor/patients/:id/progression` (function `patient_progression`, filtra low_*) ✓ 2026-05-09 #backend
- [x] **B-16** [P1] `audit_log` + triggers en patients (insert + discharge) y prescriptions (insert) ✓ 2026-05-09 #backend
- [x] **F-13** [P1] Indicador HUD en vivo del ángulo + mini-bars por articulación durante el ejercicio ✓ 2026-05-09 #frontend
- [x] **F-14** [P1] Hoja A4 imprimible con QR (`PrintableQRSheet` + `print:hidden` en el resto) ✓ 2026-05-09 #frontend
- [x] **IA-04** [P0] Página `/dev/calibration` con captura de referencia + JSON pegable ✓ 2026-05-09 #ia
- [x] **IA-05** [P0] Rep counter con histéresis (35°/10°), suavizado 8 frames, peaks por articulación ✓ 2026-05-09 #ia
- [x] **IA-06** [P0] Quality flags `clean/low_confidence/low_visibility/partial` (`classifyRepQuality`) ✓ 2026-05-09 #ia
- [x] **B-11** [P0] `GET /api/patient/:token` (vista paciente vía service_role, 410 al alta, today.sessions_target) ✓ 2026-05-09 #backend
- [x] **B-12** [P0] `POST /api/patient/:token/sessions` (sesión + rep_measurements, validación cross-paciente) ✓ 2026-05-09 #backend
- [x] **B-15** [P1] `GET /api/doctor/patients/:id/qr.png` (PNG con `qrcode`, NEXT_PUBLIC_APP_URL > origin) ✓ 2026-05-09 #backend
- [x] **F-08** [P0] Ruta `/p/[token]` server-rendered con notFound/410/200 ✓ 2026-05-09 #frontend
- [x] **F-09** [P0] PatientHome con "Sesión X de Y" y cards de prescripciones ✓ 2026-05-09 #frontend
- [x] **F-10** [P0] ExerciseSession (intro→running→done) con MediaPipe dinámico, conteo de reps, POST sesión ✓ 2026-05-09 #frontend
- [x] **F-11** [P0] PWA mínima (manifest + Apple meta + iconos placeholder) ✓ 2026-05-09 #frontend
- [x] **DB-base64url** Migración `access_token` a base64url para URLs limpias ✓ 2026-05-09 #infra
- [x] **PATIENT-E2E-001** Test e2e end-to-end del flujo paciente (alta → URL → home → intro) ✓ 2026-05-09 #infra
- [x] **OPS-Tests-E2E** Suite Playwright (12 specs · chromium-desktop + iPhone 12 · capturas por pantalla en `tests/screenshots/`) ✓ 2026-05-09 #infra
- [x] **OPS-E2E-Doctor** Bootstrap idempotente del doctor de pruebas (`npm run e2e:bootstrap`) ✓ 2026-05-09 #infra
- [x] **OPS-A11y** Form labels asociados a inputs (htmlFor) en NewPrescriptionDialog ✓ 2026-05-09 #frontend
- [x] **B-06** [P0] `POST /api/doctor/patients` (alta paciente + access_token, Zod 4, 409 duplicate) ✓ 2026-05-09 #backend
- [x] **B-07** [P0] `GET /api/doctor/patients?search=&status=` con join a `patient_adherence` ✓ 2026-05-09 #backend
- [x] **B-08** [P0] `GET /api/doctor/patients/:id` (paciente + prescripciones + últimas 20 sesiones) ✓ 2026-05-09 #backend
- [x] **B-09** [P0] `POST /api/doctor/patients/:id/prescriptions` ✓ 2026-05-09 #backend
- [x] **B-10** [P0] `POST /api/doctor/patients/:id/discharge` (idempotente) ✓ 2026-05-09 #backend
- [x] **F-02** [P0] Layout `/doctor` (header + logout, DoctorShell) ✓ 2026-05-09 #frontend
- [x] **F-03** [P0] Página `/doctor` lista pacientes con buscador y barra de adherencia ✓ 2026-05-09 #frontend
- [x] **F-04** [P0] Modal "Nuevo paciente" (NewPatientDialog) ✓ 2026-05-09 #frontend
- [x] **F-05** [P0] Página `/doctor/pacientes/[id]` (header, QR, prescripciones, sesiones) ✓ 2026-05-09 #frontend
- [x] **F-06** [P0] Form "Añadir prescripción" con preview live de reps totales ✓ 2026-05-09 #frontend
- [x] **F-07** [P0] Botón "Finalizar rehabilitación" + confirmación ✓ 2026-05-09 #frontend
- [x] **B-05** [P0] Login del doctor (Supabase Auth + middleware + /api/auth/me + /doctor placeholder + logout) ✓ 2026-05-09 #backend
- [x] **OPS-3** Crear doctor (Javi) en Auth + fila en `public.doctors` ✓ 2026-05-09 #infra
- [x] **DOC-1** Vault de Obsidian + CLAUDE.md apuntando al vault como source of truth ✓ 2026-05-08 #infra
- [x] **DOC-2** Convención angular IA-01 documentada (`12-Convencion-angular.md`) ✓ 2026-05-08 #ia
- [x] **B-01** Drop del legado de BD (Prisma + 18 tablas viejas) ✓ 2026-05-09 #backend
- [x] **B-02** Schema Supabase Fase 1 (6 tablas + vista patient_adherence) ✓ 2026-05-09 #backend
- [x] **B-03** Políticas RLS por doctor en todas las tablas ✓ 2026-05-09 #backend
- [x] **B-04** Seed inicial: 2 ejercicios (flexión pasiva / extensión activa) ✓ 2026-05-09 #backend
- [x] **F-01** Borrar legado UI (admin/, doctor/ viejo, dashboard, profile, report) ✓ 2026-05-08 #frontend
- [x] **IA-02** Refactor `hand-tracking.ts`: `calculateJointAngles` por articulación ✓ 2026-05-08 #ia
- [x] **IA-03** Calibración + `normalizeJointAngle` (rango clínico 0–X°) ✓ 2026-05-08 #ia
- [x] **IA-tests** 13 tests unitarios joint-angles + normalización ✓ 2026-05-08 #ia
- [x] **OPS-MCP** `.mcp.json` Supabase + skill de proyecto `supabase-mou` ✓ 2026-05-08 #infra
- [x] **OPS-Scripts** `db:status`, `db:migrate`, `reset-public-schema`, `create-doctor` ✓ 2026-05-09 #infra
- [x] **OPS-Migrate** Migración Fase 1 aplicada en Supabase prod ✓ 2026-05-09 #infra




%% kanban:settings
```
{"kanban-plugin":"board","list-collapse":[null,null,false]}
```
%%