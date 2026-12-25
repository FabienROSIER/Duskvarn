"""Verify exact cumulative source tree, parent repo containing hero commit & source checkout.
Usage: python verify-union.py /path/to/git /path/to/source-736abc
No changes, no runtime; build outputs and node_modules ignored.
"""
import sys,subprocess,json,pathlib,hashlib,os
repo=pathlib.Path(sys.argv[1]);source=pathlib.Path(sys.argv[2]);D=pathlib.Path(__file__).parent
hero='ab2c8acd81021adad9118069ec63a8e5d8d06af7';base='94526c72f1d3e14de3d673cd40b00cd4ac92438d'
def git(*a):return subprocess.check_output(['git','-C',str(repo),*a])
def tree(commit):
 out={}
 for l in git('ls-tree','-rz',commit).split(b'\0'):
  if not l:continue
  a,p=l.split(b'\t');mode,t,sha=a.decode().split();assert t=='blob';out[p.decode()]=(mode,sha)
 return out
def blob(p):
 b=os.readlink(p).encode() if p.is_symlink() else p.read_bytes()
 return hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()
H=tree(hero);B=tree(base);S={v['path']:(v['mode'],v['sha']) for v in json.loads((D/'station-delta.json').read_text())}
heroChanged={k for k in H.keys()|B.keys() if H.get(k)!=B.get(k)}
shared=heroChanged&set(S);assert shared=={'src/main.ts','src/render.ts'}
expected={**H,**S}
expected['src/main.ts']=('100644','a0195dce54ec709903f6596ec5890dfefdcccb5e')
expected['src/render.ts']=('100644','df4e9c01b64269cd8f49175ebceac6d6464a18b4')
assert all((source/p).exists() and blob(source/p)==sha for p,(mode,sha) in expected.items())
assert json.loads((source/'package.json').read_text())['version']=='0.1.132'
assert expected['src/world.ts']==H['src/world.ts']==B['src/world.ts']
assert expected['package.json']==H['package.json']==B['package.json']
tree_obj={}
for p,v in expected.items():
 *folders,leaf=p.split('/');node=tree_obj
 for k in folders:node=node.setdefault(k,{})
 node[leaf]=v
def hash_tree(node):
 entries=[]
 for key,val in node.items():
  name=key.encode()
  if isinstance(val,dict):entries.append((name+b'/',b'40000 '+name+b'\0'+bytes.fromhex(hash_tree(val))))
  else:entries.append((name,val[0].encode()+b' '+name+b'\0'+bytes.fromhex(val[1])))
 data=b''.join(v for k,v in sorted(entries))
 return hashlib.sha1(b'tree '+str(len(data)).encode()+b'\0'+data).hexdigest()
remote='2b80a9c7076bc6bf169846ba3181251800e75790';assert hash_tree(tree_obj)==remote
print('PASS',len(expected),'tracked blobs match, shared only main/render, GitHub exact tree',remote)
