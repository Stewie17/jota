import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import { svelte } from '@sveltejs/vite-plugin-svelte'

const course = process.env.JOTA_COURSE ?? 'src/generated/course.json'
export default defineConfig({
  base: './',
  plugins: [svelte()],
  resolve: { alias: { '#course': fileURLToPath(new URL(course, import.meta.url)) } },
  test: { include: ['tests/**/*.test.ts'] },
})
