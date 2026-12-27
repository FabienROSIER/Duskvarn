import test from 'node:test';
import assert from 'node:assert/strict';
import * as jeu from '../src/world.ts';
import {auxOuvrages,agir} from './goulet-ouvrages-fixture.ts';
import {actualCiteModel} from './cite-blender-fixture.ts';
for(const seed of [42,233])test('Halle '+seed+' : l’anneau est localisé par rapport au vrai treuil, pas une direction GPS',()=>{
 const {s,to,site}=auxOuvrages(seed,'halle'),bag={...s.bag},before=jeu.serialize(s);
 assert.equal(jeu.aideOuvrageGoulet(s)?.hint,'Le treuil du caisson relie deux appuis, sans matériaux.');
 assert.equal(jeu.serialize(s),before);
 const delie=agir(s);assert.ok(delie.ok);
 assert.equal(delie.why,'Deux appuis : anneau en cuivre pour le ponton, muret pour les terrasses. Rien n’est déplacé.');
 assert.equal(s.chantierCite,undefined);assert.equal(s.cite,undefined);
 // Out of range of both real appuis, no active choice offered.
 for(const p of [{x:39.6,z:site.halle.z},{x:41,z:5.8*site.sign}]){
  to(p,.15);assert.equal(jeu.footInteraction(s).kind,'none');
  const raw=jeu.serialize(s);const hint=jeu.aideOuvrageGoulet(s);
  assert.deepEqual(hint,{hint:'Anneau près du treuil, muret bas au bout du même quai.'});
  assert.equal(jeu.serialize(s),raw);
 }
 to(site.appuis.terrasses);assert.match(jeu.aideOuvrageGoulet(s)!.hint,/Muret/);
 assert.equal(jeu.act(s),'fixer-caisson');assert.equal(s.chantierCite?.appui,'terrasses');jeu.annulerFixation(s);
 to({x:39.6,z:site.halle.z},.15);
 assert.deepEqual(jeu.aideOuvrageGoulet(s),{hint:'Anneau près du treuil, muret bas au bout du même quai.'});
 to(site.appuis.ponton);assert.match(jeu.aideOuvrageGoulet(s)!.hint,/Anneau/);
 assert.equal(jeu.act(s),'fixer-caisson');assert.equal(s.chantierCite?.appui,'ponton');jeu.annulerFixation(s);
 assert.equal(s.cite,undefined);assert.deepEqual(s.bag,bag);
 to({x:41,z:0});assert.equal(jeu.aideOuvrageGoulet(s),null);
});
test('Le vrai anneau ouvre une silhouette ronde lisible en portrait, au même socle',async()=>{
 const T=await import('three');const {makeCiteScene}=await import('../src/cite-scene.ts');const {siteCite}=await import('../src/cite.ts');const asset=await actualCiteModel();
 for(const seed of [42,233]){
  const site=siteCite(seed),r=makeCiteScene(seed);r.useBlender(asset.model);const ring=r.root.getObjectByName('CiteAnneau') as T.Mesh;
  assert.ok(ring);assert.equal(ring.position.x,site.appuis.ponton.x);assert.equal(ring.position.z,9.52*site.sign);
  const box=new T.Box3().setFromObject(ring);assert.ok(Math.abs(box.min.y-1.315)<.002&&Math.abs(box.max.y-2.705)<.002,'socle et anneau réunis, même contact et sommet');
  const w=320,h=480,aspect=w/h,y=Math.min(28.7,Math.max(20.7,23.9+(1-aspect)*7.4))*.84*.5;
  const cam=new T.OrthographicCamera(-y*aspect,y*aspect,y,-y,.18,176),p=.785,focus=new T.Vector3(site.appuis.ponton.x,1.25+.39,site.appuis.ponton.z);
  cam.position.set(focus.x,focus.y+Math.sin(p)*62,focus.z+Math.cos(p)*62);cam.lookAt(focus);cam.updateMatrixWorld(true);
  r.root.updateMatrixWorld(true);
  const center=ring.position.clone().project(cam);
  const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(center.x,center.y),cam);const intersects:T.Intersection[]=[];T.Mesh.prototype.raycast.call(ring,ray,intersects);assert.equal(intersects.length,0,'vrai trou, pas symbole peint');
  const screen=(x:number,y:number)=>new T.Vector3(ring.position.x+x,ring.position.y+y,ring.position.z).project(cam);
  const half=.37,left=screen(-half,0),right=screen(half,0),top=screen(0,half),bottom=screen(0,-half);
  assert.ok((right.x-left.x)*w/2>=15);assert.ok((top.y-bottom.y)*h/2>=10.8);
  assert.ok((ring.geometry.index?.count??ring.geometry.attributes.position!.count)/3<=428);r.detachBlender();
 }
 asset.dispose();
});

for(const seed of [42,233])test('Halle '+seed+' : appui direct, aperçu annulable sans ouvrir le terrain ni altérer le carnet',()=>{
 const {s,to,site}=auxOuvrages(seed,'halle');
 for(const option of ['ponton','terrasses'] as const){
  to(site.appuis[option],.15);const raw=jeu.serialize(s),foot=jeu.footInteraction(s);
  assert.equal(foot.kind,'cite-caisson');assert.equal(jeu.footActionReady(s,foot),true);
  assert.equal(jeu.fixerCaisson(s,option).ok,false);
  assert.equal(jeu.act(s),'fixer-caisson');assert.equal(jeu.serialize(s),raw);
  assert.equal(s.chantierCite?.appui,option);assert.equal(s.cite,undefined);
  assert.equal(jeu.fixerCaisson(jeu.restore(raw)!,option).ok,false);
  jeu.annulerFixation(s);assert.equal(s.chantierCite,undefined);assert.equal(jeu.serialize(s),raw);
 }
 to({x:41,z:4.8*site.sign});assert.equal(jeu.aideOuvrageGoulet(s),null);assert.match(agir(s).why,/Approche une branche/);
 to(site.appuis.ponton);assert.equal(jeu.act(s),'fixer-caisson');assert.match(jeu.fixerCaisson(s,'ponton').why,/Chapitre de la Cité accompli/);
 assert.equal(jeu.aideOuvrageGoulet(s),null);assert.deepEqual(s.cite,{ouvrage:'ponton'});
});
