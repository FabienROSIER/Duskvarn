/** Generate evidence only; real native journeys, no production entry point. */
import {writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {slopeProject,constructProject,naturalWorkshop,revisit} from '../../tests/assises-journey-fixture.ts';
import {readMassifSession,saveMassifSession,presentationMassif,massifBaseSite} from '../../src/massif.ts';
import {assemblyMaterials,previewAssise,validateAssises} from '../../src/assises-pente.ts';
import {stock} from '../../src/world.ts';
const p=slopeProject(),r=constructProject(p),ordinary=naturalWorkshop(r.old,p);
const terr={bag:{...p.s.core.world.bag},hp:p.s.core.world.player.hp,heat:p.s.core.world.player.temp,point:presentationMassif(p.s)!.player,stock:{...stock(p.s.core.world)}};
const ret=revisit(p.s,p),base=massifBaseSite(ret.next),gs=validateAssises(base,ret.next.assises!.decks)!;
const fixture={avant:r.old,'module-seul':r.single,terrasse:r.deck,'retour-dent':ret.out,revisite:saveMassifSession(ret.next),'zone-naturelle':ordinary.raw};
const sha=(raw:string)=>createHash('sha256').update(raw).digest('hex');
const dir=new URL('./fixtures/',import.meta.url);mkdirSync(dir,{recursive:true});
for(const [name,bytes] of Object.entries(fixture))writeFileSync(new URL(name+'.json',dir),bytes);
const t42=massifBaseSite(slopeProject(42).s),q42=t42.at(-20,80),wood=previewAssise(t42,[],{...q42,a:Math.PI/2,kind:'bois'}),stone=previewAssise(t42,[],{...q42,a:Math.PI/2,kind:'pierre'});
const metrics={base:'33c817cf0da42922d2061b40f63143655f154c18',source:'vrais chemins témoins moteur, non durée de partie humaine',
 seed:317,profile:'bifurque',location:p.f.at(-60,-84),supply:p.supplyMetrics,deck:{area:2*2.2*1.7,top:gs[0].assise.top,first:r.first.cost,second:r.r2.cost,total:assemblyMaterials(gs),geometry:gs,elapsed:r.elapsed,heatBefore:r.heatBefore,heatAfter:r.heatAfter,final:terr,benchCost:r.bench.cost},
 natural:{candidate:ordinary.candidate,elapsed:ordinary.elapsed,bag:ordinary.bag,heatBefore:ordinary.heatBefore,heatAfter:ordinary.heatAfter,hp:ordinary.hp},
 revisit:{time:ret.next.core.world.t,hp:ret.next.core.world.player.hp,stock:stock(ret.next.core.world),point:presentationMassif(ret.next)!.player},
 stoneVsWood42:{q:q42,wood:wood.ok?wood.geometry.cost:null,stone:stone.ok?stone.geometry.cost:null},fixtures:Object.entries(fixture).map(([name,raw])=>({file:name+'.json',bytes:new TextEncoder().encode(raw).length,sha256:sha(raw),version:JSON.parse(raw).version,canonical:saveMassifSession(readMassifSession(raw)!)===raw}))};
writeFileSync(new URL('./MESURES.json',import.meta.url),JSON.stringify(metrics,null,2)+'\n');
console.log(JSON.stringify({supply:metrics.supply,deck:{first:r.first.cost,second:r.r2.cost,total:metrics.deck.total,area:metrics.deck.area,elapsed:r.elapsed,heat:[r.heatBefore,r.heatAfter]},natural:metrics.natural,revisit:metrics.revisit,fixtures:metrics.fixtures},null,2));
