import {expect,test,type Locator} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {dist,production,restore,stock} from '../src/world.ts';
import {waitCampModelsReady} from './camp-models-ready.ts';
import {waitInPlace} from './stationary-clock.ts';
import {feedbackDuration} from '../src/feedback-window.ts';

const raw=readFileSync(new URL('./fixtures/lot-retirable-stock-3014.v1.json',import.meta.url),'utf8');
const key='duskvarn-v1-1';
const models=[['foyer',/^(?:blender|rivage)$/],['scierie','blender'],['potager','blender'],['casier','blender']] as const;
for(const tactile of [true,false])test('lot retirable à portée avant lot bloqué · '+(tactile?'tactile 320×480':'clavier'),async({browser},info)=>{
  // 9.35 s of genuine fixed simulation to expire the notice costs ~56 s
  // on desktop SwiftShader; preserve every subsequent real payment/reload check.
  test.setTimeout(tactile?75_000:180_000);
  const c=await browser.newContext(tactile?{hasTouch:true,isMobile:true,viewport:{width:320,height:480},reducedMotion:'reduce'}:
    {viewport:{width:1280,height:720},reducedMotion:'reduce'});
  const errors:string[]=[];
  try{
    const p=await c.newPage();p.on('pageerror',e=>errors.push(String(e)));
    const clock=new Date('2026-12-21T11:00:00Z');
    await p.clock.install({time:clock});await p.clock.pauseAt(new Date(clock.getTime()+1000));
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
    await p.goto('/');
    const run=(ms:number)=>p.clock.runFor(ms);
    const read=async()=>restore(await p.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));return localStorage.getItem(k)!;},key))!;
    const press=async(locator:Locator)=>{
      if(tactile){
        await locator.scrollIntoViewIfNeeded();const r=(await locator.boundingBox())!,mid={x:r.x+r.width/2,y:r.y+r.height/2};
        expect(await locator.evaluate((el,p)=>{const picked=document.elementFromPoint(p.x,p.y);return !!picked&&el.contains(picked);},mid)).toBe(true);
        await p.touchscreen.tap(mid.x,mid.y);
      }else{await locator.focus();await p.keyboard.press('Enter');}
      await run(270);
    };
    const action=async()=>{if(tactile)await press(p.locator('#gather'));else{await p.keyboard.press('e');await run(270);}};
    await expect(p.locator('#continue')).toBeEnabled();await press(p.locator('#continue'));await waitCampModelsReady(p,models);
    const open=await read(),gather=p.locator('#gather'),notice=p.locator('#notice');
    const saw=open.buildings.find(b=>b.kind==='scierie')!,garden=open.buildings.find(b=>b.kind==='jardin')!;
    expect(dist(open.player,saw)).toBeLessThan(dist(open.player,garden));expect(dist(open.player,garden)).toBeLessThan(3.5);
    expect(stock(open).planche).toBe(97);expect(production(saw,open.t)?.remaining).toBe(0);expect(production(garden,open.t)?.remaining).toBe(0);
    expect(open.bag.fibre).toBe(0);
    await expect(gather).toHaveClass(/\bprimary\b/);
    await expect.soft(gather).toHaveAccessibleName('Récolter 5 fibres au potager',{timeout:1000});
    await p.screenshot({path:info.outputPath('01-deux-lots-murs.png')});
    await action();const first=await read();
    expect.soft(first.bag.fibre,'le premier vrai geste de terrain doit être utile').toBe(5);
    expect.soft(first.buildings.find(b=>b.kind==='jardin')?.batch).toBeUndefined();
    expect(stock(first).planche).toBe(97);expect(first.buildings.find(b=>b.kind==='scierie')?.batch).toEqual(saw.batch);
    expect(first.player.x).toBe(open.player.x);expect(first.player.z).toBe(open.player.z);
    await p.screenshot({path:info.outputPath('02-premier-geste-terrain.png')});
    if(first.bag.fibre===5){
      await expect(gather).toHaveAccessibleName('Retirer 3 planches de la scierie');
      // Let the actual harvest feedback expire before observing the calm field hint.
      await waitInPlace(p,feedbackDuration('Récolte · +5 fibres')+350);
      await expect(notice).toBeHidden();await expect(p.locator('#hint')).toHaveText('3 planches prêtes · place insuffisante dans le stock');
      const hint=p.locator('#hint'),watch=p.locator('#watch');await expect(hint).toBeInViewport({ratio:1});
      await expect(watch).toBeVisible();await expect(watch).toBeEnabled();await expect(watch).toHaveAttribute('aria-pressed','false');
      // Both real options remain available; no hidden/overlapping watch or field control.
      const geometry=await hint.evaluate(el=>{const b=el.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(el);
        const text=[...range.getClientRects()].every(r=>r.left>=b.left-.5&&r.right<=b.right+.5&&r.top>=b.top-.5&&r.bottom<=b.bottom+.5);
        const controls=['#watch','#gather','#craft','#build','#attack','#pause'].map(id=>{const o=document.querySelector(id)!,r=o.getBoundingClientRect();
          return {id,w:r.width,h:r.height,inside:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,
            hit:o.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)),overlap:Math.min(r.right,b.right)>Math.max(r.left,b.left)&&Math.min(r.bottom,b.bottom)>Math.max(r.top,b.top)};});return {text,controls};});
      expect(geometry.text).toBe(true);for(const c of geometry.controls){expect(c.inside&&c.hit&&c.w>=44&&c.h>=44,c.id).toBe(true);expect(c.overlap,c.id).toBe(false);}
      await expect(gather).not.toHaveClass(/\bprimary\b/);
      const blocked=await read();expect(stock(blocked).planche).toBe(97);expect(blocked.buildings.find(b=>b.kind==='scierie')?.batch).toEqual(saw.batch);
      await action();await expect(notice).toHaveText('Utilise des planches pour libérer de la place.');
      expect((await read()).bag.fibre).toBe(5);expect(stock(await read()).planche).toBe(97);
    }
    if(tactile)await press(p.locator('#craft'));else{await p.keyboard.press('f');await run(160);}
    const book=p.locator('#workshop');await expect(book).toBeVisible();
    await press(book.getByRole('button',{name:'Camp',exact:true}));
    const potager=p.locator('#recipes article').filter({hasText:'Potager'});
    if(first.bag.fibre===0){
      // Contournement natif (rouge) : prouve que le lot que le geste a masqué n'était pas bloqué.
      await press(potager.getByRole('button',{name:'Lin · Récupérer ×5',exact:true}));
      await expect(p.locator('#book-note')).toHaveText('Récolte · +5 fibres');
    }
    expect((await read()).bag.fibre).toBe(5);
    await press(book.getByRole('button',{name:'Déposer 1 bois',exact:true}));
    expect((await read()).bag.bois).toBe(open.bag.bois-1);expect(stock(await read()).planche).toBe(97);
    await press(potager.getByRole('button',{name:'Vitesse ×2 · 2 planches + 1 corde',exact:true}));
    const spent=await read();expect(stock(spent).planche).toBe(95);expect(spent.buildings.find(b=>b.kind==='jardin')?.improved).toBe(true);
    expect(spent.buildings.find(b=>b.kind==='scierie')?.batch).toEqual(saw.batch);
    await press(p.locator('#close-book'));
    await expect(gather).toHaveAccessibleName('Retirer 3 planches de la scierie');
    await action();await expect(notice).toHaveText('Récolte · +3 planches');
    const done=await read();expect(stock(done).planche).toBe(98);expect(done.buildings.find(b=>b.kind==='scierie')?.batch).toBeUndefined();
    await action();expect(stock(await read()).planche).toBe(98);expect((await read()).bag.fibre).toBe(5);
    await p.reload();await expect(p.locator('#continue')).toBeEnabled();await press(p.locator('#continue'));await waitCampModelsReady(p,models);
    expect(stock(await read()).planche).toBe(98);expect((await read()).bag.fibre).toBe(5);
    await expect(gather).not.toHaveAccessibleName('Retirer 3 planches de la scierie');
    await p.screenshot({path:info.outputPath('03-reprise-sans-double-retrait.png')});
    expect(errors).toEqual([]);
  }finally{await c.close();}
});
