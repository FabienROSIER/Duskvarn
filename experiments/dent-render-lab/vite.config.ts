/** Explicitly build only diagnostic harness; normal root build unchanged. */
import {defineConfig} from 'vite';
import {resolve} from 'node:path';
export default defineConfig({base:'./',build:{target:'es2022',outDir:'dist-dent-render-lab',emptyOutDir:true,rollupOptions:{input:resolve(process.cwd(),'experiments/dent-render-lab/index.html')}}});
