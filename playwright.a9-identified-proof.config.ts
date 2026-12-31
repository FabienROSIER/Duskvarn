import {defineConfig} from '@playwright/test';
const port='49583',origin='http://127.0.0.1:'+port;
export default defineConfig({testDir:'diagnostics',testMatch:['**/a1-title-owner-red/preflight.spec.ts','**/a0e-alpine-history-main/preflight.spec.ts'],workers:1,retries:0,forbidOnly:true,timeout:180000,expect:{timeout:12000},use:{baseURL:origin,trace:'retain-on-failure',launchOptions:{args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']}},webServer:{command:'npm exec -- vite preview --host 127.0.0.1 --port '+port+' --strictPort',url:origin,reuseExistingServer:false,timeout:30000}});
