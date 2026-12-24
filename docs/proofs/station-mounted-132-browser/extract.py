import zipfile,glob,json,pathlib,hashlib
root=pathlib.Path('/tmp/dusk-station-browser-132')
out=root/'evidence'
targets=[
 ('pac-d948','kwkc@195','achat-bench-refuse.jpg'),
 ('pac-d948','kwkc@201','pause-provisoires.jpg'),
 ('car-e34','kwkc@513','cartes-provisoires.jpg'),
 ('car-e34','kwkc@533','carte-scierie-monte.jpg'),
 ('ach-b239','kwkc@651','achat-neuf-refuse.jpg'),
 ('ach-b239','kwkc@669','achat-neuf-scierie-monte.jpg'),
]
for slug,call,name in targets:
 f=next(p for p in root.glob('results/*/trace.zip') if slug in str(p))
 z=zipfile.ZipFile(f)
 d=[json.loads(l) for l in z.read('1-trace.trace').splitlines()]
 end=next(r['endTime'] for r in d if r['type']=='after' and r.get('callId')==call)
 before=next(r for r in d if r['type']=='before' and r.get('callId')==call)
 frames=[r for r in d if r['type']=='screencast-frame']
 frame=min(frames,key=lambda r:abs(r['timestamp']-end))
 b=z.read('resources/'+frame['file']+'.jpeg') if 'resources/'+frame['file']+'.jpeg' in z.namelist() else z.read('resources/'+frame['file'].split('/')[-1]) if 'resources/'+frame['file'].split('/')[-1] in z.namelist() else z.read(frame['file'])
 (out/name).write_bytes(b)
 print(name,slug,call,'after',end,'frame',frame['timestamp'],'delta',round(frame['timestamp']-end,2),'source',frame['file'],'sha256',hashlib.sha256(b).hexdigest())
