import {defineConfig} from '@playwright/test';
const port=process.env.DUSK_E2_PORT??'49217',origin='http://127.0.0.1:'+port;
export default defineConfig({
 testDir:'.',testMatch:'store-e2.spec.ts',workers:1,retries:0,reporter:'list',timeout:45_000,
 use:{baseURL:origin,trace:'retain-on-failure',launchOptions:{executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-dev-shm-usage']}},
 webServer:{command:'npm exec -- vite --host 127.0.0.1 --port '+port+' --strictPort',url:origin+'/experiments/expedition-v11-store-e2/index.html',reuseExistingServer:false,timeout:20_000,cwd:process.cwd()}
});
