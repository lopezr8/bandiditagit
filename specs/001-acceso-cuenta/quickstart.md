# Cómo comprobar que la Fase 2 funciona

## Antes de empezar

1. MySQL levantado con la base `bandida_lab` de la Fase 1.
1. La Cabina corriendo en el 4310 (como ya la levantas), reenviando al backend en el 3000.
1. La tabla creada por ti una vez: `mysql -u root bandida_lab < backend/sql/001-usuarios.sql`
2. En `backend/.env`, las variables `DB_*` de la Fase 1 **más** `JWT_SECRET` con un texto largo cualquiera.
3. Dependencias nuevas instaladas: `cd backend && npm install bcryptjs jsonwebtoken class-validator class-transformer && npm install -D @types/jsonwebtoken` (pendiente de tu visto bueno).

## Levantar

```bash
cd backend && npm run start:dev    # escucha en http://localhost:3000
cd frontend && npm start           # http://localhost:4200, con proxy a La Cabina (4310)
```

Comprobar que la tabla está antes de probar (el backend no la crea):
`mysql -u root bandida_lab -e "DESCRIBE usuarios;"`

## Pruebas automáticas

```bash
cd backend && npm test
```

Esperado: en verde las specs de validación (campos vacíos, correo inválido, longitudes de
contraseña, normalización del correo) y de servicio (registro devuelve token y correo, correo
duplicado da 409, contraseña incorrecta y correo inexistente dan el mismo 401).

## Pruebas con curl

Van contra el 4310 a propósito: es el camino real del frontend (La Cabina → backend). Si
quieres saltarte La Cabina para aislar un fallo, el mismo curl contra el 3000 debe dar lo mismo.

```bash
# 201 con token
curl -s -i -X POST localhost:4310/api/acceso/registro \
  -H 'Content-Type: application/json' \
  --data '{"correo":"  Ana@Ejemplo.com ","contrasena":"unaclave8"}'

# 409 «Ese correo ya está registrado» (el mismo correo, otra capitalización)
curl -s -i -X POST localhost:4310/api/acceso/registro \
  -H 'Content-Type: application/json' \
  --data '{"correo":"ana@ejemplo.com","contrasena":"unaclave8"}'

# 400 «Escribe tu correo»
curl -s -i -X POST localhost:4310/api/acceso/entrar \
  -H 'Content-Type: application/json' --data '{"contrasena":"unaclave8"}'

# 401 «Correo o contraseña incorrectos» (contraseña mala y correo inexistente: mismo mensaje)
curl -s -i -X POST localhost:4310/api/acceso/entrar \
  -H 'Content-Type: application/json' \
  --data '{"correo":"ana@ejemplo.com","contrasena":"otraclave9"}'
curl -s -i -X POST localhost:4310/api/acceso/entrar \
  -H 'Content-Type: application/json' \
  --data '{"correo":"nadie@ejemplo.com","contrasena":"unaclave8"}'

# 200 con el token del registro
curl -s -i localhost:4310/api/acceso/yo -H "Authorization: Bearer $TOKEN"

# 401 «Inicia sesión para continuar»
curl -s -i localhost:4310/api/acceso/yo
```

Códigos y mensajes esperados: los de [contracts/acceso-api.md](./contracts/acceso-api.md).

## Recorrido en el navegador

| Paso | Qué hago | Qué debe pasar |
|---|---|---|
| 1 | Abrir `http://localhost:4200/` | la raíz lleva a `/cuenta`, y al no haber sesión el guard me deja en `/entrar` |
| 2 | Abrir `/cuenta` a mano sin sesión | redirige a `/entrar` |
| 3 | En `/registro`, correo nuevo y contraseña de 8+ | entro directo a `/cuenta` y me saluda con mi correo |
| 4 | Pulsar «Cerrar sesión» | vuelvo a `/entrar`; `localStorage` ya no tiene el token |
| 5 | En `/entrar`, contraseña equivocada | veo «Correo o contraseña incorrectos» y sigo fuera |
| 6 | En `/entrar`, dejar el correo vacío | veo «Escribe tu correo» y no se envía nada |
| 7 | En `/entrar`, credenciales correctas | entro a `/cuenta` |
| 8 | En `/registro`, repetir un correo ya usado | veo «Ese correo ya está registrado» |
| 9 | Mirar las dos pantallas en vacío, escribiendo y con error | las etiquetas **Correo** y **Contraseña** se ven encima del campo en los tres estados (SC-005) |

Si los 9 pasos pasan y `npm test` está en verde, la fase está lista.
