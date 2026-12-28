import json,pathlib,zipfile,re
tokens=re.compile(r'Fichier original préservé|Confirmer la copie indépendante|Créer une aventure indépendante|Catalogue à actualiser|Aucun carnet alpin|Copie indépendante enregistrée|Carnets indisponibles|Copier la copie de secours|Copier la version principale')
def walk(v):
 if isinstance(v,str): return [v] if tokens.search(v) else []
 if isinstance(v,list): return [x for n in v for x in walk(n)]
 if isinstance(v,dict): return [x for n in v.values() for x in walk(n)]
 return []
for md in pathlib.Path('evidence').rglob('error-context.md'):
 print('ERROR CONTEXT',md); s=md.read_text()
 print('\n'.join(x for x in s.splitlines() if tokens.search(x) or 'alpin' in x.lower())[-10000:])
for z in pathlib.Path('evidence').rglob('trace.zip'):
 print('TRACE',z)
 with zipfile.ZipFile(z) as f:
  for name in f.namelist():
   if not name.endswith('.trace'): continue
   rows=[]
   for line in f.open(name):
    try: e=json.loads(line)
    except: continue
    typ=e.get('type')
    if typ=='frame-snapshot':
     sn=e.get('snapshot',{}); hits=walk(sn.get('html'))
     if hits: rows.append(('SN',sn.get('timestamp'),sn.get('snapshotName'),hits))
    elif typ in ('before','after','input','log'):
     v={k:e.get(k) for k in ('type','callId','startTime','endTime','apiName','method','params','message','error','beforeSnapshot','afterSnapshot') if k in e}
     rows.append(v)
   print('FILE',name,'ROWS',len(rows))
   for row in rows[-180:]: print(json.dumps(row,ensure_ascii=False)[:2000])
