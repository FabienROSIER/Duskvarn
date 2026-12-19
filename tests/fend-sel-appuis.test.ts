import {strict as assert} from 'node:assert';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {Bone,Group,Vector3} from 'three';
import {bindFendActor} from '../src/fend-sel-actor.ts';

const feet=['FL','FR','BL','BR'] as const;
const dt=1/60;

/** Read the shipped GLB's rest joints: no fake biped proportions or texture decode in Node. */
function actor(){
  const glb=readFileSync(new URL('../src/assets/fend-sel.glb',import.meta.url));
  const {nodes,skins,scenes}=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
  const root=new Group();
  const hierarchy=nodes.map((n:any,i:number)=>{
    const o=skins[0].joints.includes(i)?new Bone():new Group();
    o.name=n.name;
    if(n.translation)o.position.fromArray(n.translation);
    if(n.rotation)o.quaternion.fromArray(n.rotation);
    if(n.scale)o.scale.fromArray(n.scale);
    return o;
  });
  for(const [i,n] of nodes.entries())for(const child of n.children??[])hierarchy[i].add(hierarchy[child]);
  for(const i of scenes[0].nodes)root.add(hierarchy[i]);
  root.updateMatrixWorld(true);
  return {root,update:bindFendActor(root)};
}
function point(root:Group,name:string){
  return root.getObjectByName(name)!.getWorldPosition(new Vector3());
}
const soles=(root:Group)=>feet.map(f=>point(root,'Sole_'+f));
const width=(root:Group)=>point(root,'Plate_L').distanceTo(point(root,'Plate_R'));

test('la fin de l’alerte charge les appuis vers l’arrière sans fermer les valves',()=>{
  const {root,update}=actor(),rest=soles(root);
  update('alerte',.55,false,{dt});
  const open=point(root,'Body'), firstWidth=width(root);
  update('alerte',1.05,false,{dt});
  const loaded=point(root,'Body');
  assert.ok(open.y-loaded.y>.14 && open.y-loaded.y<.24, 'transfert vertical court et perceptible');
  assert.ok(open.z-loaded.z>.07 && open.z-loaded.z<.15,'le poids part légèrement en arrière');
  assert.ok(width(root)>.64 && Math.abs(firstWidth-width(root))<.035,'les valves gardent leur signe');
  assert.ok(soles(root).every((p,i)=>p.distanceTo(rest[i])<.008),'les quatre pattes restent posées');
});

test('départ et réception passent par des poses continues, sans repousser le centre de collision',()=>{
  const {root,update}=actor(),body=()=>point(root,'Body');
  update('alerte',1.05,false,{dt});
  const loaded=body();
  update('charge',0,false,{dt});
  assert.ok(body().distanceTo(loaded)<.02,'le départ part de la fin de l’alerte, sans saut de tronc');
  update('charge',.2,false,{dt});
  assert.ok(body().z-loaded.z>.13,'le corps avance franchement sur la première poussée');
  update('charge',.67,false,{dt});
  const before=body();
  update('fuite',0,false,{dt});
  assert.ok(body().distanceTo(before)<.025,'le recul vient après la réception, pas à la coupe');
  let low=before.y;
  for(let i=1;i<=16;i++){update('fuite',i*dt,false,{dt});low=Math.min(low,body().y);}
  assert.ok(before.y-low>.025&&body().y-low>.045,'bref écrasement puis réouverture du corps');
  assert.deepEqual(root.position.toArray(),[0,0,0]);
});

test('sur le sol plat deux appuis diagonaux restent ancrés pendant que les autres passent',()=>{
  const {root,update}=actor(),ground=()=>0;
  let previous=soles(root),clearance=false,valid=0;
  update('traque',0,false,{dt,ground});
  for(let i=1;i<=108;i++){
    root.position.z=i*.033;
    update('traque',i*dt,false,{dt,ground});
    const p=soles(root);
    if(i>14){
      const lock=p.map((v,k)=>Math.hypot(v.x-previous[k].x,v.z-previous[k].z)<.008&&v.y<.018);
      if(lock[0]&&lock[3]||lock[1]&&lock[2])valid++;
      clearance||=p.some(v=>v.y>.07);
      assert.ok(p.every(v=>v.y>-.025),'semelle sous le sol plat');
    }
    previous=p;
  }
  assert.ok(valid>=65,'au moins deux vrais appuis diagonaux sur la majorité de la foulée, pas de patinage');
  assert.ok(clearance,'l’autre diagonale décolle');
});

test('un arrêt en pleine charge pose les pattes sans relancer de foulée',()=>{
  const {root,update}=actor(),ground=(x:number,z:number)=>.03*x+.05*z;
  const terrain=()=>{root.position.y=ground(root.position.x,root.position.z)+.026;};
  terrain();update('alerte',1,false,{dt,ground});
  for(let i=0;i<14;i++){root.position.z+=.13;terrain();update('charge',i*dt,false,{dt,ground});}
  for(let i=14;i<39;i++)update('charge',i*dt,false,{dt,ground});
  const landed=soles(root),before=point(root,'Body');
  assert.ok(landed.every(v=>Math.abs(v.y-ground(v.x,v.z))<.042),'les pattes trouvent la pente sans oscillation');
  update('charge',.67,false,{dt,ground});
  assert.ok(soles(root).every((p,i)=>p.distanceTo(landed[i])<.002),'aucun cycle quand le sol ne défile plus');
  assert.ok(before.distanceTo(point(root,'Body'))<.01);
});

test('mouvement réduit : les phases restent distinctes mais sans anticipation ni réception ajoutée',()=>{
  const {root,update}=actor(),tracks=()=>[...soles(root),point(root,'Body')];
  for(const phase of ['traque','alerte','charge','fuite'] as const){
    update(phase,0,true,{dt,ground:()=>0});
    const first=tracks(),opened=width(root);
    update(phase,.68,true,{dt,ground:()=>0});
    assert.ok(tracks().every((p,i)=>p.distanceTo(first[i])<1e-8));
    if(phase==='alerte')assert.ok(opened>.64);
  }
});

test('une patte en charge ne saute pas de plus de 38 cm d’une image à 60 Hz, même à la réception',()=>{
  const {root,update}=actor(),ground=()=>0;
  update('alerte',1.05,false,{dt,ground});
  let previous=soles(root),peak=0;
  for(let i=0;i<56;i++){
    root.position.z+=(i<41?7.9:-1.6)*dt;
    update(i<41?'charge':'fuite',i<41?i*dt:(i-41)*dt,false,{dt,ground});
    const p=soles(root);
    for(let k=0;k<4;k++)peak=Math.max(peak,p[k].distanceTo(previous[k]));
    previous=p;
  }
  assert.ok(peak<.38,'bond de pointe de '+peak.toFixed(3)+' m');
});
