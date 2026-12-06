/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

export default defineConfig({
  // relative asset paths, so the built game runs from any folder, e.g.
  // https://jessheart.github.io/demos/dawnward/ as well as a domain root
  base: './',
  plugins: [react()],
  server: {
    // listen on the local network so the game can be tested on a phone
    host: true,
  },
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
