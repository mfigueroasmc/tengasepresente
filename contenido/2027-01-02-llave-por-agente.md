---
titulo: Dale a cada agente de IA su propia llave, con permisos y fecha de término
bajada: Entregarle tu clave principal es cómodo. También significa que un error suyo alcanza a toda tu cuenta.
seccion: a-fondo
tema: agente
fecha: 2027-01-02
orden: 3
presente: Una llave por tarea, solo con los permisos necesarios y con vencimiento. Si algo falla, anulas esa llave y lo demás sigue funcionando.
fuentes:
- Blog de ngrok, llaves con permisos, 23 de noviembre de 2026, en inglés | https://ngrok.com/blog/access-tokens
- Blog de ngrok, conexión con agentes, 16 de noviembre de 2026, en inglés | https://ngrok.com/blog/mcp
- GitHub, administrar las llaves personales, en inglés | https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens
---
Para que un agente trabaje en tu nombre necesita entrar a tus servicios: el correo, el calendario, el sitio web. Muchos lo permiten con una llave de acceso, un código largo que reemplaza a tu contraseña.

El problema aparece cuando esa llave abre todo.

## Una llave maestra dura más que tu memoria

La pegas en una conversación para salir del paso y la olvidas. La llave sigue funcionando. Si se filtra, o si el agente entiende mal una instrucción, el daño posible es toda la cuenta.

ngrok, una empresa que conecta aplicaciones a internet, contó que sus propios usuarios reclamaban por eso: su llave era demasiado poderosa. En noviembre sumó otras, con permisos elegibles y vencimiento. GitHub, donde se guarda buena parte del código del mundo, también recomienda usar las limitadas siempre que se pueda.

## Las cuatro preguntas de una buena llave

- Qué puede hacer: leer no es lo mismo que escribir, borrar o pagar.
- Sobre qué: una carpeta o un proyecto, no todos.
- Hasta cuándo: con vencimiento, aunque después tengas que renovarla.
- Cómo se anula: debes saber dónde está ese botón antes de necesitarlo.

Si un servicio no te deja responderlas, piensa dos veces antes de conectarle un agente.

## Hazlo hoy en 15 minutos

1. Entra a la configuración de tu cuenta y busca «Aplicaciones conectadas», «Seguridad» o «Tokens de acceso».
2. Quita lo que no reconozcas o ya no uses.
3. Para cada agente que sí uses, crea una llave propia. Ponle un nombre que diga para qué es.
4. Parte con permiso de solo lectura. Agrega otro cuando la tarea lo exija.
5. Elige el vencimiento más corto que te acomode, por ejemplo 30 días.
6. No la pegues en un chat ni en un documento compartido. Guárdala en tu gestor de contraseñas.

## Texto para copiar

```
Antes de empezar, dime qué permisos necesitas para esta tarea y por qué.
Separa los de solo lectura de los que permiten cambiar, borrar, enviar o pagar.
Si puedes hacerlo con menos permisos, propón esa opción primero.
No me pidas que pegue contraseñas ni llaves en esta conversación.
```

## Su límite

Una llave acotada reduce el daño, no evita el error. Un agente con permiso para escribir en tu sitio puede escribir algo equivocado. Por eso la revisión final sigue siendo tuya.

Si es tu primera vez, sigue antes la guía para [delegar una tarea a un agente](https://www.tengasepresente.com/instructivos/delegar-a-un-agente/).
