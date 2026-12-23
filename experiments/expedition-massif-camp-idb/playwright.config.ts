import {defineConfig} from '@playwright/test';
const port=process.env.DUSK_MASSIF_CAMP_PORT??'49243',origin='http://127.0.0.1:'+port;
export default defineConfig({
 testDir:'.',testMatch:'massif-camp-idb.spec.ts',workers:1,retries:0,reporter:'list',timeout:90_000,
 use:{baseURL:origin,trace:'retain-on-failure',launchOptions:{executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-dev-shm-usage']}},
 webServer:{command:'npm exec -- vite --host 127.0.0.1 --port '+port+' --strictPort',url:origin+'/experiments/expedition-massif-camp-idb/index.html',reuseExistingServer:false,timeout:20_000,cwd:process.cwd()}
});
