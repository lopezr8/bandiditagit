# Bandida Lab

Fuente: `docs/plano-bandida-lab.md`. Si algo no coincide, manda el plano.

## Qué construimos
- App para personas que aprenden Full Stack.
- Cada bandida tiene apodo, habilidad, tipo e intención.
- Cada persona ve solo sus bandidas.
- Acceso solo con correo y contraseña.
- Diseño: dirección B · Callejero. Las etiquetas Correo y Contraseña van siempre visibles encima de cada campo.

## Fases
1. **La base** — depende de: nada — lista cuando: el front abre, la API responde y MySQL contesta.
2. **Acceso a la cuenta** — depende de: la base — lista cuando: contraseña equivocada avisa y no entra.
3. **Mis bandidas** — depende de: acceso a la cuenta — lista cuando: cada cuenta ve solo sus bandidas; apodo vacío no se guarda.

## Qué no entra
- Ingreso con Google o Apple.
- Modo oscuro.
- Pagos, plan Premium ni botón de eliminar todas.
- Chat entre usuarios.
- Recuperar la contraseña: queda para otra fase.

## Cómo trabajamos
- Para cada fase: qué se construye, de qué depende y cuándo queda lista.
- Antes de construir, mostrar el plan por pasos, las decisiones importantes y cómo se va a comprobar.
- Si falta una decisión importante, preguntar antes de asumir.

## Reglas
1. No asumas: pregunta primero.
2. No leas ni muestres el contenido del .env.
3. No digas "terminé" sin comprobarlo y mostrar la prueba.
4. No instales nada sin explicar para qué sirve y esperar mi visto bueno.
5. No te salgas del alcance de la fase: lo que quedó fuera del plano no se construye.
