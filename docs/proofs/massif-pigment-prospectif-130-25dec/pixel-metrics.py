"""Measure only existing proof pixels, no edits. Run adjacent to exact local source/proof."""
from PIL import Image
import numpy as np,hashlib,json
from pathlib import Path
root=Path(__file__).resolve().parent.parent/'dusk-massif-reparent-130-25dec/docs/proofs'
out={}
for f,header in [(root/'massif-p1d-b1-chrome-130/canonical-massif-actor-ii.png',74),(root/'massif-reparent-browser-130/massif-317-camp.png',91)]:
 a=np.asarray(Image.open(f).convert('RGB'),dtype=float);a=a[header:];h,w=a.shape[:2];yy,xx=np.indices((h,w));mask=~((xx>300)&(xx<700)&(yy>100)&(yy<435))
 sat=a.max(2)-a.min(2);mask&=(sat<42)
 L=a[:,:,0]*.2126+a[:,:,1]*.7152+a[:,:,2]*.0722
 d=np.abs(L[:,16:]-L[:,:-16]);dm=mask[:,16:]&mask[:,:-16]
 e=np.abs(L[16:,:]-L[:-16,:]);em=mask[16:,:]&mask[:-16,:]
 out[f.name]={'sha256':hashlib.sha256(f.read_bytes()).hexdigest(),'shape':list(a.shape),'n':int(mask.sum()),'rgb_median':np.median(a[mask],axis=0).tolist(),'rgb_p5_p95':np.percentile(a[mask],[5,95],axis=0).tolist(),'L_p5_p95':np.percentile(L[mask],[5,95]).tolist(),'chroma_median':float(np.median(sat[mask])),'local_L_gradient_p95_x_y_16px':[float(np.percentile(d[dm],95)),float(np.percentile(e[em],95))]}
(Path(__file__).parent/'pixel-metrics.json').write_text(json.dumps(out,indent=2)+'\n')
