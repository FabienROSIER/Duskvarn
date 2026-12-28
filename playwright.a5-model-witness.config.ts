import {defineConfig} from '@playwright/test';
const port='49652',origin='http://127.0.0.1:'+port;
export default defineConfig({testDir:'diagnostics/a5-model-witness',testMatch:'preflight.spec.ts',workers:1,retries:0,forbidOnly:true,reporter:'list',timeout:60000,use:{baseURL:origin,trace:'retain-on-failure',launchOptions:{args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']}},webServer:{command:'npm exec -- vite --host 127.0.0.1 --port '+port+' --strictPort',url:origin,reuseExistingServer:false,timeout:30000}});
