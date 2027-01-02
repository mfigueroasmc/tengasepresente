---
titulo: Estados Unidos adelanta ocho años el retiro de dos cifrados muy usados
bajada: P-256 y Ed25519 quedan desaconsejados desde ya y no se aceptarán en usos nuevos después de 2027.
seccion: noticias
etiqueta: Ciberseguridad
tema: verificar
fecha: 2027-01-02
orden: 3
presente: El cambio de cifrado les toca a las empresas y a sus proveedores. Tu parte es simple: instala las actualizaciones.
fuentes:
- NIST, 30 de diciembre, en inglés | https://csrc.nist.gov/News/2026/accelerating-cryptographic-algorithm-transition
- The Hacker News, en inglés | https://thehackernews.com/2026/12/nsa-cisa-urge-immediate-action-on-3.html
- Keyfactor, comparación de fechas, en inglés | https://www.keyfactor.com/blog/the-new-pqc-migration-timelines/
---
El mismo día de la [advertencia de cinco organismos](https://www.tengasepresente.com/noticias/cifrado-poscuantico/), el NIST publicó un calendario nuevo. Es la oficina que fija los estándares técnicos de Estados Unidos.

## Las fechas

- **Desde ahora:** P-256 y Ed25519 quedan desaconsejados. Protegen muchas conexiones y firmas digitales.
- **Después del 31 de diciembre de 2027:** no se aceptan para firmas ni claves nuevas. Sí para comprobar las antiguas.
- **Después de 2028:** se desaconsejan RSA y las curvas más grandes.
- **Después de 2032:** se planea retirar, en general, todo lo que un computador cuántico podría romper.

En el plan anterior, el retiro llegaba después de 2035. Para las dos primeras son ocho años menos; para RSA, tres.

## Por qué ahora

El NIST da dos razones: el avance de los computadores cuánticos y hallazgos matemáticos recientes de laboratorios de IA. No detalla cuáles son.

Desaconsejado no significa roto. Tampoco es un apagado inmediato de internet, como sugieren algunas publicaciones.

## A quién obliga

Se aplica a organismos federales de Estados Unidos. Para los demás es una referencia, aunque suele llegar por contratos, navegadores y proveedores.

## Qué hacer

Si administras sistemas, busca dónde usas P-256 y Ed25519. Pregunta a tus proveedores cuándo ofrecerán ML-KEM y ML-DSA, dos de los reemplazos aprobados.
