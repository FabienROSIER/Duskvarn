import {defineConfig} from '@playwright/test';
const port=process.env.DUSK_TEST_PORT??'49161';const origin='http://127.0.0.1:'+port;
export default defineConfig({
  testDir:'tests',testMatch:'*.spec.ts',workers:2,timeout:50_000,expect:{timeout:8000},
  use:{baseURL:origin,trace:'retain-on-failure',
    launchOptions:{executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']}},
  webServer:{command:'npm exec -- vite preview --host 127.0.0.1 --port '+port+' --strictPort',
    url:origin,reuseExistingServer:false,timeout:20_000}
});
