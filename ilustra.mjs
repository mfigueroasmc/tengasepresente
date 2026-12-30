// Imágenes 3D por tema, creadas con taller/emblemas.py. Cada tema tiene tres variantes: 0 gris perla, 1 celeste y 2 lila. Los íconos de la portada son i-NOMBRE.webp.
export const TEMAS=['ley','seguridad','pago','modelos','documento','verificar','agente','aprender','chip','datos','voz','bucle','ventana','arnes','peticion','arte','astro','arquitectura','medicina','musica'];
// Se sube este número cuando cambian las imágenes, para que nadie vea las antiguas guardadas en su navegador.
export const V='?v=3';
// R: ruta hasta la raíz del sitio. ancho: cuánto ocupa en pantalla, para que el navegador baje el tamaño justo.
export function imagen(tema,v,R,clase='',ancho='(max-width:820px) 92vw, 600px',pronto=false){
  const b=`${R}img/tema/${tema}-${v}`;
  return`<img class="ilu ${clase}" src="${b}.webp${V}" srcset="${b}-m.webp${V} 560w, ${b}.webp${V} 1120w" sizes="${ancho}" width="1120" height="700" alt="" ${pronto?'fetchpriority="high"':'loading="lazy"'} decoding="async">`;
}
