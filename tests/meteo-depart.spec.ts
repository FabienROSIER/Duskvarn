import {expect,test} from '@playwright/test';
import {costs,isWet,newWorld,place,restore,serialize} from '../src/world.ts';

test('le camp du quai permet d’attendre la pluie puis de choisir le large sans lancer la traversée seul',async({browser,baseURL},info)=>{
  test.setTimeout(65000);
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const p=await c.newPage(),errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));
    const s=newWorld(42);s.t=1747;s.axe=s.dawn=s.shoalVisited=s.visits.ruins=true;
    Object.assign(s.player,s.chart.docks.home.land,{temp:30});
    for(const kind of ['feu','toit'] as const){
      for(const k of ['bois','pierre','fibre'] as const)s.bag[k]+=costs[kind][k];
      expect(place(s,kind,s.player,0).ok).toBe(true);
    }
    const key='duskvarn-v1-1';
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    await p.goto(baseURL!);await p.locator('#continue').tap();
    const weather=p.locator('#voyage-info'),wait=p.locator('#watch');
    await expect(weather).toHaveText('Pluie forte · chenal conseillé');
    await expect(p.locator('#sail-wide')).toContainText('Plus court');
    await expect(p.locator('#sail-lee')).toContainText('Moins de froid');
    await expect(p.locator('#voyage-estimate')).toContainText('Chaleur perdue');
    const expectedLoss=async(selector:string)=>Number((await p.locator(selector).textContent())?.match(/−(\d+)/)?.[1]);
    expect(await expectedLoss('#sail-wide-cold')).toBeGreaterThan(await expectedLoss('#sail-lee-cold')+3);
    await expect(wait).toHaveAccessibleName('Attendre la fin de la pluie');
    await expect(p.locator('#sail-lee')).toBeInViewport({ratio:1});
    await p.locator('#sail-lee').tap();
    await expect(p.locator('#sail-lee')).toHaveAttribute('aria-pressed','true');
    await p.screenshot({path:info.outputPath('pluie-au-quai.png')});
    await wait.tap();await expect(wait).toHaveAttribute('aria-pressed','true');
    await expect(p.locator('#notice')).toHaveText('La pluie s’arrête.',{timeout:19000});
    await expect(weather).toHaveText('Sans pluie · large conseillé');
    const saved=async()=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
    const after=await saved();
    expect(isWet(after.t)).toBe(false);expect(after.nav.mode).toBe('moored');expect(after.passage).toBe('chenal');
    expect(after.player.temp).toBe(100);expect(after.bag).toEqual(s.bag);
    await p.locator('#sail-wide').tap();await expect(p.locator('#sail-wide')).toHaveAttribute('aria-pressed','true');
    await p.screenshot({path:info.outputPath('depart-apres-pluie.png')});
    await p.locator('#gather').tap();
    const sailed=await saved();expect(sailed.nav.mode).toBe('sailing');expect(sailed.passage).toBe('large');
    await expect(p.locator('#sail-lee')).toBeHidden();
    await expect(weather).toContainText('Large');
    await expect(p.locator('#hint')).toContainText('Bouées claires');
    expect(errors).toEqual([]);
  }finally{await c.close();}
});
