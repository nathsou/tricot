// Motifs dessinés de haut en bas ("#" = fil de contraste), relevés sur les photos
// des tricots réalisés sur les machines de la maison.
(function () {
  const parse = rows => rows.map(r => [...r].map(c => (c === '#' ? 1 : 0)));
  // Répète un motif horizontalement jusqu'à 24 mailles.
  const tile = rows => rows.map(r => r.repeat(24 / r.length));
  const pad = (rows, w) => rows.map(r => {
    const l = Math.floor((w - r.length) / 2);
    return '.'.repeat(l) + r + '.'.repeat(w - r.length - l);
  });

  // Le grand flocon du pull (17 mailles) et son petit voisin (7 mailles), relevés sur la photo.
  const flocons = [
    '#...###...###...#.......',
    '....####.####...........',
    '########.########...#...',
    '.#######.#######...###..',
    '..####.#.#.####..#.###.#',
    '#..####.#.####..###.#.##',
    '.......###.......###.###',
    '#..####.#.####..###.#.##',
    '..####.#.#.####..#.###.#',
    '.#######.#######...###..',
    '########.########...#...',
    '....####.####...........',
    '#...###...###...#.......',
  ];

  // Les sapins verts du pull : trois étages, 11 mailles à la base, un tronc ; deux par carte.
  const sapins = tile([
    '.....#......',
    '....###.....',
    '...#####....',
    '..#######...',
    '...#####....',
    '..#######...',
    '.#########..',
    '..#######...',
    '.#########..',
    '###########.',
    '.....#......',
    '.....#......',
  ]);

  // Les rennes du pull, deux par carte, face à face sous une neige de points.
  const rennes = [
    '..#..#...#...#...#..#..#',
    '#.....#...#.##..##..#.#.',
    '......##.##.##.##......#',
    '..#.....#...###.#...#..#',
    '........##....#....###..',
    '.......###...##.#..#.#..',
    '.......#.#...#.#....#..#',
    '#......####.####......##',
    '.......##.....##......#.',
    '.....####.....###......#',
    '.######.##...##.######..',
    '########.#...#.########.',
    '###.####.#...#.########.',
    '####.###.#...#.###.####.',
    '####.#####...#####.###..',
    '.#...###......##....##..',
    '.#.....#.......#.....#..',
    '.#.....#.......#.....#..',
    '.#.....#.......#.....###',
  ];

  // Lulu, le dragon en peluche, tel qu'il est tricoté sur l'écharpe : relevé maille par maille sur la photo
  // (19 mailles sur 26 rangs, répétée toutes les 24). Cornes, oreilles en cœur, grands yeux, museau et ventre.
  // Sur le bonnet rouge, c'est le même dessin, chaque maille tricotée deux fois côte à côte.
  const lulu = pad([
    '........###........',
    '..#.....###.....#..',
    '.###..#######..###.',
    '#..######.######..#',
    '....##...#...##....',
    '.####.........####.',
    '.##.............##.',
    '.#...............#.',
    '##..###.....###..##',
    '#..##.##...##.##..#',
    '#.#.##.##.##.##.#.#',
    '#.#.###.#.#.###.#.#',
    '#.#.###.#.#.###.#.#',
    '#.#.###.#.#.###.#.#',
    '#.#.###.#.#.###.#.#',
    '#.#.###.#.#.###.#.#',
    '#.#.#####.#####.#.#',
    '#......#####......#',
    '.##.###.....###.##.',
    '.##.#...#.#...#.##.',
    '.#.#...........#.#.',
    '.###.##.....##.###.',
    '..##..#.###.#..##..',
    '...#..#.....#..#...',
    '...##..#...#..##...',
    '.....##.###.##.....',
  ], 24);

  // Petites frises. Trop petites sur les photos pour une lecture maille par maille :
  // reconstituées d'après leur dessin d'ensemble.
  const losanges = tile(['..#...', '.#.#..', '#.#.#.', '.#.#..', '..#...']);
  const treillis = tile(['#...#.', '.#.#..', '..#..#', '.#.#..', '#...#.']);
  const frise = tile([
    '............',
    '.....##.....',
    '#...#..#...#',
    '##.#....#.##',
    '#.#..##..#.#',
    '##...##...##',
    '#...####...#',
    '.....##.....',
  ]);
  // Les sapins de l'écharpe, relevés sur la photo (12 mailles).
  const sapinsEch = tile([
    '.....###....',
    '.....###....',
    '....#####...',
    '...#######..',
    '....#####...',
    '...#######..',
    '..#########.',
    '...#######..',
    '...#######..',
    '...#######..',
    '..#########.',
    '.###..#..###',
  ]);
  // La bande d'étoiles de l'écharpe, relevée sur la photo : deux étoiles de 21 mailles et un petit motif
  // de 5 mailles entre elles, soit 47 mailles, toute la largeur de l'écharpe.
  const etoiles = [
    '.#...##.......##...#.#...#.#...##.......##...#.',
    '.....##.......##...............##.......##.....',
    '.....###.....###...............###.....###.....',
    '.....####...####...............####...####.....',
    '.....#####.#####...............#####.#####.....',
    '.....#####.#####...............#####.#####.....',
    '..####.###.###.####...#.#...####.###.###.####..',
    '..########.########...###...########.########..',
    '..######.#.#.######...###...######.#.#.######..',
    '...###############....###....###############...',
    '....#############....#.#.#....#############....',
    '.#..#...#####...#..#.#...#.#..#...#####...#..#.',
    '.#..#...#####...#..#.#...#.#..#...#####...#..#.',
    '....#############....#.#.#....#############....',
    '...###############....###....###############...',
    '..######.#.#.######...###...######.#.#.######..',
    '..########.########...###...########.########..',
    '..####.###.###.####...#.#...####.###.###.####..',
    '.....#####.#####...............#####.#####.....',
    '.....#####.#####...............#####.#####.....',
    '.....####...####...............####...####.....',
    '.....###.....###...............###.....###.....',
    '.....##.......##...............##.......##.....',
    '.#...##.......##...#.#...#.#...##.......##...#.',
  ];
  const rayure = ['#'.repeat(24), '#'.repeat(24)];
  const vide = n => Array(n).fill('.'.repeat(24));
  const MOTIFS = {
    flocons: { nom: 'Flocons', rows: flocons },
    sapins: { nom: 'Sapins', rows: sapins },
    rennes: { nom: 'Rennes', rows: rennes },
    lulu: { nom: 'Lulu', rows: lulu },
  };
  for (const k in MOTIFS) MOTIFS[k].grid = parse(MOTIFS[k].rows);

  // Les deux tricots, bande par bande, du bas (premier rang tricoté) vers le haut.
  const band = (rows, c) => ({ rows, c });
  const PROJETS = {
    pull: {
      // Du bas vers le haut, dans l'ordre de la photo.
      fond: '#2b5fb4', largeur: 48,
      bandes: [
        band(vide(2), '#f4f4ef'),
        band(sapins, '#2f9a49'), band(rayure, '#f4f4ef'), band(losanges, '#0f2153'), band(rayure, '#f4f4ef'), band(rennes, '#f4f4ef'), band(rayure, '#f4f4ef'), band(vide(1), '#f4f4ef'), band(flocons, '#0f2153'), band(vide(1), '#f4f4ef'), band(rayure, '#f4f4ef'), band(treillis, '#0f2153'), band(rayure, '#f4f4ef'),
        band(sapins, '#2f9a49'), band(rayure, '#f4f4ef'), band(losanges, '#0f2153'), band(rayure, '#f4f4ef'), band(rennes, '#f4f4ef'), band(rayure, '#f4f4ef'), band(vide(1), '#f4f4ef'), band(flocons, '#0f2153'), band(vide(1), '#f4f4ef'), band(rayure, '#f4f4ef'), band(treillis, '#0f2153'), band(rayure, '#f4f4ef'),
        band(sapins, '#2f9a49'),
      ],
    },
    echarpe: {
      fond: '#1e3c35', largeur: 47,
      bandes: [
        band(etoiles, '#ece6d6'), band(rayure, '#ece6d6'), band(frise, '#ece6d6'), band(rayure, '#ece6d6'), band(sapinsEch, '#ece6d6'),
        band(rayure, '#ece6d6'), band(losanges, '#ece6d6'), band(rayure, '#ece6d6'), band(vide(1), '#ece6d6'), band(lulu, '#ece6d6'),
        band(vide(1), '#ece6d6'), band(rayure, '#ece6d6'), band(etoiles, '#ece6d6'),
      ],
    },
  };
  // Le bonnet gris : Lulu en rouge, en largeur doublée, au-dessus d'un bord rouge.
  const double = rows => rows.map(r => [...r].map(c => c + c).join(''));
  const plein = n => Array(n).fill('#'.repeat(24));
  PROJETS.bonnet = {
    fond: '#bdb8ae', largeur: 48,
    bandes: [band(plein(4), '#d9302b'), band(vide(5), '#d9302b'), band(double(lulu), '#d9302b'), band(vide(6), '#d9302b')],
  };
  for (const p of Object.values(PROJETS)) {
    // Liste des rangs du bas vers le haut : chaque bande est lue de son dernier rang dessiné au premier.
    p.rangs = [];
    for (const b of p.bandes) parse(b.rows).reverse().forEach(r => p.rangs.push({ r, c: b.c }));
  }

  // Toutes les bandes, pour la bibliothèque de l'atelier de motifs.
  const BANDES = {
    flocons: { nom: 'Flocons du pull', rows: flocons }, sapins: { nom: 'Sapins du pull', rows: sapins },
    rennes: { nom: 'Rennes du pull', rows: rennes }, lulu: { nom: "Lulu de l'écharpe", rows: lulu },
    etoiles: { nom: "Étoiles de l'écharpe", rows: etoiles }, sapinsEch: { nom: "Sapins de l'écharpe", rows: sapinsEch },
    frise: { nom: "Frise de l'écharpe", rows: frise }, losanges: { nom: 'Petits losanges', rows: losanges },
    treillis: { nom: 'Treillis', rows: treillis },
  };
  const out = { MOTIFS, PROJETS, BANDES };
  if (typeof window !== 'undefined') window.TRICOT = out; else module.exports = out;
})();
