# Tricote la police du livre : à lancer depuis la racine (python3 outils/police.py, avec fonttools et brotli).
import json
G={}
def d(s):
    for bloc in s.strip().split('\n\n'):
        L=bloc.split('\n'); ks=L[0].split('  '); rows=L[1:]
        cols=[r.split(' ') for r in rows]
        for i,k in enumerate(ks): G[k]=[c[i] for c in cols]; assert len(rows)==7 and len(set(map(len,G[k])))==1,(k,G[k])
d('''
A  B  C  D  E  F  G  H
.###. ####. .#### ####. ##### ##### .#### #...#
#...# #...# #.... #...# #.... #.... #.... #...#
#...# #...# #.... #...# #.... #.... #.... #...#
##### ####. #.... #...# ####. ####. #.### #####
#...# #...# #.... #...# #.... #.... #...# #...#
#...# #...# #.... #...# #.... #.... #...# #...#
#...# ####. .#### ####. ##### #.... .#### #...#

I  J  K  L  M  N  O  P
### ..### #...# #.... #...# #...# .###. ####.
.#. ...#. #..#. #.... ##.## ##..# #...# #...#
.#. ...#. #.#.. #.... #.#.# #.#.# #...# #...#
.#. ...#. ##... #.... #.#.# #..## #...# ####.
.#. ...#. #.#.. #.... #...# #...# #...# #....
.#. #..#. #..#. #.... #...# #...# #...# #....
### .##.. #...# ##### #...# #...# .###. #....

Q  R  S  T  U  V  W  X
.###. ####. .#### ##### #...# #...# #...# #...#
#...# #...# #.... ..#.. #...# #...# #...# #...#
#...# #...# #.... ..#.. #...# #...# #...# .#.#.
#...# ####. .###. ..#.. #...# #...# #.#.# ..#..
#.#.# #.#.. ....# ..#.. #...# .#.#. #.#.# .#.#.
#..#. #..#. ....# ..#.. #...# .#.#. ##.## #...#
.##.# #...# ####. ..#.. .###. ..#.. #...# #...#

Y  Z  0  1  2  3  4  5
#...# ##### .###. .#. .###. ####. #..#. #####
#...# ....# #...# ##. #...# ....# #..#. #....
.#.#. ...#. #..## .#. ....# ....# #..#. ####.
..#.. ..#.. #.#.# .#. ..##. .###. ##### ....#
..#.. .#... ##..# .#. .#... ....# ...#. ....#
..#.. #.... #...# .#. #.... ....# ...#. ....#
..#.. ##### .###. ### ##### ####. ...#. ####.

6  7  8  9  .  ,  :  ;
.###. ##### .###. .###. . .. . ..
#.... ....# #...# #...# . .. . ..
#.... ...#. #...# #...# . .. # .#
####. ..#.. .###. .#### . .. . ..
#...# ..#.. #...# ....# . .. # .#
#...# .#... #...# ....# . .# . .#
.###. .#... .###. .###. # #. # #.

!  ?  '  -  (  )  /  ·
# .###. # ... .# #. ....# .
# #...# # ... #. .# ...#. .
# ....# . ... #. .# ...#. .
# ..##. . ### #. .# ..#.. #
# ..#.. . ... #. .# .#... .
. ..... . ... #. .# .#... .
# ..#.. . ... .# #. #.... .

«  »  +  =  →  ←  Œ  &
..... ..... ..... ... ..... ..... .####### .##..
..... ..... ..... ... ..#.. ..#.. #..#.... #..#.
.#..# #..#. ..#.. ### ...#. .#... #..#.... #.#..
#..#. .#..# .###. ... ##### ##### #..####. .#...
.#..# #..#. ..#.. ### ...#. .#... #..#.... #.#.#
..... ..... ..... ... ..#.. ..#.. #..#.... #..#.
..... ..... ..... ... ..... ..... .####### .##.#

Æ  %  °  –
.####### ##..# .#. ....
#..#.... ##.#. #.# ....
#..#.... ...#. .#. ....
######## ..#.. ... ####
#..#.... .#... ... ....
#..#.... .#.## ... ....
#..##### #..## ... ....
''')
G['’']=G['‘']=G["'"]; G['—']=G['–']; G['−']=G['-']; G['…']=['.....']*6+['#.#.#']; G['_']=['.....']*6+['#####']
ACC={'´':('..#','.#.'),'`':('#..','.#.'),'^':('.#.','#.#'),'¨':('#.#','...')}
def acc(b,a):
    g=G[b]; w=len(g[0]); o=(w-3)//2
    return [ '.'*o+r+'.'*(w-3-o) for r in ACC[a]]+['.'*w]+g      # 10 rangs : accent (2), vide (1), lettre
for b,a,c in [('E','´','É'),('E','`','È'),('E','^','Ê'),('E','¨','Ë'),('A','`','À'),('A','^','Â'),('I','^','Î'),('I','¨','Ï'),('O','^','Ô'),('O','¨','Ö'),('U','`','Ù'),('U','^','Û'),('U','¨','Ü'),('A','¨','Ä')]: G[c]=acc(b,a)
G['ᵉ']=['###','#..','##.','#..','###','...','...']
G['Ç']=['.....']*0+G['C'][:7]+['..#..','.##..']

# --- police
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
CW,CH=100,96
def pixel():
    p=TTGlyphPen(None)
    for q in ([(1,112),(48,62),(48,-16),(1,34)],[(99,112),(99,34),(52,-16),(52,62)]):
        p.moveTo(q[0]); [p.lineTo(z) for z in q[1:]]; p.closePath()
    return p.glyph()
order=['.notdef','space','px']; glyphs={'.notdef':TTGlyphPen(None).glyph(),'space':TTGlyphPen(None).glyph(),'px':pixel()}; adv={'.notdef':400,'space':350,'px':100}; cmap={32:'space',0xa0:'space',0x202f:'space',0x2009:'space'}
for ch,g in G.items():
    n='u%04X'%ord(ch); pen=TTGlyphPen({k:None for k in order}); base=2 if ch=='Ç' else 0
    H=len(g)-base
    for r,row in enumerate(g):
        for c,v in enumerate(row):
            if v=='#': pen.addComponent('px',(1,0,0,1,c*CW,(H-1-r)*CH))
    order.append(n); glyphs[n]=pen.glyph(); adv[n]=(len(g[0])+1)*CW; cmap[ord(ch)]=n
    lo=ch.lower()
    if lo!=ch and len(lo)==1: cmap[ord(lo)]=n
fb=FontBuilder(1000,isTTF=True); fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs)
gt=fb.font['glyf']; fb.setupHorizontalMetrics({n:(adv[n],getattr(gt[n],'xMin',0) or 0) for n in order})
fb.setupHorizontalHeader(ascent=990,descent=-210); fb.setupNameTable({'familyName':'Maille','styleName':'Regular'}); fb.setupOS2(sTypoAscender=990,sTypoDescender=-210,sTypoLineGap=0,usWinAscent=1000,usWinDescent=260,sCapHeight=672,sxHeight=672); fb.setupPost(); fb.font.flavor='woff2'
import os; fb.save('css/maille.woff2')
js="// L'alphabet du livre : chaque lettre est une grille de mailles. La police css/maille.woff2 est faite des mêmes grilles.\nwindow.LETTRES = "+json.dumps(G,ensure_ascii=False,separators=(',',':'))+";\n"
open('js/lettres.js','w').write(js); print(len(G),len(js),os.path.getsize('css/maille.woff2'))
