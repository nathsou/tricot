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

  // Le hibou de l'écharpe, relevé maille par maille sur la photo (19 mailles, répété toutes les 24).
  const hiboux = pad([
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

  // Lulu, la peluche dragon, d'après sa photo. t fourrure, s museau, c crème (cornes, yeux, ventre, crocs),
  // b brun (contours, coutures), k noir (pupilles, narines), w reflet, . fond.
  // 39 rangs pour 24 mailles : une maille est plus large que haute, il faut plus de rangs pour faire un rond.
  const LULU = [
    '........................',
    '..........cc............',
    '..t.......cc.........t..',
    '.tttt.....cc.c.....tttt.',
    '.tttt....ccccc.....tttt.',
    '..ttt....tttcct....ttt..',
    '..ttt..tttttccctt..ttt..',
    '..ttt.tttttttttttt.ttt..',
    '..ttt.tttttttttttt.ttt..',
    '...tttttttttttttttttt...',
    '.....tttttttttttttt.....',
    '....ttbbbttttttbbbtt....',
    '....tbcccbttttbcccbt....',
    '....tbcccbbttbbcccbt....',
    '....bcckwcbttbcwkccb....',
    '....bcckkcbttbckkccb....',
    '....bbkkkcbttbckkkbb....',
    '....tbckkbttttbkkcbt....',
    '....tbbcbbssssbbcbbt....',
    '....tttbssssssssbttt....',
    '.....tttssksskssttt.....',
    '.....ttsssssssssstt.....',
    '......ttsssssssstt......',
    '.......tsssssssst.......',
    '........tcssssct........',
    '.....tt.tttttttt.tt.....',
    '....tttttttttttttttt....',
    '....ttttttcccctttttt....',
    '....tttttbbbbbbttttt....',
    '....tttttccccccttttt....',
    '....ttttcccccccctttt....',
    '....ttttcccccccctttt....',
    '......ttcccccccctt......',
    '......ttbbbbbbbbtt......',
    '.......ttcccccctt.......',
    '.......tttccccttt.......',
    '......tttttccttttt......',
    '......tttttttttttt......',
    '.......ttt....ttt.......',
  ];
  const LULU_COULEURS = { '.': '#34433b', t: '#b8916b', s: '#cba57f', c: '#efe6d2', b: '#6b4a2f', k: '#1b1714', w: '#ffffff' };
  // Sur la carte, deux fils seulement : tout ce qui est clair devient un trou.
  const lulu = () => LULU.map(r => [...r].map(ch => ('tscw'.includes(ch) ? '#' : '.')).join(''));

  const MOTIFS = {
    flocons: { nom: 'Flocons', rows: flocons },
    sapins: { nom: 'Sapins', rows: sapins },
    rennes: { nom: 'Rennes', rows: rennes },
    hiboux: { nom: 'Hiboux', rows: hiboux },
    lulu: { nom: 'Lulu', rows: lulu() },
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
        band(rayure, '#ece6d6'), band(losanges, '#ece6d6'), band(rayure, '#ece6d6'), band(vide(1), '#ece6d6'), band(hiboux, '#ece6d6'),
        band(vide(1), '#ece6d6'), band(rayure, '#ece6d6'), band(etoiles, '#ece6d6'),
      ],
    },
  };
  for (const p of Object.values(PROJETS)) {
    // Liste des rangs du bas vers le haut : chaque bande est lue de son dernier rang dessiné au premier.
    p.rangs = [];
    for (const b of p.bandes) parse(b.rows).reverse().forEach(r => p.rangs.push({ r, c: b.c }));
  }

  const out = { MOTIFS, PROJETS, LULU, LULU_COULEURS };
  if (typeof window !== 'undefined') window.TRICOT = out; else module.exports = out;
})();
