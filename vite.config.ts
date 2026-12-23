import {defineConfig,type Plugin} from 'vite';
import release from './package.json' with {type:'json'};
// Temporary LAB overlay: never rewrite the ordinary application entry or source in normal builds.
const labEntry:Plugin={
  name:'duskvarn-expedition-lab-entry',
  transformIndexHtml:{order:'pre',handler(html,context){
    if(context.path!=='/'&&context.path!=='/index.html')return html; // Preserve independent fixture/renderer/IDB harness pages.
    const original='<script type="module" src="/src/main.ts"></script>';
    const selected='<script type="module" src="/src/main-expedition-lab.ts"></script>';
    if(html.split(original).length!==2)throw Error('Entrée LAB ambiguë : préserve le build ordinaire.');
    return html.replace(original,selected);
  }}
};
export default defineConfig(({mode})=>({base:'./',build:{target:'es2022'},plugins:[
  ...(mode==='expedition-v11-lab'||mode==='expedition-dent-lab'||mode==='expedition-massif-lab'?[labEntry]:[]),{
  name:'duskvarn-release-mark',
  transformIndexHtml(html){return html.replace('<!-- DUSKVARN_VERSION -->','v'+release.version);}
}]}));
