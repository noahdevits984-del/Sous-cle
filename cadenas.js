// Cadenas posés dans le décor : une boîte fermée par salle, qui contient un indice indispensable.
// Règles suivies : le code se déduit toujours de la salle, l'inscription dit quoi chercher,
// et un cadenas n'a jamais le même nombre de chiffres que la serrure principale de la salle.
// K(jeu, salle, objet qui porte le cadenas, { c couleur, a réponse, ins inscription, h aides, d contenu, + })
//   neuf : ajoute l'objet au décor ; start : remplace les documents de départ ; hot : change d'autres objets
(() => {
  const d = (t, h) => ({ t, h: h[0] === '<' ? h : `<p>${h}</p>` });
  const DIR = [['H', '↑ Haut'], ['B', '↓ Bas'], ['G', '← Gauche'], ['D', '→ Droite']];
  const touches = ['1', '2 ABC', '3 DEF', '4 GHI', '5 JKL', '6 MNO', '7 PQRS', '8 TUV', '9 WXYZ'];
  const K = (g, i, objet, o) => {
    const r = GAMES.find(x => x.id === g).rooms[i], de = n => { const p = r.props.find(p => p[5] && p[5].n === n); if (!p) throw new Error(g + i + n); return p[5]; };
    if (o.neuf) r.props.push([...o.neuf, { n: objet, t: '' }]);
    if (o.start) r.start = o.start.map(x => typeof x === 'number' ? r.start[x] : x);
    for (const [n, c] of Object.entries(o.hot || {})) { const h = de(n); Object.assign(h, c); for (const k of ['d', 'lo']) if (c[k] === null) delete h[k]; }
    if (o.livre) r.livre[0] = { n: 0, d: o.livre };
    const h = de(objet); h.d = o.d; if (o.t) h.t = o.t;
    h.cad = { type: o.type || 'roue', label: objet, len: o.a.length, a: o.a, items: o.items, rep: 1, c: o.c, ins: o.ins, hints: o.h, pen: 10, dy: o.dy };
  };

  // ---------- Le collier du Mirador
  K('mirador', 0, 'Boîte à maquillage', {
    neuf: ['coffret', 1195, 760, .95, { c: '#8c3a5a' }], c: '#f2c14e', a: '1244', ins: 'AMPOULES · COSTUMES · CASIERS',
    h: ['Il suffit de compter, dans l’ordre écrit sur la boîte. Commencez par le miroir.', '12 ampoules, 4 costumes, 4 casiers : 1 2 4 4.'],
    d: d('Mot plié', '« Tu oublies encore le code de la porte ? <b>Les casiers des artistes, dans leur ordre de passage.</b> »'),
    hot: { 'Portant à costumes': { d: null, t: 'Quatre costumes bien repassés.' }, 'Miroir de loge': { t: 'Du rouge à lèvres : « Bonne scène ! » Les ampoules du cadre sont toutes allumées.' } }
  });
  K('mirador', 1, 'Caisse du croupier', {
    neuf: ['coffret', 900, 800, .9, { c: '#2f5d8c' }], c: '#7fd1ff', a: '360', ins: 'TOTAL DES GAINS',
    h: ['Il faut la valeur de chaque jeton, et combien de jetons ont été gagnés.', '3 × 100, plus 2 × 25, plus 10 : 3 6 0.'],
    d: d('Règle du croupier', '« <b>Le trèfle ferme toujours la marche.</b> »'),
    hot: { 'Rideau rouge': { t: 'Une affichette est épinglée derrière.', d: d('Valeur des jetons', '<ul><li>Jeton blanc : <b>100</b></li><li>Jeton jaune : <b>25</b></li><li>Jeton bleu : <b>10</b></li></ul>') }, 'Table de roulette': { lo: d('Griffonné sur le tapis', 'Gains du soir : <b>3 blancs, 2 jaunes, 1 bleu</b>.') } }
  });
  K('mirador', 2, 'Bureau', {
    c: '#ff9ecb', a: '764', ins: 'TROIS LETTRES, TROIS CHIFFRES', t: 'Le tiroir est verrouillé.',
    h: ['Chaque lettre correspond à une touche de téléphone.', 'ROI : R est sur le 7, O sur le 6, I sur le 4.'],
    d: d('Mode d’emploi du coffre', 'Saisir l’heure sur <b>quatre chiffres, format 24 heures</b>.</p><p>Exemple : 3 h 05 de l’après-midi se tape 1505.'),
    hot: { 'Bureau': { lo: null }, 'Fauteuil': { t: 'Une carte entre les coussins.', d: d('Carte de Vauquelin', '« Mon tiroir ? Mon surnom au poker : <b>ROI</b>. Il suffit de le composer. »') }, 'Lampadaire': { t: 'Une notice de téléphone est pliée sous le pied.', d: d('Notice de téléphone', `<div class="tel9">${touches.map(t => `<span><b>${t[0]}</b>${t.slice(2) || '&nbsp;'}</span>`).join('')}</div>`) }, 'Tableau de famille': { lo: d('Signature du peintre', '« L’horloge du patron a toujours menti. »') } }
  });

  // ---------- Panique au pôle Nord
  K('noel', 0, 'Établi', {
    dy: 62,
    c: '#7fd1ff', a: '341', ins: 'CHAUSSETTES · CADEAUX · OURS', t: 'Le tiroir des lutins est fermé.',
    h: ['Compte ce qui est écrit sur le cadenas, dans l’ordre.', '3 chaussettes, 4 cadeaux, 1 ours : 3 4 1.'],
    d: d('Mémo de Pépin', 'Pour le code de la porte, j’ai collé <b>un chiffre sur chaque cadeau</b>. Malin, non ?'),
    start: [d('Petit mot', 'Pépin a caché son mémo dans le <b>tiroir de l’établi</b>.')]
  });
  K('noel', 1, 'Coffre à carottes', {
    neuf: ['coffret', 875, 875, .8, { c: '#c96a2b' }], c: '#ffb347', a: '2314', ins: 'CAROTTES, DE GAUCHE À DROITE',
    h: ['Regarde dans quel ordre les rennes sont rangés sur l’écran.', 'Flocon 2, Biscuit 3, Noisette 1, Tornade 4 : 2 3 1 4.'],
    d: d('Règle de l’étable', 'L’écharpe <b>rouge</b> se met <b>juste avant</b> l’écharpe <b>jaune</b>.'),
    start: [d('Mot du chef d’étable', 'La règle est en deux morceaux : un dans le <b>coffre à carottes</b>, un à l’<b>encre magique</b> sur le mur.')],
    hot: { 'Botte de foin': { t: 'Une liste est cachée dans le foin !', d: d('Repas du soir', '<ul><li>Tornade : <b>4</b> carottes</li><li>Flocon : <b>2</b> carottes</li><li>Noisette : <b>1</b> carotte</li><li>Biscuit : <b>3</b> carottes</li></ul>') } }
  });
  K('noel', 2, 'Caisse de bonnets', {
    c: '#9be88f', a: '285', ins: 'ROUGE · BLEU · VERT', t: 'Caisse fermée. De l’encre magique brille sur le mur juste au-dessus.',
    h: ['Il y a une liste de bonnets quelque part. Attention à l’ordre des couleurs !', 'Rouge 2, bleu 8, vert 5 : 2 8 5.'],
    d: d('Devinette, suite', '« Je suis blanche et froide, et on fait de moi des <b>bonshommes</b>. »'),
    hot: { 'Traîneau': { t: 'Une liste est posée sur le siège.', d: d('Bonnets à livrer', '<ul><li>Bonnets verts : <b>5</b></li><li>Bonnets rouges : <b>2</b></li><li>Bonnets bleus : <b>8</b></li></ul>') } }
  });

  // ---------- Abysse 7
  K('abysse', 0, 'Boîte à outils', {
    c: '#ffd166', a: '135', ins: 'PROFONDEUR FINALE', t: 'Fermée à clé, évidemment.',
    h: ['Quelqu’un a noté la plongée. Refaites-la étape par étape.', '120 + 45 − 30 = 135.'],
    d: d('Consigne n° 2', 'Quand l’<b>air</b> tourne, la <b>pompe</b> doit tourner aussi.'),
    livre: d('Mémo du mécano', 'La batterie ne ment jamais : trop de circuits, et tout saute.'),
    hot: { 'Scaphandre': { t: 'Une ardoise pend à la ceinture. Et une consigne a été peinte sous le tableau électrique.', d: d('Ardoise de plongée', 'Descente à <b>120 m</b>.<br>Puis <b>45 m</b> plus bas.<br>Puis remontée de <b>30 m</b>. Posés.') } }
  });
  K('abysse', 1, 'Caisse de rations', {
    c: '#9be88f', a: '4896', ins: 'LES DEUX NOMBRES SUIVANTS', t: 'Des haricots, et un cadenas pour les protéger.',
    h: ['Regardez comment on passe d’un signal au suivant.', 'Chaque nombre double : après 24 viennent 48 et 96.'],
    d: { t: 'Alphabet morse, J à R', h: GAMES[2].rooms[1].livre[0].d.h },
    livre: d('Lire le morse', 'Un point est court, un trait est long. Chaque case de la bande contient <b>une lettre</b>.'),
    hot: { 'Poste radio': { t: 'Un relevé dépasse. Et la suite de l’alphabet était notée au mur, juste au-dessus.', d: d('Relevé des signaux', '<b>3 — 6 — 12 — 24 — ? — ?</b>') } }
  });
  K('abysse', 2, 'Boîte à outils', {
    c: '#ff9ecb', a: '5080', ins: 'BLEU − VERT · ROUGE + ROUGE', t: 'La clé de 12 est sûrement dedans.',
    h: ['Lisez les manomètres sur l’écran et faites les deux calculs.', '70 − 20 = 50, puis 40 + 40 = 80 : 5 0 8 0.'],
    d: d('Plaque des vannes', '<p><b>Un cran de vanne :</b></p><ul><li>Rouge : +10</li><li>Bleu : −10</li><li>Vert : +20</li></ul>'),
    hot: { 'Moteur principal': { t: 'La plaque des vannes a été dévissée et rangée quelque part.', lo: d('Gravure sur le carter', '« La vanne bleue est montée à l’envers : elle <b>baisse</b> la pression. »') } }
  });
  K('abysse', 3, 'Casier à cartes', {
    neuf: ['coffret', 250, 790, 1.15, { c: '#5a6b73' }], c: '#ffd166', a: '3116', ins: 'LE BON CAP',
    h: ['Il y a un mot à transformer en nombres. Le scaphandre n’est pas vide.', 'C = 3, A = 1, P = 16 : 3 1 1 6.'],
    d: null, hot: { 'Scaphandre': { t: 'Taille M. Un papier est roulé dans le gant.', d: d('Code du bord', 'A = 1, B = 2, C = 3… jusqu’à Z = 26.</p><p>Le casier s’ouvre avec le mot <b>CAP</b>.') } }
  });
  { const r = GAMES[2].rooms[3]; r.props.find(p => p[5] && p[5].n === 'Casier à cartes')[5].d = r.start[0]; r.start = [r.start[1]]; }

  // ---------- Le dernier toast de Valombre
  K('valombre', 0, 'Petit secrétaire', {
    neuf: ['coffret', 1050, 770, 1.15, { c: '#6b3a24' }], c: '#e6c36b', a: '2410', ins: 'LE SOIR DU DÎNER : JOUR, MOIS',
    h: ['L’invitation doit bien traîner quelque part dans l’entrée.', 'Vingt-quatre octobre : 2 4 1 0.'],
    d: d('Papier roulé', '« Le mot de la famille : <b>l’initiale de chaque aïeul, du plus ancien au plus jeune</b>. »'),
    hot: { 'Porte-parapluies': { t: 'Un carton d’invitation est tombé au fond.', d: d('Carton d’invitation', '« Le baron de Valombre vous attend à dîner le <b>vingt-quatre octobre</b>, à dix-neuf heures précises. »') } }
  });
  K('valombre', 1, 'Gramophone', {
    dy: 105,
    c: '#7fd1ff', a: '245', ins: 'DURÉE DE LA VALSE : MINUTES, SECONDES', t: 'Il joue à rebours, et le baron a laissé un signe sous la partition. Son socle est cadenassé.',
    h: ['La durée est notée en secondes. Le cadenas la veut en minutes et secondes.', '165 secondes = 2 minutes 45 : 2 4 5.'],
    d: null, hot: { 'Marine': { t: 'Une liste de disques est glissée dans le cadre.', d: d('Disques du baron', '<ul><li>Polka : 130 secondes</li><li>Valse : <b>165 secondes</b></li><li>Marche : 190 secondes</li></ul>') } }
  });
  { const r = GAMES[3].rooms[1]; r.props.find(p => p[5] && p[5].n === 'Gramophone')[5].d = r.start[0]; r.start = [d('Note d’Ondine', 'Les leçons de musique du baron sont en deux parties : une dans le <b>livre</b>, une dans le <b>gramophone</b>.')]; }
  K('valombre', 2, 'Cageot', {
    c: '#ffb347', a: '1915', ins: 'HEURE DE SORTIE DU FOUR', t: 'Des poireaux, et un cadenas sur des poireaux.',
    h: ['Ajoutez le temps de cuisson à l’heure de mise au four.', '17 h 50 plus 1 h 25 = 19 h 15 : 1 9 1 5.'],
    d: d('Étiquette', 'Un pot <b>rouge</b> pèse <b>2</b>.'),
    start: [d('Mot de la cuisinière', '« J’ai rangé l’étiquette des poids dans le <b>cageot</b>. Pas touche. »')],
    hot: { 'Fourneau': { t: 'Une fiche de cuisson. Et l’ordre du code du placard est noté sur le placard, à l’encre invisible.', d: d('Fiche de cuisson', 'Rôti du baron.<br>Mis au four à <b>17 h 50</b>.<br>Cuisson : <b>1 h 25</b>.') } }
  });
  K('valombre', 3, 'Globe', {
    c: '#ff9ecb', a: '247', ins: 'EN CHIFFRES, PAS EN LETTRES', t: 'Il s’ouvre en deux, mais un cadenas le bloque.',
    h: ['Le marque-page donne un numéro de tome écrit à l’ancienne.', 'CCXLVII : 200 + 40 + 7 = 247.'],
    d: d('Méthode du baron, 2', '« De chaque mot, <b>ne garde que l’initiale</b>. »'),
    hot: { 'Fauteuil de lecture': { t: 'Un marque-page est resté dans un livre.', d: d('Marque-page', '« Ma cachette : tome <b>CCXLVII</b>. »') }, 'Rayonnage de gauche': { t: 'Des poèmes, et une fiche de classement.', d: d('Fiche de classement', '<p>I = 1, V = 5, X = 10, L = 50, C = 100</p><p>Un petit placé <b>avant</b> un grand se retire : XL = 40.</p>') } }
  });
  K('valombre', 4, 'Bureau', {
    c: '#7fd1ff', a: '3275', ins: 'CHAMBRES, PAR ORDRE ALPHABÉTIQUE', t: 'Le tiroir du baron est cadenassé.',
    h: ['Trouvez la chambre de chacun, puis classez les quatre noms.', 'Gaspard 3, Honorine 2, Lucrèce 7, Morel 5 : 3 2 7 5.'],
    d: d('Ordonnance', 'Patiente : <b>Honorine</b>.</p><p>Bras gauche dans le plâtre depuis lundi. Main immobilisée trois semaines.'),
    hot: { 'Bureau': { lo: d('Poussière sur la poignée', 'Une fine poudre blanche. On dirait du <b>plâtre</b>.') }, 'Fauteuil': { t: 'Celui du baron. Un plan de table est resté dessus.', d: d('Plan des chambres', '<ul><li>Morel : chambre <b>5</b></li><li>Lucrèce : chambre <b>7</b></li><li>Gaspard : chambre <b>3</b></li><li>Honorine : chambre <b>2</b></li></ul>') } }
  });

  // ---------- Le cœur d'Ixoa
  K('ixoa', 0, 'Malle de l’équipe', {
    neuf: ['coffret', 385, 860, 1, { c: '#6b5a3a' }], c: '#ffd166', a: '2125', ins: 'NOMBRE DE PAS JUSQU’AU TEMPLE',
    h: ['Le trajet se fait en deux étapes. Fouillez les tentes.', '1250 + 875 = 2125.'],
    d: d('Page de carnet, 12 mai', '« Code de la caisse : le nombre de <b>lanternes</b>, puis de <b>tentes</b>, puis de <b>jarres</b>. »'),
    start: [d('Radio de l’équipe', 'Le carnet est dans la <b>malle</b>. Sans lui, impossible d’ouvrir la caisse.')],
    hot: { 'Tente rouge': { t: 'Un relevé de marche, et une grenouille qui ronfle.', d: d('Relevé de marche', 'Du camp à la rivière : <b>1250 pas</b>.<br>De la rivière au temple : <b>875 pas</b>.') } }
  });
  K('ixoa', 1, 'Coffre aux offrandes', {
    neuf: ['coffret', 1080, 800, 1, { c: '#7a5a3a' }], c: '#ff9ecb', a: '547', ins: 'OISEAU · SOLEIL · POISSON',
    h: ['Commencez par le Jaguar, puis remplacez de proche en proche.', 'Jaguar 2, Soleil 4, Oiseau 5, Poisson 7 : 5 4 7.'],
    d: d('Fragment du récit, 1', '« <b>Le Soleil ouvre le monde, la Lune le referme.</b> »'),
    start: [d('Note de Reyes', 'Le récit sacré est en <b>quatre fragments</b>, tous dans cette salle.')],
    hot: { 'Statue de droite': { t: 'Une table gravée. Dessous : « Il manque un vers, écrit à l’encre de lune sous les signes. »', d: d('Valeur des signes', '<ul><li>Jaguar = <b>2</b></li><li>Soleil = Jaguar + Jaguar</li><li>Oiseau = Soleil + 1</li><li>Poisson = Oiseau + Jaguar</li></ul>') } }
  });
  K('ixoa', 2, 'Coffret', {
    type: 'seq', items: DIR, c: '#9be88f', a: 'HHDBG', ins: 'LES PAS DU GARDIEN (le nord est en haut)', t: 'Un cadenas à flèches, pas à chiffres.',
    h: ['Suivez la marche du gardien, une flèche par pas.', 'Haut, haut, droite, bas, gauche.'],
    d: d('Tablette d’argile', '« Pose le calque du matin <b>sur</b> le calque du soir. Les dalles sombres sont des ombres. »'),
    hot: { 'Coffret': { lo: null }, 'Jarre': { t: 'Pleine de sable. Un texte est gravé sur le col.', d: d('Ronde du gardien', '« Deux pas vers le <b>nord</b>, un vers l’<b>est</b>, un vers le <b>sud</b>, un vers l’<b>ouest</b>. »') }, 'Torche': { lo: d('Suie sur le mur', 'Une main a tracé : « La dalle <b>9</b> s’enfonce. »') } }
  });
  K('ixoa', 3, 'Coffret', {
    c: '#7fd1ff', a: '3561', ins: 'LIS LE TESSON', t: 'Quelqu’un a écrit au-dessus de la première stèle. Et ce coffret est cadenassé.',
    h: ['Le tesson utilise les chiffres d’Ixoa. Le livre à indices sait les lire.', 'Trois points = 3, un trait = 5, un trait et un point = 6, un point = 1.'],
    d: d('Parchemin des crues', '« À chaque crue, note seulement <b>de combien l’eau est montée depuis la stèle d’avant</b>. »'),
    hot: { 'Jarre fêlée': { t: 'Un tesson gravé est tombé à côté.', d: d('Tesson gravé', '<div class="ixoa"><span>● ● ●</span><span>▬▬</span><span>▬▬<br>●</span><span>●</span></div>') } }
  });
  K('ixoa', 4, 'Coffre royal', {
    c: '#ffd166', a: '128', ins: 'ANNÉES DE RÈGNE, EN TOUT', t: 'Un médaillon est incrusté dans le couvercle.',
    h: ['Trouvez la durée de chaque règne avant d’additionner.', '28 + 56 + 44 = 128.'],
    d: d('Règle du scribe', '« J’ai avancé chaque lettre du nom, <b>d’autant de rangs qu’il y a de têtes de serpent sur le trône</b>. »'),
    start: [d('Note de Reyes', 'Le scribe a sûrement enfermé sa règle dans le <b>coffre royal</b>.')],
    hot: { 'Garde de pierre': { t: 'Une chronique est gravée sur son bouclier.', d: d('Les trois règnes', 'Le premier roi régna <b>28 ans</b>.<br>Le deuxième, <b>deux fois plus</b>.<br>Le troisième, <b>12 ans de moins que le deuxième</b>.') } }
  });
  K('ixoa', 5, 'Coffre du gardien', {
    neuf: ['coffret', 270, 640, 1, { c: '#7a5a3a' }], type: 'seq', items: [['R', 'Rouge', '#b8453a'], ['B', 'Bleu', '#3a6ea5'], ['O', 'Ocre', '#8a6a2a']], c: '#ffffff', a: 'RBOR', ins: '3 · 8 · 11 · 6', t: 'Un cadenas à couleurs.',
    h: ['Ces quatre nombres sont écrits quelque part dans la salle, sur des objets colorés.', 'Rouge, bleu, ocre, rouge.'],
    d: d('Poids de l’idole', '« L’idole pèse autant que <b>deux jarres et trois coupes</b>. »'),
    start: [d('Dernier message de Reyes', 'Avant de toucher l’idole, trouvez son poids. Le <b>gardien</b> le connaissait.')]
  });

  Object.assign(GAMES[0], { min: 20 }); Object.assign(GAMES[1], { min: 25 }); Object.assign(GAMES[2], { min: 40 }); Object.assign(GAMES[3], { min: 55 }); Object.assign(GAMES[4], { min: 75 });
})();
