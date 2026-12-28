import {expect,test,type Locator} from '@playwright/test';
import {newWorld,stock,place,canPlace,dist,serialize,restore,constructionGround,buildingBaseHeight} from '../src/world.ts';
import {floorSurface} from '../src/construction-support.ts';
function camp(){
 const s=newWorld(42);s.atelier={...stock(s),bench2:true};s.bag={bois:20,pierre:8,fibre:4,baies:0};
 for(let x=-25;x<=25;x+=.5)for(let z=-25;z<=25;z+=.5){
 const f={id:'pose-1',kind:'caillebotis',x,z,a:0};
 if(!floorSurface(f,(x,z)=>constructionGround(s,x,z))||dist(f,s.shelter)<6||dist(f,s.ruins)<5||dist(f,s.rack)<5||s.nodes.some(n=>n.left&&n.max>=5&&dist(n,f)<3))continue;
 Object.assign(s.player,{x:x+.6,z:z+2.2,a:Math.PI});
 if(!place(s,'caillebotis',f,0).ok)continue;
 if(canPlace(s,'casier',f,0,false,false,{kind:'floor',ids:[f.id]}).ok)return s;
 s.buildings.length=0;s.serial=0;s.bag={bois:20,pierre:8,fibre:4,baies:0};
 }
 throw Error('Aucun terrain porteur réel');
}
for(const [width,height,touch] of [[1280,720,false],[320,480,true],[844,390,true]] as const){
 test('P1a support explicite, vrai GLB et carnet · '+width+'×'+height,async({browser},info)=>{
  test.setTimeout(80000);
  const c=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch});
  try{
   const p=await c.newPage(),s=camp(),f=s.buildings[0],key='duskvarn-v1-1',errors:string[]=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
   const read=async()=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
   // A full-size software-rendered canvas can make the locator's frame-based
   // actionability checks costly. At this PC viewport only, resolve the actual
   // DOM button center, scroll if clipped, verify visible/enabled and hit-test,
   // then send the real mouse click. Touch paths retain locator.click().
   async function click(button:Locator){
    if(width!==1280||height!==720||touch){await button.click();return;}
    const readPoint=()=>button.evaluate(el=>{
     function center(){const r=el.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};}
     function hits(p:{x:number,y:number}){const hit=document.elementFromPoint(p.x,p.y);return !!hit&&el.contains(hit);}
     let p=center();
     if(!hits(p)){el.scrollIntoView({block:'center',inline:'center',behavior:'instant'});p=center();}
     const r=el.getBoundingClientRect(),style=getComputedStyle(el);
     return {...p,visible:r.width>0&&r.height>0&&style.visibility==='visible'&&style.display!=='none',
      enabled:!el.matches(':disabled,[aria-disabled="true"]')&&!el.closest('[inert],[aria-disabled="true"]'),
      hit:hits(p)};
    });
    let point=await readPoint();
    if(!point.visible||!point.enabled||!point.hit)await expect.poll(async()=>{
     point=await readPoint();return [point.visible,point.enabled,point.hit];
    },{message:'PC actual button visible, enabled and center hit-test'}).toEqual([true,true,true]);
    expect([point.visible,point.enabled,point.hit]).toEqual([true,true,true]);
    await p.mouse.click(point.x,point.y);
   }
   await p.goto('/');await click(p.locator('#continue'));
   const canvas=p.locator('#scene');await expect(canvas).toHaveAttribute('data-ateliers','blender');
   async function mode(){
    await click(p.locator('#build'));await click(p.locator('[data-build=casier]'));await expect(p.locator('#build-help-text')).toContainText('Sur plancher : vise un carré sec et plat sur appui valide. Si non porteur, quitte-le : la pose l’active sans surcoût.');
    await expect(p.locator('#build-ground')).toHaveAttribute('aria-pressed','true');
    await click(p.locator('#build-floor'));await expect(p.locator('#place')).toBeDisabled();
    await expect(canvas).toHaveAttribute('data-casier','blender');
    await expect(canvas).toHaveAttribute('data-floor-targets',/pose-1/);
    const targets=JSON.parse((await canvas.getAttribute('data-floor-targets'))!);
    const point=targets.find((t:any)=>t.id===f.id).screen;
    const exposed=await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id==='scene',point);
    if(exposed){if(touch)await p.touchscreen.tap(point.x,point.y);else await p.mouse.click(point.x,point.y);}
    else await click(p.locator('#floor-next'));
    await expect(p.locator('#build-placement-status')).toContainText('Caillebotis n° 1');
    await expect(p.locator('#build-placement-status')).toHaveAttribute('data-valid','true');
   }
   await mode();const preview=JSON.parse((await canvas.getAttribute('data-floor-preview'))!);
   expect(preview.y).toBeCloseTo(buildingBaseHeight(s,f)+.1124,6);
   await expect(canvas).toHaveAttribute('data-casier-preview','blender');
   await click(p.locator('#cancel-build'));expect((await read()).buildings).toEqual(s.buildings);
   await mode();await p.screenshot({path:info.outputPath('avant-pose.png')});
   await click(p.locator('#place'));
   await expect.poll(async()=> (await read()).buildings.length).toBe(2);
   const v=await read(),b=v.buildings[1];expect(b.support?.floors).toEqual([f.id]);expect(v.buildings[0].floorBearing).toBe(true);
   expect(v.bag).toEqual({...s.bag,bois:s.bag.bois-3,fibre:s.bag.fibre-1});
   await expect(canvas).toHaveAttribute('data-floor-crates',/pose-2/);
   const roots=JSON.parse((await canvas.getAttribute('data-floor-crates'))!);
   expect(roots[0].y).toBeCloseTo(preview.y,6);
   await p.screenshot({path:info.outputPath('apres-pose.png')});
   await p.reload();await click(p.locator('#continue'));
   await expect(canvas).toHaveAttribute('data-floor-crates',/pose-2/);
   expect((await read()).buildings).toEqual(v.buildings);
   // On the software-rendered large PC viewport, retain the original 80 s
   // through placement, GLB and reload. Only the extra stock/dismantle phase
   // gets a bounded 30 s reserve after the persisted construction is verified.
   if(width===1280&&height===720&&!touch)test.setTimeout(110000);
   await click(p.locator('#craft'));await click(p.getByRole('button',{name:'Camp',exact:true}));
   const floorCard=p.locator('.camp-card[data-camp-owner="'+f.id+'"]'),crateCard=p.locator('.camp-card[data-camp-owner="'+b.id+'"]');
   await expect(floorCard).toHaveCount(1);await expect(crateCard).toHaveCount(1);
   await expect(floorCard.locator('strong')).toContainText('Plancher porteur n° 1');
   await expect(crateCard.locator('strong')).toContainText('Casier de repli n° 2');
   await expect(crateCard).toContainText('Sur caillebotis n° 1');
   await expect(floorCard).toContainText('Casier n° 2 repose ici');
   await expect(floorCard.getByRole('button',{name:'Déclasser le plancher'})).toBeDisabled();
   // The optional model details and dismantling are separate user actions.
   await expect(floorCard.locator('summary')).toHaveText(['Détails du modèle','Démontage']);
   const technical=floorCard.locator('details:has([data-floor-model-detail])');
   await expect(technical).not.toHaveAttribute('open','');await expect(technical.locator('summary')).toBeVisible();
   await click(floorCard.locator('summary').filter({hasText:/^Démontage$/}));await expect(floorCard.getByRole('button',{name:/Démonter/})).toBeDisabled();
   await expect(technical).not.toHaveAttribute('open','');
   await click(crateCard.getByRole('button',{name:'Déposer 1 bois',exact:true}));
   await expect.poll(async()=>(await read()).buildings[1].crate?.bois).toBe(1);
   await click(crateCard.getByRole('button',{name:'Retirer 1 bois',exact:true}));
   await expect.poll(async()=>(await read()).buildings[1].crate).toBeUndefined();
   await click(crateCard.locator('summary').filter({hasText:/^Démontage$/}));await click(crateCard.getByRole('button',{name:/Démonter/}));await click(crateCard.getByRole('button',{name:/Confirmer/}));
   await expect.poll(async()=>(await read()).buildings.length).toBe(1);
   await expect(floorCard.getByRole('button',{name:'Déclasser le plancher'})).toBeEnabled();
   expect(errors).toEqual([]);
  }finally{await c.close();}
 });
}
test('P1a modèle de plancher manquant : marche bloquée puis vrai pack rechargé',async({browser})=>{
 test.setTimeout(80000);
 const c=await browser.newContext({viewport:{width:1280,height:720}});
 try{
  const p=await c.newPage(),s=camp(),f=s.buildings[0],key='duskvarn-v1-1';f.floorBearing=true;
  const raw=serialize(s);let fail=true;const urls:string[]=[];
  await p.route('**/Ateliers*.glb*',async r=>{urls.push(r.request().url());if(fail)await r.abort();else await r.continue();});
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  await p.goto('/');await p.locator('#continue').click();
  await expect(p.locator('#scene')).toHaveAttribute('data-ateliers','indisponible');
  await expect(p.locator('#construction-model-warning')).toBeVisible();
  expect(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)!).buildings,key)).toEqual(s.buildings);
  fail=false;await p.locator('#retry-construction').click();await expect(p.locator('#scene')).toHaveAttribute('data-ateliers','blender');
  expect(urls.some(u=>u.includes('retry=2'))).toBe(true);
  await expect(p.locator('#construction-model-warning')).toBeHidden();
  expect(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)!).buildings,key)).toEqual(s.buildings);
 }finally{await c.close();}
});
