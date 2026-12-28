import {expect,test,type Page,type Locator} from '@playwright/test';
import {assemble,canPlace,newWorld,restore,serialize} from '../src/world.ts';

test.describe.configure({timeout:70_000});

const SAVE='duskvarn-v1-1';
const panel=(p:Page)=>p.locator('#build-panel');
const help=(p:Page)=>p.locator('#build-help');
async function boot(p:Page){
  const s=newWorld(42);s.t=535;
  Object.assign(s.bag,{bois:26,pierre:20,fibre:16,baies:4});
  for(const id of ['axe','corde','planche'])expect(assemble(s,id).ok).toBe(true);
  const a=Array.from({length:16},(_,i)=>i*Math.PI/8).find(a=>{
    const point={x:Math.round(s.player.x+Math.sin(a)*2.8),z:Math.round(s.player.z+Math.cos(a)*2.8)};
    return Math.hypot(s.player.x-point.x,s.player.z-point.z)<3.45&&canPlace(s,'etabli',point).ok;
  });
  expect(a).toBeDefined();s.player.a=a!;
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key:SAVE,raw:serialize(s)});
  await p.goto('/');await p.locator('#continue').click();
}
async function nonOverlapping(a:Locator,b:Locator,clip?:Locator){
  let x=(await a.boundingBox())!;const y=(await b.boundingBox())!;
  if(clip){
    const c=(await clip.boundingBox())!,left=Math.max(x.x,c.x),top=Math.max(x.y,c.y);
    x={x:left,y:top,width:Math.max(0,Math.min(x.x+x.width,c.x+c.width)-left),
      height:Math.max(0,Math.min(x.y+x.height,c.y+c.height)-top)};
  }
  expect(Math.min(x.x+x.width,y.x+y.width)-Math.max(x.x,y.x)<=0||
    Math.min(x.y+x.height,y.y+y.height)-Math.max(x.y,y.y)<=0).toBe(true);
}

test('portrait : la fiche présente la fonction de l’établi, puis le pic se fabrique vraiment',async({browser},info)=>{
  const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:320,height:568}});
  const p=await ctx.newPage(),errors:string[]=[];p.on('pageerror',err=>errors.push(err.message));
  try{
    await boot(p);await expect(help(p)).toBeHidden();
    // Police système de secours et texte plus grand : la largeur à elle seule
    // ne garantit pas que le panneau reste en dessous de la zone de pose.
    await p.addStyleTag({content:':root { font-family: "Liberation Mono", monospace; font-size:17px }'});
    await p.locator('#build').tap();await p.locator('[data-build=etabli]').tap();
    await expect(p.locator('canvas')).toHaveAttribute('data-bench-preview','blender');
    const options=p.getByRole('region',{name:'Plans et aide de construction'});
    await expect(options.getByRole('button')).toHaveCount(9);
    expect(await options.getByRole('button').evaluateAll(buttons=>buttons.map(b=>[b.getAttribute('data-build'),b.getAttribute('aria-label')]))).toEqual([
      ['mur','Mur'],['porte','Porte'],['fenetre','Mur à fenêtre I'],['toit','Toit'],
      ['etabli','Établi'],['scierie','Scierie'],['jardin','Potager'],['casier','Casier'],['feu','Feu'],
    ]);
    await expect(options.getByRole('button',{name:'Mur à fenêtre I',exact:true})).toHaveCount(1);
    await expect(options.getByRole('button',{name:'Porte'})).toHaveCount(1);
    await expect(options.getByRole('button',{name:'Casier'})).toHaveCount(1);
    await p.screenshot({path:info.outputPath('etabli-portrait.png')});
    await expect(help(p).locator('strong')).toHaveText('Établi',{timeout:2000});
    await expect(help(p)).toContainText('pic');
    await expect(help(p)).toContainText('Fabriquer → Établi');
    await nonOverlapping(help(p),p.locator('#joystick'),options);
    await nonOverlapping(help(p),p.locator('#place'),options);
    const rect=(await panel(p).boundingBox())!;
    console.log(JSON.stringify({rect,atPlacementPoint:await p.evaluate(()=>document.elementFromPoint(161,263)?.id)}));
    expect(rect.x+rect.width).toBeLessThan(320);
    // In this fixture, the build target in front of the player is still a usable part of the canvas.
    expect(await p.evaluate(()=>document.elementFromPoint(161,263)?.id)).toBe('scene');
    expect(rect.y).toBeGreaterThan(270);
    const visibleHelp=await help(p).boundingBox(),body=await options.boundingBox();
    expect(body!.y+body!.height-visibleHelp!.y).toBeGreaterThan(21);
    for(const button of await options.getByRole('button').all()){
      const box=(await button.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
    // Le catalogue groupé remplace intentionnellement les deux rangées plates.
    const groups=p.locator('#build-catalogue [data-build-family]:not([hidden])');
    await expect(groups).toHaveCount(4);expect(await groups.locator('[data-build]:not([hidden])').count()).toBe(9);
    expect(await groups.evaluateAll(sections=>sections.map(g=>[g.getAttribute('data-build-family'),
      Array.from(g.querySelectorAll('[data-build]:not([hidden])'),b=>b.getAttribute('data-build'))]))).toEqual([
      ['parois',['mur','porte','fenetre']],['couverture',['toit']],
      ['ateliers',['etabli','scierie','jardin']],['camp',['casier','feu']],
    ]);
    for(const group of await groups.all()){
      const heading=group.locator('h3'),first=group.locator('[data-build]:not([hidden])').first();
      await expect(heading).toBeVisible();const h=await heading.boundingBox(),b=await first.boundingBox();expect(h!.y+h!.height).toBeLessThanOrEqual(b!.y);
    }
    await expect(p.locator('#build-family-jump')).toBeVisible();
    await options.focus();await p.keyboard.press('ArrowDown');
    await expect.poll(()=>options.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
    await p.keyboard.press('End');
    await expect.poll(()=>options.evaluate(el=>el.scrollHeight-el.clientHeight-el.scrollTop)).toBeLessThan(2);
    expect(await options.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
    const postScroll=(await panel(p).boundingBox())!;
    expect(postScroll.y).toBe(rect.y);
    await expect(p.locator('#place')).toBeInViewport({ratio:1});
    await p.screenshot({path:info.outputPath('etabli-portrait-aide-defilee.png')});
    await p.locator('#scene').evaluate(el=>el.addEventListener('pointerup',e=>{
      const hit=e as PointerEvent;el.dataset.testPlacementTouch=[hit.pointerType,hit.clientX,hit.clientY].join(':');
    },{once:true}));
    await p.touchscreen.tap(161,263);
    await expect(p.locator('#scene')).toHaveAttribute('data-test-placement-touch','touch:161:263');
    await expect(p.locator('#build-placement-status')).toContainText('Pose possible');
    await p.locator('#place').tap();await expect(panel(p)).toBeHidden();
    await expect(p.locator('canvas')).toHaveAttribute('data-bench','blender');
    await p.locator('#craft').tap();
    await expect(p.locator('#station')).toHaveText('Établi accessible');
    await p.getByRole('button',{name:'Établi',exact:true}).tap();
    await p.locator('[data-recipe=pic]').tap();
    const save=restore(await p.evaluate(k=>localStorage.getItem(k)!,SAVE))!;
    expect(save.atelier?.pic).toBe(true);expect(save.buildings.filter(b=>b.kind==='etabli')).toHaveLength(1);
    expect(errors).toEqual([]);
  }finally{await ctx.close();}
});

test('paysage : les aides de production désignent le bon onglet et la récupération',async({browser},info)=>{
  const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:844,height:390}});
  const p=await ctx.newPage();
  try{
    await boot(p);await p.locator('#build').tap();await p.locator('[data-build=jardin]').tap();
    await p.screenshot({path:info.outputPath('potager-paysage.png')});
    await expect(help(p).locator('strong')).toHaveText('Potager',{timeout:2000});
    await expect(help(p)).toContainText('baies');
    await expect(help(p)).toContainText('lin');
    await expect(help(p)).toContainText('Fabriquer → Camp');
    await expect(help(p)).toContainText(/récolter/i);
    await p.locator('[data-build=scierie]').tap();await expect(help(p).locator('strong')).toHaveText('Scierie');
    await expect(help(p)).toContainText('planches');await expect(help(p)).toContainText('Fabriquer → Camp');
    await expect(help(p)).toContainText(/récupérer/i);
    await nonOverlapping(help(p),p.locator('#joystick'));await nonOverlapping(help(p),p.locator('#place'));
    await nonOverlapping(help(p),p.locator('#rotate'));
    await p.locator('#cancel-build').tap();await expect(help(p)).toBeHidden();
    await expect(p.locator('#craft')).toBeVisible();
  }finally{await ctx.close();}
});

test('bureau : le foyer, le mur et le toit décrivent leur usage sans toucher au stock',async({page},info)=>{
  await boot(page);await page.keyboard.press('b');
  await pClickAndCheck('feu','Feu',/réchauffe.*sous un toit/i);
  await pClickAndCheck('mur','Mur',/charge.*derrière/i);
  await pClickAndCheck('toit','Toit',/pluie.*au-dessus/i);
  await page.screenshot({path:info.outputPath('toit-pc.png')});
  await page.keyboard.press('Escape');await expect(help(page)).toBeHidden();
  await page.locator('#pause').click();
  const saved=restore(await page.evaluate(k=>localStorage.getItem(k)!,SAVE))!;
  expect(saved.buildings).toHaveLength(0);expect(saved.bag.bois).toBe(22);
  async function pClickAndCheck(key:string,name:string,copy:RegExp){
    const button=page.locator(`[data-build=${key}]`);
    if(!await button.isVisible())await page.locator("#change-build-plan").click();
    await button.focus();await page.keyboard.press('Enter');
    await expect(button).toHaveAttribute('aria-pressed','true');
    await expect(help(page).locator('strong')).toHaveText(name,{timeout:2000});await expect(help(page)).toContainText(copy);
  }
});
