import {expect,test,type Page} from '@playwright/test';import {waitRefugeReady} from './refuge-ready.ts';
import {readFileSync} from 'node:fs';
import {restore,serialize,stock} from '../src/world.ts';

const fixtures=JSON.parse(readFileSync(new URL('./fixtures/carte-atelier-rivage.v1.json',import.meta.url),'utf8'));
const key='duskvarn-v1-1';
for(const [seed,width,height] of [[42,1280,720],[233,844,390]] as const){
  test('après récolte, le clavier reste à la prochaine action du même potager '+seed,async({page},info)=>{
    await page.setViewportSize({width,height});
    await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:JSON.stringify(fixtures[seed].proche)});
    const read=async()=>restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
    await page.goto('/');
    await page.locator('#continue').click();await waitCampFolio(page,'refuge');
    await page.keyboard.press('f');
    await page.getByRole('button',{name:'Camp',exact:true}).click();
    const card=page.locator('.camp-card').filter({hasText:'Potager'});
    const take=card.getByRole('button',{name:'Lin · Récupérer ×5'});
    await take.focus();
    await page.keyboard.down('Enter');
    const harvested=await read();
    expect(harvested.bag.fibre).toBe(5);
    expect(harvested.buildings.find(o=>o.kind==='jardin')?.batch).toBeUndefined();
    const plant=card.getByRole('button',{name:/1 fibre → 5 fibres/});
    await expect(plant).toBeFocused({timeout:1500});
    await expect(plant).toBeInViewport();
    await page.screenshot({path:info.outputPath("apres-recolte-camp.png")});
    await page.keyboard.down('Enter'); // auto-repeat : ne pas consommer une fibre sans nouveau geste.
    await page.keyboard.up('Enter');
    expect((await read()).bag.fibre).toBe(5);
    await page.keyboard.press('Enter');
    expect((await read()).bag.fibre).toBe(4);
    expect((await read()).buildings.find(o=>o.kind==='jardin')?.batch).toMatchObject({job:'lin',start:harvested.t});
  });
}
for(const full of [true,false]){
  test(full?'un retrait refusé ne bouge ni le lot ni le focus clavier':'sans bois, le clavier reste sur le titre de la scierie',async({page})=>{
    const s=restore(JSON.stringify(fixtures[42].loin))!;
    const saw=s.buildings.find(b=>b.kind==='scierie')!;
    s.player={...s.player,x:fixtures[42].apres.player.x,z:fixtures[42].apres.player.z};
    s.atelier={...stock(s),planche:full?98:0};
    await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    await page.setViewportSize({width:1280,height:720});
    await page.goto('/');
    await page.locator('#continue').click();await waitCampFolio(page,'scierie');
    await page.keyboard.press('f');
    await page.getByRole('button',{name:'Camp',exact:true}).click();
    const card=page.locator('.camp-card').filter({hasText:'Scierie'});
    const take=card.getByRole('button',{name:'Débit · Récupérer ×3'});
    await take.focus();
    await page.keyboard.press('Enter');
    const saved=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
    expect(stock(saved).planche).toBe(full?98:3);
    expect(saved.buildings.find(b=>b.id===saw.id)?.batch).toEqual(full?saw.batch:undefined);
    if(full){
      await expect(page.locator('#book-note')).toHaveText('Utilise des planches pour libérer de la place.');
      await expect(take).toBeFocused({timeout:1500});
    }else{
      await expect(card.getByRole('button',{name:/3 bois → 3 planches/})).toBeDisabled();
      await expect(card.locator('strong')).toBeFocused({timeout:1500});
      await page.keyboard.press('Enter');
      expect(stock(restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!).planche).toBe(3);
    }
  });
}

// Only the real GLB statuses can release the native model barriers; F stays a keyboard gesture.
async function waitCampFolio(page:Page,site:'refuge'|'scierie'){
  const scene=page.locator('#scene');
  if(site==='refuge')await waitRefugeReady(page);
  else {
    await expect(scene).toHaveAttribute('data-toit',/^(rivage|blender)$/);
    await expect(scene).toHaveAttribute('data-scierie','blender');
  }
  await expect(scene).toHaveAttribute('data-potager','blender');
  await expect(scene).toHaveAttribute('data-foyer',/^(rivage|blender)$/);
  await expect(page.locator('#pause-panel')).toBeHidden();
  await expect(page.locator('#craft')).toBeEnabled();
}
