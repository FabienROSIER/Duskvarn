import {expect,test,type Page} from '@playwright/test';
import {costs,isWet,newWorld,place,restore,serialize} from '../src/world.ts';

const key='duskvarn-v1-1';
const read=async(p:Page)=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
const viewport={width:320,height:568};
type ObservedSave={raw:string;notice:string|null};
declare global { interface Window { __duskWatchSaves?:ObservedSave[] } }

async function camp(p:Page,t:number,built=true,observeSaves=false){
  const s=newWorld(42);
  Object.assign(s,{t,region:'shoal',axe:true,dawn:true,shoalVisited:true,nav:{version:1,dock:'shoal',mode:'moored'}});
  s.visits.ruins=true;Object.assign(s.player,s.shoal.plateau,{temp:24});
  if(built)for(const kind of ['feu','toit'] as const){
    for(const k of ['bois','pierre','fibre','baies'] as const)s.bag[k]+=costs[kind][k];
    expect(place(s,kind,s.player,0).ok).toBe(true);
  }
  await p.addInitScript(({key,raw,observeSaves})=>{
    if(observeSaves){
      const writes:ObservedSave[]=window.__duskWatchSaves=[];
      const original=Storage.prototype.setItem;
      Storage.prototype.setItem=function(name,value){
        original.call(this,name,value);
        if(this===localStorage&&name===key)writes.push({raw:value,notice:document.querySelector('#notice')?.textContent??null});
      };
    }
    if(!localStorage.getItem(key))localStorage.setItem(key,raw);
  },{key,raw:serialize(s),observeSaves});
  await p.goto('/');await p.locator('#continue').tap();return s;
}

async function buttonLayout(p:Page){
  return p.locator('#watch').evaluate(button=>{
    const B=button.getBoundingClientRect();
    const blockers=['.hud','#hint','#notice','.cameras','#tools','#joystick','#pause','#cable-panel','#voyage-expand','#voyage-bar'];
    const overlaps=blockers.filter(sel=>{
      const el=document.querySelector<HTMLElement>(sel);
      if(!el||el.hidden||getComputedStyle(el).visibility!=='visible')return false;
      const r=el.getBoundingClientRect();
      return Math.min(r.right,B.right)-Math.max(r.left,B.left)>.5&&Math.min(r.bottom,B.bottom)-Math.max(r.top,B.top)>.5;
    });
    const click=document.elementFromPoint(B.x+B.width/2,B.y+B.height/2)?.closest('#watch')===button;
    return {box:[B.x,B.y,B.width,B.height],overlaps,click,visible:B.left>=0&&B.right<=innerWidth&&B.top>=0&&B.bottom<=innerHeight,
      fits:button.scrollWidth<=button.clientWidth&&button.scrollHeight<=button.clientHeight};
  });
}

async function textOverlaps(p:Page){
  return p.evaluate(()=>{
    const texts=['#notice','#hint'];const controls=['#map-open','#pause','#joystick','#tools','.cameras','#watch'];
    const box=(sel:string)=>{const el=document.querySelector<HTMLElement>(sel);if(!el||el.hidden||getComputedStyle(el).visibility!=='visible')return null;
      const r=el.getBoundingClientRect();return r.width&&r.height?r:null;};
    return texts.flatMap(a=>controls.map(b=>[a,b]).filter(([a,b])=>{
      const A=box(a),B=box(b);return A&&B&&Math.min(A.right,B.right)-Math.max(A.left,B.left)>.5&&Math.min(A.bottom,B.bottom)-Math.max(A.top,B.top)>.5;
    }));
  });
}

test('Goulet portrait : le vrai bouton attend jusqu’au premier pas sec et ne couvre aucune action',async({browser},info)=>{
  test.setTimeout(65000);
  const c=await browser.newContext({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const p=await c.newPage(),error:string[]=[];p.on('pageerror',e=>error.push(e.message));
    const initial=await camp(p,1755,true,true);
    const button=p.locator('#watch');
    await expect(button).toHaveAccessibleName('Attendre la fin de la pluie',{timeout:3500});
    await expect(button).toHaveAttribute('aria-pressed','false');
    await expect(p.locator('#time')).toContainText('Pluie');
    const available=await buttonLayout(p);
    expect(available).toMatchObject({overlaps:[],click:true,visible:true,fits:true});
    expect(available.box[3]).toBeGreaterThanOrEqual(48);
    expect(await textOverlaps(p)).toEqual([]);
    await p.screenshot({path:info.outputPath('01-attendre-pluie-portrait.png')});
    await p.locator('#pause').tap();const justBefore=await read(p);
    await p.locator('#resume').tap();
    const start=Date.now();await button.tap();
    await expect(button).toHaveAccessibleName(/Interrompre l’attente/);
    await expect(button).toHaveAttribute('aria-pressed','true');
    const active=await buttonLayout(p);
    expect(active).toMatchObject({overlaps:[],click:true,visible:true,fits:true});
    expect(await textOverlaps(p)).toEqual([]);
    await p.screenshot({path:info.outputPath('02-attente-active-portrait.png')});
    await expect(p.locator('#notice[role="status"]')).toHaveText('La pluie s’arrête.',{timeout:13000});
    const elapsed=Date.now()-start;
    await expect(button).toHaveAttribute('aria-pressed','false');
    await expect(button).toHaveAccessibleName('Veiller près du feu');
    await expect(p.locator('#time')).not.toContainText('Pluie');
    await expect(p.locator('#time')).toContainText('Nuit');
    // La simulation reprend après l’arrêt. Une sauvegarde de la boucle peut déjà
    // avoir remplacé celle de la transition au moment où Playwright lit le HUD.
    const writes=await p.evaluate(()=>window.__duskWatchSaves!);
    const firstDry=writes.map(write=>({...write,state:restore(write.raw)}))
      .find(write=>write.state&&!isWet(write.state.t));
    expect(firstDry?.notice).toBe('La pluie s’arrête.');
    const after=firstDry!.state!;
    expect(after.t).toBeGreaterThanOrEqual(1773);expect(after.t).toBeLessThan(1773+1/60+.001);
    expect(isWet(after.t)).toBe(false);expect(after.player.hp).toBe(100);
    expect(after.player.temp).toBe(100);await expect(p.locator('#vitals')).toContainText('Chaleur 100');
    expect(await textOverlaps(p)).toEqual([]);
    expect(after.bag).toEqual(initial.bag);expect(after.buildings).toEqual(initial.buildings);
    expect(error).toEqual([]);
    await p.screenshot({path:info.outputPath('03-premier-pas-sec-portrait.png')});
    // Démontrer qu’une écriture ultérieure ne change pas le premier instant sec.
    // Ne modifier ni l’horloge du jeu ni les données de sauvegarde.
    const laterThan=await p.evaluate(()=>performance.now()+170);
    await p.waitForFunction(t=>performance.now()>t,laterThan);
    await p.locator('#pause').tap();
    const latest=await read(p);
    expect(latest.t).toBeGreaterThan(after.t+1/60);
    await p.locator('#resume').tap();
    await p.locator('#map-open').tap();await expect(p.locator('#map-panel')).toBeVisible();await expect(button).toBeHidden();
    await expect(p.locator('#map-svg[data-view="shoal"] [data-repere="camp"]')).toBeVisible();
    await expect(p.locator('#map-legend')).toContainText('Halte sous toit');
    await p.screenshot({path:info.outputPath('04-carte-halte-portrait.png')});
    console.log(JSON.stringify({viewport,available,active,elapsed,from:justBefore.t,to:after.t,laterSave:latest.t}));
  }finally{await c.close();}
});

test('Goulet nu : le bouton et le raccourci n’offrent aucune attente sous la pluie',async({browser})=>{
  test.setTimeout(50000);
  const c=await browser.newContext({viewport,hasTouch:true,isMobile:true});
  try{
    const p=await c.newPage();await camp(p,1755,false);
    await expect(p.locator('#watch')).toBeHidden();
    await p.keyboard.press('t');
    await expect(p.locator('#notice')).toHaveText('Mets-toi à couvert pour veiller.');
    await expect(p.locator('#watch')).toBeHidden();
  }finally{await c.close();}
});

test('bouger, frapper, faire pause et masquer le document ne relancent jamais l’attente',async({browser})=>{
  test.setTimeout(65000);
  const c=await browser.newContext({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const p=await c.newPage();await camp(p,1690);
    const button=p.locator('#watch');
    const start=async()=>{await expect(button).toHaveAccessibleName('Attendre la fin de la pluie');await button.tap();await expect(button).toHaveAttribute('aria-pressed','true');};
    const stopped=()=>expect(button).toHaveAttribute('aria-pressed','false');
    await start();
    await p.keyboard.down('d');await stopped();await p.keyboard.up('d');
    await start();await p.locator('#attack').tap();await stopped();
    await start();await p.locator('#pause').tap();await expect(button).toBeHidden();
    const paused=await read(p);await p.waitForTimeout(330);expect((await read(p)).t).toBe(paused.t);
    await p.locator('#resume').tap();await stopped();
    await start();
    // Chrome headless garde parfois les onglets visibles. On simule seulement leur visibilité, pas l’horloge ni le jeu.
    await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});
    const hidden=await read(p);await p.waitForTimeout(360);expect((await read(p)).t).toBe(hidden.t);
    await p.evaluate(()=>{Reflect.deleteProperty(document,'hidden');document.dispatchEvent(new Event('visibilitychange'));});
    await stopped();await expect(button).toHaveAccessibleName('Attendre la fin de la pluie');
  }finally{await c.close();}
});
