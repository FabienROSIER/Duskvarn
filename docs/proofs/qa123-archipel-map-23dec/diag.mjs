import { chromium, expect } from '../duskvarn-123-pilot8-exact/node_modules/@playwright/test/index.mjs';
import { act, atSea, boatPose, newWorld, serialize, step } from '../duskvarn-123-pilot8-exact/src/world.ts';
const slot='duskvarn-v1-1';
const s=newWorld(42); s.dawn=true;s.axe=true;s.visits.ruins=true;s.t=920;
Object.assign(s.player,s.rack);s.passage='chenal';const departure=act(s);
if(departure==='voile'||!departure.ok)throw Error('Canot attendu en mer');
const goal=s.chart.routes.chenal[0];
for(let i=0;i<180;i++){const b=boatPose(s),a=Math.atan2(goal.x-b.x,goal.z-b.z)-b.heading;step(s,1/60,{x:0,z:0},false,{throttle:1,steer:Math.max(-1,Math.min(1,Math.atan2(Math.sin(a),Math.cos(a))*2.8))});}
if(!atSea(s))throw Error('not sea');
const raw=serialize(s),backup=serialize(newWorld(42));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try{
 const ctx=await b.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
 const p=await ctx.newPage();p.on('pageerror',e=>console.error('pageerror',e.message));
 let pending,requests=0;
 await p.route('**/canot-*.glb',r=>{pending=r;requests++;});
 await p.addInitScript(({key,raw,backup})=>{if(!localStorage.getItem(key)){localStorage.setItem(key,raw);localStorage.setItem(key+'-backup',backup);}}, {key:slot,raw,backup});
 await p.goto('http://127.0.0.1:49641/');await p.locator('#continue').tap();
 await expect.poll(()=>!!pending).toBe(true);
 await expect(p.locator('#canot-loading-notice')).toBeVisible();
 await expect(p.locator('#pause-panel')).toBeHidden();
 const bytes=()=>p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],slot);
 const state=()=>p.evaluate(()=>({canot:document.querySelector('canvas').dataset.canot, mapHidden:document.querySelector('#map-panel').hidden, title:document.querySelector('#map-title').textContent, mapDisabled:document.querySelector('#map-open').disabled, loading:!document.querySelector('#canot-loading-notice').hidden,pause:!document.querySelector('#pause-panel').hidden, aboard:document.body.classList.contains('aboard')}));
 console.log('BEFORE TAP',await state(),'bytes',JSON.stringify(await bytes())===JSON.stringify([raw,backup]),'requests',requests);
 await expect(p.locator('#map-open')).toBeEnabled();
 await p.locator('#map-open').tap();
 console.log('AFTER NATIVE TAP',await state(),'bytes',JSON.stringify(await bytes())===JSON.stringify([raw,backup]));
 await p.screenshot({path:process.env.OUT+'/tap-pending.png'});
 await pending.continue();
 await expect(p.locator('canvas')).toHaveAttribute('data-canot','blender');
 await expect(p.locator('#canot-loading-notice')).toBeHidden();
 console.log('AFTER REAL GLB',await state(), 'requests',requests);
 let err;try{await expect(p.locator('#map-title')).toHaveText('Carte de l’archipel',{timeout:8000});}catch(e){err=e;console.log('HISTORICAL RED',String(e));}
 if(!err)throw Error('historical assertion unexpectedly passed');
 console.log('AFTER 8S',await state());
 await p.locator('#map-open').tap();await expect(p.locator('#map-title')).toHaveText('Carte de l’archipel');await expect(p.locator('#map-panel')).toBeVisible();
 console.log('SECOND TAP',await state(), 'islands',await p.locator('#map-svg [data-island]').count());
 await p.screenshot({path:process.env.OUT+'/second-tap.png'});
 await ctx.close();
}finally{await b.close();}
