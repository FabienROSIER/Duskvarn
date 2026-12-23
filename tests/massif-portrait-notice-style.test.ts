import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {feedbackDuration} from '../src/feedback-window.ts';
const read=(p:string)=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('land portrait Massif notice has a supported HUD-relative safe scroll zone; unsupported browsers retain their existing layout',()=>{
 const css=read('src/massif-app-hud.css'),hud=read('src/hud.css'),html=read('index.html'),main=read('src/main-expedition-lab.ts');
 const enhancement=css.match(/@media\s*\(max-width:589px\)\s*and\s*\(min-height:451px\)\s*and\s*\(orientation:portrait\)\s*\{\s*@supports\s*\(anchor-name:\s*--massif-hud\)\s*and\s*\(position-anchor:\s*--massif-hud\)\s*and\s*\(top:\s*anchor\(bottom\)\)\s*and\s*\(max-height:\s*anchor-size\(height\)\)\s*\{([\s\S]+)\n\s*\}\s*\}\s*$/)?.[1];
 assert.ok(enhancement,'missing capability-scoped portrait enhancement');
 assert.match(enhancement,/body\.in-game\.massif-excursion:not\(\.aboard\)\s+#hud\s*\{\s*anchor-name:\s*--massif-hud/);
 const rule=enhancement.match(/body\.in-game\.massif-excursion:not\(\.aboard\)\s+\.messages\s*>\s*#notice:not\(\[hidden\]\):not\(:empty\)\s*\{([^}]+)\}/)?.[1];assert.ok(rule,'notice-only scope, no maritime controls');
 for(const expected of [/position:\s*fixed/,/position-anchor:\s*--massif-hud/,/top:\s*calc\(anchor\(bottom\)\s*\+\s*6px\)/,/bottom:\s*auto/,/left:\s*var\(--edge-x\)/,/right:\s*var\(--edge-right\)/,/max-height:\s*min\(10rem,\s*max\(0px,\s*calc\(42dvh\s*-\s*var\(--edge-top\)\s*-\s*anchor-size\(height\)\s*-\s*6px\)\)\)/,/overflow-y:\s*auto/,/overscroll-behavior:\s*contain/,/touch-action:\s*pan-y/,/pointer-events:\s*auto/])assert.match(rule,expected);
 assert.doesNotMatch(rule,/text-overflow|line-clamp|visibility\s*:\s*hidden/);assert.doesNotMatch(enhancement,/\.messages\s*\{/,'hint and controls retain their own layout');assert.match(hud,/\.messages \{bottom:calc\(var\(--edge-bottom\) \+ 153px\);right:calc\(var\(--edge-right\) \+ 95px\)\}/,'existing fallback remains untouched');
 assert.match(html,/<p id="notice" role="status" aria-live="polite" aria-atomic="true"><\/p>/);assert.match(main,/noteTime=performance\.now\(\)\+feedbackDuration\(why\)/);assert.equal(feedbackDuration('Copie Massif reprise. Originaux séparés.'),9000);assert.equal(feedbackDuration('Long '.repeat(50)),18000);
});
