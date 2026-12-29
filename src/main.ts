import { mount } from 'svelte'
import '@fontsource/fira-sans/400.css'
import '@fontsource/fira-sans/600.css'
import '@fontsource/gentium-plus/400.css'
import './ui/theme.css'
import courseData from '#course'
import type { Course } from './lib/course.ts'
import { openStore } from './lib/store.ts'
import { applyScale } from './ui/scale.ts'
import App from './ui/App.svelte'

applyScale()
const target = document.getElementById('app')!
try {
  const store = await openStore()
  mount(App, { target, props: { course: courseData as unknown as Course, store, initial: await store.all() } })
} catch {
  target.textContent = 'Jota kann auf diesem Gerät nichts speichern. Beende den privaten Modus des Browsers und lade die Seite neu.'
}
