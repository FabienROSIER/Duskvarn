import {defineConfig,mergeConfig,type UserConfig} from 'vite';
import {fileURLToPath} from 'node:url';
import {realpathSync} from 'node:fs';
import {resolve} from 'node:path';
import canonical from '../../vite.config.ts';
const root=fileURLToPath(new URL('../..',import.meta.url));
// Isolate the LAB dev optimizer cache from any shared dependency symlink.
export default defineConfig(mergeConfig(canonical as UserConfig,{root,cacheDir:resolve(root,'.p1c-vite-cache'),server:{fs:{allow:[root,realpathSync(resolve(root,'node_modules'))]}}}));
