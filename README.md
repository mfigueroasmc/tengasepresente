# Téngase presente

Inteligencia artificial, explicada cada día: noticias, novedades, leyes, guías, cursos y herramientas.
Se publica en https://www.tengasepresente.com con GitHub Pages, desde la rama `main`.

- `contenido/`: una publicación por archivo. Es lo único que se edita a diario.
- `construir.mjs`: genera todas las páginas, el RSS y el mapa del sitio. Solo requiere Node.
- `ilustra.mjs`: elige la imagen 3D según el tema de cada publicación.
- `img/tema/`: imágenes 3D propias, tres variantes por tema, y los íconos de la portada.
- `empezar.md`, `acerca.md` y `privacidad.md`: textos de esas páginas.
- `taller/`: vista previa, imagen para compartir y `emblemas.py`, que crea las imágenes 3D con Blender (`pip install bpy`).
- `iconos.mjs`, `iconos.svg` y `contenido/iconos.md`: íconos de las publicaciones solo con texto (dibujos de Lucide, licencia ISC).
- `fuentes/`: tipografía Inter (licencia SIL OFL).
- `estilo.css` y `sitio.js`: diseño y comportamiento.
- `GUIA-EDITORIAL.md`: criterios y formato de cada edición.

Las carpetas `noticias/`, `novedades/`, `legislacion/`, `aprender/`, `empezar/`, `a-fondo/`, `instructivos/`, `cursos/`, `herramientas/`, `recomendaciones/`, `github/`, `videos/`, `ediciones/`, `archivo/`, `historial/`, `miscelaneos/`, `ciberseguridad/`, `privacidad/` y `acerca/`
se regeneran completas en cada construcción. No las edites a mano.

No guardes claves en este repositorio: es público.
