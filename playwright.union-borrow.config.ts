import {defineConfig} from '@playwright/test';
const port=process.env.DUSK_UNION_BORROW_PORT??'49172',origin='http://127.0.0.1:'+port;
export default defineConfig({testDir:'tests',testMatch:'alpine-borrow.trial.ts',workers:1,retries:0,reporter:'list',timeout:240000,expect:{timeout:20000},use:{baseURL:origin,trace:'retain-on-failure',launchOptions:{args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']}},webServer:{command:'node_modules/.bin/vite preview --outDir dist-union-borrow --host 127.0.0.1 --port '+port+' --strictPort',url:origin,reuseExistingServer:false,timeout:30000}});
