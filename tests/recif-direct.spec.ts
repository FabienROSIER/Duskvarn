import {holdNativeTouch} from './native-touch-hold.ts';
import {test,expect,type Browser,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {atSea,boatPose,dist,isWet,restore,serialize,step,voyageStatus,type P} from '../src/world.ts';

const fixture=JSON.parse(readFileSync(new URL('./fixtures/recif-detour-v2.json',import.meta.url),'utf8')) as
  {state:string;marker:P;normal:string};
const key='duskvarn-v1-1',refusal='Récif sur la route directe',coldWarning='Froid · récif à contourner';
const arrow='#hint .direction-mark';
async function ouvre(browser:Browser,raw:string,blockRivage=false,viewport={width:320,height:480},settleMs=580){
  const c=await browser.newContext({viewport,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const p=await c.newPage(),cdp=await c.newCDPSession(p),errors:string[]=[];
  p.on('pageerror',e=>errors.push(e.message));
  const t=new Date('2026-12-21T09:10:00Z');
  await p.clock.install({time:t});await p.clock.pauseAt(new Date(t.getTime()+1000));
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  if(blockRivage)await p.route('**/rivage-*.glb',r=>r.abort());
  await p.goto('/');
  const tap=async (sel:string)=>{
    const l=p.locator(sel),b=await l.boundingBox();expect(b,sel).not.toBeNull();
    const q={x:b!.x+b!.width/2,y:b!.y+b!.height/2};
    expect(await l.evaluate((el,q)=>el.contains(document.elementFromPoint(q.x,q.y)),q),sel+' atteignable au toucher').toBe(true);
    await p.touchscreen.tap(q.x,q.y);
  };
  const bytes=()=>p.evaluate(k=>localStorage.getItem(k)!,key);
  const run=(ms:number)=>p.clock.runFor(ms);
  await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await run(16);
  await expect(p.locator('#scene')).toHaveAttribute('data-canot','blender');if(settleMs)await run(settleMs);await expect(p.locator('#scene')).toHaveAttribute('data-ponton','blender',{timeout:14000});
  return {c,p,cdp,tap,bytes,run,errors};
}
async function lisible(p:Page){
  const q=await p.locator('#hint').evaluate(el=>{
    const b=el.getBoundingClientRect(),overlaps=(r:DOMRect)=>
      Math.min(r.right,b.right)>Math.max(r.left,b.left)&&Math.min(r.bottom,b.bottom)>Math.max(r.top,b.top);
    return {inside:b.left>=0&&b.top>=0&&b.right<=innerWidth&&b.bottom<=innerHeight,
      clipped:el.scrollWidth>el.clientWidth+1,controls:['#map-open','#joystick','#gather','#pause'].filter(s=>{
        const e=document.querySelector<HTMLElement>(s)!;
        return e.checkVisibility()&&overlaps(e.getBoundingClientRect());
      })};
  });
  expect(q).toEqual({inside:true,clipped:false,controls:[]});
}

test('hors passe, l’atlas demeure lisible et le vrai détour rétablit le cap avant Accoster',async({browser},info)=>{
  test.slow(); // Ramer, freiner et accoster dans la scène WebGL tactile.
  const {c,p,cdp,tap,run,bytes,errors}=await ouvre(browser,fixture.state);
  const course:{x:number,z:number,time:number,action:string,around:boolean}[]=[];
  const photo=async(n:string)=>{
    const {writeFile}=await import('node:fs/promises');
    await writeFile(info.outputPath(n+'.png'),Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'));
  };
  try{
    const initial=restore(fixture.state)!;
    expect(initial.seed).toBe(233);expect(voyageStatus(initial)).toMatchObject({atSea:true,passage:'chenal',action:'none'});
    await photo('01-hors-passe');
    await expect(p.locator('#hint')).toHaveText(refusal,{timeout:1800});
    await expect(p.locator(arrow)).toHaveCount(0);
    await expect(p.locator('.world-marker')).toBeHidden();
    await expect(p.locator('#objective')).toContainText('chenal');
    await lisible(p);

    await tap('#map-open');
    await expect(p.locator('#map-panel')).toBeVisible();
    await expect(p.locator('#map-legend')).toContainText('Prochaine balise');
    await expect(p.locator('#map-legend')).toContainText('Chenal sous le vent');
    await expect(p.locator('#map-svg .chart-reef')).toHaveCount(1);
    await expect(p.locator('#map-svg .chart-buoy')).toHaveCount(1);
    await expect(p.locator('#map-svg [data-passage="chenal"]')).toHaveCount(1);
    const beforeMap=await bytes();await run(230);expect(await bytes()).toBe(beforeMap);
    await photo('02-atlas');await tap('#map-close');await run(165);
    await expect(p.locator('#hint')).toHaveText(refusal);
    await expect(p.locator(arrow)).toHaveCount(0);

    // Le banc choisit un bord à partir de l’atlas, mais n’agit qu’avec le manche du vrai jeu.
    let around=false,guideBack=false,docked=false;
    for(let i=0;i<52;i++){
      // Échap ouvre seulement une vraie sauvegarde intermédiaire pour lire la pose du banc.
      // La carte, la barre et l'accostage sont toujours de vrais gestes tactiles.
      await p.keyboard.press('Escape');await expect(p.locator('#resume')).toBeVisible({timeout:1200});
      const s=restore(await bytes())!;expect(s).toBeTruthy();
      const v=voyageStatus(s),b=boatPose(s);
      if(dist(fixture.marker,b)<=1.6)around=true;
      course.push({x:b.x,z:b.z,time:s.t,action:v.action,around});
      const goal=around?v.target:fixture.marker,gap=dist(goal,b);
      await p.keyboard.press('Escape');await expect(p.locator('#resume')).toBeHidden({timeout:1200});
      await run(147);
      if(v.action==='dock'&&around){
        await expect(p.locator('#gather')).toHaveAccessibleName('Accoster');
        await photo('04-accoster');await tap('#gather');await run(140);
        const landed=restore(await bytes())!;
        expect(atSea(landed)).toBe(false);expect(landed.region).toBe('home');
        expect(landed.passage).toBe(initial.passage);
        expect(landed.bag).toEqual(initial.bag);expect(landed.buildings).toEqual(initial.buildings);
        docked=true;break;
      }
      if(!guideBack&&v.action==='none'&&await p.locator(arrow).count()){
        await expect(p.locator('#hint')).toContainText(/Bouées bleues|Mouillage du Rivage/);
        await photo('03-cap-retrouve');guideBack=true;
      }
      const a=Math.atan2(goal.x-b.x,goal.z-b.z)-b.heading,theta=Math.atan2(Math.sin(a),Math.cos(a));
      const turn=Math.abs(theta)>.119?Math.sign(theta):0;
      const stopping=gap<9&&gap<1.6+b.speed*b.speed/(2*5.1),throttle=turn||stopping?0:1;
      const turns=Math.max(1,Math.min(11,Math.round(Math.abs(theta)/1.72/.048)));
      const rows=gap<2.1?6:gap<9?Math.max(3,Math.min(13,Math.floor((gap-1.3)/(b.speed+3.85)/.048))):
        Math.max(6,Math.min(40,Math.floor(gap/(b.speed+3.85)/.048)));
      if(turn||throttle){
        const j=(await p.locator('#joystick').boundingBox())!,rad=Math.max(22,Math.min(j.height,j.width)*.34);
        const x=j.x+j.width/2,y=j.y+j.height/2;
        await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
        await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-turn*rad,y:y-throttle*rad}]});
      }
      if(turn||throttle)await holdNativeTouch(()=>run(48*(turn?turns:rows)));else await run(48*(turn?turns:rows));
      if(turn||throttle)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await run(50);
    }
    expect(around&&guideBack&&docked,'le vrai détour retrouve un cap puis accoste').toBe(true);
    expect(errors).toEqual([]);
  }finally{
    const {writeFile}=await import('node:fs/promises');
    await writeFile(info.outputPath('trajectoire.json'),JSON.stringify(course,null,2));
    await c.close();
  }
});

test('hors passe sous pluie, le froid reste visible sans flèche traversant le récif',async({browser},info)=>{
  const s=restore(fixture.state)!;
  for(let i=0;i<60*120&&s.player.temp>32;i++)step(s,1/60,{x:0,z:0},false,{throttle:0,steer:0});
  expect(voyageStatus(s)).toMatchObject({atSea:true,action:'none'});
  expect(isWet(s.t)).toBe(true);expect(s.player.temp).toBeLessThanOrEqual(35);
  const {c,p,errors}=await ouvre(browser,serialize(s));
  try{
    await expect(p.locator('#hint')).toHaveText(coldWarning,{timeout:1800});
    await expect(p.locator(arrow)).toHaveCount(0);
    await expect(p.locator('#vitals')).toContainText('Chaleur');
    await lisible(p);
    await p.screenshot({path:info.outputPath('froid-hors-passe.png')});
    expect(errors).toEqual([]);
  }finally{await c.close();}
});

test('dans la vraie passe, le cap reste utile et Revenir au quai demeure prioritaire',async({browser})=>{
  const s=restore(fixture.normal)!;
  expect(voyageStatus(s)).toMatchObject({atSea:true,passage:'chenal',action:'return'});
  const {c,p,tap,run,bytes,errors}=await ouvre(browser,fixture.normal);
  try{
    await expect(p.locator('#hint')).toContainText('Bouées bleues');
    await expect(p.locator(arrow)).toHaveCount(1);
    await expect(p.locator('#hint')).not.toContainText('Récif');
    await expect(p.locator('#gather')).toHaveAccessibleName('Revenir au quai');
    await tap('#gather');await run(145);
    const returned=restore(await bytes())!;
    expect(returned.nav).toMatchObject({mode:'moored',dock:'shoal'});
    expect(errors).toEqual([]);
  }finally{await c.close();}
});

test('à portée de la vraie cale, l’avis de ralentir puis Accoster ne changent pas',async({browser})=>{
  const s=restore(fixture.normal)!;
  for(let i=0;i<60*60;i++){
    const v=voyageStatus(s),b=boatPose(s);
    if(v.action==='slow')break;
    const a=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading,turn=Math.atan2(Math.sin(a),Math.cos(a));
    step(s,1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,turn*2.9)),throttle:Math.abs(turn)>.58?0:1});
  }
  expect(voyageStatus(s)).toMatchObject({atSea:true,action:'slow',destination:'home'});
  const {c,p,tap,run,bytes,errors}=await ouvre(browser,serialize(s));
  try{
    await expect(p.locator('#hint')).toHaveText('Ralentis pour accoster');
    await expect(p.locator('#gather')).toBeDisabled();
    await run(710);
    await expect(p.locator('#gather')).toHaveAccessibleName('Accoster');
    await tap('#gather');await run(145);
    expect(restore(await bytes())!.nav).toMatchObject({mode:'moored',dock:'home'});
    expect(errors).toEqual([]);
  }finally{await c.close();}
});

for(const viewport of [{width:320,height:480},{width:844,height:390}])test(`Récif et fenêtres maritimes Blender sans réseau commun ${viewport.width}`,async({browser},info)=>{
 const {c,p,tap,run,bytes,errors}=await ouvre(browser,fixture.state,true,viewport);
 try{
  await expect(p.locator('#scene')).toHaveAttribute('data-rivage','secours');
  await expect(p.locator('#scene')).toHaveAttribute('data-amers-rivage','blender');
  await expect(p.locator('#scene')).toHaveAttribute('data-amers-optiques-triangles','380');
  await expect(p.locator('#hint')).toHaveText(refusal);
  await expect(p.locator(arrow)).toHaveCount(0);
  await expect(p.locator('.world-marker')).toBeHidden();
  await p.screenshot({path:info.outputPath('recif-blender-premier-rendu.png')});
  await tap('#map-open');await expect(p.locator('#map-svg .chart-reef')).toHaveCount(1);
  const before=await bytes();await run(250);expect(await bytes()).toBe(before);
  await tap('#map-close');await run(165);
  await expect(p.locator('#hint')).toHaveText(refusal);
  await expect(p.locator(arrow)).toHaveCount(0);
  await expect(p.locator('#scene')).toHaveAttribute('data-amers-rivage','blender');
  await expect(p.locator('#scene')).toHaveAttribute('data-amers-optiques-triangles','380');
  expect(restore(await bytes())!.bag).toEqual(restore(fixture.state)!.bag);
  expect(errors).toEqual([]);
 }finally{await c.close();}
});

import {fastReturnToOrigin} from './audit-155-return-fixture.ts';
for(const [origin,viewport] of [['home',{width:320,height:568}],['shoal',{width:844,height:390}]] as const)test('annuler un départ trop vite : avis de ralentir puis vrai retour au quai '+origin,async({browser})=>{
 const s=fastReturnToOrigin(42,origin),raw=serialize(s);
 const {c,p,tap,run,bytes,errors}=await ouvre(browser,raw,false,viewport,0);
 try{
  await expect(p.locator('#hint')).toHaveText('Ralentis pour accoster');await expect(p.locator('#gather')).toBeDisabled();
  await lisible(p);await run(710);
  await expect(p.locator('#gather')).toHaveAccessibleName('Revenir au quai');await expect(p.locator('#gather')).toBeEnabled();
  await tap('#gather');await run(145);const r=restore(await bytes())!;
  expect(r.nav).toMatchObject({mode:'moored',dock:origin});expect(r.region).toBe(origin);
  expect(r.bag).toEqual(s.bag);expect(r.died).toBe(s.died);expect(errors).toEqual([]);
 }finally{await c.close();}
});
