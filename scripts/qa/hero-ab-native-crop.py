#!/usr/bin/env python3
"""Compare only real full viewport PNGs and guarded measurement receipts.
Usage: python hero-ab-native-crop.py OLD_RUN NEW_RUN OUTPUT_DIR
No scaling, alignment transform, masks, fabricated renders, or automatic perception verdict.
"""
import hashlib,itertools,json,math,pathlib,sys,re
from PIL import Image,ImageChops
TIERS=('base','I','II')
POSES=('est','face')
VIEW=(844,390)
BOX=(382,130,462,230)
VERSIONS={'base':'base','I':'Hache1','II':'Hache2'}
PACKS=('heros-lisibilite','heros-lisibilite-v2')
def pack_name(p):
    m=re.search(r'/assets/(heros-(?:lisibilite-v2|lisibilite|ameliorations))-[^?]+\.glb$',p);return m.group(1) if m else None
def load(root,pack,out):
    expected=set(itertools.product(TIERS,POSES));results={}
    for path in root.rglob(pack+'-*-measure.json'):
        m=json.loads(path.read_text());k=(m['tier'],m['pose'])
        assert k in expected and k not in results and m['pack']==pack
        assert m['version']==VERSIONS[k[0]] and m['view']=={'width':844,'height':390}
        assert m['crop']=={'x':382,'y':130,'width':80,'height':100} and not m['errors']
        assert m['minNode']>5 and m['minBuilding']>6
        expected_position=(5.610516181681297,18.669827257236467,math.pi/2,499) if k[1]=='est' else (5.610516181681297,19.139827257236465,0,499.1)
        for state in (m['before'],m['after']):
            assert math.hypot(state['x']-expected_position[0],state['z']-expected_position[1])<.01
            assert abs(state['a']-expected_position[2])<.01 and expected_position[3]-1e-6<=state['t']<507
        assert abs(m['before']['t']-m['after']['t'])<8
        assert len(m['images'])==2
        if k[0]=='base': assert any('/hache-' in p for p in m['requests'])
        else: assert any(pack_name(p)==pack for p in m['requests'])
        assert all(pack_name(p)==pack for p in m['requests'] if pack_name(p))
        crops=[]
        for i,rec in enumerate(m['images'],1):
            p=path.parent/rec['file'];raw=p.read_bytes()
            assert len(raw)==rec['size'] and hashlib.sha256(raw).hexdigest()==rec['sha256']
            image=Image.open(p);assert image.format=='PNG' and image.size==VIEW
            c=image.convert('RGB').crop(BOX)
            assert c.size==(80,100)
            crop_path=out/(pack+'-'+k[0]+'-'+k[1]+'-'+str(i)+'-crop.png')
            c.save(crop_path)
            crops.append(c)
        assert ImageChops.difference(crops[0],crops[1]).getbbox() is None,('Non-stationary crop',pack,k)
        results[k]=(m,crops)
    assert set(results)==expected,('Missing/extra guarded measurements',pack,set(results),expected)
    return results
def delta(a,b):
    assert a.size==b.size
    d=ImageChops.difference(a,b)
    px=list(d.getdata())
    return {'pixels':len(px),'any_changed':sum(max(v)>0 for v in px),
            'channel_difference_gt8':sum(max(v)>8 for v in px),
            'mean_abs_rgb':sum(sum(v) for v in px)/(3*len(px)),
            'changed_bbox':d.getbbox()}
def main():
    old,new,out=map(pathlib.Path,sys.argv[1:]);out.mkdir(parents=True,exist_ok=False)
    A=load(old,PACKS[0],out);B=load(new,PACKS[1],out)
    records=[]
    for pose in POSES:
        allm=[x[(tier,pose)][0] for x in (A,B) for tier in TIERS]
        for x,y in itertools.combinations(allm,2):
            assert math.hypot(x['after']['x']-y['after']['x'],x['after']['z']-y['after']['z'])<.02
            assert abs(x['after']['a']-y['after']['a'])<.01
            assert abs(x['after']['t']-y['after']['t'])<8
        for tier in TIERS:
            a,ac=A[tier,pose];b,bc=B[tier,pose]
            assert a['fixtureSha256']==b['fixtureSha256'] and a['bag']==b['bag'] and a['atelier']==b['atelier']
            records.append({'pose':pose,'comparison':PACKS[0]+' repeat '+tier,'metric':delta(*ac)})
            records.append({'pose':pose,'comparison':PACKS[1]+' repeat '+tier,'metric':delta(*bc)})
            records.append({'pose':pose,'comparison':'old/new '+tier,'metric':delta(ac[0],bc[0])})
        for pack,data in ((PACKS[0],A),(PACKS[1],B)):
            for tier1,tier2 in itertools.combinations(TIERS,2):
                records.append({'pose':pose,'comparison':pack+' '+tier1+'/'+tier2,
                                'metric':delta(data[tier1,pose][1][0],data[tier2,pose][1][0])})
    report={'view':VIEW,'crop_xyxy':BOX,'records':records,
            'conclusion':'Pixel differences are not tool segmentation or perceptual validation. Inspect unscaled full shots and crops, compare repeat noise and occlusions. No verdict automated.'}
    (out/'pixel-measures.json').write_text(json.dumps(report,indent=2)+'\n')
    print(json.dumps(report,indent=2))
if __name__=='__main__':main()
