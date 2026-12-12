import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: {
    port: 3000,
    open: true,
    watch: {
      ignored: ['**/.vs/**']
    }
  },
  build: {
    target: 'esnext',
    outDir: 'docs'
  },
  optimizeDeps: {
    include: ['@babylonjs/core']
  }
});