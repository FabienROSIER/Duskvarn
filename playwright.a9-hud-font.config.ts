import {defineConfig} from '@playwright/test';
const port=process.env.A9_TEST_PORT??'49584',origin='http://127.0.0.1:'+port;
export default defineConfig({testDir:'diagnostics/a9-hud-font',testMatch:'*.spec.ts',workers:1,retries:0,forbidOnly:true,timeout:140000,expect:{timeout:12000},use:{baseURL:origin,trace:'retain-on-failure',launchOptions:{args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']}},webServer:{command:'npm exec -- vite preview --host 127.0.0.1 --port '+port+' --strictPort',url:origin,reuseExistingServer:false,timeout:30000}});
