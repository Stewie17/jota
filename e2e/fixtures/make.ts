// Kleiner Testkurs im echten Format: drei Einheiten, ein Versteil im Abschlusstest.
import { writeFileSync } from 'node:fs'
import { assemble } from '../../scripts/lib/assemble.ts'
import { loadElberfelder, loadNestle } from '../../scripts/lib/load.ts'

const second = { source: 'Testkurs', date: '2026-12-29' }
const john = { ref: 'John 10:30', from: 1, to: 6, de: 'Ich und der Vater sind eins.' }
const l = (id: string, upper: string, name: string, sound: string) =>
  ({ id, upper, name, sound, example: 'Beispiel', ...(id === 'β' ? { word: 'Ἄβελ', wordDe: 'Abel' } : { word: 'Ἀβραάμ', wordDe: 'Abraham' }), options: ['a', 'b', 'g', 'd'] })
const course = assemble({
  letters: [l('α', 'Α', 'Alpha', 'a'), l('β', 'Β', 'Beta', 'b')],
  words: { check: { second }, words: [
    { lemma: 'ἐγώ', de: ['ich'] }, { lemma: 'καί', de: ['und', 'auch'], human: 'Testleser' }, { lemma: 'ὁ', de: ['der'] },
    { lemma: 'πατήρ', de: ['Vater'] }, { lemma: 'εἷς', de: ['einer', 'eins'] }, { lemma: 'εἰμί', de: ['sein'] } ] },
  names: { 'Χριστός': 'Christus' },
  units: [
    { id: 'u01', stage: 1, title: 'Alpha und Beta', bookLesson: [1], intro: 'Zwei Buchstaben.', letters: ['α', 'β'], check: { second } },
    { id: 'u02', stage: 2, title: 'Ich und du', bookLesson: [9, 15], intro: 'Erster Absatz.\n\nZweiter Absatz.', topic: 'sein', example: john,
      words: ['ἐγώ', 'καί', 'ὁ', 'πατήρ', 'εἷς'],
      exercises: [
        { form: john, token: 4, options: ['Genitiv', 'Nominativ', 'Akkusativ'], answer: 'Nominativ', why: 'Der Artikel verrät es.' },
        { refersTo: john, token: 3, answerToken: 4, why: 'Der Artikel gehört zum Vater.' },
        { understand: john } ],
      reading: john, question: { interpret: 'Was lässt der Satz offen?', hints: ['Achte auf die Form von ἕν.'] }, check: { second } },
    { id: 'u03', stage: 2, title: 'Sein', bookLesson: [], intro: 'Text.', words: ['εἰμί'], reading: { ref: '1Cor 3:23', from: 4, to: 4, de: 'Christus' },
      question: { observe: 'Welcher Fall?', options: ['Nominativ', 'Genitiv'], answer: 'Nominativ', why: 'Endung ος.' }, check: { second } },
  ],
  finalTest: { check: { second }, passages: Array.from({ length: 10 }, (_, i) => ({ ref: 'John 1:1', from: 1 + i % 3, to: 5, de: `Lösung ${i + 1}` })) },
}, loadNestle(), loadElberfelder())
writeFileSync('e2e/fixtures/course.json', JSON.stringify(course))
