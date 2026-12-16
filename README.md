# Zona D · Módulo de Operadores (PRIMAX)

Aplicación React 19 + TypeScript 6 + Chakra UI v3 + Vite 8 para la administración jerárquica de **Operadores**, **Razones Sociales** y **Estaciones de Servicio (EDS)**.

## Desarrollo local

Requisitos: **Node.js 22+** (o `^20.19.0`).

```bash
npm install
npm run dev
```

Para compilar la versión estática optimizada (`dist/`):

```bash
npm run build
npm run preview
```

## Publicar en GitHub Pages

El proyecto ya incluye `base: './'`, `public/.nojekyll`, respaldo SPA (`dist/404.html`), división de *chunks* y el flujo `.github/workflows/deploy.yml`:

1. Sube el contenido de esta carpeta a la raíz de tu repositorio en GitHub (rama `main` o `master`).
2. En GitHub, entra a **Settings → Pages → Build and deployment → Source** y selecciona **GitHub Actions**.
3. Cada `git push` compilará y publicará automáticamente el sitio.
