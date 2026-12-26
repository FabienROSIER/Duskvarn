import {defineConfig} from '@playwright/test';
const port=process.env.DUSK_TEST_PORT??'49169',origin='http://127.0.0.1:'+port;
export default defineConfig({testDir:'tests',testMatch:['alpine-entry.trial.ts','alpine-candidate.trial.ts'],workers:1,retries:0,reporter:'list',timeout:180000,expect:{timeout:20000},
 use:{baseURL:origin,trace:'retain-on-failure',launchOptions:{executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']}},
 webServer:{command:'node_modules/.bin/vite build --mode alpine-candidate --outDir dist-alpine-candidate && node_modules/.bin/vite preview --outDir dist-alpine-candidate --host 127.0.0.1 --port '+port+' --strictPort',url:origin,reuseExistingServer:false,timeout:60000}});
