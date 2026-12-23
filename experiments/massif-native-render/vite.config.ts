import {defineConfig} from 'vite';
import {resolve} from 'node:path';
// Separate compiled witness bytes and cache; ordinary release build is untouched.
export default defineConfig({base:'./',cacheDir:resolve(process.cwd(),'.tmp/vite-massif-render-cache'),build:{target:'es2022',outDir:resolve(process.cwd(),'.tmp/dist-harness'),emptyOutDir:true,rollupOptions:{input:resolve(process.cwd(),'experiments/massif-native-render/index.html')}}});
