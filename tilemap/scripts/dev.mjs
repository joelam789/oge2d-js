// Starts the vite dev server for the renderer, builds the main/preload scripts, then launches Electron.
import { spawn } from 'node:child_process';
import { build, createServer } from 'vite';
import electron from 'electron';

const server = await createServer({ configFile: 'vite.config.ts' });
await server.listen();
server.printUrls();

await build({ configFile: 'vite.electron.config.ts', mode: 'development', logLevel: 'warn' });

const child = spawn(electron, ['.', ...process.argv.slice(2)], {
    stdio: 'inherit',
    env: { ...process.env, VITE_DEV_SERVER_URL: server.resolvedUrls.local[0] },
});

child.on('close', async (code) => {
    await server.close();
    process.exit(code ?? 0);
});
