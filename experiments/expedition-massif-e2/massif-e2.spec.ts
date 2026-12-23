import {makeTouchSailPilot} from './sail-pilot.ts';
import {test,expect,type Page} from '@playwright/test';import {readFile,writeFile} from 'node:fs/promises';
import {readNativeDentSave,readNativeMassifCampSave,readExpeditionSave} from '../../src/expedition-save.ts';
import {nativeMassifPassage,poseNativeMassif,presentationNativeMassif} from '../../src/expedition-massif.ts';
import {poseNativeDent,presentationNativeDent} from '../../src/expedition-dent.ts';
import {dentIsland} from '../../src/dent-terrain.ts';import {massifIsland,initialMassifProfile} from '../../src/massif-terrain.ts';
import {combeGeometry,nativeCampGeometry,nativeCampFireBurns,previewNativeMassifCamp} from '../../src/expedition-massif-camp.ts';
import {isWet,costs} from '../../src/world.ts';
import {moulinView} from '../../src/moulin.ts';import {stock,dist} from '../../src/world.ts';
import type {ExpeditionSession} from '../../src/expedition-session.ts';import type {ExpeditionRecord} from '../../src/expedition-dent-store.ts';
const MID='massif-dent-a',DID='dent-a';const wrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a));
const row=(p:Page,massif:boolean):Promise<ExpeditionRecord|null>=>p.evaluate(async m=>{if(m){const {createMassifCampLabIndexedDriver,makeMassifCampLabRepository}=await import('/src/expedition-massif-store.ts');return makeMassifCampLabRepository(createMassifCampLabIndexedDriver()).get('massif-dent-a');}const {createDentLabIndexedDriver,makeDentLabRepository}=await import('/src/expedition-dent-store.ts');return makeDentLabRepository(createDentLabIndexedDriver()).get('dent-a');},massif);
const originals=(p:Page)=>p.evaluate(()=>[localStorage.getItem('duskvarn-v1-1'),localStorage.getItem('duskvarn-v1-1-backup')]);
const moulin=(p:Page)=>p.evaluate(async()=>{const {createExpeditionIndexedDriver,makeExpeditionRepository}=await import('/src/expedition-store.ts');return makeExpeditionRepository(createExpeditionIndexedDriver()).get('moulin-a');});
async function resumeIfNeeded(p:Page){if(await p.locator('#pause-panel').isVisible()){await expect(p.locator('#resume')).toBeEnabled({timeout:60_000});await p.locator('#resume').tap();}}
const lastMassif=new WeakMap<Page,ExpeditionRecord>(),lastDent=new WeakMap<Page,ExpeditionRecord>();
async function durable(p:Page,massif:boolean,resume=true){
 await p.locator('#pause').tap();await p.locator('#save').tap();await expect(p.locator('#pause-feedback')).toContainText('Copie v11 enregistrée');
 const actual=(await row(p,massif))!,r=(massif?readNativeMassifCampSave:readNativeDentSave)(actual.primary);if(r.kind!=='composite')throw Error('real sealed row required');
 if(massif){const before=lastMassif.get(p);lastMassif.set(p,actual);if(r.session.cloches.world.died!==0){
  const v=presentationNativeMassif(r.session),w=r.session.cloches.world;await writeFile(test.info().outputPath('native-death-pair.json'),JSON.stringify({before,after:actual,t:w.t,vitals:w.player,died:w.died,bag:w.bag,foot:v?.player},null,2));
  throw Error('Native death: stop the pilot; no repeated rescue loops. '+JSON.stringify({t:w.t,died:w.died,hp:w.player.hp,temp:w.player.temp,foot:v?.player}));
 }}else lastDent.set(p,actual);
 if(resume)await p.locator('#resume').tap();return r.session;
}
async function touchHold(p:Page,dx:number,dy:number,ms:number){const b=await p.locator('#joystick').boundingBox();if(!b)throw Error('real joystick unavailable');const c=await p.context().newCDPSession(p),x=b.x+b.width/2,y=b.y+b.height/2;try{await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx,y:y+dy,id:1}]});await p.waitForTimeout(ms);}finally{await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach();}}
async function sail(p:Page,s:ExpeditionSession,q:{x:number;z:number},massif:boolean,region:'dent'|'massif'){
 const pose=()=>region==='dent'?poseNativeDent(s):poseNativeMassif(s),pilot=makeTouchSailPilot(q),trace:unknown[]=[],deadline=Date.now()+300000;
 const path=test.info().outputPath('native-sail-'+region+'-'+q.x+'-'+q.z+'.json');
 for(let i=0;i<81;i++){const v=pose(),cmd=pilot.next(v);
  if(cmd.kind==='done'){await writeFile(path,JSON.stringify({target:q,trace,final:v,status:'reached',diagnostics:pilot.diagnostics()},null,2));return s;}
  if(cmd.kind==='stalled'||Date.now()>deadline){await writeFile(path,JSON.stringify({target:q,trace,final:v,status:'stalled-or-wall-limit',diagnostics:pilot.diagnostics()},null,2));throw Error('native berth not reached '+JSON.stringify({q,pose:v,diagnostics:pilot.diagnostics()}));}
  if(cmd.kind==='coast')await p.waitForTimeout(cmd.ms);else{
   const b=await p.locator('#joystick').boundingBox();if(!b)throw Error('real joystick unavailable');
   const r=Math.max(22,Math.min(b.width,b.height)*.34),axis=(a:number)=>a===0?0:-Math.sign(a)*r*(.125+.875*Math.abs(a));
   await touchHold(p,axis(cmd.helm.steer),axis(cmd.helm.throttle),cmd.ms);
  }
  if(cmd.settleMs)await p.waitForTimeout(cmd.settleMs);
  const oldTime=s.cloches.world.t;s=await durable(p,massif);const observed=pose();pilot.observe(v,observed,cmd);trace.push({before:v,observed,cmd,worldElapsed:s.cloches.world.t-oldTime,diagnostics:pilot.diagnostics()});
  await writeFile(path,JSON.stringify({target:q,trace,final:observed,status:'progress'},null,2));
 }throw Error('native berth pulse bound reached '+JSON.stringify(q));
}
async function walk(p:Page,s:ExpeditionSession,q:{x:number;z:number}){for(let i=0;i<40;i++){const v=s.cloches.world.player,dx=q.x-v.x,dz=q.z-v.z,L=Math.hypot(dx,dz);if(L<2.1)return s;await touchHold(p,29*dx/L,29*dz/L,Math.max(100,Math.min(1500,Math.floor((L-1.6)/4.7*1000))));s=await durable(p,true);}throw Error('local mill not reached');}
async function open(p:Page,seed:number){await p.goto('/experiments/expedition-massif-e1/index.html');const fixture=await p.evaluate(async seed=>(await import('/experiments/expedition-massif-e1/fixture.ts')).stage(seed),seed);await p.goto('/');await p.locator(`[data-dent-resume="${DID}"]`).tap();await expect(p.locator('#intro')).toBeHidden({timeout:60_000});await expect(p.locator('#scene')).toHaveAttribute('data-dent-presentation','terre');await expect(p.locator('#scene')).toHaveAttribute('data-canot','blender',{timeout:60_000});await resumeIfNeeded(p);
 await expect(p.locator('#gather')).toHaveAccessibleName('Rembarquer');await p.locator('#gather').tap();let s=await durable(p,false);const d=dentIsland(seed);for(const q of [{x:d.center.x+26,z:d.dock.berth.z},{x:d.center.x+26,z:-126}])s=await sail(p,s,q,false,'dent');expect(nativeMassifPassage(s)).toBe(true);await expect(p.locator('#gather')).toHaveAccessibleName('Massif · créer une copie');return fixture;}
async function enter(p:Page){await p.locator('#gather').tap();await expect(p.locator('#massif-consent')).toBeVisible();await p.locator('#massif-confirm').tap();await expect(p.locator('#massif-consent')).toHaveCount(0,{timeout:60_000});await expect(p.locator('#scene')).toHaveAttribute('data-massif-presentation','mer',{timeout:60_000});await expect(p.locator('#scene')).toHaveAttribute('data-massif-hero','blender');await expect(p.locator('#scene')).toHaveAttribute('data-massif-canot','blender');return durable(p,true);}

async function foot(p:Page,s:ExpeditionSession,q:{x:number;z:number},gap=.48){
 let best=Infinity,stalled=0;
 for(let i=0;i<160;i++){const v=presentationNativeMassif(s)!.player,dx=q.x-v.x,dz=q.z-v.z,L=Math.hypot(dx,dz);if(L<gap)return s;
  if(L<best-.03){best=L;stalled=0;}else if(++stalled>=10)throw Error('Native movement has no progress; stop at real obstacle. '+JSON.stringify({target:q,foot:v,t:s.cloches.world.t,temp:s.cloches.world.player.temp}));
  const analog=Math.max(.35,Math.min(1,L/.75));await touchHold(p,29*analog*dx/L,29*analog*dz/L,Math.max(75,Math.min(1900,Math.floor((L-.16)/4.7*1000))));s=await durable(p,true);
 }throw Error('real Massif foot point not reached '+JSON.stringify(q)+' now '+JSON.stringify(presentationNativeMassif(s)!.player));
}
async function walkAroundCamp(p:Page,s:ExpeditionSession,target:{x:number;z:number}){
 // Diagnostic navigation: select only genuine native walkable segments, then steer with the real joystick.
 // The 45° roof has an eastern physical post across the direct route. It is intentionally not traversable.
 const v=presentationNativeMassif(s)!,start=v.player,geo=nativeCampGeometry(s)!;
 const clear=(a:{x:number;z:number},b:{x:number;z:number})=>{const len=dist(a,b),n=Math.max(1,Math.ceil(len/.05));let last=a;
  for(let i=1;i<=n;i++){const q={x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n};if(!v.site.walkable(last,q)||geo.roof?.feet.some(f=>dist(q,f)<.57)||geo.fire&&dist(q,geo.fire)<.95)return false;last=q;}return true;};
 const routes=[[target],...[1.1,-1.1,1.35,-1.35,1.6,-1.6].map(z=>[{x:start.x,z:start.z+z},{x:target.x,z:start.z+z},target])];
 const chosen=routes.find(route=>route.every((q,i)=>clear(i?route[i-1]:start,q)));if(!chosen)throw Error('No safe real passage around native camp supports');
 for(const q of chosen)s=await foot(p,s,q,.14);return s;
}
async function warm(p:Page,s:ExpeditionSession){
 for(let i=0;i<34&&s.cloches.world.player.temp<96;i++){await p.waitForTimeout(3000);s=await durable(p,true);}
 expect(s.cloches.world.player.temp).toBeGreaterThanOrEqual(96);return s;
}
async function tapGround(p:Page,s:ExpeditionSession,q:{x:number;z:number}){
 // Compute a screen touch from the documented existing orthographic framing, no write or game API input.
 const v=presentationNativeMassif(s)!,b=await p.locator('#scene').boundingBox();if(!b)throw Error('canvas not visible');
 const aspect=b.width/b.height,Y=Math.max(20.7,Math.min(28.7,23.9+(1-aspect)*7.4))*.84*.5,pitch=.96,lift=b.width<590&&b.height>b.width?.29*Y:0;
 const x=b.x+b.width/2+(q.x-v.player.x)*b.height/(2*Y),y=b.y+b.height/2-(Math.cos(pitch)*(v.height(q.x,q.z)-v.height(v.player.x,v.player.z)-.39)-Math.sin(pitch)*(q.z-v.player.z)+lift)*b.height/(2*Y);
 await p.waitForTimeout(600);await p.touchscreen.tap(Math.round(x),Math.round(y));
}
for(const seed of [42,317])test('E2 real touch camp '+seed,async({page},info)=>{
 await page.setViewportSize(seed===42?{width:320,height:480}:{width:844,height:390});const initial=await open(page,seed);let s=await enter(page);
 const source=await row(page,false),f=massifIsland(seed,initialMassifProfile(seed)),g=combeGeometry(f),d=dentIsland(seed),w=s.cloches.world;
 s=await sail(page,s,f.dock.berth,true,'massif');await page.locator('#gather').tap();s=await durable(page,true);
 await expect(page.locator('#build')).toHaveAccessibleName('Explorer la Combe');expect(s.massifCamp?.nodes).toBeUndefined();await page.locator('#build').tap();s=await durable(page,true);expect(s.massifCamp?.nodes?.length).toBe(4);
 // The camp is optional and its plans separate from embark. Invalid quay placement must not spend any stock.
 await expect(page.locator('#gather')).toHaveAccessibleName('Rembarquer');await page.locator('#build').tap();await expect(page.locator('#build-panel')).toBeVisible();
 for(const kind of ['toit','feu']){const button=page.locator('[data-build='+kind+']');await expect(button).toBeVisible();await expect(button.locator('svg use')).toHaveAttribute('href','#plan-'+kind);expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);}
 await tapGround(page,s,f.dock.land);await expect(page.locator('#place')).toBeDisabled();await expect(page.locator('#scene')).toHaveAttribute('data-massif-preview','aucun');
 await page.locator('#cancel-build').tap();let attempted=await durable(page,true);expect(attempted.cloches.world.bag).toEqual(s.cloches.world.bag);expect(attempted.massifCamp?.roof).toBeUndefined();s=attempted;
 s=await foot(page,s,f.shelters[2].approach);s=await foot(page,s,f.shelters[2].center);s=await warm(page,s);s=await foot(page,s,f.shelters[2].approach);
 for(const q of [f.at(0,122),...f.west.slice(4).reverse(),g.approaches[0],g.center])s=await foot(page,s,q);
 const materials={...s.cloches.world.bag};
 for(let i=0;i<4;i++){const n=s.massifCamp!.nodes![i];s=await foot(page,s,g.center);const q=i<2?{x:n.x+(i===0?1.6:-1.6),z:n.z}:{x:n.x,z:n.z-1.6};s=await foot(page,s,q,.22);
  for(let tries=0;s.massifCamp!.nodes![i].left>0&&tries<35;tries++){await expect(page.locator('#gather')).toHaveAttribute('data-resource-target',n.id);await page.locator('#gather').tap();s=await durable(page,true);if(s.massifCamp!.nodes![i].left>0)await page.waitForTimeout(500);}
  expect(s.massifCamp!.nodes![i].left).toBe(0);
 }
 expect(s.cloches.world.bag.bois-materials.bois).toBe(11);expect(s.cloches.world.bag.pierre-materials.pierre).toBe(5);expect(s.cloches.world.bag.fibre-materials.fibre).toBe(3);
 await page.screenshot({path:info.outputPath(seed+'-combe.png')});
 for(const q of [g.center,g.approaches[0],f.west[4]])s=await foot(page,s,q);
 const target=f.west[4],stand={x:target.x+2.7,z:target.z};s=await foot(page,s,stand,.18);
 const priceBefore={...s.cloches.world.bag};await page.locator('#build').tap();await page.locator('[data-build=toit]').tap();
 const angle=previewNativeMassifCamp(s,'toit',target,Math.PI/4).ok?Math.PI/4:0;if(angle)await page.locator('#rotate').tap();
 await tapGround(page,s,target);await expect(page.locator('#scene')).toHaveAttribute('data-massif-preview','toit');await expect(page.locator('#place')).toBeEnabled();await page.screenshot({path:info.outputPath(seed+'-roof-preview.png')});await page.locator('#place').tap();s=await durable(page,true);
 const roof=s.massifCamp!.roof!;expect(roof).toBeTruthy();expect(Math.hypot(roof.x-target.x,roof.z-target.z)).toBeLessThan(1.2);expect(roof.a).toBeCloseTo(angle,6);
 await page.locator('#build').tap();await page.locator('[data-build=feu]').tap();await tapGround(page,s,roof);await expect(page.locator('#scene')).toHaveAttribute('data-massif-preview','feu');await page.locator('#place').tap();s=await durable(page,true);
 expect(nativeCampGeometry(s)?.roof?.feet.length).toBe(4);expect(s.massifCamp?.fire).toBeTruthy();expect(s.cloches.world.bag.bois).toBe(priceBefore.bois-7);expect(s.cloches.world.bag.pierre).toBe(priceBefore.pierre-3);expect(s.cloches.world.bag.fibre).toBe(priceBefore.fibre-3);
 s=await walkAroundCamp(page,s,{x:roof.x+1.15,z:roof.z});expect(presentationNativeMassif(s)!.exposure.covered).toBe(true);
 // Weather is the genuine native clock: leave the player in the paid shelter and wait in wall time.
 for(let i=0;!isWet(s.cloches.world.t)&&i<100;i++){await page.waitForTimeout(8000);s=await durable(page,true);}
 expect(isWet(s.cloches.world.t)).toBe(true);expect(nativeCampFireBurns(s)).toBe(true);expect(presentationNativeMassif(s)!.thermalRate).toBe(14);expect(s.cloches.world.died).toBe(0);await page.screenshot({path:info.outputPath(seed+'-camp-rain.png')});
 const paidCamp=structuredClone(s.massifCamp);s=await walkAroundCamp(page,s,stand);for(const q of [{x:target.x+3.5,z:target.z+5},f.west[5],f.west[6],f.dock.land])s=await foot(page,s,q);
 await expect(page.locator('#gather')).toHaveAccessibleName('Rembarquer');await page.locator('#gather').tap();s=await durable(page,true);
 for(const q of [{x:d.center.x+26,z:-126},{x:d.center.x+26,z:d.dock.berth.z},d.dock.berth])s=await sail(page,s,q,true,'massif');await page.locator('#gather').tap();s=await durable(page,true);expect(s.massif?.trip).toBeUndefined();expect(s.massifCamp?.roof).toEqual(paidCamp?.roof);expect(s.massifCamp?.fire).toEqual(paidCamp?.fire);
 await page.locator('#gather').tap();s=await durable(page,true);const dock=w.chart.docks.shoal;for(const q of [{x:d.center.x,z:-30},{x:dock.berth.x-12,z:-30},{x:dock.berth.x-12,z:dock.berth.z},dock.berth])s=await sail(page,s,q,true,'dent');await page.locator('#gather').tap();s=await durable(page,true);expect(s.dent?.trip).toBeUndefined();expect(s.cloches.world.nav.mode).toBe('moored');expect(s.cloches.world.died).toBe(0);
 if(seed===42){const saw=s.cloches.world.buildings.find(b=>b.id===s.moulin!.sawId)!;s=await walk(page,s,saw);for(let n=0;moulinView(s)!.rack<12&&n<60;n++){await page.waitForTimeout(4000);s=await durable(page,true);}expect(moulinView(s)!.rack).toBe(12);const before=stock(s.cloches.world).planche;await page.locator('#craft').tap();await page.locator('#workshop').getByRole('button',{name:'Camp',exact:true}).tap();await page.locator('[data-moulin=take]').tap();await page.locator('#close-book').tap();s=await durable(page,true);expect(stock(s.cloches.world).planche-before).toBe(12);expect(s.moulin?.issued).toBe(12);}
 await page.locator('#pause').tap();await page.locator('#return-title').tap();await expect(page.locator('#intro')).toBeVisible();const saved=await row(page,true);await page.reload();await expect(page.locator('[data-massif-resume="'+MID+'"]')).toBeEnabled({timeout:60_000});expect(await row(page,true)).toEqual(saved);await page.locator('[data-massif-resume="'+MID+'"]').tap();await expect(page.locator('#intro')).toBeHidden({timeout:60_000});await resumeIfNeeded(page);s=await durable(page,true);expect(s.massifCamp?.roof).toEqual(paidCamp?.roof);expect(s.massifCamp?.fire).toEqual(paidCamp?.fire);expect(await row(page,false)).toEqual(source);expect(await originals(page)).toEqual([initial.old.raw,initial.old.backup]);expect(await moulin(page)).toEqual(initial.moulinRow);
});
test('E3 317 voluntary thermal retreat before a forced harvest',async({page},info)=>{
 await page.setViewportSize({width:844,height:390});const initial=await open(page,317);let s=await enter(page);const f=massifIsland(317,initialMassifProfile(317)),g=combeGeometry(f),source=await row(page,false);
 s=await sail(page,s,f.dock.berth,true,'massif');await page.locator('#gather').tap();s=await durable(page,true);
 // The option is voluntarily enabled; no task forces the player to collect or place anything.
 await page.locator('#build').tap();s=await durable(page,true);
 s=await foot(page,s,f.shelters[2].approach);s=await foot(page,s,f.shelters[2].center);s=await warm(page,s);
 // Voluntarily wait at the real existing refuge, in wall time, for the real rain. No clock or pose injection.
 for(let i=0;!isWet(s.cloches.world.t)&&i<115;i++){await page.waitForTimeout(8000);s=await durable(page,true);}
 expect(isWet(s.cloches.world.t)).toBe(true);const before={...s.cloches.world.bag};
 s=await foot(page,s,f.shelters[2].approach);const visited:{x:number;z:number}[]=[];let choseRetreat=false;
 for(const q of [f.at(0,122),...f.west.slice(4).reverse(),g.approaches[0],g.center]){
  s=await foot(page,s,q);visited.push(q);
  const band=await page.locator('#gauge-temp').getAttribute('data-massif-cold');
  if(band==='caution'||band==='danger'||band==='critical'){
   await expect(page.locator('#hint')).toContainText(/Pluie froide|Froid intense/);
   await page.screenshot({path:info.outputPath('317-real-warning.png')});
   await writeFile(info.outputPath('317-warning-pair.json'),JSON.stringify({source,acknowledged:lastMassif.get(page),current:await row(page,true),band,hint:await page.locator('#hint').textContent()},null,2));
   // The test chooses the return using only known genuine route points already traversed.
   for(const back of visited.slice(0,-1).reverse())s=await foot(page,s,back);
   s=await foot(page,s,f.shelters[2].approach);s=await foot(page,s,f.shelters[2].center);choseRetreat=true;break;
  }
 }
 expect(choseRetreat).toBe(true);expect(presentationNativeMassif(s)!.exposure.covered).toBe(true);s=await warm(page,s);expect(s.cloches.world.died).toBe(0);
 expect(s.cloches.world.bag).toEqual(before);expect(s.massifCamp?.roof).toBeUndefined();expect(s.massifCamp?.fire).toBeUndefined();expect(await row(page,false)).toEqual(source);expect(await originals(page)).toEqual([initial.old.raw,initial.old.backup]);
 await page.screenshot({path:info.outputPath('317-voluntary-refuge.png')});
 await writeFile(info.outputPath('317-refuge-pair.json'),JSON.stringify({source,acknowledged:lastMassif.get(page),current:await row(page,true),covered:presentationNativeMassif(s)!.exposure.covered,died:s.cloches.world.died},null,2));
});
test.afterEach(async({page},info)=>{if(info.status!==info.expectedStatus){
 await page.screenshot({path:info.outputPath('failure.png')}).catch(()=>{});
 try{const actual=await row(page,true);if(actual)await writeFile(info.outputPath('failure-native-pair.json'),JSON.stringify({lastAcknowledged:lastMassif.get(page),actual},null,2));}catch{}
 try{const actual=await row(page,false);if(actual)await writeFile(info.outputPath('failure-dent-pair.json'),JSON.stringify({lastAcknowledged:lastDent.get(page),actual},null,2));}catch{}
}});
