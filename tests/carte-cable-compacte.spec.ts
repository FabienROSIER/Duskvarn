import {expect,test,type Browser,type Locator,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {restore,worldCableRoute} from '../src/world.ts';
import {waitInPlace} from './stationary-clock.ts';

const raw=readFileSync(new URL('./fixtures/carte-cable-compacte.v5.json',import.meta.url),'utf8');
const key='duskvarn-v1-1';
const chartName='Ouvrir la carte du rivage';

async function boot(browser:Browser,viewport:{width:number;height:number}){
  const c=await browser.newContext({hasTouch:true,isMobile:true,viewport,reducedMotion:'reduce'});
  const p=await c.newPage(),time=new Date('2026-12-21T15:00:00Z');
  await p.clock.install({time});await p.clock.pauseAt(new Date(time.getTime()+1000));
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  await p.goto('/');
  await p.locator('#continue').tap();
  await p.clock.runFor(270);await expect(p.locator('#scene')).toHaveAttribute('data-stations-cable','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-bac-cable','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-tether-cable','blender',{timeout:14000});
  await expect(p.locator('#cable-collect')).toBeVisible();
  return {c,p};
}

const bytes=(p:Page)=>p.evaluate(key=>{
  window.dispatchEvent(new Event('pagehide'));
  return [localStorage.getItem(key)!,localStorage.getItem(key+'-backup')];
},key);
function read(pair:Awaited<ReturnType<typeof bytes>>){return restore(pair[0])!;}

async function hitRect(button:Locator){
  await expect(button).toBeVisible();
  return button.evaluate(el=>{
    const {x,y,width,height}=el.getBoundingClientRect();
    return {x,y,width,height,hit:el.contains(document.elementFromPoint(x+width/2,y+height/2))};
  });
}
async function apart(a:Locator,b:Locator){
  const [u,v]=await Promise.all([hitRect(a),hitRect(b)]);
  for(const r of [u,v]){expect(r.width).toBeGreaterThanOrEqual(44);expect(r.height).toBeGreaterThanOrEqual(44);expect(r.hit).toBe(true);}
  const commonX=Math.min(u.x+u.width,v.x+v.width)-Math.max(u.x,v.x);
  const commonY=Math.min(u.y+u.height,v.y+v.height)-Math.max(u.y,v.y);
  expect(commonX<=0||commonY<=0,JSON.stringify({u,v})).toBe(true);
}
async function relay(p:Page,hasCargo:boolean){
  await expect(p.locator('#map-panel')).toBeVisible();
  await p.locator('#map-home').tap();
  await expect(p.locator('#map-legend')).toContainText('Atelier du Rivage');
  await p.locator('#map-view').tap();
  await p.locator('#map-relays summary').tap();
  const row=p.locator('[data-relay=shoal]');
  await expect(row).toContainText('Réserve de basalte épuisée');
  if(hasCargo)await expect(row).toContainText('Bac à la cale : 4 pierres');
  else await expect(row).not.toContainText('Bac à la cale');
}

for(const viewport of [{width:710,height:450},{width:640,height:360},{width:568,height:320}]){
  test('la Carte ouvre le relais sans recouvrir le retrait ni le frein à '+viewport.width+'×'+viewport.height,async({browser})=>{
    test.slow();
    const {c,p}=await boot(browser,viewport);
    try{
      const map=p.getByRole('button',{name:chartName}),collect=p.locator('#cable-collect'),brake=p.locator('#cable-brake');
      await expect(p.getByRole('navigation',{name:'Caméra'})).toBeHidden();
      await expect(map,'une Carte volontaire reste tactile pendant la réception').toHaveCount(1,{timeout:3500});
      for(const take of [collect,p.locator('#gather'),p.locator('#joystick')])await apart(map,take);
      const before=await bytes(p);
      await map.tap();
      await relay(p,true);
      await p.locator('#map-close').tap();
      await expect(map).toBeFocused();
      expect(await bytes(p)).toEqual(before);
      await p.keyboard.press('Tab');
      await expect(collect).toBeFocused();
      await p.keyboard.press('m');
      await expect(p.locator('#map-close')).toBeFocused();
      await p.keyboard.press('Escape');
      await expect(collect).toBeFocused();
      await p.keyboard.press('Enter');
      await p.clock.runFor(240);
      const took=read(await bytes(p)),start=read(before);
      expect(took.bag).toEqual({...start.bag,pierre:4});
      expect(took.nav).toEqual(start.nav);expect(took.choice).toBe(start.choice);
      expect(took.cable).toMatchObject({phase:'retour',braked:false});
      await apart(map,brake);
      const returning=await bytes(p);
      await map.tap();await relay(p,false);await p.locator('#map-close').tap();
      await expect(map).toBeFocused();
      expect(await bytes(p)).toEqual(returning);
      if(viewport.width===640){
        await waitInPlace(p,Math.ceil(worldCableRoute(took).returnSeconds*1000)+950);
        await expect(p.getByRole('navigation',{name:'Caméra'})).toBeVisible();
        await expect(p.locator('#map-open')).toBeVisible();await expect(map).toHaveCount(1);
        const out=read(await bytes(p));expect(out.bag.pierre).toBe(4);expect(out.cable?.phase).toBe('pret');
      }
    }finally{await c.close();}
  });
}

test('la touche M depuis le retrait rend le point à cette action',async({browser})=>{
  const {c,p}=await boot(browser,{width:640,height:360});
  try{
    const collect=p.locator('#cable-collect');
    for(let i=0;i<40&&!await collect.evaluate(el=>document.activeElement===el);i++)await p.keyboard.press('Tab');
    await expect(collect).toBeFocused();
    const before=await bytes(p);
    await p.keyboard.press('m');await relay(p,true);
    await p.keyboard.press('Escape');
    await expect(collect).toBeFocused({timeout:3500});
    expect(await bytes(p)).toEqual(before);
  }finally{await c.close();}
});

test('la Carte native reste la seule en dehors du seuil compact',async({browser})=>{
  const {c,p}=await boot(browser,{width:844,height:390});
  try{
    for(const viewport of [{width:844,height:390},{width:711,height:450},{width:710,height:451},{width:320,height:480}]){
      await p.setViewportSize(viewport);
      await expect(p.getByRole('button',{name:chartName})).toHaveCount(1);
      const native=p.locator('#map-open');
      await expect(native).toBeVisible();
      const bounds=await hitRect(native);
      expect(bounds.hit).toBe(true);
    }
    await p.locator('#map-open').tap();await p.locator('#map-close').tap();await expect(p.locator('#map-open')).toBeFocused();
  }finally{await c.close();}
});

for(const viewport of [{width:640,height:360},{width:844,height:390}]){
  test('Espace ouvre la Carte ciblée sans frapper et active le vrai retrait à '+viewport.width+'×'+viewport.height,async({browser})=>{
    const {c,p}=await boot(browser,viewport);
    try{
      const map=p.getByRole('button',{name:chartName}),collect=p.locator('#cable-collect');
      const avant=await bytes(p);
      await map.focus();await p.keyboard.press('Space');
      await expect(p.locator('#map-close')).toBeFocused();
      await relay(p,true);
      await p.keyboard.press('Escape');await expect(map).toBeFocused();
      expect(await bytes(p)).toEqual(avant);
      await collect.focus();await p.keyboard.press('Space');await p.clock.runFor(250);
      const old=read(avant),now=read(await bytes(p));
      expect(now.bag).toEqual({...old.bag,pierre:old.bag.pierre+4});
      expect(now.cable?.phase).toBe('retour');
      expect(now.nav).toEqual(old.nav);expect(now.player.stamina).toBe(old.player.stamina);
    }finally{await c.close();}
  });
}

test('Espace sur le retrait active le bac même sans consulter la Carte',async({browser})=>{
  const {c,p}=await boot(browser,{width:640,height:360});
  try{
    const before=read(await bytes(p));
    await p.locator('#cable-collect').focus();
    await p.keyboard.press('Space');await p.clock.runFor(250);
    const after=read(await bytes(p));
    expect(after.cable?.phase).toBe('retour');
    expect(after.bag.pierre).toBe(before.bag.pierre+4);
    expect(after.nav).toEqual(before.nav);
  }finally{await c.close();}
});
