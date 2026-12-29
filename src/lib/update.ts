import { registerSW } from 'virtual:pwa-register'

/** Meldet eine neue Version, lädt aber nie von selbst neu. apply() wechselt auf die neue Version. */
export function watchUpdates(onReady: (apply: () => void) => void) {
  const apply = registerSW({
    onNeedRefresh: () => onReady(() => void apply(true)),
    onRegisteredSW: (_url, reg) => {
      // Als installierte App bleibt Jota lange offen, deshalb beim Zurückkehren nachsehen.
      if (reg) document.addEventListener('visibilitychange', () => { if (!document.hidden && navigator.onLine) reg.update().catch(() => {}) })
    },
  })
}
