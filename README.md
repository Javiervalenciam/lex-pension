# Lex & Pension

Sitio web multipagina de la firma Lex & Pension: inicio, servicios legales,
asesoria pensional, nosotros y contacto.

## Desarrollo

Requisitos:

- Node.js 18+
- pnpm

Comandos:

```bash
pnpm install
pnpm dev       # http://localhost:3000
pnpm build     # genera las cinco paginas en dist/
pnpm preview   # sirve el build de produccion
```

## Estructura

```text
site/                  paginas y recursos fuente
site/assets/css/       sistema visual
site/assets/js/        interacciones, botones y Signature
vite.config.js         build multipagina
iniciar.bat            inicia el servidor local
cerrar.bat             detiene el servidor local
```

Los botones son controles HTML nativos con microinteracciones de Anime.js. La
firma usa opentype.js para generar el SVG y Anime.js para dibujarlo al cargar y
cada vez que vuelve a entrar en pantalla. Anime.js tambien controla la
transicion entre las cinco paginas.
