// =====================================================================
//  SPOILER - DO NOT SHARE.  All the challenges and secret words.
// =====================================================================
//  This file stays on the SERVER only (it is never sent to the browser
//  before a door opens, and the secret WORD is only sent after a win).
//  Edit it freely, then run `npm test` and `npm run table`.
//
//  Every door is a MINIGAME, themed on Christmas, Harry Potter and How I
//  Met Your Mother. HIMYM content only uses SEASONS 1-6 (no spoilers).
//
//  Fields of a day:
//    type: 'game', game: one of memory | slide | catch | wordsearch | anagram |
//          spot | maze | dots | quiz | simon | jigsaw | hangman | finale
//    params: settings of the game,  easy: settings used after 3 failed tries
//    minSeconds (optional): minimum plausible play time for the server check
//    word: the secret word
//  (The server still supports type: 'riddle' days too: see README.)
// =====================================================================

export const USERS = {
  ludovica: { name: 'Ludovica' },
  rebecca: { name: 'Rebecca' },
};

const g = (day, game, title, params, easy, word, extra = {}) => ({ day, type: 'game', game, title, params, easy, word, ...extra });
const q = (text, options, correct = 0) => ({ q: text, options, correct });

export const DAYS = {
  // -------------------------------------------------------------------
  //  LUDOVICA  (HIMYM: seasons 1-6 only)
  // -------------------------------------------------------------------
  ludovica: [
    g(1, 'memory', 'Coppie di Natale', { pairs: 5, timeLimit: 90 }, { pairs: 4, timeLimit: 150 }, 'Fiocco Ribelle'),
    g(2, 'quiz', 'Benvenuta al MacLaren\'s', {
      need: 3,
      questions: [
        q('Chi racconta ai figli come ha conosciuto la loro mamma?', ['Ted', 'Barney', 'Marshall']),
        q('Come si chiama il pub dove si ritrova il gruppo?', ['MacLaren\'s', 'Central Perk', 'Paddy\'s Pub']),
        q('Di quale paese è Robin?', ['Canada', 'Australia', 'Irlanda']),
        q('Chi grida sempre "Suit up!"?', ['Barney', 'Marshall', 'Ted']),
        q('Come si chiama la fidanzata storica di Marshall?', ['Lily', 'Robin', 'Victoria']),
      ],
    }, { need: 2 }, 'Biscotto Ballerino'),
    g(3, 'catch', 'Acchiappa i regali', { target: 12, duration: 45, speed: 0.9 }, { target: 8, speed: 0.75 }, 'Renna Sbadata'),
    g(4, 'anagram', 'Il gruppo in disordine', { words: ['ROBIN', 'LILY', 'BARNEY'] }, { revealFirst: true }, 'Calzino Magico'),
    g(5, 'dots', 'Unisci i puntini', { shape: 'tree', timeLimit: 60 }, { timeLimit: 150 }, 'Brindisi Leggendario'),
    g(6, 'hangman', 'L\'impiccato del MacLaren\'s', {
      lives: 6,
      words: [{ w: 'MACLARENS', h: 'Il pub sotto casa di Ted' }, { w: 'LEGGENDARIO', h: 'Barney: "Leggen... aspetta..."' }],
    }, { lives: 9, revealVowels: true }, 'Pinguino Elegante'),
    g(7, 'simon', 'Le palline luminose', { length: 5 }, { length: 4 }, 'Lucciola Dorata'),
    g(8, 'wordsearch', 'Parole di Hogwarts', { size: 8, words: ['HARRY', 'HERMIONE', 'RON', 'GUFO', 'SCOPA', 'MAGO'], timeLimit: 180 },
      { timeLimit: 300, showFirst: true }, 'Campanella Allegra'),
    g(9, 'memory', 'Memory al MacLaren\'s', { set: 'himym', pairs: 6, timeLimit: 100 }, { set: 'himym', pairs: 4, timeLimit: 160 }, 'Gnomo Curioso'),
    g(10, 'maze', 'Il labirinto di ghiaccio', { size: 7, timeLimit: 90 }, { size: 5, timeLimit: 150 }, 'Zucchero Filato'),
    g(11, 'quiz', 'Chi l\'ha detto?', {
      need: 4,
      questions: [
        q('"Leggen... aspetta... dario!"', ['Barney', 'Ted', 'Lily']),
        q('Chi chiama la sua amata "Lilypad"?', ['Marshall', 'Ted', 'Barney']),
        q('"Challenge accepted!"', ['Barney', 'Robin', 'Marshall']),
        q('"Have you met Ted?"', ['Barney', 'Lily', 'Robin']),
        q('Chi cantava "Let\'s Go to the Mall" da ragazzina?', ['Robin', 'Lily', 'Victoria']),
        q('Chi chiama il suo amato "Marshmallow"?', ['Lily', 'Robin', 'Stella']),
      ],
    }, { need: 3 }, 'Slitta Turbo'),
    g(12, 'spot', 'Trova le 5 differenze', { scene: 'casetta', lives: 5, timeLimit: 120 }, { lives: 99, timeLimit: 240, bigTargets: true }, 'Abete Danzante'),
    g(13, 'slide', 'Il puzzle scorrevole', { size: 3, shuffle: 40, image: 'village', timeLimit: 240 }, { shuffle: 15, timeLimit: 400 }, 'Mandarino Felice'),
    g(14, 'hangman', 'L\'impiccato di Hogwarts', {
      lives: 6,
      words: [{ w: 'HOGWARTS', h: 'La scuola di magia' }, { w: 'BOCCINO', h: 'La pallina d\'oro del Quidditch' }, { w: 'CAPPELLO PARLANTE', h: 'Ti smista nella tua Casa' }],
    }, { lives: 9, revealVowels: true }, 'Stella Golosa'),
    g(15, 'wordsearch', 'Cerca il gruppo', { size: 8, words: ['BARNEY', 'ROBIN', 'LILY', 'MARSHALL', 'TED', 'PUB'], timeLimit: 180 },
      { timeLimit: 300, showFirst: true }, 'Pigiama Volante'),
    g(16, 'quiz', 'Quiz di Hogwarts', {
      need: 4,
      questions: [
        q('Come si chiama la scuola di magia di Harry?', ['Hogwarts', 'Beauxbatons', 'Durmstrang']),
        q('Chi è il migliore amico di Harry, con i capelli rossi?', ['Ron', 'Neville', 'Draco']),
        q('Come si chiamano le persone senza poteri magici?', ['Babbani', 'Elfi', 'Goblin']),
        q('Che forma ha il Patronus di Harry?', ['Un cervo', 'Un lupo', 'Un gatto']),
        q('In quale Casa finisce Draco Malfoy?', ['Serpeverde', 'Corvonero', 'Tassorosso']),
        q('Quale incantesimo accende la punta della bacchetta?', ['Lumos', 'Accio', 'Expelliarmus']),
      ],
    }, { need: 3 }, 'Torrone Croccante'),
    g(17, 'anagram', 'Anagrammi magici', { words: ['BACCHETTA', 'DOBBY', 'NATALE'] }, { revealFirst: true }, 'Folletto Distratto'),
    g(18, 'jigsaw', 'Il puzzle dell\'albero', { size: 4, image: 'tree', timeLimit: 240 }, { size: 3, timeLimit: 300 }, 'Lanterna Magica'),
    g(19, 'quiz', 'Quiz da esperta', {
      need: 5,
      questions: [
        q('Cosa ruba Ted per Robin al loro primo appuntamento?', ['Un corno francese blu', 'Una bicicletta', 'Un ombrello giallo']),
        q('Che lavoro fa Lily?', ['Maestra d\'asilo', 'Avvocata', 'Architetta']),
        q('Da quale stato americano viene Marshall?', ['Minnesota', 'Texas', 'Ohio']),
        q('Come si chiama la scommessa tra Marshall e Barney?', ['La scommessa dello schiaffo', 'La scommessa della birra', 'La scommessa del vestito']),
        q('Che lavoro fa Ted?', ['Architetto', 'Medico', 'Giornalista']),
        q('Cosa trova Ted nel letto dopo "l\'incidente dell\'ananas"?', ['Un ananas (e una ragazza)', 'Una capra', 'Un\'anatra']),
        q('Che macchina guida Marshall per anni?', ['Una Fiero', 'Una Ferrari', 'Un furgone']),
      ],
    }, { need: 4 }, 'Marzapane'),
    g(20, 'memory', 'Memory di Hogwarts', { set: 'hp', pairs: 7, timeLimit: 110 }, { set: 'hp', pairs: 5, timeLimit: 170 }, 'Orsetto Polare'),
    g(21, 'maze', 'Il labirinto gigante', { size: 9, timeLimit: 120 }, { size: 6, timeLimit: 180 }, 'Cannella Frizzante'),
    g(22, 'memory', 'Memory difficile', { set: 'mixed', pairs: 8, timeLimit: 120 }, { set: 'mixed', pairs: 6, timeLimit: 180 }, 'Pupazzo Ridente'),
    g(23, 'hangman', 'L\'impiccato da esperta', {
      lives: 5,
      words: [{ w: 'CORNO BLU', h: 'Ted lo ruba per Robin' }, { w: 'ROBIN SPARKLES', h: 'La pop star canadese' }, { w: 'SCOMMESSA DELLO SCHIAFFO', h: 'Marshall contro Barney' }],
    }, { lives: 8, revealVowels: true }, 'Cometa Gentile'),
    g(24, 'finale', 'Il Gran Finale!', {
      steps: [
        { game: 'quiz', params: { need: 3, questions: [
          q('In che giorno arriva Babbo Natale?', ['La notte tra il 24 e il 25 dicembre', 'Il 6 gennaio', 'Il 31 dicembre']),
          q('Dove si siede sempre il gruppo al MacLaren\'s?', ['Nel solito séparé', 'Al bancone', 'Fuori in strada']),
          q('Di che colore è il corno francese di Robin?', ['Blu', 'Rosso', 'Dorato']),
          q('Chi porta il carbone ai bambini cattivi?', ['La Befana', 'Babbo Natale', 'Gli elfi']),
          q('Cosa regala la signora Weasley a Harry ogni Natale?', ['Un maglione fatto a mano', 'Una scopa', 'Un gufo']),
        ] }, easy: { need: 2 } },
        { game: 'catch', params: { target: 10, duration: 40, speed: 1 }, easy: { target: 7, speed: 0.8 } },
        { game: 'dots', params: { shape: 'heart', timeLimit: 60 }, easy: { timeLimit: 150 } },
      ],
    }, {}, 'Cuore di Neve'),
  ],

  // -------------------------------------------------------------------
  //  REBECCA  (HIMYM: seasons 1-6)
  // -------------------------------------------------------------------
  rebecca: [
    g(1, 'dots', 'Unisci i puntini', { shape: 'star', timeLimit: 60 }, { timeLimit: 150 }, 'Neve Frizzante'),
    g(2, 'catch', 'Acchiappa i regali', { target: 12, duration: 45, speed: 0.9 }, { target: 8, speed: 0.75 }, 'Caramella Gigante'),
    g(3, 'quiz', 'Benvenuta al MacLaren\'s', {
      need: 3,
      questions: [
        q('Come si chiama il migliore amico di Ted, che vuole sposare Lily?', ['Marshall', 'Barney', 'Ranjit']),
        q('Che lavoro fa Robin?', ['Giornalista in TV', 'Cuoca', 'Pilota']),
        q('In che città vive il gruppo?', ['New York', 'Chicago', 'Toronto']),
        q('Cosa grida Barney prima di uscire?', ['Suit up!', 'Let\'s go!', 'Cheers!']),
        q('Qual è il cognome di Ted?', ['Mosby', 'Stinson', 'Eriksen']),
      ],
    }, { need: 2 }, 'Pandoro Saltellante'),
    g(4, 'memory', 'Coppie di Natale', { pairs: 6, timeLimit: 90 }, { pairs: 4, timeLimit: 150 }, 'Vischio Birichino'),
    g(5, 'hangman', 'L\'impiccato di Hogwarts', {
      lives: 6,
      words: [{ w: 'GRIFONDORO', h: 'La Casa del leone' }, { w: 'EDVIGE', h: 'La civetta bianca di Harry' }],
    }, { lives: 9, revealVowels: true }, 'Gufo Natalizio'),
    g(6, 'anagram', 'Il gruppo in disordine', { words: ['MARSHALL', 'CANADA', 'GIACCA'] }, { revealFirst: true }, 'Muffola Morbida'),
    g(7, 'maze', 'Il labirinto di ghiaccio', { size: 6, timeLimit: 90 }, { size: 5, timeLimit: 150 }, 'Candela Canterina'),
    g(8, 'wordsearch', 'Cerca le parole del MacLaren\'s', { size: 9, words: ['VICTORIA', 'CANADA', 'GIACCA', 'CORNO', 'OMBRELLO', 'BIRRA'], timeLimit: 200 },
      { timeLimit: 320, showFirst: true }, 'Biscotto Pirata'),
    g(9, 'simon', 'Le palline luminose', { length: 5 }, { length: 4 }, 'Ghirlanda Ridente'),
    g(10, 'memory', 'Memory al MacLaren\'s', { set: 'himym', pairs: 6, timeLimit: 100 }, { set: 'himym', pairs: 4, timeLimit: 160 }, 'Scoiattolo Goloso'),
    g(11, 'spot', 'Trova le 5 differenze', { scene: 'salotto', lives: 5, timeLimit: 120 }, { lives: 99, timeLimit: 240, bigTargets: true }, 'Brina Scintillante'),
    g(12, 'quiz', 'Chi l\'ha detto?', {
      need: 4,
      questions: [
        q('Chi chiama Marshall "Marshmallow"?', ['Lily', 'Robin', 'Ted']),
        q('Chi ripete sempre "True story!"?', ['Barney', 'Marshall', 'Ted']),
        q('Chi si presenta come "Ted Mosby, architetto"?', ['Ted', 'Barney', 'Marshall']),
        q('Chi canta "Let\'s Go to the Mall"?', ['Robin', 'Lily', 'Ted']),
        q('Chi ha il famoso "Playbook" di trucchi?', ['Barney', 'Ted', 'Marshall']),
        q('Chi chiama Lily "Lilypad"?', ['Marshall', 'Barney', 'Robin']),
      ],
    }, { need: 3 }, 'Pigna Dorata'),
    g(13, 'jigsaw', 'Il puzzle del villaggio', { size: 4, image: 'village', timeLimit: 240 }, { size: 3, timeLimit: 300 }, 'Tazza Fumante'),
    g(14, 'hangman', 'L\'impiccato del MacLaren\'s', {
      lives: 6,
      words: [{ w: 'SUIT UP', h: 'Il grido di battaglia di Barney' }, { w: 'LILYPAD', h: 'Il soprannome di Lily' }],
    }, { lives: 9, revealVowels: true }, 'Cappello Matto'),
    g(15, 'quiz', 'Quiz di Hogwarts', {
      need: 4,
      questions: [
        q('Come si chiama la civetta bianca di Harry?', ['Edvige', 'Errol', 'Fanny']),
        q('Chi è il preside di Hogwarts?', ['Silente', 'Piton', 'Hagrid']),
        q('Come si chiama lo sport che si gioca sulle scope?', ['Quidditch', 'Quodpot', 'Gobbiglie']),
        q('Quale Casa ha come simbolo un serpente?', ['Serpeverde', 'Tassorosso', 'Corvonero']),
        q('Quale elfo domestico viene liberato con un calzino?', ['Dobby', 'Kreacher', 'Winky']),
        q('Da quale binario parte l\'Espresso per Hogwarts?', ['9 e 3/4', '7 e 1/2', '10']),
      ],
    }, { need: 3 }, 'Elfo Canterino'),
    g(16, 'wordsearch', 'Parole di Hogwarts', { size: 9, words: ['SILENTE', 'HAGRID', 'PITON', 'DOBBY', 'GUFO', 'MAGIA'], timeLimit: 180 },
      { timeLimit: 300, showFirst: true }, 'Castagna Allegra'),
    g(17, 'slide', 'Il puzzle scorrevole', { size: 3, shuffle: 40, image: 'tree', timeLimit: 240 }, { shuffle: 15, timeLimit: 400 }, 'Volpe Artica'),
    g(18, 'anagram', 'Anagrammi magici', { words: ['BOCCINO', 'PATRONUS', 'PRESEPE'] }, { revealFirst: true }, 'Nocciola Magica'),
    g(19, 'quiz', 'Quiz da esperta', {
      need: 5,
      questions: [
        q('Di che colore è l\'ombrello della futura mamma?', ['Giallo', 'Rosso', 'Blu']),
        q('Che segreto nasconde Robin sul suo passato in Canada?', ['Era una pop star', 'Era una spia', 'Era una pattinatrice']),
        q('Come si chiama il libro di regole sull\'amicizia di Barney?', ['Bro Code', 'Bro Book', 'Bro Law']),
        q('Chi lascia Ted all\'altare?', ['Stella', 'Victoria', 'Robin']),
        q('Qual è il cognome di Marshall?', ['Eriksen', 'Aldrin', 'Scherbatsky']),
        q('Qual è il cognome di Barney?', ['Stinson', 'Mosby', 'Eriksen']),
        q('Che animali ama Robin?', ['I cani', 'I gatti', 'I cavalli']),
      ],
    }, { need: 4 }, 'Sciarpa Infinita'),
    g(20, 'memory', 'Memory di Hogwarts', { set: 'hp', pairs: 7, timeLimit: 110 }, { set: 'hp', pairs: 5, timeLimit: 170 }, 'Aurora Boreale'),
    g(21, 'maze', 'Il labirinto gigante', { size: 9, timeLimit: 120 }, { size: 6, timeLimit: 180 }, 'Mirtillo Ribelle'),
    g(22, 'memory', 'Memory difficile', { set: 'mixed', pairs: 8, timeLimit: 120 }, { set: 'mixed', pairs: 6, timeLimit: 180 }, 'Trenino Notturno'),
    g(23, 'hangman', 'L\'impiccato da esperta', {
      lives: 5,
      words: [{ w: 'MINNESOTA', h: 'Lo stato di Marshall' }, { w: 'SCHERBATSKY', h: 'Il cognome di Robin' }, { w: 'OMBRELLO GIALLO', h: 'Il segno della futura mamma' }],
    }, { lives: 8, revealVowels: true }, 'Orologio di Cioccolato'),
    g(24, 'finale', 'Il Gran Finale!', {
      steps: [
        { game: 'memory', params: { set: 'mixed', pairs: 6, timeLimit: 100 }, easy: { set: 'mixed', pairs: 4, timeLimit: 150 } },
        { game: 'simon', params: { length: 5 }, easy: { length: 4 } },
        { game: 'anagram', params: { words: ['NATALE'] }, easy: { revealFirst: true } },
      ],
    }, {}, 'Stella Polare'),
  ],
};
