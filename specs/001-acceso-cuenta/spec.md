# Especificación: Acceso a la cuenta

**Rama**: `001-acceso-cuenta`
**Creada**: 2026-12-08
**Estado**: Borrador
**Entrada**: `docs/specify-fase-2.md` (Fase 2 · Acceso a la cuenta). Si algo no coincide, manda `docs/plano-bandida-lab.md`.

## Escenarios de usuario y pruebas *(obligatorio)*

### Historia 1 - Entrar con mi cuenta (Prioridad: P1)

Una persona que ya tiene cuenta escribe su correo y su contraseña y entra a Bandida Lab. Si la contraseña es incorrecta, se le avisa y no entra.

**Por qué esta prioridad**: Es el criterio de aceptación de la fase. Sin un acceso que distinga contraseña buena de mala, la Fase 3 (cada cuenta ve solo sus bandidas) no tiene base.

**Prueba independiente**: Con una cuenta ya existente, intentar entrar con la contraseña equivocada (no entra, aviso visible) y luego con la correcta (entra).

**Escenarios de aceptación**:

1. **Dado** que escribo mal la contraseña, **cuando** intento entrar, **entonces** veo «Correo o contraseña incorrectos» y no entro.
2. **Dado** que escribo un correo que no tiene cuenta, **cuando** intento entrar, **entonces** veo el mismo aviso «Correo o contraseña incorrectos» y no entro.
3. **Dado** que escribo mi correo y mi contraseña correctos, **cuando** intento entrar, **entonces** entro a mi cuenta.
4. **Dado** que dejo vacío el correo o la contraseña, **cuando** intento entrar, **entonces** no entro y se me indica qué campo falta.

---

### Historia 2 - Crear mi cuenta (Prioridad: P1)

Una persona nueva se registra con su correo y una contraseña para tener su propia cuenta.

**Por qué esta prioridad**: Sin registro nadie puede tener cuenta; es el primer paso del objetivo «que cada persona cree su cuenta y entre con ella».

**Prueba independiente**: Registrar un correo nuevo y comprobar que después se puede entrar con esas mismas credenciales.

**Escenarios de aceptación**:

1. **Dado** que escribo un correo válido que no está registrado y una contraseña aceptable, **cuando** envío el registro, **entonces** mi cuenta queda creada.
2. **Dado** que el correo ya tiene cuenta, **cuando** intento registrarme con él, **entonces** se me avisa que ese correo ya está registrado y no se crea otra cuenta.
3. **Dado** que escribo un correo con formato inválido, **cuando** envío el registro, **entonces** se me avisa y no se crea la cuenta.
4. **Dado** que la contraseña no cumple lo mínimo, **cuando** envío el registro, **entonces** se me avisa qué falta y no se crea la cuenta.

---

### Historia 3 - Cerrar mi sesión (Prioridad: P2)

Una persona que ha entrado puede salir de su cuenta para que nadie más use su sesión.

**Por qué esta prioridad**: Completa el ciclo de acceso, pero no bloquea registro ni ingreso.

**Prueba independiente**: Entrar, cerrar sesión y comprobar que ya no se puede ver contenido de la cuenta sin volver a entrar.

**Escenarios de aceptación**:

1. **Dado** que tengo la sesión iniciada, **cuando** cierro sesión, **entonces** vuelvo a la pantalla de acceso.
2. **Dado** que cerré sesión, **cuando** intento volver a una pantalla de mi cuenta, **entonces** se me pide entrar de nuevo.

---

### Casos límite

- Correo escrito con mayúsculas o espacios sobrantes al inicio/final: se trata como el mismo correo.
- Varios intentos seguidos con contraseña incorrecta: el aviso es siempre el mismo y no revela si el correo existe.
- Enviar el formulario dos veces seguidas (doble clic) no crea dos cuentas.
- Persona sin sesión que intenta abrir una pantalla propia de la cuenta: se le pide entrar.
- La contraseña nunca se muestra en pantalla por defecto ni se guarda en texto legible.

## Requisitos *(obligatorio)*

### Requisitos funcionales

- **FR-001**: El sistema DEBE permitir crear una cuenta con correo y contraseña.
- **FR-002**: El sistema DEBE permitir entrar solo con correo y contraseña; no hay ingreso con Google ni Apple.
- **FR-003**: Con contraseña incorrecta o correo sin cuenta, el sistema DEBE mostrar «Correo o contraseña incorrectos» y NO dar acceso.
- **FR-004**: El sistema DEBE rechazar un registro con un correo que ya tiene cuenta, sin crear una cuenta duplicada.
- **FR-005**: El sistema DEBE validar que el correo tenga formato válido y que ningún campo obligatorio esté vacío, tanto al registrarse como al entrar.
- **FR-006**: El sistema DEBE guardar las contraseñas de forma que nunca queden legibles.
- **FR-007**: La persona con sesión iniciada DEBE poder cerrar sesión, y después el sistema DEBE pedirle entrar de nuevo para ver pantallas de su cuenta.
- **FR-008**: Las pantallas de registro y de entrada DEBEN mostrar las etiquetas «Correo» y «Contraseña» siempre visibles encima de cada campo (no solo como texto de ayuda dentro del campo), con la dirección de diseño B · Callejero.
- **FR-009**: La contraseña DEBE tener al menos 8 caracteres al registrarse; no se exigen mayúsculas, números ni símbolos.
- **FR-010**: Tras registrarse con éxito, la persona DEBE quedar dentro de su cuenta directamente, sin volver a escribir correo y contraseña.
- **FR-011**: El sistema NO incluye en esta fase: recuperar la contraseña, modo oscuro, pagos/plan Premium/botón de eliminar todas, chat entre usuarios, ni crear bandidas y ver la lista propia (Fase 3).

### Entidades clave

- **Persona usuaria**: quien tiene una cuenta. Datos: correo (único) y contraseña (guardada de forma no legible).
- **Sesión**: el estado de «ya entré» de una persona, que existe desde que entra hasta que cierra sesión.

## Criterios de éxito *(obligatorio)*

### Resultados medibles

- **SC-001**: El 100 % de los intentos con contraseña incorrecta muestran «Correo o contraseña incorrectos» y ninguno da acceso.
- **SC-002**: Una persona nueva puede crear su cuenta y entrar en menos de 2 minutos.
- **SC-003**: El 100 % de las cuentas creadas pueden entrar después con el mismo correo y contraseña.
- **SC-004**: Ningún correo puede tener dos cuentas.
- **SC-005**: En las pantallas de registro y de entrada, las etiquetas Correo y Contraseña se ven encima de sus campos en el 100 % de los estados (vacío, escribiendo, con error).

## Supuestos

- Las personas usuarias son quienes aprenden Full Stack y usan la app desde un navegador.
- La fase depende de «La base» (front abre, API responde, MySQL contesta), ya construida.
- Recuperar la contraseña queda fuera de esta fase; quien la olvide no tiene vía de recuperación por ahora.
- El correo se considera el mismo sin importar mayúsculas ni espacios sobrantes.
- La nota de cifrado de contraseñas y la tabla de usuarios de `docs/specify-fase-2.md` pasan al plan (el cómo), no a esta especificación.
