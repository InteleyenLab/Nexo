# NEXO Reclamaciones

Frontend React/Vite y API Express para recibir solicitudes preliminares de NEXO Reclamaciones.

## Stack

- React 19, TypeScript y Vite.
- Express para la API y el servidor de producción.
- MySQL de Hostinger para almacenar solicitudes.
- Tailwind CSS y Lucide React.

## Desarrollo local

```bash
npm install
copy .env.example .env
npm run dev
```

El frontend de Vite se ejecuta en `http://localhost:3000`. Para probar la API y el servidor de producción:

```bash
npm run build
npm start
```

## Validación

```bash
npm run lint
npm test
npm run build
```

## Variables de entorno

Consulta `.env.example`. Las credenciales reales de MySQL deben configurarse únicamente en Hostinger o en un `.env` local ignorado por Git.

## Producción

Hostinger despliega la rama `main` desde GitHub. El build genera `dist` y el servidor Express expone la API bajo `/api` y sirve el frontend.

