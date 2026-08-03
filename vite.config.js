import { defineConfig } from "vite";
import { readFileSync } from "fs";
import path from "path";

const staticFiles = [
  "robots.txt",
  "sitemap.xml",
  "llms.txt",
];

export default defineConfig({
  // El sitio completo vive en site/ y se publica como una app multipagina.
  root: path.resolve(__dirname, "site"),
  publicDir: false,
  plugins: [
    {
      name: "copy-static-site-files",
      generateBundle() {
        for (const fileName of staticFiles) {
          this.emitFile({
            type: "asset",
            fileName,
            source: readFileSync(path.resolve(__dirname, "site", fileName)),
          });
        }
      },
    },
  ],
  build: {
    outDir: path.resolve(__dirname, "dist"),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        index: path.resolve(__dirname, "site/index.html"),
        servicios: path.resolve(__dirname, "site/servicios.html"),
        pensional: path.resolve(__dirname, "site/pensional.html"),
        nosotros: path.resolve(__dirname, "site/nosotros.html"),
        contacto: path.resolve(__dirname, "site/contacto.html"),
      },
    },
  },
  server: {
    port: 3000,
    open: false,
  },
});
