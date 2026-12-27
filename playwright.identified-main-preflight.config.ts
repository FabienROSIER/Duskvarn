import {defineConfig} from '@playwright/test';
const port=process.env.DUSK_TEST_PORT??'49323',origin='http://127.0.0.1:'+port;
// Build actual main first: VITE_DUSKVARN_IDENTIFIED_LAB=1 npm exec -- vite build --mode duskvarn-union-candidate
export default defineConfig({testDir:'diagnostics/identified-main',testMatch:'*.spec.ts',workers:1,retries:0,reporter:[['list'],['json',{outputFile:'identified-main-report.json'}]],timeout:180_000,expect:{timeout:12000},use:{baseURL:origin,trace:'retain-on-failure',launchOptions:{executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']}},webServer:{command:'npm exec -- vite preview --host 127.0.0.1 --port '+port+' --strictPort',url:origin,reuseExistingServer:false,timeout:30_000}});
