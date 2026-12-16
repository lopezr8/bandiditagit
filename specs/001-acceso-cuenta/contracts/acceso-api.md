# Contrato · API de acceso

Prefijo global: `/api` (ya puesto en `main.ts`). Controlador: `acceso`.
Todas las respuestas son JSON. Todo error trae un campo `message` en español.

## POST /api/acceso/registro

Crea la cuenta y deja a la persona dentro (FR-010).

**Cuerpo**
```json
{ "correo": "ana@ejemplo.com", "contrasena": "unaclave8" }
```

**201**
```json
{ "token": "<jwt>", "correo": "ana@ejemplo.com" }
```

| Código | Cuándo | `message` |
|---|---|---|
| 400 | campo ausente, vacío o mal | el de la tabla de validación de [data-model.md](../data-model.md) |
| 409 | el correo ya tiene cuenta | «Ese correo ya está registrado» |

## POST /api/acceso/entrar

**Cuerpo**: igual que el de registro.

**200**
```json
{ "token": "<jwt>", "correo": "ana@ejemplo.com" }
```

| Código | Cuándo | `message` |
|---|---|---|
| 400 | campo ausente, vacío o mal | el de la tabla de validación |
| 401 | contraseña incorrecta **o** correo sin cuenta | «Correo o contraseña incorrectos» (siempre el mismo) |

## GET /api/acceso/yo

Protegido. Cabecera `Authorization: Bearer <jwt>`.

**200**
```json
{ "id": 1, "correo": "ana@ejemplo.com" }
```

| Código | Cuándo | `message` |
|---|---|---|
| 401 | sin cabecera, cabecera mal formada, token inválido o vencido | «Inicia sesión para continuar» |

## Notas

- El correo de la respuesta siempre viene normalizado (minúsculas, sin espacios al inicio o al final).
- El token es HS256, dura 24 h, carga `{ sub: id, correo }`.
- La contraseña nunca se devuelve ni se registra en logs.
