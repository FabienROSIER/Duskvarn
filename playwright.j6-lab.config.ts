import {defineConfig} from '@playwright/test';
const port=process.env.DUSK_J6_PORT??'49169',origin='http://127.0.0.1:'+port;
export default defineConfig({testDir:'tests',testMatch:'construction-j6-live.trial.ts',workers:1,retries:0,timeout:180000,expect:{timeout:12000},use:{baseURL:origin,trace:'retain-on-failure',launchOptions:{args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']}},webServer:{command:'npm exec -- vite --mode j6-lab --host 127.0.0.1 --port '+port+' --strictPort',url:origin,reuseExistingServer:false,timeout:20000}});
