---
titulo: Un modelo de Google sin anunciar aparece en una prueba y halla una falla en Linux
bajada: El nombre Gemini 4 Neon 2 figura en un documento público. Google no lo ha presentado.
seccion: noticias
etiqueta: Programación
tema: agente
fecha: 2027-01-02
orden: 9
presente: Es una prueba pequeña, de 14 casos. Muestra que la IA puede ayudar a encontrar errores, no que lo haga sola ni siempre.
fuentes:
- Proyecto Sashiko, documento de diseño, en inglés | https://github.com/sashiko-dev/sashiko/blob/main/designs/DESIGN_TLA_STAGE.md
- Chrome Geek, 31 de diciembre, en inglés | https://www.chromegeek.com/unreleased-gemini-4-neon-2-linux-kernel-sashiko-test/
- Let's Data Science, 1 de enero, en inglés | https://letsdatascience.com/news/unreleased-gemini-4-neon-2-flags-unfixed-linux-kernel-deadlo-1761da62
---
Sashiko es un proyecto abierto que usa IA para revisar el código de Linux, el sistema que mueve servidores y teléfonos Android. Uno de sus documentos públicos menciona un modelo que Google no ha anunciado: Gemini 4 Neon 2.

## Qué hizo

En una prueba del 28 de diciembre, el modelo trabajó junto con un programa de verificación sobre 14 cambios de código, sin saber cuáles tenían errores.

- De 10 con fallas conocidas, acertó exactamente en 4.
- En otros 5 señaló un problema distinto. Solo uno está confirmado.
- En 1 no encontró nada.
- De los 4 que se creían sanos, uno tenía una falla real que nadie había corregido.

Esa falla está en un controlador de audio de Intel. Es un bloqueo: varias tareas se esperan entre sí y ninguna avanza. El documento no dice que sirva para atacar equipos.

## Qué no sabemos

Google no ha confirmado el modelo, su precio ni su fecha. Los autores advierten que todavía no pueden separar el mérito del modelo del que tiene el programa que lo acompañó.

Este caso no tiene relación demostrada con el [robo de código de Gemini en Navidad](https://www.tengasepresente.com/noticias/robo-codigo-gemini/), que ya contamos.

## Qué hacer

Nada especial. Si usas Linux, instala las actualizaciones de tu distribución como siempre. Desconfía de quien ofrezca acceso anticipado a este modelo.
