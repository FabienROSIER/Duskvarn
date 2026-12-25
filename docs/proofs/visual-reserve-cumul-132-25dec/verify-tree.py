import os,hashlib,sys
n=0
def sha(typ,b):return hashlib.sha1(typ+b' '+str(len(b)).encode()+b'\0'+b).hexdigest()
def walk(d,root=False):
 global n
 items=[]
 for x in os.scandir(d):
  if root and x.name in ('node_modules','dist','test-results','playwright-report'):continue
  if x.name=='__pycache__': continue
  b=os.fsencode(x.name)
  if x.is_symlink():mode=b'120000';h=sha(b'blob',os.fsencode(os.readlink(x.path)));n+=1;sort=b
  elif x.is_dir(follow_symlinks=False):mode=b'40000';h=walk(x.path);sort=b+b'/'
  else:mode=b'100755' if x.stat().st_mode & 0o100 else b'100644';h=sha(b'blob',open(x.path,'rb').read());n+=1;sort=b
  items.append((sort,mode+b' '+b+b'\0'+bytes.fromhex(h)))
 return sha(b'tree',b''.join(v for _,v in sorted(items)))
h=walk(sys.argv[1],True);print('UNION',h,'blobs',n);assert n==2189
if len(sys.argv)>2:assert h==sys.argv[2]
