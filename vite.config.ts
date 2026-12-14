/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';
import packageJson from './package.json' with {type: 'json'};

export default defineConfig({
  // relative asset paths, so the built game runs from any folder, e.g.
  // https://jessheart.github.io/demos/dawnward/ as well as a domain root
  base: './',
  plugins: [
    react(),
    // makes the game installable and playable offline; see "Installing and offline play" in README.md
    VitePWA({
      // a new version waits until the player chooses to update from the title screen, so it never reloads mid-battle
      registerType: 'prompt',
      // the game registers it in user-interface/pwa.ts, once the page has loaded
      injectRegister: false,
      manifest: {
        // Who the installed app is. A browser resolves it against the origin, not the folder, so
        // './' would make every game on jessheart.github.io the same app. It names the game, not
        // its folder, and must never change: a new id is a new app for everyone who installed it.
        id: 'dawnward',
        name: 'Dawnward',
        short_name: 'Dawnward',
        description: 'A roguelike deck builder battle game',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'landscape',
        theme_color: '#0c0934',
        background_color: '#0c0934',
        icons: [
          {src: 'icon-192.png', type: 'image/png', sizes: '192x192'},
          {src: 'icon-512.png', type: 'image/png', sizes: '512x512'},
        ],
      },
      // our own service worker, in src/service-worker, so music can be served from the cache in byte ranges
      strategies: 'injectManifest',
      srcDir: 'src/service-worker',
      filename: 'sw.ts',
      injectManifest: {
        // precache the whole game, art and music included, so every screen works offline
        globPatterns: ['**/*.{html,js,css,ico,png,webp,svg,mp3}'],
        // the longest music track is about 3.5 MB; workbox skips anything over its 2 MiB default
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
      },
    }),
  ],
  define: {
    // the version in package.json, shown on the title screen and in the credits;
    // scripts/release.mjs bumps it when a build goes to the demo site
    __APP_VERSION__: JSON.stringify(packageJson.version),
  },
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
