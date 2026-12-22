import {strict as assert} from 'node:assert';
import {matinSansHache} from '../../tests/cap-camp-fixture.ts';
import {marcher,avancer,bouche} from '../../tests/premiere-nuit-fixture.ts';
import {act,assemble,atSea,boatPose,canPlace,choosePassage,costs,dist,gather,manage,place,reach,step,stock,toolsCost,voyageStatus,type P,type State} from '../../src/world.ts';
import {clochesSession,saveClochesSession,readClochesSession} from '../../src/cloches-session.ts';
import {prepareMoulinDerivation} from '../../src/moulin-migration.ts';
import {moulinLinkClear,MOULIN_COST} from '../../src/lab-moulin-relais.ts';

type Supply='bois'|'pierre'|'fibre';
const good=(r:{ok:boolean;why:string})=>assert.ok(r.ok,r.why);
const materials=(s:State)=>({...s.bag,planches:stock(s).planche,cordes:stock(s).corde});
function supply(s:State,kind:Supply,total:number,ledger:Record<string,number>){
 const attempted=new Set<string>();
 for(let i=0;s.bag[kind]<total&&i<180;i++){
  const deficit=total-s.bag[kind],yieldCap=kind==='bois'&&s.axe?3:1;
  const choices=s.nodes.filter(n=>n.kind===kind&&n.left>0&&!attempted.has(n.id)&&Math.min(n.left,yieldCap)<=deficit).sort((a,b)=>dist(a,s.player)-dist(b,s.player));
  const n=choices[0];assert.ok(n,'Ressource native inaccessible '+kind+' ('+s.bag[kind]+'/'+total+')');
  try{marcher(s,n,2.1);}catch{attempted.add(n.id);continue;}
  if(reach(s)?.id!==n.id){
   const away=Math.atan2(s.player.x-n.x,s.player.z-n.z);
   try{marcher(s,{x:n.x+Math.sin(away+1.25)*1.62,z:n.z+Math.cos(away+1.25)*1.62},.4);}catch{}
  }
  if(reach(s)?.id!==n.id){attempted.add(n.id);continue;}
  if(s.player.stamina<8)avancer(s,3);
  const old=s.bag[kind];good(gather(s));ledger[kind]=(ledger[kind]??0)+s.bag[kind]-old;avancer(s,.15);
 }
 assert.ok(s.bag[kind]>=total,'Récolte incomplète '+kind);
}
function aller(s:State){
 marcher(s,bouche(s),.52);marcher(s,{x:s.shelter.x+10,z:s.shelter.z+12},1);
 marcher(s,{x:22,z:-9},1);marcher(s,s.chart.docks.home.land,1.3);
 good(choosePassage(s,'chenal'));assert.ok(typeof act(s)!=='string'&&atSea(s));
 for(let i=0;i<4600;i++){
  const v=voyageStatus(s),boat=boatPose(s);
  if(v.action==='dock'){assert.ok(typeof act(s)!=='string');assert.equal(s.region,'shoal');assert.equal(atSea(s),false);return;}
  const a=Math.atan2(v.target.x-boat.x,v.target.z-boat.z)-boat.heading,turn=Math.atan2(Math.sin(a),Math.cos(a)),gap=dist(boat,v.target);
  step(s,1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,turn*2.9)),throttle:
   Math.abs(turn)>.58||v.action==='slow'||v.targetKind==='mouillage'&&gap<1.6?0:gap<6?.42:1});
 }
 assert.fail('Cale inaccessible');
}
export function generateMoulinNeutral(seed=42){
 assert.equal(seed,42,'Graines alternatives non qualifiées au même bilan exact.');
 const s=matinSansHache(seed),recolte:Record<string,number>={},initial=materials(s);
 // Aucun setter sur sac, horloge, santé, région, équipement ou placement hors API native.
 marcher(s,bouche(s),.52);
 for(const k of ['bois','pierre','fibre'] as const)supply(s,k,toolsCost[k]+(k==='bois'?3:0),recolte);
 good(assemble(s,'axe'));
 const target={bois:30,pierre:11,fibre:21};
 for(const k of ['bois','pierre','fibre'] as const)supply(s,k,target[k],recolte);
 for(let i=0;i<4;i++)good(assemble(s,'planche'));for(let i=0;i<5;i++)good(assemble(s,'corde'));
 const avantNavigation=materials(s);
 aller(s);
 const origin={...s.player},grid:P[]=[];
 for(let dx=-3.3;dx<=3.3;dx+=.3)for(let dz=-3.3;dz<=3.3;dz+=.3)if(Math.hypot(dx,dz)<=3.3)grid.push({x:origin.x+dx,z:origin.z+dz});
 const build=(kind:Parameters<typeof place>[1],point:P)=>{
  good(place(s,kind,point,0));return s.buildings.at(-1)!;
 };
 const saw=build('scierie',{x:origin.x-.1,z:origin.z-.9});
 const box=build('casier',grid.find(p=>dist(p,saw)<=3.5&&moulinLinkClear(s,saw,p)&&canPlace(s,'casier',p,0).ok)!);
 const bench=build('etabli',{x:origin.x,z:origin.z-3.3});
 good(manage(s,saw.id,'improve'));good(assemble(s,'cape'));
 const final=materials(s),legacy=saveClochesSession(clochesSession(s));
 assert.ok(s.died===0&&s.player.hp>0);
 assert.equal(final.bois,8);assert.equal(final.pierre,5);assert.equal(final.fibre,4);
 assert.equal(final.planches,2);assert.equal(final.cordes,2);assert.equal(box.crate,undefined);
 const original=readClochesSession(legacy)!;
 assert.equal(prepareMoulinDerivation(original,saw.id,box.id,true).ok,true);
 const manual=readClochesSession(legacy)!;good(manage(manual.world,saw.id,'sciage'));
 assert.equal(manual.world.bag.bois,final.bois-3);
 assert.equal(original.world.bag.bois,final.bois);
 const ledger={seed,initial,recolte,avantNavigation,prixPose:{scierie:costs.scierie,casier:costs.casier,etabli:costs.etabli},
  amélioration:{planches:2,cordes:1},cape:{cordes:2,fibre:2},t:s.t,pointsDeVie:s.player.hp,chaleur:s.player.temp,
  final,ouvrages:[saw,box,bench],moulinPrix:MOULIN_COST,
  optionsPréqualifiées:['sciage natif payable','montage volontaire payable dans une copie v10']};
 return {legacy,ledger};
}
if(process.argv[1]?.endsWith('/neutral-fixture.ts')){
 const seed=Number(process.argv[2]??42),{legacy,ledger}=generateMoulinNeutral(seed);
 if(process.argv.includes('--carnet'))process.stdout.write(legacy+'\n');
 else console.log(JSON.stringify(ledger,null,2));
}
