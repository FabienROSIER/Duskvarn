import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const read=(p:string)=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('chantier dialog uses the existing line pictograms, not default black SVG fill; the scope is local',()=>{
 const css=read('src/massif-app-hud.css'),source=read('src/main-expedition-lab.ts'),html=read('index.html');
 const rule=css.match(/#massif-chantier-dialog\s+:is\(h2,h3,button\)\s*>\s*svg\s*\{([^}]+)\}/)?.[1];
 assert.ok(rule,'missing scoped line-pictogram rule');assert.match(rule,/\bfill\s*:\s*none/);assert.match(rule,/\bstroke\s*:\s*currentColor/);assert.match(rule,/stroke-width\s*:\s*1\.65/);assert.match(rule,/stroke-linecap\s*:\s*round/);assert.match(rule,/stroke-linejoin\s*:\s*round/);assert.match(rule,/width\s*:\s*24px/);assert.match(rule,/height\s*:\s*24px/);
 assert.match(css,/#massif-chantier-dialog\s+button\s*\{[^}]*min-height:44px/);assert.match(source,/function planIcon\(id:string\)\{return cardIcon\('#plan-'\+id/);assert.match(source,/svg\.setAttribute\('aria-hidden','true'\);svg\.setAttribute\('focusable','false'\)/);assert.match(html,/symbol id="plan-mur"/);assert.match(html,/symbol id="plan-etabli"/);
});
