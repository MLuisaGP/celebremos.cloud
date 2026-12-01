import { resolve } from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import { localApi } from './scripts/local-api.js';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  for (const [key, value] of Object.entries(env)) {
    if (process.env[key] === undefined) process.env[key] = value;
  }
  return {
    plugins: [localApi()],
    server: { host: 'localhost', port: 5173, strictPort: true },
    build: {
      outDir: 'dist',
      rollupOptions: {
        input: {
          main: resolve(process.cwd(), 'index.html'),
          gracias: resolve(process.cwd(), 'gracias.html'),
        },
      },
    },
  };
});
