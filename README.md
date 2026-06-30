# MultiAI Code — Asistente de código (PWA)

PWA instalable que integra varias IAs para programar, **gratis**, con **tus propias llaves** y **sin servidor**. Todo corre en tu navegador; las llaves se guardan solo en tu dispositivo (`localStorage`).

## Proveedores

| Proveedor | Costo | Navegador directo | Cómo obtener la key |
|---|---|---|---|
| **Google Gemini** | Free tier real | ✅ Sí | https://aistudio.google.com/app/apikey |
| **OpenRouter** | Modelos `:free` (DeepSeek, Qwen Coder, Llama 3.3…) | ✅ Sí | https://openrouter.ai/keys |
| **Groq** | Free, muy rápido | ⚠️ Necesita proxy (no permite CORS) | https://console.groq.com/keys |

> **Por qué Groq necesita proxy:** la API de Groq no envía cabeceras CORS, así que el navegador bloquea la llamada directa. Para activarlo, monta un proxy (p. ej. un Cloudflare Worker gratis que reenvíe a `https://api.groq.com/openai/v1`) y pega su URL en el campo *Proxy URL* de Ajustes.

## Cómo correrla en local

Necesita servirse por HTTP (no abrir el archivo con `file://`) para que funcionen el Service Worker y la instalación.

```powershell
cd C:\ia-code-pwa
# Opción con Python:
python -m http.server 5500
# o con Node:
npx serve -l 5500
```

Abre http://localhost:5500 → **⚙️ Ajustes y llaves** → pega al menos la key de Gemini u OpenRouter → **Guardar**.

## Instalar como app

En Chrome/Edge: icono de instalar en la barra de direcciones, o el botón **⬇️ Instalar app** de la barra lateral. Queda como app de escritorio/móvil.

## Publicarla gratis (opcional)

Es 100% estática, así que sirve cualquier hosting estático:
- **GitHub Pages** (como tu landing): sube esta carpeta a un repo y activa Pages.
- **Cloudflare Pages** / **Netlify** / **Vercel**: arrastra la carpeta.

## Funciones

- Cambio de IA y modelo desde la barra superior (con opción de **modelo personalizado**).
- Streaming de respuestas (se ven escribiéndose) y botón **Detener**.
- Bloques de código con botón **Copiar**.
- **Guardar código en una carpeta de tu PC** (botón 📁 Carpeta + 💾 Guardar en cada bloque): eliges una carpeta una vez y la IA escribe los archivos ahí. Usa la File System Access API (Chrome/Edge de escritorio). La PWA solo accede a la carpeta que elijas, nada más.
- Varias conversaciones; opción de guardarlas en el dispositivo.
- Instrucción de sistema editable (personalidad del asistente).
- Funciona offline (la interfaz; las respuestas necesitan internet).

## Seguridad

Las API keys viven en `localStorage` de tu navegador y se envían **solo** al proveedor correspondiente. No hay backend ni telemetría. Úsala en tu dispositivo personal. Para borrar todo: Ajustes → **Borrar todo**.
