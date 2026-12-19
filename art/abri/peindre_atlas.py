"""Original paint layers for the mended canvas, sawn driftwood and plain lashing."""
from pathlib import Path
import math
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from atlas_layout import SIZE,TILES
OUT=Path(__file__).parent/'textures';OUT.mkdir(exist_ok=True)
PALETTE={'canvas':(189,137,69),'wood':(123,83,49),'rope':(186,163,115),'endwood':(158,109,66),'sawn':(158,119,76)}
def noise(w,h,nx,ny,seed):
    r=np.random.default_rng(seed)
    q=Image.fromarray(np.uint8(r.normal(127,34,(ny,nx)).clip(0,255)))
    return (np.asarray(q.resize((w,h),Image.Resampling.BICUBIC),float)-127)/53
def poly(d,w,h,points,fill):
    d.polygon([(round(x*w),round(y*h)) for x,y in points],fill=fill)
def line(d,w,h,points,fill,size):
    d.line([(round(x*w),round(y*h)) for x,y in points],fill=fill,width=max(1,round(size*min(w,h))),joint='curve')
def stitches(d,w,h,outline,color,*,offset=.017,pitch=.052,width=.012):
    for (x,y),(xx,yy) in zip(outline,outline[1:]):
        dx=xx-x;dy=yy-y;le=math.hypot(dx,dy)
        if le<.006:continue
        nx=-dy/le;ny=dx/le;n=max(1,round(le/pitch))
        for j in range(n):
            t=(j+.37)/n;X=x+dx*t;Y=y+dy*t
            e=(X+nx*offset,Y+ny*offset);f=(X-nx*offset*.73,Y-ny*offset*.73)
            line(d,w,h,[(e[0]+.003,e[1]+.004),(f[0]+.004,f[1]+.006)],(61,44,30,207),width*1.65)
            line(d,w,h,[e,f],color,width)
def tile(name,w,h,seed):
    rng=np.random.default_rng(seed+11)
    a=noise(w,h,7,8,seed);b=noise(w,h,17,18,seed+7);c=noise(w,h,36,32,seed+12)
    xx=np.arange(w)[None,:]/w; yy=np.arange(h)[:,None]/h
    pigment=np.array(PALETTE[name],float)[None,None,:]
    if name=='canvas':
        warps=np.sin((xx*w*.54+.24*b)*math.tau)*.44+np.cos((yy*h*.48-.20*b)*math.tau)*.45
        wet=np.clip((.7-yy+.18*a+.095*b)*.62,0,.37)**2
        folds=np.sin((xx*3+yy*1.5+np.sin(yy*4)*.43)*math.tau)*.036
        lum=1+.09*a+.07*b+.02*c+.028*warps+folds-wet*.51+.060*yy
    elif name in ['wood','sawn']:
        long=noise(w,h,29,6,seed+97); broad=noise(w,h,8,4,seed+85)
        vein=np.sin((xx*21+broad*.25+yy*.31+np.sin(yy*6)*.11)*math.tau)
        dark=np.clip((-.48-long)*.22,0,.22)
        lum=1+.080*a+.041*b+.054*vein+.058*long+.047*broad-dark
    elif name=='rope':
        lay=xx*21+yy*2.9+.08*b
        lum=1+.11*a+.05*b+.142*np.sin(lay*math.tau)+.043*np.cos(lay*math.tau*2.0)
    else:
        rr=np.sqrt((xx-.47)**2*1.1+(yy-.49)**2)+.019*a
        lum=1+.075*a+.063*b+.076*np.sin(rr*math.tau*17)+.031*np.cos(rr*math.tau*39)
    base=np.uint8(np.clip(pigment*lum[:,:,None]+rng.normal(0,1.66,(h,w,1)),0,255))
    im=Image.fromarray(base,'RGB').convert('RGBA');ol=Image.new('RGBA',(w,h));d=ImageDraw.Draw(ol)
    if name=='canvas':
        # Rear-left repair, diagonally cut with cloudy dark warp and one continuous raised-looking painted stitch row.
        repair=[(-.008,.003),(.235,.013),(.272,.070),(.267,.137),(.330,.191),(.311,.258),(.299,.302),
                (.223,.360),(.191,.417),(.101,.443),(-.012,.480)]
        poly(d,w,h,repair,(111,91,67,223))
        dark_tri=[(.010,.09),(.185,.090),(.249,.219),(.215,.366),(.089,.435)]
        poly(d,w,h,dark_tri,(71,63,52,43))
        poly(d,w,h,[(.021,.028),(.232,.019),(.273,.076),(.247,.154),(.126,.116)],(201,169,116,82))
        ok=[(x,y) for x,y in repair[1:-1]]
        line(d,w,h,ok,(61,45,33,197),.018)
        line(d,w,h,[(x-.009,y-.003) for x,y in ok],(230,196,141,98),.010)
        stitches(d,w,h,ok,(238,207,147,250),offset=.022,pitch=.070,width=.016)
        # Main linen folds are broad and brushed; never a black stripe.
        for points,alpha in [
          ([(.255,.02),(.402,.07),(.584,.216),(.844,.46),(.935,.685),(.779,.648),(.580,.390),(.346,.211)],31),
          ([(.737,0),(.828,.064),(.916,.189),(1,.302),(1,.451),(.873,.33),(.796,.19)],41),
          ([(.292,.770),(.519,.686),(.687,.758),(.851,.901),(.98,.95),(.954,1),(.744,.922),(.625,.846),(.438,.803)],32),
          ([(.0,.533),(.13,.617),(.268,.615),(.298,.692),(.122,.716),(.0,.668)],25)]:
          poly(d,w,h,points,(106,68,31,alpha))
        poly(d,w,h,[(.061,.56),(.301,.498),(.543,.59),(.576,.682),(.433,.670),(.197,.600)],(235,194,103,54))
        poly(d,w,h,[(.755,.17),(.868,.266),(.937,.398),(.907,.440),(.815,.336),(.703,.249)],(232,181,78,40))
        edge=[(i/36,.962+.009*math.sin(i*1.34)+.003*math.sin(i*2.2)) for i in range(37)]
        poly(d,w,h,edge+[(1,1),(0,1)],(240,202,116,144))
        line(d,w,h,[(x,y-.012) for x,y in edge],(126,91,51,140),.014)
        stitches(d,w,h,[(x,.966+.007*math.sin(i*.72)) for i,x in enumerate(np.linspace(0,1,16))],
                 (239,203,127,226),offset=.009,pitch=.048,width=.009)
        for side in [.027,.972]:
            P=[(side+.005*math.sin(i*1.1),i/25) for i in range(26)]
            line(d,w,h,P,(126,83,38,86),.040);line(d,w,h,[(x+.010,y) for x,y in P],(236,199,119,161),.013)
        for x,y,rad in [(.226,.898,.048),(.746,.953,.026),(.94,.926,.041),(.063,.918,.023),(.72,.421,.047)]:
            p=[(x-rad,y+rad*.14),(x-rad*.56,y-rad*.11),(x+rad*.22,y-rad*.19),(x+rad,y+rad*.18),
               (x+rad*.40,y+rad*.38),(x-rad*.02,y+rad*.08)]
            poly(d,w,h,p,(116,85,58,112))
        for j in range(63):
            X=rng.uniform(.015,.985);Y=rng.uniform(.01,.99);S=rng.uniform(.003,.012)
            poly(d,w,h,[(X-S,Y+S*.19),(X+S*.12,Y-S*.83),(X+S,Y+S*.19),(X+S*.37,Y+S*.29)],
                 (111,83,45,int(rng.uniform(29,88))))
    elif name in ['wood','sawn']:
        for j in range(12):
            cx=(j+.35)/12;Y0=rng.uniform(.0,.82);Y1=min(1.,Y0+rng.uniform(.08,.51))
            pts=[(cx+.011*math.sin(i*.34+j)+.003*math.cos(i*1.9),Y0+i*(Y1-Y0)/20) for i in range(21)]
            line(d,w,h,pts,(59,41,33,int(rng.uniform(118,194))),rng.uniform(.008,.015))
            line(d,w,h,[(x+.006,y) for x,y in pts],(220,162,100,int(rng.uniform(47,114))),.008)
        for j in range(5):
            x=.09+(j*.178)%1;y=.23+(j*.231)%0.70
            poly(d,w,h,[(x-.037,y-.11),(x+.013,y-.16),(x+.024,y+.084),(x-.014,y+.158),(x-.021,y+.043)],(91,64,43,82))
    elif name=='endwood':
        for j in range(4):
            phi=.57+j*1.41;S=.13+j*.062
            line(d,w,h,[(.51+S*math.cos(phi),.48+S*math.sin(phi)),
                         (.51+.39*math.cos(phi+.11),.48+.38*math.sin(phi+.11)),
                         (.51+.49*math.cos(phi+.08),.48+.48*math.sin(phi+.08))],(65,49,38,112),.015)
    elif name=='rope':
        for j in range(25):
            X=rng.uniform(.025,.965);Y=rng.uniform(.08,.92);S=rng.uniform(.005,.037)
            line(d,w,h,[(X,Y),(X+S,Y+S*.41)],(237,211,159,115),.012)
    im.alpha_composite(ol)
    rough={'canvas':.925,'wood':.884,'rope':.949,'endwood':.882,'sawn':.889}[name]
    R=np.uint8(np.clip((rough+.029*a+.019*b)*255,0,255))
    AO=np.uint8(np.clip((.975+.025*a-.027*np.clip(yy-.83,0,1))*255,0,255))
    return im.convert('RGB'),Image.fromarray(np.stack([AO,R,np.zeros((h,w),np.uint8)],axis=-1))
def glue(dst,image,x,y,w,h):
    dst.paste(image,(x,y))
    for src,xy,size in [((0,0,w,1),(x,y-4),(w,4)),((0,h-1,w,h),(x,y+h),(w,4)),
         ((0,0,1,h),(x-4,y),(4,h)),((w-1,0,w,h),(x+w,y),(4,h))]:
        dst.paste(image.crop(src).resize(size),xy)
    for X,Y,P,Q in [(0,0,x-4,y-4),(w-1,0,x+w,y-4),(0,h-1,x-4,y+h),(w-1,h-1,x+w,y+h)]:
        dst.paste(image.crop((X,Y,X+1,Y+1)).resize((4,4)),(P,Q))
atlas=Image.new('RGB',(SIZE,SIZE),(113,81,48));orm=Image.new('RGB',(SIZE,SIZE),(255,230,0))
for i,(kind,(x,y,w,h)) in enumerate(TILES.items()):
    a,o=tile(kind,w,h,1026+97*i);glue(atlas,a,x,y,w,h);glue(orm,o,x,y,w,h)
atlas.save(OUT/'abri-albedo.png',compress_level=8)
atlas.save(OUT/'abri-albedo-web.jpg',quality=84,subsampling=1,optimize=True)
o=np.asarray(orm.resize((256,256),Image.Resampling.LANCZOS)).copy();o[:,:,:2]=((o[:,:,:2].astype(int)+3)//7*7).clip(0,255)
Image.fromarray(o).save(OUT/'abri-orm.png',compress_level=9,optimize=True)
print({f.name:f.stat().st_size for f in OUT.iterdir()})
