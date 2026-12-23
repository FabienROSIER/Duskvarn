import {defineConfig} from 'vite';import {resolve} from 'node:path';import root from '../../vite.config.ts';
export default defineConfig(async env=>({...await(typeof root==='function'?root(env):root),cacheDir:resolve(process.cwd(),'.tmp/vite-massif-e2-cache')}));
