import {defineConfig} from '@playwright/test';
const port=process.env.DUSK_A0B_TEST_PORT??'49217';
const origin='http://127.0.0.1:'+port;
export default defineConfig({
  testDir:'diagnostics/a0b-foundation',
  testMatch:'preflight.spec.ts',
  projects:[{name:'chromium-real',use:{browserName:'chromium'}}],
  use:{baseURL:origin,trace:'retain-on-failure',headless:true},
  workers:1,retries:0,forbidOnly:true,timeout:45_000,expect:{timeout:10_000},
  reporter:[['list'],['json',{outputFile:'a0b-preflight-report.json'}]],
  outputDir:'test-results/a0b-foundation',
  webServer:{
    command:'npm exec -- vite --host 127.0.0.1 --port '+port+' --strictPort',
    url:origin+'/diagnostics/a0b-foundation/index.html',
    reuseExistingServer:false,timeout:30_000
  }
});
