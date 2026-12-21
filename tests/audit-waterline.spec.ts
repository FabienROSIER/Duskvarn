import {expect,test} from '@playwright/test';
import {act,atSea,newWorld,serialize,step} from '../src/world.ts';
test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
test('rendu du canot réel en mer : shader valide et coque lisible',async({page},info)=>{
 test.setTimeout(110_000);
 const errors:string[]=[];
 page.on('console',m=>{if(m.type()==='error'&&m.text().includes('Shader Error'))errors.push(m.text());});
 const s=newWorld(42);s.t=1472;s.axe=true;s.dawn=true;s.visits.ruins=true;s.choice='treuil';s.cargo='pris';Object.assign(s.player,s.chart.docks.home.land);act(s);
 for(let i=0;i<165;i++)step(s,1/60,{x:0,z:0},false,{steer:0,throttle:1});
 expect(atSea(s)).toBe(true);
 await page.addInitScript(raw=>{if(!localStorage.getItem('duskvarn-v1-1'))localStorage.setItem('duskvarn-v1-1',raw);},serialize(s));
 await page.goto('/');await page.locator('#continue').tap();await expect(page.locator('canvas')).toHaveAttribute('data-canot','blender',{timeout:45_000});
 await page.screenshot({path:info.outputPath('coque-mer.png'),timeout:50_000});
 expect(errors).toEqual([]);
});
