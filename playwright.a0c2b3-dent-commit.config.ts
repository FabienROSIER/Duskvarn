import {defineConfig} from '@playwright/test';
const port=process.env.DUSK_A0C2B3_TEST_PORT??'49220',origin='http://127.0.0.1:'+port;
export default defineConfig({
 testDir:'diagnostics/a0c2b3-dent-commit',testMatch:'preflight.spec.ts',projects:[{name:'chromium-real',use:{browserName:'chromium'}}],
 use:{baseURL:origin,headless:true,trace:'retain-on-failure'},workers:1,retries:0,forbidOnly:true,timeout:180_000,expect:{timeout:10000},
 reporter:[['list'],['json',{outputFile:'a0c2b3-preflight-report.json'}]],outputDir:'test-results/a0c2b3-dent-commit',
 webServer:{command:'npm exec -- vite --host 127.0.0.1 --port '+port+' --strictPort',url:origin+'/diagnostics/a0c2b3-dent-commit/index.html',reuseExistingServer:false,timeout:30_000}
});
