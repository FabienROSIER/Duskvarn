import {expect,test} from '@playwright/test';
import {newWorld,stock,serialize,recipes,costs} from '../src/world.ts';
for(const viewport of [{width:320,height:480},{width:844,height:390}]){
 test.describe(`${viewport.width}×${viewport.height}`,()=>{
  test.use({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  test('plans, recettes et camp ont des pictogrammes distincts sans perdre leurs libellés',async({page},info)=>{
   test.setTimeout(240000);
   const s=newWorld(42),key='duskvarn-v1-1';s.axe=true;
   s.atelier={...stock(s),bench2:true,axe2:true,pick2:true,jacket2:true,pic:true,lame:true,cape:true,planche:6,corde:6};
   s.bag={bois:8,pierre:6,fibre:4,baies:1};
   const {x,z}=s.player;
   s.buildings.push({id:'pose-1',kind:'etabli',x:x+1,z,a:0},{id:'pose-2',kind:'casier',x:x-1,z,a:0,crate:{bois:2,pierre:1,fibre:1}},{id:'pose-3',kind:'mur',x:x+2,z:z+2,a:0,braced:true});
   await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
   await page.goto('/');await page.locator('#continue').tap();
   await expect(page.locator('#notice')).toBeHidden({timeout:30000});
   await page.locator('#build').tap();
   for(const id of Object.keys(costs)){
    const button=page.locator(`[data-build="${id}"]`);
    await expect(button).toBeVisible();await expect(button.locator('svg')).toHaveAttribute('aria-hidden','true');
    await expect(button.locator('use')).toHaveAttribute('href',`#plan-${id}`);
    expect(await button.locator('svg').evaluate(svg=>svg.getBoundingClientRect().width)).toBeGreaterThanOrEqual(20);
   }
   await expect(page.getByRole('button',{name:'Porte',exact:true})).toBeVisible();
   await page.screenshot({path:info.outputPath('plans.png')});
   const door=page.getByRole('button',{name:'Porte',exact:true});
   await door.focus();await door.press('Enter');await expect(door).toHaveAttribute('aria-pressed','true');
   const deck=page.getByRole('button',{name:'Caillebotis II',exact:true});
   await deck.scrollIntoViewIfNeeded();await deck.tap();await expect(deck).toHaveAttribute('aria-pressed','true');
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

   await page.locator('#cancel-build').tap();await page.locator('#craft').tap();
   for(const [tab,ids] of [['Outils',recipes.slice(0,3)],['Établi',[...recipes.slice(3,6),...recipes.slice(9)]],['Survie',recipes.slice(6,9)]] as const){
    await page.getByRole('button',{name:tab,exact:true}).tap();
    for(const recipe of ids){
     const card=page.locator('#recipes article').filter({has:page.locator(`[data-recipe="${recipe.id}"]`)});
     await expect(card.locator('strong')).toHaveText(recipe.name);
     await expect(card.locator('svg use')).toHaveAttribute('href',`#woodcut-${recipe.id}`);
     expect(await card.locator('svg').evaluate(svg=>{const b=svg.getBBox();return b.width*b.height;})).toBeGreaterThan(0);
     {
      await card.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath(`${recipe.id}.png`)});
     }
    }
   }
   await page.getByRole('button',{name:'Camp',exact:true}).tap();
   await expect(page.locator('.camp-card').filter({hasText:'Établi II'}).locator('strong use')).toHaveAttribute('href','#plan-etabli2');
   const wall=page.locator('.camp-card').filter({hasText:'Mur II'});
   await expect(wall.locator('strong use')).toHaveAttribute('href','#plan-mur2');
   await wall.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('camp-mur-ii.png')});
   const bench=page.locator('.camp-card').filter({hasText:'Établi II'});
   await bench.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('camp-etabli-ii.png')});
   const crate=page.locator('.camp-card').filter({hasText:'Casier de repli'});
   await expect(crate.locator('strong use')).toHaveAttribute('href','#plan-casier');
   for(const id of ['bois','pierre','fibre'])await expect(crate.locator(`.crate-controls use[href="#woodcut-${id}"]`)).toHaveCount(1);
   await crate.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('camp-casier.png')});
  });
 });
}
