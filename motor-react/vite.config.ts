import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// base relativa: o app roda dentro de /novo/ no artefato e no GitHub Pages
export default defineConfig({ plugins: [react()], base: './', build: { outDir: 'dist', assetsInlineLimit: 0, chunkSizeWarningLimit: 4000 } });
