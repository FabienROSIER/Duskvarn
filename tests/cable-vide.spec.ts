import {contrepoidsDescendantAuQuai} from './cale-contrepoids-fixture.ts';
import {avancer,marcher} from './premiere-nuit-fixture.ts';
import {chargeBeforeReceiver} from './cable-source-fixture.ts';
import {expect,test,type BrowserContext} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import {assemble,gather,useCarrelet,newWorld,restore,serialize,stock,useCable,worldCableRoute,worldCableStatus,worldCarreletStatus} from '../src/world.ts';
import {waitInPlace} from './stationary-clock.ts';
const key='duskvarn-v1-1';
const portrait={viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'} as const;

function shore(){
  const s=newWorld(233);
  Object.assign(s,{t:1040,region:'shoal',axe:true,dawn:true,shoalVisited:true,nav:{version:1,dock:'shoal',mode:'moored'}});
  s.visits.ruins=true;
  return s;
}
async function boot(c:BrowserContext,source:string){
  const p=await c.newPage(),clock=new Date('2026-12-20T01:51:00Z');
  await p.clock.install({time:clock});await p.clock.pauseAt(new Date(clock.getTime()+1000));
  await p.addInitScript(({key,source})=>{if(!localStorage.getItem(key))localStorage.setItem(key,source);},{key,source});
  await p.goto('/');
  const input=await c.newCDPSession(p);
  const touch=async(x:number,y:number)=>input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  const release=async()=>input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  const tap=async(sel:string)=>{
    const b=(await p.locator(sel).boundingBox())!;
    await touch(b.x+b.width/2,b.y+b.height/2);await release();
  };
  const raw=()=>p.evaluate(k=>localStorage.getItem(k)!,key);
  const capture=async(path:string)=>{const {data}=await input.send('Page.captureScreenshot',{format:'png'});await writeFile(path,Buffer.from(data,'base64'));};
  await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await p.clock.runFor(190);await expect(p.locator('#scene')).toHaveAttribute('data-ponton','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-stations-cable','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-bac-cable','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-tether-cable','blender',{timeout:14000});
  return {p,touch,release,tap,raw,capture};
}

test('quatre vraies récoltes : plus de réparation à vide à la réserve ni à la cale',async({browser},info)=>{
  test.setTimeout(75_000);
  const c=await browser.newContext(portrait);
  try{
    const s=shore();
    Object.assign(s.player,{x:167.29400000000624,z:6.171548408865929,a:Math.PI/2});
    const {p,touch,release,tap,raw,capture}=await boot(c,serialize(s));
    await expect(p.locator('#gather span')).toHaveText('Ramasser');
    for(let i=0;i<3;i++){await tap('#gather');await p.clock.runFor(190);}
    expect(restore(await raw())!.shoal.nodes[0].left).toBe(1);
    await expect(p.locator('#cable-rig')).toBeVisible();
    await tap('#gather');await p.clock.runFor(190);
    const mined=restore(await raw())!;
    expect(mined.bag.pierre).toBe(4);expect(mined.shoal.nodes[0].left).toBe(0);
    expect(mined.shoalReserveSeen).toBe(true);expect(mined.cable).toBeUndefined();

    await expect(p.locator('#objective')).toHaveText('Goulet noir · exploration libre');
    await capture(info.outputPath('00-reserve-vide.png'));
    await expect(p.locator('#cable-panel')).toBeHidden({timeout:2600});

    const stick=(await p.locator('#joystick').boundingBox())!;
    await touch(stick.x+stick.width/2-29,stick.y+stick.height/2);await p.clock.runFor(7250);await release();
    await p.clock.runFor(170);
    await expect(p.locator('#gather span')).toHaveText('Rembarquer');
    await capture(info.outputPath('01-cale-vide.png'));
    await expect(p.locator('#cable-panel')).toBeHidden({timeout:2600});

    await tap('#pause');
    const before=await raw(),paused=restore(before)!;
    expect(worldCableStatus(paused)).toMatchObject({station:'receiver',reserve:0,installed:false});
    await p.reload();expect(await raw()).toBe(before);
    await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await p.clock.runFor(190);await expect(p.locator('#scene')).toHaveAttribute('data-ponton','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-stations-cable','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-bac-cable','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-tether-cable','blender',{timeout:14000});
    await expect(p.locator('#cable-panel')).toBeHidden();
    await expect(p.locator('#gather span')).toHaveText('Rembarquer');
  }finally{await c.close();}
});

for(const count of [0,1,4])test('reprise sans indicateur de découverte : '+count+' pierre(s) à la réserve',async({browser})=>{
  const c=await browser.newContext(portrait);
  try{
    const s=shore();Object.assign(s.player,s.shoal.reserve);
    for(let i=0;i<4-count;i++)expect(gather(s).ok).toBe(true);
    Object.assign(s.player,s.chart.docks.shoal.land);
    // Carnet v2 ancien : le vrai delta peut exister sans l’indicateur de découverte ajouté plus tard.
    const raw=serialize(s);
    expect(JSON.parse(raw).voyage.reserveSeen).toBeUndefined();
    const {p,tap,raw:read}=await boot(c,raw);
    if(count===0||count===4)await expect(p.locator('#cable-panel')).toBeHidden({timeout:2500});
    else{
      await expect(p.locator('#cable-panel')).toBeVisible();
      await expect(p.locator('#cable-status')).toHaveText('Bac hors service · départ près de la réserve haute.');
    }
    const beforeMap=restore(await read())!;
    expect(beforeMap.shoal.nodes[0].left).toBe(count);
    expect(beforeMap.shoalReserveSeen).toBeUndefined();
    if(count===4){
      await tap('#map-open');
      await expect(p.locator('#map-svg')).toHaveAttribute('data-view','shoal');
      await expect(p.locator('#map-svg [data-repere="basalte"]')).toHaveCount(0);
      expect(restore(await read())!.shoalReserveSeen).toBeUndefined();
    }
  }finally{await c.close();}
});

test('la réserve peut être à zéro et le bac chargé reste manœuvrable à la cale',async({browser})=>{
  const c=await browser.newContext(portrait);
  try{
    const s=shore();Object.assign(s.player,worldCableRoute(s).source);
    expect(useCable(s,{kind:'rig'}).ok).toBe(true);
    Object.assign(s.player,s.chart.docks.shoal.land);chargeBeforeReceiver(s,4);
    const {p,tap,raw}=await boot(c,serialize(s));
    await expect(p.locator('#cable-all')).toBeHidden();await p.clock.runFor(190);
    const sent=restore(await raw())!;
    expect(sent.shoal.nodes[0].left).toBe(0);
    expect(sent.cable).toMatchObject({phase:'descente',load:4});
    await expect(p.locator('#cable-panel')).toBeVisible();
    await expect(p.locator('#cable-brake')).toBeVisible();
    await expect(p.locator('#cable-status')).toContainText('descend avec 4 pierres');
    await tap('#cable-brake');await p.clock.runFor(190);
    await expect(p.locator('#cable-resume')).toBeVisible();
    await expect(p.locator('#cable-status')).toContainText('4 pierres à bord');
    await tap('#cable-resume');await p.clock.runFor(8200);
    await expect(p.locator('#cable-collect')).toBeVisible();
    await expect(p.locator('#cable-status')).toContainText('4 pierres à récupérer');
    await tap('#cable-collect');await p.clock.runFor(190);
    expect(restore(await raw())!.bag.pierre).toBe(4);
    await expect(p.locator('#cable-collect')).toBeHidden();
  }finally{await c.close();}
});

for(const viewport of [{width:320,height:480},{width:640,height:360}]){
  test('après le retour du dernier bac vide, la cale libère la palette à '+viewport.width+'×'+viewport.height,async({browser},info)=>{
    test.slow();
    const c=await browser.newContext({...portrait,viewport});
    try{
      const s=shore(),route=worldCableRoute(s);
      Object.assign(s.player,route.source);expect(useCable(s,{kind:'rig'}).ok).toBe(true);
      Object.assign(s.player,s.chart.docks.shoal.land);chargeBeforeReceiver(s,4);
      const {p,tap,raw,capture}=await boot(c,serialize(s));
      const panel=p.locator('#cable-panel'),camera=p.getByRole('navigation',{name:'Caméra'}),controls=p.locator('#gather');
      await expect(p.locator('#cable-all')).toBeHidden();await p.clock.runFor(190);
      expect(restore(await raw())!.cable).toMatchObject({phase:'descente',load:4});
      await expect(p.locator('#cable-brake')).toBeVisible();
      await tap('#cable-brake');await p.clock.runFor(190);
      await expect(p.locator('#cable-resume')).toBeVisible();
      await tap('#cable-resume');await waitInPlace(p,Math.ceil(route.downSeconds*1000)+800);
      await expect(p.locator('#cable-collect')).toBeVisible();
      await tap('#cable-collect');await p.clock.runFor(220);
      await expect(panel).toBeVisible();
      await expect(p.locator('#cable-status')).toContainText('remonte à vide');
      if(viewport.width===640)await expect(camera).toBeHidden();
      await waitInPlace(p,Math.ceil(route.returnSeconds*1000)+800);
      const read=async()=>restore(await p.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));return localStorage.getItem(k)!;},key))!;
      const done=await read();
      expect(done.bag.pierre).toBe(4);
      expect(worldCableStatus(done)).toMatchObject({station:'receiver',phase:'pret',reserve:0,auQuai:0,actions:[]});
      await expect(controls).toHaveAccessibleName(/Rembarquer/);
      await capture(info.outputPath('dernier-bac-vide.png'));
      await expect(panel).toBeHidden({timeout:1500});
      await expect(camera).toBeVisible();
      const last=await raw();
      await p.reload();expect(await raw()).toBe(last);
      await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await p.clock.runFor(200);await expect(p.locator('#scene')).toHaveAttribute('data-ponton','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-stations-cable','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-bac-cable','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-tether-cable','blender',{timeout:14000});
      await expect(panel).toBeHidden({timeout:1500});
      await expect(controls).toHaveAccessibleName(/Rembarquer/);
      const again=await read();expect(again.bag).toEqual(done.bag);expect(again.cable).toEqual(done.cable);
    }finally{await c.close();}
  });
}

test('le bac sans pierres se réaffiche pour le contrepoids et prend une seule corde',async({browser})=>{
  const c=await browser.newContext({...portrait,viewport:{width:320,height:480}});
  try{
    const s=shore(),route=worldCableRoute(s);
    Object.assign(s.player,route.source);expect(useCable(s,{kind:'rig'}).ok).toBe(true);
    Object.assign(s.player,s.shoal.reserve);
    for(let i=0;i<4;i++)expect(gather(s).ok).toBe(true);
    expect(s.shoal.reserve.left).toBe(0);
    s.bag.fibre=2;expect(assemble(s,'corde').ok).toBe(true);
    const {block}=worldCarreletStatus(s)!.site;
    // À portée du bloc et du poste haut : la prise, puis la sangle passent par les vraies commandes.
    Object.assign(s.player,{x:(block.x+route.source.x)/2,z:(block.z+route.source.z)/2});
    const {p,tap,raw}=await boot(c,serialize(s));
    const heavy=p.locator('#cable-heavy'),panel=p.locator('#cable-panel');
    await expect(panel).toBeHidden();
    await expect(p.locator('#gather')).toHaveAccessibleName('Soulever le contrepoids du carrelet');
    await expect(p.locator('#gather')).toBeEnabled();await tap('#gather');await p.clock.runFor(190);
    expect(restore(await raw())!.carrelet?.state.block.place).toBe('held');
    await expect(panel).toBeVisible();
    await expect(heavy).toBeVisible();
    await expect(heavy).toHaveText('Sangler · 1 corde');
    await tap('#cable-heavy');await p.clock.runFor(190);
    const sent=restore(await raw())!;
    expect(sent.carrelet?.state.block.place).toBe('descending');
    expect(sent.bag.pierre).toBe(4);expect(stock(sent).corde).toBe(0);
    await expect(p.locator('#cable-status')).toHaveText('Le contrepoids descend.');
    await expect(heavy).toBeHidden();
  }finally{await c.close();}
});

for(const viewport of [{width:320,height:568},{width:844,height:390}]){
  test('le frein du contrepoids reste compréhensible après reprise '+viewport.width+'×'+viewport.height,async({browser})=>{
    const c=await browser.newContext({...portrait,viewport});
    try{
      const s=contrepoidsDescendantAuQuai(),route=worldCableRoute(s);
      expect(useCarrelet(s,'brake').ok).toBe(true);
      const {p,tap,raw}=await boot(c,serialize(s));
      await expect(p.locator('#scene')).toHaveAttribute('data-contrepoids-modele','blender',{timeout:14000});
      const heavy=p.locator('#cable-heavy'),obj=p.locator('#objective');
      await expect(obj).toHaveText('Carrelet · desserre le frein');
      await expect(p.locator('#hint')).toContainText('Manivelle');
      await expect(p.locator('#cable-status')).toHaveText('Contrepoids au frein.');
      await expect(heavy).toHaveText('Desserrer le frein');await expect(heavy).toBeEnabled();
      await waitInPlace(p,1500);
      expect(restore(await raw())!.carrelet?.state.block).toEqual(s.carrelet?.state.block);
      await tap('#cable-heavy');await waitInPlace(p,Math.ceil(route.downSeconds*1000)+600);
      await expect(obj).toHaveText('Carrelet · récupère le contrepoids au quai');
      await expect(heavy).toHaveText('Soulever le contrepoids');
      await tap('#cable-heavy');await p.clock.runFor(190);
      const after=restore(await raw())!;expect(after.carrelet?.state.block.place).toBe('held');
      expect(after.bag).toEqual(s.bag);expect(stock(after).corde).toBe(stock(s).corde);
    }finally{await c.close();}
  });
}

test('le bac vide du contrepoids reste au frein, sans prétendre remonter',async({browser})=>{
  const c=await browser.newContext({...portrait,viewport:{width:844,height:390}});
  try{
    const s=contrepoidsDescendantAuQuai(),route=worldCableRoute(s);
    avancer(s,route.downSeconds);expect(useCarrelet(s,'lift').ok).toBe(true);expect(useCarrelet(s,'brake').ok).toBe(true);
    marcher(s,worldCarreletStatus(s)!.site.lever,1.3);expect(useCarrelet(s,'install').ok).toBe(true);
    marcher(s,route.receiver,1.6);
    const {p,tap,raw}=await boot(c,serialize(s));
    await expect(p.locator('#scene')).toHaveAttribute('data-contrepoids-modele','blender',{timeout:14000});
    const heavy=p.locator('#cable-heavy'),obj=p.locator('#objective');
    await expect(obj).toHaveText('Goulet noir · desserre le frein à la cale');
    await expect(p.locator('#cable-status')).toHaveText('Bac vide au frein.');
    await expect(heavy).toHaveText('Desserrer le frein');await expect(heavy).toBeEnabled();
    await tap('#cable-heavy');await p.clock.runFor(190);
    await expect(p.locator('#cable-status')).toHaveText('Le bac remonte à vide.');
    await waitInPlace(p,Math.ceil(route.returnSeconds*1000)+800);
    await expect(heavy).toBeHidden();
    const after=restore(await p.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));return localStorage.getItem(k)!;},key))!;
    expect(worldCarreletStatus(after)?.ownsCable).toBe(false);expect(after.bag).toEqual(s.bag);expect(stock(after).corde).toBe(stock(s).corde);
  }finally{await c.close();}
});
