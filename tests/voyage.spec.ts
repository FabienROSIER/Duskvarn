import {expect,test,type Page} from '@playwright/test';
import {act,atSea,boatPose,dist,newWorld,restore,serialize,step,type State} from '../src/world.ts';
const key='duskvarn-v1-1';
function ready(seed:number){
 const s=newWorld(seed);
 Object.assign(s.player,s.rack);
 s.t=1510;s.axe=true;s.dawn=true;s.visits.ruins=true;
 return s;
}
async function fixture(p:Page,s:State){
 await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 await p.goto('/');
 await p.locator('#continue').click();
}
const read=async(p:Page)=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
test('canot visible et pilotable au clavier, reprise exacte en mer',async({browser},info)=>{
 test.setTimeout(75_000);
 const ctx=await browser.newContext({viewport:{width:1366,height:768}});
 let p=await ctx.newPage();const errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));
 await fixture(p,ready(42));
 await expect(p.locator('#voyage-bar')).toBeVisible();
 await expect(p.locator('#gather')).toHaveAccessibleName('Embarquer vers l’autre rive');
 await p.getByRole('button',{name:'Chenal',exact:true}).click();
 await expect(p.getByRole('button',{name:'Chenal',exact:true})).toHaveAttribute('aria-pressed','true');
 await p.locator('#gather').click();
 await expect(p.locator('#objective')).toContainText('En mer');
 const first=await read(p);
 expect(atSea(first)).toBe(true);
 await expect(p.locator('#hint')).toContainText('ramer');
 await expect(p.locator('#gather')).toHaveAccessibleName('Revenir au quai');
 await expect(p.locator('#craft')).toBeHidden();
 await p.keyboard.down('ArrowLeft');await p.waitForTimeout(540);await p.keyboard.up('ArrowLeft');
 await p.locator('#pause').click();
 const left=await read(p);
 const delta=boatPose(left).heading-boatPose(first).heading;
 expect(Math.atan2(Math.sin(delta),Math.cos(delta))).toBeGreaterThan(.1);
 await p.locator('#resume').click();
 await p.keyboard.down('ArrowRight');await p.waitForTimeout(540);await p.keyboard.up('ArrowRight');
 await p.locator('#pause').click();
 const right=await read(p),back=boatPose(right).heading-boatPose(left).heading;
 expect(Math.atan2(Math.sin(back),Math.cos(back))).toBeLessThan(-.1);
 await p.locator('#resume').click();
 await p.keyboard.down('w');await p.waitForTimeout(1400);await p.keyboard.up('w');
 await p.locator('#pause').click();
 const saved=await read(p);
 expect(dist(boatPose(saved),boatPose(first))).toBeGreaterThan(.45);
 await p.locator('#resume').click();
 await p.screenshot({path:info.outputPath('large-bureau.png')});
 await p.locator('#pause').click();
 const before=await read(p);
 await p.close();p=await ctx.newPage();await p.goto('/');
 expect(serialize(await read(p))).toBe(serialize(before));
 await p.locator('#continue').click();
 await expect(p.locator('#objective')).toContainText('En mer');
 await expect(p.locator('#build')).toBeDisabled();
 expect(errors).toEqual([]);
 await ctx.close();
});
function nearShoal(){
 const s=ready(233);
 act(s);
 for(const point of [...s.chart.routes.large,s.chart.docks.shoal.berth]){
  for(let i=0;i<1400;i++){
   const boat=boatPose(s),gap=dist(boat,point);
   if(gap<1.6&&Math.abs(boat.speed)<.48)break;
   const d=Math.atan2(point.x-boat.x,point.z-boat.z)-boat.heading;
   const angle=Math.atan2(Math.sin(d),Math.cos(d));
   const th=Math.abs(angle)>.63||gap<1.4?0:gap<6?.47:1;
   step(s,1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,angle*2.9)),throttle:th});
  }
 }
 return s;
}
test('sur le canot les bouées bleues mènent dans un vrai abri, pas une promesse du bouton',async({browser},info)=>{
  const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  try{
    const p=await ctx.newPage(),s=ready(42);
    s.t=1550;s.passage='chenal';
    const target=s.chart.routes.chenal[1];
    const x=target.x,z=target.z;
    s.nav={version:1,mode:'sailing',lastDock:'home',x,z,heading:Math.PI/2,speed:0};
    Object.assign(s.player,{x,z,a:Math.PI/2});
    const raw=serialize(s);
    expect(restore(raw)).not.toBeNull();
    await fixture(p,s);
    await expect(p.locator('#voyage-info')).toContainText('Chenal · Abri du récif');
    await expect(p.locator('#hint')).toContainText('Bouées bleues');
    await expect(p.locator('#route-picks')).toBeHidden();
    await expect(p.locator('#voyage-estimate')).toBeHidden();
    await p.screenshot({path:info.outputPath('chenal-au-revers-paysage.png')});
  }finally{await ctx.close();}
});

test('accostage et retour réellement actionnables sur écran tactile',async({browser},info)=>{
 const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
 const p=await ctx.newPage(),s=nearShoal();
 s.player.temp=24;
 await fixture(p,s);
 await expect(p.locator('#hint')).toContainText('Accoster');
 await expect(p.locator('#hint')).toContainText('Froid : vise le mouillage');
 await p.locator('#gather').tap();
 expect((await read(p)).region).toBe('shoal');
 await expect(p.locator('#objective')).toContainText('Goulet noir');
 await expect(p.locator('#hint')).toContainText('cherche un abri et un feu');
 await expect(p.locator('#build')).toBeEnabled();
 await expect(p.locator('#gather span')).toHaveText('Rembarquer');
 await expect(p.locator('#gather')).toHaveAccessibleName('Rembarquer vers le premier rivage');
 await p.screenshot({path:info.outputPath('goulet-noir-paysage.png')});
 await p.locator('#gather').tap();
 const now=await read(p);
 expect(atSea(now)).toBe(true);expect(now.region).toBe('shoal');
 await expect(p.locator('#hint')).toContainText('Manche vers le haut');
 const before=boatPose(now);
 const box=(await p.locator('#joystick').boundingBox())!;
 const x=box.x+box.width/2,y=box.y+box.height/2-26;
 const cdp=await ctx.newCDPSession(p);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
 await p.waitForTimeout(1350);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await p.locator('#pause').tap();
 expect(dist(before,boatPose(await read(p)))).toBeGreaterThan(.4);
 await ctx.close();
});

test('portrait étroit : la barre ne déclenche pas le bouton de retour situé à droite',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
 const p=await ctx.newPage();await fixture(p,ready(42));
 const embark=p.locator('#gather');
 await expect(embark.locator('span')).toHaveText('Embarquer');
 await expect(embark).toHaveAccessibleName('Embarquer vers l’autre rive');
 const beforeSteering=(await p.locator('#joystick').boundingBox())!;
 const embarkBox=(await embark.boundingBox())!;
 expect(embarkBox.x).toBeGreaterThan(beforeSteering.x+beforeSteering.width);
 await embark.tap();
 await expect(p.locator('#gather')).toHaveAccessibleName('Revenir au quai');
 await expect(p.locator('#hint')).toContainText('Manche vers le haut');
 const box=(await p.locator('#joystick').boundingBox())!;
 const button=(await p.locator('#gather').boundingBox())!;
 expect(button.x).toBeGreaterThan(box.x+box.width+6);
 const x=box.x+box.width/2+27,y=box.y+box.height/2;
 expect(await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.closest('#joystick')?.id,{x,y})).toBe('joystick');
 const before=boatPose(await read(p)),cdp=await ctx.newCDPSession(p);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
 await p.waitForTimeout(600);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await p.locator('#pause').tap();
 const now=await read(p);
 expect(atSea(now)).toBe(true);
 const d=boatPose(now).heading-before.heading;
 expect(Math.atan2(Math.sin(d),Math.cos(d))).toBeLessThan(-.1);
 await ctx.close();
});
