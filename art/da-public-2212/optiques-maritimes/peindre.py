"""Palette peinte de la planche originale, 4 cases satinées, sans image externe."""
from pathlib import Path
from PIL import Image, ImageDraw
root=Path(__file__).resolve().parent
im=Image.new('RGBA',(128,128))
# Tons de la planche : ambre, ocre, menthe, or. Le bord garde le pigment de sa pièce.
pal=[((228,185,114),(247,210,140),(217,161,87)),((197,139,83),(235,180,112),(178,117,71)),((160,212,201),(188,227,214),(114,171,157)),((212,174,123),(242,201,132),(184,128,75))]
for i,(base,light,dark) in enumerate(pal):
    x0=(i%2)*64;y0=(i//2)*64
    for y in range(64):
        for x in range(64):
            edge=max(abs(x-31.5),abs(y-31.5))/31.5
            bright=max(0,1-abs(x-25)/30)*.30
            shade=max(0,(edge-.58))*.37
            color=tuple(round(base[k]*(1-bright-shade)+light[k]*bright+dark[k]*shade) for k in range(3))
            im.putpixel((x0+x,y0+y),(*color,255))
    d=ImageDraw.Draw(im)
    # Quatre traits peints, pas de bruit aléatoire ni texture photographique.
    for x,y,l in [(21,17,25),(25,17,15),(42,36,7)]:
        c=tuple(round(base[k]*.45+light[k]*.55) for k in range(3))
        d.line((x0+x,y0+y,x0+x+1,y0+y+l),fill=(*c,255),width=1)
im.save(root/'textures/atlas.png')
