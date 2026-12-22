import {defineConfig} from '@playwright/test';
const port=process.env.DUSK_TEST_PORT??'49618';
const origin='http://127.0.0.1:'+port;
export default defineConfig({
 testDir:'experiments/moulin-migration',testMatch:'*.spec.ts',workers:1,retries:0,
 timeout:60000,expect:{timeout:12000},reporter:'list',
 use:{baseURL:origin,trace:'retain-on-failure',
  launchOptions:{executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']}},
 webServer:{
  command:'npm exec -- vite preview --mode moulin-migration --outDir dist-moulin-migration --host 127.0.0.1 --port '+port+' --strictPort',
  url:origin,reuseExistingServer:false,timeout:20000
 }
});
