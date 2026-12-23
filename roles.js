// Rôles des joueurs, et ce que chaque rôle est seul à voir dans chaque salle.
// uv : écritures visibles seulement sous la lampe UV [texte, x, y, taille]
// livre : pages du livre [nombre d'objets que l'équipe doit avoir fouillés, titre, texte]
// hot : change un objet du décor ; lo = détail que seule la loupe permet de lire
(() => {
  window.ROLES = {
    uv: ['Lampe UV', 'Ta lampe passe en violet et révèle des écritures que personne d’autre ne peut faire apparaître.'],
    livre: ['Livre à indices', 'Tes pages se débloquent au fur et à mesure que l’équipe fouille la salle.'],
    loupe: ['Loupe', 'Tu lis les détails minuscules. Quand un objet en cache un, il faut que ce soit toi qui le fouilles.'],
    radio: ['Talkie', 'Si l’équipe piétine, tu reçois un message privé qui met sur la voie, gratuitement.'],
    crochet: ['Crochetage', 'Une fois par salle, tu testes une réponse sans perdre de temps et tu sais ce qui est juste.'],
    montre: ['Montre', 'Une fois par salle, tu gèles le chrono pendant une minute.']
  };
  const d = (t, h) => ({ t, h: `<p>${h}</p>` });
  const R = (g, i, o) => {
    const r = GAMES.find(x => x.id === g).rooms[i];
    if (o.start) r.start = o.start.map(x => typeof x === 'number' ? r.start[x] : x);
    r.uv = o.uv; r.livre = o.livre.map(([n, t, h]) => ({ n, d: typeof h === 'object' ? { t, h: h.h } : d(t, h) }));
    for (const [n, c] of Object.entries(o.hot || {})) { const p = r.props.find(p => p[5] && p[5].n === n); if (!p) throw new Error(n); Object.assign(p[5], c); if (c.d === null) delete p[5].d; }
  };
  const doc = (g, i, k) => { const r = GAMES.find(x => x.id === g).rooms[i]; return typeof k === 'number' ? r.start[k] : r.props.find(p => p[5] && p[5].n === k)[5].d; };

  R('mirador', 0, {
    start: [], uv: [['Magicien', 550, 365, 38], ['Jongleur', 698, 325, 38], ['Barman', 846, 365, 38], ['Chanteuse', 994, 325, 38]],
    livre: [[0, 'Programme de la soirée', doc('mirador', 0, 0)], [4, 'Note de Zoé', 'Le barman n’est pas un artiste. Son casier ne compte pas.']],
    hot: { 'Affiche': { d: null, t: 'Au dos : « Le nom de chacun est au-dessus de son casier, à l’encre invisible. »' }, 'Miroir de loge': { lo: d('Gravure sur le cadre', '« Le code commence par un <b>9</b>. »') } }
  });
  R('mirador', 1, {
    uv: [['Le pique suit le carreau comme son ombre', 590, 150, 36]],
    livre: [[0, 'Règle de la maison', 'Quatre symboles, chacun une seule fois. Les croupiers ne mentent jamais.'], [3, 'Souvenir de croupier', 'La machine s’ouvre toujours sur un symbole <b>rouge</b>.']],
    hot: { 'Tableau du pique': { d: null, t: 'Quelqu’un a écrit quelque chose au-dessus, à l’encre invisible.' }, 'Table de roulette': { d: null, t: 'La bille s’est arrêtée sur le noir.', lo: doc('mirador', 1, 'Table de roulette') } }
  });
  R('mirador', 2, {
    uv: [['Cette horloge se lit dans un miroir', 640, 460, 38]],
    livre: [[0, 'Portrait de Vauquelin', 'Vaniteux, superstitieux. Il ne joue aux cartes qu’<b>après 22 heures</b>.'], [3, 'Astuce d’horloger', 'Photographiez l’horloge et retournez l’image : elle dira la vérité.']],
    hot: { 'Tableau de famille': { d: null, t: 'Rien derrière. Mais le mur sous l’horloge a une tache étrange.' }, 'Bureau': { d: null, t: 'Des papiers bien rangés.', lo: doc('mirador', 2, 'Bureau') } }
  });

  R('noel', 0, {
    uv: [['Du plus petit au plus grand !', 760, 350, 46]],
    livre: [[0, 'Le livre de Pépin', 'Quatre cadeaux, quatre chiffres.'], [3, 'Encore Pépin', 'Le plus petit paquet est <b>rouge</b>.']],
    hot: { 'Sapin': { d: null, t: 'Une boule brille en violet : il y a de l’encre magique sur le mur !' }, 'Chaussettes': { lo: d('Étiquette minuscule', '« Le code finit par un <b>2</b>. »') } }
  });
  R('noel', 1, {
    start: [d('Mot du chef d’étable', 'La règle est en deux morceaux : un dans le <b>foin</b>, un à l’<b>encre magique</b> sur le mur.')],
    uv: [['Écharpe verte en premier', 520, 340, 42], ['Écharpe bleue en dernier', 1090, 340, 42]],
    livre: [[0, 'Le livre des rennes', 'Un renne mal placé boude pendant une semaine.'], [3, 'Page des habitudes', '<b>Biscuit</b> part toujours en tête.']],
    hot: { 'Noisette': { lo: d('Médaille de Noisette', '« Je ferme la marche. »') } }
  });
  R('noel', 2, {
    uv: [['Première lettre : N', 1080, 560, 44]],
    livre: [[0, 'Le livre des mots magiques', 'On dit « <b>la</b> » devant ce mot.'], [3, 'Page suivante', 'La lettre <b>E</b> est là deux fois.']],
    hot: { 'Caisse de bonnets': { d: null, t: 'Des bonnets, et une tache d’encre magique qui mène au mur, juste au-dessus.' }, 'Sapin': { lo: d('Gravé sur l’étoile', '« Le mot finit par un <b>E</b>. »') } }
  });

  R('abysse', 0, {
    start: [0], uv: [['Radio ou lumière :', 800, 575, 40], ['toujours une des deux, jamais les deux', 800, 630, 36]],
    livre: [[0, 'Consigne n° 2', doc('abysse', 0, 1)], [3, 'Règle de sécurité', 'Un appareil cassé ne doit <b>jamais</b> être rallumé.']],
    hot: { 'Scaphandre': { d: null, t: 'Vide. Une consigne a été peinte sous le tableau électrique, mais on ne la voit plus.' }, 'Boîte à outils': { lo: d('Étiquette de réparation', '« <b>Sonar</b> et <b>chauffage</b> : hors service. »') } }
  });
  R('abysse', 1, {
    start: [0], uv: [['S  • • •     T  —     U  • • —     V  • • • —', 640, 385, 42]],
    livre: [[0, 'Alphabet morse, J à R', doc('abysse', 1, 1)], [3, 'Noms de code', 'Les mots de passe de Kerdal sont toujours des <b>animaux marins</b>.']],
    hot: { 'Poste radio': { d: null, t: 'Elle grésille. La suite de l’alphabet était notée au mur, juste au-dessus.' }, 'Caisse de rations': { lo: d('Dessin d’enfant', '« Sa corne est en fait une dent ! »') } }
  });
  R('abysse', 2, {
    start: [{ t: 'Pressions à atteindre', h: '<ul><li>Circuit rouge : <b>70</b></li><li>Circuit bleu : <i>effacé</i></li><li>Circuit vert : <b>80</b></li></ul>' }],
    uv: [['Bleu : viser 30', 760, 465, 44]],
    livre: [[0, 'Manuel des vannes', 'Une vanne se tourne de 0 à 9 crans. On règle les trois avant de valider.'], [3, 'Manuel, page 2', 'Le vert monte <b>deux fois plus vite</b> que le rouge. Le bleu, lui, <b>descend</b>.']],
    hot: { 'Moteur principal': { d: null, t: 'Une plaque est vissée sur le flanc.', lo: doc('abysse', 2, 'Moteur principal') } }
  });
  const croix = ['D4', 'D5', 'D2', 'F2', 'F3'].map(m => ['✕', 800 - 232.5 + (m.charCodeAt(0) - 64.5) * 77.5, 290 - 193.75 + (m[1] - .5) * 77.5, 64]);
  R('abysse', 3, {
    start: [0, d('Mot du navigateur', 'J’ai marqué les mines de l’<b>est</b> directement sur l’écran sonar, à l’encre spéciale.')], uv: croix,
    livre: [[0, 'Consigne de navigation', doc('abysse', 3, 'Pupitre')], [3, 'Ancien trajet', 'La dernière case avant la sortie est <b>E1</b>.']],
    hot: { 'Pupitre': { d: null, t: 'Des boutons, une tasse froide.', lo: d('Gravé sur la tasse', '« On est passés par <b>D3</b>, sains et saufs. »') } }
  });

  R('valombre', 0, {
    start: [0, { t: 'Arbre généalogique, bas', h: '<ul><li><b>Ursule</b>, née en 1840, fille de Gontran</li><li><b>Gontran</b>, fils de Rosalie</li><li><b>Edmond</b> : la date est derrière l’encre, sous son portrait</li></ul>' }],
    uv: [['né en 1866', 460, 425, 42]],
    livre: [[0, 'Histoire du manoir', 'Les Valombre placent toujours le fondateur en tête de liste.'], [3, 'Page des cadets', 'Le plus jeune des cinq porte des <b>lunettes</b>.']],
    hot: { 'Portrait d’Odilon': { lo: d('Plaque du cadre', '« Odilon, <b>premier du nom</b>. »') } }
  });
  R('valombre', 1, {
    start: [0], uv: [['◄  se joue de droite à gauche', 640, 445, 44]],
    livre: [[0, 'Leçon de solfège, 2', doc('valombre', 1, 1)], [3, 'Souvenir du baron', 'Il commençait toujours par la note <b>la plus grave</b>.']],
    hot: { 'Gramophone': { d: null, t: 'Il joue à rebours, comme le baron aimait. Il a laissé un signe sous la partition.' }, 'Piano': { lo: d('Touche usée', 'La dernière note de la mélodie est un <b>Sol</b>.') } }
  });
  R('valombre', 2, {
    uv: [['Vert', 1230, 330, 50], ['puis rouge', 1230, 470, 46], ['puis bleu', 1230, 610, 46]],
    livre: [[0, 'Carnet de cuisine', 'Une balance droite, c’est le même poids des deux côtés.'], [3, 'Carnet, page 2', 'Aucun pot ne pèse plus de <b>6</b>.']],
    hot: { 'Fourneau': { d: null, t: 'La cuisinière a noté l’ordre du code sur le placard, à l’encre invisible.' }, 'Lampe': { lo: d('Marque sur l’abat-jour', '« Le vert pèse <b>trois fois</b> le rouge. »') } }
  });
  R('valombre', 3, {
    uv: [['5·4', 905, 243, 50]],
    livre: [[0, 'Méthode du baron, 1', '« Le premier nombre donne <b>le vers</b>, le second donne <b>le mot</b> dans ce vers. »'], [3, 'Méthode du baron, 3', 'Le mot caché est un objet que l’on lève pour un toast.']],
    hot: { 'Globe': { d: d('Méthode du baron, 2', '« De chaque mot, <b>ne garde que l’initiale</b>. »') }, 'Ardoise': { t: '1·2   2·1   3·2   4·3, puis une paire effacée.' }, 'Rayonnage de droite': { lo: d('Titre sur la tranche', '« Le mot finit comme il a continué : par un <b>E</b>. »') } }
  });
  GAMES.find(g => g.id === 'valombre').rooms[3].props.find(p => p[0] === 'ardoise')[4].t = '1·2\u2003 2·1\u2003 3·2\u2003 4·3\u2003 \u2007\u2007\u2007';
  R('valombre', 4, {
    start: [d('Horaires de la soirée', 'Le somnifère a été versé <b>entre 21 h et 21 h 15</b>.')],
    uv: [['Empreintes sur la carafe :', 640, 490, 40], ['main gauche ET main droite', 640, 542, 40]],
    livre: [[0, 'Récit d’un invité', 'De 21 h à 21 h 20, <b>Lucrèce chantait</b> devant dix personnes.'], [3, 'Note d’Ondine', 'Le coupable a tenu la fiole d’une main et la carafe <b>de l’autre</b>.']],
    hot: { 'Bureau': { d: null, t: 'Des papiers en désordre.', lo: doc('valombre', 4, 'Bureau') } }
  });

  R('ixoa', 0, {
    uv: [['Lanterne éteinte = on ne compte pas', 780, 640, 40]],
    livre: [[0, 'Guide de terrain', 'Comptez à plusieurs, chacun sa partie de l’écran.'], [4, 'Guide, page 2', 'Le camp a <b>trois</b> tentes.']],
    hot: { 'Tente orange': { d: null, t: 'Une tente. Un mot : « J’ai corrigé la règle du code, à l’encre invisible, près de la caisse. »' }, 'Tente bleue': { lo: d('Reçu minuscule', '« Livré au camp : <b>5 jarres</b>. »') } }
  });
  R('ixoa', 1, {
    start: [0], uv: [['Le Poisson nage tout contre la Lune', 800, 345, 40]],
    livre: [[0, 'Fragment du récit, 2', doc('ixoa', 1, 1)], [3, 'Commentaire de Reyes', 'Le Jaguar est exactement <b>troisième</b>.']],
    hot: { 'Statue de gauche': { d: null, t: 'La mousse cache un texte gravé très finement.', lo: doc('ixoa', 1, 'Statue de gauche') }, 'Statue de droite': { d: null, t: 'Gravé dans son dos : « Il manque un vers, écrit à l’encre de lune sous les signes. »' } }
  });
  R('ixoa', 2, {
    start: [0], uv: [['Ombres du soir :', 800, 560, 42], ['2 · 3 · 5 · 6 · 7', 800, 620, 52]],
    livre: [[0, 'Rituel des dalles', 'Le matin et le soir se posent <b>l’un sur l’autre</b>.'], [3, 'Rituel, page 2', 'Il faut enfoncer <b>quatre</b> dalles.']],
    hot: { 'Coffret': { d: null, t: 'Une tablette couverte de tout petits signes.', lo: doc('ixoa', 2, 'Coffret') } }
  });
  R('ixoa', 3, {
    start: [d('Consigne de Reyes', 'La grille veut <b>un chiffre par stèle</b>, de gauche à droite.')],
    uv: [['Avant elle : bassin vide', 340, 275, 38]],
    livre: [[0, 'Numération d’Ixoa', doc('ixoa', 3, 0)], [3, 'Exemple', 'Deux traits et un point : 5 + 5 + 1 = 11.']],
    hot: { 'Coffret': { d: null, t: 'Vide. Quelqu’un a écrit au-dessus de la première stèle.', lo: d('Rayure du couvercle', '« Le dernier chiffre est plus grand d’<b>un</b> que celui du milieu. »') } }
  });
  R('ixoa', 4, {
    uv: [['Pour lire le nom, reviens en arrière', 800, 305, 38]],
    livre: [[0, 'Ruban des lettres', { h: '<p class="ruban">A B C D E F G H I J K L M N O P Q R S T U V W X Y Z</p>' }], [3, 'Chronique du roi', 'Son nom commence par une <b>voyelle</b>.']],
    hot: { 'Coffre royal': { d: null, t: 'Un médaillon.', lo: d('Médaillon', '« Il portait le nom de ce qui <b>gronde dans le ciel</b>. »') } }
  });
  R('ixoa', 5, {
    start: [0], uv: [['Jamais deux pierres de la même couleur', 800, 635, 42]],
    livre: [[0, 'Poids sacrés', doc('ixoa', 5, 'Torche de gauche')], [4, 'Dernière page', 'La pierre <b>la plus légère</b> fait partie des trois.']],
    hot: { 'Torche de gauche': { d: d('Première règle', '« Prends <b>exactement trois pierres</b>. »'), t: 'Une plaque sous la torche.' }, 'Torche de droite': { d: null, t: 'La plaque a été arrachée. La règle est réécrite au-dessus des pierres, invisible.' }, 'Idole d’Ixoa': { lo: d('Socle', '« Une des pierres pèse <b>11</b>. »') } }
  });

  // Crochetage : ce qui est juste dans une réponse, sans donner la solution
  LOCKS.test = function (l, v) {
    v = this.norm(v);
    if (l.type === 'path') { let k = 0; for (let i = 1; i <= v.length; i++) { if (LOCKS.pas(l, v.slice(0, i))) k = i; else break; } return k === v.length ? `Les ${k} premiers coups sont sans danger.` : `Danger au coup ${k + 1}.`; }
    if (l.type === 'choice') return this.ok(l, v) ? 'Le coffre à preuves vibre : c’est la bonne personne.' : 'Cette personne est innocente.';
    if (l.type === 'toggles') { const a = l.a.split(','), c = v ? v.split(',') : []; return `${c.filter(x => a.includes(x)).length} bon(s) choix sur ${c.length} sélectionné(s). Il en faut ${a.length}.`; }
    const k = [...v].filter((c, i) => c === l.a[i]).length; return `${k} sur ${l.a.length} à la bonne place.`;
  };
  LOCKS.pas = (l, v) => { let c = l.from.charCodeAt(0) - 65, r = +l.from[1]; for (const m of v) { c += m === 'D' ? 1 : m === 'G' ? -1 : 0; r += m === 'B' ? 1 : m === 'H' ? -1 : 0; } return c >= 0 && r > 0 && c < l.cols && r <= l.rows && !l.mines.includes(String.fromCharCode(65 + c) + r); };
})();
