/** Native terrain samples for Blender studio only; no new runtime geometry. */
import {readFileSync,writeFileSync} from 'node:fs';
import {massifBaseSite,readMassifSession} from '../../src/massif.ts';
const d=new URL('../../experiments/massif-ancien-chantier/',import.meta.url),R=JSON.parse(readFileSync(new URL('MESURES.json',d),'utf8')).records;
for(const r of R){
 const f=massifBaseSite(readMassifSession(readFileSync(new URL(`fixtures/${r.seed}-repare.json`,d),'utf8'))!),a=r.geometry.full.assise,points:number[][]=[];const nx=101,nz=71;
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const u=-5+i*.1,v=-3.5+j*.1;points.push([u,-v,f.height({x:a.x+u,z:a.z+v})-a.top]);}
 const observers=r.geometry.sight.map((p:{x:number,z:number})=>[p.x-a.x,-(p.z-a.z),f.height(p)-a.top+1.55]);
 writeFileSync(`/tmp/chantier-ground-${r.seed}.json`,JSON.stringify({nx,nz,points,observers}));
}
