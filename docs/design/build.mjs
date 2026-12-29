// Entwürfe: erzeugt entwurf-a.html und entwurf-b.html sowie Bilder. Nur zur Auswahl, kein App-Code.
import { writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'
const F = '../../node_modules/@fontsource'
const css = f => `<link rel="stylesheet" href="${F}/${f}.css">`
const nav = `<nav><b>Heute</b><span>Fortschritt</span><span>Nachschlagen</span><span>Einstellungen</span></nav>`

const A = {
  fonts: ['gentium-plus/400', 'gentium-plus/700', 'alegreya-sans/400', 'alegreya-sans/500', 'alegreya-sans/700'],
  css: `
  .s{--bg:#eceaf2;--ink:#2e1a47;--dim:#8b7fa3;--soft:#5d4a78;--fill:#4a2370;--on:#f4f1fa;--panel:#dcd7e8;--ok:#1d6650;--okb:#cfe5dc}
  .s.dark{--bg:#2a1240;--ink:#eceaf2;--dim:#9079ab;--soft:#bfb1d2;--fill:#e3dfec;--on:#2a1240;--panel:#3b2054;--ok:#a6e0c8;--okb:#234a45}
  .s{font:400 18px/1.45 "Alegreya Sans";text-align:center}
  .g{font-family:"Gentium Plus"}
  .top{display:flex;justify-content:space-between;color:var(--soft);padding:22px 26px 0;font-size:17px}
  .today .g{font-size:46px;line-height:1.42;margin:58px 30px 14px}.today .g i{font-style:normal;color:var(--dim)}
  .today .ref{color:var(--soft)} .today h2{font-weight:700;font-size:27px;line-height:1.2;margin:50px 26px 6px}
  .today p{margin:0 34px;color:var(--soft)}
  .btn{display:block;margin:26px 26px 0;background:var(--fill);color:var(--on);font-weight:700;font-size:20px;padding:17px;border-radius:3px}
  nav{position:absolute;bottom:0;left:0;right:0;display:flex;justify-content:space-around;padding:16px 8px 22px;font-size:15px;color:var(--soft)} nav b{color:var(--ink)}
  .line{height:4px;background:var(--panel);margin:20px 26px 0}.line u{display:block;height:4px;background:var(--fill)}
  .q h2{font-size:25px;font-weight:700;margin:40px 30px 0;line-height:1.25}
  .q .g{font-size:38px;margin:40px 24px 34px;line-height:1.45;color:var(--dim)}.q .g b{font-weight:400;color:var(--ink);border-bottom:3px solid var(--ink)}
  .opt{margin:0 26px 10px;padding:15px;background:var(--panel);font-size:20px;border-radius:3px}.opt.ok{background:var(--okb);color:var(--ok);font-weight:700}
  .why{margin:20px 34px 0;color:var(--ink)}
  .v .g.big{font-size:42px;line-height:1.5;margin:44px 26px 10px}.v .g.big b{font-weight:400;background:var(--fill);color:var(--on);padding:0 8px;border-radius:3px}
  .sheet{position:absolute;left:0;right:0;bottom:0;background:var(--panel);padding:28px 30px 34px}.sheet .g{font-size:36px;line-height:1.2}.sheet strong{display:block;font-size:23px;margin:4px 0 10px}.sheet p{margin:4px 0;color:var(--soft)}`,
  today: `<div class="top"><span>Jota</span><span>214 Wörter im NT-Text pro Seite</span></div>`.replace('214 Wörter im NT-Text pro Seite', '42 Wörter gelernt') +
    `<div class="g" lang="grc">ἐγὼ καὶ <br>ὁ <i>Πατὴρ</i><br><i>ἕν ἐσμεν.</i></div><div class="ref">Johannes 10,30</div>
     <h2>Ich und du</h2><p>Nach dieser Einheit kannst du den ganzen Vers lesen. Etwa 17 Minuten.</p><span class="btn">Einheit 10 starten</span>${nav}`,
  unit: `<div class="top"><span>Beenden</span><span>Üben, 4 von 9</span></div><div class="line"><u style="width:44%"></u></div>
     <h2>In welchem Fall steht das unterstrichene Wort?</h2><div class="g" lang="grc">ἐγὼ καὶ ὁ <b>Πατὴρ</b> ἕν ἐσμεν.</div>
     <div class="opt">Genitiv</div><div class="opt ok">Nominativ, richtig</div><div class="opt">Akkusativ</div>
     <div class="why">Der Artikel ὁ verrät es: So sieht er nur im Nominativ aus.</div><span class="btn">Weiter</span>`,
  verse: `<div class="top"><span>Beenden</span><span>Lesen</span></div><div class="line"><u style="width:88%"></u></div>
     <div class="g big" lang="grc">ἐγὼ καὶ<br>ὁ Πατὴρ<br><b>ἕν</b> ἐσμεν.</div><div>Johannes 10,30</div>
     <div class="sheet"><div class="g" lang="grc">εἷς</div><strong>einer, eins</strong><p>Hier sächlich: Nominativ, Einzahl</p><p>Strong 1520, 336-mal im NT</p></div>`,
}
const B = {
  fonts: ['gentium-plus/400', 'gentium-plus/700', 'fira-sans/400', 'fira-sans/500', 'fira-sans/600'],
  css: `
  .s{--bg:#fff;--ink:#12324a;--soft:#4d6879;--nom:#ffe14d;--gen:#a5e6b4;--akk:#ffc0cf;--sein:#a9dcff;--fill:#0b5c8a;--on:#fff;--line:#c8d8e2;--mark:#12324a}
  .s.dark{--bg:#0e2a3d;--ink:#eaf4fa;--soft:#a5bfce;--nom:#ffe14d;--gen:#8fdca2;--akk:#ffabc0;--sein:#8fd0fb;--fill:#ffe14d;--on:#12324a;--line:#2b4d63}
  .s{font:400 17px/1.5 "Fira Sans";text-align:left}
  .g{font-family:"Gentium Plus"} mark{color:var(--mark,#12324a);color:#12324a;padding:0 7px;border-radius:9px 4px 11px 3px;background:var(--c)}
  .top{display:flex;justify-content:space-between;color:var(--soft);padding:22px 24px 0;font-size:16px}
  .today .iota{font:400 210px/0.8 "Gentium Plus";color:var(--fill);position:absolute;right:26px;top:70px}
  .today h2{font-weight:600;font-size:34px;line-height:1.12;margin:300px 24px 10px}.today p{margin:0 24px;color:var(--soft)}
  .steps{margin:22px 24px 0;padding:0;list-style:none}.steps li{display:flex;justify-content:space-between;padding:9px 0;border-top:1px solid var(--line)}.steps li span{color:var(--soft)}
  .btn{display:block;margin:22px 24px 0;background:var(--fill);color:var(--on);font-weight:600;font-size:19px;padding:17px 22px;border-radius:28px;text-align:center}
  nav{position:absolute;bottom:0;left:0;right:0;display:flex;justify-content:space-around;padding:14px 6px 20px;font-size:14px;color:var(--soft);border-top:1px solid var(--line)} nav b{color:var(--ink);font-weight:600}
  .line{display:flex;gap:5px;margin:18px 24px 0}.line u{flex:1;height:7px;border-radius:4px;background:var(--line)}.line u.d{background:var(--fill)}
  .q h2{font-size:25px;font-weight:600;margin:38px 24px 0;line-height:1.25}.q .g{font-size:36px;margin:30px 24px 34px;line-height:1.55}
  .opt{margin:0 24px 11px;padding:14px 20px;border:2px solid var(--line);font-size:18px;border-radius:28px}.opt.ok{border-color:var(--nom);background:var(--nom);color:#12324a;font-weight:600}
  .why{margin:18px 24px 0}
  .v .g.big{font-size:42px;line-height:1.6;margin:38px 24px 6px}.v .ref{margin:0 24px;color:var(--soft)}
  .key{margin:16px 24px 0;display:flex;gap:8px;font-size:15px}
  .sheet{position:absolute;left:0;right:0;bottom:0;border-top:7px solid var(--nom);background:var(--bg);padding:22px 24px 32px;box-shadow:0 -1px 0 var(--line)}.sheet .g{font-size:36px;line-height:1.2}.sheet strong{display:block;font-size:22px;font-weight:600;margin:2px 0 8px}.sheet p{margin:3px 0;color:var(--soft)}`,
  today: `<div class="top"><span>Jota</span><span>42 Wörter gelernt</span></div><div class="iota" lang="grc">ἐγώ</div>
     <h2>Ich und du</h2><p>Einheit 10, etwa 17 Minuten</p>
     <ul class="steps"><li>Wiederholen <span>12 Wörter</span></li><li>Entdecken und üben <span>5 neue Wörter</span></li><li>Lesen <span>Johannes 10,30</span></li></ul><span class="btn">Einheit starten</span>${nav}`,
  unit: `<div class="top"><span>Beenden</span><span>Üben, 4 von 9</span></div><div class="line">${'<u class="d"></u>'.repeat(4)}${'<u></u>'.repeat(5)}</div>
     <h2>In welchem Fall steht das markierte Wort?</h2><div class="g" lang="grc">ἐγὼ καὶ ὁ <mark style="--c:var(--nom)">Πατὴρ</mark> ἕν ἐσμεν.</div>
     <div class="opt">Genitiv</div><div class="opt ok">Nominativ, richtig</div><div class="opt">Akkusativ</div>
     <div class="why">Der Artikel ὁ verrät es: So sieht er nur im Nominativ aus.</div><span class="btn">Weiter</span>`,
  verse: `<div class="top"><span>Beenden</span><span>Lesen</span></div><div class="line">${'<u class="d"></u>'.repeat(8)}<u></u></div>
     <div class="g big" lang="grc"><mark style="--c:var(--nom)">ἐγὼ</mark> καὶ <mark style="--c:var(--nom)">ὁ Πατὴρ</mark><br><mark style="--c:var(--nom)">ἕν</mark> <mark style="--c:var(--sein)">ἐσμεν.</mark></div><div class="ref">Johannes 10,30</div>
     <div class="key"><mark style="--c:var(--nom)">Nominativ</mark><mark style="--c:var(--sein)">Verb</mark></div>
     <div class="sheet"><div class="g" lang="grc">εἷς</div><strong>einer, eins</strong><p>Hier sächlich: Nominativ, Einzahl</p><p>Strong 1520, 336-mal im NT</p></div>`,
}
const page = (d, name) => `<!doctype html><html lang="de"><meta charset="utf-8"><title>${name}</title>${d.fonts.map(css).join('')}
<style>*{box-sizing:border-box}body{margin:0;background:#9aa3ab;padding:28px;width:1390px}
.row{display:flex;gap:24px;margin-bottom:28px}.s{position:relative;width:390px;height:844px;background:var(--bg);color:var(--ink);overflow:hidden;flex:none}
.s.wide{width:1218px;height:760px}.wide>*{max-width:620px;margin-left:auto!important;margin-right:auto!important}.wide .top{max-width:none}.wide .line{max-width:none;margin:18px 24px 0!important}${d.css}</style>
${['', 'dark'].map(t => `<div class="row"><div class="s today ${t}">${d.today}</div><div class="s q ${t}">${d.unit}</div><div class="s v ${t}">${d.verse}</div></div>`).join('')}
<div class="row"><div class="s wide q">${d.unit}</div></div></html>`

const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1390, height: 1800 } })
for (const [k, d] of [['a', A], ['b', B]]) {
  writeFileSync(`docs/design/entwurf-${k}.html`, page(d, `Entwurf ${k.toUpperCase()}`))
  await p.goto(`file://${process.cwd()}/docs/design/entwurf-${k}.html`)
  await p.evaluate(() => document.fonts.ready)
  await p.screenshot({ path: `docs/design/entwurf-${k}.png`, clip: { x: 0, y: 0, width: 1274, height: 1780 } })
  await p.locator('.wide').screenshot({ path: `docs/design/entwurf-${k}-pc.png` })
}
await b.close()
