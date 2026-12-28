// Imágenes 3D por tema, creadas con taller/escena.py. Cada tema tiene tres variantes: 0 celeste, 1 gris claro y 2 azul. Después de escena.py se pasa taller/tono.py.
export const TEMAS=['ley','seguridad','pago','modelos','documento','verificar','agente','aprender','chip','datos','voz','bucle','ventana','arnes','peticion'];
// Se sube este número cuando cambian las imágenes, para que nadie vea las antiguas guardadas en su navegador.
const V='?v=2';
// R: ruta hasta la raíz del sitio. ancho: cuánto ocupa en pantalla, para que el navegador baje el tamaño justo.
export function imagen(tema,v,R,clase='',ancho='(max-width:820px) 92vw, 600px',pronto=false){
  const b=`${R}img/tema/${tema}-${v}`;
  return`<img class="ilu ${clase}" src="${b}.webp${V}" srcset="${b}-m.webp${V} 560w, ${b}.webp${V} 1120w" sizes="${ancho}" width="1120" height="700" alt="" ${pronto?'fetchpriority="high"':'loading="lazy"'} decoding="async">`;
}
// Íconos de línea para la guía de la portada.
const P={noticias:'<path d="M8 10h26v28a4 4 0 0 0 4 4H12a4 4 0 0 1-4-4zM34 18h6v20a4 4 0 0 1-4 4"/><path d="M14 17h14v8H14zM14 31h14M14 36h9"/>',
novedades:'<path d="M8 10h32a3 3 0 0 1 3 3v19a3 3 0 0 1-3 3H25l-10 8v-8H8a3 3 0 0 1-3-3V13a3 3 0 0 1 3-3z"/><path d="M14 19h20M14 26h13"/>',
leyes:'<path d="M24 7v34M14 42h20M9 14h30M9 14L3.500 28h11zM39 14l-5.500 14h11z"/><path d="M3.500 28a5.500 4.500 0 0 0 11 0M33.500 28a5.500 4.500 0 0 0 11 0"/>',
empezar:'<circle cx="24" cy="24" r="18"/><path d="M20 16.500l12 7.500-12 7.500z" fill="currentColor"/>',
lecturas:'<path d="M24 13c-4-4-11-5-18-4v28c7-1 14 0 18 4 4-4 11-5 18-4V9c-7-1-14 0-18 4zM24 13v28"/>',
herramientas:'<rect x="7" y="7" width="14" height="14" rx="4"/><rect x="27" y="7" width="14" height="14" rx="7"/><rect x="7" y="27" width="14" height="14" rx="7"/><rect x="27" y="27" width="14" height="14" rx="4" fill="currentColor"/>',
github:'<path d="M16 14L5 24l11 10M32 14l11 10-11 10M27 9l-6 30"/>',
videos:'<rect x="4" y="10" width="40" height="28" rx="7"/><path d="M20 18l10 6-10 6z" fill="currentColor"/>'};
export const icono=n=>`<svg viewBox="0 0 48 48" aria-hidden="true">${P[n].replace(/\.500/g,'.5')}</svg>`;
