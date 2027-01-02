---
titulo: Agentes de IA desde cero, en 163 lecciones
bajada: Un curso abierto para programar un agente paso a paso y entender qué hace por dentro. Está en inglés.
seccion: cursos
tema: agente
fecha: 2027-01-02
orden: 10
quien: Ramakrushna Mohapatra, en GitHub
duracion: 163 lecciones, unas 127 horas según su autor
inicio: Cuando quieras
costo: Gratis, sin certificado
enlace: https://github.com/Ramakm/agentic-ai-from-scratch
presente: Es para quien ya programa en Python. Si recién empiezas con la IA, parte por otro curso de esta página.
fuentes:
- Repositorio del curso, en inglés | https://github.com/Ramakm/agentic-ai-from-scratch
- Plan de estudios y estado de cada lección | https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/ROADMAP.md
- Licencia MIT del curso | https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/LICENSE
---
Un agente es un programa que usa un modelo de IA para decidir y ejecutar pasos. Este curso te hace escribir uno a mano antes de usar herramientas ya armadas. Son 16 fases, desde la primera llamada a un modelo hasta un agente completo.

Cada lección plantea un problema, lo resuelve con código, muestra cómo se hace en herramientas conocidas y te deja algo para reutilizar. Parte con respuestas simuladas, sin pagar ni crear una cuenta. Después puedes conectar un modelo real, también uno instalado en tu equipo con Ollama.

## Qué revisamos

El 2 de enero de 2027 descargamos el repositorio. Las 163 lecciones están, todas con explicación, código, pruebas y cuestionario. Leímos con detalle solo algunas. Buscamos en el código señales de riesgo, como envío de datos o instrucciones ocultas. Solo encontramos ejemplos de ataques, puestos ahí para enseñar a defenderse. Eso no es una auditoría, y no ejecutamos las pruebas.

## Qué tener en cuenta

- Necesitas manejar Python y la terminal. Todo está en inglés.
- Es un proyecto nuevo: nació el 22 de noviembre de 2026 y lo escribe casi por completo una persona. No lo respalda una universidad.
- Con un modelo real, algunas lecciones ejecutan en tu equipo órdenes que escribe la IA. Usa una máquina virtual o un contenedor, sin archivos personales ni claves.
- Si conectas un servicio de pago, fija antes un límite de gasto.

Estas son 45 lecciones para hacerse una idea del recorrido. Los nombres están traducidos por nosotros; cada enlace lleva a la lección original.

## Preparar el equipo y hablar con un modelo

- [Tu entorno de trabajo](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/00-setup-and-tooling/01-your-agent-dev-environment/docs/en.md)
- [Llamar a un modelo por HTTP directo](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/00-setup-and-tooling/05-calling-an-llm-over-raw-http/docs/en.md)
- [Recibir la respuesta en vivo (SSE)](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/00-setup-and-tooling/06-streaming-responses-with-sse/docs/en.md)
- [Qué devuelve realmente un modelo](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/01-llm-foundations/01-what-an-llm-actually-returns/docs/en.md)
- [Tokens y ventana de contexto](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/01-llm-foundations/02-tokens-and-the-context-window/docs/en.md)
- [Respuestas con estructura y modo JSON](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/01-llm-foundations/06-structured-output-json-mode/docs/en.md)

## Herramientas y el bucle del agente

- [Describir una herramienta desde cero](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/02-tool-use/02-tool-schemas-from-first-principles/docs/en.md)
- [Escribir el despachador de herramientas](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/02-tool-use/03-writing-a-tool-dispatcher/docs/en.md)
- [Varias herramientas a la vez](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/02-tool-use/04-parallel-tool-calls/docs/en.md)
- [El bucle del agente en 120 líneas](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/03-the-agent-loop/01-the-agent-loop-in-120-lines/docs/en.md)
- [ReAct: razonar, actuar, observar](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/03-the-agent-loop/02-react-reason-act-observe/docs/en.md)
- [Cuándo detenerse y máximo de pasos](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/03-the-agent-loop/03-stop-conditions-max-steps/docs/en.md)
- [Borradores y trazas de razonamiento](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/03-the-agent-loop/04-scratchpads-and-thought-traces/docs/en.md)

## Memoria y búsqueda en documentos

- [El contexto es el programa](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/04-memory-and-context/01-context-is-the-program/docs/en.md)
- [Embeddings desde cero](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/04-memory-and-context/04-embeddings-from-scratch/docs/en.md)
- [Un almacén de vectores en 80 líneas](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/04-memory-and-context/05-a-vector-store-in-80-lines/docs/en.md)
- [Memoria de episodios](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/04-memory-and-context/06-episodic-memory/docs/en.md)
- [RAG básico y dónde falla](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/05-agentic-rag/01-naive-rag-and-where-it-breaks/docs/en.md)
- [La búsqueda como herramienta](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/05-agentic-rag/06-retrieval-as-a-tool/docs/en.md)
- [RAG que se corrige solo](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/05-agentic-rag/07-self-correcting-rag/docs/en.md)

## Planificar, conectar y coordinar

- [Planificar y ejecutar](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/06-planning-and-reasoning/02-plan-and-execute/docs/en.md)
- [Reflexión y autocrítica](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/06-planning-and-reasoning/05-reflection-self-critique/docs/en.md)
- [Por qué existe MCP](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/07-model-context-protocol/01-why-mcp-exists/docs/en.md)
- [Crear un servidor MCP](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/07-model-context-protocol/03-build-an-mcp-server-from-scratch/docs/en.md)
- [Crear un cliente MCP](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/07-model-context-protocol/05-build-an-mcp-client/docs/en.md)
- [Un coordinador y varios ayudantes](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/08-multi-agent-systems/02-orchestrator-worker/docs/en.md)
- [Traspasos entre agentes](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/08-multi-agent-systems/03-handoffs-between-agents/docs/en.md)
- [El protocolo entre agentes (A2A)](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/08-multi-agent-systems/07-agent-to-agent-a2a-protocol/docs/en.md)

## Agentes que programan y navegan

- [Anatomía de un agente de programación](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/10-coding-and-computer-use/01-anatomy-of-a-coding-agent/docs/en.md)
- [Habilidades y SKILL.md](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/10-coding-and-computer-use/06-skills-and-skill-md/docs/en.md)
- [Agentes de navegador](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/10-coding-and-computer-use/07-browser-agents/docs/en.md)
- [Crear un pequeño agente de programación](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/10-coding-and-computer-use/11-build-a-mini-coding-agent/docs/en.md)

## Evaluar y proteger

- [Por qué cuesta evaluar agentes](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/11-evaluation-and-observability/01-why-agent-evals-are-hard/docs/en.md)
- [Evaluar el recorrido completo](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/11-evaluation-and-observability/03-trajectory-evaluation/docs/en.md)
- [Un modelo como juez, con cuidado](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/11-evaluation-and-observability/04-llm-as-judge-carefully/docs/en.md)
- [Qué amenazas enfrenta un agente](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/12-safety-and-security/01-the-agent-threat-model/docs/en.md)
- [Inyección de instrucciones, directa e indirecta](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/12-safety-and-security/02-prompt-injection-direct-indirect/docs/en.md)
- [Herramientas con los permisos justos](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/12-safety-and-security/04-least-privilege-tools/docs/en.md)

## Llevarlo a uso real

- [Ejecución que resiste caídas](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/13-production-agents/02-durable-execution/docs/en.md)
- [Controlar los costos](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/13-production-agents/05-cost-control-at-scale/docs/en.md)
- [Pantallas que muestran el avance](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/14-agent-ux/01-streaming-uis-for-agents/docs/en.md)
- [Aprobar y deshacer](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/14-agent-ux/03-approvals-undo/docs/en.md)
- [El bucle central y el registro de herramientas](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/15-capstone-agent-harness/02-the-core-loop-tool-registry/docs/en.md)
- [Ayudantes y delegación](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/15-capstone-agent-harness/05-subagents-delegation/docs/en.md)
- [Publicarlo: consola y documentación](https://github.com/Ramakm/agentic-ai-from-scratch/blob/main/phases/15-capstone-agent-harness/08-ship-it-cli-docs/docs/en.md)
