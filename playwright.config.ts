import { defineConfig } from '@playwright/test'

const phone = { viewport: { width: 390, height: 844 }, hasTouch: true }
const pc = { viewport: { width: 1280, height: 800 } }
export default defineConfig({
  testDir: 'e2e', fullyParallel: true, workers: 4, timeout: 20_000, reporter: 'line',
  use: { locale: 'de-DE', timezoneId: 'Europe/Berlin' },
  projects: [
    { name: 'handy', use: { ...phone, baseURL: 'http://localhost:5199' }, testMatch: /(unit|screens|course|review)\.spec/ },
    { name: 'pc', use: { ...pc, baseURL: 'http://localhost:5199' }, testMatch: /(unit|screens|course|review)\.spec/ },
    { name: 'offline', use: phone, testMatch: /offline\.spec/ },
  ],
  webServer: [{ command: 'npx vite --port 5199 --strictPort', url: 'http://localhost:5199', env: { JOTA_COURSE: 'e2e/fixtures/course.json' }, reuseExistingServer: false }],
})
