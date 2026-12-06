# ARMUX GROUP — Landing

Landing de ARMUX GROUP (seguridad industrial y EPP) hecha con **React 19 + TypeScript + Vite + Tailwind CSS 4 + Motion**.

## Cómo correrlo

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # genera /dist listo para subir a Vercel, Netlify, etc.
```

Requiere Node 20.19 o superior.

## Estructura

```
src/
├── data/content.ts        ← TODOS los textos, cifras, productos y datos de contacto
├── hooks/useTheme.ts      ← modo claro / oscuro (guarda la preferencia)
├── index.css              ← colores de marca y tokens de tema
├── App.tsx                ← orden de las secciones
└── components/
    ├── Navbar · Hero · Marquee · Categories · WhyUs
    ├── Products · Process · Business · Contact · Footer
    ├── Logo.tsx           ← isotipo AG en SVG
    └── ui/                ← Reveal, Counter, SectionHeading, BootIcon
```

## Qué cambiar antes de publicar

1. **`src/data/content.ts`**: las cifras (años, clientes, tiempos), los productos y los datos de contacto son de ejemplo.
2. **WhatsApp**: pon el número en `site.whatsapp` y el formulario abrirá el chat con la solicitud escrita. Si prefieres correo o un backend, conéctalo en `handleSubmit` de `Contact.tsx`.
3. **Fotos de producto**: las tarjetas usan íconos. Reemplaza el bloque marcado en `Products.tsx` por un `<img>`.
4. **Logo**: `Logo.tsx` tiene el isotipo redibujado; cámbialo por el SVG oficial si lo tienes.

## Colores

Definidos en `src/index.css`: `flame-*` (naranja), `navy-*` (azul) y los tokens semánticos
(`bg`, `surface`, `fg`, `muted`, `line`, `accent`, `primary`) que cambian entre claro y oscuro.
