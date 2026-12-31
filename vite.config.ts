import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { createStorageMiddleware } from './server/storageMiddleware.mjs';

function scrapbookStoragePlugin(): Plugin {
  return {
    name: 'scrapbook-storage-middleware',
    configureServer(server) {
      server.middlewares.use(createStorageMiddleware());
    },
    configurePreviewServer(server) {
      server.middlewares.use(createStorageMiddleware());
    },
  };
}

export default defineConfig({
  plugins: [react(), scrapbookStoragePlugin()],
});
