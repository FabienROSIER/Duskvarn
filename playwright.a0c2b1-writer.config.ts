import {defineConfig} from '@playwright/test';
const port=process.env.DUSK_A0C2B1_TEST_PORT??'49219';
const origin='http://127.0.0.1:'+port;
export default defineConfig({
 testDir:'diagnostics/a0c2b1-writer',testMatch:'preflight.spec.ts',projects:[{name:'chromium-real',use:{browserName:'chromium'}}],
 use:{baseURL:origin,headless:true,trace:'retain-on-failure'},workers:1,retries:0,forbidOnly:true,timeout:90_000,expect:{timeout:10_000},
 reporter:[['list'],['json',{outputFile:'a0c2b1-preflight-report.json'}]],outputDir:'test-results/a0c2b1-writer',
 webServer:{command:'npm exec -- vite --host 127.0.0.1 --port '+port+' --strictPort',url:origin+'/diagnostics/a0c2b1-writer/index.html',reuseExistingServer:false,timeout:30_000}
});
