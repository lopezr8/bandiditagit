# Fase 1 · Modelo de datos

## Tabla `usuarios` (MySQL)

El DDL vive en `backend/sql/001-usuarios.sql` y lo ejecuta el usuario a mano en su MySQL. El
backend **no** crea ni modifica tablas al arrancar.

| Columna | Tipo | Reglas |
|---|---|---|
| `id` | `INT UNSIGNED AUTO_INCREMENT` | clave primaria |
| `correo` | `VARCHAR(255) NOT NULL` | `UNIQUE`; guardado en minúsculas y sin espacios al inicio o al final |
| `contrasena_hash` | `VARCHAR(60) NOT NULL` | hash de bcryptjs (coste 10); nunca la contraseña en claro |
| `creado_en` | `DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP` | solo informativo |

`backend/sql/001-usuarios.sql`:

```sql
CREATE TABLE IF NOT EXISTS usuarios (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  correo VARCHAR(255) NOT NULL UNIQUE,
  contrasena_hash VARCHAR(60) NOT NULL,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

El índice `UNIQUE` sobre `correo` es lo que garantiza SC-004 y el 409: aunque dos peticiones
lleguen a la vez (doble clic), MySQL rechaza la segunda y el servicio la traduce a 409.

## Entidad `Sesión`

No se guarda en la base de datos: es el JWT que tiene el navegador.

| Campo del token | Valor |
|---|---|
| `sub` | `usuarios.id` |
| `correo` | el correo normalizado |
| `exp` | 24 horas desde la firma |

Firma HS256 con `process.env.JWT_SECRET`. Cerrar sesión = borrar el token de `localStorage`;
no hay lista de tokens revocados en esta fase.

## Normalización y validación del cuerpo

Se aplica con DTO (`acceso.dto.ts`: `RegistroDto` y `EntrarDto`, con `class-validator` y `class-transformer`) y un
`ValidationPipe` global en `main.ts`, igual en `/registro` y en `/entrar`. Primero normaliza, después valida, y
responde 400 con el **primer** problema que encuentra como `message` de texto.

Normalización del correo: `@Transform` que hace `trim().toLowerCase()` si es texto.

| Orden | Comprobación | Mensaje (400) |
|---|---|---|
| 1 | `correo` ausente, no texto o vacío tras normalizar | «Escribe tu correo» |
| 2 | `correo` sin formato válido | «Escribe un correo válido» |
| 3 | `contrasena` ausente, no texto o vacía | «Escribe tu contraseña» |
| 4 | `contrasena` con menos de 8 caracteres | «La contraseña debe tener al menos 8 caracteres» |
| 5 | `contrasena` con más de 72 caracteres | «La contraseña no puede pasar de 72 caracteres» |

La contraseña **no** se recorta ni se pasa a minúsculas: se usa tal cual se escribió.

Formato de correo: una expresión simple `algo@algo.algo` sin espacios. No se verifica que el
buzón exista (fuera de alcance: no hay correo de confirmación en esta fase).
