# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: dent-app.spec.ts >> actual .117 LAB: native Goulet departure, explicit true passage, sea/land/return, durable reload and exact export
- Location: experiments/expedition-dent-app/dent-app.spec.ts:56:1

# Error details

```
Error: true navigation waypoint not reached {"x":115.191,"z":-30}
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
            - text: 09:22 · Jour · N
            - img "en haut"
        - paragraph: En mer · chenal sous le vent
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
    - button "Ouvrir la carte du rivage" [ref=f1e15] [cursor=pointer]
  - paragraph [ref=f1e19]: Chenal · Embruns faibles · 0.0 m/s
  - generic:
    - paragraph:
      - text: Laboratoire · passe Dent au nord du Goulet
      - img "en haut à droite"
    - status
  - navigation "Actions du personnage":
    - button "À la barre" [disabled] [ref=f1e20]
    - button "Pause" [active] [ref=f1e24] [cursor=pointer]
  - text: · ▲
```

# Test source

```ts
  1   | import {test,expect,type Page} from '@playwright/test';
  2   | import {readFile} from 'node:fs/promises';
  3   | import {readExpeditionSave,readNativeDentSave} from '../../src/expedition-save.ts';
  4   | import {poseNativeDent,nativeDentPassage,presentationNativeDent} from '../../src/expedition-dent.ts';
  5   | import {dentIsland} from '../../src/dent-terrain.ts';
  6   | import {poseClochesSession} from '../../src/cloches-session.ts';
  7   | import {type ExpeditionSession} from '../../src/expedition-session.ts';
  8   | import {type ExpeditionRecord} from '../../src/expedition-dent-store.ts';
  9   | const key='duskvarn-v1-1',stageKey='duskvarn-expedition-f2-stage-1';
  10  | const originals=(p:Page)=>p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);
  11  | const stage=(p:Page)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)!),stageKey);
  12  | const row=(p:Page,id='dent-legacy-1'):Promise<ExpeditionRecord|null>=>p.evaluate(async id=>{
  13  |  const {createDentLabIndexedDriver,makeDentLabRepository}=await import('/src/expedition-dent-store.ts');return makeDentLabRepository(createDentLabIndexedDriver()).get(id);
  14  | },id);
  15  | const moulin=(p:Page)=>p.evaluate(async()=>{const {createExpeditionIndexedDriver,makeExpeditionRepository}=await import('/src/expedition-store.ts');return makeExpeditionRepository(createExpeditionIndexedDriver()).get('moulin-a');});
  16  | async function resumeIfNeeded(p:Page){if(await p.locator('#pause-panel').isVisible()){await expect(p.locator('#resume')).toBeEnabled({timeout:30_000});await p.locator('#resume').click();}}
  17  | async function durable(p:Page,dent:boolean){
  18  |  await p.locator('#pause').click();await p.locator('#save').click();await expect(p.locator('#pause-feedback')).toContainText(dent?'Copie v11 enregistrée':'Copie de travail enregistrée');
  19  |  const raw=dent?(await row(p))!.primary:(await stage(p)).raw,r=dent?readNativeDentSave(raw):readExpeditionSave(raw);
  20  |  if(r.kind!=='legacy'&&r.kind!=='composite')throw Error('durable reader');
  21  |  await p.locator('#resume').click();return r.session;
  22  | }
  23  | const wrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a));
  24  | async function hold(p:Page,keys:string[],ms:number){for(const k of keys)await p.keyboard.down(k);await p.waitForTimeout(ms);for(const k of keys)await p.keyboard.up(k);}
  25  | // Real elapsed keyboard gestures only; no page.clock, state setter, engine acceleration or route teleport.
  26  | async function sailTo(p:Page,s:ExpeditionSession,q:{x:number;z:number},dent:boolean){
  27  |  for(let i=0;i<50;i++){
  28  |   const v=dent?poseNativeDent(s):poseClochesSession(s.cloches),dx=q.x-v.x,dz=q.z-v.z,gap=Math.hypot(dx,dz);
  29  |   if(gap<1.45&&Math.abs(v.speed)<.48)return s;
  30  |   const delta=wrap(Math.atan2(dx,dz)-v.heading);
  31  |   if(gap<1.45)await p.waitForTimeout(1300);
  32  |   else if(Math.abs(delta)>.16){await hold(p,[delta>0?'ArrowLeft':'ArrowRight'],Math.max(100,Math.min(1700,Math.round(Math.abs(delta)/1.72*1000))));await p.waitForTimeout(220);}
  33  |   else{const d=Math.min(16,Math.max(.6,gap-.65)),sec=d<6.9?Math.sqrt(d/3.377):(d+1.10)/5.55;await hold(p,['ArrowUp'],Math.floor(sec*1000));await p.waitForTimeout(gap<5?1750:500);}
  34  |   s=await durable(p,dent);
  35  |  }
> 36  |  throw Error('true navigation waypoint not reached '+JSON.stringify(q));
      |        ^ Error: true navigation waypoint not reached {"x":115.191,"z":-30}
  37  | }
  38  | async function walkTo(p:Page,s:ExpeditionSession,q:{x:number;z:number}){
  39  |  for(let i=0;i<35;i++){
  40  |   const v=presentationNativeDent(s)!;const dx=q.x-v.player.x,dz=q.z-v.player.z,gap=Math.hypot(dx,dz);
  41  |   if(gap<.42)return s;
  42  |   const keys:string[]=[];if(Math.abs(dx)>.34*gap)keys.push(dx>0?'ArrowRight':'ArrowLeft');if(Math.abs(dz)>.34*gap)keys.push(dz>0?'ArrowDown':'ArrowUp');
  43  |   await hold(p,keys,Math.max(70,Math.min(1000,Math.floor((gap-.15)/4.7*1000))));s=await durable(p,true);
  44  |  }
  45  |  throw Error('true walking waypoint not reached '+JSON.stringify(q));
  46  | }
  47  | async function openLegacy(p:Page){
  48  |  await p.goto('/experiments/expedition-dent-idb/index.html');
  49  |  const original=await p.evaluate(async k=>{
  50  |   const a=(await import('/experiments/dent-render-lab/fixtures.json')).default[0],b=(await import('/experiments/expedition-v11-store-e2/fixture.json')).default;
  51  |   // The old quay fixture was produced by real native first Goulet accostage, not by a position setter.
  52  |   localStorage.setItem(k,a.backup);localStorage.setItem(k+'-backup',b.backup);return [a.backup,b.backup];
  53  |  },key);
  54  |  await p.goto('/?dent=1');await expect(p.locator('[data-dent-resume]')).toHaveCount(0);await p.locator('#expedition-stage').click();await expect(p.locator('#intro')).toBeHidden();await expect(p.locator('#scene')).toHaveAttribute('data-canot','blender',{timeout:30_000});await resumeIfNeeded(p);return original;
  55  | }
  56  | test('actual .117 LAB: native Goulet departure, explicit true passage, sea/land/return, durable reload and exact export',async({page})=>{
  57  |  await page.setViewportSize({width:844,height:390});
  58  |  const original=await openLegacy(page);
  59  |  await expect(page.locator('#gather')).toHaveAccessibleName(/Embarquer|Rembarquer/);await page.locator('#gather').click();
  60  |  let s=await durable(page,false);const w=s.cloches.world,site=dentIsland(w.seed),dock=w.chart.docks.shoal;
  61  |  expect(w.nav.mode).toBe('sailing');
  62  |  for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:site.center.x,z:-30}])s=await sailTo(page,s,q,false);
  63  |  expect(nativeDentPassage(s)).toBe(true);
  64  |  await expect(page.locator('#gather')).toHaveAccessibleName('Dent Blanche · créer une copie');
  65  |  await page.locator('#gather').click();await expect(page.locator('#dent-consent')).toBeVisible();expect(await row(page)).toBeNull();
  66  |  await page.locator('#dent-cancel').click();await expect(page.locator('#dent-consent')).toHaveCount(0);expect(await row(page)).toBeNull();
  67  |  await page.locator('#gather').click();await page.locator('#dent-confirm').click();await expect(page.locator('#dent-consent')).toHaveCount(0,{timeout:30_000});
  68  |  await expect(page.locator('#scene')).toHaveAttribute('data-dent-model','blender',{timeout:30_000});
  69  |  await expect(page.locator('#scene')).toHaveAttribute('data-dent-hero','blender');await expect(page.locator('#scene')).toHaveAttribute('data-dent-canot','blender');
  70  |  const source=await stage(page);s=await durable(page,true);expect(s.dent?.trip?.nav.mode).toBe('sailing');expect(await originals(page)).toEqual(original);
  71  |  await page.locator('#pause').click();await page.locator('#return-title').click();await expect(page.locator('#intro')).toBeVisible();const before=await row(page);
  72  |  await page.reload();await expect(page.locator('[data-dent-resume="dent-legacy-1"]')).toBeEnabled({timeout:30_000});expect(await row(page)).toEqual(before);
  73  |  await page.locator('[data-dent-resume="dent-legacy-1"]').click();await expect(page.locator('#intro')).toBeHidden({timeout:30_000});
  74  |  await expect(page.locator('#scene')).toHaveAttribute('data-dent-model','blender');await expect(page.locator('#scene')).toHaveAttribute('data-dent-canot','blender',{timeout:30_000});await resumeIfNeeded(page);
  75  |  s=await durable(page,true);s=await sailTo(page,s,site.dock.berth,true);
  76  |  await expect(page.locator('#gather')).toHaveAccessibleName('Accoster');await page.locator('#gather').click();s=await durable(page,true);
  77  |  expect(s.dent?.seen).toBe(true);expect(s.dent?.trip?.nav.mode).toBe('moored');await expect(page.locator('#scene')).toHaveAttribute('data-dent-presentation','terre');
  78  |  // Same native walk control/camera as app, move away from genuine quay then return.
  79  |  const foot=presentationNativeDent(s)!.player;await hold(page,['ArrowUp'],500);s=await durable(page,true);expect(Math.hypot(presentationNativeDent(s)!.player.x-foot.x,presentationNativeDent(s)!.player.z-foot.z)).toBeGreaterThan(.2);
  80  |  s=await walkTo(page,s,site.dock.land);
  81  |  await page.locator('#camera-right').click();await page.waitForTimeout(250);await page.locator('#camera-left').click();await page.waitForTimeout(250);
  82  |  await expect(page.locator('#gather')).toHaveAccessibleName('Rembarquer');await page.locator('#gather').click();s=await durable(page,true);
  83  |  for(const q of [{x:site.center.x,z:-30},{x:dock.berth.x-12,z:-30},{x:dock.berth.x-12,z:dock.berth.z},dock.berth])s=await sailTo(page,s,q,true);
  84  |  await expect(page.locator('#gather')).toHaveAccessibleName('Accoster');await page.locator('#gather').click();s=await durable(page,true);
  85  |  expect(s.dent?.trip).toBeUndefined();expect(s.cloches.world.region).toBe('shoal');expect(s.cloches.world.nav.mode).toBe('moored');expect(s.cloches.world.died).toBe(0);
  86  |  await page.locator('#pause').click();await page.locator('#save').click();await expect(page.locator('#pause-feedback')).toContainText('Copie v11 enregistrée');
  87  |  const saved=await row(page),download=page.waitForEvent('download');await page.locator('#expedition-pair-export').click();const path=await (await download).path();expect(JSON.parse(await readFile(path!,'utf8')).record).toEqual(saved);
  88  |  expect(await stage(page)).toEqual(source);expect(await originals(page)).toEqual(original);
  89  | });
  90  | test('paid Moulin at real native gate: GLB refused/no Dent copy, explicit retry with authentic asset, original and E1 pair intact',async({page})=>{
  91  |  await page.setViewportSize({width:844,height:390});await page.goto('/experiments/expedition-dent-idb/index.html');
  92  |  const source=await page.evaluate(async()=>{
  93  |   const p=await import('/experiments/expedition-dent-idb/probe.ts'),old=p.seedLegacy(false),f=p.fixture,m=p.moulin();
  94  |   const a=await m.derive('moulin-a','1',localStorage,old,'primary',f.saw,f.box,true),r=p.readExpeditionSave(a.primary);if(r.kind!=='composite')throw Error('Moulin fixture');
  95  |   const gate=await m.save(a,p.gate(r.session));return {old,gate};
  96  |  });
  97  |  let attempts=0;await page.route('**/art/dent-blanche/dent-blanche.glb*',route=>++attempts===1?route.abort():route.continue());
  98  |  await page.goto('/');await page.locator('[data-expedition-resume="moulin-a"]').click();await expect(page.locator('#intro')).toBeHidden({timeout:30_000});await expect(page.locator('#scene')).toHaveAttribute('data-canot','blender',{timeout:30_000});await resumeIfNeeded(page);
  99  |  await expect(page.locator('#gather')).toHaveAccessibleName('Dent Blanche · créer une copie');
  100 |  await page.locator('#gather').click();await page.locator('#dent-confirm').click();await expect(page.locator('#dent-consent')).toHaveCount(0,{timeout:30_000});
  101 |  expect(await row(page,'dent-moulin-a')).toBeNull();expect(attempts).toBe(1);
  102 |  await expect(page.locator('#gather')).toHaveAccessibleName('Dent Blanche · créer une copie');await page.locator('#gather').click();await page.locator('#dent-confirm').click();
  103 |  await expect(page.locator('#scene')).toHaveAttribute('data-dent-model','blender',{timeout:30_000});expect(attempts).toBeGreaterThan(1);
  104 |  const before=await moulin(page);
  105 |  await page.locator('#pause').click();await page.locator('#save').click();await expect(page.locator('#pause-feedback')).toContainText('Copie v11 enregistrée');
  106 |  const copy=(await row(page,'dent-moulin-a'))!;expect(copy).toBeTruthy();expect(readExpeditionSave(copy.primary).kind).toBe('future');
  107 |  const a=JSON.parse(before!.primary),b=JSON.parse(copy.primary);expect(b.requires).toEqual(['dent-nav.v1','moulin-relais.v1']);expect(b.modules.moulin).toEqual(a.modules.moulin);
  108 |  expect(await moulin(page)).toEqual(before);expect(await originals(page)).toEqual([source.old.raw,source.old.backup]);
  109 | });
  110 | 
```