// =====================================================================
//  SPOILER - DO NOT SHARE.  All the challenges, answers and secret words.
// =====================================================================
//  This file stays on the SERVER only (it is never sent to the browser).
//  Edit it freely: texts, answers, hints, game settings, secret words.
//  After editing, run `npm test` (checks that everything is consistent)
//  and `npm run table` (regenerates SPOILER-tabella.csv / .md).
//
//  Riddles are themed on Harry Potter and How I Met Your Mother (as
//  Susanna asked). Italian names follow the Italian books and dubbing.
//
//  Fields of a RIDDLE day:
//    type: 'riddle', title, question,
//    answers: [accepted answers]  (case, accents, spaces, punctuation and a
//             leading article are ignored automatically)
//    hints:   [hint after 1 wrong answer, hint after 3 wrong answers]
//    word:    the secret word shown when solved
//  Fields of a MINIGAME day:
//    type: 'game', game: one of memory | slide | catch | wordsearch | anagram |
//          spot | maze | dots | quiz | simon | jigsaw | finale
//    params: settings of the game,  easy: settings used after 3 failed tries
//    minSeconds (optional): minimum plausible play time for the server check
//    word: the secret word
// =====================================================================

export const USERS = {
  ludovica: { name: 'Ludovica' },
  rebecca: { name: 'Rebecca' },
};

export const DAYS = {
  // -------------------------------------------------------------------
  //  LUDOVICA
  // -------------------------------------------------------------------
  ludovica: [
    {
      day: 1, type: 'riddle', title: "Il ragazzo della cicatrice",
      question: "Ho una cicatrice a forma di saetta sulla fronte, gli occhiali tondi e da bambino dormivo in un sottoscala. Chi sono?",
      answers: ["harry", "harry potter", "potter"],
      hints: ["Sono un mago famoso.", "Il mio cognome è anche il titolo dei libri."],
      word: 'Fiocco Ribelle',
    },
    {
      day: 2, type: 'game', game: 'memory', title: 'Coppie di Natale',
      params: { pairs: 6, timeLimit: 90 }, easy: { pairs: 4, timeLimit: 150 },
      word: 'Biscotto Ballerino',
    },
    {
      day: 3, type: 'riddle', title: "Un furto romantico",
      question: "Al primo appuntamento con Robin, Ted ruba per lei un corno francese da un ristorante. Di che colore è il corno?",
      answers: ["blu", "blue", "azzurro", "corno blu"],
      hints: ["È il colore del cielo.", "Il corno ... francese!"],
      word: 'Renna Sbadata',
    },
    {
      day: 4, type: 'game', game: 'catch', title: 'Acchiappa i regali',
      params: { target: 15, duration: 45, speed: 1 }, easy: { target: 10, speed: 0.8 },
      word: 'Calzino Magico',
    },
    {
      day: 5, type: 'riddle', title: "Piccolo e veloce",
      question: "Sono una pallina d'oro con le ali d'argento. Chi mi cattura vince 150 punti e la partita di Quidditch. Cosa sono?",
      answers: ["boccino", "boccino d oro", "boccino doro", "golden snitch", "snitch"],
      hints: ["Harry è il Cercatore che mi insegue.", "B _ _ _ _ _ _  d'oro"],
      word: 'Burrobirra Fumante',
    },
    {
      day: 6, type: 'game', game: 'wordsearch', title: 'Parole nascoste',
      params: { size: 8, words: ['HARRY', 'HERMIONE', 'RON', 'GUFO', 'SCOPA', 'MAGO'], timeLimit: 180 },
      easy: { timeLimit: 300, showFirst: true },
      word: 'Pinguino Elegante',
    },
    {
      day: 7, type: 'riddle', title: "Sotto casa di Ted",
      question: "Ogni sera Ted, Marshall, Lily, Robin e Barney si ritrovano nello stesso pub sotto casa. Come si chiama il pub?",
      answers: ["maclaren s", "maclarens", "maclaren", "mclaren", "mclarens", "mac laren", "mc laren", "pub maclaren"],
      hints: ["Il nome inizia con \"Mac\".", "Mac _ _ _ _ _ 's"],
      word: 'Lucciola Dorata',
    },
    {
      day: 8, type: 'game', game: 'simon', title: 'Le palline luminose',
      params: { length: 6 }, easy: { length: 4 },
      word: 'Campanella Allegra',
    },
    {
      day: 9, type: 'game', game: 'anagram', title: 'Lettere in disordine',
      params: { words: ['HOGWARTS', 'BACCHETTA', 'NATALE'] }, easy: { revealFirst: true },
      word: 'Gnomo Curioso',
    },
    {
      day: 10, type: 'riddle', title: "Lo smistamento",
      question: "Mi metti in testa il primo giorno a Hogwarts: leggo nei tuoi pensieri e decido la tua Casa. Chi sono?",
      answers: ["cappello parlante", "il cappello parlante", "cappello", "sorting hat"],
      hints: ["Sono un oggetto vecchio e rattoppato.", "Mi indossi e... parlo!"],
      word: 'Zucchero Filato',
    },
    {
      day: 11, type: 'game', game: 'maze', title: 'Il labirinto di ghiaccio',
      params: { size: 7, timeLimit: 90 }, easy: { size: 5, timeLimit: 150 },
      word: 'Slitta Turbo',
    },
    {
      day: 12, type: 'riddle', title: "Suit up!",
      question: "Barney non esce mai senza e grida sempre: \"Suit up!\". Cosa deve indossare?",
      answers: ["giacca", "completo", "abito", "vestito", "giacca e cravatta", "suit", "smoking"],
      hints: ["Giacca, pantaloni e cravatta.", "In inglese si dice \"suit\"."],
      word: 'Abete Danzante',
    },
    {
      day: 13, type: 'game', game: 'spot', title: 'Trova le 5 differenze',
      params: { scene: 'casetta', lives: 5, timeLimit: 120 }, easy: { lives: 99, timeLimit: 240, bigTargets: true },
      word: 'Mandarino Felice',
    },
    {
      day: 14, type: 'riddle', title: "Un binario speciale",
      question: "L'Espresso per Hogwarts parte da King's Cross, da un binario che si trova tra il 9 e il 10. Che numero ha?",
      answers: ["9 3/4", "9 e 3/4", "nove e tre quarti", "nove tre quarti", "934", "9 e tre quarti", "9.75"],
      hints: ["Non è un numero intero.", "Nove e... una frazione!"],
      word: 'Stella Golosa',
    },
    {
      day: 15, type: 'game', game: 'dots', title: 'Unisci i puntini',
      params: { shape: 'star', timeLimit: 60 }, easy: { timeLimit: 150 },
      word: 'Pigiama Volante',
    },
    {
      day: 16, type: 'game', game: 'quiz', title: 'Quiz di Hogwarts',
      params: {
        need: 4,
        questions: [
          { q: "Come si chiama la scuola di magia di Harry?", options: ["Hogwarts", "Beauxbatons", "Durmstrang"], correct: 0 },
          { q: "Chi è il migliore amico di Harry, con i capelli rossi?", options: ["Neville", "Ron", "Draco"], correct: 1 },
          { q: "Come si chiamano le persone senza poteri magici?", options: ["Babbani", "Elfi", "Goblin"], correct: 0 },
          { q: "Che forma ha il Patronus di Harry?", options: ["Un cervo", "Un lupo", "Un gatto"], correct: 0 },
          { q: "In quale Casa finisce Draco Malfoy?", options: ["Corvonero", "Tassorosso", "Serpeverde"], correct: 2 },
          { q: "Quale incantesimo accende la punta della bacchetta?", options: ["Lumos", "Accio", "Expelliarmus"], correct: 0 }
        ],
      },
      easy: { need: 3 },
      word: 'Torrone Croccante',
    },
    {
      day: 17, type: 'riddle', title: "Soprannomi d'amore",
      question: "Lily chiama Marshall \"Marshmallow\". E Marshall come chiama Lily?",
      answers: ["lilypad", "lily pad", "lillypad", "lilipad"],
      hints: ["Il soprannome contiene il suo nome.", "Lily + la foglia di ninfea (in inglese)"],
      word: 'Folletto Distratto',
    },
    {
      day: 18, type: 'game', game: 'jigsaw', title: 'Il puzzle dell\'albero',
      params: { size: 4, image: 'tree', timeLimit: 180 }, easy: { size: 3, timeLimit: 300 },
      word: 'Lanterna Magica',
    },
    {
      day: 19, type: 'riddle', title: "Un calzino per la libertà",
      question: "Sono un elfo domestico: il mio padrone mi ha dato per sbaglio un calzino e così sono diventato libero. Chi sono?",
      answers: ["dobby", "elfo dobby"],
      hints: ["Ho grandi orecchie e servivo i Malfoy.", "D _ _ _ _"],
      word: 'Marzapane',
    },
    {
      day: 20, type: 'game', game: 'slide', title: 'Il puzzle scorrevole',
      params: { size: 3, shuffle: 60, image: 'village', timeLimit: 240 }, easy: { shuffle: 20, timeLimit: 400 },
      word: 'Orsetto Polare',
    },
    {
      day: 21, type: 'riddle', title: "Come vi ho conosciuto",
      question: "Ted lo trova e lo perde per anni: alla fine è proprio questo oggetto giallo a portarlo dalla madre dei suoi figli. Che cos'è?",
      answers: ["ombrello", "ombrello giallo", "umbrella", "yellow umbrella", "ombrellino"],
      hints: ["Ti ripara dalla pioggia.", "O _ _ _ _ _ _ _  giallo"],
      word: 'Cannella Frizzante',
    },
    {
      day: 22, type: 'game', game: 'memory', title: 'Memory difficile',
      params: { pairs: 8, timeLimit: 120 }, easy: { pairs: 6, timeLimit: 180 },
      word: 'Pupazzo Ridente',
    },
    {
      day: 23, type: 'riddle', title: "La madre",
      question: "Dopo nove stagioni finalmente scopriamo il nome della madre dei figli di Ted. Come si chiama?",
      answers: ["tracy", "tracy mcconnell", "tracy mc connell", "tracey", "traci"],
      hints: ["Il cognome è McConnell.", "Inizia con la T e ha 5 lettere."],
      word: 'Cometa Gentile',
    },
    {
      day: 24, type: 'game', game: 'finale', title: 'Il Gran Finale!',
      params: {
        steps: [
          { game: 'memory', params: { pairs: 5, timeLimit: 90 }, easy: { pairs: 4, timeLimit: 150 } },
          { game: 'simon', params: { length: 5 }, easy: { length: 4 } },
          { game: 'maze', params: { size: 7, timeLimit: 90 }, easy: { size: 5, timeLimit: 150 } },
        ],
      },
      word: 'Cuore di Neve',
    },
  ],

  // -------------------------------------------------------------------
  //  REBECCA
  // -------------------------------------------------------------------
  rebecca: [
    {
      day: 1, type: 'riddle', title: "Il preside",
      question: "Ho la barba lunghissima, gli occhiali a mezzaluna e adoro le caramelle al limone. Sono il preside di Hogwarts. Chi sono?",
      answers: ["silente", "albus silente", "albus", "dumbledore", "albus dumbledore", "professor silente"],
      hints: ["Ho una fenice di nome Fanny.", "S _ _ _ _ _ _"],
      word: 'Neve Frizzante',
    },
    {
      day: 2, type: 'game', game: 'catch', title: 'Acchiappa i regali',
      params: { target: 12, duration: 45, speed: 0.9 }, easy: { target: 8, speed: 0.75 },
      word: 'Caramella Gigante',
    },
    {
      day: 3, type: 'riddle', title: "Leggen... aspetta...",
      question: "Barney dice sempre: \"Leggen... aspetta...\" Come finisce la parola?",
      answers: ["leggendario", "dario", "dary", "legendary", "leggendaria"],
      hints: ["Vuol dire \"da leggenda\".", "Leggen _ _ _ _ _"],
      word: 'Pandoro Saltellante',
    },
    {
      day: 4, type: 'game', game: 'memory', title: 'Coppie di Natale',
      params: { pairs: 6, timeLimit: 90 }, easy: { pairs: 4, timeLimit: 150 },
      word: 'Vischio Birichino',
    },
    {
      day: 5, type: 'game', game: 'anagram', title: 'Lettere in disordine',
      params: { words: ['OMBRELLO', 'GIACCA', 'NATALE'] }, easy: { revealFirst: true },
      word: 'Gufo Natalizio',
    },
    {
      day: 6, type: 'riddle', title: "Il coraggio del leone",
      question: "Sono la Casa di Harry, Ron ed Hermione: il mio simbolo è un leone e i miei colori sono rosso e oro. Quale Casa sono?",
      answers: ["grifondoro", "gryffindor", "casa grifondoro"],
      hints: ["Il mio fondatore si chiamava Godric.", "Grifo + oro"],
      word: 'Muffola Morbida',
    },
    {
      day: 7, type: 'game', game: 'maze', title: 'Il labirinto di ghiaccio',
      params: { size: 6, timeLimit: 90 }, easy: { size: 5, timeLimit: 150 },
      word: 'Candela Canterina',
    },
    {
      day: 8, type: 'riddle', title: "Una popstar canadese",
      question: "Da ragazzina, in Canada, Robin era una pop star piena di glitter. Qual era il suo nome d'arte?",
      answers: ["robin sparkles", "sparkles"],
      hints: ["Il nome è sempre Robin: indovina il cognome d'arte.", "In inglese vuol dire \"scintille\"."],
      word: 'Biscotto Pirata',
    },
    {
      day: 9, type: 'game', game: 'dots', title: 'Unisci i puntini',
      params: { shape: 'tree', timeLimit: 60 }, easy: { timeLimit: 150 },
      word: 'Ghirlanda Ridente',
    },
    {
      day: 10, type: 'riddle', title: "Posta aerea",
      question: "Sono una civetta bianca come la neve: porto le lettere di Harry e sono stata il suo primo regalo da Hagrid. Chi sono?",
      answers: ["edvige", "hedwig"],
      hints: ["Il mio nome inizia con la E.", "E _ _ _ _ _"],
      word: 'Scoiattolo Goloso',
    },
    {
      day: 11, type: 'game', game: 'simon', title: 'Le palline luminose',
      params: { length: 6 }, easy: { length: 4 },
      word: 'Brina Scintillante',
    },
    {
      day: 12, type: 'riddle', title: "Una scommessa che fa male",
      question: "Marshall ha vinto il diritto di dare a Barney degli schiaffi a sorpresa, quando vuole lui. Come si chiama questa scommessa?",
      answers: ["scommessa dello schiaffo", "slap bet", "schiaffo", "scommessa schiaffo", "schiaffi", "scommessa degli schiaffi"],
      hints: ["C'è perfino un Giorno del Ringraziamento dedicato.", "In inglese: \"Slap B...\""],
      word: 'Pigna Dorata',
    },
    {
      day: 13, type: 'game', game: 'wordsearch', title: 'Parole nascoste',
      params: { size: 9, words: ['BARNEY', 'ROBIN', 'LILY', 'MARSHALL', 'TED', 'PUB'], timeLimit: 180 },
      easy: { timeLimit: 300, showFirst: true },
      word: 'Tazza Fumante',
    },
    {
      day: 14, type: 'riddle', title: "Un cagnolino tenero",
      question: "Ho tre teste e faccio la guardia alla botola della Pietra Filosofale, ma Hagrid mi ha dato un nome dolcissimo. Come mi chiamo?",
      answers: ["fuffi", "fluffy", "fufi"],
      hints: ["Mi addormento con la musica.", "Un nome morbido come un peluche: F _ _ _ _"],
      word: 'Cappello Matto',
    },
    {
      day: 15, type: 'game', game: 'jigsaw', title: 'Il puzzle del villaggio',
      params: { size: 4, image: 'village', timeLimit: 180 }, easy: { size: 3, timeLimit: 300 },
      word: 'Elfo Canterino',
    },
    {
      day: 16, type: 'riddle', title: "Terra di aceri",
      question: "Robin è nata qui, e gli amici non perdono occasione per prenderla in giro su questo paese. Quale?",
      answers: ["canada"],
      hints: ["La bandiera ha una foglia d'acero.", "È a nord degli Stati Uniti."],
      word: 'Castagna Allegra',
    },
    {
      day: 17, type: 'game', game: 'spot', title: 'Trova le 5 differenze',
      params: { scene: 'salotto', lives: 5, timeLimit: 120 }, easy: { lives: 99, timeLimit: 240, bigTargets: true },
      word: 'Volpe Artica',
    },
    {
      day: 18, type: 'game', game: 'quiz', title: 'Quiz: How I Met Your Mother',
      params: {
        need: 4,
        questions: [
          { q: "Che lavoro fa Ted?", options: ["Architetto", "Avvocato", "Medico"], correct: 0 },
          { q: "Chi è la moglie di Marshall?", options: ["Robin", "Lily", "Victoria"], correct: 1 },
          { q: "Che cosa grida Barney prima di uscire?", options: ["Suit up!", "Let's go!", "Cheers!"], correct: 0 },
          { q: "In che città vivono i protagonisti?", options: ["Chicago", "New York", "Boston"], correct: 1 },
          { q: "Quante stagioni ha la serie?", options: ["7", "9", "11"], correct: 1 },
          { q: "Che lavoro fa Lily?", options: ["Maestra d'asilo", "Chef", "Giornalista"], correct: 0 }
        ],
      },
      easy: { need: 3 },
      word: 'Nocciola Magica',
    },
    {
      day: 19, type: 'riddle', title: "Giuro solennemente...",
      question: "Sono una pergamena che mostra dove si trova chiunque a Hogwarts. Per aprirmi devi dire: \"Giuro solennemente di non avere buone intenzioni\". Cosa sono?",
      answers: ["mappa del malandrino", "malandrino", "mappa dei malandrini", "marauder s map", "marauders map", "mappa"],
      hints: ["Mi hanno creata Lunastorta, Codaliscia, Felpato e Ramoso.", "La mappa del M _ _ _ _ _ _ _ _ _"],
      word: 'Sciarpa Infinita',
    },
    {
      day: 20, type: 'game', game: 'slide', title: 'Il puzzle scorrevole',
      params: { size: 3, shuffle: 60, image: 'tree', timeLimit: 240 }, easy: { shuffle: 20, timeLimit: 400 },
      word: 'Aurora Boreale',
    },
    {
      day: 21, type: 'riddle', title: "Le regole sacre",
      question: "Barney ha un libro di regole sacre sull'amicizia tra \"bro\". Come si chiama?",
      answers: ["codice dei fratelli", "bro code", "codice bro", "codice", "codice dei bro", "brocode"],
      hints: ["Una delle regole: i bro vengono prima di tutto.", "In inglese: \"Bro C...\""],
      word: 'Mirtillo Ribelle',
    },
    {
      day: 22, type: 'game', game: 'catch', title: 'Pioggia di regali',
      params: { target: 22, duration: 50, speed: 1.25 }, easy: { target: 14, speed: 0.9 },
      word: 'Trenino Notturno',
    },
    {
      day: 23, type: 'riddle', title: "Il nome segreto",
      question: "Riordina le lettere di TOM ORVOLOSON RIDDLE: ottieni una frase di quattro parole che rivela chi è davvero. Qual è la frase?",
      answers: ["son io lord voldemort", "sono io lord voldemort", "son io voldemort", "io son lord voldemort"],
      hints: ["Tom Riddle è il nome vero di un mago oscuro.", "S _ _   I _   L _ _ _   V _ _ _ _ _ _ _ _"],
      word: 'Orologio di Cioccolato',
    },
    {
      day: 24, type: 'game', game: 'finale', title: 'Il Gran Finale!',
      params: {
        steps: [
          { game: 'catch', params: { target: 10, duration: 40, speed: 1 }, easy: { target: 7, speed: 0.8 } },
          { game: 'dots', params: { shape: 'heart', timeLimit: 60 }, easy: { timeLimit: 150 } },
          { game: 'anagram', params: { words: ['NATALE'] }, easy: { revealFirst: true } },
        ],
      },
      word: 'Stella Polare',
    },
  ],
};
