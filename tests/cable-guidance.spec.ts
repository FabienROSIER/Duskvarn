import {expect,test} from '@playwright/test';
import {newWorld,serialize,useCable,worldCableRoute} from '../src/world.ts';

test('le portrait laisse aller du ponton à la réserve et la révèle seulement à proximité',async({browser},info)=>{
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  try {
    const p=await c.newPage(),s=newWorld(42);
    s.t=1030;s.dawn=true;s.axe=true;s.visits.ruins=true;
    s.region='shoal';s.shoalVisited=true;s.nav={version:1,dock:'shoal',mode:'moored'};
    Object.assign(s.player,s.chart.docks.shoal.land);
    await p.addInitScript(raw=>{if(!localStorage.getItem('duskvarn-v1-1'))localStorage.setItem('duskvarn-v1-1',raw);},serialize(s));
    await p.goto('/');await p.locator('#continue').tap();
    const hint=p.locator('#hint');
    await expect(hint.locator('svg')).toHaveCount(0);
    await expect(p.locator('#objective')).toHaveText('Goulet noir · exploration libre');
    await expect(p.locator('#gather')).toHaveAccessibleName('Rembarquer vers le premier rivage');
    await p.locator('#map-open').tap();
    await expect(p.locator('#map-legend')).not.toContainText('Réserve de basalte');
    await p.locator('#map-close').tap();
    await p.screenshot({path:info.outputPath('01-ponton-sans-cap-impose.png')});
    const box=(await p.locator('#joystick').boundingBox())!,x=box.x+box.width/2,y=box.y+box.height/2;
    const touch=await c.newCDPSession(p);
    await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
    await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+Math.min(31,box.width*.36),y,id:1}]});
    try{
      await expect(hint).toContainText('Réserve haute · à portée',{timeout:22000});
      await p.screenshot({path:info.outputPath('02-reserve-visible-a-portee.png')});
    }finally{await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
    await p.locator('#map-open').tap();
    await expect(p.locator('#map-legend')).toContainText('Réserve de basalte');
    await expect(p.locator('#inventory')).toContainText('Pierre 0');

  } finally {await c.close();}
});

test('en portrait, le cap suit l’envoi puis le retrait réel du bac',async({browser})=>{
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  try {
    const p=await c.newPage(),s=newWorld(42);
    s.t=1030;s.dawn=true;s.axe=true;s.visits.ruins=true;
    s.region='shoal';s.shoalVisited=true;s.nav={version:1,dock:'shoal',mode:'moored'};
    const route=worldCableRoute(s);
    Object.assign(s.player,route.source);expect(useCable(s,{kind:'rig'}).ok).toBe(true);
    Object.assign(s.player,route.receiver);
    await p.addInitScript(raw=>{if(!localStorage.getItem('duskvarn-v1-1'))localStorage.setItem('duskvarn-v1-1',raw);},serialize(s));
    await p.goto('/');await p.locator('#continue').tap();
    const objective=p.locator('#objective'), hint=p.locator('#hint');
    await expect(objective).toHaveText('Goulet noir · exploration libre');
    await expect(hint.locator('svg')).toHaveCount(0);
    await expect(p.locator('#cable-one')).toHaveText('Envoyer 1 · laisser 3 en haut');
    await p.locator('#cable-one').tap();
    await expect(objective).toContainText('le bac descend');
    await expect(hint).toContainText('Réception du bac · à portée');

    await expect(p.locator('#cable-collect')).toBeVisible({timeout:26000});
    await expect(objective).toContainText('récupère la charge');
    await expect(hint).toContainText('Bac chargé · à portée');
    await expect(p.locator('#inventory')).toContainText('Pierre 0');
    await p.locator('#cable-collect').tap();
    await expect(p.locator('#inventory')).toContainText('Pierre 1');
    await expect(objective).toHaveText('Goulet noir · exploration libre');
  } finally {await c.close();}
});
