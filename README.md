# ROM — Rango de Movimiento

Esta es la web de [rangodemovimiento.com](https://rangodemovimiento.com).

ROM es un sistema con cuatro piezas:

- **Mapa ROM**: en unos dos minutos ves qué parte de tu vida tienes más olvidada ahora mismo.
- **Diario de Movimientos**: escribes lo de hoy, eliges un solo movimiento y vuelves al mundo real.
- **Newsletter**: ensayos, proceso y cuaderno de campo.
- **ROMA**: un compañero en construcción. Hoy empieza en el móvil; el objetivo es que lleves tú el mando de tu vida.

La frase de ROM es: «Un espacio mental y físico para ampliar tu rango de respuestas en el mundo real.»

## Cómo ejecutarla en local

Necesitas [Node.js](https://nodejs.org/) instalado. Luego, en la carpeta del proyecto:

```bash
npm install
npm run dev
```

Abre en el navegador la dirección que te muestre la terminal (normalmente `http://localhost:3000`).

Para generar la versión de producción:

```bash
npm run build
npm start
```

## Estructura de carpetas principal

- `src/app/`: páginas y rutas de la web (inicio, Mapa, Diario, Newsletter, ROMA, contacto, privacidad).
- `src/components/`: piezas de interfaz reutilizables (cabecera, pie, árbol de ROMA, vídeo demo, formularios).
- `src/lib/`: lógica compartida (textos del Mapa y el Diario, metadatos, base de datos, Newsletter).
- `public/`: imágenes, iconos, PDF y el vídeo demo de ROMA.
- `migrations/`: tablas de la base de datos para formularios y recuentos de uso.
- `scripts/`: utilidades, por ejemplo aplicar migraciones o regenerar iconos.

Los formularios se guardan en Postgres cuando existe la variable `DATABASE_URL`. En local, si no está definida, se usa una base de datos local en la carpeta `.pglite/` (esa carpeta no se sube al repositorio).

## Despliegue

La web se despliega en **Vercel**. Cada cambio en la rama principal del repositorio puede publicarse allí. Las variables secretas (como `DATABASE_URL`) se configuran en el panel de Vercel, nunca en el código.
