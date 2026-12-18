import {defineConfig} from '@playwright/test';
export default defineConfig({
  testDir:'tests',testMatch:'*.spec.ts',workers:2,timeout:50_000,expect:{timeout:8000},
  use:{baseURL:'http://127.0.0.1:49161',trace:'retain-on-failure',
    launchOptions:{executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']}},
  webServer:{command:'npm exec -- vite preview --host 127.0.0.1 --port 49161 --strictPort',
    url:'http://127.0.0.1:49161',reuseExistingServer:false,timeout:20_000}
});
