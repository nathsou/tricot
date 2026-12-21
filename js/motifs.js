// Motifs dessinés de haut en bas ("#" = fil de contraste), relevés maille par maille sur les photos
// des tricots réalisés sur les machines de la maison. Chaque motif tient sur 24 mailles, comme une carte.
(function () {
  const parse = rows => rows.map(r => [...r].map(c => (c === '#' ? 1 : 0)));

  // Les étoiles de Selbu à huit pétales et leur petite fleur (20 rangs). Le même dessin sert au pull et à l'écharpe.
  const etoiles = [
    '.###...............###..',
    '..##...#.......#...##...',
    '...#...##.....##...#....',
    '.......###...###........',
    '.......####.####........',
    '.......####.####........',
    '#..####.###.###.####..#.',
    '#...####.##.##.####...##',
    '#....####.#.#.####....##',
    '.###..####.#.####..###.#',
    '###.......###.......###.',
    '.###..####.#.####..###.#',
    '#....####.#.#.####....##',
    '#...####.##.##.####...##',
    '#..####.###.###.####..#.',
    '.......####.####........',
    '.......####.####........',
    '.......###...###........',
    '...#...##.....##...#....',
    '..##...#.......#...##...',
  ];

  // Le zigzag et ses petites croix (6 rangs).
  const zigzag = [
    '........#...........#...',
    '..#....#.#....#....#.#..',
    '.###..#...#..###..#...#.',
    '..#..#..#..#..#..#..#..#',
    '#...#..###..#...#..###..',
    '.###....#....###....#...',
  ];

  // Les sapins (12 mailles sur 12 rangs, deux par carte).
  const sapins = [
    '...........#...........#',
    '#.........###.........##',
    '##.......#####.......###',
    '###.....#######.....####',
    '#.........###.........##',
    '###.....#######.....####',
    '####...#########...#####',
    '##.......#####.......###',
    '###.....#######.....####',
    '####...#########...#####',
    '..###.###..#..###.###..#',
    '...........#...........#',
  ];

  // Les petits losanges (6 mailles sur 5 rangs, quatre par carte).
  const losanges = [
    '...#.....#.....#.....#..',
    '..#.#...#.#...#.#...#.#.',
    '.#.#.#.#.#.#.#.#.#.#.#.#',
    '..#.#...#.#...#.#...#.#.',
    '...#.....#.....#.....#..',
  ];

  // Les rennes du pull, face à face sous la neige (17 rangs). Le ventre des deux rennes n'est pas tout à fait
  // symétrique : c'est bien ainsi sur le pull.
  const rennes = [
    '..#..#...#...#...#..#..#',
    '#.....#...#.#...#.....#.',
    '......##.##.##.##......#',
    '..#.....#.....#.....#...',
    '.#.#..#.##...##.#..#.#..',
    '..#....#.#...#.#....#...',
    '.......####.####.......#',
    '#......##.....##......#.',
    '......###.....###......#',
    '.######.##...##.######..',
    '########.#...#.########.',
    '###.####.#...#.########.',
    '####.###.#...#.###.####.',
    '.###.####.....####.###..',
    '.#.....#.......#....##..',
    '.#.....#.......#.....#..',
    '.#.....#.......#.....#..',
  ];

  // Lulu, le dragon en peluche (19 mailles sur 24 rangs) : relevé sur l'écharpe, puis confirmé par le bonnet,
  // où chaque maille est tricotée deux fois côte à côte.
  const lulu = [
    '............#...........',
    '...........#.#..........',
    '.....#.....#.#.....#....',
    '....#.#..###.###..#.#...',
    '...#...##...#...##...#..',
    '....#..#.........#..#...',
    '.....##...........##....',
    '....#...............#...',
    '....#..###.....###..#...',
    '...#..#...#...#...#..#..',
    '...#.#.###.#.#.###.#.#..',
    '...#.#.#.#.#.#.#.#.#.#..',
    '...#.#.###.#.#.###.#.#..',
    '...#.#.###.#.#.###.#.#..',
    '...#.#.###.#.#.###.#.#..',
    '...#......#####......#..',
    '....##.###.....###.##...',
    '....##.#...#.#...#.##...',
    '....#.#...........#.#...',
    '.....##.##.....##.##....',
    '......#..#.###.#..#.....',
    '.......#.........#......',
    '........###...###.......',
    '...........###..........',
  ];

  const rayure = ['#'.repeat(24), '#'.repeat(24)];
  const vide = n => Array(n).fill('.'.repeat(24));
  const MOTIFS = {
    lulu: { nom: 'Lulu', rows: lulu },
    etoiles: { nom: 'Étoiles', rows: etoiles },
    rennes: { nom: 'Rennes', rows: rennes },
    sapins: { nom: 'Sapins', rows: sapins },
    zigzag: { nom: 'Zigzag', rows: zigzag },
    losanges: { nom: 'Losanges', rows: losanges },
  };
  for (const k in MOTIFS) MOTIFS[k].grid = parse(MOTIFS[k].rows);

  // Les tricots, bande par bande, du bas (premier rang tricoté) vers le haut.
  // La même suite partout : étoiles, zigzag, sapins, losanges, puis les rennes (pull) ou Lulu (écharpe).
  const band = (rows, c) => ({ rows, c });
  const BLANC = '#f4f4ef', NUIT = '#0f2153', VERT = '#2f9a49', ECRU = '#ece6d6';
  const bas = [band(zigzag, NUIT), band(rayure, BLANC), band(sapins, VERT), band(rayure, BLANC), band(losanges, NUIT), band(rayure, BLANC), band(rennes, BLANC), band(rayure, BLANC)];
  const PROJETS = {
    pull: {
      fond: '#2b5fb4', largeur: 48,
      bandes: [band(vide(2), BLANC), band(rayure, BLANC), ...bas, band(etoiles, NUIT), band(rayure, BLANC), ...bas],
    },
    echarpe: {
      fond: '#1e3c35', largeur: 47,
      bandes: [
        band(rayure, ECRU), band(etoiles, ECRU), band(rayure, ECRU), band(zigzag, ECRU), band(rayure, ECRU), band(sapins, ECRU),
        band(rayure, ECRU), band(losanges, ECRU), band(rayure, ECRU), band(lulu, ECRU), band(rayure, ECRU), band(etoiles, ECRU), band(rayure, ECRU),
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
    lulu: { nom: 'Lulu', rows: lulu }, etoiles: { nom: 'Étoiles', rows: etoiles }, rennes: { nom: 'Rennes', rows: rennes },
    sapins: { nom: 'Sapins', rows: sapins }, zigzag: { nom: 'Zigzag', rows: zigzag }, losanges: { nom: 'Petits losanges', rows: losanges },
  };
  // Proportion d'une maille mesurée sur l'écharpe : 0,89 de haut pour 1 de large.
  const out = { MOTIFS, PROJETS, BANDES, RATIO: 0.89 };
  if (typeof window !== 'undefined') window.TRICOT = out; else module.exports = out;
})();
