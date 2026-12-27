import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,serialize,restore,futureCarnet,step,atSea,boatPose,dist,voyageStatus,worldHeight,canPlace,place,reach,gather} from '../src/world.ts';
import {clochesSession,saveClochesSession,readClochesSession,futureClochesSession,interactClochesSession,stepClochesSession,poseClochesSession,presentationCloches,type ClochesSession} from '../src/cloches-session.ts';
import {chalkSite,chalkAvailable,learnChalk,drawChalk,eraseChalk,canDrawChalk,canEraseChalk,chalkAt,chalkVisible,alignChalk} from '../src/arpenteur.ts';
import {marcher,avancer} from './premiere-nuit-fixture.ts';
import {readCarnet,readCarnetBytes} from '../src/carnets-accueil.ts';
import {journey,row,walkCloches,candidateFoyer,returnRivage} from './arpenteur-fixture.ts';
function resume(s:ClochesSession){const raw=saveClochesSession(s),q=readClochesSession(raw);assert.ok(q);assert.equal(saveClochesSession(q),raw);return q;}
for(const seed of [42,233])test('arpenteur après vraie aube et canot : apprendre, tracer, retour, aligner sans gratuité '+seed,()=>{
 let {session:s,dock,cap,side,x,bypass,south}=journey(seed);const stock=structuredClone(s.world.bag),builds=structuredClone(s.world.buildings);
 const old=saveClochesSession(s);assert.equal(JSON.parse(old).version,7);assert.equal(saveClochesSession(readClochesSession(old)!),old);
 assert.equal(drawChalk(s,chalkSite(seed),0).ok,false);
 walkCloches(s,chalkSite(seed),.6);assert.ok(chalkAvailable(s));assert.ok(interactClochesSession(s).ok);assert.ok(s.arpentage);assert.equal(chalkAvailable(s),false);
 assert.equal(learnChalk(s).ok,false);assert.deepEqual(s.world.bag,stock);assert.deepEqual(s.world.buildings,builds);
 const point=presentationCloches(s)!.player;
 assert.ok(drawChalk(s,point,.785398).ok);assert.equal(chalkVisible(s).length,1);const mark=chalkAt(s,point)!;assert.ok(mark);
 assert.ok(drawChalk(s,point,Math.PI/2).ok);assert.equal(chalkVisible(s).length,1);assert.equal(chalkAt(s,point)!.a,Math.PI/2);
 const raw=saveClochesSession(s);assert.equal(JSON.parse(raw).version,8);assert.equal(futureClochesSession(raw),false);assert.equal(futureCarnet(raw),true);assert.equal(restore(raw),null);
 s=resume(s);assert.deepEqual(chalkAt(s,point),chalkVisible(s)[0]);
 assert.equal(drawChalk(s,{x:999,z:999},0).ok,false);assert.equal(drawChalk(s,point,Number.NaN).ok,false);
 assert.equal(alignChalk(s,'feu',point),null); // pas ouvrir construction sur cette île
 const foot=presentationCloches(s)!.site.dock.land;walkCloches(s,foot);assert.ok(interactClochesSession(s).ok);assert.equal(chalkVisible(s).length,0);
 s=resume(s);[cap,{x:x+side*4.1,z:52.35},{x,z:40},south,bypass,dock.berth].forEach(p=>row(s,p));assert.ok(interactClochesSession(s).ok);
 assert.equal(s.world.region,'shoal');assert.equal(chalkVisible(s).length,0);assert.deepEqual(s.world.bag,stock);assert.deepEqual(s.world.buildings,builds);
 // Revenir au vrai premier Rivage. Le trait est indépendant du stock et du futur projet.
 assert.ok(interactClochesSession(s).ok);
 for(let i=0;i<4600;i++){const v=voyageStatus(s.world),b=boatPose(s.world);if(v.action==='dock'){assert.ok(interactClochesSession(s).ok);break;}const a=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading,d=Math.atan2(Math.sin(a),Math.cos(a)),g=dist(b,v.target);stepClochesSession(s,1/60,{steer:Math.max(-1,Math.min(1,d*2.9)),throttle:Math.abs(d)>.58||v.action==='slow'||v.targetKind==='mouillage'&&g<1.6?0:g<6?.42:1});}
 assert.equal(s.world.region,'home');assert.equal(atSea(s.world),false);
 // Prévoir à proximité du refuge, orientation enregistrée. Nouveau foyer payant au même endroit.
 const chosen=candidateFoyer(s);assert.ok(drawChalk(s,chosen,.45).ok);const before=saveClochesSession(s),preview=alignChalk(s,'feu',chosen)!;assert.ok(preview);assert.equal(preview.angle,.45);assert.equal(preview.check.ok,false);assert.equal(saveClochesSession(s),before);
 s=resume(s);assert.equal(alignChalk(s,'feu',chosen)!.check.ok,false);assert.equal(place(s.world,'feu',chosen,.45).ok,false);
 // Récolte réelle, puis retour au trait ; aucune création ni débit par l’alignement.
 for(const kind of ['bois','pierre'] as const){while(s.world.bag[kind]<3){const node=s.world.nodes.find(n=>n.kind===kind&&n.left>0&&n.id.startsWith('start-'))!;assert.ok(node);marcher(s.world,node,2.1);assert.equal(reach(s.world)?.id,node.id);assert.ok(gather(s.world).ok);avancer(s.world,.1);}}
 marcher(s.world,chosen,.5);const aligned=alignChalk(s,'feu',chosen)!;assert.ok(aligned.check.ok);assert.ok(place(s.world,'feu',aligned.point,aligned.angle).ok);assert.equal(s.world.bag.bois,0);assert.equal(s.world.bag.pierre,0);
 assert.ok(eraseChalk(s,chosen).ok);assert.equal(chalkAt(s,chosen),null);assert.ok(s.arpentage);assert.ok(s.arpentage!.traits.some(m=>m.region==='cloches'));resume(s);
});
test('ancien primaire v7 ne masque pas un unique secours arpenteur, format strict',()=>{
 let {session:s}=journey(42);walkCloches(s,chalkSite(42));const prior=saveClochesSession(s);assert.ok(learnChalk(s).ok);assert.ok(drawChalk(s,presentationCloches(s)!.player,0).ok);
 const raw=saveClochesSession(s),saved=JSON.parse(raw);assert.ok(readClochesSession(raw));
 for(const altered of [{...saved,version:7},{...saved,requires:['cloches-nav.v1']},
 {...saved,cloches:{...saved.cloches,seen:undefined}}, {...saved,cloches:{...saved.cloches,arpentage:{traits:[{...saved.cloches.arpentage.traits[0],x:999}]}}},
 {...saved,cloches:{...saved.cloches,arpentage:{traits:[...saved.cloches.arpentage.traits,...saved.cloches.arpentage.traits]}}}])assert.equal(readClochesSession(JSON.stringify(altered)),null);
 const key='duskvarn-v1-1',bytes=new Map([[key,prior],[key+'-backup',raw]]);
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>bytes.get(k)??null}});
 try{const found=readCarnet('1',true);assert.equal(found.selectedRaw,raw);assert.equal(found.canRotate(prior),false);assert.ok(found.session?.arpentage);assert.equal(bytes.get(key),prior);assert.equal(bytes.get(key+'-backup'),raw);}finally{Reflect.deleteProperty(globalThis,'localStorage');}
});

test('la disponibilité, la rotation et le choix de deux traits proches sont stables et sans mutation à la consultation',()=>{
 let {session:s}=journey(42);walkCloches(s,chalkSite(42));assert.ok(interactClochesSession(s).ok);
 const p=presentationCloches(s)!.player,A={x:Math.round(p.x*100)/100,z:Math.round(p.z*100)/100},B={x:A.x+1,z:A.z},mid={x:A.x+.5,z:A.z};
 const before=saveClochesSession(s);assert.ok(canDrawChalk(s,A,0).ok);assert.equal(canEraseChalk(s,A).ok,false);assert.equal(saveClochesSession(s),before);
 assert.ok(drawChalk(s,A,0).ok);assert.ok(drawChalk(s,B,Math.PI).ok);assert.equal(chalkVisible(s).length,2);
 assert.equal(chalkAt(s,mid,1.3)!.x,A.x);s=resume(s);assert.equal(chalkAt(s,mid,1.3)!.x,A.x);
 const two=saveClochesSession(s);assert.ok(canEraseChalk(s,B).ok);assert.equal(saveClochesSession(s),two);
 assert.ok(eraseChalk(s,B).ok);assert.equal(chalkVisible(s).length,1);assert.equal(chalkAt(s,mid,1.3)!.x,A.x);
 assert.ok(eraseChalk(s,A).ok);assert.equal(chalkVisible(s).length,0);assert.equal(JSON.parse(saveClochesSession(s)).version,8);assert.ok(resume(s).arpentage);
});

test('effacer explicitement le trait le plus proche à portée tactile sans déplacer les autres',()=>{
 let {session:s}=journey(42);walkCloches(s,chalkSite(42));assert.ok(interactClochesSession(s).ok);
 const foot=presentationCloches(s)!.player,A={x:Math.round(foot.x*100)/100,z:Math.round(foot.z*100)/100},B={x:A.x+1.15,z:A.z};
 assert.ok(drawChalk(s,A,0).ok);assert.ok(drawChalk(s,B,0).ok);
 // Reach a genuine point approx 0.8 m from A; the nearby B is farther in the other direction.
 walkCloches(s,{x:A.x-.8,z:A.z},.13);const p=presentationCloches(s)!.player;
 assert.ok(dist(p,A)>.45&&dist(p,A)<1);assert.ok(dist(p,B)>1.4);
 const before=saveClochesSession(s);assert.ok(canEraseChalk(s,p).ok);assert.equal(saveClochesSession(s),before);
 assert.ok(eraseChalk(s,p).ok);assert.equal(chalkVisible(s).length,1);assert.equal(chalkVisible(s)[0].x,Math.round(B.x*100)/100);
 assert.equal(eraseChalk(s,B).ok,false);assert.equal(chalkVisible(s).length,1);
});

test('repère simple du Rivage avant le canot, sans alignement ni connaissance avancée',()=>{
 const s=clochesSession(newWorld(42));const p={...s.world.player};
 assert.ok(canDrawChalk(s,p,.2).ok);assert.equal(s.arpentage,undefined);assert.ok(drawChalk(s,p,.2).ok);
 assert.equal(s.arpentage?.basic,true);assert.equal(chalkVisible(s).length,1);assert.equal(chalkVisible(s)[0].a,0);assert.equal(alignChalk(s,'feu',p),null);
 const raw=saveClochesSession(s);assert.equal(JSON.parse(raw).version,8);assert.ok(JSON.parse(raw).requires.includes('basic-survey.v1'));assert.equal(saveClochesSession(readClochesSession(raw)!),raw);
 const noToken=JSON.parse(raw);noToken.requires=noToken.requires.filter((t:string)=>t!=='basic-survey.v1');assert.equal(readClochesSession(JSON.stringify(noToken)),null);
 const back=readClochesSession(raw)!;assert.ok(eraseChalk(back,p).ok);assert.equal(chalkVisible(back).length,0);const erased=saveClochesSession(back);assert.ok(readClochesSession(erased));assert.equal(readClochesSession(erased)?.arpentage?.basic,true);const selected=readCarnetBytes({raw:erased,backup:raw},true);assert.equal(selected.selectedRaw,erased);assert.equal(selected.session?.arpentage?.traits.length,0);assert.equal(selected.canRotate(erased),true);assert.equal(saveClochesSession(readClochesSession(erased)!),erased);
});

for(const seed of [42,233])test('repère simple avant embarquement, véritable voyage et passage à la précision sans perte '+seed,()=>{
 const j=journey(seed,true),s=j.session;assert.ok(s.arpentage?.basic);const mark=structuredClone(s.arpentage!.traits[0]);assert.equal(mark.region,'home');assert.equal(chalkVisible(s).length,0);
 walkCloches(s,chalkSite(seed),.6);const basicRaw=saveClochesSession(s);assert.equal(saveClochesSession(readClochesSession(basicRaw)!),basicRaw);assert.ok(chalkAvailable(s));assert.ok(interactClochesSession(s).ok);
 assert.equal(s.arpentage?.basic,undefined);assert.deepEqual(s.arpentage?.traits[0],mark);const advanced=saveClochesSession(s);assert.equal(JSON.parse(advanced).requires.includes('basic-survey.v1'),false);assert.equal(saveClochesSession(readClochesSession(advanced)!),advanced);
 const found=readCarnetBytes({raw:basicRaw,backup:advanced},true);assert.equal(found.selectedRaw,advanced);assert.equal(found.canRotate(basicRaw),false);
 const back=returnRivage(j);assert.deepEqual(chalkVisible(back),[mark]);assert.equal(back.world.died,0);
});
