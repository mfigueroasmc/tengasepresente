---
titulo: Un enlace puede abrir el computador de un desconocido: qué son los túneles
bajada: Sirven para mostrar un trabajo sin publicarlo. Los delincuentes también los usan, y hay quien prefiere bloquearlos todos.
seccion: a-fondo
tema: seguridad
fecha: 2027-01-02
orden: 4
presente: Un enlace de túnel no es malo por sí mismo. Ábrelo solo si conoces a quien lo envía y lo estabas esperando.
fuentes:
- Blog de ngrok, 16 de diciembre de 2026, en inglés | https://ngrok.com/blog/suspend-the-abuser
- NextDNS en X, 13 de noviembre de 2026, en inglés | https://x.com/NextDNS/status/2121271876643393996
- Proofpoint, 1 de agosto de 2024, en inglés | https://www.proofpoint.com/us/blog/threat-insight/threat-actor-abuses-cloudflare-tunnels-deliver-rats
---
Un programador hace una página en su computador y quiere mostrársela a un cliente. En lugar de publicarla, abre un túnel: un servicio le entrega una dirección temporal que lleva directo a su equipo. Cuando termina, lo cierra.

Es práctico y legítimo. También le sirve a quien quiere esconderse, porque el visitante ve la dirección del servicio y no la del computador que hay detrás.

## Cómo se abusa de ellos

En 2024, la empresa de seguridad Proofpoint describió campañas que usaban túneles de Cloudflare creados sin abrir una cuenta. Los correos hablaban de facturas, entregas de paquetes o impuestos, también en español. Quien seguía todos los pasos terminaba instalando un programa que permite controlar su equipo a distancia.

El detalle útil es que no bastaba un clic. Había que abrir el enlace y luego ejecutar varios archivos. En cada paso se podía parar.

## La discusión: bloquear todo o buscar al responsable

En noviembre de 2026, NextDNS, un servicio que filtra sitios peligrosos, presentó una opción para bloquear los túneles de más de 100 servicios. Su argumento es que permiten a los atacantes ocultarse y cambiar de dirección con rapidez.

ngrok, que ofrece túneles, respondió que así se castiga a quienes los usan bien. Propone otra regla: que nadie abra un túnel sin una cuenta, para poder suspender a la persona y no solo la dirección.

La empresa afirma que ha suspendido cientos de miles de cuentas. También dice que las direcciones denunciadas desde afuera bajaron cerca de 79 % desde que asigna una fija a cada cuenta nueva. Son cifras propias, de una parte interesada, y en lo que leímos no aparece una verificación externa.

## Cómo reconocer uno

Mira el final de la dirección, antes de la primera barra. Estas terminaciones son de túneles:

- `trycloudflare.com`
- `ngrok-free.dev`, `ngrok-free.app` y `ngrok.io`

Ningún banco ni servicio público debería pedirte datos en una de ellas. Si no estás seguro de cómo leer esa parte, aquí está la guía para [saber de quién es un sitio](https://www.tengasepresente.com/a-fondo/leer-direccion-web/).

## Qué hacer

- Si recibes uno sin esperarlo, no lo abras. Pregunta por otro medio a quien te lo envió.
- Si aparece un aviso que te pide confirmar que confías en el remitente, léelo. Está ahí por una razón.
- Nunca ejecutes un archivo descargado desde un enlace así.
- Si eres tú quien comparte, ponle contraseña, avisa antes y ciérralo al terminar.
