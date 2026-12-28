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
    // Count and perform the same real scroll in one browser round-trip. The
    // viewport assertion still waits for the exact visible price on every card.
    const hasPrice=await price.evaluateAll(els=>{
     if(els.length!==1)return false;
     els[0].scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});return true;
    });
    if(hasPrice)await expect(price).toBeInViewport({ratio:1});
    // One read-only DOM observation per card, instead of a browser round-trip for
    // each ingredient property. The same assertions still run in Node.
    const observed=await card.evaluate(el=>{
     const title=el.querySelector('strong')?.textContent??'';
     const product=el.querySelector(':scope > svg use')?.getAttribute('href');
     const titleCount=el.querySelectorAll('strong').length,productCount=el.querySelectorAll(':scope > svg use').length;
     const price=el.querySelector(':scope .recipe-price');
     if(!price)return {title,product,titleCount,productCount,rows:null,layout:null};
     const root=price.getBoundingClientRect(),cards=el.getBoundingClientRect(),list=el.closest('#recipes')!.getBoundingClientRect(),items=[...price.children] as HTMLElement[];
     const within=(a:DOMRect,b:DOMRect)=>a.left>=b.left-1&&a.right<=b.right+1&&a.top>=b.top-1&&a.bottom<=b.bottom+1;
     const boxes=items.map(item=>item.getBoundingClientRect());
     const rows=items.map(item=>{
      const icon=item.querySelector<SVGSVGElement>('svg')!,g=icon.getBBox(),b=icon.getBoundingClientRect();
      return {tag:item.tagName,material:item.getAttribute('data-material'),text:item.textContent?.trim(),title:item.getAttribute('title'),
       short:item.classList.contains('short'),iconCount:item.querySelectorAll('svg').length,
       aria:icon.getAttribute('aria-hidden'),focus:icon.getAttribute('focusable'),href:icon.querySelector('use')?.getAttribute('href'),
       area:g.width*g.height,w:b.width,h:b.height};
     });
     const own=items.every((item,i)=>{const icon=item.querySelector('svg')!.getBoundingClientRect(),r=document.createRange(),text=item.lastChild!;r.selectNodeContents(text);const t=r.getBoundingClientRect();
      return within(icon,boxes[i])&&within(t,boxes[i])&&icon.right<=t.left+.5&&t.width>0;});
     const separate=boxes.every((a,i)=>boxes.slice(i+1).every(b=>!(a.left<b.right-.5&&a.right>b.left+.5&&a.top<b.bottom-.5&&a.bottom>b.top+.5)));
     const layout={within:within(root,cards)&&within(root,list)&&boxes.every(b=>within(b,root)),own,separate,
      noHorizontal:price.scrollWidth<=price.clientWidth+1&&el.closest('#recipes')!.scrollWidth<=el.closest('#recipes')!.clientWidth+1};
     return {title,product,titleCount,productCount,rows,layout};
    });
    expect(observed.titleCount).toBe(1);expect(observed.productCount).toBe(1);
    expect(observed.title).toBe(r.name);
    expect(observed.product).toBe('#woodcut-'+id);
    if(!hasPrice||!observed.rows){failures.push(id+': price wrapper absent');return;}
    expect(observed.rows).toHaveLength(parts.length);
    for(let i=0;i<parts.length;i++){
     const p=parts[i],row=observed.rows[i];const word=(key:string,n:number)=>key==='bois'?'bois':(key==='baies'?'baie':key)+(n>1?'s':'');
     expect(row).toMatchObject({tag:'SPAN',material:p.key,text:word(p.key,p.need)+' '+p.have+'/'+p.need,
      title:p.have+' '+word(p.key,p.have)+' en réserve · '+p.need+' '+word(p.key,p.need)+' pour fabriquer',short:recipeState(state,r).why!=='Équipé'&&p.have<p.need,
      iconCount:1,aria:'true',focus:'false',href:'#woodcut-'+p.key,w:18,h:18});
     expect(row.area).toBeGreaterThan(0);
    }
    expect(observed.layout, id+' exact geometry').toEqual({within:true,own:true,separate:true,noHorizontal:true});
   };
   const representative=new Set(['axe','bench2','pic','bandage']);
   for(const [tab,rs] of [['Outils',recipes.slice(0,3)],['Établi',[...recipes.slice(3,6),...recipes.slice(9)]],['Survie',recipes.slice(6,9)]] as const){
    await page.getByRole('button',{name:tab,exact:true}).tap();
    for(const r of rs){
     const card=visibleCard(page,r.id);
     if(representative.has(r.id)){
      await card.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));await page.screenshot({path:info.outputPath(r.id+'.png')});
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
   await visibleCard(page,'corde').evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));
   // Garder les 100 s d'origine pour l'interaction et toutes les vérifications.
   // Seule la dernière capture obligatoire reçoit une réserve bornée de 25 s.
   test.setTimeout(125000);
   await page.screenshot({path:info.outputPath('corde-apres.png'),timeout:25000});
   expect(failures).toEqual([]);
  });
 });
}
