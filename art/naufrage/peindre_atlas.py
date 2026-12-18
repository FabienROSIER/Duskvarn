"""Duskvarn / Le Naufragé — original hand-directed procedural atlas, no inputs or downloads."""
from pathlib import Path
import math
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
from atlas_layout import SIZE, TILES

OUT=Path(__file__).parent/'textures'
OUT.mkdir(exist_ok=True)
colors={
 'coat':(50,74,78), 'cape':(203,145,59), 'hood':(186,124,44), 'cape_edge':(194,130,46),
 'pants':(86,82,57), 'boot':(84,58,40), 'bag':(180,141,86), 'skin':(188,128,87),
 'sleeve':(46,70,75), 'strap':(78,55,43), 'rope':(188,164,116),
 'trim':(159,136,95), 'sole':(52,42,38), 'brass':(169,127,66), 'dark':(48,41,38),
 'lining':(182,161,120), 'glove':(83,63,45),
}
rough={ 'coat':.74,'cape':.87,'hood':.84,'cape_edge':.88,'pants':.87,'boot':.78,'bag':.90,'skin':.76,'sleeve':.75,'strap':.82,'rope':.96,'trim':.85,'sole':.98,'brass':.63,'dark':.91,'lining':.92,'glove':.81 }

def low_noise(seed,w,h,x=9,y=9):
    rng=np.random.default_rng(seed)
    art=Image.fromarray(np.uint8(rng.normal(125,29,(y,x)).clip(0,255)))
    return (np.asarray(art.resize((w,h),Image.Resampling.BICUBIC),dtype=np.float32)-125)/43

def poly(draw,pts,fill,W,H):
    draw.polygon([(round(x*W),round(y*H)) for x,y in pts],fill=fill)

def line(draw,pts,fill,w,W,H):
    draw.line([(round(x*W),round(y*H)) for x,y in pts],fill=fill,width=max(1,round(w*min(W,H))),joint='curve')

def seams(draw,pts,W,H,shade=(25,35,34,170), thread=(208,187,139,145), width=.009, dash=.038):
    line(draw,pts,shade,width*2.7,W,H)
    shifted=[(x+.006,y-.003) for x,y in pts]
    line(draw,shifted,(225,203,148,34),width*.8,W,H)
    for (x,y),(xx,yy) in zip(shifted,shifted[1:]):
        n=max(1,round(math.hypot(xx-x,yy-y)/dash))
        for i in range(n):
            a=(i+.1)/n;b=(i+.50)/n
            line(draw,[(x+(xx-x)*a,y+(yy-y)*a),(x+(xx-x)*b,y+(yy-y)*b)],thread,width*.67,W,H)

def band(draw,y,W,H,fill,thickness=.038, waviness=.018):
    path=[(i/32,y+math.sin(i*.72)*waviness+math.cos(i*1.6)*waviness*.21) for i in range(33)]
    poly(draw,[*path,*[(x,y+thickness) for x,y in reversed(path)]],fill,W,H)
    return path

def draw_tile(tag,wh,seed):
    W,H=wh;x=np.arange(W,dtype=np.float32)[None,:]/W;y=np.arange(H,dtype=np.float32)[:,None]/H
    coarse=low_noise(seed,W,H,8,7);meso=low_noise(seed+37,W,H,max(11,int(W/12)),max(10,int(H/13)))
    cloth=tag in ('coat','cape','hood','cape_edge','pants','bag','sleeve','lining','trim')
    if cloth:
        warp=np.sin((x*W*.55+.26*meso)*math.tau)*.62+np.cos((y*H*.26-.16*meso)*math.tau)*.48
        amp=coarse*.083+meso*.032+warp*.020
    else:
        amp=coarse*.082+meso*.035
    if tag=='rope':amp+=.13*np.sin((x*12+y*5)*math.tau)+.024*np.cos((x*19+y*12)*math.tau)
    if tag in ('boot','sole','strap','glove'):amp+=.03*np.sin((x*22+y*4+coarse*.36)*math.tau)
    if tag=='skin':amp+=.035*np.cos((y-.4)*math.pi)
    if tag in ('coat','cape','pants','boot','sleeve'):amp+=.055*np.cos((y-.21)*math.tau)-.025*y
    if tag=='cape':amp+=np.sin((x*3.2+y*.32)*math.tau)*.047
    base=np.array(colors[tag],dtype=np.float32)[None,None,:]
    a=(base*(1+amp[:,:,None])).clip(0,255).astype(np.uint8)
    im=Image.fromarray(a,'RGB').convert('RGBA');overlay=Image.new('RGBA',(W,H));d=ImageDraw.Draw(overlay)
    # Broad contour tones intended to survive minification, with seams and weathering underneath.
    if tag=='coat':
        poly(d,[(.29,.0),(.49,.0),(.515,.31),(.49,.83),(.465,1),(.26,1),(.325,.65)],(103,143,130,43),W,H)
        poly(d,[(.56,0),(.78,0),(.73,.65),(.8,1),(.59,1),(.55,.57)],(24,44,55,62),W,H)
        seams(d,[(.534,.03),(.523,.23),(.503,.47),(.509,.70),(.495,.96)],W,H,thread=(209,187,142,201))
        seams(d,[(.205,.11),(.22,.38),(.23,.72),(.229,.93)],W,H,thread=(157,174,157,140),width=.006)
        seams(d,[(.806,.08),(.784,.37),(.782,.68),(.804,.92)],W,H,thread=(157,174,157,150),width=.006)
        seams(d,[(.31,.593),(.419,.63),(.421,.81),(.31,.80),(.31,.593)],W,H,thread=(164,158,121,168),width=.006)
        band(d,.89,W,H,(40,58,50,53),.14,.029)
        band(d,.942,W,H,(210,183,120,28),.026,.018)
        for i in range(4):
            cy=.27+i*.107;d.ellipse((.502*W,.0+cy*H,.521*W,(cy+.025)*H),fill=(191,140,68,227))
        for x0,y0,rw in [(.436,.20,.043),(.594,.82,.055),(.63,.936,.04),(.35,.91,.066)]:
            line(d,[(x0,y0),(x0+rw,y0-.012),(x0+rw*1.25,y0-.016)],(205,187,147,111),.007,W,H)
    elif tag=='cape':
        poly(d,[(.10,0),(.27,0),(.37,.95),(.30,1),(.26,.64)],(235,178,86,80),W,H)
        poly(d,[(.38,0),(.54,0),(.64,.99),(.57,1),(.47,.52)],(109,68,31,53),W,H)
        band(d,.931,W,H,(128,82,37,105),.069,.013)
        for edge,c in [(0.064,1),(0.938,-1)]:
            p=[(edge+c*.006*math.sin(j*.77),j*.063) for j in range(16)]
            line(d,p,(238,192,109,91),.078,W,H)
            for j in range(14):
                yy=.039+j*.064; xx=edge+c*.006*math.sin(j*.77)
                line(d,[(xx,yy),(xx-c*.003,yy+.035)],(248,225,172,251),.035,W,H)
        line(d,[(.05,.947),(.95,.947)],(234,177,89,145),.075,W,H)
        for j in range(11):
            xx=.054+j*.083
            line(d,[(xx,.938+.006*math.sin(j)),(xx+.045,.942+.004*math.sin(j))],(247,223,164,251),.030,W,H)
        patch=[(.20,.64),(.32,.631),(.366,.727),(.229,.758),(.20,.64)]
        poly(d,patch,(135,81,31,99),W,H);seams(d,patch,W,H,thread=(217,193,141,170),width=.004,dash=.033)
    elif tag=='cape_edge':
        band(d,.78,W,H,(96,64,28,92),.20,.005)
        band(d,.28,W,H,(238,183,85,125),.43,.017)
        for j in range(17):
            x0=(j+.13)/17; x1=(j+.74)/17
            line(d,[(x0,.47+.019*math.sin(j)),(x1,.52+.019*math.cos(j*.8))],(252,226,162,255),.295,W,H)
    elif tag=='hood':
        poly(d,[(0,.0),(1,.0),(1,.20),(.85,.233),(.55,.19),(.364,.237),(.09,.229),(0,.17)],(217,153,67,118),W,H)
        seams(d,[(.5,0),(.49,.21),(.50,.45),(.48,.69),(.483,1)],W,H,thread=(175,178,150,151))
        band(d,.92,W,H,(167,166,123,136),.036,.008)
        seams(d,[(.10,.66),(.17,.56),(.229,.56)],W,H,thread=(181,148,106,210),dash=.026)
    elif tag=='sleeve':
        poly(d,[(.14,0),(.33,0),(.37,.45),(.29,.92),(.12,.92),(.11,.44)],(105,144,133,36),W,H)
        seams(d,[(.36,0),(.375,.27),(.38,.57),(.37,1)],W,H,thread=(183,176,139,157))
        band(d,.86,W,H,(138,113,68,115),.15,.011)
        seams(d,[(0,.891),(.3,.898),(.62,.888),(1,.898)],W,H,thread=(232,199,138,190),dash=.042)
        for k in range(3):line(d,[(.58,.44+k*.035),(.72,.426+k*.035)],(197,171,122,99),.011,W,H)
    elif tag=='pants':
        poly(d,[(.35,.17),(.67,.15),(.65,.61),(.40,.64)],(98,93,76,108),W,H)
        seams(d,[(.37,.19),(.67,.17),(.65,.61),(.40,.64),(.37,.19)],W,H,thread=(169,148,112,151),width=.006)
        band(d,.88,W,H,(25,37,29,71),.15,.03)
    elif tag=='boot':
        poly(d,[(.1,.42),(.91,.42),(1,.78),(.82,1),(.26,1),(.07,.88)],(110,79,49,114),W,H)
        band(d,.29,W,H,(34,38,31,96),.102,.021);band(d,.665,W,H,(187,150,94,115),.023,.054)
        band(d,.932,W,H,(193,177,142,99),.069,.017)
        seams(d,[(.23,0),(.23,.35),(.21,.60),(.22,1)],W,H,thread=(165,136,95,147),width=.007)
        for j in range(5):
            x0=.34+j*.068
            line(d,[(x0,.761),(x0+.088,.709)],(201,169,112,147),.008,W,H)
            line(d,[(x0+.02,.837),(x0+.072,.831)],(193,167,119,124),.006,W,H)
    elif tag=='bag':
        poly(d,[(.0,.04),(.27,.015),(.739,.022),(1,.049),(1,.59),(.864,.616),(.245,.56),(0,.57)],(201,172,111,125),W,H)
        seams(d,[(.01,.587),(.25,.593),(.39,.621),(.69,.618),(.86,.587),(.99,.611)],W,H,thread=(240,204,145,226),width=.009,dash=.042)
        seams(d,[(.20,.12),(.18,.37),(.205,.70),(.22,.97)],W,H,thread=(222,185,121,201),width=.005)
        seams(d,[(.75,.16),(.765,.48),(.745,.78),(.78,1)],W,H,thread=(227,183,113,184),width=.007)
        poly(d,[(.438,.66),(.602,.64),(.63,.859),(.453,.88)],(111,118,92,155),W,H)
        for j in range(3):line(d,[(.487+j*.036,.732),(.51+j*.036,.761)],(223,206,161,188),.012,W,H)
        band(d,.911,W,H,(77,65,48,53),.075,.022)
    elif tag=='strap':
        line(d,[(0,.15),(1,.15)],(41,32,28,193),.085,W,H)
        line(d,[(0,.88),(1,.88)],(40,28,25,182),.076,W,H)
        seams(d,[(0,.27),(1,.27)],W,H,thread=(205,166,113,178),dash=.021,width=.023)
        seams(d,[(0,.72),(1,.72)],W,H,thread=(202,161,101,178),dash=.021,width=.023)
    elif tag=='skin':
        for cx in [.4,.61]:
            ellipse=Image.new('RGBA',(W,H));p=ImageDraw.Draw(ellipse); p.ellipse(((cx-.115)*W,.46*H,(cx+.115)*W,.83*H),fill=(220,151,108,115));
            overlay.alpha_composite(ellipse.filter(ImageFilter.GaussianBlur(max(2,W*.047))))
        for j in range(15):
            rng=np.random.default_rng(seed+j);cx=.35+rng.random()*.30;cy=.59+rng.random()*.12;r=.005+rng.random()*.006
            d.ellipse(((cx-r)*W,(cy-r)*H,(cx+r)*W,(cy+r)*H),fill=(101,67,48,80))
    elif tag=='brass':
        tags=[(0,.15,.22),(.30,.58,.35),(.65,.43,.22),(.86,.11,.14),(.32,.08,.08)]
        for xx,yy,r in tags:d.ellipse(((xx-r)*W,(yy-r)*H,(xx+r)*W,(yy+r)*H),fill=(93,107,82,121))
        for j in range(14):
            xx=((j*19)%23)/23;yy=((j*11)%25)/25
            line(d,[(xx,yy),(xx+.07,yy-.058)],(229,192,132,142),.011,W,H)
    elif tag=='trim':
        band(d,.16,W,H,(180,155,108,94),.17,.012)
        seams(d,[(0,.19),(1,.19)],W,H,thread=(220,195,152,189),width=.018)
        seams(d,[(0,.81),(1,.81)],W,H,thread=(198,169,119,173),width=.016)
    elif tag=='sole':
        for k in range(6):
            for i in range(7):
                xx=i*.16+(.08 if k%2 else 0);yy=k*.19
                poly(d,[(xx,yy),(xx+.115,yy-.008),(xx+.095,yy+.071),(xx-.016,yy+.084)],(120,98,73,111),W,H)
    elif tag=='lining':
        for j in range(6):band(d,j*.18,W,H,(72,46,34,49),.046,.007)
    elif tag=='glove':
        seams(d,[(.19,0),(.165,.52),(.201,.94)],W,H,thread=(211,168,111,171),width=.014)
    im.alpha_composite(overlay)
    d=ImageDraw.Draw(im)
    # Salt flake and chipped paint as sparse brush marks rather than film grain.
    if tag not in ('skin','dark','sole'):
        rng=np.random.default_rng(seed+2461)
        for i in range(round(W*H/2350)):
            if i%3==0:
                px=rng.random()*W;py=rng.random()*H
                width=.7+rng.random()*3; height=.7+rng.random()*1.5
                d.ellipse((px,py,px+width,py+height),fill=(*tuple(np.minimum(np.array(colors[tag])+np.array([17,15,12]),255)),255))
    r=np.uint8(np.clip((rough[tag] + coarse*.025+meso*.018 + (.038*(1-y) if tag in ('rope','cape','coat') else 0))*255,0,255))
    m=np.uint8(np.clip((.65 + coarse*.09)*255,0,255)) if tag=='brass' else np.zeros((H,W),np.uint8)
    ao=np.uint8(np.clip((.97 + coarse*.017)*255,0,255))
    orm=Image.fromarray(np.stack([ao,r,m],axis=-1).astype(np.uint8),'RGB')
    return im.convert('RGB'),orm

def pack(dst,im,x,y,w,h,pad=4):
    dst.paste(im,(x,y))
    for a,area,b in [(im,(0,0,w,1),(x,y-pad)),(im,(0,h-1,w,h),(x,y+h))]:dst.paste(a.crop(area).resize((w,pad)),b)
    for a,area,b in [(im,(0,0,1,h),(x-pad,y)),(im,(w-1,0,w,h),(x+w,y))]:dst.paste(a.crop(area).resize((pad,h)),b)
    for i,j,ix,iy in [(0,0,x-pad,y-pad),(w-1,0,x+w,y-pad),(0,h-1,x-pad,y+h),(w-1,h-1,x+w,y+h)]:
        dst.paste(im.crop((i,j,i+1,j+1)).resize((pad,pad)),(ix,iy))

atlas=Image.new('RGB',(SIZE,SIZE),(42,54,51)); orm=Image.new('RGB',(SIZE,SIZE),(255,212,0))
for j,(tag,(x,y,w,h)) in enumerate(TILES.items()):
    a,o=draw_tile(tag,(w,h),407+127*j);pack(atlas,a,x,y,w,h);pack(orm,o,x,y,w,h)
atlas.save(OUT/'naufrage_albedo.png',compress_level=8)
atlas.save(OUT/'naufrage_albedo-web.jpg',quality=86,subsampling=1,optimize=True,progressive=False)
packed=orm.resize((512,512),Image.Resampling.LANCZOS)
a=np.asarray(packed).copy();a[:,:,0]=((a[:,:,0].astype(int)+2)//4*4).clip(0,255);a[:,:,1]=((a[:,:,1].astype(int)+3)//6*6).clip(0,255);a[:,:,2]=((a[:,:,2].astype(int)+6)//12*12).clip(0,255)
Image.fromarray(a).save(OUT/'naufrage_orm.png',compress_level=9,optimize=True)
print({p.name:p.stat().st_size for p in OUT.iterdir()})
