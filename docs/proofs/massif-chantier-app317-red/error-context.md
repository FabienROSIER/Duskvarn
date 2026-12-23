# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: chantier.spec.ts >> 317 landscape — missing authentic GLB times out, retry distinct, no source changes, freely leave without repair
- Location: experiments/expedition-massif-chantier/chantier.spec.ts:72:1

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 9
+ Received  + 9

  Object {
-   "backup": "{\"version\":11,\"requires\":[\"dent-nav.v1\"],\"prior\":\"{\\\"version\\\":5,\\\"generator\\\":1,\\\"seed\\\":317,\\\"t\\\":1058.5699999995375,\\\"player\\\":{\\\"x\\\":140.13868948916243,\\\"z\\\":-30.02463680161271,\\\"a\\\":2.031088351518303,\\\"hp\\\":100,\\\"stamina\\\":100,\\\"temp\\\":43.87081667338665},\\\"bag\\\":{\\\"bois\\\":0,\\\"pierre\\\":0,\\\"fibre\\\":0,\\\"baies\\\":0},\\\"buildings\\\":[{\\\"id\\\":\\\"pose-1\\\",\\\"kind\\\":\\\"feu\\\",\\\"x\\\":-10.113828623946755,\\\"z\\\":13.280971497017891,\\\"a\\\":0}],\\\"enemy\\\":null,\\\"choice\\\":null,\\\"cargo\\\":\\\"absent\\\",\\\"launchAt\\\":0,\\\"axe\\\":false,\\\"visits\\\":{\\\"ruins\\\":false},\\\"dawn\\\":true,\\\"died\\\":0,\\\"meal\\\":0,\\\"enemySeen\\\":true,\\\"serial\\\":1,\\\"seen\\\":[\\\"refuge\\\",\\\"camp\\\",\\\"treuil\\\"],\\\"delta\\\":{\\\"start-0\\\":1,\\\"start-3\\\":1},\\\"voyage\\\":{\\\"shoalGenerator\\\":1,\\\"region\\\":\\\"shoal\\\",\\\"passage\\\":\\\"chenal\\\",\\\"shoalVisited\\\":true,\\\"nav\\\":{\\\"version\\\":1,\\\"mode\\\":\\\"sailing\\\",\\\"x\\\":140.13868948916243,\\\"z\\\":-30.02463680161271,\\\"heading\\\":2.031088351518303,\\\"speed\\\":0.28269911540758486,\\\"lastDock\\\":\\\"shoal\\\"},\\\"delta\\\":{}}}\",\"modules\":{\"dent\":{\"schema\":1,\"data\":{\"seen\":true,\"trip\":{\"region\":\"sea\",\"lastDock\":\"dent-anse\",\"pose\":{\"x\":165.87188435609616,\"z\":-125.33000219593491,\"heading\":2.918266589527704,\"speed\":0},\"wind\":\"west\"}}}}}",
+   "backup": "{\"version\":11,\"requires\":[\"dent-nav.v1\"],\"prior\":\"{\\\"version\\\":5,\\\"generator\\\":1,\\\"seed\\\":317,\\\"t\\\":1058.8533333328705,\\\"player\\\":{\\\"x\\\":140.13868948916243,\\\"z\\\":-30.02463680161271,\\\"a\\\":2.031088351518303,\\\"hp\\\":100,\\\"stamina\\\":100,\\\"temp\\\":43.58762500672},\\\"bag\\\":{\\\"bois\\\":0,\\\"pierre\\\":0,\\\"fibre\\\":0,\\\"baies\\\":0},\\\"buildings\\\":[{\\\"id\\\":\\\"pose-1\\\",\\\"kind\\\":\\\"feu\\\",\\\"x\\\":-10.113828623946755,\\\"z\\\":13.280971497017891,\\\"a\\\":0}],\\\"enemy\\\":null,\\\"choice\\\":null,\\\"cargo\\\":\\\"absent\\\",\\\"launchAt\\\":0,\\\"axe\\\":false,\\\"visits\\\":{\\\"ruins\\\":false},\\\"dawn\\\":true,\\\"died\\\":0,\\\"meal\\\":0,\\\"enemySeen\\\":true,\\\"serial\\\":1,\\\"seen\\\":[\\\"refuge\\\",\\\"camp\\\",\\\"treuil\\\"],\\\"delta\\\":{\\\"start-0\\\":1,\\\"start-3\\\":1},\\\"voyage\\\":{\\\"shoalGenerator\\\":1,\\\"region\\\":\\\"shoal\\\",\\\"passage\\\":\\\"chenal\\\",\\\"shoalVisited\\\":true,\\\"nav\\\":{\\\"version\\\":1,\\\"mode\\\":\\\"sailing\\\",\\\"x\\\":140.13868948916243,\\\"z\\\":-30.02463680161271,\\\"heading\\\":2.031088351518303,\\\"speed\\\":0.28269911540758486,\\\"lastDock\\\":\\\"shoal\\\"},\\\"delta\\\":{}}}\",\"modules\":{\"dent\":{\"schema\":1,\"data\":{\"seen\":true,\"trip\":{\"region\":\"sea\",\"lastDock\":\"dent-anse\",\"pose\":{\"x\":165.87188435609616,\"z\":-125.33000219593491,\"heading\":2.918266589527704,\"speed\":0},\"wind\":\"west\"}}}}}",
    "backupSeal": Object {
-     "digest": "f6001594dd5dc71846a754839c2372643f84ff0a882dcc6ae58658dc14f627e7",
-     "parent": "57f363ade24bdb893269036dd7cb5883725109ca2b78ef63fd5dd15a63820607",
-     "revision": 39,
+     "digest": "d25558b030ea1af2868bedd15ba009a91381f0763cd1461b8c0b0f6fdc7062b0",
+     "parent": "f6001594dd5dc71846a754839c2372643f84ff0a882dcc6ae58658dc14f627e7",
+     "revision": 40,
    },
    "id": "dent-a",
    "origin": "legacy-1",
-   "primary": "{\"version\":11,\"requires\":[\"dent-nav.v1\"],\"prior\":\"{\\\"version\\\":5,\\\"generator\\\":1,\\\"seed\\\":317,\\\"t\\\":1058.8533333328705,\\\"player\\\":{\\\"x\\\":140.13868948916243,\\\"z\\\":-30.02463680161271,\\\"a\\\":2.031088351518303,\\\"hp\\\":100,\\\"stamina\\\":100,\\\"temp\\\":43.58762500672},\\\"bag\\\":{\\\"bois\\\":0,\\\"pierre\\\":0,\\\"fibre\\\":0,\\\"baies\\\":0},\\\"buildings\\\":[{\\\"id\\\":\\\"pose-1\\\",\\\"kind\\\":\\\"feu\\\",\\\"x\\\":-10.113828623946755,\\\"z\\\":13.280971497017891,\\\"a\\\":0}],\\\"enemy\\\":null,\\\"choice\\\":null,\\\"cargo\\\":\\\"absent\\\",\\\"launchAt\\\":0,\\\"axe\\\":false,\\\"visits\\\":{\\\"ruins\\\":false},\\\"dawn\\\":true,\\\"died\\\":0,\\\"meal\\\":0,\\\"enemySeen\\\":true,\\\"serial\\\":1,\\\"seen\\\":[\\\"refuge\\\",\\\"camp\\\",\\\"treuil\\\"],\\\"delta\\\":{\\\"start-0\\\":1,\\\"start-3\\\":1},\\\"voyage\\\":{\\\"shoalGenerator\\\":1,\\\"region\\\":\\\"shoal\\\",\\\"passage\\\":\\\"chenal\\\",\\\"shoalVisited\\\":true,\\\"nav\\\":{\\\"version\\\":1,\\\"mode\\\":\\\"sailing\\\",\\\"x\\\":140.13868948916243,\\\"z\\\":-30.02463680161271,\\\"heading\\\":2.031088351518303,\\\"speed\\\":0.28269911540758486,\\\"lastDock\\\":\\\"shoal\\\"},\\\"delta\\\":{}}}\",\"modules\":{\"dent\":{\"schema\":1,\"data\":{\"seen\":true,\"trip\":{\"region\":\"sea\",\"lastDock\":\"dent-anse\",\"pose\":{\"x\":165.87188435609616,\"z\":-125.33000219593491,\"heading\":2.918266589527704,\"speed\":0},\"wind\":\"west\"}}}}}",
+   "primary": "{\"version\":11,\"requires\":[\"dent-nav.v1\"],\"prior\":\"{\\\"version\\\":5,\\\"generator\\\":1,\\\"seed\\\":317,\\\"t\\\":1059.8533333328696,\\\"player\\\":{\\\"x\\\":140.13868948916243,\\\"z\\\":-30.02463680161271,\\\"a\\\":2.031088351518303,\\\"hp\\\":100,\\\"stamina\\\":100,\\\"temp\\\":42.58812500672008},\\\"bag\\\":{\\\"bois\\\":0,\\\"pierre\\\":0,\\\"fibre\\\":0,\\\"baies\\\":0},\\\"buildings\\\":[{\\\"id\\\":\\\"pose-1\\\",\\\"kind\\\":\\\"feu\\\",\\\"x\\\":-10.113828623946755,\\\"z\\\":13.280971497017891,\\\"a\\\":0}],\\\"enemy\\\":null,\\\"choice\\\":null,\\\"cargo\\\":\\\"absent\\\",\\\"launchAt\\\":0,\\\"axe\\\":false,\\\"visits\\\":{\\\"ruins\\\":false},\\\"dawn\\\":true,\\\"died\\\":0,\\\"meal\\\":0,\\\"enemySeen\\\":true,\\\"serial\\\":1,\\\"seen\\\":[\\\"refuge\\\",\\\"camp\\\",\\\"treuil\\\"],\\\"delta\\\":{\\\"start-0\\\":1,\\\"start-3\\\":1},\\\"voyage\\\":{\\\"shoalGenerator\\\":1,\\\"region\\\":\\\"shoal\\\",\\\"passage\\\":\\\"chenal\\\",\\\"shoalVisited\\\":true,\\\"nav\\\":{\\\"version\\\":1,\\\"mode\\\":\\\"sailing\\\",\\\"x\\\":140.13868948916243,\\\"z\\\":-30.02463680161271,\\\"heading\\\":2.031088351518303,\\\"speed\\\":0.28269911540758486,\\\"lastDock\\\":\\\"shoal\\\"},\\\"delta\\\":{}}}\",\"modules\":{\"dent\":{\"schema\":1,\"data\":{\"seen\":true,\"trip\":{\"region\":\"sea\",\"lastDock\":\"dent-anse\",\"pose\":{\"x\":165.87188435609616,\"z\":-125.33000219593491,\"heading\":2.918266589527704,\"speed\":0},\"wind\":\"west\"}}}}}",
    "primarySeal": Object {
-     "digest": "d25558b030ea1af2868bedd15ba009a91381f0763cd1461b8c0b0f6fdc7062b0",
-     "parent": "f6001594dd5dc71846a754839c2372643f84ff0a882dcc6ae58658dc14f627e7",
-     "revision": 40,
+     "digest": "5441555ca6582ebe7aab20f268f43b69434813e1ffcebba35086c173ce800e5e",
+     "parent": "d25558b030ea1af2868bedd15ba009a91381f0763cd1461b8c0b0f6fdc7062b0",
+     "revision": 41,
    },
-   "revision": 40,
+   "revision": 41,
    "schema": 1,
  }
```

# Page snapshot

```yaml
- generic [ref=f1e1]:
  - 'generic "Île de Duskvarn : terrain de jeu en trois dimensions" [ref=f1e2]'
  - text: ▲
  - dialog "En pause" [ref=f1e3]:
    - generic [ref=f1e4]:
      - generic [ref=f1e5]:
        - heading "En pause" [level=2] [ref=f1e7]
        - button "Reprendre" [active] [ref=f1e8] [cursor=pointer]
      - generic [ref=f1e9]:
        - button "Sauvegarder" [ref=f1e10] [cursor=pointer]
        - button "Retour à l’accueil" [ref=f1e11] [cursor=pointer]
        - button "Exporter progression ouverte (v11)" [ref=f1e12] [cursor=pointer]
        - button "Exporter paire durable" [ref=f1e13] [cursor=pointer]
        - button "Son activé" [ref=f1e14] [cursor=pointer]
      - group [ref=f1e15]:
        - generic "Modèles 3D" [ref=f1e16] [cursor=pointer]
      - status [ref=f1e17]: Massif refusé · source Dent conservée. Reprends puis confirme pour réessayer.
      - group [ref=f1e18]:
        - generic "Derniers messages" [ref=f1e19] [cursor=pointer]
      - group [ref=f1e20]:
        - generic "Volumes" [ref=f1e21] [cursor=pointer]
      - group [ref=f1e22]:
        - generic "Commandes de jeu" [ref=f1e23] [cursor=pointer]
```

# Test source

```ts
  1  | import {makeTouchSailPilot} from '../expedition-massif-e2/sail-pilot.ts';
  2  | import {test,expect,type Page} from '@playwright/test';import {readFile,writeFile} from 'node:fs/promises';
  3  | import {readNativeDentSave,readNativeMassifChantierSave,readExpeditionSave} from '../../src/expedition-save.ts';
  4  | import {nativeMassifPassage,poseNativeMassif,presentationNativeMassif} from '../../src/expedition-massif.ts';
  5  | import {poseNativeDent,presentationNativeDent} from '../../src/expedition-dent.ts';
  6  | import {dentIsland} from '../../src/dent-terrain.ts';import {massifIsland,initialMassifProfile} from '../../src/massif-terrain.ts';
  7  | import {combeGeometry,nativeCampGeometry,nativeCampFireBurns,previewNativeMassifCamp} from '../../src/expedition-massif-camp.ts';
  8  | import {isWet,costs} from '../../src/world.ts';
  9  | import {moulinView} from '../../src/moulin.ts';import {stock,dist} from '../../src/world.ts';
  10 | import type {ExpeditionSession} from '../../src/expedition-session.ts';import type {ExpeditionRecord} from '../../src/expedition-dent-store.ts';
  11 | const MID='massif-dent-a',DID='dent-a';const wrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a));
  12 | const row=(p:Page,massif:boolean):Promise<ExpeditionRecord|null>=>p.evaluate(async m=>{if(m){const {createMassifChantierLabIndexedDriver,makeMassifChantierLabRepository}=await import('/src/expedition-massif-store.ts');return makeMassifChantierLabRepository(createMassifChantierLabIndexedDriver()).get('massif-dent-a');}const {createDentLabIndexedDriver,makeDentLabRepository}=await import('/src/expedition-dent-store.ts');return makeDentLabRepository(createDentLabIndexedDriver()).get('dent-a');},massif);
  13 | const originals=(p:Page)=>p.evaluate(()=>[localStorage.getItem('duskvarn-v1-1'),localStorage.getItem('duskvarn-v1-1-backup')]);
  14 | const moulin=(p:Page)=>p.evaluate(async()=>{const {createExpeditionIndexedDriver,makeExpeditionRepository}=await import('/src/expedition-store.ts');return makeExpeditionRepository(createExpeditionIndexedDriver()).get('moulin-a');});
  15 | async function resumeIfNeeded(p:Page){if(await p.locator('#pause-panel').isVisible()){await expect(p.locator('#resume')).toBeEnabled({timeout:60_000});await p.locator('#resume').tap();}}
  16 | const lastMassif=new WeakMap<Page,ExpeditionRecord>(),lastDent=new WeakMap<Page,ExpeditionRecord>();
  17 | async function durable(p:Page,massif:boolean,resume=true){
  18 |  await p.locator('#pause').tap();await p.locator('#save').tap();await expect(p.locator('#pause-feedback')).toContainText('Copie v11 enregistrée');
  19 |  const actual=(await row(p,massif))!,r=(massif?readNativeMassifChantierSave:readNativeDentSave)(actual.primary);if(r.kind!=='composite')throw Error('real sealed row required');
  20 |  if(massif){const before=lastMassif.get(p);lastMassif.set(p,actual);if(r.session.cloches.world.died!==0){
  21 |   const v=presentationNativeMassif(r.session),w=r.session.cloches.world;await writeFile(test.info().outputPath('native-death-pair.json'),JSON.stringify({before,after:actual,t:w.t,vitals:w.player,died:w.died,bag:w.bag,foot:v?.player},null,2));
  22 |   throw Error('Native death: stop the pilot; no repeated rescue loops. '+JSON.stringify({t:w.t,died:w.died,hp:w.player.hp,temp:w.player.temp,foot:v?.player}));
  23 |  }}else lastDent.set(p,actual);
  24 |  if(resume)await p.locator('#resume').tap();return r.session;
  25 | }
  26 | async function touchHold(p:Page,dx:number,dy:number,ms:number){const b=await p.locator('#joystick').boundingBox();if(!b)throw Error('real joystick unavailable');const c=await p.context().newCDPSession(p),x=b.x+b.width/2,y=b.y+b.height/2;try{await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx,y:y+dy,id:1}]});await p.waitForTimeout(ms);}finally{await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach();}}
  27 | async function sail(p:Page,s:ExpeditionSession,q:{x:number;z:number},massif:boolean,region:'dent'|'massif'){
  28 |  const pose=()=>region==='dent'?poseNativeDent(s):poseNativeMassif(s),pilot=makeTouchSailPilot(q),trace:unknown[]=[],deadline=Date.now()+300000;
  29 |  const path=test.info().outputPath('native-sail-'+region+'-'+q.x+'-'+q.z+'.json');
  30 |  for(let i=0;i<81;i++){const v=pose(),cmd=pilot.next(v);
  31 |   if(cmd.kind==='done'){await writeFile(path,JSON.stringify({target:q,trace,final:v,status:'reached',diagnostics:pilot.diagnostics()},null,2));return s;}
  32 |   if(cmd.kind==='stalled'||Date.now()>deadline){await writeFile(path,JSON.stringify({target:q,trace,final:v,status:'stalled-or-wall-limit',diagnostics:pilot.diagnostics()},null,2));throw Error('native berth not reached '+JSON.stringify({q,pose:v,diagnostics:pilot.diagnostics()}));}
  33 |   if(cmd.kind==='coast')await p.waitForTimeout(cmd.ms);else{
  34 |    const b=await p.locator('#joystick').boundingBox();if(!b)throw Error('real joystick unavailable');
  35 |    const r=Math.max(22,Math.min(b.width,b.height)*.34),axis=(a:number)=>a===0?0:-Math.sign(a)*r*(.125+.875*Math.abs(a));
  36 |    await touchHold(p,axis(cmd.helm.steer),axis(cmd.helm.throttle),cmd.ms);
  37 |   }
  38 |   if(cmd.settleMs)await p.waitForTimeout(cmd.settleMs);
  39 |   const oldTime=s.cloches.world.t;s=await durable(p,massif);const observed=pose();pilot.observe(v,observed,cmd);trace.push({before:v,observed,cmd,worldElapsed:s.cloches.world.t-oldTime,diagnostics:pilot.diagnostics()});
  40 |   await writeFile(path,JSON.stringify({target:q,trace,final:observed,status:'progress'},null,2));
  41 |  }throw Error('native berth pulse bound reached '+JSON.stringify(q));
  42 | }
  43 | async function walk(p:Page,s:ExpeditionSession,q:{x:number;z:number}){for(let i=0;i<40;i++){const v=s.cloches.world.player,dx=q.x-v.x,dz=q.z-v.z,L=Math.hypot(dx,dz);if(L<2.1)return s;await touchHold(p,29*dx/L,29*dz/L,Math.max(100,Math.min(1500,Math.floor((L-1.6)/4.7*1000))));s=await durable(p,true);}throw Error('local mill not reached');}
  44 | async function open(p:Page,seed:number){await p.goto('/experiments/expedition-massif-e1/index.html');const fixture=await p.evaluate(async seed=>(await import('/experiments/expedition-massif-e1/fixture.ts')).stage(seed),seed);await p.goto('/?chantier-lab=1');await p.locator(`[data-dent-resume="${DID}"]`).tap();await expect(p.locator('#intro')).toBeHidden({timeout:60_000});await expect(p.locator('#scene')).toHaveAttribute('data-dent-presentation','terre');await expect(p.locator('#scene')).toHaveAttribute('data-canot','blender',{timeout:60_000});await resumeIfNeeded(p);
  45 |  await expect(p.locator('#gather')).toHaveAccessibleName('Rembarquer');await p.locator('#gather').tap();let s=await durable(p,false);const d=dentIsland(seed);for(const q of [{x:d.center.x+26,z:d.dock.berth.z},{x:d.center.x+26,z:-126}])s=await sail(p,s,q,false,'dent');expect(nativeMassifPassage(s)).toBe(true);await expect(p.locator('#gather')).toHaveAccessibleName('Massif · créer une copie');return fixture;}
  46 | async function enter(p:Page){await p.locator('#gather').tap();await expect(p.locator('#massif-consent')).toBeVisible();await p.locator('#massif-confirm').tap();await expect(p.locator('#massif-consent')).toHaveCount(0,{timeout:60_000});await expect(p.locator('#scene')).toHaveAttribute('data-massif-presentation','mer',{timeout:60_000});await expect(p.locator('#scene')).toHaveAttribute('data-massif-hero','blender');await expect(p.locator('#scene')).toHaveAttribute('data-massif-canot','blender');return durable(p,true);}
  47 | 
  48 | async function foot(p:Page,s:ExpeditionSession,q:{x:number;z:number},gap=.48){
  49 |  let best=Infinity,stalled=0;
  50 |  for(let i=0;i<160;i++){const v=presentationNativeMassif(s)!.player,dx=q.x-v.x,dz=q.z-v.z,L=Math.hypot(dx,dz);if(L<gap)return s;
  51 |   if(L<best-.03){best=L;stalled=0;}else if(++stalled>=10)throw Error('Native movement has no progress; stop at real obstacle. '+JSON.stringify({target:q,foot:v,t:s.cloches.world.t,temp:s.cloches.world.player.temp}));
  52 |   const analog=Math.max(.35,Math.min(1,L/.75));await touchHold(p,29*analog*dx/L,29*analog*dz/L,Math.max(75,Math.min(1900,Math.floor((L-.16)/4.7*1000))));s=await durable(p,true);
  53 |  }throw Error('real Massif foot point not reached '+JSON.stringify(q)+' now '+JSON.stringify(presentationNativeMassif(s)!.player));
  54 | }
  55 | 
  56 | import {ancienChantierGeometry} from '../../src/ancien-chantier-geometry.ts';
  57 | async function warm(p:Page,s:ExpeditionSession){for(let i=0;i<34&&s.cloches.world.player.temp<96;i++){await p.waitForTimeout(3000);s=await durable(p,true);}expect(s.cloches.world.player.temp).toBeGreaterThanOrEqual(96);return s;}
  58 | async function quay(p:Page,s:ExpeditionSession,seed:number){const f=massifIsland(seed,initialMassifProfile(seed));s=await sail(p,s,f.dock.berth,true,'massif');await p.locator('#gather').tap();s=await durable(p,true);expect(s.massifChantier?.phase).toBe('ruine');return s;}
  59 | async function yard(p:Page,s:ExpeditionSession,seed:number){const f=massifIsland(seed,initialMassifProfile(seed)),g=ancienChantierGeometry(f)!,route=f.profile==='bifurque'?f.east:f.west,abri=f.shelters[2];s=await foot(p,s,abri.approach);s=await foot(p,s,abri.center);s=await warm(p,s);s=await foot(p,s,abri.approach);for(const q of [f.at(0,122),...route.slice(3).reverse(),g.full.ramp!.approach])s=await foot(p,s,q,.10);return s;}
  60 | async function toDent(p:Page,s:ExpeditionSession,seed:number){const f=massifIsland(seed,initialMassifProfile(seed)),g=ancienChantierGeometry(f)!,route=f.profile==='bifurque'?f.east:f.west,abri=f.shelters[2],d=dentIsland(seed);s=await foot(p,s,g.full.ramp!.approach,.12);for(const q of [...route.slice(3),f.at(0,122),abri.approach,abri.center])s=await foot(p,s,q);s=await warm(p,s);s=await foot(p,s,abri.approach);s=await foot(p,s,f.dock.land);await p.locator('#gather').tap();s=await durable(p,true);for(const q of [{x:d.center.x+26,z:-126},{x:d.center.x+26,z:d.dock.berth.z},d.dock.berth])s=await sail(p,s,q,true,'massif');await p.locator('#gather').tap();s=await durable(p,true);expect(s.massif?.trip).toBeUndefined();return s;}
  61 | const openYard=async(p:Page)=>{await expect(p.locator('#gather')).toHaveAccessibleName('Ancien chantier');await p.locator('#gather').tap();await expect(p.locator('#massif-chantier-dialog')).toBeVisible();};
  62 | const closeYard=async(p:Page)=>{await p.locator('#chantier-close').tap();await expect(p.locator('#massif-chantier-dialog')).toHaveCount(0);};
  63 | test('42 portrait — optional authentic worksite: pay, pic, occupied refusal, confirmed refund, reload and return',async({page},info)=>{
  64 |  await page.setViewportSize({width:320,height:480});const initial=await open(page,42);let s=await enter(page);const source=await row(page,false);s=await quay(page,s,42);s=await yard(page,s,42);const f=massifIsland(42,initialMassifProfile(42)),g=ancienChantierGeometry(f)!,original={...s.cloches.world.bag};
  65 |  await openYard(page);await expect(page.locator('#chantier-change')).toContainText('−3 bois');await page.screenshot({path:info.outputPath('42-portrait-ruine-price.png')});await closeYard(page);s=await durable(page,true);expect(s.cloches.world.bag).toEqual(original);expect(s.massifChantier!.phase).toBe('ruine');
  66 |  await openYard(page);await page.locator('#chantier-change').tap();await expect(page.locator('#chantier-change')).toContainText('+3 bois');await expect(page.locator('#chantier-close')).toBeEnabled({timeout:15000});await closeYard(page);s=await durable(page,true);expect(s.cloches.world.bag.bois).toBe(original.bois-3);expect(s.massifChantier!.phase).toBe('restaure');
  67 |  s=await foot(page,s,{x:g.full.assise.x,z:g.full.assise.z-.43},.09);await openYard(page);await expect(page.locator('#chantier-change')).toBeDisabled();const stockBefore={...stock(s.cloches.world)};await expect(page.locator('[data-chantier-recipe=pic]')).toBeEnabled();await page.screenshot({path:info.outputPath('42-portrait-workbench.png')});await page.locator('[data-chantier-recipe=pic]').tap();await expect(page.locator('[data-chantier-recipe=pic]')).toBeDisabled();await expect(page.locator('#chantier-close')).toBeEnabled({timeout:15000});await closeYard(page);s=await durable(page,true);expect(stock(s.cloches.world).pic).toBe(true);expect(stock(s.cloches.world).corde).toBe(stockBefore.corde-1);expect(stock(s.cloches.world).planche).toBe(stockBefore.planche-1);expect(s.cloches.world.bag.pierre).toBe(original.pierre-3);
  68 |  s=await foot(page,s,g.full.ramp!.approach,.10);await openYard(page);await page.locator('#chantier-change').tap();await expect(page.locator('#chantier-change')).toContainText('Confirmer');await page.locator('#chantier-change').tap();await expect(page.locator('#chantier-change')).toContainText('−3 bois');await expect(page.locator('#chantier-close')).toBeEnabled();await closeYard(page);s=await durable(page,true);expect(s.cloches.world.bag.bois).toBe(original.bois);expect(s.massifChantier!.phase).toBe('ruine');
  69 |  await openYard(page);await page.locator('#chantier-change').tap();await expect(page.locator('#chantier-change')).toContainText('+3 bois');await expect(page.locator('#chantier-close')).toBeEnabled();await closeYard(page);s=await durable(page,true);s=await toDent(page,s,42);expect(s.cloches.world.died).toBe(0);expect(s.massifChantier!.phase).toBe('restaure');
  70 |  await page.locator('#pause').tap();await page.locator('#return-title').tap();const saved=await row(page,true);await page.reload();await expect(page.locator(`[data-massif-resume="${MID}"]`)).toBeEnabled({timeout:60000});expect(await row(page,true)).toEqual(saved);await page.locator(`[data-massif-resume="${MID}"]`).tap();await expect(page.locator('#intro')).toBeHidden({timeout:60000});await resumeIfNeeded(page);s=await durable(page,true);expect(s.massifChantier!.phase).toBe('restaure');expect(stock(s.cloches.world).pic).toBe(true);expect(await row(page,false)).toEqual(source);expect(await originals(page)).toEqual([initial.old.raw,initial.old.backup]);expect(await moulin(page)).toEqual(initial.moulinRow);
  71 | });
  72 | test('317 landscape — missing authentic GLB times out, retry distinct, no source changes, freely leave without repair',async({page},info)=>{
  73 |  await page.setViewportSize({width:844,height:390});const initial=await open(page,317),source=await row(page,false);let release!:()=>void;const hold=new Promise<void>(r=>release=r),requests:string[]=[];await page.route('**/assises-massif.glb*',async route=>{requests.push(route.request().url());if(!route.request().url().includes('chantierAttempt=')){await hold;await route.continue().catch(()=>{});}else await route.continue();});
> 74 |  try{await page.locator('#gather').tap();await expect(page.locator('#massif-consent')).toBeVisible();await page.locator('#massif-confirm').tap();await expect(page.locator('#massif-consent')).toHaveCount(0,{timeout:60000});expect(await row(page,true)).toBeNull();expect(await row(page,false)).toEqual(source);expect(await originals(page)).toEqual([initial.old.raw,initial.old.backup]);await resumeIfNeeded(page);await durable(page,false);await expect(page.locator('#gather')).toHaveAccessibleName('Massif · créer une copie');let s=await enter(page);const retrySource=await row(page,false);release();expect(requests.some(u=>u.includes('chantierAttempt=2'))).toBe(true);s=await quay(page,s,317);const before={...s.cloches.world.bag};await page.screenshot({path:info.outputPath('317-landscape-quai.png')});s=await yard(page,s,317);expect(s.massifChantier!.phase).toBe('ruine');expect(s.cloches.world.bag).toEqual(before);await expect(page.locator('#hint')).toContainText(/trois planches|3 bois/);await page.screenshot({path:info.outputPath('317-landscape-ruine-choice.png')});s=await toDent(page,s,317);expect(s.massifChantier!.phase).toBe('ruine');expect(s.cloches.world.bag).toEqual(before);expect(await row(page,false)).toEqual(retrySource);expect(await originals(page)).toEqual([initial.old.raw,initial.old.backup]);expect(s.cloches.world.died).toBe(0);}finally{release();await page.unrouteAll({behavior:'ignoreErrors'});}
     |                                                                                                                                                                                                                                                                                                     ^ Error: expect(received).toEqual(expected) // deep equality
  75 | });
  76 | 
```