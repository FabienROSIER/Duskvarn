import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {assemble,newWorld,place,recipeState,recipes,serialize,stock,type State} from '../src/world.ts';
import {axeUiPresentation,axeUiRecipeLabel} from '../src/axe-ui.ts';

const ids=['pic','pick2','cape','jacket2'] as const;
const native=(s:State,id:string)=>recipeState(s,recipes.find(r=>r.id===id)!).why;
function paidBase(){
 const s=newWorld(42);s.bag={bois:80,pierre:50,fibre:50,baies:0};
 assert.ok(place(s,'etabli',{x:s.player.x-2,z:s.player.z},0).ok);
 const pay=(id:string)=>assert.ok(assemble(s,id).ok,id);
 pay('axe');for(let i=0;i<12;i++)pay('planche');for(let i=0;i<10;i++)pay('corde');pay('bench2');pay('pic');pay('cape');
 return {s,pay};
}
type GearContext={pic:{owned:boolean;improved:boolean;actual:string;status:string};cape:{owned:boolean;improved:boolean;actual:string;status:string};inactive:boolean};
function context(s:State,pic:string,cape:string,status='blender',inactive=false):GearContext{
 return {pic:{owned:!!s.atelier?.pic,improved:!!s.atelier?.pick2,actual:pic,status},cape:{owned:!!s.atelier?.cape,improved:!!s.atelier?.jacket2,actual:cape,status},inactive};
}
function labels(s:State,gear:GearContext){
 const axe=axeUiPresentation({armed:s.axe,actual:'base',baseStatus:'blender',packStatus:'blender'});
 return ids.map(id=>axeUiRecipeLabel(id,native(s,id),axe,gear));
}
test('deux vrais achats II : seul le modèle actuellement monté est équipé, sinon l’objet reste acquis',()=>{
 const {s,pay}=paidBase();assert.deepEqual(labels(s,context(s,'base','base')),['Équipé','','Équipé','']);
 pay('pick2');pay('jacket2');const raw=serialize(s);
 assert.deepEqual(ids.map(id=>native(s,id)),['Équipé','Équipé','Équipé','Équipé']);
 assert.deepEqual(labels(s,context(s,'base','base')),['Acquis','Acquis · I provisoire','Acquis','Acquis · I provisoire']);
 assert.deepEqual(labels(s,context(s,'Pic','Veste')),['Acquis','Équipé','Acquis','Équipé']);
 assert.deepEqual(labels(s,context(s,'Pic','base')),['Acquis','Équipé','Acquis','Acquis · I provisoire']);
 assert.equal(serialize(s),raw);
});
test('absence, attente et montage valide après retry : jamais équipé fictif',()=>{
 const {s,pay}=paidBase();pay('pick2');pay('jacket2');const raw=serialize(s);
 assert.deepEqual(labels(s,context(s,'none','none','indisponible')),['Acquis','Acquis · indisponible','Acquis','Acquis · indisponible']);
 assert.deepEqual(labels(s,context(s,'none','none','chargement')),['Acquis','Acquis · chargement','Acquis','Acquis · chargement']);
 assert.deepEqual(labels(s,context(s,'base','base','blender')),['Acquis','Acquis · I provisoire','Acquis','Acquis · I provisoire']);
 assert.deepEqual(labels(s,context(s,'Pic','Veste','blender')),['Acquis','Équipé','Acquis','Équipé']);
 assert.deepEqual(labels(s,context(s,'Pic','Veste','blender',true)),['Acquis','Acquis','Acquis','Acquis']);
 assert.equal(serialize(s),raw);
});
test('propriétaire I : modèle II stale, absence et refus historiques',()=>{
 const {s}=paidBase(),raw=serialize(s);
 assert.deepEqual(labels(s,context(s,'Pic','Veste')),['Acquis · chargement','','Acquis · chargement','']);
 assert.deepEqual(labels(s,context(s,'none','none','indisponible')),['Acquis · indisponible','','Acquis · indisponible','']);
 assert.deepEqual(labels(s,context(s,'base','base')),['Équipé','','Équipé','']);
 const axe=axeUiPresentation({armed:true,actual:'base'}),gear=context(s,'base','base');
 for(const reason of ['Établi II requis','Matériaux manquants','Accoste d’abord','Équipement 3D indisponible']){
  assert.equal(axeUiRecipeLabel('pick2',reason,axe,gear),reason);
  assert.equal(axeUiRecipeLabel('jacket2',reason,axe,gear),reason);
 }
 assert.equal(serialize(s),raw);
});
