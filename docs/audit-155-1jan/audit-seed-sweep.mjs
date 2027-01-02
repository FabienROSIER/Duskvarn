// Run from the repository with Node 24, --experimental-strip-types.
import {newWorld,serialize,restore,discover} from '../../src/world.ts';
import {premierFoyerSansHache} from '../../tests/foyer-avant-hache-fixture.ts';
let x=1552027;
const seeds=[0,1,2,42,233,317,29039,2147483647,2147483648,4294967294,4294967295];
for(let i=0;i<512;i++){x=(Math.imul(x,1664525)+1013904223)>>>0;seeds.push(x);}
const counts={generated:0,restored:0,rawChange:0,seenOnly:0,discoverMatches:0,stable:0,fire:0},errors=[];
for(const seed of seeds){
 try{
  const s=newWorld(seed);counts.generated++;
  const raw=serialize(s),back=restore(raw);if(!back)throw Error('restore returned null');counts.restored++;
  const canonical=serialize(back);if(canonical!==raw){counts.rawChange++;const a=JSON.parse(raw),b=JSON.parse(canonical);delete a.seen;delete b.seen;if(JSON.stringify(a)===JSON.stringify(b))counts.seenOnly++;else throw Error('unexpected state difference');}
  discover(s);if(serialize(s)===canonical)counts.discoverMatches++;else throw Error('discovery differs');
  if(serialize(restore(canonical))===canonical)counts.stable++;else throw Error('unstable canonical save');
  premierFoyerSansHache(seed);counts.fire++;
 }catch(e){errors.push({seed,error:String(e)});}
}
console.log(JSON.stringify({total:seeds.length,counts,errors},null,2));
if(errors.length)process.exitCode=1;
