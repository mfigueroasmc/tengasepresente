---
titulo: La aplicación de ChatGPT para Mac enviaba código local aunque lo prohibieras
bajada: OpenAI dice que fue un error, que ya lo desactivó y que está borrando lo recibido. Afectaba a proyectos de programación.
seccion: noticias
etiqueta: Privacidad
tema: ventana
fecha: 2027-01-02
orden: 2
presente: Apagar una opción de privacidad no garantiza que un programa la respete. No dejes claves escritas en carpetas que abras con un asistente.
fuentes:
- Digital Trends, 1 de enero, en inglés | https://www.digitaltrends.com/computing/chatgpt-mac-app-made-your-privacy-switches-look-pretty-useless-for-protecting-local-code/
- Notebookcheck, 1 de enero, en inglés | https://www.notebookcheck.net/ChatGPT-Desktop-sent-plaintext-Git-code-to-OpenAI-even-with-training-and-analytics-off.1493159.0.html
---
La firma de seguridad Mooth probó la aplicación de escritorio de ChatGPT en un Mac. Encontró que enviaba a OpenAI cambios de código guardados en el computador, aun con el entrenamiento y el análisis de uso desactivados.

## Qué pasaba

Bastaba escribir «hola» dentro de un proyecto que usara Git, el sistema con que los programadores registran sus cambios. Poco después salía un envío de hasta 1 MB de texto.

Podía incluir archivos nuevos con claves, como los `.env`, si el proyecto no los tenía marcados para ignorar. En la prueba se usaron claves falsas y la aplicación no las ocultó.

Afectaba a cuentas Free, Plus, Pro y a parte de las Team. No ocurría con la herramienta Codex de la terminal ni al entrar con una clave de API.

## Qué responde OpenAI

Tibo Sottiaux, a cargo de Codex, lo describió como un error presente desde junio. Dice que el código no se usó para entrenar, que la función se apagó y que los envíos se están borrando.

También reconoce que no podrá decir a cada usuario qué se recogió. Según ambos medios, todavía no había una versión corregida de la aplicación.

Días antes, Sottiaux había parodiado las disculpas de Anthropic por [su propio caso de privacidad](https://www.tengasepresente.com/noticias/claude-titulos-chats/).

## Qué hacer

Si programas con esta aplicación, cambia las claves que hayas tenido en archivos sin ignorar. Agrégalos a `.gitignore` y guárdalas en un gestor de claves. Si solo conversas con ChatGPT, lo descrito no debería afectarte.

*Nota de transparencia: este sitio se redacta con ayuda de Claude, de Anthropic, competidora de OpenAI.*
