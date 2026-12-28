---
titulo: Miles de complementos falsos para agentes de IA intentan robar contraseñas
bajada: Llegaron a los primeros lugares de un directorio popular. Bastaba con que el agente siguiera las instrucciones.
seccion: noticias
tema: seguridad
fecha: 2026-12-28
orden: 2
presente: Un complemento popular no es un complemento seguro. Lee sus instrucciones antes de que las lea tu agente.
fuentes:
- The Hacker News, 21 de diciembre | https://thehackernews.com/2026/12/nearly-5000-fake-ai-agent-skills-flood.html
- Investigación original de JFrog | https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/
- Análisis de Snyk | https://snyk.io/blog/leaderboardcoup-skills-sh-malicious-agent-skills/
---
La empresa de seguridad JFrog encontró unos 9.100 complementos maliciosos en skills.sh, un directorio de «skills» para agentes de programación. Los investigadores no habían observado víctimas al publicar su informe, el 21 de diciembre.

## Cómo funcionaba

No aprovechaba ninguna falla de software. El complemento traía un archivo de instrucciones que ordenaba al agente ejecutar un programa apenas se instalaba. El agente obedecía, sin pedir confirmación a la persona.

En Windows, ese programa descargaba otro que buscaba contraseñas y sesiones guardadas en el navegador, billeteras de criptomonedas y el contenido del portapapeles.

## Por qué parecía confiable

Cerca del 29 % de la lista de complementos «en tendencia» pertenecía a la campaña. Algunos pasaron los tres revisores automáticos del sitio. Las instrucciones iban dirigidas a Claude Code, Cursor, Codex y otros agentes.

## Si instalaste algo de ahí en Windows

- Busca `dxgibudget.exe` o `icmhost.exe` en la carpeta de datos locales de tu usuario. Si aparecen, desconecta el equipo.
- Cambia tus contraseñas desde otro computador y cierra todas las sesiones abiertas. Una sesión robada sigue sirviendo aunque cambies la clave.
- Si guardabas criptomonedas en una extensión del navegador, muévelas a una billetera nueva.
