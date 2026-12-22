import {strict as assert} from 'node:assert';
import {premierAccostage} from './defile-fixture.ts';
import {canPlace,dist,place,stock,type P} from '../src/world.ts';
import {clochesSession} from '../src/cloches-session.ts';
import {moulinLinkClear} from '../src/lab-moulin-relais.ts';
export function moulinMigrationFixture(){
 const w=premierAccostage(42);w.t=1120;w.bag={bois:40,pierre:35,fibre:26,baies:0};
 w.axe=true;w.atelier={...stock(w),planche:12,corde:9,cape:true};
 const o={...w.player},grid:P[]=[];
 for(let dx=-3.3;dx<=3.3;dx+=.3)for(let dz=-3.3;dz<=3.3;dz+=.3)if(Math.hypot(dx,dz)<=3.3)grid.push({x:o.x+dx,z:o.z+dz});
 const build=(kind:Parameters<typeof place>[1],point:P)=>{
  assert.equal(place(w,kind,point,0).ok,true);return w.buildings.at(-1)!;
 };
 const saw=build('scierie',{x:o.x-.1,z:o.z-.9});
 const box=build('casier',grid.find(p=>dist(p,saw)<=3.5&&moulinLinkClear(w,saw,p)&&canPlace(w,'casier',p,0).ok)!);
 build('etabli',{x:o.x,z:o.z-3.3});
 const s=clochesSession(w);s.seen=true;s.arpentage={traits:[]};s.ferrage={latteTaken:true,rawLeft:3,work:null,kits:0,shelterInstalled:false,hearthLit:false,walls:[]};
 return {s,saw:saw.id,box:box.id};
}
