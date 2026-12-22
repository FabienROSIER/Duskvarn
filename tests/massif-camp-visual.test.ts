import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Vector3} from 'three';
import {readMassifSession,saveMassifSession,presentationMassif} from '../src/massif.ts';
import {massifCampGeometry,massifCampFireBurns} from '../src/massif-camp.ts';
const lib=async()=>{const m=await import('../src/massif-camp-visual.ts').catch(e=>{if(e?.code!=='ERR_MODULE_NOT_FOUND')throw e;return {} as any;});assert.equal(typeof m.makeMassifCampView,'function');return m;};
const fixture=(seed:number)=>{const raw=readFileSync(new URL('../experiments/massif-camp-recovery/fixtures/'+seed+'-camp.json',import.meta.url),'utf8'),s=readMassifSession(raw);assert.ok(s);assert.equal(saveMassifSession(s),raw);return s;};
const close=(a:number,b:number,e=.0001)=>assert.ok(Math.abs(a-b)<e,`${a} != ${b}`);
for(const seed of [42,317])test('camp exact, foyer, vraie couverture, sans mutation '+seed,async()=>{
 const api=await lib(),s=fixture(seed),raw=saveMassifSession(s),g=massifCampGeometry(s)!,v=api.makeMassifCampView(null,null);assert.ok(g.roof&&g.fire);
 v.sync(s,null);v.group.updateMatrixWorld(true);
 assert.ok(v.group.getObjectByName('massif-camp-roof')!.visible);
 for(const [i,p] of g.roof.feet.entries()){
  const m=v.group.getObjectByName('massif-camp-roof-foot-'+i)!;
  const bottom=m.localToWorld(new Vector3(0,0,0)),top=m.localToWorld(new Vector3(0,1,0));
  close(bottom.x,p.x);close(bottom.y,p.y);close(bottom.z,p.z);close(top.y,g.roof.underside);
 }
 assert.equal(v.group.getObjectByName('massif-camp-flame')!.visible,massifCampFireBurns(s));
 assert.equal(saveMassifSession(s),raw);
 v.sync(null,null);assert.equal(v.group.visible,false);v.dispose();v.dispose();assert.equal(v.group.children.length,0);
});
const url=(path:string)=>'data:model/gltf-binary;base64,'+readFileSync(new URL(path,import.meta.url)).toString('base64');
test('vrais GLB : assets, quatre pieds, voile et relief foyer sur deux camps, pose prospectif pure',async()=>{
 const globals=globalThis as any,keys=['self','createImageBitmap','ProgressEvent'],save=keys.map(k=>[k,Object.getOwnPropertyDescriptor(globals,k)] as const);
 try{
  globals.self=globalThis;globals.createImageBitmap=async()=>({width:512,height:512});globals.ProgressEvent??=class extends Event{constructor(t:string,o:any){super(t);Object.assign(this,o);}};
  const api=await lib(),v=api.makeMassifCampView(url('../src/assets/abri-alpin.glb'),url('../src/assets/foyer.glb'));await v.ready;
  assert.deepEqual(v.status(),{roof:'blender',fire:'blender'});
  for(const seed of [42,317]){
   const s=fixture(seed),raw=saveMassifSession(s),g=massifCampGeometry(s)!,d=presentationMassif(s)!;
   v.sync(s,null);v.group.updateMatrixWorld(true);
   const r=g.roof!;
   for(const [i,p] of r.feet.entries()){
    const m=v.group.getObjectByName('massif-camp-roof-foot-'+i)!;
    close(m.localToWorld(new Vector3()).y,p.y);close(m.localToWorld(new Vector3(0,1,0)).y,r.underside);
   }
   const hearth=v.group.getObjectByName('massif-camp-fire')!.children.find((m:any)=>m.geometry?.getAttribute('position')?.count===1194)! as any;
   assert.ok(hearth);let maxRadius=0;const pos=hearth.geometry.getAttribute('position');
   for(let i=0;i<pos.count;i++)maxRadius=Math.max(maxRadius,Math.hypot(pos.getX(i),pos.getZ(i))*.59);
   assert.ok(maxRadius<=g.fire!.radius);
   const table=JSON.parse(readFileSync(new URL('../src/assets/foyer-islands.json',import.meta.url),'utf8'));
   for(const stone of table.parts.filter((p:any)=>p.kind==='stone'))for(const i of stone.baseVertices){
    const p=hearth.localToWorld(new Vector3(pos.getX(i),pos.getY(i),pos.getZ(i)));assert.ok(p.y<=d.site.height(p)+.0001,'pied pierre flottant');
   }
   const {previewMassifCamp,removeMassifCamp}=await import('../src/massif-camp.ts');
   const roof=s.camp!.roof!;assert.ok(removeMassifCamp(s,'toit').ok);
   const preview=previewMassifCamp(s,'toit',roof,roof.a);assert.ok(preview.ok);
   const before=saveMassifSession(s);v.sync(s,{kind:'toit',geometry:preview.geometry});
   assert.equal(v.group.getObjectByName('massif-camp-roof')!.visible,false);assert.equal(v.group.getObjectByName('massif-ghost-roof')!.visible,true);
   assert.equal(saveMassifSession(s),before);v.sync(s,null);assert.equal(v.group.getObjectByName('massif-ghost-roof')!.visible,false);assert.notEqual(before,raw);
  }
  v.dispose();
  const late=api.makeMassifCampView(url('../src/assets/abri-alpin.glb'),url('../src/assets/foyer.glb'));late.dispose();await late.ready;assert.equal(late.group.children.length,0);
 }finally{for(const [k,d] of save){if(d)Object.defineProperty(globals,k,d);else delete globals[k];}}
});
test('pluie native : abri couvre foyer, retrait s’éteint et voile à vraie couverture',async()=>{
 const api=await lib(),s=fixture(42),g=massifCampGeometry(s)!,v=api.makeMassifCampView(null,null);
 const {removeMassifCamp}=await import('../src/massif-camp.ts');
 // Temps de pluie connu et déjà vérifié par moteur; état de présentation seulement.
 const {walkMassif}=await import('./massif-recovery-fixture.ts');walkMassif(s,{x:g.roof!.x+1.15,z:g.roof!.z});
 assert.ok(presentationMassif(s)!.exposure.covered);s.core.world.t=1510;assert.ok(massifCampFireBurns(s));v.sync(s,null);
 const cloth=v.group.getObjectByName('massif-camp-roof-cloth')! as any;assert.equal(cloth.material.opacity,.31);
 assert.ok(v.group.getObjectByName('massif-camp-flame')!.visible);
 assert.ok(removeMassifCamp(s,'toit').ok);assert.equal(massifCampFireBurns(s),false);v.sync(s,null);
 assert.equal(v.group.getObjectByName('massif-camp-flame')!.visible,false);
 assert.ok(v.group.getObjectByName('massif-camp-fire')!.visible);v.dispose();
});
test('la vue foyer voile la toile existante même hors couverture, sans changer l’état thermique',async()=>{const {makeMassifCampView}=await lib();const s=readMassifSession(readFileSync(new URL('../experiments/massif-camp-recovery/fixtures/42-camp.json',import.meta.url),'utf8'))!,v=makeMassifCampView(null,null);assert.equal(presentationMassif(s)!.exposure.covered,false);const raw=saveMassifSession(s);v.sync(s,null,true);const cloth=v.group.getObjectByName('massif-camp-roof-cloth') as any;assert.equal(cloth.material.opacity,.31);v.sync(s,null,false);assert.equal(cloth.material.opacity,1);assert.equal(saveMassifSession(s),raw);v.dispose();});
