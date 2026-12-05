import { defineConfig } from 'vite';
import path from 'node:path';

export default defineConfig({
  root: 'apps/web',
  publicDir: 'public',
  resolve: {
    alias: {
      '@msx/core': path.resolve(__dirname, 'packages/core/src'),
      '@msx/schemas': path.resolve(__dirname, 'packages/schemas/src'),
      '@msx/content': path.resolve(__dirname, 'packages/content/src')
    }
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    allowedHosts: true
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
    strictPort: true,
    allowedHosts: true
  },
  build: {
    outDir: '../../dist',
    emptyOutDir: true,
    target: 'es2022',
    minify: false,
    reportCompressedSize: false,
    chunkSizeWarningLimit: 2000
  }
});
