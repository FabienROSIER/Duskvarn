"""Original paint masks for slate, salt veins and intertidal lichens. No reference inputs."""
import math
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from atlas_layout import SIZE,TILES
OUT=Path(__file__).parent/'textures';OUT.mkdir(exist_ok=True)
PALETTE={
 'crown':(91,103,119),'flank':(73,84,100),'claw':(85,94,108),'leg':(62,76,93),
 'joint':(62,69,67),'belly':(39,51,60),'salt':(197,184,153),
 'eye':(183,139,73),'moss':(77,88,61),'dark':(31,42,49)
}
def cloud(w,h,k,seed):
    r=np.random.default_rng(seed)
    q=Image.fromarray(np.uint8(r.normal(127,34,(k,k)).clip(0,255)))
    return (np.asarray(q.resize((w,h),Image.Resampling.BICUBIC),float)-127)/52
def poly(d,w,h,points,fill):
    d.polygon([(round(x*w),round(y*h)) for x,y in points],fill=fill)
def line(d,w,h,points,fill,thickness):
    d.line([(round(x*w),round(y*h)) for x,y in points],fill=fill,width=max(1,round(thickness*min(w,h))),joint='curve')
def tile(name,w,h,seed):
    a=cloud(w,h,7,seed);b=cloud(w,h,18,seed+7);c=cloud(w,h,39,seed+11)
    rng=np.random.default_rng(seed+28)
    x=np.arange(w)[None,:]/w;y=np.arange(h)[:,None]/h
    pigment=np.array(PALETTE[name],float)[None,None,:]
    grit=rng.normal(0,1.65,(h,w,1))
    R=pigment*(.99+.117*a+.064*b+.026*c)[:,:,None]+grit
    M=np.clip(.05+.18*a+.095*b,0,1)
    if name=='crown':
        # The same painted field is queried by all three plates. The salt path is continuous at rest.
        center=np.interp(y[...,0],[0,.09,.19,.28,.40,.48,.56,.67,.76,.87,1],
            [.45,.437,.472,.482,.455,.493,.528,.546,.509,.537,.523])[:,None]
        seam=np.abs(x-center-.017*a-.008*b)
        salt=np.clip((.042+.023*a+.009*b-seam)*53+.48,0,1)
        core=np.clip((.016+.006*b-seam)*88+.13,0,1)
        drift=np.clip((.066+.026*a-seam)*10,0,.39)*np.clip(.47+.50*b,0,1)
        branch1=np.clip((.008-np.abs(x-(.51+.480*(y-.52))+.014*a))*75,0,.60)*((y>.39)&(y<.56))
        branch2=np.clip((.011-np.abs(x-(.449+.44*(y-.90))+.009*a))*82,0,.64)*((y>.84)&(y<.96))
        streak=np.clip(salt*.68+core*.29+drift+branch1+branch2,0,1)
        V=np.array((222.,205.,163.))[None,None,:]*(1+b*.055+c*.030)[:,:,None]
        R=R*(1-streak[:,:,None])+V*streak[:,:,None]
        radial=(np.abs(x-.5)/.50)**2.4+((y-.61)/.56)**4
        moss=np.clip((radial-.57+.25*a+.11*b)*.80,0,.77)*np.clip(.44+a*.21+b*.27,0,.72)
        moss*=1-streak
        R=R*(1-moss[:,:,None])+np.array((90.,98.,70.))[None,None,:]*(1+c*.06)[:,:,None]*moss[:,:,None]
    elif name in ['flank','claw','leg']:
        abrasion=np.clip((.23-y+.081*a+.046*b)*3.4,0,.56)
        R=R*(1-abrasion[:,:,None])+np.array((137,130,115))[None,None,:]*abrasion[:,:,None]
        if name=='flank':
            M=np.clip((y-.67+.19*a+.11*b)*2,0,.73)*np.clip(.60+.5*a,0,.95)
            R=R*(1-M[:,:,None])+np.array((88,97,66))[None,None,:]*M[:,:,None]
        if name=='claw':
            br=np.clip(.018-np.abs(y-(.60+.12*x)+.06*a),0,.022)*12
            R=R*(1-br[:,:,None])+np.array((150,141,116))[None,None,:]*br[:,:,None]
    elif name=='salt':
        weight=.68+.12*a+.06*c
        R=R*weight[:,:,None]+np.array((202,193,166))[None,None,:]*(1-weight[:,:,None])
    elif name=='eye':
        gr=np.clip((1.-np.hypot((x-.48)*1.12,(y-.44)*.98))*.60+.4,0,1)
        iris=np.clip((.23-np.hypot(x-.52,y-.50))*12,0,.65)
        gra=R*gr[:,:,None]
        R=gra*(1-iris[:,:,None])+np.array((95,77,51))[None,None,:]*iris[:,:,None]
    im=Image.fromarray(np.uint8(np.clip(R,0,255)),'RGB').convert('RGBA')
    overlay=Image.new('RGBA',(w,h));d=ImageDraw.Draw(overlay)
    if name=='crown':
        # Hand-placed broad facets and thin fractures reinforce the sculpt rather than outline it.
        for points,alpha in [
          ([(0,.2),(.17,.13),(.36,.34),(.28,.65),(.05,.70)],30),
          ([(.59,.05),(.71,.09),(.84,.24),(.89,.51),(.65,.62)],36),
          ([(.34,.66),(.39,.92),(.21,.98),(.12,.858)],25),
          ([(.65,.71),(.77,.655),(.98,.74),(.89,.95),(.68,.964)],30)]:
            poly(d,w,h,points,(20,31,53,alpha))
        for p in [[(.074,.312),(.196,.299),(.25,.273),(.32,.276)],
                  [(.296,.68),(.359,.723),(.381,.773)],[(.65,.225),(.731,.287),(.85,.302)],
                  [(.593,.806),(.682,.781),(.814,.829)],[(.767,.49),(.829,.53),(.943,.521)]]:
            line(d,w,h,p,(32,45,65,123),.010)
            line(d,w,h,[(a+.004,b-.007) for a,b in p],(195,182,156,95),.005)
    if name in ['flank','claw','leg','crown','salt','moss']:
      for j in range(50 if name=='crown' else 17):
        xx=rng.uniform(.024,.98);yy=rng.uniform(.033,.96)
        rr=rng.uniform(.006,.021);aa=int(rng.uniform(31,104))
        poly(d,w,h,[(xx-rr,yy+rr*.19),(xx+rr*.12,yy-rr*.82),(xx+rr,yy+rr*.20),(xx+rr*.4,yy+rr*.50)],
             (174,163,137,aa))
    if name in ['joint','belly','dark']:
      for j in range(9):
        yy=(j+.4)/9
        path=[(i/24,yy+.018*math.sin(i*.62+j*.47)) for i in range(25)]
        line(d,w,h,path,(29,36,41,108),.034)
        line(d,w,h,[(a,b-.012) for a,b in path],(100,111,105,66),.016)
    if name=='eye':d.ellipse((w*.25,h*.22,w*.39,h*.37),fill=(234,194,128,165))
    im.alpha_composite(overlay)
    rough={'crown':.86,'flank':.91,'claw':.88,'leg':.89,'joint':.93,'belly':.94,'salt':.92,'moss':.99,'eye':.78,'dark':.91}[name]
    ao=np.repeat((.96-.10*(y>.83)),w,axis=1)-.022*a
    if name in ['joint','dark','belly']:ao-=.07
    r=np.uint8(np.clip((rough+.022*a+.018*b)*255,0,255))
    o=np.uint8(np.clip(ao*255,0,255))
    return im.convert('RGB'),Image.fromarray(np.stack([o,r,np.zeros((h,w),np.uint8)],axis=-1))
def glue(dst,image,x,y,w,h):
    dst.paste(image,(x,y))
    for src,xy,size in [((0,0,w,1),(x,y-4),(w,4)),((0,h-1,w,h),(x,y+h),(w,4)),
         ((0,0,1,h),(x-4,y),(4,h)),((w-1,0,w,h),(x+w,y),(4,h))]:
        dst.paste(image.crop(src).resize(size),xy)
    for X,Y,P,Q in [(0,0,x-4,y-4),(w-1,0,x+w,y-4),(0,h-1,x-4,y+h),(w-1,h-1,x+w,y+h)]:
        dst.paste(image.crop((X,Y,X+1,Y+1)).resize((4,4)),(P,Q))
atlas=Image.new('RGB',(SIZE,SIZE),(57,69,78));orm=Image.new('RGB',(SIZE,SIZE),(255,229,0))
for i,(kind,(x,y,w,h)) in enumerate(TILES.items()):
    a,o=tile(kind,w,h,913+97*i);glue(atlas,a,x,y,w,h);glue(orm,o,x,y,w,h)
atlas.save(OUT/'fend-sel-albedo.png',compress_level=8)
atlas.save(OUT/'fend-sel-albedo-web.jpg',quality=84,subsampling=1,optimize=True)
o=np.asarray(orm.resize((256,256),Image.Resampling.LANCZOS)).copy();o[:,:,:2]=((o[:,:,:2].astype(int)+3)//7*7).clip(0,255)
Image.fromarray(o).save(OUT/'fend-sel-orm.png',compress_level=9,optimize=True)
print({f.name:f.stat().st_size for f in OUT.iterdir()})
