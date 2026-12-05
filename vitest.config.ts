import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  resolve: {
    alias: {
      '@msx/core': path.resolve(__dirname, 'packages/core/src'),
      '@msx/schemas': path.resolve(__dirname, 'packages/schemas/src')
    }
  },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node'
  }
});
