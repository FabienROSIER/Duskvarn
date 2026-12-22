import {mkdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {yardJourney} from '../../tests/ancien-chantier-journey-fixture.ts';
const root=new URL('./',import.meta.url),fixtures=new URL('./fixtures/',root);mkdirSync(fixtures,{recursive:true});
const records=[];
for(const seed of [42,317]){
 const r=yardJourney(seed),{b,a,natural:n,returning:t}=r;
 const rawFiles=seed===42?{'42-repare':a.repaired,'42-retour-dent':t.out,'42-revisite':t.revisited}:{'317-quai':b.quai,'317-repare':a.repaired,'317-retour-dent':t.out,'317-revisite':t.revisited};
 const hashes:Record<string,string>={};
 for(const [name,raw] of Object.entries(rawFiles)){writeFileSync(new URL(name+'.json',fixtures),raw);hashes[name]=createHash('sha256').update(raw).digest('hex');}
 records.push({seed,profile:seed===42?'legacy':'bifurque',geometry:a.g,supplies:b.supplies,start:b.start,baseComparator:b.baseCraft,
  restoration:{approach:a.approach,failed:a.failed,prePay:a.prePay,after:a.after,elapsedFromCommon:a.after.t-n.begin.t,diagnosticSeconds:a.prePay.t-a.approach.t},
  alternative:{candidate:n.best,before:n.begin,after:n.after,elapsed:n.after.t-n.begin.t},
  revisite:{beforeSecond:t.beforeSecond,second:t.second,after:t.after,elapsedSinceFirst:t.second.t-a.after.t},hashes});
}
writeFileSync(new URL('MESURES.json',root),JSON.stringify({base:'8442e175b59d5dd8c1fca0f14a4c45f5cf06c91d',source:'vraies actions du moteur, témoins guidés, aucune durée humaine',records},null,2)+'\n');
