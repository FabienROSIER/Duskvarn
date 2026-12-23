import {defineConfig} from 'vite';
import {resolve} from 'node:path';
export default defineConfig({base:'./',build:{target:'es2022',outDir:'dist-dent-volet-lab',emptyOutDir:true,rollupOptions:{input:resolve(process.cwd(),'experiments/dent-volet-lab/index.html')}}});
