# Bandida Lab · Fase 2 · Acceso a la cuenta

OBJETIVO: Que cada persona cree su cuenta y entre con ella.
ENTRA: Registro con correo y contraseña · Inicio de sesión · Cierre de sesión.
NO ENTRA: Ingreso con Google o Apple · Modo oscuro · Pagos, plan Premium ni botón de eliminar todas · Chat entre usuarios · Recuperar la contraseña (otra fase) · Crear bandidas y ver la lista propia (Fase 3 · Mis bandidas).
RESTRICCIONES: Acceso solo con correo y contraseña.

CRITERIOS DE ACEPTACIÓN
1. DADO que escribo mal la contraseña, CUANDO intento entrar, ENTONCES veo «Correo o contraseña incorrectos» y no entro.

DISEÑO: Dirección elegida: B · Callejero. Ajuste: Etiquetas Correo y Contraseña siempre visibles encima de cada campo.

<!-- Notas para el plan (el cómo, fuera del specify): Contraseñas cifradas con bcrypt y una tabla de usuarios. Sesión con token JWT firmado con jsonwebtoken y guardado en localStorage (decidido el 2026-12-08). -->
