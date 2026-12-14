import { defineConfig } from 'vite';
import { builtinModules } from 'node:module';

// Electron main process and preload script, built into "dist/" next to the renderer
export default defineConfig({
    publicDir: false,
    build: {
        outDir: 'dist',
        emptyOutDir: false,
        target: 'node22',
        minify: false,
        lib: {
            entry: {
                main: 'electron/main.ts',
                preload: 'electron/preload.ts',
            },
            formats: ['cjs'],
            fileName: (format, entryName) => `${entryName}.cjs`,
        },
        rollupOptions: {
            external: ['electron', ...builtinModules, ...builtinModules.map(m => `node:${m}`)],
        },
    },
});
