"""Mesure de vraies images studio à la taille native ; pas d'édition d'image ni de faux rendu."""
from PIL import Image
from pathlib import Path
import sys,json,statistics
p=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).parent
r=json.loads((p/'studio-projection.json').read_text())
report=[]
for m in r:
 if not m['native_camera_scale']:continue
 im=Image.open(p/m['file']).convert('RGB');assert im.size==(m['width'],m['height'])
 def sample(p):
  x,y=map(lambda q:int(round(q-.5)),p);v=im.getpixel((x,y));return sum(w*c for w,c in zip((.2126,.7152,.0722),v))
 a=[sample(q) for band in m['key_points_base'] for q in band];b=[sample(q) for band in m['key_points_porteur'] for q in band];diff=[x-y for x,y in zip(a,b)]
 ca=[sample(x) for x in m['center_points_base']];cb=[sample(x) for x in m['center_points_porteur']];positive=sum(d>8 for d in diff)
 record={'file':m['file'],'projected_width_px':m['projected_width_px'],'key_median_base':round(statistics.median(a),2),'key_median_porteur':round(statistics.median(b),2),'key_median_difference':round(statistics.median(diff),2),'key_darker_over_8':positive,'sampled_key_points':len(diff),'center_median_base':round(statistics.median(ca),2),'center_median_porteur':round(statistics.median(cb),2),'key_differences':[round(d,2) for d in diff],'with_crates':m['with_crates'],'yaw_deg':m['yaw_deg']};report.append(record)
 assert len(diff)==16 and statistics.median(diff)>20 and abs(statistics.median(ca)-statistics.median(cb))<8,record
 if m['with_crates']:assert m['yaw_deg']==45 and positive>=10 and min(m['projected_width_px'])>42,record
 else:assert positive==16 and 30<=min(m['projected_width_px'])<=max(m['projected_width_px'])<=36,record
 print(json.dumps(record,ensure_ascii=False))
assert len(report)==3
(p/'studio-contrast.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
print('GREEN studio projection native : 3 comparatifs, contraste mesuré sur géométrie réellement rendue')
