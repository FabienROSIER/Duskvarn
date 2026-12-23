import assert from 'node:assert/strict';
import {writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
const [root,output]=process.argv.slice(2);
assert.ok(root&&output,'Usage: make-night-fixtures.mts <clone-jeu-gelé> <sortie>');
const load=(file:string)=>import(pathToFileURL(resolve(root,file)).href);
const W=await load('src/world.ts'),{matinSansHache}=await load('tests/cap-camp-fixture.ts'),{bouche,marcher,jusqua}=await load('tests/premiere-nuit-fixture.ts'),{approachHint}=await load('src/approche-ui.ts');
mkdirSync(output,{recursive:true});
for(const seed of [42,317]){
 const s=matinSansHache(seed);jusqua(s,1759);
 marcher(s,bouche(s),.52);marcher(s,{x:s.shelter.x+10,z:s.shelter.z+12},1);marcher(s,{x:22,z:-9},1);marcher(s,s.chart.docks.home.land,1.3);
 assert.ok(W.choosePassage(s,'large').ok);assert.ok(W.act(s).ok);
 let found=false;
 for(let i=0;i<4600;i++){
  const v=W.voyageStatus(s),b=W.boatPose(s),gap=W.dist(b,v.target),a=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading,d=Math.atan2(Math.sin(a),Math.cos(a));const cue=approachHint(W.worldApproachContext(s,v),s.nav,{enabled:true,active:true,touch:true,cold:s.player.temp<=35,rock:!!v.rockAhead,nativeReady:v.action==='dock'||v.action==='return'});
  if(v.targetKind==='mouillage'&&cue?.kind==='prepare'&&b.speed===5.55&&Math.abs(d)<.08&&gap>7.5){
   assert.ok(W.isNight(s.t)&&s.t<1800&&s.player.temp>35&&s.died===0);
   const raw=W.serialize(s);assert.equal(W.serialize(W.restore(raw)),raw);
   writeFileSync(resolve(output,seed+'-night.json'),raw,{flag:'wx'});
   console.log(JSON.stringify({seed,t:s.t,secondsBeforeDawn:1800-s.t,temperature:s.player.temp,hp:s.player.hp,died:s.died,speed:b.speed,gap,destination:v.destination,sha256:createHash('sha256').update(raw).digest('hex')}));
   found=true;break;
  }
  W.step(s,1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,d*2.9)),throttle:Math.abs(d)>.58||v.action==='slow'||v.targetKind==='mouillage'&&gap<1.6?0:gap<6?.42:1});
 }
 assert.ok(found,'Approche nocturne qualifiée absente');
}
