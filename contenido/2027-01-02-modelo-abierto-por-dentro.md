---
titulo: Qué hay dentro de un modelo de IA que puedes descargar
bajada: Ya hay más de tres millones publicados. Por dentro son, casi por completo, una lista gigantesca de números.
seccion: a-fondo
tema: modelos
fecha: 2027-01-02
orden: 2
presente: Descargar un modelo te da control y privacidad, no garantías. Revisa quién lo publica, qué licencia tiene y en qué formato viene.
fuentes:
- Blog de ngrok, 14 de diciembre de 2026, en inglés | https://ngrok.com/blog/open-weight-models
- Hugging Face, informe de otoño de 2026, en inglés | https://huggingface.co/blog/huggingface/state-of-os-hf-fall-2026
- Open Source Initiative, definición de IA de código abierto, en inglés | https://opensource.org/ai/open-source-ai-definition
- JFrog, modelos maliciosos en Hugging Face, en inglés | https://jfrog.com/blog/data-scientists-targeted-by-malicious-hugging-face-ml-models-with-silent-backdoor/
---
Cuando usas ChatGPT, Gemini o Claude, el modelo se queda en los servidores de la empresa. Otros modelos se publican completos: los descargas, los guardas y los usas en tu propio equipo. Se les llama modelos de pesos abiertos.

## Por dentro: números

Un peso es un número con decimales, como 0,0114. Al comienzo del entrenamiento son números al azar. El modelo lee texto, intenta adivinar la palabra siguiente y cada intento los corrige un poco. Cuando el proceso termina, quedan fijos.

Todo lo que aprendió está ahí. No guarda páginas web ni documentos ordenados, como haría un buscador.

Un ejemplo grande es GLM 5.3, de la empresa china Z.ai. Tiene unos 753 mil millones de pesos, repartidos en 282 archivos que suman cerca de 1,5 terabytes. No cabe en un computador personal.

## Cómo se achica un modelo

Cada número se puede guardar con menos detalle, como quien redondea los precios de una boleta. Esa técnica se llama cuantización.

Con ella, GLM 5.3 bajaría a unos 424 gigabytes, según la estimación de ngrok. Modelos mucho más pequeños sí caben en un notebook.

Redondear no siempre sale gratis. La firma Artificial Analysis probó seis versiones muy reducidas de GLM 5.3, ofrecidas por cuatro proveedores. Cinco rindieron casi igual que la referencia. La sexta bajó a 73 %. El mismo modelo puede responder peor según quién lo ofrezca.

## Abierto no siempre es código abierto

La Open Source Initiative pide más que los pesos: también el código de entrenamiento y una descripción detallada de los datos usados. Muy pocos laboratorios publican eso. En la práctica, puedes usar y modificar el modelo, pero no saber con qué aprendió.

## Qué tan lejos están de los cerrados

No hay una sola respuesta. ngrok calcula unos ocho meses de diferencia, con datos de Epoch AI. Hugging Face habla de dos a cinco meses, según la prueba. Ambas empresas se benefician de que estos modelos se usen más.

## Antes de descargar uno

1. Busca la cuenta oficial de quien lo creó. Hay miles de copias modificadas; solo de la familia Qwen existen más de 180.000 derivados.
2. Prefiere el formato `safetensors`, que no ejecuta programas al abrirse. En 2024, JFrog encontró cerca de 100 modelos con código dañino en formatos que sí lo permiten.
3. Lee la licencia, sobre todo si lo usarás en un negocio.
4. Recuerda que algunas copias fueron alteradas para quitarles sus límites de seguridad.

Para probar sin escribir comandos, parte por nuestra ficha de [LM Studio](https://www.tengasepresente.com/recomendaciones/lm-studio/).

Este sitio se redacta con ayuda de Claude, un modelo cerrado de Anthropic.
