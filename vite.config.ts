import {defineConfig} from 'vite';
import release from './package.json' with {type:'json'};
export default defineConfig({base:'./',build:{target:'es2022'},plugins:[{
  name:'duskvarn-release-mark',
  transformIndexHtml(html){return html.replace('<!-- DUSKVARN_VERSION -->','v'+release.version);}
}]});
