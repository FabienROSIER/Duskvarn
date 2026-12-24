import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,stock,place,manage,restore,serialize,salvage,salvageText,canPlace,dist} from '../src/world.ts';
import {fixtureMurFerrure} from './fours-fixture.ts';
import {readClochesSession,saveClochesSession} from '../src/cloches-session.ts';
import {placeFerrure,ferrureStock,manageClochesSession} from '../src/fours.ts';

function camp(){
 const s=newWorld(118);
 Object.assign(s.player,{x:-9,z:14.3});
 s.bag={bois:50,pierre:50,fibre:50,baies:0};
 s.atelier={...stock(s),planche:3,corde:2};
 assert.ok(place(s,'etabli',{x:-11,z:14.5},0).ok);
 const before={...s.bag},atelier={...stock(s)};
 assert.ok(place(s,'mur',{x:-9,z:17},0).ok);
 const wall=s.buildings.at(-1)!;
 assert.equal(salvage(s,wall).planche,0);
 assert.equal(salvage(s,wall).corde,0);
 assert.ok(manage(s,wall.id,'brace').ok);
 assert.equal(stock(s).planche,atelier.planche-2);assert.equal(stock(s).corde,atelier.corde-1);
 assert.equal(manage(s,wall.id,'brace').ok,false);
 return {s,wall,before,atelier};
}
test('le Mur II rend ses pièces réellement payées, une seule fois après reprise',()=>{
 const {s,wall,before,atelier}=camp(),raw=serialize(s),r=restore(raw)!;
 const braced=r.buildings.find(b=>b.id===wall.id)!;
 assert.equal(serialize(r),raw);
 assert.deepEqual(salvage(r,braced),{materials:{bois:3,pierre:0,fibre:1,baies:0},planche:2,corde:1});
 assert.equal(salvageText(r,braced),'3 bois · 1 fibre · 2 planches · 1 corde');
 const removed=manage(r,wall.id,'remove');
 assert.ok(removed.ok);
 assert.ok(removed.why.includes(salvageText(s,wall)));
 assert.deepEqual(r.bag,before);assert.deepEqual(stock(r),atelier);
 const after=serialize(r);
 assert.equal(manage(r,wall.id,'remove').ok,false);assert.equal(serialize(r),after);
});
test('le démontage refuse tout si le sac ou les pièces de renfort ne tiennent pas',()=>{
 const {s,wall}=camp();
 const original={bag:{...s.bag},atelier:{...stock(s)}};
 for(const [which,value] of [['bois',1_000_000],['planche',98],['corde',99]] as const){
   s.bag={...original.bag};s.atelier={...original.atelier};
   if(which==='bois')s.bag.bois=value;
   else if(which==='planche')s.atelier.planche=value;else s.atelier.corde=value;
   const before=serialize(s);
   assert.equal(manage(s,wall.id,'remove').ok,false,which);
   assert.equal(serialize(s),before);
 }
 s.bag={...original.bag};s.atelier={...original.atelier,planche:97,corde:98};
 assert.ok(manage(s,wall.id,'remove').ok);
 assert.equal(stock(s).planche,99);assert.equal(stock(s).corde,99);
});
test('le mur ferré et renforcé rend une seule paire de sabots et ses pièces de bois, atomiquement',()=>{
 const {raw,point,orientation}=fixtureMurFerrure(42),session=readClochesSession(raw)!,s=session.world;
 assert.equal(ferrureStock(session),1);
 assert.ok(placeFerrure(session,point,orientation).ok);
 const wall=s.buildings.at(-1)!;assert.equal(ferrureStock(session),0);
 s.bag={bois:50,pierre:50,fibre:50,baies:0};
 let site:{x:number;z:number}|undefined;
 for(let dx=-3;dx<=3&&!site;dx+=.5)for(let dz=-3;dz<=3&&!site;dz+=.5){
   const q={x:s.player.x+dx,z:s.player.z+dz};
   if(dist(s.player,q)<=3.5&&dist(point,q)<=3.5&&canPlace(s,'etabli',q,0).ok)site=q;
 }
 assert.ok(site);assert.ok(place(s,'etabli',site,0).ok);
 s.atelier={...stock(s),planche:2,corde:1};
 assert.ok(manageClochesSession(session,wall.id,'brace').ok);
 const loaded=readClochesSession(saveClochesSession(session))!,w=loaded.world;
 assert.equal(ferrureStock(loaded),0);assert.equal(stock(w).planche,0);assert.equal(stock(w).corde,0);
 stock(w).planche=98;
 let before=saveClochesSession(loaded);
 assert.equal(manageClochesSession(loaded,wall.id,'remove').ok,false);
 assert.equal(saveClochesSession(loaded),before);assert.equal(ferrureStock(loaded),0);
 stock(w).planche=0;stock(w).corde=0;
 const bag={...w.bag};
 const removed=manageClochesSession(loaded,wall.id,'remove');
 assert.ok(removed.ok);assert.ok(removed.why.includes('Paire de sabots récupérée'));
 assert.equal(ferrureStock(loaded),1);assert.equal(stock(w).planche,2);assert.equal(stock(w).corde,1);
 assert.deepEqual(w.bag,{...bag,bois:bag.bois+3,fibre:bag.fibre+1});
 before=saveClochesSession(loaded);
 assert.equal(manageClochesSession(loaded,wall.id,'remove').ok,false);assert.equal(saveClochesSession(loaded),before);
});
