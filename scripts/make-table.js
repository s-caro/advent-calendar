// Builds the SPOILER table of all 48 days from content/days.js:
//   SPOILER-tabella.csv (opens in Excel / Numbers / Google Sheets)
//   SPOILER-tabella.md  (readable on GitHub)
// Run: npm run table
import fs from 'node:fs';
import { DAYS, USERS } from '../content/days.js';

const GAME_NAMES = {
  memory: 'Memory', slide: 'Puzzle scorrevole', catch: 'Acchiappa i regali', wordsearch: 'Cerca le parole', anagram: 'Anagrammi',
  spot: 'Trova le differenze', maze: 'Labirinto', dots: 'Unisci i puntini', quiz: 'Quiz', simon: 'Palline luminose (Simon)', jigsaw: 'Puzzle', hangman: 'Impiccato di neve', finale: 'Gran Finale (3 prove)',
};

function describeGame(game, p) {
  switch (game) {
    case 'memory': return [`${p.pairs} coppie (${({ himym: 'carte HIMYM', hp: 'carte Harry Potter', mixed: 'carte HIMYM + Harry Potter + Natale' })[p.set] || 'carte di Natale'}) in ${p.timeLimit}s`, 'Trovare tutte le coppie'];
    case 'hangman': return [p.words.map((x) => `${x.w} (${x.h})`).join(' / '), `Indovinare tutte le parole (${p.lives} errori per parola)`];
    case 'slide': return [`Puzzle ${p.size}x${p.size}, immagine "${p.image}"`, `Ricomporre l'immagine entro ${p.timeLimit}s`];
    case 'catch': return [`Prendere ${p.target} regali in ${p.duration}s`, `${p.target} regali presi (il carbone toglie 1)`];
    case 'wordsearch': return [`Griglia ${p.size}x${p.size}: ${p.words.join(', ')}`, `Trovare tutte le parole entro ${p.timeLimit}s`];
    case 'anagram': return [`Anagrammi: ${p.words.join(', ')}`, 'Ricomporre tutte le parole'];
    case 'spot': return [`Scena "${p.scene}", ${p.lives} vite`, `Trovare le 5 differenze entro ${p.timeLimit}s`];
    case 'maze': return [`Labirinto ${p.size}x${p.size}`, `Arrivare al regalo entro ${p.timeLimit}s`];
    case 'dots': return [`Disegno: ${p.shape}`, `Unire i puntini entro ${p.timeLimit}s`];
    case 'quiz': return [p.questions.map((q) => `${q.q} [${q.options[q.correct]}]`).join(' / '), `Almeno ${p.need} risposte giuste su ${p.questions.length}`];
    case 'simon': return [`Sequenza di ${p.length}`, 'Ripetere tutta la sequenza'];
    case 'jigsaw': return [`Puzzle ${p.size}x${p.size}, immagine "${p.image}"`, `Ricomporre entro ${p.timeLimit}s`];
    case 'finale': return [p.steps.map((s) => `${GAME_NAMES[s.game]}${s.game === 'quiz' ? ': ' + s.params.questions.map((x) => `${x.q} [${x.options[x.correct]}]`).join(' / ') : ''}`).join(' + '), 'Vincere tutte e 3 le prove'];
    default: return ['', ''];
  }
}

const rows = [];
for (const u of Object.keys(USERS)) {
  for (const d of DAYS[u]) {
    const date = `${String(d.day).padStart(2, '0')}/12`;
    if (d.type === 'riddle') {
      rows.push([USERS[u].name, date, 'Indovinello', d.title, d.question, d.answers.join(' | '), d.hints.join(' / '), d.word]);
    } else {
      const [challenge, win] = describeGame(d.game, d.params);
      const easy = d.easy && Object.keys(d.easy).length ? `Facile dopo 3 tentativi: ${JSON.stringify(d.easy)}` : (d.game === 'finale' ? 'Ogni prova ha la sua versione facile' : '');
      rows.push([USERS[u].name, date, `Minigioco: ${GAME_NAMES[d.game]}`, d.title, challenge, win, easy, d.word]);
    }
  }
}
const head = ['Utente', 'Data', 'Tipo', 'Titolo', 'Sfida', 'Risposta / come si vince', 'Aiutini / modalità facile', 'PAROLA SEGRETA'];
const csvCell = (s) => `"${String(s).replace(/"/g, '""')}"`;
fs.writeFileSync('SPOILER-tabella.csv', '﻿' + ['SPOILER - NON CONDIVIDERE', head.map(csvCell).join(';'), ...rows.map((r) => r.map(csvCell).join(';'))].join('\n'));
const mdCell = (s) => String(s).replace(/\|/g, '/').replace(/\n/g, ' ');
fs.writeFileSync('SPOILER-tabella.md', `# ⚠️ SPOILER - NON CONDIVIDERE ⚠️\n\nTutte le 48 porte (tutte minigiochi: Natale, Harry Potter, How I Met Your Mother stagioni 1-6) e le parole segrete. Generato da \`content/days.js\` con \`npm run table\`.\n\n| ${head.join(' | ')} |\n|${head.map(() => '---').join('|')}|\n${rows.map((r) => `| ${r.map(mdCell).join(' | ')} |`).join('\n')}\n`);
console.log(`Scritte ${rows.length} righe in SPOILER-tabella.csv e SPOILER-tabella.md`);
