export const SCALES = [['Normal', 1], ['Groß', 1.18], ['Sehr groß', 1.36]] as const
const KEY = 'jota-schrift'
export const currentScale = () => Number(localStorage.getItem(KEY)) || 1
export function applyScale(value = currentScale()) {
  localStorage.setItem(KEY, String(value))
  document.documentElement.style.setProperty('--scale', String(value))
}
