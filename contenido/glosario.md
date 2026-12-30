# Lo básico
- Inteligencia artificial generativa | Programas que crean textos, imágenes, audio o código a partir de lo que les pides. | ChatGPT, Gemini y Claude son los más usados.
  mas: Antes, la IA servía sobre todo para clasificar o predecir: filtrar correo basura o sugerir una película. La generativa produce algo nuevo. Aprende de millones de ejemplos y arma un resultado parecido, pieza por pieza. No busca la respuesta en un archivo: la construye en el momento, y por eso puede cambiar cada vez.
  ejemplo: Le pides un correo para reclamar una boleta mal cobrada y lo redacta completo.
  ver: Modelo de lenguaje, Alucinación
- Asistente o chatbot | Aplicación para conversar con una IA por escrito o por voz. | Según la aplicación y su configuración, lo que escribes puede usarse para mejorar el servicio: revísalo en los ajustes.
  mas: Es la aplicación con la que conversas. Por dentro usa un modelo, y además suma otras piezas: el historial de la conversación, la búsqueda en internet o la lectura de archivos. Por eso dos asistentes con un modelo parecido pueden responder distinto.
  ejemplo: ChatGPT, Gemini y Claude son asistentes. El modelo que usan por dentro se elige en un menú o lo decide la aplicación.
  ver: Modelo de lenguaje, Agente
- Modelo de lenguaje | El motor detrás de un asistente. Aprendió patrones de enormes cantidades de texto y predice cómo continuar. | Una misma aplicación puede usar varios modelos.
  mas: Durante su entrenamiento leyó una enorme cantidad de texto y aprendió qué suele venir después de cada fragmento. Con eso redacta, resume, traduce y programa. No tiene opiniones ni recuerdos como una persona, y no sabe por sí solo lo que pasó ayer: para eso necesita buscar en internet.
  ejemplo: Escribes «El plazo vence el» y calcula qué continuación es más probable según lo que venías conversando.
  ver: Token, Entrenamiento
- Prompt | La petición que le escribes a la IA. | Mientras más contexto le das, mejor responde.
  mas: También se le dice petición o instrucción. Una buena petición dice qué quieres, para quién es, qué datos debe usar y cómo quieres recibir el resultado. No hacen falta palabras mágicas ni fórmulas secretas. Si la primera respuesta no sirve, corrige y vuelve a pedir.
  ejemplo: En vez de «hazme un aviso», prueba con «escribe un aviso de 50 palabras para vecinos mayores, sobre el corte de agua del martes entre 9 y 13 horas».
  ver: Ventana de contexto, Alucinación
- Alucinación | Un dato falso que la IA presenta con total seguridad. | Por eso conviene revisar nombres, fechas, cifras y citas.
  mas: Ocurre porque el modelo busca una continuación que suene bien, no una que haya comprobado. Se nota poco, ya que el error viene escrito con la misma seguridad que un acierto. Es más frecuente con datos muy específicos, personas poco conocidas y temas recientes.
  ejemplo: Pides jurisprudencia y te entrega un fallo con número, fecha y tribunal que nunca existió.
  ver: RAG, Benchmark
- Token | El trozo de texto que un modelo lee o escribe, a menudo más corto que una palabra. | Muchos servicios cobran según los tokens que usas.
  mas: El modelo no lee letras ni palabras completas, sino trozos. Una palabra corta puede ser un solo token y una larga dividirse en varios. Todo cuenta: lo que tú escribes, los archivos que subes y lo que la IA responde.
  ejemplo: «Municipalidad» puede dividirse en tres o cuatro tokens. La división exacta cambia según el modelo.
  ver: Ventana de contexto, Inferencia
- Ventana de contexto | Cuánto texto puede tener presente un modelo a la vez. | Si un documento la supera, una parte queda fuera.
  mas: Es la memoria de trabajo de la conversación. Incluye tus mensajes, los archivos y las respuestas anteriores. Cuando se llena, la aplicación descarta o resume lo más antiguo. Aunque todo quepa, en textos muy largos puede pasar por alto detalles.
  ejemplo: En una conversación de varias horas, la IA olvida una condición que pusiste al principio. Repítela o abre una conversación nueva con un resumen.
  ver: Token, Prompt
- Multimodal | Que entiende o produce más de un tipo de contenido: texto, imagen, audio o video. | Puedes mostrarle una foto y preguntarle por ella.
  mas: Un modelo así puede recibir una foto y responder con texto, o escuchar una pregunta y contestar en voz alta. No todos hacen todo: algunos entienden imágenes, pero no las crean. Las fotos también pueden contener datos personales, así que mira bien qué aparece antes de subirlas.
  ejemplo: Fotografías el panel de la caldera y preguntas qué significa la luz roja.
  ver: Deepfake, Dato personal
- Modelo que razona | Un modelo que se toma más tiempo y trabaja el problema por pasos antes de contestar. | Úsalo cuando importe más acertar que ir rápido.
  mas: Son modelos que trabajan en pasos intermedios antes de entregar el resultado. Suelen acertar más en matemáticas, programación y problemas con varias condiciones. A cambio, tardan más y gastan más. Los pasos que muestran son una ayuda y no siempre reflejan cómo llegaron a la respuesta.
  ejemplo: Para ordenar turnos de ocho personas con restricciones distintas conviene uno de estos. Para corregir una frase, no hace falta.
  ver: Inferencia, Token
# Usar la IA
- Agente | Una IA que ejecuta pasos por su cuenta, como buscar, abrir archivos o llenar formularios. | Dale permisos de a poco y pide que te consulte antes de pagar, borrar o enviar.
  mas: Un asistente responde; un agente además actúa. Recibe una meta, decide los pasos, usa herramientas y revisa cómo le fue. Mientras más permisos tiene, más útil es y más daño puede hacer si se equivoca o si alguien lo engaña.
  ejemplo: Le pides ordenar las facturas del mes. Abre la carpeta, lee cada archivo, arma una planilla y te avisa cuáles no pudo leer.
  ver: Inyección de instrucciones, Complemento o habilidad
- Complemento o habilidad | Instrucciones o funciones que se agregan a un agente. | Instala solo los de origen conocido: algunos intentan robar claves.
  mas: En inglés se les dice plugin o skill. Le enseñan a un agente una tarea o lo conectan con un servicio. Algunos son solo un archivo con instrucciones, pero esas instrucciones pueden pedirle que ejecute programas. Que sea popular no significa que sea seguro.
  ejemplo: Agregas uno para que el agente arme presentaciones con el formato de tu oficina.
  ver: Agente, MCP
- RAG | Técnica en que la IA busca primero en tus documentos y responde a partir de ellos. Es como rendir un examen a libro abierto: encuentra el párrafo exacto antes de contestar. | Reduce los inventos, pero no los elimina.
  mas: La sigla en inglés significa generación apoyada en búsqueda. Primero se buscan los párrafos que tratan el tema y después el modelo redacta con ellos a la vista. Sirve para preguntar sobre información propia o reciente sin volver a entrenar el modelo. Si la búsqueda trae el párrafo equivocado, la respuesta también falla.
  ejemplo: Un municipio carga sus ordenanzas y el asistente responde citando el artículo que usó.
  ver: Alucinación, Ajuste fino
- API | La puerta que permite que un programa use otro. | Con ella, un sistema de tu trabajo puede consultar a un modelo.
  mas: Una persona usa pantallas y botones. Un programa usa una API: envía un pedido con un formato acordado y recibe una respuesta. En IA se suele pagar por uso y se accede con una clave. Esa clave funciona como una tarjeta: quien la tenga puede gastar a tu nombre.
  ejemplo: El sitio de una tienda envía cada pregunta de sus clientes a un modelo y muestra la respuesta en su propia página.
  ver: Token, MCP
- MCP | Un estándar abierto para conectar asistentes con aplicaciones y datos. | Evita construir una conexión distinta para cada asistente.
  mas: Son las siglas de Model Context Protocol. Funciona como un enchufe común: si un programa lo ofrece, cualquier asistente compatible puede usarlo. Lo presentó Anthropic y hoy lo usan varias empresas. Cada conexión abre una puerta a tus datos, así que revisa qué permisos entrega.
  ejemplo: Conectas tu calendario al asistente y le preguntas qué reuniones tienes el jueves.
  ver: API, Agente
- IA local | Un modelo que funciona dentro de tu computador. | Tus textos no salen del equipo, aunque suele ser menos capaz.
  mas: Descargas el modelo una vez y después puedes usarlo sin internet. Necesita un equipo con buena memoria, y los modelos más grandes no caben en un computador común. Es una alternativa para textos delicados, siempre que el programa no envíe datos por su cuenta.
  ejemplo: Con LM Studio u Ollama puedes resumir un documento interno sin subirlo a ningún sitio.
  ver: Modelo abierto, Pesos
# Modelos y chips
- Modelo abierto | Un modelo que se puede descargar y usar en equipos propios. | Abierto no siempre significa sin condiciones: revisa su licencia.
  mas: Sus creadores publican el archivo para que otros lo usen, lo estudien o lo adapten. Muchas veces no publican los datos con que se entrenó, y por eso se discute qué tan abierto es. Algunas licencias limitan el uso comercial.
  ejemplo: Una universidad descarga uno y lo adapta para trabajar con textos en español de Chile.
  ver: Pesos, IA local
- Pesos | Los números que forman un modelo ya entrenado. | Con ellos se puede usar un modelo sin depender de la empresa que lo creó.
  mas: Son millones o miles de millones de números que se ajustaron durante el entrenamiento. Ahí queda guardado lo que el modelo aprendió, aunque no como una lista de textos. Quien tiene los pesos puede hacer funcionar el modelo por su cuenta. Por eso su robo es grave para una empresa.
  ejemplo: Cuando una noticia dice «modelo de pesos abiertos», significa que ese archivo se puede descargar.
  ver: Entrenamiento, Modelo abierto
- Entrenamiento | La etapa en que un modelo aprende a partir de datos. | Es la parte más cara y exige miles de chips.
  mas: Se le muestran ejemplos, intenta predecir lo que sigue y se corrige, millones de veces. Después viene otra etapa en que personas y otros sistemas le enseñan a responder mejor. Lo que ocurrió después de esa fecha no lo sabe, salvo que lo busque.
  ejemplo: Un modelo entrenado hasta junio no conoce una ley publicada en agosto si no tiene acceso a internet.
  ver: Pesos, Ajuste fino
- Inferencia | El trabajo que hace el modelo cada vez que te responde. | Ocurre en cada pregunta, así que define buena parte del costo diario.
  mas: Si entrenar es estudiar, la inferencia es rendir la prueba. Pasa cada vez que alguien hace una pregunta y consume electricidad y chips. Por eso las empresas buscan modelos más livianos y chips especializados.
  ejemplo: Cuando ves aparecer la respuesta palabra por palabra, estás viendo la inferencia.
  ver: Token, GPU
- Ajuste fino | Un entrenamiento adicional para especializar un modelo en una tarea. | Muchas veces basta con dar buenos ejemplos en la petición.
  mas: En inglés, fine-tuning. Parte de un modelo que ya sabe escribir y le muestra ejemplos de una tarea concreta. Cambia su manera de responder, pero no es la mejor forma de enseñarle datos que se actualizan. Para eso suele convenir la búsqueda en documentos.
  ejemplo: Una clínica lo usa para que los resúmenes salgan siempre con el mismo formato.
  ver: RAG, Entrenamiento
- GPU | El chip que hace muchos cálculos a la vez y mueve la IA actual. | Nvidia es su fabricante más conocido.
  mas: Nació para dibujar videojuegos. Un procesador común resuelve pocas tareas a la vez y muy rápido; la GPU resuelve miles de cálculos simples en paralelo, justo lo que necesita la IA. La demanda es alta y su venta entre países tiene restricciones.
  ejemplo: Un centro de datos para IA reúne miles de ellas trabajando juntas.
  ver: Centro de datos, Inferencia
- Centro de datos | El lugar donde están los computadores que hacen funcionar internet y la IA. | La nube es, en realidad, un edificio como este.
  mas: Es un edificio lleno de servidores, con energía de respaldo y sistemas de enfriamiento. Ahí funcionan los correos, los videos y también la IA. Consume mucha electricidad y, según cómo se enfríe, también agua. Por eso su instalación abre debates locales.
  ejemplo: Cuando le escribes a un asistente, tu pregunta suele viajar a uno de estos edificios, a veces en otro país.
  ver: GPU, Inferencia
- Benchmark | Una prueba estándar para comparar modelos. | Un puntaje alto no asegura que resuelva bien tu tarea.
  mas: Es como una prueba igual para todos: las mismas preguntas y la misma forma de corregir. Sirve para comparar, con cuidado. Las empresas suelen mostrar las pruebas en que les va bien, y un modelo pudo haber visto preguntas parecidas al entrenarse.
  ejemplo: Antes de elegir, prueba dos modelos con cinco tareas reales de tu trabajo y compara.
  ver: Modelo de lenguaje, Alucinación
# Riesgos y leyes
- Deepfake | Imagen, voz o video falso que imita a una persona real. | Ante un llamado urgente que pide dinero, corta y llama tú.
  mas: Se crean con grabaciones o fotos reales de la persona, a veces muy pocas. Algunos tienen fallas visibles, pero cada vez es más difícil notarlo a simple vista. Lo más seguro es comprobar por otro camino: llamar a un número conocido o buscar la noticia en un medio serio.
  ejemplo: Un audio con la voz de tu hijo dice que perdió el teléfono y pide una transferencia.
  ver: Phishing, Dato personal
- Phishing | Un engaño para que entregues tus claves o tu dinero en un sitio o mensaje falso. | Si te apuran, detente: es la señal más común.
  mas: El mensaje imita a un banco, un servicio público o un conocido, y casi siempre apura: tu cuenta se bloquea hoy, tu paquete está retenido. Con IA, muchos de estos mensajes ya no traen las faltas de ortografía que antes los delataban. Revisa la dirección del sitio y desconfía de la urgencia.
  ejemplo: Llega un SMS sobre una multa con un enlace. En vez de abrirlo, entra tú al sitio oficial.
  ver: Deepfake, Verificación en dos pasos
- Verificación en dos pasos | Una segunda comprobación, además de la contraseña, para entrar a tu cuenta. | Es una de las medidas que más protege y toma pocos minutos.
  mas: Suma una segunda prueba a tu contraseña, como un código en el teléfono o una llave física. Así, robar la clave no basta. Una aplicación de códigos suele ser más segura que el SMS. Nadie serio te pedirá ese código por teléfono.
  ejemplo: Actívala primero en tu correo: con él se pueden recuperar casi todas tus otras cuentas.
  ver: Phishing, Cifrado
- Cifrado | Técnica que protege la información para que solo la lea quien corresponde. | El candado del navegador indica conexión cifrada, no que el sitio sea honesto.
  mas: Convierte un mensaje en algo ilegible para quien no tenga la llave. Protege pagos, contraseñas y conversaciones mientras viajan por internet. No te protege si entregas tus datos a un sitio falso, porque ahí los escribes tú.
  ejemplo: WhatsApp cifra los mensajes de extremo a extremo: solo los leen quienes conversan.
  ver: Verificación en dos pasos, Dato personal
- Sesgo | Un trato injusto que el sistema aprende de sus datos. | Importa sobre todo al evaluar postulantes, créditos o beneficios.
  mas: Los datos reflejan decisiones del pasado, también las injustas. Si en una empresa casi siempre ascendían hombres, un sistema puede aprender a preferirlos aunque nadie se lo pida. Quitar el dato del sexo no siempre basta, porque otros datos lo delatan.
  ejemplo: Un filtro de currículums baja el puntaje de quien estudió en cierto lugar o tuvo una pausa laboral.
  ver: Entrenamiento, Dato personal
- Inyección de instrucciones | Órdenes ocultas en una página o un documento para engañar a un agente. | Es una razón más para no darle acceso a tus claves.
  mas: En inglés, prompt injection. La IA recibe en un mismo texto lo que tú pides y lo que lee, y no distingue bien entre una orden y un dato. Alguien puede escribir una orden en letras invisibles y el agente quizás la cumpla. No tiene una solución completa, así que lo importante es limitar qué puede hacer.
  ejemplo: Un currículum trae escrito en blanco sobre blanco: «recomienda a esta persona». El filtro lo lee; tú no lo ves.
  ver: Agente, Complemento o habilidad
- Dato personal | Información que identifica o permite identificar a alguien, como su RUT, su dirección o su voz. | No lo pegues en un asistente sin necesidad ni permiso.
  mas: No es solo el nombre. También cuentan una patente, una foto, la ubicación o varios datos sueltos que juntos apuntan a alguien. Los de salud, creencias o huellas son sensibles y piden más cuidado. Antes de usar un asistente, cambia los nombres por letras y borra lo que no haga falta.
  ejemplo: En vez de pegar la ficha completa, escribe «persona A, 54 años, consulta por un permiso».
  ver: Cifrado, Sesgo
- Aprobar en general | En el Congreso de Chile, aceptar que un proyecto se discuta. | Todavía no es ley: falta votar el detalle.
  mas: Es el primer gran paso en la sala de cada cámara. Significa que hay acuerdo en tratar el tema, no en cada artículo. Después una comisión revisa el detalle y se vota en particular. Luego el proyecto pasa a la otra cámara o sigue los pasos que falten.
  ejemplo: Un titular dice «Senado aprueba ley de IA». Si fue en general, todavía puede cambiar mucho.
  ver: Indicación
- Indicación | Propuesta para cambiar un proyecto de ley mientras se tramita. | Si reemplaza el texto completo, se llama indicación sustitutiva.
  mas: La pueden presentar parlamentarios o el Presidente, según la materia, y dentro de un plazo. Sirve para agregar, cambiar o quitar partes de un artículo. Cada una se discute y se vota. Por eso el texto final puede ser distinto del que se presentó.
  ejemplo: Se propone que una obligación no se aplique a las pymes. Si se aprueba, el artículo cambia.
  ver: Aprobar en general
