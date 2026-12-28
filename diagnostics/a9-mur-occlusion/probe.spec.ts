import {waitRefugeReady} from './refuge-ready.ts';
import {expect,test,type Page} from '@playwright/test';
import {newWorld,restore,serialize,dist} from '../src/world.ts';
const key='duskvarn-v1-1',asset='**/mur-*.glb';
// La partie complète, depuis une graine vide et la récolte, est également jouée séparément.
// Cette fixture accélère uniquement l’essai de refus/retry ; les poses passent toutes par les contrôles.
async function prepared(p:Page,preset='jour',seed=118){
  const s=newWorld(seed);
  Object.assign(s.player,{x:-8.92,z:14.50,a:0,temp:95});
  s.bag={bois:8,pierre:0,fibre:2,baies:0};s.t=preset==='jour'?519:709;s.dawn=false;
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await p.goto('/');
  return s;
}
async function read(p:Page){return restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;}

test('en tactile portrait le vrai fantôme conserve la rotation et l’extension pendant un chargement tardif',async({browser},info)=>{
  test.setTimeout(50000);
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const p=await c.newPage(),error:string[]=[];p.on('pageerror',e=>error.push(e.message));
    let arrived=0,release!:()=>void;
    const gate=new Promise<void>(r=>{release=r;});
    await p.route(asset,async r=>{arrived++;await gate;await r.continue();});
    await p.addInitScript(()=>{
      const old=Document.prototype.elementFromPoint;
      const samples:any[]=[];(window as any).__murSamples=samples;
      Document.prototype.elementFromPoint=function(x,y){const hit=old.call(this,x,y);if((window as any).__murArmed&&samples.length<500){samples.push({x,y,id:hit?.id,tag:hit?.tagName,parent:hit?.closest('#build-panel')?.id,stack:new Error().stack?.split('\n').slice(1,4).join('|')});}return hit;};
    });
    await prepared(p);
    await p.locator('#continue').tap();
    const view=p.locator('canvas');
    await expect(view).toHaveAttribute('data-rivage','blender');
    expect(arrived).toBe(0);
    await p.locator('#build').tap();
    await p.locator('[data-build="mur"]').tap();
    await p.locator('#rotate').tap();
    await expect(view).toHaveAttribute('data-mur-preview','rivage');
    await expect.poll(()=>arrived).toBe(1);
    await p.locator('#place').tap();
    const first=await read(p);
    expect(first.buildings).toMatchObject([{kind:'mur',x:-9,z:17,a:Math.PI/4}]);
    await p.evaluate(()=>{(window as any).__murArmed=true;});
    release();
    await expect(view).toHaveAttribute('data-mur-preview','blender');
    const before=(await read(p)).buildings;
    expect(before).toEqual(first.buildings);
    await p.screenshot({path:info.outputPath('mur-portrait-premier-et-extension.png')});
    console.log('MURPROBE',JSON.stringify(await p.evaluate(()=>{const canvas=document.querySelector<HTMLCanvasElement>('#scene')!,panel=document.querySelector('#build-panel')!,button=document.querySelector<HTMLButtonElement>('#place')!;const b=JSON.parse(canvas.dataset.passiveNoticeBounds||'[]').find((x:any)=>x.kind==='ordinary-ghost')?.rect;const pts=b?[0.2,0.5,0.8].flatMap(x=>[0.15,0.4,0.65,0.9].map(y=>{const px=b.left+(b.right-b.left)*x,py=b.top+(b.bottom-b.top)*y;return {x:px,y:py,hit:document.elementFromPoint(px,py)?.id};})):[];return {samples:(window as any).__murSamples.slice(-50),parts:canvas.dataset.constructionAssistPreview,b,pts,panel:panel.getBoundingClientRect().toJSON(),button:button.disabled,probe:(window as any).__murDraw,witness:(window as any).__murWitness};})));
    await expect(p.locator('#place')).toBeEnabled({timeout:2000});
    await p.locator('#place').tap();
    const joined=await read(p);
    expect(joined.buildings).toHaveLength(2);
    expect(joined.buildings[1].a).toBe(Math.PI/4);
    expect(dist(joined.buildings[0],joined.buildings[1])).toBeCloseTo(2.6,10);
    await p.locator('#cancel-build').tap();
    await expect(view).toHaveAttribute('data-mur-preview','aucun');
    expect(arrived).toBe(1);
    expect(error).toEqual([]);
    await p.screenshot({path:info.outputPath('mur-portrait-deux-panneaux.png')});
  }finally{await c.close();}
});

