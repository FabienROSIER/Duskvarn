# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: massif-e2.spec.ts >> E3 317 voluntary thermal retreat before a forced harvest
- Location: experiments/expedition-massif-e2/massif-e2.spec.ts:102:1

# Error details

```
Error: native berth not reached {"x":166,"z":-68.8}
```

# Page snapshot

```yaml
- generic [ref=f1e1]:
  - 'generic "Île de Duskvarn : terrain de jeu en trois dimensions" [ref=f1e2]'
  - banner "État de la partie":
    - generic:
      - generic:
        - generic:
          - generic:
            - text: 11:29 · Jour
            - img "en haut"
        - paragraph: Dent Blanche · à la barre
    - region "État et ressources":
      - generic: Vie 100 · Souffle 100 · Chaleur 18
      - generic: Bois 0 · Pierre 0 · Fibre 0 · Baies 0
      - generic [aria-hidden]:
        - generic:
          - generic: Vie
          - generic: "100"
        - generic:
          - generic: Souffle
          - generic: "100"
        - generic:
          - generic: Chaleur
          - generic: "18"
      - generic [aria-hidden]:
        - generic:
          - generic: Bois
          - generic: "0"
        - generic:
          - generic: Pierre
          - generic: "0"
        - generic:
          - generic: Fibre
          - generic: "0"
        - generic:
          - generic: Baies
          - generic: "0"
    - text: ×
  - navigation "Caméra" [ref=f1e3]:
    - button "Tourner la caméra à gauche" [ref=f1e4] [cursor=pointer]
    - button "Tourner la caméra à droite" [ref=f1e7] [cursor=pointer]
    - button "Rapprocher la caméra" [ref=f1e10] [cursor=pointer]
    - button "Éloigner la caméra" [ref=f1e13] [cursor=pointer]
  - generic:
    - status: Copie v11 enregistrée.
    - paragraph:
      - text: Navigue vers le mouillage, ralentis avant d’accoster.
      - img "en bas à gauche"
    - status
  - group "Manche de déplacement tactile" [ref=f1e15]
  - navigation "Actions du personnage":
    - button "À la barre" [disabled] [ref=f1e16]
    - button "Pause" [active] [ref=f1e20] [cursor=pointer]
  - text: · ▲
```

# Test source

```ts
  1   | import {test,expect,type Page} from '@playwright/test';import {readFile,writeFile} from 'node:fs/promises';
  2   | import {readNativeDentSave,readNativeMassifCampSave,readExpeditionSave} from '../../src/expedition-save.ts';
  3   | import {nativeMassifPassage,poseNativeMassif,presentationNativeMassif} from '../../src/expedition-massif.ts';
  4   | import {poseNativeDent,presentationNativeDent} from '../../src/expedition-dent.ts';
  5   | import {dentIsland} from '../../src/dent-terrain.ts';import {massifIsland,initialMassifProfile} from '../../src/massif-terrain.ts';
  6   | import {combeGeometry,nativeCampGeometry,nativeCampFireBurns,previewNativeMassifCamp} from '../../src/expedition-massif-camp.ts';
  7   | import {isWet,costs} from '../../src/world.ts';
  8   | import {moulinView} from '../../src/moulin.ts';import {stock,dist} from '../../src/world.ts';
  9   | import type {ExpeditionSession} from '../../src/expedition-session.ts';import type {ExpeditionRecord} from '../../src/expedition-dent-store.ts';
  10  | const MID='massif-dent-a',DID='dent-a';const wrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a));
  11  | const row=(p:Page,massif:boolean):Promise<ExpeditionRecord|null>=>p.evaluate(async m=>{if(m){const {createMassifCampLabIndexedDriver,makeMassifCampLabRepository}=await import('/src/expedition-massif-store.ts');return makeMassifCampLabRepository(createMassifCampLabIndexedDriver()).get('massif-dent-a');}const {createDentLabIndexedDriver,makeDentLabRepository}=await import('/src/expedition-dent-store.ts');return makeDentLabRepository(createDentLabIndexedDriver()).get('dent-a');},massif);
  12  | const originals=(p:Page)=>p.evaluate(()=>[localStorage.getItem('duskvarn-v1-1'),localStorage.getItem('duskvarn-v1-1-backup')]);
  13  | const moulin=(p:Page)=>p.evaluate(async()=>{const {createExpeditionIndexedDriver,makeExpeditionRepository}=await import('/src/expedition-store.ts');return makeExpeditionRepository(createExpeditionIndexedDriver()).get('moulin-a');});
  14  | async function resumeIfNeeded(p:Page){if(await p.locator('#pause-panel').isVisible()){await expect(p.locator('#resume')).toBeEnabled({timeout:60_000});await p.locator('#resume').tap();}}
  15  | const lastMassif=new WeakMap<Page,ExpeditionRecord>();
  16  | async function durable(p:Page,massif:boolean,resume=true){
  17  |  await p.locator('#pause').tap();await p.locator('#save').tap();await expect(p.locator('#pause-feedback')).toContainText('Copie v11 enregistrée');
  18  |  const actual=(await row(p,massif))!,r=(massif?readNativeMassifCampSave:readNativeDentSave)(actual.primary);if(r.kind!=='composite')throw Error('real sealed row required');
  19  |  if(massif){const before=lastMassif.get(p);lastMassif.set(p,actual);if(r.session.cloches.world.died!==0){
  20  |   const v=presentationNativeMassif(r.session),w=r.session.cloches.world;await writeFile(test.info().outputPath('native-death-pair.json'),JSON.stringify({before,after:actual,t:w.t,vitals:w.player,died:w.died,bag:w.bag,foot:v?.player},null,2));
  21  |   throw Error('Native death: stop the pilot; no repeated rescue loops. '+JSON.stringify({t:w.t,died:w.died,hp:w.player.hp,temp:w.player.temp,foot:v?.player}));
  22  |  }}
  23  |  if(resume)await p.locator('#resume').tap();return r.session;
  24  | }
  25  | async function touchHold(p:Page,dx:number,dy:number,ms:number){const b=await p.locator('#joystick').boundingBox();if(!b)throw Error('real joystick unavailable');const c=await p.context().newCDPSession(p),x=b.x+b.width/2,y=b.y+b.height/2;try{await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx,y:y+dy,id:1}]});await p.waitForTimeout(ms);}finally{await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach();}}
  26  | async function sail(p:Page,s:ExpeditionSession,q:{x:number;z:number},massif:boolean,region:'dent'|'massif'){
  27  |  for(let i=0;i<60;i++){const v=region==='dent'?poseNativeDent(s):poseNativeMassif(s),dx=q.x-v.x,dz=q.z-v.z,gap=Math.hypot(dx,dz);if(gap<1.35&&Math.abs(v.speed)<.48)return s;
  28  |   const delta=wrap(Math.atan2(dx,dz)-v.heading);if(gap<1.35)await p.waitForTimeout(1200);else if(Math.abs(delta)>.16){await touchHold(p,delta>0?-29:29,0,Math.max(100,Math.min(1700,Math.round(Math.abs(delta)/1.72*1000))));await p.waitForTimeout(250);}else{const d=Math.min(16,Math.max(.6,gap-.65)),sec=d<6.9?Math.sqrt(d/3.377):(d+1.10)/5.55;await touchHold(p,0,-29,Math.floor(sec*1000));await p.waitForTimeout(gap<5?1650:500);}s=await durable(p,massif);
> 29  |  }throw Error('native berth not reached '+JSON.stringify(q));
      |         ^ Error: native berth not reached {"x":166,"z":-68.8}
  30  | }
  31  | async function walk(p:Page,s:ExpeditionSession,q:{x:number;z:number}){for(let i=0;i<40;i++){const v=s.cloches.world.player,dx=q.x-v.x,dz=q.z-v.z,L=Math.hypot(dx,dz);if(L<2.1)return s;await touchHold(p,29*dx/L,29*dz/L,Math.max(100,Math.min(1500,Math.floor((L-1.6)/4.7*1000))));s=await durable(p,true);}throw Error('local mill not reached');}
  32  | async function open(p:Page,seed:number){await p.goto('/experiments/expedition-massif-e1/index.html');const fixture=await p.evaluate(async seed=>(await import('/experiments/expedition-massif-e1/fixture.ts')).stage(seed),seed);await p.goto('/');await p.locator(`[data-dent-resume="${DID}"]`).tap();await expect(p.locator('#intro')).toBeHidden({timeout:60_000});await expect(p.locator('#scene')).toHaveAttribute('data-dent-presentation','terre');await expect(p.locator('#scene')).toHaveAttribute('data-canot','blender',{timeout:60_000});await resumeIfNeeded(p);
  33  |  await expect(p.locator('#gather')).toHaveAccessibleName('Rembarquer');await p.locator('#gather').tap();let s=await durable(p,false);const d=dentIsland(seed);for(const q of [{x:d.center.x+26,z:d.dock.berth.z},{x:d.center.x+26,z:-126}])s=await sail(p,s,q,false,'dent');expect(nativeMassifPassage(s)).toBe(true);await expect(p.locator('#gather')).toHaveAccessibleName('Massif · créer une copie');return fixture;}
  34  | async function enter(p:Page){await p.locator('#gather').tap();await expect(p.locator('#massif-consent')).toBeVisible();await p.locator('#massif-confirm').tap();await expect(p.locator('#massif-consent')).toHaveCount(0,{timeout:60_000});await expect(p.locator('#scene')).toHaveAttribute('data-massif-presentation','mer',{timeout:60_000});await expect(p.locator('#scene')).toHaveAttribute('data-massif-hero','blender');await expect(p.locator('#scene')).toHaveAttribute('data-massif-canot','blender');return durable(p,true);}
  35  | 
  36  | async function foot(p:Page,s:ExpeditionSession,q:{x:number;z:number},gap=.48){
  37  |  let best=Infinity,stalled=0;
  38  |  for(let i=0;i<160;i++){const v=presentationNativeMassif(s)!.player,dx=q.x-v.x,dz=q.z-v.z,L=Math.hypot(dx,dz);if(L<gap)return s;
  39  |   if(L<best-.03){best=L;stalled=0;}else if(++stalled>=10)throw Error('Native movement has no progress; stop at real obstacle. '+JSON.stringify({target:q,foot:v,t:s.cloches.world.t,temp:s.cloches.world.player.temp}));
  40  |   const analog=Math.max(.35,Math.min(1,L/.75));await touchHold(p,29*analog*dx/L,29*analog*dz/L,Math.max(75,Math.min(1900,Math.floor((L-.16)/4.7*1000))));s=await durable(p,true);
  41  |  }throw Error('real Massif foot point not reached '+JSON.stringify(q)+' now '+JSON.stringify(presentationNativeMassif(s)!.player));
  42  | }
  43  | async function walkAroundCamp(p:Page,s:ExpeditionSession,target:{x:number;z:number}){
  44  |  // Diagnostic navigation: select only genuine native walkable segments, then steer with the real joystick.
  45  |  // The 45° roof has an eastern physical post across the direct route. It is intentionally not traversable.
  46  |  const v=presentationNativeMassif(s)!,start=v.player,geo=nativeCampGeometry(s)!;
  47  |  const clear=(a:{x:number;z:number},b:{x:number;z:number})=>{const len=dist(a,b),n=Math.max(1,Math.ceil(len/.05));let last=a;
  48  |   for(let i=1;i<=n;i++){const q={x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n};if(!v.site.walkable(last,q)||geo.roof?.feet.some(f=>dist(q,f)<.57)||geo.fire&&dist(q,geo.fire)<.95)return false;last=q;}return true;};
  49  |  const routes=[[target],...[1.1,-1.1,1.35,-1.35,1.6,-1.6].map(z=>[{x:start.x,z:start.z+z},{x:target.x,z:start.z+z},target])];
  50  |  const chosen=routes.find(route=>route.every((q,i)=>clear(i?route[i-1]:start,q)));if(!chosen)throw Error('No safe real passage around native camp supports');
  51  |  for(const q of chosen)s=await foot(p,s,q,.14);return s;
  52  | }
  53  | async function warm(p:Page,s:ExpeditionSession){
  54  |  for(let i=0;i<34&&s.cloches.world.player.temp<96;i++){await p.waitForTimeout(3000);s=await durable(p,true);}
  55  |  expect(s.cloches.world.player.temp).toBeGreaterThanOrEqual(96);return s;
  56  | }
  57  | async function tapGround(p:Page,s:ExpeditionSession,q:{x:number;z:number}){
  58  |  // Compute a screen touch from the documented existing orthographic framing, no write or game API input.
  59  |  const v=presentationNativeMassif(s)!,b=await p.locator('#scene').boundingBox();if(!b)throw Error('canvas not visible');
  60  |  const aspect=b.width/b.height,Y=Math.max(20.7,Math.min(28.7,23.9+(1-aspect)*7.4))*.84*.5,pitch=.96,lift=b.width<590&&b.height>b.width?.29*Y:0;
  61  |  const x=b.x+b.width/2+(q.x-v.player.x)*b.height/(2*Y),y=b.y+b.height/2-(Math.cos(pitch)*(v.height(q.x,q.z)-v.height(v.player.x,v.player.z)-.39)-Math.sin(pitch)*(q.z-v.player.z)+lift)*b.height/(2*Y);
  62  |  await p.waitForTimeout(600);await p.touchscreen.tap(Math.round(x),Math.round(y));
  63  | }
  64  | for(const seed of [42,317])test('E2 real touch camp '+seed,async({page},info)=>{
  65  |  await page.setViewportSize(seed===42?{width:320,height:480}:{width:844,height:390});const initial=await open(page,seed);let s=await enter(page);
  66  |  const source=await row(page,false),f=massifIsland(seed,initialMassifProfile(seed)),g=combeGeometry(f),d=dentIsland(seed),w=s.cloches.world;
  67  |  s=await sail(page,s,f.dock.berth,true,'massif');await page.locator('#gather').tap();s=await durable(page,true);
  68  |  await expect(page.locator('#build')).toHaveAccessibleName('Explorer la Combe');expect(s.massifCamp?.nodes).toBeUndefined();await page.locator('#build').tap();s=await durable(page,true);expect(s.massifCamp?.nodes?.length).toBe(4);
  69  |  // The camp is optional and its plans separate from embark. Invalid quay placement must not spend any stock.
  70  |  await expect(page.locator('#gather')).toHaveAccessibleName('Rembarquer');await page.locator('#build').tap();await expect(page.locator('#build-panel')).toBeVisible();
  71  |  for(const kind of ['toit','feu']){const button=page.locator('[data-build='+kind+']');await expect(button).toBeVisible();await expect(button.locator('svg use')).toHaveAttribute('href','#plan-'+kind);expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);}
  72  |  await tapGround(page,s,f.dock.land);await expect(page.locator('#place')).toBeDisabled();await expect(page.locator('#scene')).toHaveAttribute('data-massif-preview','aucun');
  73  |  await page.locator('#cancel-build').tap();let attempted=await durable(page,true);expect(attempted.cloches.world.bag).toEqual(s.cloches.world.bag);expect(attempted.massifCamp?.roof).toBeUndefined();s=attempted;
  74  |  s=await foot(page,s,f.shelters[2].approach);s=await foot(page,s,f.shelters[2].center);s=await warm(page,s);s=await foot(page,s,f.shelters[2].approach);
  75  |  for(const q of [f.at(0,122),...f.west.slice(4).reverse(),g.approaches[0],g.center])s=await foot(page,s,q);
  76  |  const materials={...s.cloches.world.bag};
  77  |  for(let i=0;i<4;i++){const n=s.massifCamp!.nodes![i];s=await foot(page,s,g.center);const q=i<2?{x:n.x+(i===0?1.6:-1.6),z:n.z}:{x:n.x,z:n.z-1.6};s=await foot(page,s,q,.22);
  78  |   for(let tries=0;s.massifCamp!.nodes![i].left>0&&tries<35;tries++){await expect(page.locator('#gather')).toHaveAttribute('data-resource-target',n.id);await page.locator('#gather').tap();s=await durable(page,true);if(s.massifCamp!.nodes![i].left>0)await page.waitForTimeout(500);}
  79  |   expect(s.massifCamp!.nodes![i].left).toBe(0);
  80  |  }
  81  |  expect(s.cloches.world.bag.bois-materials.bois).toBe(11);expect(s.cloches.world.bag.pierre-materials.pierre).toBe(5);expect(s.cloches.world.bag.fibre-materials.fibre).toBe(3);
  82  |  await page.screenshot({path:info.outputPath(seed+'-combe.png')});
  83  |  for(const q of [g.center,g.approaches[0],f.west[4]])s=await foot(page,s,q);
  84  |  const target=f.west[4],stand={x:target.x+2.7,z:target.z};s=await foot(page,s,stand,.18);
  85  |  const priceBefore={...s.cloches.world.bag};await page.locator('#build').tap();await page.locator('[data-build=toit]').tap();
  86  |  const angle=previewNativeMassifCamp(s,'toit',target,Math.PI/4).ok?Math.PI/4:0;if(angle)await page.locator('#rotate').tap();
  87  |  await tapGround(page,s,target);await expect(page.locator('#scene')).toHaveAttribute('data-massif-preview','toit');await expect(page.locator('#place')).toBeEnabled();await page.screenshot({path:info.outputPath(seed+'-roof-preview.png')});await page.locator('#place').tap();s=await durable(page,true);
  88  |  const roof=s.massifCamp!.roof!;expect(roof).toBeTruthy();expect(Math.hypot(roof.x-target.x,roof.z-target.z)).toBeLessThan(1.2);expect(roof.a).toBeCloseTo(angle,6);
  89  |  await page.locator('#build').tap();await page.locator('[data-build=feu]').tap();await tapGround(page,s,roof);await expect(page.locator('#scene')).toHaveAttribute('data-massif-preview','feu');await page.locator('#place').tap();s=await durable(page,true);
  90  |  expect(nativeCampGeometry(s)?.roof?.feet.length).toBe(4);expect(s.massifCamp?.fire).toBeTruthy();expect(s.cloches.world.bag.bois).toBe(priceBefore.bois-7);expect(s.cloches.world.bag.pierre).toBe(priceBefore.pierre-3);expect(s.cloches.world.bag.fibre).toBe(priceBefore.fibre-3);
  91  |  s=await walkAroundCamp(page,s,{x:roof.x+1.15,z:roof.z});expect(presentationNativeMassif(s)!.exposure.covered).toBe(true);
  92  |  // Weather is the genuine native clock: leave the player in the paid shelter and wait in wall time.
  93  |  for(let i=0;!isWet(s.cloches.world.t)&&i<100;i++){await page.waitForTimeout(8000);s=await durable(page,true);}
  94  |  expect(isWet(s.cloches.world.t)).toBe(true);expect(nativeCampFireBurns(s)).toBe(true);expect(presentationNativeMassif(s)!.thermalRate).toBe(14);expect(s.cloches.world.died).toBe(0);await page.screenshot({path:info.outputPath(seed+'-camp-rain.png')});
  95  |  const paidCamp=structuredClone(s.massifCamp);s=await walkAroundCamp(page,s,stand);for(const q of [{x:target.x+3.5,z:target.z+5},f.west[5],f.west[6],f.dock.land])s=await foot(page,s,q);
  96  |  await expect(page.locator('#gather')).toHaveAccessibleName('Rembarquer');await page.locator('#gather').tap();s=await durable(page,true);
  97  |  for(const q of [{x:d.center.x+26,z:-126},{x:d.center.x+26,z:d.dock.berth.z},d.dock.berth])s=await sail(page,s,q,true,'massif');await page.locator('#gather').tap();s=await durable(page,true);expect(s.massif?.trip).toBeUndefined();expect(s.massifCamp?.roof).toEqual(paidCamp?.roof);expect(s.massifCamp?.fire).toEqual(paidCamp?.fire);
  98  |  await page.locator('#gather').tap();s=await durable(page,true);const dock=w.chart.docks.shoal;for(const q of [{x:d.center.x,z:-30},{x:dock.berth.x-12,z:-30},{x:dock.berth.x-12,z:dock.berth.z},dock.berth])s=await sail(page,s,q,true,'dent');await page.locator('#gather').tap();s=await durable(page,true);expect(s.dent?.trip).toBeUndefined();expect(s.cloches.world.nav.mode).toBe('moored');expect(s.cloches.world.died).toBe(0);
  99  |  if(seed===42){const saw=s.cloches.world.buildings.find(b=>b.id===s.moulin!.sawId)!;s=await walk(page,s,saw);for(let n=0;moulinView(s)!.rack<12&&n<60;n++){await page.waitForTimeout(4000);s=await durable(page,true);}expect(moulinView(s)!.rack).toBe(12);const before=stock(s.cloches.world).planche;await page.locator('#craft').tap();await page.locator('#workshop').getByRole('button',{name:'Camp',exact:true}).tap();await page.locator('[data-moulin=take]').tap();await page.locator('#close-book').tap();s=await durable(page,true);expect(stock(s.cloches.world).planche-before).toBe(12);expect(s.moulin?.issued).toBe(12);}
  100 |  await page.locator('#pause').tap();await page.locator('#return-title').tap();await expect(page.locator('#intro')).toBeVisible();const saved=await row(page,true);await page.reload();await expect(page.locator('[data-massif-resume="'+MID+'"]')).toBeEnabled({timeout:60_000});expect(await row(page,true)).toEqual(saved);await page.locator('[data-massif-resume="'+MID+'"]').tap();await expect(page.locator('#intro')).toBeHidden({timeout:60_000});await resumeIfNeeded(page);s=await durable(page,true);expect(s.massifCamp?.roof).toEqual(paidCamp?.roof);expect(s.massifCamp?.fire).toEqual(paidCamp?.fire);expect(await row(page,false)).toEqual(source);expect(await originals(page)).toEqual([initial.old.raw,initial.old.backup]);expect(await moulin(page)).toEqual(initial.moulinRow);
  101 | });
  102 | test('E3 317 voluntary thermal retreat before a forced harvest',async({page},info)=>{
  103 |  await page.setViewportSize({width:844,height:390});const initial=await open(page,317);let s=await enter(page);const f=massifIsland(317,initialMassifProfile(317)),g=combeGeometry(f),source=await row(page,false);
  104 |  s=await sail(page,s,f.dock.berth,true,'massif');await page.locator('#gather').tap();s=await durable(page,true);
  105 |  // The option is voluntarily enabled; no task forces the player to collect or place anything.
  106 |  await page.locator('#build').tap();s=await durable(page,true);
  107 |  s=await foot(page,s,f.shelters[2].approach);s=await foot(page,s,f.shelters[2].center);s=await warm(page,s);
  108 |  // Voluntarily wait at the real existing refuge, in wall time, for the real rain. No clock or pose injection.
  109 |  for(let i=0;!isWet(s.cloches.world.t)&&i<115;i++){await page.waitForTimeout(8000);s=await durable(page,true);}
  110 |  expect(isWet(s.cloches.world.t)).toBe(true);const before={...s.cloches.world.bag};
  111 |  s=await foot(page,s,f.shelters[2].approach);const visited:{x:number;z:number}[]=[];let choseRetreat=false;
  112 |  for(const q of [f.at(0,122),...f.west.slice(4).reverse(),g.approaches[0],g.center]){
  113 |   s=await foot(page,s,q);visited.push(q);
  114 |   const band=await page.locator('#gauge-temp').getAttribute('data-massif-cold');
  115 |   if(band==='caution'||band==='danger'||band==='critical'){
  116 |    await expect(page.locator('#hint')).toContainText(/Pluie froide|Froid intense/);
  117 |    await page.screenshot({path:info.outputPath('317-real-warning.png')});
  118 |    await writeFile(info.outputPath('317-warning-pair.json'),JSON.stringify({source,acknowledged:lastMassif.get(page),current:await row(page,true),band,hint:await page.locator('#hint').textContent()},null,2));
  119 |    // The test chooses the return using only known genuine route points already traversed.
  120 |    for(const back of visited.slice(0,-1).reverse())s=await foot(page,s,back);
  121 |    s=await foot(page,s,f.shelters[2].approach);s=await foot(page,s,f.shelters[2].center);choseRetreat=true;break;
  122 |   }
  123 |  }
  124 |  expect(choseRetreat).toBe(true);expect(presentationNativeMassif(s)!.exposure.covered).toBe(true);s=await warm(page,s);expect(s.cloches.world.died).toBe(0);
  125 |  expect(s.cloches.world.bag).toEqual(before);expect(s.massifCamp?.roof).toBeUndefined();expect(s.massifCamp?.fire).toBeUndefined();expect(await row(page,false)).toEqual(source);expect(await originals(page)).toEqual([initial.old.raw,initial.old.backup]);
  126 |  await page.screenshot({path:info.outputPath('317-voluntary-refuge.png')});
  127 |  await writeFile(info.outputPath('317-refuge-pair.json'),JSON.stringify({source,acknowledged:lastMassif.get(page),current:await row(page,true),covered:presentationNativeMassif(s)!.exposure.covered,died:s.cloches.world.died},null,2));
  128 | });
  129 | test.afterEach(async({page},info)=>{if(info.status!==info.expectedStatus){
```