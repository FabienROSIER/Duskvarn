import {mkdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {anchorJourney} from '../../tests/frein-ancrage-journey-fixture.ts';
import {massifIsland,initialMassifProfile} from '../../src/massif-terrain.ts';
import {anchorContact,ANCHOR_PROPERTIES} from '../../src/massif-frein-geometry.ts';
import {sledGrade,stepSled} from '../../src/massif-sled.ts';
const root=new URL('./',import.meta.url),fixtures=new URL('./fixtures/',root);mkdirSync(fixtures,{recursive:true});
const records=[];
for(const [seed,method] of [[42,'bois'],[317,'fer']] as const){
 const {a,r,compare,ret}=anchorJourney(seed,method);
 const rawFiles=seed===42?{'42-quai':a.quai,'42-mid':r.mid,'42-stop':r.stoppedRaw,'42-retour-dent':ret.out,'42-revisite':ret.second.stoppedRaw}:{'317-quai-fer':a.quai,'317-mid-fer':r.mid,'317-retour-dent-fer':ret.out,'317-revisite-fer':ret.second.stoppedRaw};
 const hashes:Record<string,string>={};
 for(const [name,raw] of Object.entries(rawFiles)){writeFileSync(new URL(name+'.json',fixtures),raw);hashes[name]=createHash('sha256').update(raw).digest('hex');}
 const f=massifIsland(seed,initialMassifProfile(seed)),heading=seed===42?Math.PI*5/6:Math.PI,p={...f.at(seed===42?26:14,seed===42?-84:-100),heading,speed:1.5};
 const methods=['bois','fer'].map(m=>{
  let q=p,ticks=0;while(q.speed>.01&&ticks<240){const k=stepSled(f,q,1/60,{steer:0,brake:true,anchor:true},m as 'bois'|'fer');if(k.blocked)throw Error('collision');q=k.pose;ticks++;}
  return {method:m,contact:anchorContact(f,p,heading,m as 'bois'|'fer'),seconds:ticks/60,distance:Math.hypot(q.x-p.x,q.z-p.z),speed:q.speed};
 });
 records.push({seed,method,preparation:a.preparation,start:r.start,grade:r.startGrade,nativeBrake:r.drift,held:r.held,beforeBrake:r.beforeBrake,stop:r.stopped,braking:r.braking/60,release:r.releaseTicks/60,distance:r.distance,compare,second:{grade:ret.second.startGrade,stop:ret.second.stopped,braking:ret.second.braking/60,distance:ret.second.distance},descendUnchanged:{distance:ret.oldDescend.distance,seconds:ret.oldDescend.seconds},pureSameStart:{p,grade:sledGrade(f,p,heading),methods},hashes});
}
writeFileSync(new URL('MESURES.json',root),JSON.stringify({base:'cce14f08cb861a384be96116643a538a43aa4211',source:'actions natives et témoins guidés, non durée d’une partie humaine',properties:ANCHOR_PROPERTIES,records},null,2)+'\n');
