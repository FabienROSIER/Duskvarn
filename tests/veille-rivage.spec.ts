import {expect,test} from '@playwright/test';
import {waitRefugeReady} from './refuge-ready.ts';
import {matinSansHache} from './cap-camp-fixture.ts';
import {jusqua} from './premiere-nuit-fixture.ts';
import {isWet,restore,serialize,warmth} from '../src/world.ts';

const key='duskvarn-v1-1';
test('un vrai foyer au Rivage arrête et sauvegarde au premier instant sec sans avoir traversé',async({browser},info)=>{
  const c=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const s=matinSansHache();jusqua(s,1772.69);
    expect(isWet(s.t)).toBe(true);
    const raw=serialize(s);
    type Write={raw:string;notice:string|null};
    await c.addInitScript(({key,raw})=>{
      if(!localStorage.getItem(key))localStorage.setItem(key,raw);
      const writes:Write[]=[];
      const o=Storage.prototype.setItem;
      Object.assign(window,{__veilleRivage:writes});
      Storage.prototype.setItem=function(name,value){
        o.call(this,name,value);
        if(this===localStorage&&name===key)writes.push({raw:value,notice:document.querySelector('#notice')?.textContent??null});
      };
    },{key,raw});
    const errors:string[]=[];
    const open=async()=>{
      const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
      const when=new Date('2026-12-20T14:00:00Z');
      await p.clock.install({time:when});await p.clock.pauseAt(new Date(when.getTime()+1000));
      await p.goto('/');
      const tap=async(sel:string)=>{
        const b=await p.locator(sel).boundingBox();expect(b,sel).not.toBeNull();
        await p.touchscreen.tap(b!.x+b!.width/2,b!.y+b!.height/2);
      };
      await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');
      return {p,tap};
    };
    const {p,tap}=await open();
    // Le foyer et le refuge sont deux gardes de restauration locales.
    // Attendre les vrais modèles, pas accélérer l'horloge pour les charger.
    await waitRefugeReady(p,true);
    await expect(p.locator('#scene')).toHaveAttribute('data-foyer',/^(?:blender|rivage)$/);
    await p.clock.runFor(90);
    await expect(p.locator('#pause-panel')).toBeHidden();
    const watch=p.locator('#watch');
    await expect(watch).toHaveAccessibleName('Attendre la fin de la pluie');
    expect((await watch.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await tap('#watch');
    await expect(watch).toHaveAccessibleName(/Interrompre l’attente/);
    await p.clock.runFor(300);
    await expect(watch).toHaveAccessibleName('Veiller près du feu');
    await expect(p.locator('#notice[role="status"]')).toHaveText('La pluie s’arrête.');
    const writes=await p.evaluate(()=>(window as unknown as {__veilleRivage:Write[]}).__veilleRivage);
    const stop=writes.map(w=>({...w,s:restore(w.raw)})).find(w=>w.s&&!isWet(w.s.t));
    expect(stop?.notice).toBe('La pluie s’arrête.');
    expect(isWet(stop!.s!.t-1/60)).toBe(true);
    expect(stop!.s!.t).toBeLessThan(1773+1/60+.001);
    expect(stop!.s!.player.hp).toBe(100);
    const {writeFile}=await import('node:fs/promises');
    const cdp=await c.newCDPSession(p);
    await writeFile(info.outputPath('rivage-sec.png'),Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'));
    await tap('#pause');
    const saved=await p.evaluate(k=>localStorage.getItem(k)!,key);
    await p.close();
    const {p:reopened}=await open();
    expect(await reopened.evaluate(k=>localStorage.getItem(k)!,key)).toBe(saved);
    const r=restore(saved)!;
    expect([r.axe,r.visits.ruins,r.shoalVisited]).toEqual([false,false,false]);
    expect(r.buildings).toEqual(s.buildings);expect(r.bag).toEqual(s.bag);
    expect(warmth(r)).toEqual({covered:true,fire:true});expect(errors).toEqual([]);
  }finally{await c.close();}
});
