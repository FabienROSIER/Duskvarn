import {defineConfig} from '@playwright/test';
const port=process.env.DUSK_J6_RELEASE_PORT??'49170',origin='http://127.0.0.1:'+port;
export default defineConfig({testDir:'experiments/j6-release-candidate',testMatch:'*.spec.ts',workers:1,retries:0,timeout:180000,expect:{timeout:12000},use:{baseURL:origin,trace:'retain-on-failure',launchOptions:{args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']}},webServer:{command:'npm exec -- vite preview --outDir dist-j6-release --host 127.0.0.1 --port '+port+' --strictPort',url:origin,reuseExistingServer:false,timeout:20000}});
