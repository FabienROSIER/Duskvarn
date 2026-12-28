from pathlib import Path
w=Path('src/construction-assist-witness.ts')
s=w.read_text()
needle='if(!drawn||!unobscured||seen.size!==parts.length||!exact(candidate,owner,key,root,parts))return false;'
assert s.count(needle)==1
s=s.replace(needle,"(globalThis as any).__murWitness={drawn,unobscured,seen:seen.size,parts:parts.length,exact:exact(candidate,owner,key,root,parts)};"+needle)
w.write_text(s)
r=Path('src/render.ts')
s=r.read_text()
needle='visible=!!center&&document.elementFromPoint(center.x,center.y)===canvas;if(endAssist(j6Drawn&&ghost===ag,visible))'
assert s.count(needle)==1
obs="""visible=!!center&&document.elementFromPoint(center.x,center.y)===canvas;if(ag.kind==='mur'){const box=passiveNoticeBounds(s)?.find(b=>b.kind==='ordinary-ghost')?.rect,rect=canvas.getBoundingClientRect(),ray=new T.Raycaster(),hits:Array<{x:number;y:number;mesh:string;point:number[]}>=[];if(box)for(const fx of [.1,.25,.5,.75,.9])for(const fy of [.1,.25,.5,.75,.9]){const x=box.left+(box.right-box.left)*fx,y=box.top+(box.bottom-box.top)*fy;if(document.elementFromPoint(x,y)!==canvas)continue;ray.setFromCamera(new T.Vector2((x-rect.left)/rect.width*2-1,1-(y-rect.top)/rect.height*2),lens);const hit=ray.intersectObjects(assistParts,false)[0];if(hit)hits.push({x,y,mesh:hit.object.uuid,point:hit.point.toArray()});}(globalThis as any).__murDraw={center,hit:center&&document.elementFromPoint(center.x,center.y)?.closest('#build-panel')?.id,visible,parts:assistParts.length,box,hits};}if(endAssist(j6Drawn&&ghost===ag,visible))"""
s=s.replace(needle,obs)
r.write_text(s)
