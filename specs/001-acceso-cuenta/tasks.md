---
description: "Lista de tareas · Fase 2 · Acceso a la cuenta"
---

# Tareas: Acceso a la cuenta

**Entrada**: documentos de diseño en `/specs/001-acceso-cuenta/`

**Previos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/acceso-api.md](./contracts/acceso-api.md), [quickstart.md](./quickstart.md)

**Pruebas**: SÍ se incluyen. El contrato de la fase pide las pruebas Jest que ya trae el backend de NestJS, sin otro motor. El frontend se comprueba a mano con `quickstart.md`.

**Organización**: por historia de usuario, para poder construir y comprobar cada una por separado.

## Formato: `[ID] [P?] [Historia] Descripción`

- **[P]**: se puede hacer en paralelo (archivo distinto, sin dependencias pendientes)
- **[US1] / [US2] / [US3]**: la historia de `spec.md` a la que pertenece

## Rutas

Aplicación web: `backend/src/`, `frontend/src/`. Todo lo nuevo del backend va en `backend/src/acceso/`.

**Orden de las historias**: las historias 1 y 2 son las dos P1. Se construye primero la 2 (crear cuenta) porque es la que produce la cuenta que la historia 1 necesita para entrar. El MVP son las dos juntas.

---

## Fase 1: Preparación

**Propósito**: dependencias y variables de entorno.

- [X] T001 Instalar las dependencias nuevas en `backend/package.json`, **solo tras tu visto bueno**: `cd backend && npm install bcryptjs jsonwebtoken class-validator class-transformer && npm install -D @types/jsonwebtoken`. Ninguna otra.
- [X] T002 Añadir la línea `JWT_SECRET=` a `backend/.env.example` (sin valor). No leer ni modificar `backend/.env`.
- [X] T003 Crear `backend/sql/001-usuarios.sql` con el `CREATE TABLE usuarios` exacto de [data-model.md](./data-model.md): `id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY`, `correo VARCHAR(255) NOT NULL UNIQUE`, `contrasena_hash VARCHAR(60) NOT NULL`, `creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP`. El archivo lo ejecutas tú en tu MySQL; ni este plan ni el backend lo corren.

**Punto de control**: `npm ls bcryptjs jsonwebtoken class-validator class-transformer` los muestra, `.env.example` documenta `JWT_SECRET`, y tras correr tú `backend/sql/001-usuarios.sql` la tabla responde a `DESCRIBE usuarios;`.

---

## Fase 2: Base (bloquea todas las historias)

**Propósito**: acceso a datos, validación, firma del token, guard, cableado y armazón del frontend. Nada de esto pertenece a una sola historia.

**⚠️ CRÍTICO**: ninguna historia puede empezar antes de terminar esta fase.

### Backend

- [ ] T004 Crear `backend/src/acceso/usuarios.repositorio.ts`: pool de `mysql2/promise` creado una sola vez con las variables `DB_*`, y los métodos `buscarPorCorreo(correo)` y `crear(correo, contrasenaHash)` contra la tabla `usuarios`. **No crea ni modifica tablas**: la tabla ya existe porque corriste `backend/sql/001-usuarios.sql` (T003). `crear` debe propagar el error `ER_DUP_ENTRY` de MySQL para que el servicio lo traduzca a 409. *(escrito y compilado; las consultas SQL aún no se probaron contra tu MySQL, eso es T030)*
- [X] T005 Crear `backend/src/acceso/acceso.dto.ts` (`RegistroDto` y `EntrarDto` con `class-validator` y un `@Transform` de `class-transformer`) y `backend/src/validacion.pipe.ts` (`ValidationPipe` con `whitelist`, `transform` y `exceptionFactory` → 400 con el primer error como texto), activado en `main.ts`. Normaliza el correo con `trim()` + `toLowerCase()` (la contraseña **no** se recorta ni se pasa a minúsculas) y responde con el **primer** problema en este orden exacto, con estos mensajes literales: «Escribe tu correo» (ausente, no texto o vacío tras normalizar) → «Escribe un correo válido» (formato `algo@algo.algo`, sin espacios) → «Escribe tu contraseña» (ausente, no texto o vacía) → «La contraseña debe tener al menos 8 caracteres» (menos de 8) → «La contraseña no puede pasar de 72 caracteres» (más de 72).
- [X] T006 [P] Crear `backend/src/acceso/acceso.validacion.pipe.spec.ts`: un caso por fila de la tabla de validación de [data-model.md](./data-model.md), más que `«  Ana@Ejemplo.com »` se normaliza a `ana@ejemplo.com`, que una contraseña de exactamente 8 y otra de 72 se aceptan, y que la contraseña no se altera.
- [X] T007 Crear `backend/src/acceso/acceso.service.ts` con lo compartido: leer `process.env.JWT_SECRET` y lanzar un error claro si falta o está vacío (sin secreto por defecto), y firmar el token con `jsonwebtoken` en HS256, `expiresIn: '24h'` y carga `{ sub: id, correo }`. Los métodos `registrar` y `entrar` llegan en sus historias (T018, T022).
- [X] T008 Crear `backend/src/acceso/acceso.guard.ts`: lee la cabecera `Authorization: Bearer <jwt>`, verifica el token con `JWT_SECRET` y deja `{ id, correo }` en la petición. Sin cabecera, cabecera mal formada, token inválido o vencido → 401 con `message` «Inicia sesión para continuar».
- [X] T009 Crear `backend/src/acceso/acceso.controller.ts` con `@Controller('acceso')` y `backend/src/acceso/acceso.module.ts` (declara controller, service y repositorio), y añadir `AccesoModule` a los `imports` de `backend/src/app.module.ts`. Las rutas `/registro` y `/entrar` se añaden en sus historias.
- [X] T010 Añadir `GET /yo` en `backend/src/acceso/acceso.controller.ts`, protegido con `AccesoGuard`: responde 200 con `{ id, correo }` tomados del token. Es compartido: lo usan la pantalla de cuenta y el guard del frontend.

### Frontend

- [ ] T011 [P] Crear `frontend/src/app/app.routes.ts`: `/registro`, `/entrar`, `/cuenta` (con el guard), la raíz redirige a `/cuenta` y cualquier otra ruta también.
- [ ] T012 [P] Crear `frontend/src/app/acceso/sesion.ts`: servicio con el token en `localStorage` (leer, guardar, borrar) y las llamadas `registro`, `entrar` y `yo` contra `/api/acceso/...`. Las peticiones salen por el proxy del 4310 (La Cabina), que las reenvía al backend sin tocar `Authorization`.
- [ ] T013 [P] Crear `frontend/src/app/acceso/token.interceptor.ts`: si hay token en `localStorage`, añade `Authorization: Bearer <token>` a cada petición.
- [ ] T014 [P] Crear `frontend/src/app/acceso/sesion.guard.ts`: sin token, redirige a `/entrar`; con token, deja pasar.
- [ ] T015 Editar `frontend/src/app/app.config.ts`: añadir `provideRouter(routes)` y registrar el interceptor en `provideHttpClient(withInterceptors([tokenInterceptor]))`.
- [ ] T016 Convertir `frontend/src/app/app.ts` y `frontend/src/app/app.html` en el contenedor: título «Bandida Lab» y `<router-outlet>`. Quitar el panel de salud de la Fase 1 (el endpoint `/api/salud` se queda intacto en el backend).
- [ ] T017 Escribir los estilos B · Callejero en `frontend/src/app/app.css`: fondo `#f4f1ea`, texto `#111`, acento `#ffd400`, títulos en mayúsculas de peso alto, bordes gruesos, campos con borde negro de 2px y foco en amarillo, `<label>` encima de cada campo, errores en rojo oscuro. CSS plano, sin librerías y sin modo oscuro.

**Punto de control**: con la tabla ya creada por T003, el backend arranca y `GET /api/acceso/yo` responde 401 sin token y 200 con uno válido. En el navegador, `/` lleva a `/cuenta` y el guard deja en `/entrar`.

---

## Fase 3: Historia 2 — Crear mi cuenta (P1) 🎯 primera mitad del MVP

**Objetivo**: una persona nueva se registra con correo y contraseña y queda dentro de su cuenta sin volver a escribirlas (FR-010).

**Prueba independiente**: registrar un correo nuevo (201 con token, entro a `/cuenta`) y repetir el mismo correo con otra capitalización (409 «Ese correo ya está registrado», sin segunda cuenta).

- [X] T018 [US2] Añadir `registrar(cuerpo)` en `backend/src/acceso/acceso.service.ts`: recibe `RegistroDto` ya validado, hashea con `bcryptjs` a coste 10, guarda con el repositorio y devuelve `{ token, correo }` con el correo normalizado. Correo ya existente o `ER_DUP_ENTRY` → 409 con `message` «Ese correo ya está registrado» (así un doble clic no crea dos cuentas).
- [X] T019 [P] [US2] Añadir a `backend/src/acceso/acceso.service.spec.ts` (con un repositorio falso): registro correcto devuelve token y correo normalizado, el hash guardado no es la contraseña en claro, el token verifica con `JWT_SECRET` y vence a las 24 h, correo repetido da 409 con ese mensaje, y `ER_DUP_ENTRY` del repositorio también da 409.
- [X] T020 [US2] Añadir `POST /registro` en `backend/src/acceso/acceso.controller.ts`: 201 con `{ token, correo }`, y los 400/409 con `message` según [contracts/acceso-api.md](./contracts/acceso-api.md).
- [ ] T021 [US2] Crear `frontend/src/app/registro/registro.ts` y `registro.html`: etiquetas **Correo** y **Contraseña** en `<label>` encima de cada campo y siempre visibles (FR-008, SC-005), contraseña como `type="password"`, botón desactivado mientras se envía, el `message` de la API bajo el formulario, y al recibir 201 guardar el token y navegar a `/cuenta`. Enlace a `/entrar`.

**Punto de control**: se puede crear una cuenta y queda dentro; el correo repetido no crea otra.

---

## Fase 4: Historia 1 — Entrar con mi cuenta (P1) 🎯 segunda mitad del MVP

**Objetivo**: quien ya tiene cuenta entra con su correo y contraseña; con la contraseña mal, se le avisa y no entra (criterio de aceptación de la fase).

**Prueba independiente**: con la cuenta creada en la fase 3, intentar entrar con la contraseña equivocada (no entra, aviso visible) y luego con la correcta (entra).

- [X] T022 [US1] Añadir `entrar(cuerpo)` en `backend/src/acceso/acceso.service.ts`: recibe `EntrarDto` ya validado, busca el correo normalizado, compara con `bcryptjs.compare` y devuelve `{ token, correo }`. Contraseña incorrecta **y** correo sin cuenta devuelven exactamente el mismo 401 con `message` «Correo o contraseña incorrectos», para no revelar si el correo existe.
- [X] T023 [P] [US1] Añadir a `backend/src/acceso/acceso.service.spec.ts`: entrada correcta devuelve token y correo normalizado; contraseña incorrecta y correo inexistente devuelven los dos un 401 con el mismo `message`; entrar con el correo en mayúsculas y con espacios funciona igual.
- [X] T024 [US1] Añadir `POST /entrar` en `backend/src/acceso/acceso.controller.ts`: 200 con `{ token, correo }`, 400 de validación y 401 según el contrato.
- [ ] T025 [US1] Crear `frontend/src/app/entrar/entrar.ts` y `entrar.html`: mismas etiquetas visibles encima de cada campo, el aviso «Correo o contraseña incorrectos» visible sin salir de la pantalla, y al recibir 200 guardar el token y navegar a `/cuenta`. Enlace a `/registro`.

**Punto de control**: contraseña equivocada avisa y no entra; la correcta entra. Es el criterio con el que la fase queda lista.

---

## Fase 5: Historia 3 — Cerrar mi sesión (P2)

**Objetivo**: quien entró puede salir, y después se le pide entrar de nuevo para ver pantallas de su cuenta.

**Prueba independiente**: entrar, cerrar sesión, y comprobar que `/cuenta` ya no se abre sin volver a entrar.

- [ ] T026 [US3] Crear `frontend/src/app/cuenta/cuenta.ts` y `cuenta.html`: pide `GET /api/acceso/yo` al abrir, saluda con el correo que responde y muestra el botón **Cerrar sesión**.
- [ ] T027 [US3] En `frontend/src/app/acceso/sesion.ts`, cerrar sesión borra el token de `localStorage`; el botón de `cuenta.html` lo llama y navega a `/entrar`.
- [ ] T028 [US3] Comprobar en `frontend/src/app/acceso/sesion.guard.ts` que tras cerrar sesión abrir `/cuenta` a mano redirige a `/entrar`, y que un 401 de la API (token vencido) también deja a la persona en `/entrar`.

**Punto de control**: el ciclo entrar → cerrar sesión → pedir entrar de nuevo queda cerrado.

---

## Fase 6: Cierre y comprobación

**Propósito**: la prueba de que la fase está lista (regla 3 de AGENTS.md).

- [X] T029 Ejecutar `cd backend && npm test` y dejar las specs de `backend/src/acceso/` en verde.
- [ ] T030 Pasar los curl de [quickstart.md](./quickstart.md) contra el 4310 (el camino real por La Cabina) y confirmar cada código y cada `message` del contrato.
- [ ] T031 Pasar el recorrido de 9 pasos del navegador de [quickstart.md](./quickstart.md), incluido el paso 9: las etiquetas Correo y Contraseña se ven encima del campo en vacío, escribiendo y con error (SC-005).
- [ ] T032 [P] Revisar `backend/src/acceso/`, `frontend/src/app/` y `backend/package.json`: que no quedó nada fuera de alcance ni bandidas, ni recuperar contraseña, ni modo oscuro, ni pagos, ni chat, y ninguna dependencia aparte de `bcryptjs`, `jsonwebtoken`, `class-validator` y `class-transformer`.

---

## Dependencias y orden

### Entre fases

- **Fase 1 (preparación)**: sin dependencias, pero T001 espera tu visto bueno y T003 deja un archivo que corres tú.
- **Fase 2 (base)**: depende de la fase 1, y el repositorio (T004) necesita que ya hayas corrido `backend/sql/001-usuarios.sql`. **Bloquea** las tres historias.
- **Fase 3 (US2) y Fase 4 (US1)**: dependen de la fase 2. La prueba independiente de US1 usa la cuenta que crea US2; si se construyen a la vez, US1 necesita una cuenta sembrada a mano en MySQL.
- **Fase 5 (US3)**: depende de la fase 2; para probarla de punta a punta hace falta poder entrar (US1 o US2).
- **Fase 6**: depende de las historias que quieras cerrar.

### Dentro de cada historia

Servicio → spec del servicio → ruta del controller → pantalla. El spec se puede escribir antes del servicio si prefieres verlo fallar primero.

### Oportunidades en paralelo

- T006 (spec de validación) en paralelo con el resto de la fase 2.
- T011 a T014 son cuatro archivos nuevos e independientes: van en paralelo.
- Toda la parte frontend de la fase 2 (T011–T017) es independiente de la parte backend (T004–T010): se pueden hacer a la vez.
- T019 y T023 son specs: van en paralelo con la ruta del controller de su historia.
- T032 es independiente de T029–T031.

---

## Ejemplo en paralelo: fase 2

```bash
# Los cuatro archivos nuevos del frontend, a la vez:
Tarea: "Crear frontend/src/app/app.routes.ts"
Tarea: "Crear frontend/src/app/acceso/sesion.ts"
Tarea: "Crear frontend/src/app/acceso/token.interceptor.ts"
Tarea: "Crear frontend/src/app/acceso/sesion.guard.ts"
```

---

## Estrategia

### MVP

1. Fase 1 (preparación) y fase 2 (base).
2. Fase 3 (US2 · crear cuenta).
3. Fase 4 (US1 · entrar).
4. **Parar y comprobar**: contraseña equivocada avisa y no entra; la correcta entra.

Las historias 1 y 2 son las dos P1 y juntas son el MVP: sin registro nadie tiene cuenta, y sin ingreso el registro no sirve de nada.

### Entrega por partes

1. Base lista → corriste el SQL, el backend arranca y `/yo` responde.
2. + US2 → se puede crear una cuenta.
3. + US1 → se puede entrar y la fase cumple su criterio.
4. + US3 → se puede cerrar sesión y el ciclo queda cerrado.

---

## Notas

- `[P]` = archivo distinto, sin dependencias pendientes.
- Nada de esto se construye todavía: la fase de construcción empieza cuando tú lo digas, y T001 (instalar) necesita tu visto bueno aparte.
- No se tocan los puertos: backend en 3000, proxy en 4310 (La Cabina).
- No se lee ni se muestra `backend/.env`.
- El backend no crea ni cambia tablas: el esquema lo aplicas tú con los archivos de `backend/sql/`.
- Conviene un commit por tarea o por grupo con sentido.
