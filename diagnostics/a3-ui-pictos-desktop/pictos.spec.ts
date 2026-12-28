import {expect,test} from '@playwright/test';
import {newWorld,stock,serialize,restore,recipes,costs,place,manage,quoteSawmill} from '../../src/world.ts';
for(const viewport of [{width:1280,height:720}]){
 test.describe(`${viewport.width}×${viewport.height}`,()=>{
  test.use({viewport,hasTouch:false,isMobile:false,reducedMotion:'reduce'});
  test('plans, recettes et camp ont des pictogrammes distincts sans perdre leurs libellés',async({page},info)=>{
   test.setTimeout(240000);
   const s=newWorld(42),key='duskvarn-v1-1';s.axe=true;
   s.atelier={...stock(s),bench2:true,axe2:true,pick2:true,jacket2:true,pic:true,lame:true,cape:true,planche:6,corde:6};
   s.bag={bois:8,pierre:6,fibre:4,baies:1};
   const {x,z}=s.player;
   s.buildings.push({id:'pose-1',kind:'etabli',x:x+1,z,a:0},{id:'pose-2',kind:'casier',x:x-1,z,a:0,crate:{bois:2,pierre:1,fibre:1}},{id:'pose-3',kind:'mur',x:x+2,z:z+2,a:0,braced:true});
   await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
   await page.goto('/');await page.locator('#continue').click();
   await expect(page.locator('#notice')).toBeHidden({timeout:30000});
   await page.locator('#build').click();
   for(const id of Object.keys(costs)){
    const button=page.locator(`[data-build="${id}"]`);
    await expect(button).toBeVisible();await expect(button.locator('svg')).toHaveAttribute('aria-hidden','true');
    await expect(button.locator('use')).toHaveAttribute('href',`#plan-${id}`);
    expect(await button.locator('svg').evaluate(svg=>svg.getBoundingClientRect().width)).toBeGreaterThanOrEqual(20);
   }
   await expect(page.getByRole('button',{name:'Porte',exact:true})).toBeVisible();
   await page.screenshot({path:info.outputPath('plans.png')});
   const target=page.locator('[data-build=etabli]');
   await expect(target).toHaveAccessibleName('Établi');
   await target.scrollIntoViewIfNeeded();await target.click();
   await expect(target).toHaveAttribute('aria-pressed','true');
   await expect(page.locator('#build-selected-name')).toHaveText('Établi');await expect(page.locator('#build-selected-icon')).toHaveAttribute('href','#plan-etabli');
   await expect(page.locator('#build-help-name')).toHaveText('Établi');
   if(viewport.width===320){await expect(page.locator('#change-build-plan')).toBeFocused();await page.locator('#change-build-plan').click();}
   const door=page.getByRole('button',{name:'Porte',exact:true});
   await door.focus();await door.press('Enter');
   await expect(page.locator('[data-build=porte]')).toHaveAttribute('aria-pressed','true');
   if(viewport.width===320){await expect(page.locator('#build-catalogue')).toBeHidden();await expect(page.locator('#build-selected-name')).toHaveText('Porte');await expect(page.locator('#change-build-plan')).toBeFocused();}
   // On portrait court, open the compact catalogue to choose the next plan.
   const change=page.locator('#change-build-plan');
   if(await change.isVisible())await change.click();
   const deck=page.getByRole('button',{name:'Caillebotis II',exact:true});
   await deck.scrollIntoViewIfNeeded();await deck.click();
   if(viewport.width===320){await expect(page.locator('#build-catalogue')).toBeHidden();await expect(page.locator('#build-selected-name')).toHaveText('Caillebotis');await expect(page.locator('[data-build=caillebotis]')).toHaveAttribute('aria-pressed','true');await change.click();} // Preserve the original full catalogue geometry/contrast checks.
   await expect(deck).toHaveAttribute('aria-pressed','true');
   const layout=await deck.evaluate(button=>{
    const text=button.lastChild!;const word=document.createRange();word.setStart(text,0);word.setEnd(text,'Caillebotis'.length);
    const {width,height}=button.getBoundingClientRect();
    return {wordLines:word.getClientRects().length,width,height,overflow:button.scrollWidth>button.clientWidth};
   });
   expect(layout.wordLines).toBe(1);expect(layout.width).toBeGreaterThanOrEqual(44);expect(layout.height).toBeGreaterThanOrEqual(44);expect(layout.overflow).toBe(false);
   await page.screenshot({path:info.outputPath('plans-caillebotis.png')});
   // Compare inherited icon ink with the real opaque button background.
   const contrast=await deck.evaluate(button=>{
    const rgb=(value:string)=>Array.from(value.matchAll(/\d+(?:\.\d+)?/g),m=>Number(m[0])).slice(0,3);
    const luminance=(value:string)=>rgb(value).map(c=>c/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4).reduce((a,c,i)=>a+c*[.2126,.7152,.0722][i],0);
    const ink=luminance(getComputedStyle(button.querySelector('svg')!).color),ground=luminance(getComputedStyle(button).backgroundColor);
    return (Math.max(ink,ground)+.05)/(Math.min(ink,ground)+.05);
   });
   expect(contrast).toBeGreaterThanOrEqual(3);

   await page.locator('#cancel-build').click();await page.locator('#craft').click();
   for(const [tab,ids] of [['Outils',recipes.slice(0,3)],['Établi',[...recipes.slice(3,6),...recipes.slice(9)]],['Survie',recipes.slice(6,9)]] as const){
    await page.getByRole('button',{name:tab,exact:true}).click();
    for(const recipe of ids){
     const card=page.locator('#recipes article').filter({has:page.locator(`[data-recipe="${recipe.id}"]`)});
     await expect(card.locator('strong')).toHaveText(recipe.name);
     await expect(card.locator(':scope > svg use')).toHaveAttribute('href',`#woodcut-${recipe.id}`);
     expect(await card.locator(':scope > svg').evaluate(svg=>{const b=svg.getBBox();return b.width*b.height;})).toBeGreaterThan(0);
     {
      await card.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath(`${recipe.id}.png`)});
     }
    }
   }
   await page.getByRole('button',{name:'Camp',exact:true}).click();
   await expect(page.locator('.camp-card').filter({hasText:'Établi II'}).locator('strong use')).toHaveAttribute('href','#plan-etabli2');
   const wall=page.locator('.camp-card').filter({hasText:'Mur II'});
   await expect(wall.locator('strong use')).toHaveAttribute('href','#plan-mur2');
   await expect(wall.locator('.ferrure-badge')).toHaveCount(0);
   await expect(page.locator('#supplies [data-stock="sabots"]')).toHaveCount(0);
   await wall.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('camp-mur-ii.png')});
   const bench=page.locator('.camp-card').filter({hasText:'Établi II'});
   await bench.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('camp-etabli-ii.png')});
   const crate=page.locator('.camp-card').filter({hasText:'Casier de repli'});
   await expect(crate.locator('strong use')).toHaveAttribute('href','#plan-casier');
   for(const id of ['bois','pierre','fibre'])await expect(crate.locator(`.crate-controls use[href="#woodcut-${id}"]`)).toHaveCount(1);
   await crate.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('camp-casier.png')});
  });
  test('Potager et Scierie II ont une gravure distincte sans modifier les commandes du camp',async({page},info)=>{
   test.setTimeout(240000);
   const s=newWorld(42),key='duskvarn-v1-1';s.axe=true;
   // Native paid placements and improvements establish real pose ids/serial.
   // End stocks and geometry remain identical to the former icon fixture.
   s.atelier={...stock(s),planche:10,corde:8};
   s.bag={bois:26,pierre:16,fibre:12,baies:1};
   const {x,z}=s.player;
   for(const [kind,dx,dz] of [['jardin',2,2],['jardin',2,-2],['scierie',-2,2],['scierie',-2,-2]] as const)
    expect(place(s,kind,{x:x+dx,z:z+dz},0).ok).toBe(true);
   for(const id of ['pose-2','pose-4'])expect(manage(s,id,'improve').ok).toBe(true);
   expect(s.serial).toBe(4);expect(s.bag).toEqual({bois:8,pierre:6,fibre:4,baies:1});
   expect(stock(s)).toMatchObject({planche:6,corde:6});
   expect(s.buildings.map(b=>[b.id,b.kind,!!b.improved])).toEqual([['pose-1','jardin',false],['pose-2','jardin',true],['pose-3','scierie',false],['pose-4','scierie',true]]);
   const raw=serialize(s),restored=restore(raw)!;expect(serialize(restored)).toBe(raw);
   // The historical synthetic serial=0 must remain refused by the real quote.
   const incoherent=structuredClone(restored);incoherent.serial=0;
   expect(quoteSawmill(incoherent,'pose-3','launch').ok).toBe(false);
   expect(quoteSawmill(restored,'pose-3','launch').quote).toMatchObject({sawId:'pose-3',duration:45,fromBag:3,fromCrate:0});
   expect(quoteSawmill(restored,'pose-4','launch').quote).toMatchObject({sawId:'pose-4',duration:22.5,fromBag:3,fromCrate:0});
   await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
   await page.goto('/');await page.locator('#continue').click();
   await expect(page.locator('#notice')).toBeHidden({timeout:30000});
   await expect(page.locator('#scene')).toHaveAttribute('data-scierie','blender',{timeout:30000});
   await expect(page.locator('#scene')).toHaveAttribute('data-potager','blender',{timeout:30000});
   if(await page.locator('#resume').isVisible()){await expect(page.locator('#resume')).toBeEnabled({timeout:30000});await page.locator('#resume').click();}
   await page.locator('#craft').click();
   await page.getByRole('button',{name:'Camp',exact:true}).click();
   for(const [label,id,tier,number,seconds] of [
    ['Potager','jardin',false,1,'90 s'],['Potager','jardin2',true,2,'45 s'],
    ['Scierie','scierie',false,3,'45 s'],['Scierie','scierie2',true,4,'22,5 s']
   ] as const){
    const card=page.locator('.camp-card').filter({has:page.locator('strong').filter({hasText:new RegExp('^'+label+(tier?' II':'')+' n° '+number)})});
    const title=card.locator('strong');
    const svg=title.locator('svg');
    await expect(svg.locator('use')).toHaveAttribute('href','#plan-'+id);
    await expect(svg).toHaveAttribute('aria-hidden','true');
    await expect(svg).toHaveAttribute('focusable','false');
    const bounds=await svg.evaluate(el=>{const b=el.getBBox(),r=el.getBoundingClientRect();return {area:b.width*b.height,width:r.width,height:r.height};});
    expect(bounds.area).toBeGreaterThan(0);expect(bounds.width).toBe(24);expect(bounds.height).toBe(24);
    const contrast=await svg.evaluate(el=>{
     const rgb=(v:string)=>Array.from(v.matchAll(/\d+(?:\.\d+)?/g),m=>Number(m[0])).slice(0,3);
     const lum=(v:string)=>rgb(v).map(c=>c/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4).reduce((a,c,i)=>a+c*[.2126,.7152,.0722][i],0);
     const ink=lum(getComputedStyle(el).color),ground=lum(getComputedStyle(document.querySelector('#workshop')!).backgroundColor);
     return (Math.max(ink,ground)+.05)/(Math.min(ink,ground)+.05);
    });
    expect(contrast).toBeGreaterThanOrEqual(3);
    const action=card.getByRole('button',{name:new RegExp(' · '+seconds+'$')}).first();
    await expect(action).toBeEnabled();
    const actionSize=await action.evaluate(el=>el.getBoundingClientRect().height);
    expect(actionSize).toBeGreaterThanOrEqual(44);
    await expect(card.getByRole('button',{name:/Vitesse ×2/})).toHaveCount(tier?0:1);
    await title.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath(id+'.png')});
   }
   // The II pictogram belongs to a real mounted, usable paid plan, not a
   // synthetic enabled button: a quote is read-only until explicit confirmation.
   const read=async()=>restore(await page.evaluate(key=>localStorage.getItem(key)!,key))!;
   const before=await read(),preview=page.locator('[data-sawmill-preview="pose-4"]');
   await preview.scrollIntoViewIfNeeded();await expect(preview).toBeEnabled();await preview.click();
   const confirm=page.locator('[data-sawmill-confirm="pose-4"]');
   await expect(confirm).toBeVisible();await expect(confirm).toBeEnabled();
   await expect(page.locator('[data-sawmill-status="pose-4"]')).toHaveText('3 bois du sac → 3 planches · 22,5 s');
   expect(serialize(await read())).toBe(serialize(before));
   await confirm.click();
   const paid=await read();expect(paid.bag).toEqual({...before.bag,bois:before.bag.bois-3});
   expect(paid.buildings.find(b=>b.id==='pose-4')).toMatchObject({improved:true,batch:{job:'sciage'}});
   expect(paid.buildings.find(b=>b.id==='pose-3')?.batch).toBeUndefined();
  });
 });
}
