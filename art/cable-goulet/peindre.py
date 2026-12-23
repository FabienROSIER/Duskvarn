"""Atlas original peint numériquement APRÈS la planche archivée. Palette échantillonnée uniquement sur les trois pigments de la planche."""
from pathlib import Path
import math
import numpy as np
from PIL import Image
D=Path(__file__).parent
p=Image.open(D/'planche-originale.png').convert('RGB')
base,dark,light=(np.array(p.getpixel(x),float) for x in [(1235,790),(1340,790),(1448,790)])
base=.72*base+.28*dark
W,H=128,256
Y,X=np.mgrid[:H,:W];u=X/W;v=Y/H
# Three subtle mutually repeated helical strands, with softer grooves and fibres.
phase=2*math.pi*(3*u-8*v)
groove=(.5+.5*np.cos(phase))**13
ridge=(.5+.5*np.cos(phase+2.25))**1.7
rng=np.random.default_rng(20261223)
fiber=3.8*np.sin(2*math.pi*(29*u-72*v)) + 2.1*np.sin(2*math.pi*(47*u-123*v)) + rng.normal(0,1.7,(H,W))
pixels=base[None,None,:]+groove[:,:,None]*(dark-base)[None,None,:]*1.18+ridge[:,:,None]*(light-base)[None,None,:]*.20+fiber[:,:,None]
im=Image.fromarray(np.uint8(np.clip(pixels,0,255)))
(D/'textures').mkdir(exist_ok=True)
im.save(D/'textures/cable-pigments.png');im.save(D/'textures/cable-web.jpg',quality=92,subsampling=0,optimize=True)
