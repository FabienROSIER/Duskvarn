import {expect,test,type Page} from '@playwright/test';
import {newWorld,stock,serialize,restore,recipes,recipeState,type State} from '../src/world.ts';
const key='duskvarn-v1-1';
const raw=(p:Page)=>p.evaluate(k=>localStorage.getItem(k)!,key);
const visibleCard=(p:Page,id:string)=>p.locator('#recipes article').filter({has:p.locator('[data-recipe="'+id+'"]')});
for(const viewport of [{width:320,height:480},{width:844,height:390}]){
 test.describe(`${viewport.width}×${viewport.height}`,()=>{
  test.use({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  test('prix illustrés : treize recettes exactes, lisibles et transaction native de corde',async({page},info)=>{
   test.setTimeout(100000);
   // UI prequalification only: recipeState is the authority, not a fabricated player journey.
   const s=newWorld(42);s.axe=true;s.atelier={...stock(s),bench2:true,planche:3,corde:1};
   s.bag={bois:8,pierre:0,fibre:4,baies:1};
   s.buildings.push({id:'pose-1',kind:'etabli',x:s.player.x+1,z:s.player.z,a:0});s.serial=1;
   await page.addInitScript(({key,bytes})=>{if(!localStorage.getItem(key))localStorage.setItem(key,bytes);},{key,bytes:serialize(s)});
   await page.goto('/');await page.locator('#continue').tap();await expect(page.locator('#notice')).toBeHidden({timeout:30000});
   await page.locator('#craft').tap();await expect(page.locator('#workshop')).toBeVisible();
   const before=await raw(page),initial=restore(before);expect(initial).toBeTruthy();
   const failures:string[]=[];
   const priceCheck=async(id:string,state:State)=>{
    const card=visibleCard(page,id),r=recipes.find(x=>x.id===id)!;
    const price=card.locator('.recipe-price'),parts=recipeState(state,r).parts;
    await expect(card.locator('strong')).toHaveText(r.name);
    // The product engraving keeps its original tests, even when new ingredient marks exist.
    await expect(card.locator(':scope > svg use')).toHaveAttribute('href','#woodcut-'+id);
    if(await price.count()!==1){failures.push(id+': price wrapper absent');return;}
    await price.scrollIntoViewIfNeeded();await expect(price).toBeInViewport({ratio:1});
    const rows=price.locator(':scope > span');await expect(rows).toHaveCount(parts.length);
    for(let i=0;i<parts.length;i++){
     const p=parts[i],row=rows.nth(i),icon=row.locator('svg');
     await expect(row).toHaveAttribute('data-material',p.key);
     await expect(row).toHaveText(p.key+' '+p.have+'/'+p.need);
     await expect(row).toHaveAttribute('title',p.key+' · '+p.have+' en réserve, '+p.need+' requis');
     expect(await row.evaluate(el=>el.classList.contains('short'))).toBe(p.have<p.need);
     await expect(icon).toHaveAttribute('aria-hidden','true');
     await expect(icon).toHaveAttribute('focusable','false');
     await expect(icon.locator('use')).toHaveAttribute('href','#woodcut-'+p.key);
     const box=await icon.evaluate(el=>{const g=el.getBBox(),b=el.getBoundingClientRect();return {area:g.width*g.height,w:b.width,h:b.height};});
     expect(box.area).toBeGreaterThan(0);expect(box.w).toBe(18);expect(box.h).toBe(18);
    }
    const layout=await price.evaluate(el=>{
     const root=el.getBoundingClientRect(),cards=el.closest('article')!.getBoundingClientRect(),list=el.closest('#recipes')!.getBoundingClientRect(),items=[...el.children] as HTMLElement[];
     const within=(a:DOMRect,b:DOMRect)=>a.left>=b.left-1&&a.right<=b.right+1&&a.top>=b.top-1&&a.bottom<=b.bottom+1;
     const boxes=items.map(item=>item.getBoundingClientRect());
     const own=items.every((item,i)=>{const icon=item.querySelector('svg')!.getBoundingClientRect(),r=document.createRange(),text=item.lastChild!;r.selectNodeContents(text);const t=r.getBoundingClientRect();
      return within(icon,boxes[i])&&within(t,boxes[i])&&icon.right<=t.left+.5&&t.width>0;});
     const separate=boxes.every((a,i)=>boxes.slice(i+1).every(b=>!(a.left<b.right-.5&&a.right>b.left+.5&&a.top<b.bottom-.5&&a.bottom>b.top+.5)));
     return {within:within(root,cards)&&within(root,list)&&boxes.every(b=>within(b,root)),own,separate,
      noHorizontal:el.scrollWidth<=el.clientWidth+1&&el.closest('#recipes')!.scrollWidth<=el.closest('#recipes')!.clientWidth+1};
    });
    expect(layout, id+' exact geometry').toEqual({within:true,own:true,separate:true,noHorizontal:true});
   };
   const representative=new Set(['axe','bench2','pic','bandage']);
   for(const [tab,rs] of [['Outils',recipes.slice(0,3)],['Établi',[...recipes.slice(3,6),...recipes.slice(9)]],['Survie',recipes.slice(6,9)]] as const){
    await page.getByRole('button',{name:tab,exact:true}).tap();
    for(const r of rs){
     const card=visibleCard(page,r.id);
     if(representative.has(r.id)){
      await card.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath(r.id+'.png')});
     }
     await priceCheck(r.id,initial!);
    }
   }
   expect(await raw(page)).toBe(before); // Inspecting recipes cannot pay or change the carnet.
   await page.getByRole('button',{name:'Outils',exact:true}).tap();
   const action=page.locator('[data-recipe="corde"]');await expect(action).toBeEnabled();await action.tap();
   const after=restore(await raw(page));expect(after).toBeTruthy();
   expect(after!.bag.fibre).toBe(initial!.bag.fibre-2);
   expect(stock(after!).corde).toBe(stock(initial!).corde+1);
   expect(after!.bag.bois).toBe(initial!.bag.bois);expect(after!.bag.pierre).toBe(initial!.bag.pierre);
   await priceCheck('corde',after!);
   await visibleCard(page,'corde').scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('corde-apres.png')});
   expect(failures).toEqual([]);
  });
 });
}
