---
titulo: Cómo saber de quién es un sitio antes de escribir tu clave
bajada: La parte que importa de una dirección web es corta, y casi nunca es la primera que lees.
seccion: a-fondo
tema: ventana
fecha: 2027-01-02
orden: 1
presente: Lee la dirección de derecha a izquierda, desde la primera barra. El nombre pegado a la terminación es el sitio en el que estás de verdad.
fuentes:
- Blog de ngrok, 22 de octubre de 2026, en inglés | https://ngrok.com/blog/public-suffix-list
- Public Suffix List, explicación oficial, en inglés | https://publicsuffix.org/
- La lista completa, en GitHub | https://github.com/publicsuffix/list/blob/main/public_suffix_list.dat
---
Una página falsa puede copiar el logo, los colores y el formulario de tu banco. Lo que no puede copiar es su dirección exacta. Por eso conviene saber leerla.

## El truco está en el orden

Esta dirección es inventada, pero usa una trampa muy común:

`https://www.mibanco.cl.aviso-clientes.example/ingresar`

A primera vista dice «mibanco.cl». Sin embargo, ese sitio no es de ningún banco. Pertenece a quien controla `aviso-clientes.example`, que puede escribir lo que quiera delante.

## Cómo leerla en cuatro pasos

1. Mira solo lo que está entre `https://` y la primera barra. Lo que viene después no dice quién es el dueño.
2. Ubica la terminación, al final de esa parte: `.cl`, `.com`, `.org`.
3. Lee la palabra que está justo antes. Terminación y palabra forman el nombre del sitio.
4. Ignora todo lo que quede a la izquierda. Son divisiones que el dueño crea a su gusto.

## Cuando la terminación tiene dos partes

Hay terminaciones compartidas por muchos dueños distintos. `gob.cl` es una. También `blogspot.com` y `github.io`, donde cualquiera abre su propia página. En esos casos cuenta una palabra más: `tengasepresente.blogspot.com` es un sitio, y cualquier otro blog de `blogspot.com` puede ser de otra persona.

Un computador no puede adivinar esa diferencia. Por eso existe la Public Suffix List, un archivo de texto con más de 10.000 reglas que indica dónde termina un sitio y dónde empieza otro. Es una iniciativa de Mozilla y la mantiene un grupo pequeño de voluntarios.

## Por qué te protege sin que lo notes

- Tu navegador la consulta para que un sitio no comparta tu sesión con sitios ajenos.
- Firefox la usa para destacar en la barra la parte de la dirección que importa.
- Varios gestores de contraseñas la usan para decidir en qué sitio ofrecer tu clave.

De ahí sale un consejo práctico. Si tu gestor siempre completa la clave de tu banco y hoy no lo hace, detente y revisa la dirección. Puede ser una falla, o puede que no estés donde crees.

## Lo que este método no resuelve

Saber quién es el dueño no prueba que sea honesto. Tampoco lo prueba el candado del navegador, que solo indica una conexión cifrada. Y una letra cambiada, como un 1 en lugar de una l, se escapa con facilidad.

Para tu banco, tu correo y los trámites, lo más seguro es escribir tú la dirección o abrirla desde un favorito. No desde un mensaje.
