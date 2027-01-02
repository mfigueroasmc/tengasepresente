---
titulo: Comprimir un archivo y predecir una palabra son casi el mismo problema
bajada: Una idea sencilla que ayuda a entender qué hace un modelo de lenguaje y por qué a veces suena tan genérico.
seccion: a-fondo
tema: peticion
fecha: 2027-01-02
orden: 5
presente: Un modelo de lenguaje busca lo más probable, no lo más verdadero. Mientras más contexto le das, mejor predice lo que necesitas.
fuentes:
- Blog de ngrok, 11 de agosto de 2026, en inglés | https://ngrok.com/blog/compression-is-prediction
- Language Modeling Is Compression, estudio de 2023, en inglés | https://arxiv.org/abs/2309.10668
---
Completa esta frase: «Más vale tarde que...».

No necesitaste leer el final. Si tuvieras que enviarla por un medio muy caro, podrías ahorrarte esa última palabra, porque quien la recibe también la adivina. Eso es comprimir.

## Lo predecible ocupa menos

Un archivo ZIP aprovecha lo que se repite. Lo frecuente recibe un código corto; lo raro, uno largo. Mientras mejor se adivina lo que viene, menos hay que guardar.

El contexto cambia mucho la apuesta. En español, después de una q casi siempre viene una u. Si ya viste la q, la u no aporta casi nada nuevo.

## Ahí entran los modelos de lenguaje

Un modelo como los que usan ChatGPT o Claude hace justo eso. Mira el texto anterior y calcula qué trozo es más probable que siga. Durante el entrenamiento se le premia por equivocarse menos, y esa medida es prima hermana de la que usan los compresores.

La relación se ha probado. En una demostración de ngrok con un párrafo de Charles Dickens, un método sencillo lo redujo a 24 % de su tamaño. GPT-2, un modelo de 2019, llegó a 10 %.

Un estudio de 2023 fue más lejos. Un modelo entrenado sobre todo con texto comprimió imágenes y audio mejor que PNG y FLAC, dos formatos creados para eso.

## Por qué no lo usamos para guardar archivos

Porque no sale a cuenta. Las dos partes necesitarían una copia del modelo, que puede pesar varios gigabytes, y mucho cálculo para cada archivo. Sería comprar un camión para llevar una carta.

## Para qué te sirve saberlo

Esta es nuestra lectura, a partir de esa idea:

- Una petición vaga recibe una respuesta promedio. Con «escribe un saludo», lo más probable es lo más común.
- El contexto hace el trabajo. Di para quién es, qué tono quieres y qué debe evitar.
- Probable no significa cierto. Un dato poco conocido es difícil de predecir, y ahí el modelo puede rellenar con algo que solo suena bien.

Por eso conviene revisar primero nombres, fechas y cifras. Te dejamos un método para [comprobar una respuesta en cinco minutos](https://www.tengasepresente.com/instructivos/comprobar-respuesta/).

## Haz la prueba

Pide lo mismo dos veces y compara.

```
Escribe un saludo de cumpleaños.
```

```
Escribe un saludo de cumpleaños para mi vecina de 70 años, que cultiva tomates y se ríe de todo.
Máximo 40 palabras. Sin frases hechas ni signos de exclamación.
```
