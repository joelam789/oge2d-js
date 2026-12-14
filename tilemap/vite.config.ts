import { defineConfig } from 'vite';
import aurelia from '@aurelia/vite-plugin';

// renderer (Aurelia app), loaded by Electron from "dist/index.html" via file://
export default defineConfig({
    base: './',
    publicDir: 'res',
    plugins: [aurelia()],
    server: {
        port: 9000,
        strictPort: true,
    },
    build: {
        outDir: 'dist',
        emptyOutDir: true,
        target: 'esnext',
        chunkSizeWarningLimit: 1500,
    },
});
