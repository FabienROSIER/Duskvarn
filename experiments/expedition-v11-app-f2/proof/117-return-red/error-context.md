# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: app-f2.spec.ts >> landscape : charge, actual outward and return navigation, local collection, old copies unchanged
- Location: experiments/expedition-v11-app-f2/app-f2.spec.ts:59:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator:  locator('#intro')
Expected: visible
Received: hidden
Timeout:  5000ms

Call log:
  - Expect "toBeVisible" locator('#intro') with timeout 5000ms
  - waiting for locator('#intro')
    14 × locator resolved to <section hidden="" id="intro" class="veil intro-veil" aria-label="Écran titre">…</section>
       - unexpected value "hidden"

```

```yaml
- paragraph: Chenal · Embruns faibles · 0.0 m/s
- dialog "En pause":
  - heading "En pause" [level=2]
  - button "Reprendre"
  - button "Sauvegarder"
  - button "Retour à l’accueil"
  - button "Exporter progression ouverte (v11)"
  - button "Exporter paire durable"
  - button "Son activé"
  - group: Modèles 3D
  - status: Ta partie reste ouverte. Exporte-la ou copie-la dans un carnet libre avant de quitter cet emplacement.
  - group: Derniers messages
  - group: Volumes
  - group: Commandes de jeu
```

# Test source

```ts
  1  | import {test,expect,type Page} from '@playwright/test';
  2  | import {readFile} from 'node:fs/promises';
  3  | import {readExpeditionSave} from '../../src/expedition-save.ts';
  4  | import {boatPose,dist,voyageStatus,stock} from '../../src/world.ts';
  5  | import {moulinView} from '../../src/moulin.ts';
  6  | import {waitInPlace} from '../../tests/stationary-clock.ts';
  7  | const key='duskvarn-v1-1',stageKey='duskvarn-expedition-f2-stage-1';
  8  | const originals=(p:Page)=>p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);
  9  | const stage=(p:Page)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)!),stageKey);
  10 | async function row(p:Page){return p.evaluate(async()=>{const {makeExpeditionRepository,createExpeditionIndexedDriver}=await import('/src/expedition-store.ts');return makeExpeditionRepository(createExpeditionIndexedDriver()).get('moulin-1');});}
  11 | async function camp(p:Page){await p.locator('#craft').click();await p.locator('#workshop').getByRole('button',{name:'Camp',exact:true}).click();}
  12 | async function seed(p:Page){await p.goto('/experiments/expedition-v11-store-e2/index.html');await expect(p.locator('#status')).toHaveText('Prêt');await p.locator('#fixture').click();await p.goto('/');await p.locator('#expedition-stage').click();await expect(p.locator('#intro')).toBeHidden();if(await p.locator('#pause-panel').isVisible()){await expect(p.locator('#resume')).toBeEnabled();await p.locator('#resume').click();}await camp(p);}
  13 | async function install(p:Page){await p.locator('[data-moulin=install]').click();await expect(p.locator('[data-moulin=install]')).toContainText('Confirmer');const snapshot=await stage(p);await p.locator('[data-moulin=install]').click();await expect(p.locator('#workshop')).toBeHidden();await expect(p.locator('#scene')).toHaveAttribute('data-moulin-modele','blender');await expect(p.locator('#scene')).toHaveAttribute('data-scierie','blender');await expect(p.locator('#scene')).toHaveAttribute('data-casier','blender');return snapshot;}
  14 | test('portrait : staged source, refused model, paid consent, exact original and staging pair',async({page})=>{
  15 |  await page.setViewportSize({width:320,height:568});let attempts=0;await page.route('**/src/assets/moulin-relais.glb*',r=>++attempts===1?r.abort():r.continue());
  16 |  await seed(page);const old=await originals(page);await page.locator('[data-moulin=install]').click();const frozen=await stage(page);await pConfirm(page);
  17 |  await expect(page.locator('#workshop')).toBeVisible();await expect.poll(()=>row(page)).toBeNull();await expect.poll(()=>attempts).toBe(1);expect(await stage(page)).toEqual(frozen);expect(await originals(page)).toEqual(old);
  18 |  const snapshot=await install(page);const paid=(await row(page))!,before=readExpeditionSave(snapshot.raw),after=readExpeditionSave(paid.primary);if(before.kind!=='legacy'||after.kind!=='composite')throw Error('format');
  19 |  const a=before.session.cloches.world,b=after.session.cloches.world;expect([a.bag.bois-b.bag.bois,a.bag.pierre-b.bag.pierre,stock(a).planche-stock(b).planche,stock(a).corde-stock(b).corde]).toEqual([2,2,2,1]);expect(await stage(page)).toEqual(snapshot);expect(await originals(page)).toEqual(old);expect(attempts).toBeGreaterThan(1);
  20 | });
  21 | async function pConfirm(p:Page){await p.locator('[data-moulin=install]').click();await expect(p.locator('[data-moulin=install]')).toContainText('Installer');}
  22 | async function durable(p:Page){
  23 |  await p.locator('#pause').click();await p.locator('#save').click();await expect(p.locator('#pause-feedback')).toContainText('Copie v11 enregistrée');
  24 |  const r=readExpeditionSave((await row(p))!.primary);if(r.kind!=='composite')throw Error('save missing');
  25 |  await p.locator('#resume').click();return r.session;
  26 | }
  27 | const turn=(x:number)=>Math.atan2(Math.sin(x),Math.cos(x));
  28 | async function sail(p:Page,target:'home'|'shoal',reloadAtSea=false){
  29 |  await expect(p.locator('#gather')).toHaveAccessibleName(/Embarquer|Rembarquer/);await p.locator('#gather').click();
  30 |  let s=await durable(p);
  31 |  expect(s.cloches.world.nav.mode).toBe('sailing');
  32 |  if(reloadAtSea){
> 33 |   await p.locator('#pause').click();await p.locator('#return-title').click();await expect(p.locator('#intro')).toBeVisible();
     |                                                                                                                ^ Error: expect(locator).toBeVisible() failed
  34 |   const before=(await row(p))!;
  35 |   // The title/model gate polls with actual timers. Do not freeze its scheduler during reload.
  36 |   // No live world is mounted here; use ordinary wall-clock until the explicit resume succeeds.
  37 |   await p.clock.resume();await p.reload();await expect(p.locator('[data-expedition-resume="moulin-1"]')).toBeEnabled();expect(await row(p)).toEqual(before);
  38 |   await p.locator('[data-expedition-resume="moulin-1"]').click();await expect(p.locator('#intro')).toBeHidden();
  39 |   await p.clock.pauseAt(new Date(await p.evaluate(()=>Date.now())+1000));s=await durable(p);expect(s.cloches.world.nav.mode).toBe('sailing');
  40 |   const previous=readExpeditionSave(before.primary);if(previous.kind!=='composite')throw Error('before reload');
  41 |   const dt=s.cloches.world.t-previous.session.cloches.world.t,de=moulinView(s)!.energy-moulinView(previous.session)!.energy;
  42 |   expect(dt).toBeGreaterThanOrEqual(0);expect(de).toBeGreaterThanOrEqual(0);expect(de).toBeLessThanOrEqual(dt+1e-6);
  43 |   console.log('Reload actual native delta',dt,'energy',de);
  44 |  }
  45 |  for(let i=0;i<38;i++){
  46 |   const w=s.cloches.world,v=voyageStatus(w),boat=boatPose(w),gap=dist(boat,v.target);
  47 |   if(v.action==='dock'){await expect(p.locator('#gather')).toHaveAccessibleName('Accoster');await p.locator('#gather').click();s=await durable(p);expect(s.cloches.world.region).toBe(target);expect(s.cloches.world.nav.mode).toBe('moored');return s;}
  48 |   if(v.action==='slow')await waitInPlace(p,900);
  49 |   else{
  50 |    const a=turn(Math.atan2(v.target.x-boat.x,v.target.z-boat.z)-boat.heading),key=Math.abs(a)>.14?(a>0?'ArrowLeft':'ArrowRight'):'ArrowUp';
  51 |    const d=Math.min(22,Math.max(1,gap-.7)),sec=d<6.9?Math.sqrt(d/3.377):(d+1.10)/5.55;
  52 |    const ms=Math.abs(a)>.14?Math.max(100,Math.round(Math.abs(a)/1.72*1000)):Math.round(sec*1000);
  53 |    await p.keyboard.down(key);await waitInPlace(p,ms);await p.keyboard.up(key);await waitInPlace(p,v.targetKind==='mouillage'?1400:350);
  54 |   }
  55 |   s=await durable(p);
  56 |  }
  57 |  throw Error('native landing not reached '+target);
  58 | }
  59 | test('landscape : charge, actual outward and return navigation, local collection, old copies unchanged',async({page})=>{
  60 |  await page.setViewportSize({width:844,height:390});await seed(page);const old=await originals(page),snapshot=await install(page);
  61 |  await camp(page);for(let i=0;i<4;i++)await page.locator('[data-moulin=charge]').click();await page.locator('[data-moulin=toggle]').click();await page.locator('#close-book').click();
  62 |  const time=new Date('2026-12-23T08:00:00Z');await page.clock.install({time});await page.clock.pauseAt(new Date(time.getTime()+1000));
  63 |  const loaded=await durable(page);expect(moulinView(loaded)?.source).toBeGreaterThan(0);
  64 |  const gone=await sail(page,'home',true);expect(moulinView(gone)!.energy).toBeGreaterThan(0);
  65 |  await camp(page);await expect(page.locator('[data-moulin=take]')).toHaveCount(0);await page.locator('#close-book').click();
  66 |  const returned=await sail(page,'shoal');expect(moulinView(returned)!.energy).toBeGreaterThan(moulinView(gone)!.energy);
  67 |  // Four real paid 45s lots, not an arbitrary 120s wait. At the observed return
  68 |  // the live ledger had only 46.68 energy; 133.32 remained. Keep the exact 12-plank gate.
  69 |  const v=moulinView(returned)!;const remaining=4*v.duration-v.energy;
  70 |  const samples=Math.ceil(remaining/6)+1; // native work seconds at observed full wind + one read/sample boundary
  71 |  let state=returned;for(let i=0;i<samples&&moulinView(state)!.rack<12;i++){await waitInPlace(page,6000);state=await durable(page);}
  72 |  expect(moulinView(state)!.rack).toBe(12);const planche=stock(state.cloches.world).planche;
  73 |  await camp(page);await page.locator('[data-moulin=take]').click();await page.locator('#close-book').click();state=await durable(page);expect(stock(state.cloches.world).planche-planche).toBe(12);expect(state.moulin!.issued).toBe(12);
  74 |  await page.locator('#pause').click();await page.locator('#save').click();await expect(page.locator('#pause-feedback')).toContainText('Copie v11 enregistrée');
  75 |  const saved=(await row(page))!,download=page.waitForEvent('download');await page.locator('#expedition-pair-export').click();const file=await (await download).path();
  76 |  expect(JSON.parse(await readFile(file!,'utf8')).record).toEqual(saved);
  77 |  expect(await stage(page)).toEqual(snapshot);expect(await originals(page)).toEqual(old);
  78 | });
  79 | 
```