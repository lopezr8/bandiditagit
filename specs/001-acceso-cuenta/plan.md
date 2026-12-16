# Plan de implementación: Acceso a la cuenta

**Rama**: `001-acceso-cuenta` | **Fecha**: 2026-12-11 | **Spec**: [spec.md](./spec.md)

**Entrada**: `specs/001-acceso-cuenta/spec.md` · contrato de fase acordado con el usuario el 2026-12-11.

## Resumen

Registro, ingreso y cierre de sesión con correo y contraseña. El backend NestJS expone
`POST /api/acceso/registro`, `POST /api/acceso/entrar` y `GET /api/acceso/yo`; guarda las
contraseñas como hash de bcryptjs en la tabla `usuarios` de MySQL y entrega un JWT de 24 h.
El frontend Angular añade tres pantallas (`/registro`, `/entrar`, `/cuenta`), guarda el token
en `localStorage` y lo envía con un interceptor; sus peticiones pasan por La Cabina (4310),
que reenvía al backend tal cual, `Authorization` incluida. Sin ORM: validación con DTO (`class-validator` + `class-transformer`),
`bcryptjs` y `jsonwebtoken` sobre lo que ya hay (`mysql2`, `@angular/router`, `@angular/forms`).

## Contexto técnico

**Lenguaje/Versión**: TypeScript 5.1 (backend, Node 20+) · TypeScript 6.0 (frontend)

**Dependencias principales**: NestJS 10 · mysql2 3 · Angular 22 (standalone, signals) · nuevas: `bcryptjs`, `jsonwebtoken` (+ `@types/jsonwebtoken` como dev), `class-validator`, `class-transformer`

**Almacenamiento**: MySQL, tabla `usuarios` (ver [data-model.md](./data-model.md))

**Pruebas**: Jest, el que ya trae el backend (`npm test` en `backend/`). No se añade otro motor. El frontend se comprueba a mano con [quickstart.md](./quickstart.md).

**Plataforma**: navegador de escritorio + API local

**Tipo de proyecto**: aplicación web (backend + frontend en un repo)

**Metas de rendimiento**: ninguna. App de aprendizaje en local.

**Restricciones**: acceso solo con correo y contraseña · etiquetas Correo y Contraseña siempre visibles encima del campo · sin modo oscuro · sin recuperación de contraseña

**Escala/Alcance**: 3 endpoints, 3 pantallas, 1 tabla, 1 usuario a la vez

## Comprobación de la constitución

`.specify/memory/constitution.md` sigue siendo la plantilla sin rellenar: no define principios,
así que no hay puertas que evaluar. Se aplican en su lugar las reglas de `AGENTS.md`:

| Regla de AGENTS.md | Cómo la cumple el plan |
|---|---|
| No asumas: pregunta primero | 4 decisiones abiertas se preguntaron antes de planear (ver [research.md](./research.md)) |
| No leer ni mostrar el .env | `JWT_SECRET` solo se documenta en `.env.example`; el `.env` no se lee ni se imprime |
| No decir «terminé» sin prueba | Cierre = `npm test` del backend en verde + el recorrido de `quickstart.md` |
| No instalar nada sin visto bueno | El plan no instala: deja el comando listo para que el usuario lo apruebe |
| No salirse del alcance de la fase | Nada de bandidas, recuperación de contraseña, modo oscuro, pagos ni chat |

## Estructura del proyecto

### Documentación (esta fase)

```text
specs/001-acceso-cuenta/
├── spec.md
├── plan.md              # este archivo
├── research.md          # decisiones y alternativas
├── data-model.md        # tabla usuarios y reglas de validación
├── quickstart.md        # cómo comprobar que funciona
├── contracts/
│   └── acceso-api.md    # los 3 endpoints, cuerpos y errores
├── checklists/
└── tasks.md             # lo genera /speckit-tasks, no este comando
```

### Código fuente

```text
backend/
├── sql/
│   └── 001-usuarios.sql               # DDL de la tabla; lo corres tú
├── .env.example                      # (editar) + JWT_SECRET
└── src/
    ├── main.ts                       # (editar) ValidationPipe global; sigue en 3000
    ├── validacion.pipe.ts            # ValidationPipe: whitelist, transform, 400 con el primer error
    ├── app.module.ts                 # (editar) importa AccesoModule
    ├── salud.controller.ts           # sin cambios
    └── acceso/
        ├── acceso.module.ts
        ├── acceso.controller.ts      # rutas y códigos de estado
        ├── acceso.service.ts         # hash, comparación, firma del JWT
        ├── acceso.guard.ts           # Authorization: Bearer
        ├── acceso.dto.ts             # RegistroDto y EntrarDto (class-validator)
        ├── usuarios.repositorio.ts   # pool mysql2 y SQL
        ├── acceso.validacion.pipe.spec.ts
        └── acceso.service.spec.ts

frontend/
├── proxy.conf.json                   # sin cambios (apunta a La Cabina, 4310)
└── src/app/
    ├── app.config.ts                 # (editar) provideRouter + interceptor
    ├── app.ts / app.html             # (editar) pasa a ser el contenedor con <router-outlet>
    ├── app.css                       # (editar) estilos Callejero
    ├── app.routes.ts
    ├── acceso/
    │   ├── sesion.ts                 # token en localStorage + llamadas a la API
    │   ├── token.interceptor.ts
    │   └── sesion.guard.ts           # protege /cuenta
    ├── registro/registro.ts + .html
    ├── entrar/entrar.ts + .html
    └── cuenta/cuenta.ts + .html
```

**Decisión de estructura**: se mantiene el repo backend + frontend de la Fase 1. Todo lo nuevo
del backend vive en `backend/src/acceso/`, un archivo por responsabilidad como pide el contrato.
En el frontend, una carpeta por pantalla y una carpeta `acceso/` para lo compartido (sesión,
interceptor, guard).

## Pasos de construcción

Orden pensado para que cada paso se pueda comprobar solo.

| # | Paso | Queda listo cuando |
|---|---|---|
| 1 | Instalar `bcryptjs`, `jsonwebtoken`, `@types/jsonwebtoken` (con tu visto bueno) | `npm ls` los muestra |
| 2 | `backend/.env.example`: añadir `JWT_SECRET=` | `GET http://localhost:4310/api/salud` responde a través de La Cabina |
| 3 | `backend/sql/001-usuarios.sql` con el DDL, y `usuarios.repositorio.ts` con el pool mysql2, `buscarPorCorreo` y `crear` | corres el SQL y `DESCRIBE usuarios;` responde |
| 4 | `acceso.dto.ts`, `validacion.pipe.ts` + su spec | `npm test` en verde para campos vacíos, correo inválido y longitudes |
| 5 | `acceso.service.ts` + su spec (repositorio falso) | `npm test` en verde para registro, duplicado, contraseña mala y correo inexistente |
| 6 | `acceso.guard.ts`, `acceso.controller.ts`, `acceso.module.ts`, alta en `app.module.ts` | los 3 endpoints responden los códigos del contrato con curl |
| 7 | Frontend: `app.routes.ts`, `sesion.ts`, `token.interceptor.ts`, `sesion.guard.ts`, `app.config.ts`, contenedor `app.html` | `/` redirige a `/cuenta` y sin token manda a `/entrar` |
| 8 | Pantallas `/registro`, `/entrar`, `/cuenta` con etiquetas encima de cada campo | el recorrido de `quickstart.md` pasa completo |
| 9 | Estilos Callejero en `app.css` | las etiquetas se ven en vacío, escribiendo y con error |

## Decisiones importantes

1. **Esquema en un archivo SQL que corres tú**: el DDL vive en `backend/sql/001-usuarios.sql` y lo ejecutas en tu MySQL. El backend no crea ni modifica tablas al arrancar.
2. **Puertos como están**: el backend sigue en 3000 y `proxy.conf.json` sigue en 4310, donde corre La Cabina, que reenvía al backend sin reescribir rutas ni cabeceras. No se toca ninguno de los dos.
3. **`JWT_SECRET` obligatorio**: se documenta en `.env.example`. Si falta al arrancar, el backend se cae con un mensaje claro; no hay secreto por defecto.
4. **Validación con DTO** (contrato actualizado): `RegistroDto` y `EntrarDto` con `class-validator` y `class-transformer`, y un `ValidationPipe` global en `main.ts` (`whitelist`, `transform`, `exceptionFactory` → 400 con el primer error como texto). Mismos mensajes y códigos que antes.
5. **Diseño Callejero**: CSS plano, fondo de papel claro, negro fuerte, un amarillo de acento, títulos en mayúsculas pesadas, bordes marcados. Sin librerías de UI, sin modo oscuro.
6. **El panel de salud sale de la pantalla**: `app.html` pasa a ser el contenedor con `<router-outlet>`, porque la raíz lleva a `/cuenta`. El endpoint `/api/salud` sigue existiendo igual.

## Cómo se comprueba

- `cd backend && npm test` → specs de validación y de servicio en verde.
- `curl` sobre los 3 endpoints, un caso por fila de la tabla de errores del [contrato](./contracts/acceso-api.md).
- El recorrido manual de [quickstart.md](./quickstart.md): registrar, cerrar sesión, entrar con contraseña mala, entrar bien, abrir `/cuenta` sin token.

## Seguimiento de complejidad

Sin violaciones que justificar: la constitución no define principios y el plan no añade capas
más allá de los archivos que pide el contrato.
