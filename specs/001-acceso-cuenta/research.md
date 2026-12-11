# Fase 0 · Investigación y decisiones

Nada quedó como NEEDS CLARIFICATION: las cuatro incógnitas se preguntaron al usuario antes de
planear y están resueltas abajo.

## D1 · Creación de la tabla `usuarios` (corregido el 2026-12-11)

- **Decisión**: el DDL vive en `backend/sql/001-usuarios.sql` y el usuario lo ejecuta en su MySQL. El backend no crea ni modifica tablas al arrancar.
- **Por qué**: el usuario quiere el esquema a la vista en un archivo del repo y el control de cuándo se aplica, en vez de que el backend lo haga por su cuenta.
- **Alternativas descartadas**: crear la tabla en `OnModuleInit` (era la decisión anterior; el backend tocaba el esquema sin que nadie se lo pidiera y exigía permiso de `CREATE TABLE` en tiempo de ejecución); comando `npm run db:init` (código nuevo para lo que un `.sql` ya resuelve).
- **Consecuencia**: si la tabla no está, el backend arranca igual y las peticiones fallan al consultar; el `quickstart.md` pone correr el SQL como requisito previo.

## D2 · Puertos (corregido el 2026-12-11)

- **Decisión**: no se toca ninguno. El backend sigue escuchando en 3000 y `proxy.conf.json` sigue apuntando a 4310.
- **Por qué**: en 4310 corre La Cabina, que observa y reenvía todo al backend en 3000 sin reescribir rutas ni cabeceras (tampoco `Authorization`). No hay desajuste que arreglar: el 4310 del proxy es a propósito.
- **Alternativas descartadas**: mover el backend a 4310 (chocaría con La Cabina); revertir el proxy a 3000 (saltarse La Cabina).
- **Consecuencia para el acceso**: como La Cabina no toca `Authorization`, el interceptor del frontend y el guard del backend funcionan sin nada especial.

## D3 · `JWT_SECRET`

- **Decisión**: se añade la línea `JWT_SECRET=` a `backend/.env.example`; el usuario pone el valor en su `.env`. Si la variable falta o está vacía al arrancar, el backend lanza un error con un mensaje claro.
- **Por qué**: el `.env` no se lee ni se muestra (regla 2 de AGENTS.md), y fallar al arrancar evita firmar tokens con un secreto que nadie eligió.
- **Alternativas descartadas**: un secreto de desarrollo por defecto (tokens falsificables, y oculta el error).

## D4 · Dirección de diseño B · Callejero

- **Decisión**: CSS plano en `app.css`, sin librerías. Fondo de papel claro (`#f4f1ea`), texto negro (`#111`), amarillo de acento (`#ffd400`), títulos en mayúsculas pesadas con mucho peso tipográfico, bordes gruesos y marcados, campos con borde negro de 2px y foco en amarillo. Etiqueta `<label>` encima de cada campo, siempre visible. Mensajes de error en rojo oscuro bajo el formulario.
- **Por qué**: el plano solo fija la dirección y las etiquetas visibles; esto da una identidad callejera reconocible con cero dependencias y sin modo oscuro (fuera de alcance).
- **Alternativas descartadas**: cerrar el diseño en otra conversación (frena la fase); HTML sin estilo (incumple FR-008 y el plano).

## Prácticas aplicadas

- **bcryptjs**: `hash(contrasena, 10)` y `compare`. El máximo de 72 caracteres del contrato coincide con el límite real de bcrypt, así que no hay truncado silencioso.
- **jsonwebtoken**: HS256, `expiresIn: '24h'`, carga `{ sub: id, correo }`. La verificación va en el guard; un token vencido o mal firmado es 401.
- **mysql2**: un pool compartido creado una vez en el repositorio, en vez de la conexión por petición de `salud.controller.ts` (que es una prueba de vida, no una ruta de datos).
- **Fuga de información**: en `/entrar` se devuelve siempre el mismo 401 con el mismo mensaje, exista o no el correo. No se compara contra un hash de relleno para igualar tiempos: no hay meta de resistencia a ataques de tiempo en una app local de aprendizaje.
