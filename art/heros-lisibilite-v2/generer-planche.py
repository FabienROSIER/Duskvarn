#!/usr/bin/env python3
'''Editable design board: original vector concepts + unmodified factual screenshots.
No Blender assets, no gameplay render, no runtime. Source screenshots pasted at native pixels.
Usage: python generer-planche.py QA_ROOT PORTRAIT_PNG OUTPUT_DIR
'''
import base64,html,pathlib,sys
from PIL import Image
root,portrait,out=map(pathlib.Path,sys.argv[1:]);out.mkdir(parents=True,exist_ok=True)
STYLE='''<style>
text{font-family:DejaVu Sans,sans-serif;fill:#d9cdb1} .k{font-size:14px;letter-spacing:2px;fill:#9db7ad;font-weight:bold}.title{font-family:DejaVu Serif,serif;font-size:39px;font-weight:bold;fill:#f4e3bf}.sub{font-size:18px;fill:#c5d0bf}.lab{font-size:20px;font-weight:bold;fill:#f0d7a2}.small{font-size:14px;fill:#b5cbc0}.label{font-size:15px;fill:#e2d1af}.strong{font-size:17px;font-weight:bold;fill:#ecd39e}.body{font-size:17px;fill:#c6d1c5}.muted{font-size:14px;fill:#9fb1ab}.card{fill:#26363a;stroke:#506866;stroke-width:1.4}.gold{fill:#f0d9a1}.warm{fill:#d6ad70;stroke:#715734;stroke-width:2}.pale{fill:#f5e9c2;stroke:#a78c58;stroke-width:1}.cool{fill:#4a9390;stroke:#2e575b;stroke-width:2}.ice{fill:#e2ead7;stroke:#6f9290;stroke-width:1}.wood{fill:#99633d;stroke:#4e3727;stroke-width:2}.rope{fill:#c6a674;stroke:#785b34;stroke-width:1.5}.dash{fill:none;stroke:#d9c18d;stroke-width:2;stroke-dasharray:6 5}.line{fill:none;stroke:#9eb5aa;stroke-width:2}.arrow{fill:none;stroke:#e6c68c;stroke-width:2;marker-end:url(#arrow)}.badgeText{font-size:12px;font-weight:bold;fill:#f8e9be;text-anchor:middle;dominant-baseline:middle}
</style>'''
DEFS='''<defs><marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#e6c68c"/></marker>
<g id="shaft"><path class="wood" d="M-7 -53L5 -54L11 87L-3 87Z"/><path class="rope" d="M-10 -52L16 -37L13 -31L-8 -43Z M-9 -32L12 -54L17 -48L-4 -26Z"/><path class="rope" d="M-4 77L10 76L11 87L-3 87Z"/><circle cx="3" cy="55" r="7" fill="none" stroke="#e9c88d" stroke-width="1.5"/></g>
<g id="aI"><use href="#shaft"/><g transform="translate(0 -42) scale(.52) translate(0 42)"><path class="warm" d="M-18 -53L6 -73L36 -69L65 -81L81 -57L84 -27L66 -2L45 14L30 -20L-18 -28Z"/><path class="pale" d="M65 -81L81 -57L84 -27L66 -2L45 14L40 2L58 -14L70 -32L71 -57Z"/><path d="M10 -58L45 -57L57 -66L62 -55L32 -47Z" fill="#b8864e"/></g></g>
<g id="aII"><use href="#shaft"/><g transform="translate(0 -42) scale(.52) translate(0 42)"><path class="cool" d="M-66 -65L-44 -79L-12 -49L12 -48L51 -77L73 -88L91 -54L92 -28L72 -1L52 7L28 -25L-14 -26L-44 -2L-69 -20L-79 -42Z"/><path class="ice" d="M-66 -65L-44 -79L-41 -66L-61 -54L-66 -40L-58 -20L-44 -2L-53 3L-69 -14L-79 -42Z M73 -88L91 -54L92 -28L72 -1L52 7L46 -5L68 -18L78 -34L80 -51Z"/><path d="M-14 -46L12 -45L29 -57L35 -46L18 -32L-14 -34Z" fill="#326260"/></g></g>
<g id="bI"><use href="#shaft"/><g transform="translate(0 -42) scale(.52) translate(0 42)"><path class="warm" d="M-17 -53L9 -72L40 -70L66 -80L82 -52L80 -25L67 -4L47 10L45 -1L32 -23L-17 -30Z"/><path class="pale" d="M66 -80L82 -52L80 -25L67 -4L47 10L45 -1L58 -18L69 -35L72 -51Z"/><path d="M12 -58L33 -53L53 -65L60 -57L36 -42L12 -45Z" fill="#b8864e"/></g></g>
<g id="bII"><use href="#shaft"/><g transform="translate(0 -42) scale(.52) translate(0 42)"><path class="cool" d="M-57 -63L-40 -76L-14 -51L17 -49L50 -75L74 -88L91 -55L92 -30L73 -5L51 7L30 -28L-14 -27L-41 -5L-61 -17L-72 -41Z"/><path class="ice" d="M-57 -63L-40 -76L-39 -64L-56 -51L-60 -39L-54 -23L-41 -5L-50 2L-63 -16L-72 -41Z M74 -88L91 -55L92 -30L73 -5L51 7L45 -5L66 -19L78 -37L80 -54Z"/><path d="M-12 -45L17 -43L46 -62L49 -49L30 -36L-12 -34Z" fill="#315c5c"/></g></g>
<g id="hero"><path d="M-21 -87Q-2 -101 18 -86L24 -66L6 -53H-20L-28 -73Z" fill="#b88643" stroke="#594629" stroke-width="2"/><path d="M-17 -63L-33 -48L-24 -19L-12 -32L-10 3L15 3L17 -33L26 -18L36 -44L18 -63Z" fill="#396862" stroke="#2c4a43" stroke-width="2"/><path d="M-19 -61L18 -62L14 -47L-16 -46Z" fill="#ae873f"/><path d="M-11 0L1 0L1 30L-15 30Z M4 0L16 0L17 30L4 30Z" fill="#73573b" stroke="#403a27" stroke-width="2"/></g>
</defs>'''
def text(x,y,s,c='body',extra=''):return f'<text class="{c}" x="{x}" y="{y}" {extra}>{html.escape(str(s))}</text>'
def image(path,x,y):
 im=Image.open(path);w,h=im.size;return f'<image x="{x}" y="{y}" width="{w}" height="{h}" href="data:image/png;base64,{base64.b64encode(path.read_bytes()).decode()}"/>'
def screen(pack,tier,pose,rep=1):return next((root/('qa-native-union' if pack=='heros-lisibilite' else 'qa-native-old')/'test-results').rglob(f'{pack}-{tier}-{pose}-{rep}.png'))
def crop(pack,tier,pose):return root/'qa-native-crop'/f'{pack}-{tier}-{pose}-1-crop.png'
def frame(x,y,w,h,rx=10):return f'<rect class="card" x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}"/>'
def start(w,h):return [f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{w}" height="{h}" viewBox="0 0 {w} {h}">',STYLE,DEFS,f'<rect width="{w}" height="{h}" fill="#18272a"/>']
def finish(parts,name):(out/name).write_text('\n'.join(parts+['</svg>']),encoding='utf-8')
# Main evidence and proposal board. Original dimensions preserved exactly.
p=start(1760,1420);p += [text(28,38,'DUSKVARN  /  DIRECTION ARTISTIQUE  /  PROSPECTIVE 25.12','k'),text(28,82,'Deux pistes pour reconnaître la hache au premier regard','title'),text(28,111,'A/B LAB : 6/6 parcours, 24 PNG natifs • I↔II +54 % (est) / +26 % (face) pixels RGB >8 • encore trop discret','sub')]
p += [text(28,145,'HACHE I  —  UNION, FACE, VRAIE VUE 844 × 390','lab'),text(896,145,'HACHE II  —  UNION, FACE, VRAIE VUE 844 × 390','lab'),image(screen('heros-lisibilite','I','face'),28,158),image(screen('heros-lisibilite','II','face'),896,158)]
p += [text(28,582,'Recadrages natifs 80 × 100 • 1 pixel image = 1 pixel planche • ni agrandissement ni rendu fabriqué','strong')]
for gi,(pack,heading) in enumerate([('heros-ameliorations','Ancien .132'),('heros-lisibilite','Union actuelle')]):
 x=28+gi*868;p.append(frame(x,596,844,151));p.append(text(x+12,619,heading+'  |  EST : base · I · II   /   FACE : base · I · II','small'))
 for j,(pose,tier) in enumerate((p,t) for p in ['est','face'] for t in ['base','I','II']):
  xx=x+25+j*135;p.append(image(crop(pack,tier,pose),xx,632));p.append(text(xx+90,681,tier,'label'))
# Proposal cards with original vector sketches. Not game images or projections.
for idx,(x,title,sub,tag) in enumerate([(28,'A   —   Lecture par matière et contour','Grip et pose d’origine conservés','PLUS SÛR / RISQUE VISUEL MODÉRÉ'),(896,'B   —   Port un peu dégagé + contraste','Même attache main, pose de repos à étudier','PRÉFÉRÉ / CONTRÔLE RIG NÉCESSAIRE')]):
 p.append(frame(x,765,844,500));p.append(text(x+18,798,title,'lab'));p.append(text(x+18,826,sub,'sub'));p.append(text(x+18,853,tag,'k'))
 p.append(text(x+34,893,'I  /  silex blond','strong'));p.append(text(x+292,893,'II  /  jade froid','strong'))
 p.append(f'<g transform="translate({x+129} 1000) scale(1.05)"><use href="#{"aI" if idx==0 else "bI"}"/></g>')
 p.append(f'<g transform="translate({x+390} 1000) scale(1.05)"><use href="#{"aII" if idx==0 else "bII"}"/></g>')
 p.append(text(x+28,1110,'Schémas de forme agrandis, proportions à contrôler.','muted'))
 if idx==0:
  p += [text(x+24,1144,'• Un seul bec et grand biseau crème : I.','body'),text(x+24,1170,'• Deux biseaux ivoire, cœur jade sombre : II.','body'),text(x+24,1196,'• Repenser les aplats dans l’enveloppe déjà vérifiée.','body'),text(x+24,1222,'• Aucun métal inventé ; aucune tête surdimensionnée.','body')]
  p += [f'<g transform="translate({x+681} 1000) scale(.8)"><use href="#hero"/><g transform="translate(34 -18) rotate(5) scale(.44)"><use href="#aI"/></g></g>',text(x+545,1100,'Pose actuelle','small'),text(x+545,1123,'marge faible près du corps','muted')]
 else:
  p += [text(x+24,1144,'• Garder les gabarits ; silhouettes I/II distinctes.','body'),text(x+24,1170,'• Repos : ouverture candidate du bras 8–12° vers dehors.','body'),text(x+24,1196,'• Aucun décalage de Grip_R ; retour aux gestes validés.','body'),text(x+24,1222,'• Contrôler transitions, collisions, volume d’arme réel.','body')]
  p += [f'<g transform="translate({x+668} 1000) scale(.8)"><use href="#hero"/><g opacity=".45" transform="translate(34 -18) rotate(5) scale(.44)"><use href="#bI"/></g><path class="dash" d="M34 -44L35 -12L36 8"/><path d="M27 -44L45 -23L53 -8" stroke="#ad8650" stroke-width="10" fill="none" stroke-linecap="round"/><g transform="translate(55 -13) rotate(-8) scale(.44)"><use href="#bI"/></g><path class="arrow" d="M36 -12Q48 -8 55 -9"/></g>',text(x+545,1100,'Déport de pose proposé','small'),text(x+545,1123,'jamais un outil flottant','muted')]
 p.append(text(x+18,1248,'Base conservée, manches/attaches conservés. Les formes sont prospectives.','small'))
p += [frame(28,1285,1712,112),text(46,1315,'GATES AVANT FABRICATION  /  Recommandation B','strong'),text(46,1342,'Planche à approuver → gabarits et vrai rig .132 → vérification contacts/clearance sur poses repos, marche, coups, réduit → Blender + atlas/UV/GLB → A/B réel.','body'),text(46,1367,'Ne rien agrandir côté corps ; aucun changement de portée, prix ou collision. Vérifier séparément escaliers et garde-corps J6 avant intégration. Le badge UI (planche 2) est un complément.','small')]
finish(p,'planche-haches-alternatives.svg')
# UI-only mockups, same native screenshot pixels except small explicitly labelled badge.
p=start(1260,740);p += [text(28,36,'DUSKVARN  /  UI DE COMPLÉMENT  /  PROPOSITION NON INTÉGRÉE','k'),text(28,78,'Un repère de niveau sans occulter le jeu','title'),text(28,108,'Le repère ne remplace ni la forme ni le matériau. Badge non interactif, sur le bouton Frapper déjà présent.','sub')]
p += [text(28,144,'844 × 390  /  union LAB, capture réelle','lab'),image(screen('heros-lisibilite','II','est'),28,157),text(914,144,'320 × 480  /  QA historique','lab'),image(portrait,914,157)]
def badge(x,y,label):return f'<rect x="{x}" y="{y}" width="20" height="17" rx="5" fill="#1e3a42" stroke="#f1d49a" stroke-width="1.6"/>'+text(x+10,y+8.8,label,'badgeText')
# Overlay in the existing circle corner, no extra control. Circle Frapper: 796,267 landscape; 273,356 portrait.
p += [badge(28+810,157+244,'II'),badge(914+286,157+334,'II'),text(45,578,'Mock-up : seul le petit badge II est ajouté à la capture entière.','strong'),text(45,604,'Même bouton, même cible ≥44 px, aucune touche supplémentaire.','body'),text(45,630,'Libellé accessible : « Frapper — Hache II équipée ».','body'),text(45,657,'Niveau de base : pas de badge.  Niveau I :', 'body'),badge(411,643,'I'),text(448,657,'Niveau II :','body'),badge(550,643,'II'),text(914,660,'Référence 23/12, pas une','small'),text(914,681,'capture .132 ni un rendu II.','small'),text(28,706,'Prospectif uniquement • ne pas déplacer le joystick, ni les boutons, ni masquer le héros ou le HUD. Aucun changement de runtime.','small')]
finish(p,'planche-haches-ui.svg')
