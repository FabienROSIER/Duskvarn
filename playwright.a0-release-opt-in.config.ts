import {defineConfig} from '@playwright/test';
const port='49589',origin='http://127.0.0.1:'+port;
export default defineConfig({testDir:'diagnostics/a0-release-opt-in',testMatch:'*.spec.ts',workers:1,retries:0,timeout:300000,expect:{timeout:12000},use:{baseURL:origin,trace:'retain-on-failure',launchOptions:{args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']}},webServer:{command:'npm exec -- vite preview --host 127.0.0.1 --port '+port+' --strictPort',url:origin,reuseExistingServer:false,timeout:30000}});
