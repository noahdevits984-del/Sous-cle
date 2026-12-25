// Contenu des jeux. Un objet de décor : [dessin, x, y, taille, options, {n: nom, t: commentaire, d: document trouvé}]
// start : documents répartis entre les joueurs au début de la salle.
(() => {
  const S = window.SCENES;
  const d = (t, h) => ({ t, h });
  const mines = ['A3', 'B3', 'B5', 'C5', 'C1', 'D4', 'D5', 'D2', 'F2', 'F3'];
  const grille = cols => `<table class="mines"><tr><th></th>${cols.map(c => `<th>${c}</th>`).join('')}</tr>${[1, 2, 3, 4, 5].map(r => `<tr><th>${r}</th>${cols.map(c => `<td>${mines.includes(c + r) ? '<b>✕</b>' : ''}</td>`).join('')}</tr>`).join('')}</table>`;
  const M = { A: '·−', B: '−···', C: '−·−·', D: '−··', E: '·', F: '··−·', G: '−−·', H: '····', I: '··', J: '·−−−', K: '−·−', L: '·−··', M: '−−', N: '−·', O: '−−−', P: '·−−·', Q: '−−·−', R: '·−·', S: '···', T: '−', U: '··−', V: '···−', W: '·−−', X: '−··−', Y: '−·−−', Z: '−−··' };
  const morse = l => `<div class="morse">${[...l].map(c => `<span><b>${c}</b> ${M[c]}</span>`).join('')}</div>`;

  window.GAMES = [
    {
      id: 'mirador', n: 'Le collier du Mirador', type: 'Casse', min: 15, niv: 'Facile', age: 'dès 10 ans', c: '#ff5f7a', guide: 'Zoé',
      pitch: 'Le patron du casino a volé le collier de ta grand-mère. Vous avez vingt minutes pour le reprendre.',
      fin: 'Le collier est dans ta poche, et Vauquelin serre encore des mains au bar. Zoé vous attend moteur allumé.',
      rooms: [
        {
          n: 'Les loges', bg: ['lambris', '#7d2b45', '#4a2030'],
          intro: 'Ici Zoé, je suis dans votre oreillette. Vous êtes dans les loges des artistes. La porte du casino a un clavier à trois chiffres. Fouillez, et dites-vous bien tout ce que vous lisez.',
          start: [d('Programme de la soirée', '<p><b>Sur scène ce soir</b></p><ol><li>La chanteuse</li><li>Le magicien</li><li>Le jongleur</li></ol><p>Le barman sert toute la nuit.</p>')],
          props: [
            ['miroirloge', 230, 270, 1, {}, { n: 'Miroir de loge', t: 'Du rouge à lèvres sur le verre : « Bonne scène ce soir ! »' }],
            ['portant', 250, 720, 1, {}, { n: 'Portant à costumes', t: 'Un mot plié dans la poche du veston jaune.', d: d('Mot plié', '<p>« Tu oublies encore le code ? C’est pourtant simple : <b>les casiers des artistes, dans leur ordre de passage.</b> »</p>') }],
            ['casier', 560, 700, 1.15, { c: '#c0392b', n: 7 }, { n: 'Casier rouge', t: 'Casier rouge, numéro 7. Il est vide.' }],
            ['casier', 700, 700, 1.15, { c: '#2f74b5', n: 3 }, { n: 'Casier bleu', t: 'Casier bleu, numéro 3. Il sent la craie.' }],
            ['casier', 840, 700, 1.15, { c: '#d9a520', n: 4 }, { n: 'Casier jaune', t: 'Casier jaune, numéro 4. Un tablier et un tire-bouchon.' }],
            ['casier', 980, 700, 1.15, { c: '#3a8f56', n: 9 }, { n: 'Casier vert', t: 'Casier vert, numéro 9. Une robe à paillettes.' }],
            ['affiche', 1170, 260, 1, { t: 'CE SOIR' }, { n: 'Affiche', t: 'Derrière l’affiche, une liste du personnel.', d: d('Liste du personnel', '<ul><li>Chanteuse : casier <b>vert</b></li><li>Barman : casier <b>jaune</b></li><li>Magicien : casier <b>rouge</b></li><li>Jongleur : casier <b>bleu</b></li></ul>') }],
            ['porte', 1400, 690, 1.1, { c: '#8a3b2a' }, { n: 'Porte à clavier', t: 'Trois chiffres. L’onglet Serrure est là pour ça.' }]
          ],
          lock: { type: 'code', label: 'Clavier de la porte', len: 3, a: '973' },
          hints: ['Il faut trois informations : qui passe sur scène, quel casier a chacun, et le numéro des casiers sur l’écran.', 'Dans l’ordre : chanteuse (vert), magicien (rouge), jongleur (bleu). Regardez leurs numéros.', 'Le code est 9 7 3.'],
          win: 'Clic. Vous entrez dans la salle de jeu, l’air de rien.'
        },
        {
          n: 'La salle de jeu', bg: ['lambris', '#1f6a56', '#3b2430'],
          intro: 'La vieille machine à sous cache un passage. Elle attend quatre symboles dans le bon ordre, chacun une seule fois. Les croupiers en ont chacun un bout.',
          start: [d('Confidence d’un croupier', '<p>« Moi je sais juste un truc : <b>le cœur n’est jamais le premier.</b> »</p>')],
          props: [
            ['rideau', 120, 700, 1, { c: '#a32638' }, { n: 'Rideau rouge', t: 'Du velours. De la poussière. Rien d’autre.' }],
            ['lustre', 800, 140, 1.4, {}],
            ['carte', 400, 280, 1, { s: 'pique' }, { n: 'Tableau du pique', t: 'Gravé sur le cadre.', d: d('Gravure du cadre', '<p><b>Le pique suit le carreau comme son ombre</b> : il vient juste après lui.</p>') }],
            ['carte', 590, 280, 1, { s: 'coeur' }, { n: 'Tableau du cœur', t: 'Un cœur. Il penche un peu.' }],
            ['roulette', 560, 740, 1.2, {}, { n: 'Table de roulette', t: 'La bille s’est arrêtée sur le noir. Un jeton est collé dessous.', d: d('Jeton gravé', '<p>« <b>Le trèfle ferme toujours la marche.</b> »</p>') }],
            ['carte', 780, 290, 1, { s: 'carreau' }, { n: 'Tableau du carreau', t: 'Un carreau très brillant. Trop brillant.' }],
            ['machine', 1090, 720, 1.25, {}, { n: 'Machine à sous', t: 'Elle attend quatre symboles. Va dans Serrure.' }],
            ['plante', 1420, 720, 1.3, {}, { n: 'Plante verte', t: 'Elle est en plastique. Quel casino.' }]
          ],
          lock: { type: 'seq', label: 'Machine à sous', len: 4, items: [['P', 'pique'], ['C', 'coeur'], ['K', 'carreau'], ['T', 'trefle']], pic: 'suit', a: 'KPCT' },
          hints: ['Commencez par le plus facile : quel symbole est forcément le dernier ?', 'Carreau et pique se suivent, et le cœur ne peut pas être premier.', 'L’ordre est : carreau, pique, cœur, trèfle.'],
          win: 'La machine pivote. Derrière, un couloir et un bureau très chic.'
        },
        {
          n: 'Le bureau de Vauquelin', bg: ['lambris', '#6b4a8c', '#3a2734'],
          intro: 'Le coffre ! Quatre chiffres. Vauquelin est vaniteux, son code parle forcément de lui.',
          start: [d('Lettre de Vauquelin', '<p>« Le code de mon coffre est l’heure exacte où j’ai gagné ce casino aux cartes. J’ai arrêté mon horloge à cet instant. Il faisait <b>nuit noire</b>. »</p>')],
          props: [
            ['tableau', 270, 260, 1.2, { c: '#7a3b52' }, { n: 'Tableau de famille', t: 'Une facture est coincée derrière la toile.', d: d('Facture d’horloger', '<p>Une horloge « farceuse ».<br><b>Le cadran est monté à l’envers, comme vu dans un miroir</b> : la droite est à gauche, la gauche est à droite.</p><p>Client : A. Vauquelin</p>') }],
            ['horloge', 640, 260, 1.45, { h: 47.5, m: 210 }, { n: 'Horloge arrêtée', t: 'Pas de chiffres sur le cadran. Les aiguilles ne bougent plus.' }],
            ['table', 640, 730, 1.35, { papiers: 1, c: '#5e3324' }, { n: 'Bureau', t: 'Le mode d’emploi du coffre, bien rangé.', d: d('Mode d’emploi du coffre', '<p>Saisir l’heure sur <b>quatre chiffres, format 24 heures</b>.</p><p>Exemple : 3 h 05 de l’après-midi se tape 1505.</p>') }],
            ['fauteuil', 260, 740, 1.2, { c: '#8c2f39' }, { n: 'Fauteuil', t: 'Un bonbon à la menthe entre les coussins.' }],
            ['coffrefort', 1130, 720, 1.25, {}, { n: 'Coffre-fort', t: 'Quatre chiffres et le collier est à vous.' }],
            ['lampe', 1430, 720, 1.4, {}, { n: 'Lampadaire', t: 'Il éclaire surtout un cendrier.' }]
          ],
          lock: { type: 'code', label: 'Coffre-fort', len: 4, a: '2225' },
          hints: ['L’horloge est inversée. Imaginez-la dans un miroir, ou regardez-la en photo retournée.', 'Telle quelle, elle semble indiquer 1 h 35. Dans un miroir, la petite aiguille est entre 10 et 11 et la grande sur le 5.', '10 h 25 du soir : le code est 2225.'],
          win: 'Le coffre s’ouvre sans un bruit. Le collier est là.'
        }
      ]
    },
    {
      id: 'noel', n: 'Panique au pôle Nord', type: 'Famille', min: 20, niv: 'Très facile', age: 'dès 7 ans', c: '#6fd3f2', guide: 'Pépin le lutin',
      pitch: 'Les lutins ont tout mélangé la veille de Noël. Il reste vingt-cinq minutes pour faire décoller le traîneau.',
      fin: 'Le traîneau s’envole au-dessus des sapins. Le Père Noël vous fait un grand signe, et Pépin dort déjà.',
      rooms: [
        {
          n: 'L’atelier des jouets', bg: ['chalet', '#a4633a', '#6b3f26'],
          intro: 'Bonjour, moi c’est Pépin ! J’ai fermé l’atelier et… j’ai oublié le code. Il est caché dans les cadeaux, je crois.',
          start: [d('Mémo de Pépin', '<p>Pour ne pas oublier le code, j’ai collé <b>un chiffre sur chaque cadeau</b>. Malin, non ?</p>')],
          props: [
            ['sapin', 190, 740, 1.2, {}, { n: 'Sapin', t: 'Une boule contient un petit papier.', d: d('Papier dans la boule', '<p>« On range toujours <b>du plus petit paquet au plus grand</b>. »</p>') }],
            ['chaussettes', 520, 200, 1.2, {}, { n: 'Chaussettes', t: 'Une orange, une noix et une chaussette qui gratte.' }],
            ['etabli', 760, 560, 1, {}, { n: 'Établi', t: 'Un petit train et un ours qui attend ses yeux… ah non, il les a.' }],
            ['cadeau', 470, 780, 1, { s: 150, c: '#2b955f', n: 5 }, { n: 'Cadeau vert', t: 'Il porte un 5.' }],
            ['cadeau', 700, 790, 1, { s: 80, c: '#c1272d', n: 8 }, { n: 'Cadeau rouge', t: 'Un tout petit paquet. Il porte un 8.' }],
            ['cadeau', 930, 800, 1, { s: 205, c: '#3f88c5', n: 2 }, { n: 'Cadeau bleu', t: 'Énorme ! Il porte un 2.' }],
            ['cadeau', 1150, 780, 1, { s: 112, c: '#d9871f', n: 1 }, { n: 'Cadeau orange', t: 'Il porte un 1.' }],
            ['porte', 1410, 740, 1.15, { c: '#2f7d52' }, { n: 'Porte de l’étable', t: 'Il faut quatre chiffres. Va dans Serrure.' }]
          ],
          lock: { type: 'code', label: 'Porte de l’étable', len: 4, a: '8152' },
          hints: ['Chaque cadeau porte un chiffre. Mais dans quel ordre les lire ?', 'Du plus petit au plus grand : rouge, orange, vert, bleu.', 'Le code est 8 1 5 2.'],
          win: 'Bravo ! Ça sent le foin… on est à l’étable.'
        },
        {
          n: 'L’étable des rennes', bg: ['chalet', '#7a5a45', '#8a6a3c'],
          intro: 'Les rennes doivent être attelés dans le bon ordre, sinon ils boudent. Regardez bien leurs écharpes !',
          start: [d('Règle de l’étable, page 1', '<p>L’écharpe <b>verte</b> passe en premier. L’écharpe <b>bleue</b> passe en dernier.</p>')],
          props: [
            ['foin', 170, 780, 1.2, {}, { n: 'Botte de foin', t: 'Une page est cachée dans le foin !', d: d('Règle de l’étable, page 2', '<p>L’écharpe <b>rouge</b> se met <b>juste avant</b> l’écharpe <b>jaune</b>.</p>') }],
            ['chaussettes', 800, 190, 1.2, {}, { n: 'Chaussettes de renne', t: 'Il y en a quatre par renne. Normalement.' }],
            ['renne', 440, 690, 1, { c: '#e9c13b', n: 'FLOCON' }, { n: 'Flocon', t: 'Flocon a une écharpe jaune. Il éternue.' }],
            ['renne', 730, 690, 1, { c: '#3a9a58', n: 'BISCUIT' }, { n: 'Biscuit', t: 'Biscuit a une écharpe verte. Il a faim.' }],
            ['renne', 1020, 690, 1, { c: '#2f74c5', n: 'NOISETTE' }, { n: 'Noisette', t: 'Noisette a une écharpe bleue. Elle rêve.' }],
            ['renne', 1310, 690, 1, { c: '#d03a35', n: 'TORNADE' }, { n: 'Tornade', t: 'Tornade a une écharpe rouge. Elle ne tient pas en place.' }]
          ],
          lock: { type: 'seq', label: 'Attelage des rennes', len: 4, items: [['F', 'Flocon'], ['B', 'Biscuit'], ['N', 'Noisette'], ['T', 'Tornade']], a: 'BTFN' },
          hints: ['Trouvez d’abord l’ordre des couleurs, puis le nom de chaque renne sur l’écran.', 'Les couleurs : vert, rouge, jaune, bleu.', 'L’ordre est : Biscuit, Tornade, Flocon, Noisette.'],
          win: 'Ils sont tous attelés, et personne ne boude !'
        },
        {
          n: 'Le hangar du traîneau', bg: ['chalet', '#4a6b8a', '#5a4a45'],
          intro: 'Pour décoller, il faut dire le mot magique au traîneau. Cinq lettres. Le givre l’a écrit sur la fenêtre, mais tout est mélangé !',
          start: [d('Devinette, début', '<p>« Je tombe sans jamais me faire mal. »</p>')],
          props: [
            ['vitre', 800, 270, 1.1, { t: ['I', 'E', 'G', 'N', 'E'] }, { n: 'Fenêtre givrée', t: 'Cinq lettres dans le désordre : I, E, G, N, E.' }],
            ['sapin', 180, 740, 1.1, {}, { n: 'Sapin', t: 'Il manque juste l’étoile… ah non, elle est là.' }],
            ['traineau', 760, 780, 1.35, {}, { n: 'Traîneau', t: 'Un parchemin est posé sur le siège.', d: d('Devinette, milieu', '<p>« Je suis blanche et froide, et on fait de moi des bonshommes. »</p>') }],
            ['caisse', 1200, 780, 1.1, {}, { n: 'Caisse de bonnets', t: 'Dans un bonnet, un bout de papier.', d: d('Devinette, fin', '<p>« Mon mot commence par un <b>N</b>. »</p>') }],
            ['porte', 1430, 740, 1.1, { c: '#3f6f99' }, { n: 'Porte du hangar', t: 'Elle s’ouvrira avec le mot magique.' }]
          ],
          lock: { type: 'word', label: 'Mot magique', len: 5, a: 'NEIGE' },
          hints: ['Qu’est-ce qui est blanc, froid, et tombe en hiver ?', 'Remettez les lettres I, E, G, N, E dans l’ordre. Ça commence par N.', 'Le mot magique est NEIGE.'],
          win: 'Les grelots s’allument, le traîneau frémit…'
        }
      ]
    },
    {
      id: 'abysse', n: 'Abysse 7', type: 'Survie', min: 30, niv: 'Moyen', age: 'dès 12 ans', c: '#ffb347', guide: 'Commandante Kerdal',
      pitch: 'Votre sous-marin est posé au fond, moteurs coupés. Quarante minutes d’air, quatre salles à remettre en route.',
      fin: 'La coque craque, puis la lumière du jour. Vous crevez la surface avec encore de l’air dans les bouteilles.',
      rooms: [
        {
          n: 'Le sas électrique', bg: ['metal', '#4f6f78', '#2f3b40'],
          intro: 'Ici Kerdal, en surface. Vous n’avez presque plus de batterie. Choisissez les bons disjoncteurs, mais pas un de plus. Une erreur et ça disjoncte.',
          start: [d('Consigne n° 1', '<p>La batterie de secours alimente <b>exactement trois circuits</b>.</p><p>L’<b>air</b> reste toujours allumé.</p>'), d('Consigne n° 2', '<p>Quand l’<b>air</b> tourne, la <b>pompe</b> doit tourner aussi.</p>')],
          props: [
            ['tuyaux', 120, 660, 1, {}],
            ['hublot', 400, 280, 1.2, { p: 1 }, { n: 'Hublot', t: 'Un poisson vous regarde. Il a l’air inquiet pour vous.' }],
            ['scaphandre', 420, 760, 1.2, {}, { n: 'Scaphandre', t: 'Une fiche plastifiée pend à la ceinture.', d: d('Consigne n° 3', '<p>La <b>radio</b> et la <b>lumière</b> partagent un câble : <b>l’une des deux est allumée, jamais les deux</b>.</p>') }],
            ['disjoncteur', 800, 330, 1.35, {}, { n: 'Tableau électrique', t: 'Six disjoncteurs. Réglez-les dans Serrure.' }],
            ['ampoule', 1130, 220, 1.4, {}, { n: 'Ampoule du plafond', t: 'Brisée, fils à nu. Remettre le courant dans la lumière serait dangereux.' }],
            ['outils', 1100, 760, 1.3, {}, { n: 'Boîte à outils', t: 'Un tournevis, du ruban adhésif, un sandwich de 1987.' }],
            ['porte', 1400, 720, 1.15, { c: '#6b7a80' }, { n: 'Porte étanche', t: 'Sans courant, elle ne bougera pas.' }]
          ],
          lock: { type: 'toggles', label: 'Tableau électrique', items: ['Pompe', 'Lumière', 'Radio', 'Chauffage', 'Sonar', 'Air'], a: '0,2,5' },
          hints: ['Air et pompe sont obligatoires. Il ne reste donc qu’un seul circuit à choisir.', 'Il faut soit la radio, soit la lumière. Regardez l’état de l’ampoule au plafond.', 'Allumez pompe, radio et air. Rien d’autre.'],
          win: 'Le courant revient. J’ai votre signal, continuez !'
        },
        {
          n: 'La cabine radio', bg: ['metal', '#3f5f73', '#2b353b'],
          intro: 'Je n’arrive plus à vous parler clairement. J’envoie le mot de passe en morse, il va s’imprimer sur la bande.',
          start: [d('Alphabet morse, A à I', morse('ABCDEFGHI')), d('Alphabet morse, J à R', morse('JKLMNOPQR'))],
          props: [
            ['bande', 800, 200, 1.35, { w: 900, g: ['-.', '.-', '.-.', '...-', '.-', '.-..'] }, { n: 'Bande imprimée', t: '−·  /  ·−  /  ·−·  /  ···−  /  ·−  /  ·−··' }],
            ['radio', 460, 740, 1.35, {}, { n: 'Poste radio', t: 'Elle grésille. Une page est coincée dessous.', d: d('Alphabet morse, S à Z', morse('STUVWXYZ')) }],
            ['hublot', 860, 480, .9, {}, { n: 'Hublot', t: 'Une grande ombre passe au loin. Avec une corne ?' }],
            ['caisse', 960, 770, 1.1, { c: '#7d8a5a' }, { n: 'Caisse de rations', t: 'Haricots. Haricots. Haricots.' }],
            ['porte', 1390, 730, 1.15, { c: '#6b7a80' }, { n: 'Porte codée', t: 'Six lettres. Va dans Serrure.' }]
          ],
          lock: { type: 'word', label: 'Mot de passe radio', len: 6, a: 'NARVAL' },
          hints: ['Un joueur lit la bande sur l’écran, les autres cherchent la lettre dans leur alphabet.', 'La deuxième et la cinquième lettre sont des A. La dernière est un L.', 'Le mot est NARVAL.'],
          win: 'Mot de passe accepté. Direction la salle des machines.'
        },
        {
          n: 'La salle des machines', bg: ['metal', '#6e5a48', '#33302e'],
          intro: 'Les trois circuits ont une pression folle. Tournez chaque vanne du bon nombre de crans, et les moteurs repartiront.',
          start: [d('Pressions à atteindre', '<ul><li>Circuit rouge : <b>70</b></li><li>Circuit bleu : <b>30</b></li><li>Circuit vert : <b>80</b></li></ul>')],
          props: [
            ['tuyaux', 90, 660, 1, {}],
            ['jauge', 430, 270, 1.3, { c: '#d0392f', v: 40 }, { n: 'Manomètre rouge', t: 'Circuit rouge : 40.' }],
            ['jauge', 760, 270, 1.3, { c: '#2f74b5', v: 70 }, { n: 'Manomètre bleu', t: 'Circuit bleu : 70.' }],
            ['jauge', 1090, 270, 1.3, { c: '#3a8f56', v: 20 }, { n: 'Manomètre vert', t: 'Circuit vert : 20.' }],
            ['moteur', 760, 770, 1.3, {}, { n: 'Moteur principal', t: 'Une plaque est vissée sur le flanc.', d: d('Plaque des vannes', '<p><b>Un cran de vanne :</b></p><ul><li>Rouge : +10</li><li>Bleu : −10</li><li>Vert : +20</li></ul>') }],
            ['outils', 290, 780, 1.2, {}, { n: 'Boîte à outils', t: 'La clé de 12 manque. La clé de 12 manque toujours.' }],
            ['porte', 1420, 730, 1.1, { c: '#7a6a58' }, { n: 'Porte du poste', t: 'Elle s’ouvre quand les moteurs tournent.' }]
          ],
          lock: { type: 'dials', label: 'Vannes de pression', items: [['Rouge', '#d0392f'], ['Bleu', '#2f74b5'], ['Vert', '#3a8f56']], a: '343' },
          hints: ['Comparez la pression lue à l’écran et celle à atteindre, puis comptez les crans.', 'Rouge : de 40 à 70, par pas de 10. Bleu : de 70 à 30, par pas de 10. Vert : de 20 à 80, par pas de 20.', 'Rouge 3, bleu 4, vert 3.'],
          win: 'Vous entendez ça ? Les moteurs ! Au poste de pilotage, vite.'
        },
        {
          n: 'Le poste de pilotage', bg: ['metal', '#2f6670', '#26343a'],
          intro: 'Dernière étape. Il y a un vieux champ de mines entre vous et la surface. Le sonar ne les voit pas, mais vos cartes, si. Tracez la route case par case.',
          start: [d('Carte des mines, ouest', '<p>✕ = une mine</p>' + grille(['A', 'B', 'C'])), d('Carte des mines, est', '<p>✕ = une mine</p>' + grille(['D', 'E', 'F']))],
          props: [
            ['sonar', 800, 290, 1.25, { cols: 6, rows: 5 }, { n: 'Écran sonar', t: 'Le sous-marin est en A5, la sortie en F1.' }],
            ['pupitre', 800, 800, 1.35, {}, { n: 'Pupitre', t: 'Sous une tasse, une consigne.', d: d('Consigne de navigation', '<p>On avance <b>d’une case à la fois</b> : haut, bas, gauche ou droite. Jamais en diagonale.</p><p>Dix coups au maximum.</p>') }],
            ['hublot', 210, 300, 1.2, {}, { n: 'Hublot bâbord', t: 'Du noir. Et une petite lumière qui ne devrait pas être là.' }],
            ['hublot', 1390, 300, 1.2, { p: 1 }, { n: 'Hublot tribord', t: 'Le poisson du début. Il vous suit.' }],
            ['scaphandre', 1380, 780, 1.1, {}, { n: 'Scaphandre', t: 'Taille M. Dommage.' }]
          ],
          lock: { type: 'path', label: 'Route du sous-marin', len: 10, items: [['H', '↑ Haut'], ['B', '↓ Bas'], ['G', '← Gauche'], ['D', '→ Droite']], cols: 6, rows: 5, from: 'A5', to: 'F1', mines },
          hints: ['Celui qui a la carte ouest guide le début, celui qui a la carte est guide la fin.', 'Passez par A4, B4, C4, puis C3, D3 et E3.', 'Haut, droite, droite, haut, droite, droite, haut, haut, droite.'],
          win: 'La route est libre. Purge des ballasts !'
        }
      ]
    },
    {
      id: 'valombre', n: 'Le dernier toast de Valombre', type: 'Enquête', min: 45, niv: 'Moyen', age: 'dès 12 ans', c: '#e6b85c', guide: 'Ondine',
      pitch: 'Le baron s’est écroulé après un toast. Quatre suspects, cinq pièces fermées, et un coupable à désigner.',
      fin: 'Le docteur Morel avoue : il avait mis un somnifère dans le verre pour voler le testament. Le baron se réveille, vexé d’avoir raté le dessert.',
      rooms: [
        {
          n: 'Le vestibule', bg: ['lambris', '#5b6b4a', '#4a3324'],
          intro: 'Je suis Ondine, je travaille ici. Le baron respire, mais il dort comme une pierre. Quelqu’un a fait le coup. La porte du salon demande le mot de la famille.',
          start: [d('Arbre généalogique, haut', '<ul><li><b>Odilon</b>, né en 1788</li><li><b>Rosalie</b>, sa sœur, de quinze ans plus jeune</li></ul>'), d('Arbre généalogique, bas', '<ul><li><b>Edmond</b>, né en 1866, petit-fils de Gontran</li><li><b>Ursule</b>, née en 1840, fille de Gontran</li><li><b>Gontran</b>, fils de Rosalie</li></ul>')],
          props: [
            ['portrait', 220, 230, 1.15, { n: 'GONTRAN', c: '#4a6fa5', m: 1 }, { n: 'Portrait de Gontran', t: 'Gontran. La moustache suit du regard.' }],
            ['portrait', 460, 230, 1.15, { n: 'EDMOND', c: '#7a4b8a', l: 1 }, { n: 'Portrait d’Edmond', t: 'Edmond. Il était déjà vieux à vingt ans.' }],
            ['portrait', 700, 230, 1.15, { n: 'ODILON', c: '#8c2f39', m: 1, h: '#8a8a8a' }, { n: 'Portrait d’Odilon', t: 'Odilon. C’est lui qui a bâti le manoir.' }],
            ['portrait', 940, 230, 1.15, { n: 'URSULE', c: '#3a7d63', f: 1 }, { n: 'Portrait d’Ursule', t: 'Ursule. Elle a l’air de tout savoir.' }],
            ['portrait', 1180, 230, 1.15, { n: 'ROSALIE', c: '#c9793f', f: 1, h: '#a85b2a' }, { n: 'Portrait de Rosalie', t: 'Rosalie. Elle cache un sourire.' }],
            ['parapluies', 300, 760, 1.3, {}, { n: 'Porte-parapluies', t: 'Un papier roulé dans un parapluie.', d: d('Papier roulé', '<p>« Le mot de la famille : <b>l’initiale de chaque aïeul, du plus ancien au plus jeune</b>. »</p>') }],
            ['fauteuil', 720, 770, 1.1, { c: '#3a5a6b' }, { n: 'Fauteuil', t: 'Le chat dort dessus. On ne dérange pas le chat.' }],
            ['porte', 1420, 730, 1.15, { c: '#6b3a24' }, { n: 'Porte du salon', t: 'Cinq lettres. Va dans Serrure.' }]
          ],
          lock: { type: 'word', label: 'Mot de la famille', len: 5, a: 'ORGUE' },
          hints: ['Il faut classer les cinq portraits par date de naissance.', 'Odilon est le plus ancien, puis Rosalie, puis son fils. Edmond est le plus jeune.', 'Odilon, Rosalie, Gontran, Ursule, Edmond : ORGUE.'],
          win: 'La porte s’ouvre. Un piano, une odeur de cire… et un silence bizarre.'
        },
        {
          n: 'Le salon de musique', bg: ['lambris', '#7a3f3f', '#3d2620'],
          intro: 'Le piano est truqué : la bonne mélodie ouvre la cuisine. La partition est au mur, mais je ne sais pas lire la musique, moi.',
          start: [d('Leçon de solfège, 1', S.portee([-1, 0, 1, 2], ['Ré', 'Mi', 'Fa', 'Sol'])), d('Leçon de solfège, 2', S.portee([2, 3, 4, 5], ['Sol', 'La', 'Si', 'Do']))],
          props: [
            ['portee', 640, 240, 1.35, { n: [2, 0, 3, 1, -1] }, { n: 'Partition encadrée', t: 'Cinq notes, sans leur nom.' }],
            ['piano', 640, 770, 1.35, {}, { n: 'Piano', t: 'Jouez cinq notes dans Serrure.' }],
            ['gramophone', 1100, 770, 1.3, {}, { n: 'Gramophone', t: 'Il joue, mais à rebours. Un mot est glissé dans la pochette.', d: d('Pochette de disque', '<p>« Le baron aimait surprendre : <b>il jouait toujours cette mélodie à l’envers</b>, de la dernière note à la première. »</p>') }],
            ['rideau', 180, 720, 1, { c: '#6b2436' }, { n: 'Rideau', t: 'Derrière : une fenêtre. Derrière la fenêtre : la nuit.' }],
            ['tableau', 1130, 230, 1.1, { c: '#5a4a7a' }, { n: 'Marine', t: 'Un bateau dans la tempête. Comme la soirée.' }],
            ['porte', 1420, 730, 1.1, { c: '#6b3a24' }, { n: 'Porte de la cuisine', t: 'Aucune poignée. C’est le piano qui commande.' }]
          ],
          lock: { type: 'seq', label: 'Clavier du piano', len: 5, rep: 1, items: [['1', 'Do'], ['2', 'Ré'], ['3', 'Mi'], ['4', 'Fa'], ['5', 'Sol'], ['6', 'La'], ['7', 'Si']], a: '24635' },
          hints: ['Comparez la hauteur de chaque note au mur avec vos leçons de solfège.', 'De gauche à droite, le mur dit : Sol, Mi, La, Fa, Ré. Mais le baron jouait à l’envers.', 'Jouez Ré, Fa, La, Mi, Sol.'],
          win: 'Un déclic dans le mur. Et ça sent le romarin.'
        },
        {
          n: 'La cuisine', bg: ['lambris', '#8a7350', '#5c4a3a'],
          intro: 'La cuisinière ferme son placard avec un code à trois chiffres. Elle dit que « tout est dans les balances ».',
          start: [d('Étiquette', '<p>Un pot <b>rouge</b> pèse <b>2</b>.</p>')],
          props: [
            ['balance', 320, 470, 1.15, { a: ['#2f74b5'], b: ['#c1272d', '#c1272d'] }, { n: 'Balance de gauche', t: 'En équilibre : 1 pot bleu d’un côté, 2 pots rouges de l’autre.' }],
            ['balance', 800, 470, 1.15, { a: ['#3a8f56'], b: ['#2f74b5', '#c1272d'] }, { n: 'Balance de droite', t: 'En équilibre : 1 pot vert d’un côté, 1 bleu et 1 rouge de l’autre.' }],
            ['fourneau', 600, 790, 1.2, {}, { n: 'Fourneau', t: 'Un carnet de recettes à côté de la casserole.', d: d('Carnet de recettes', '<p>« Code du placard, pour ma mémoire : <b>poids du vert, puis du rouge, puis du bleu</b>. »</p>') }],
            ['caisse', 200, 790, 1, {}, { n: 'Cageot', t: 'Des poireaux. Des innocents.' }],
            ['etagere', 1230, 760, 1.35, { pots: 1 }, { n: 'Placard fermé', t: 'Trois chiffres. Va dans Serrure.' }],
            ['lampe', 1480, 740, 1.2, {}, { n: 'Lampe', t: 'Encore chaude. Quelqu’un est passé ici.' }]
          ],
          lock: { type: 'code', label: 'Placard de la cuisine', len: 3, a: '624' },
          hints: ['Partez du pot rouge, dont vous connaissez le poids.', 'Bleu = 2 rouges = 4. Vert = bleu + rouge = 6.', 'Vert, rouge, bleu : 6 2 4.'],
          win: 'Dans le placard, une fiole de somnifère vide. Celui qui l’a prise connaissait les doses.'
        },
        {
          n: 'La bibliothèque', bg: ['lambris', '#3f5a6b', '#40291c'],
          intro: 'Le baron écrivait des poèmes affreux. Mais il les utilisait pour cacher des mots. L’ardoise n’a jamais été effacée.',
          start: [d('Poème du baron', '<ol class="poeme"><li>Le vent du soir éteint les lampes</li><li>Elle attend sous le grand tilleul</li><li>La rose fanée garde son secret</li><li>Personne ne retrouve le chemin</li><li>Car la nuit efface les pas</li></ol>')],
          props: [
            ['etagere', 200, 740, 1.4, {}, { n: 'Rayonnage de gauche', t: 'Des poèmes. Beaucoup trop de poèmes.' }],
            ['ardoise', 680, 240, 1.15, { w: 490, t: '1·2\u2003 2·1\u2003 3·2\u2003 4·3\u2003 5·4', s: 40 }, { n: 'Ardoise', t: '1·2   2·1   3·2   4·3   5·4' }],
            ['globe', 560, 760, 1.4, {}, { n: 'Globe', t: 'Il s’ouvre ! Une note à l’intérieur.', d: d('Méthode du baron', '<p>« Le premier nombre donne <b>le vers</b>, le second donne <b>le mot</b> dans ce vers. De chaque mot, <b>ne garde que l’initiale</b>. »</p>') }],
            ['fauteuil', 900, 770, 1.1, { c: '#5b4a2e' }, { n: 'Fauteuil de lecture', t: 'Un marque-page : « Fin. Enfin. »' }],
            ['etagere', 1160, 740, 1.4, {}, { n: 'Rayonnage de droite', t: 'Un livre refuse de sortir. C’est le mécanisme.' }],
            ['porte', 1440, 730, 1.05, { c: '#5a3422' }, { n: 'Porte du bureau', t: 'Cinq lettres. Va dans Serrure.' }]
          ],
          lock: { type: 'word', label: 'Mot caché', len: 5, a: 'VERRE' },
          hints: ['L’ardoise donne des paires de nombres : le vers, puis le mot.', 'Premier vers, deuxième mot : « vent », donc V. Deuxième vers, premier mot : « Elle », donc E.', 'Vent, Elle, Rose, Retrouve, Efface : VERRE.'],
          win: 'VERRE… Tout s’est donc joué au moment de servir le toast.'
        },
        {
          n: 'Le bureau du baron', bg: ['lambris', '#6b3550', '#38221e'],
          intro: 'Ils sont quatre à avoir approché le baron. Mettez vos indices en commun, éliminez, puis accusez. Attention, une erreur vous coûte deux minutes.',
          start: [d('Horaires de la soirée', '<p>Le somnifère a été versé <b>entre 21 h et 21 h 15</b>.</p><p>De 21 h à 21 h 20, <b>Lucrèce chantait</b> devant dix invités.</p>'), d('Constat d’Ondine', '<p>Le coupable a tenu la fiole et la carafe <b>avec ses deux mains</b> : on a retrouvé les deux empreintes.</p>')],
          props: [
            ['portrait', 230, 230, 1.15, { n: 'GASPARD', c: '#3f6fa5', h: '#c98d3a' }, { n: 'Gaspard, le neveu', t: 'Gaspard, le neveu. Endetté et charmant.' }],
            ['portrait', 480, 230, 1.15, { n: 'LUCRÈCE', c: '#a8324a', f: 1, h: '#1f1a1a' }, { n: 'Lucrèce, la cantatrice', t: 'Lucrèce, la cantatrice. Fâchée avec le baron depuis dix ans.' }],
            ['portrait', 730, 230, 1.15, { n: 'MOREL', c: '#4a5a52', m: 1, l: 1, h: '#6a6a6a' }, { n: 'Le docteur Morel', t: 'Le docteur Morel. Médecin de la famille.' }],
            ['portrait', 980, 230, 1.15, { n: 'HONORINE', c: '#2f3a4a', f: 1, h: '#8a8a8a' }, { n: 'Honorine, l’intendante', t: 'Honorine, l’intendante. Trente ans de maison.' }],
            ['cheminee', 1340, 740, 1.15, {}, { n: 'Cheminée', t: 'Un billet à moitié brûlé dans les cendres.', d: d('Billet de train', '<p>Voyageur : <b>Gaspard de Valombre</b></p><p>Arrivée en gare : <b>21 h 40</b></p><p>Composté par le contrôleur.</p>') }],
            ['table', 640, 770, 1.4, { papiers: 1 }, { n: 'Bureau', t: 'Une ordonnance sous les papiers.', d: d('Ordonnance', '<p>Patiente : <b>Honorine</b></p><p>Bras gauche dans le plâtre depuis lundi. Main immobilisée trois semaines.</p>') }],
            ['fauteuil', 250, 770, 1.1, { c: '#6b2436' }, { n: 'Fauteuil', t: 'Celui du baron. On l’entend ronfler dans la pièce d’à côté.' }]
          ],
          lock: { type: 'choice', label: 'Qui a endormi le baron ?', items: ['Gaspard', 'Lucrèce', 'Docteur Morel', 'Honorine'], a: '2', pen: 120 },
          hints: ['Procédez par élimination : qui ne pouvait pas être là entre 21 h et 21 h 15 ?', 'Lucrèce chantait, Gaspard était dans le train. Restent deux personnes, dont une n’a qu’une main valide.', 'Honorine a le bras dans le plâtre. C’est le docteur Morel.'],
          win: 'Le docteur blêmit. Le testament dépasse de sa sacoche.'
        }
      ]
    },
    {
      id: 'ixoa', n: 'Le cœur d’Ixoa', type: 'Aventure', min: 60, niv: 'Corsé', age: 'dès 14 ans', c: '#7ee0a2', guide: 'Professeure Reyes',
      pitch: 'Un temple s’est ouvert dans la jungle et se referme dans une heure et quart. Six épreuves vous séparent de l’idole.',
      fin: 'L’idole quitte son socle sans que rien ne s’écroule. Vous sortez au moment exact où la porte se referme.',
      rooms: [
        {
          n: 'Le campement', bg: ['jungle', '#6fae9b', '#3f6b43'],
          intro: 'Professeure Reyes, je vous reçois. L’équipe précédente a laissé une caisse cadenassée avec le matériel. Leur code dépend de ce qu’il y a dans le camp.',
          start: [d('Page de carnet, 12 mai', '<p>« Code de la caisse : le nombre de <b>lanternes</b>, puis de <b>tentes</b>, puis de <b>jarres</b>. Il suffit de compter autour de soi. »</p>')],
          props: [
            ['arbre', 90, 690, 1, {}, { n: 'Grand arbre', t: 'Un singe vous a pris un biscuit.' }],
            ['tente', 360, 660, .95, { c: '#e9a23b' }, { n: 'Tente orange', t: 'Une tente. Vide, sauf une page de carnet.', d: d('Page de carnet, 14 mai', '<p>« Mise à jour du code : <b>on ne compte plus les lanternes éteintes</b>. »</p>') }],
            ['tente', 1010, 640, .8, { c: '#c9553f' }, { n: 'Tente rouge', t: 'Une tente. Un ronflement ? Non, une grenouille.' }],
            ['tente', 1340, 670, .95, { c: '#4a8fa8' }, { n: 'Tente bleue', t: 'Une tente. Le sac de couchage est encore tiède.' }],
            ['lanterne', 210, 500, 1.2, { on: 1 }, { n: 'Lanterne', t: 'Allumée.' }],
            ['lanterne', 590, 460, 1.2, { on: 1 }, { n: 'Lanterne', t: 'Allumée.' }],
            ['lanterne', 800, 520, 1.2, { on: 0 }, { n: 'Lanterne', t: 'Éteinte. Plus d’huile.' }],
            ['lanterne', 1180, 470, 1.2, { on: 1 }, { n: 'Lanterne', t: 'Allumée.' }],
            ['lanterne', 1500, 510, 1.2, { on: 1 }, { n: 'Lanterne', t: 'Allumée.' }],
            ['jarre', 200, 800, .9, {}, { n: 'Jarre', t: 'De l’eau.' }],
            ['jarre', 560, 790, .9, { c: '#a8553a' }, { n: 'Jarre', t: 'Du sel.' }],
            ['jarre', 990, 810, .9, {}, { n: 'Jarre', t: 'Des insectes grillés. Ou pas grillés.' }],
            ['jarre', 1230, 830, .9, { c: '#a8553a' }, { n: 'Jarre', t: 'Fermée. Mieux vaut.' }],
            ['jarre', 1470, 810, .9, {}, { n: 'Jarre', t: 'De la farine de maïs.' }],
            ['caisse', 780, 810, 1.2, {}, { n: 'Caisse cadenassée', t: 'Trois chiffres. Va dans Serrure.' }]
          ],
          lock: { type: 'code', label: 'Caisse cadenassée', len: 3, a: '435' },
          hints: ['Partagez-vous l’écran et comptez tout, sans oublier les bords.', 'Il y a cinq lanternes, mais l’une d’elles est éteinte.', '4 lanternes allumées, 3 tentes, 5 jarres : 4 3 5.'],
          win: 'Cordes, torches, carte du temple. Vous voilà équipés.'
        },
        {
          n: 'La porte des animaux', bg: ['pierre', '#7a7a62', '#5a5444'],
          intro: 'Six signes gravés sur la porte. Il faut les presser dans l’ordre du récit sacré, chacun une fois. Le récit est en morceaux.',
          start: [d('Fragment du récit, 1', '<p>« <b>Le Soleil ouvre le monde, la Lune le referme.</b> »</p>'), d('Fragment du récit, 2', '<p>« <b>Le Serpent marche dans les pas du Jaguar</b>, juste derrière lui. »</p>')],
          props: [
            ['glyphes', 800, 210, 1.3, { g: ['poisson', 'lune', 'oiseau', 'soleil', 'serpent', 'jaguar'] }, { n: 'Signes gravés', t: 'Poisson, Lune, Oiseau, Soleil, Serpent, Jaguar. Dans le désordre.' }],
            ['statue', 250, 750, 1.4, {}, { n: 'Statue de gauche', t: 'Sous la mousse, un texte.', d: d('Fragment du récit, 3', '<p>« <b>L’Oiseau vient avant le Jaguar</b>, car il le prévient du danger. »</p>') }],
            ['porte', 800, 730, 1.15, { c: '#7f7c66' }, { n: 'Porte de pierre', t: 'Pressez les six signes dans Serrure.' }],
            ['statue', 1350, 750, 1.4, {}, { n: 'Statue de droite', t: 'Un texte est gravé dans son dos.', d: d('Fragment du récit, 4', '<p>« <b>Le Poisson nage tout contre la Lune.</b> »</p>') }],
            ['torche', 500, 460, 1.2, {}, { n: 'Torche', t: 'Elle brûle depuis… quand, exactement ?' }],
            ['torche', 1100, 460, 1.2, {}, { n: 'Torche', t: 'Elle s’incline quand vous parlez.' }]
          ],
          lock: { type: 'seq', label: 'Porte des animaux', len: 6, items: [['S', 'soleil'], ['L', 'lune'], ['E', 'serpent'], ['J', 'jaguar'], ['O', 'oiseau'], ['P', 'poisson']], pic: 'glyph', a: 'SOJEPL' },
          hints: ['Placez d’abord le premier et le dernier signe.', 'Le Poisson touche la Lune : il est donc cinquième. Restent trois signes au milieu.', 'Soleil, Oiseau, Jaguar, Serpent, Poisson, Lune.'],
          win: 'La pierre recule en grondant. L’air est froid.'
        },
        {
          n: 'La salle des dalles', bg: ['pierre', '#5f7276', '#4a4c48'],
          intro: 'Neuf dalles au sol. Il faut en enfoncer certaines, pas les autres. Vos deux calques semblent se contredire, et c’est peut-être voulu.',
          start: [d('Calque du matin', S.grille3([1, 2, 5, 7, 9])), d('Calque du soir', S.grille3([2, 3, 5, 6, 7]))],
          props: [
            ['ecrit', 800, 230, 1.2, { w: 780, h: 200, fond: '#6d6a55', s: 46, l: ['Deux ombres s’annulent.', 'Une ombre seule pèse.'] }, { n: 'Inscription', t: '« Deux ombres s’annulent. Une ombre seule pèse. »' }],
            ['torche', 260, 380, 1.3, {}, { n: 'Torche', t: 'Votre ombre a l’air plus grande que vous.' }],
            ['torche', 1340, 380, 1.3, {}, { n: 'Torche', t: 'De la suie sur le mur, en forme de main.' }],
            ['coffret', 330, 770, 1.4, {}, { n: 'Coffret', t: 'Il contient une tablette.', d: d('Tablette d’argile', '<p>« Pose le calque du matin <b>sur</b> le calque du soir. Les dalles sombres sont des ombres. »</p>') }],
            ['plateau', 800, 800, 1.4, {}, { n: 'Dalles', t: 'Neuf dalles, comme sur vos calques. Va dans Serrure.' }],
            ['jarre', 1260, 780, 1.3, {}, { n: 'Jarre', t: 'Elle est pleine de sable, et le sable coule. Ne traînez pas.' }]
          ],
          lock: { type: 'toggles', grid: 3, label: 'Dalles à enfoncer', items: ['1', '2', '3', '4', '5', '6', '7', '8', '9'], a: '0,2,5,8' },
          hints: ['Comparez vos deux calques dalle par dalle, en disant les numéros à voix haute.', 'Si une dalle est sombre sur les deux calques, elle s’annule. Gardez celles qui ne sont sombres que sur un seul.', 'Enfoncez 1, 3, 6 et 9.'],
          win: 'Quatre dalles, quatre coups sourds. Un escalier descend.'
        },
        {
          n: 'La galerie des stèles', bg: ['pierre', '#6e6a80', '#48454f'],
          intro: 'Trois stèles racontent la montée des eaux. Les Ixoans comptaient avec des traits et des points. La grille attend trois chiffres.',
          start: [d('Notes de Reyes', '<p>Numération d’Ixoa :</p><ul><li>un point vaut <b>1</b></li><li>un trait vaut <b>5</b></li></ul><p>On additionne tout.</p>')],
          props: [
            ['stele', 340, 730, 1.35, { v: 8 }, { n: 'Première stèle', t: 'Un trait et trois points.' }],
            ['stele', 720, 730, 1.35, { v: 12 }, { n: 'Deuxième stèle', t: 'Deux traits et deux points.' }],
            ['stele', 1100, 730, 1.35, { v: 17 }, { n: 'Troisième stèle', t: 'Trois traits et deux points.' }],
            ['torche', 530, 300, 1.2, {}, { n: 'Torche', t: 'Elle vacille : il y a un courant d’air derrière la grille.' }],
            ['jarre', 540, 810, 1.1, {}, { n: 'Jarre fêlée', t: 'Un message gravé sur un tesson.', d: d('Tesson gravé', '<p>« À chaque crue, note seulement <b>de combien l’eau est montée depuis la stèle d’avant</b>. »</p>') }],
            ['coffret', 910, 810, 1, {}, { n: 'Coffret', t: 'Un deuxième message.', d: d('Couvercle du coffret', '<p>« Avant la première stèle, <b>le bassin était vide</b>. »</p>') }],
            ['porte', 1420, 730, 1.15, { c: '#74725e' }, { n: 'Grille', t: 'Trois chiffres. Va dans Serrure.' }]
          ],
          lock: { type: 'code', label: 'Grille de la galerie', len: 3, a: '845' },
          hints: ['Convertissez d’abord chaque stèle en nombre.', 'Les stèles valent 8, 12 et 17. Mais on veut la hausse entre deux stèles.', '8, puis 12 − 8 = 4, puis 17 − 12 = 5 : le code est 8 4 5.'],
          win: 'La grille remonte. Vous entendez de l’eau, très loin en dessous.'
        },
        {
          n: 'La chambre du roi', bg: ['pierre', '#8a6a4a', '#544234'],
          intro: 'Le nom secret du dernier roi est gravé au mur, mais le scribe l’a brouillé. Il faut retrouver sa règle.',
          start: [d('Règle du scribe', '<p>« J’ai avancé chaque lettre du nom, <b>d’autant de rangs qu’il y a de têtes de serpent sur le trône</b>. »</p>')],
          props: [
            ['ecrit', 800, 170, 1.2, { w: 640, h: 170, fond: '#5e4a35', s: 110, f: '#ffe08a', l: ['R U D J H'] }, { n: 'Nom gravé', t: 'R, U, D, J, H.' }],
            ['trone', 800, 760, 1.25, {}, { n: 'Trône', t: 'Des serpents verts dépassent du dossier.' }],
            ['coffret', 420, 790, 1.4, {}, { n: 'Coffre royal', t: 'Un ruban avec toutes les lettres.', d: d('Ruban des lettres', '<p class="ruban">A B C D E F G H I J K L M N O P Q R S T U V W X Y Z</p><p>« Pour retrouver le nom, <b>reviens en arrière</b>. »</p>') }],
            ['statue', 170, 760, 1.2, {}, { n: 'Garde de pierre', t: 'Il sourit. C’est pire.' }],
            ['torche', 1150, 420, 1.2, {}, { n: 'Torche', t: 'La flamme est verte par moments.' }],
            ['porte', 1420, 730, 1.1, { c: '#7f7c66' }, { n: 'Porte du sanctuaire', t: 'Cinq lettres. Va dans Serrure.' }]
          ],
          lock: { type: 'word', label: 'Nom du roi', len: 5, a: 'ORAGE' },
          hints: ['Comptez les têtes de serpent sur le trône, à l’écran.', 'Il y en a trois. Reculez donc chaque lettre de trois rangs : R devient O.', 'Le nom du roi est ORAGE.'],
          win: 'Le roi Orage. La dernière porte s’ouvre toute seule.'
        },
        {
          n: 'Le sanctuaire', bg: ['pierre', '#4f7a68', '#3f4a40'],
          intro: 'L’idole ! Si vous la prenez, le plateau remonte et tout s’écroule. Il faut mettre exactement son poids en pierres à la place.',
          start: [d('Poids de l’idole', '<p>« L’idole pèse autant que <b>deux jarres et trois coupes</b>. »</p>'), d('Première règle', '<p>« Prends <b>exactement trois pierres</b>. »</p>')],
          props: [
            ['idole', 800, 480, 1.25, {}, { n: 'Idole d’Ixoa', t: 'Elle brille même sans votre lampe.' }],
            ['torche', 500, 300, 1.2, {}, { n: 'Torche de gauche', t: 'Une plaque sous la torche.', d: d('Poids sacrés', '<p>Une jarre pèse <b>10</b>. Une coupe pèse <b>1</b>.</p>') }],
            ['torche', 1100, 300, 1.2, {}, { n: 'Torche de droite', t: 'Une autre plaque.', d: d('Seconde règle', '<p>« <b>Jamais deux pierres de la même couleur.</b> »</p>') }],
            ['pierre', 160, 780, 1.25, { n: 3, c: '#b8453a' }, { n: 'Pierre 3', t: 'Rouge. Poids 3.' }],
            ['pierre', 370, 800, 1.25, { n: 5, c: '#3a6ea5' }, { n: 'Pierre 5', t: 'Bleue. Poids 5.' }],
            ['pierre', 580, 810, 1.25, { n: 6, c: '#b8453a' }, { n: 'Pierre 6', t: 'Rouge. Poids 6.' }],
            ['pierre', 790, 815, 1.25, { n: 8, c: '#3a6ea5' }, { n: 'Pierre 8', t: 'Bleue. Poids 8.' }],
            ['pierre', 1000, 810, 1.25, { n: 9, c: '#3a6ea5' }, { n: 'Pierre 9', t: 'Bleue. Poids 9.' }],
            ['pierre', 1210, 800, 1.25, { n: 11, c: '#8a6a2a' }, { n: 'Pierre 11', t: 'Ocre. Poids 11.' }],
            ['pierre', 1430, 780, 1.25, { n: 14, c: '#8a6a2a' }, { n: 'Pierre 14', t: 'Ocre. Poids 14.' }]
          ],
          lock: { type: 'toggles', label: 'Pierres à poser', items: ['3', '5', '6', '8', '9', '11', '14'], a: '0,4,5', pen: 60 },
          hints: ['Calculez d’abord le poids de l’idole : deux fois 10, plus trois fois 1.', 'Il faut 23 avec trois pierres. Trois combinaisons marchent, mais une seule a trois couleurs différentes.', 'Posez 3 (rouge), 9 (bleue) et 11 (ocre).'],
          win: 'Le plateau tremble… et se stabilise.'
        }
      ]
    }
  ];

  window.LOCKS = {
    norm: v => String(v).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim(),
    ok(l, v) {
      if (l.type !== 'path') return this.norm(v) === l.a;
      let c = l.from.charCodeAt(0) - 65, r = +l.from[1];
      for (const m of String(v)) {
        c += m === 'D' ? 1 : m === 'G' ? -1 : 0; r += m === 'B' ? 1 : m === 'H' ? -1 : 0;
        if (c < 0 || r < 1 || c >= l.cols || r > l.rows || l.mines.includes(String.fromCharCode(65 + c) + r)) return false;
      }
      return String.fromCharCode(65 + c) + r === l.to;
    }
  };
})();
