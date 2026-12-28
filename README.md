# Téngase presente

Inteligencia artificial, explicada cada día: noticias, novedades, leyes, guías, cursos y herramientas.
Se publica en https://www.tengasepresente.com con GitHub Pages, desde la rama `main`.

- `contenido/`: una publicación por archivo. Es lo único que se edita a diario.
- `construir.mjs`: genera todas las páginas, el RSS y el mapa del sitio. Solo requiere Node.
- `ilustra.mjs`: dibuja las ilustraciones según el tema de cada publicación.
- `empezar.md` y `acerca.md`: textos de esas páginas.
- `taller/`: vista previa e imagen para compartir.
- `fuentes/`: tipografía Archivo (licencia SIL OFL).
- `estilo.css` y `sitio.js`: diseño y comportamiento.
- `GUIA-EDITORIAL.md`: criterios y formato de cada edición.

Las carpetas `noticias/`, `novedades/`, `legislacion/`, `aprender/`, `empezar/`, `instructivos/`, `cursos/`, `herramientas/`, `recomendaciones/`, `github/`, `videos/`, `ediciones/`, `archivo/` y `acerca/`
se regeneran completas en cada construcción. No las edites a mano.

No guardes claves en este repositorio: es público.
