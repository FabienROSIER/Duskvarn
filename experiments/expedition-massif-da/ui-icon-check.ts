import {expect,type Page} from '@playwright/test';
/** Call after actual openYard() in the Chantier app recipe (also when occupied/disabled). No game-state injection. */
export async function checkChantierLineIcons(page:Page){
 const dialog=page.locator('#massif-chantier-dialog');await expect(dialog).toBeVisible();
 const icons=dialog.locator(':is(h2,h3,button)>svg');expect(await icons.count()).toBeGreaterThanOrEqual(2);
 const painted=await icons.evaluateAll(nodes=>nodes.map(svg=>{
  const css=getComputedStyle(svg),box=svg.getBoundingClientRect(),owner=svg.parentElement!,ownerStyle=getComputedStyle(owner),panel=svg.closest('dialog')!,panelStyle=getComputedStyle(panel);
  const rgb=(c:string)=>{const vals=c.match(/[\d.]+/g)?.map(Number)??[];return {r:vals[0]??0,g:vals[1]??0,b:vals[2]??0,a:vals[3]??1};};
  const fg=rgb(css.stroke),bg=rgb(owner.tagName==='BUTTON'?ownerStyle.backgroundColor:panelStyle.backgroundColor),blend=(n:number)=>n*bg.a+255*(1-bg.a),linear=(n:number)=>{const x=n/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;},lum=(r:number,g:number,b:number)=>.2126*linear(r)+.7152*linear(g)+.0722*linear(b),a=lum(fg.r,fg.g,fg.b),b=lum(blend(bg.r),blend(bg.g),blend(bg.b));
  return {fill:css.fill,stroke:css.stroke,color:css.color,width:box.width,height:box.height,contrast:(Math.max(a,b)+.05)/(Math.min(a,b)+.05),aria:svg.getAttribute('aria-hidden'),focus:svg.getAttribute('focusable'),button:owner.tagName==='BUTTON',buttonHeight:owner.getBoundingClientRect().height};
 }));
 for(const p of painted){expect(p.fill).toBe('none');expect(p.stroke).toBe(p.color);expect(p.contrast).toBeGreaterThanOrEqual(3);expect(p.width).toBeGreaterThanOrEqual(23);expect(p.height).toBeGreaterThanOrEqual(23);expect(p.aria).toBe('true');expect(p.focus).toBe('false');if(p.button)expect(p.buttonHeight).toBeGreaterThanOrEqual(44);}
 await expect(dialog.locator('#chantier-change')).toContainText(/3 bois/);
 return painted;
}
