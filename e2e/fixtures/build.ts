// Baut die App für die Offline-Tests: a und b mit dem Testkurs (b als "neue Version"), real mit dem echten Kurs.
import { execFile } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { promisify } from 'node:util'

mkdirSync('dist-e2e', { recursive: true })
const course = JSON.parse(readFileSync('e2e/fixtures/course.json', 'utf8'))
course.units[1].title = 'Ich und du, neue Fassung'
writeFileSync('dist-e2e/course-b.json', JSON.stringify(course))
const build = (name: string, file: string) =>
  promisify(execFile)('npx', ['vite', 'build', '--outDir', `dist-e2e/${name}`, '--emptyOutDir', '--logLevel', 'error'], { env: { ...process.env, JOTA_COURSE: file } })
// Nacheinander, weil Vite je Projekt nur einen Bau gleichzeitig zulässt.
await build('a', 'e2e/fixtures/course.json')
await build('b', 'dist-e2e/course-b.json')
await build('real', 'src/generated/course.json')
