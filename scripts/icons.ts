// Zeichnet die App-Symbole (ein ι in Gentium Plus). Aufruf: node scripts/icons.ts
import { mkdirSync, readFileSync } from 'node:fs'
import { chromium } from '@playwright/test'

const font = readFileSync('node_modules/@fontsource/gentium-plus/files/gentium-plus-greek-400-normal.woff2').toString('base64')
mkdirSync('public/icons', { recursive: true })
const browser = await chromium.launch()
const page = await browser.newPage()
// maskable: Das Zeichen bleibt im sicheren mittleren Bereich
for (const [name, size, glyph] of [['jota-192', 192, 1.05], ['jota-512', 512, 1.05], ['jota-maskable-512', 512, 0.82], ['jota-180', 180, 1.0]] as const) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<style>@font-face{font-family:G;src:url(data:font/woff2;base64,${font})}
    body{margin:0;width:${size}px;height:${size}px;background:#ffe14d;overflow:hidden}canvas{display:block}</style><canvas width="${size}" height="${size}"></canvas>`)
  await page.evaluate(async ([size, glyph]) => {
    const px = size * glyph
    await document.fonts.load(`${px}px G`, 'ι')
    const c = document.querySelector('canvas')!.getContext('2d')!
    c.font = `${px}px G`; c.fillStyle = '#12324a'
    const m = c.measureText('ι')
    c.fillText('ι', (size - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft)) / 2 , (size + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2)
  }, [size, glyph])
  await page.screenshot({ path: `public/icons/${name}.png` })
}
await browser.close()
