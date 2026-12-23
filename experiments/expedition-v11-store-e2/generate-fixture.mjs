// Synthetic only: ordinary v5 arrival then explicit construction fixture, no user data.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {premierAccostage} from '../../tests/defile-fixture.ts';
import {stock,dist,place,canPlace,step} from '../../src/world.ts';
import {clochesSession,saveClochesSession} from '../../src/cloches-session.ts';
import {moulinLinkClear} from '../../src/moulin.ts';
const w=premierAccostage(42);w.t=1120;w.bag={bois:40,pierre:35,fibre:26,baies:0};w.axe=true;w.atelier={...stock(w),planche:12,corde:9,cape:true};
const o={...w.player},grid=[];for(let dx=-3.3;dx<=3.3;dx+=.3)for(let dz=-3.3;dz<=3.3;dz+=.3)if(Math.hypot(dx,dz)<=3.3)grid.push({x:o.x+dx,z:o.z+dz});
const build=(kind,point)=>{assert.ok(place(w,kind,point,0).ok);return w.buildings.at(-1);};
const saw=build('scierie',{x:o.x-.1,z:o.z-.9}),box=build('casier',grid.find(p=>dist(p,saw)<=3.5&&moulinLinkClear(w,saw,p)&&canPlace(w,'casier',p,0).ok));build('etabli',{x:o.x,z:o.z-3.3});
const backup=saveClochesSession(clochesSession(w));step(w,.25,{x:0,z:0});const raw=saveClochesSession(clochesSession(w));assert.notEqual(raw,backup);
writeFileSync(new URL('./fixture.json',import.meta.url),JSON.stringify({raw,backup,saw:saw.id,box:box.id},null,2)+'\n');
