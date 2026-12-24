/** Extraction de cotes uniquement. À exécuter sur la source fd77ae8 exacte.
 * Aucun monde, modèle, prix, rendu ou asset vivant. */
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const src=process.argv[2]?resolve(process.argv[2]):resolve(import.meta.dirname,'../../../src');
const {createAutonomousDatum,deriveAutonomousGeometry}=await import(pathToFileURL(resolve(src,'construction-mezzanine-autonomous.ts')).href);
const {planAssembly}=await import(pathToFileURL(resolve(src,'construction-mezzanine-assembly.ts')).href);
const {foundationLengths,FND}=await import(pathToFileURL(resolve(src,'construction-foundation-stack.ts')).href);
const {J6}=await import(pathToFileURL(resolve(src,'construction-mezzanine.ts')).href);
const G=3,terrain=()=>({dry:true,y:G}),p=createAutonomousDatum('planche',{x:0,z:0,a:0},'fixed',terrain);assert(p.ok);
const D=deriveAutonomousGeometry(p.reference,'D',terrain),L=deriveAutonomousGeometry(p.reference,'L',terrain,{perimeter:'left'});assert(D.ok&&L.ok);
const num=v=>+v.toFixed(8),rel=v=>num(v-G);
for(const [label,unit] of [['D',D.raw],['L',L.raw]]){
 const foot=unit.stacks.map(f=>({id:f.request.id,x:f.request.x,z:f.request.z,family:f.request.family,socket:rel(f.socketY),tip:rel(f.tipY),length:f.length,parts:f.parts.map(v=>v.variant)}));
 assert(foot.length===4&&foot.every(f=>f.family==='P28'&&f.tip===-.08&&f.length===(label==='D'?3.05:1.4)));
 const owner=unit.volumes.filter(v=>!unit.stacks.some(f=>f.parts.some(k=>k.id===v.id))).map(v=>({id:v.id,x0:v.bounds.xMin,x1:v.bounds.xMax,z0:v.bounds.zMin,z1:v.bounds.zMax,y0:rel(v.yMin),y1:rel(v.yMax)}));
 const caps=owner.filter(v=>v.id.endsWith('-cap'));assert(caps.length===(label==='D'?1:2));assert(caps.every(v=>num(v.x1-v.x0)===1.8&&num(v.z1-v.z0)===.1&&num(v.y1-v.y0)===.96));
 console.log(label+' empreintes et volumes réels:');for(const v of owner)console.log(JSON.stringify(v));console.log(label+' stacks:');for(const f of foot)console.log(JSON.stringify(f));
}
assert.equal(foundationLengths().length,64);assert.deepEqual(FND.segments,[.05,.10,.20,.40,.80,1.60]);assert.equal(FND.base,.06);assert.equal(FND.head,.04);
console.log('Catalogue: '+JSON.stringify(FND)+'; rayon corps='+J6.radius+'; hauteur='+J6.bodyHeight);
const legal=new Map([['',''],['D','deck-front-cap'],['L','landing-low-cap,landing-high-cap'],['DL','deck-front-cap,landing-low-cap,landing-high-cap'],['LB','landing-high-cap'],['DLB','deck-front-cap,landing-high-cap'],['DLH','landing-low-cap'],['DLBH','']]);
for(let n=0;n<16;n++){const members=['D','L','B','H'].filter((_,i)=>n&(1<<i)),name=members.join(''),r=planAssembly(p.reference,members,terrain,members.includes('L')?{perimeter:'left'}:{});assert.equal(r.ok,legal.has(name),name);if(r.ok){const caps=r.plan.volumes.filter(v=>v.id.endsWith('-cap')).map(v=>v.id).join(',');assert.equal(caps,legal.get(name),name);console.log((name||'∅')+' : '+(caps||'aucun cap'))}else console.log(name+' : refus');}
console.log('PASS : dimensions D/L, 8 états légaux, stacks P28 et caps P0c exacts, terrain plat synthétique.');
