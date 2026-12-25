import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {triangleVariant} from '../src/caillebotis-triangles.ts';
import {newWorld,stock,place,serialize,restore} from '../src/world.ts';
const importResult=await import('../src/construction-formes-ui.ts').catch(error=>{
 if(error?.code!=='ERR_MODULE_NOT_FOUND'||!String(error.message).includes('construction-formes-ui.ts'))throw error;
 return null;
});
function api(){assert.ok(importResult,'Contrat de présentation des formes absent');return importResult;}
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');

test('formes : 101 angles réels avec trois familles exactes, même sélection que le variant Blender',()=>{
 const a=api(),pack={Caillebotis45:{name:'Caillebotis45'},Caillebotis90:{name:'Caillebotis90'},Caillebotis135:{name:'Caillebotis135'}};
 for(let angle=40;angle<=140;angle++){
  const base=angle<=67?45:angle<=112?90:135;
  assert.equal(a.triangleBaseAngle(angle),base);
  const identity=a.deckIdentity(angle);
  assert.deepEqual(identity,{icon:'caillebotis'+base,name:'Caillebotis '+angle+'°',catalogueName:'Caillebotis '+angle+'°'});
  const model=triangleVariant(pack as any,angle);
  assert.ok(model);assert.equal(model.part,pack['Caillebotis'+base],String(angle));
 }
});
test('formes : plan carré/générique et reset de catalogue, titre historique exact',()=>{
 const a=api(),square={icon:'caillebotis',name:'Caillebotis',catalogueName:'Caillebotis II'};
 for(const v of [undefined,null,NaN,Infinity,-45,0,39,141,72.5,'90']){
  assert.equal(a.triangleBaseAngle(v),undefined);
  assert.deepEqual(a.deckIdentity(v),square);
 }
 assert.deepEqual(a.activeDeckIdentity('caillebotis',73,true),square);
 assert.deepEqual(a.activeDeckIdentity('mur',90,false),square);
 assert.deepEqual(a.activeDeckIdentity('caillebotis',undefined,false),square);
 assert.deepEqual(a.activeDeckIdentity('caillebotis',73,false),a.deckIdentity(73));
});
test('formes : carte Camp dérivée du vrai achat, angle conservé après relecture et square inchangé',()=>{
 const a=api(),s=newWorld(42);s.atelier={...stock(s),bench2:true};s.bag={bois:100,pierre:100,fibre:20,baies:0};
 for(const [x,z,angleSol] of [[-38,3,45],[-38,6,73],[-35,6,90],[-35,3,135],[-32,6,undefined]] as const){
  Object.assign(s.player,{x,z:z+2});const p=angleSol===undefined?{x,z}:{x,z,angleSol};
  assert.ok(place(s,'caillebotis',p,0).ok);
 }
 const raw=serialize(s),reprise=restore(raw)!;assert.ok(reprise);assert.equal(serialize(reprise),raw);
 assert.deepEqual(reprise.buildings.map(b=>a.deckIdentity(b.angleSol).name),['Caillebotis 45°','Caillebotis 73°','Caillebotis 90°','Caillebotis 135°','Caillebotis']);
 assert.deepEqual(reprise.buildings.map(b=>a.deckIdentity(b.angleSol).icon),['caillebotis45','caillebotis90','caillebotis90','caillebotis135','caillebotis']);
 assert.equal(serialize(s),raw);
});
test('formes : seule une extension possédée devient terrasse, Palier n° et hauteur restent identifiables',()=>{
 const a=api(),base={id:'pose-12',ramp:true},simple=a.j2CampIdentity(base),terrace=a.j2CampIdentity({...base,extension:{id:'pose-13'}});
 assert.deepEqual(simple,{icon:'j2-kit',title:'Palier n° 12 · +72 cm',detail:'Quatre pilotis · Rampe reliée'});
 assert.deepEqual(a.j2CampIdentity({id:'pose-12'}),{icon:'j2-kit',title:'Palier n° 12 · +72 cm',detail:'Quatre pilotis · Rampe à relier'});
 assert.deepEqual(terrace,{icon:'j3-terrasse',title:'Terrasse · Palier n° 12',detail:'Huit pilotis · Terrasse 1,50 × 3 m · +72 cm · Rampe reliée'});
 assert.deepEqual(a.j2CampIdentity(base),simple);
});
test('formes : quatre SVG propres 24 px, aucun nouveau plan/recette, symboles existants préservés',()=>{
 const ids=['caillebotis','caillebotis45','caillebotis90','caillebotis135','j2-kit','j2-extension','j3-terrasse'];
 const shapes=ids.map(id=>html.match(new RegExp('<symbol id="plan-'+id+'" viewBox="0 0 24 24">(.+?)</symbol>'))?.[1]);
 assert.ok(shapes.every(Boolean),'symboles 24px présents');assert.equal(new Set(shapes).size,ids.length);
 assert.equal((html.match(/data-build="caillebotis"/g)??[]).length,1);
 assert.equal((html.match(/data-build="j2-extension"/g)??[]).length,1);
 assert.ok(!html.includes('data-build="caillebotis45"'));assert.ok(!html.includes('data-build="j3-terrasse"'));
 const deck=html.match(/<button[^>]*id="build-deck"[^>]*>(.*?)<\/button>/)?.[1];
 assert.ok(deck?.endsWith('</span>Caillebotis II'),'le dernier enfant doit rester le texte direct du plan historique');
});
