# Pasos Gramy: sitio web + asistente virtual (n8n + Claude)

Proyecto final del curso "Agentes IA: de la automatización visual al código".
Negocio elegido: zapatería en Bogotá (Pasos Gramy).

## Contenido

```
pasos-gramy/
├── web/                         # Sitio estático, listo para Vercel
│   ├── index.html               # Inicio, Productos, Preguntas frecuentes, Chat, Contacto
│   ├── styles.css
│   ├── app.js                   # Catálogo dinámico y cliente del chat
│   ├── config.js                # URL del webhook de n8n (EDITAR)
│   └── data/catalogo.json       # Catálogo con stock por talla (lo consulta el agente)
├── n8n/
│   ├── workflow_asistente_pasos_gramy.json   # Agente: webhook, LLM, memoria, 4 tools, RAG
│   └── workflow_ingesta_pdf_pinecone.json    # Carga del PDF de políticas a Pinecone
└── docs/
    └── politicas_y_catalogo_pasos_gramy.pdf  # Base de conocimiento (28 páginas)
```

## Cómo cumple el enunciado

| Requisito | Implementación |
|---|---|
| Sitio con menús y pestañas | Inicio, Productos (con filtros), Preguntas frecuentes, Contacto, menú móvil |
| Chat desde la web publicada | Sección "Asistente virtual" que hace POST al webhook de n8n |
| LLM | Claude (`claude-sonnet-5-5`) mediante el nodo Anthropic Chat Model |
| 3 o más herramientas, de 2 tipos distintos | **Consulta**: `consultar_catalogo` (HTTP GET). **Cálculo**: `calcular_precio` (código JS). **Acción**: `registrar_solicitud` (HTTP POST) |
| RAG con PDF de 20+ páginas | `buscar_politicas` (Vector Store Tool) sobre Pinecone; PDF de 28 páginas |
| Contenido del negocio | Catálogo de 12 productos, políticas, garantía, envíos, pagos, FAQ |

La herramienta `buscar_politicas` es la del RAG, así que no cuenta dentro del mínimo de tres.

## Puesta en marcha

1. **GitHub.** Crea un repositorio y sube la carpeta `pasos-gramy/`.
2. **n8n.** Importa los dos JSON desde *Workflows > Import from file*.
   - Asigna tus credenciales: Anthropic, Pinecone y OpenAI (para los embeddings).
   - Claude no ofrece modelos de embeddings, por eso el RAG usa OpenAI. Si prefieres otro proveedor, cambia el nodo *Embeddings*.
3. **Ingesta del RAG.** Crea un índice en Pinecone llamado `pasos-gramy` con la dimensión del modelo de embeddings (1536 para `text-embedding-3-small`). Abre el formulario del workflow de ingesta y sube `docs/politicas_y_catalogo_pasos_gramy.pdf`. Usa el namespace `politicas`.
4. **Publicar n8n.** Reemplaza `TU-SITIO.vercel.app` en `consultar_catalogo` por la URL que te dará Vercel. Activa el workflow del asistente y copia la *Production URL* del nodo *Webhook chat*.
5. **Vercel.** Importa el repositorio y pon como *Root Directory* la carpeta `web`. No necesita paso de build.
6. **Conectar el chat.** En `web/config.js` pega la URL del webhook y haz commit. Vercel redespliega solo.
7. **Destino de solicitudes.** La herramienta `registrar_solicitud` apunta a una URL de ejemplo. Puedes usar un Apps Script de Google Sheets o cualquier endpoint que reciba JSON.

## Consultas para la demostración

- **Consulta de catálogo:** "¿Qué tenis deportivos tienen en talla 40?"
- **Cálculo:** "¿Cuánto pagaría por el Stiletto Charol Rojo con 10 % de descuento y envío a Medellín?"
- **Acción:** "Quiero cambiar mi Oxford talla 42 por la 43. Me llamo Ana y mi correo es ana@correo.com."
- **RAG:** "¿Cuántos días tengo para cambiar un producto?" (respuesta en la sección 6 del PDF)

## Limitaciones conocidas

- Los workflows de n8n se escribieron a mano en formato de exportación. Antes de presentarlos, importa cada uno y revisa que los nodos aparezcan sin errores. Algunos parámetros pueden variar según la versión de n8n.
- Las URLs `TU-SITIO` y `TU-ENDPOINT` y las credenciales son marcadores que debes reemplazar.
- El stock y los datos del negocio son de ejemplo.
