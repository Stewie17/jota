import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { VitePWA } from 'vite-plugin-pwa'

const course = process.env.JOTA_COURSE ?? 'src/generated/course.json'
export default defineConfig({
  base: './',
  plugins: [svelte(), VitePWA({
    registerType: 'prompt',
    injectRegister: null, // src/lib/update.ts meldet den Service Worker an
    workbox: { globPatterns: ['**/*.{html,js,css,woff2,png,webmanifest}'], maximumFileSizeToCacheInBytes: 8_000_000 },
    manifest: {
      name: 'Jota – Bibelgriechisch in kleinen Schritten', short_name: 'Jota', description: 'Das Neue Testament auf Griechisch lesen lernen',
      lang: 'de', display: 'standalone', start_url: './', scope: './', background_color: '#ffffff', theme_color: '#ffffff',
      icons: [
        { src: 'icons/jota-192.png', sizes: '192x192', type: 'image/png' },
        { src: 'icons/jota-512.png', sizes: '512x512', type: 'image/png' },
        { src: 'icons/jota-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
  })],
  resolve: { alias: { '#course': fileURLToPath(new URL(course, import.meta.url)) } },
  test: { include: ['tests/**/*.test.ts'] },
})
