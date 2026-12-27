import {defineConfig} from '@playwright/test';
const port=process.env.DUSK_A0C2C1_TEST_PORT??'49221',origin='http://127.0.0.1:'+port;
export default defineConfig({
 testDir:'diagnostics/a0c2c1-dent-mount',testMatch:'preflight.spec.ts',projects:[{name:'chromium-real',use:{browserName:'chromium',launchOptions:{executablePath:process.env.DUSK_CHROMIUM_PATH}}}],
 use:{baseURL:origin,headless:true,trace:'retain-on-failure',viewport:{width:960,height:640}},workers:1,retries:0,forbidOnly:true,timeout:180_000,expect:{timeout:10000},
 reporter:[['list'],['json',{outputFile:'a0c2c1-preflight-report.json'}]],outputDir:'test-results/a0c2c1-dent-mount',
 webServer:{command:'npm exec -- vite --mode alpine-lab --host 127.0.0.1 --port '+port+' --strictPort',url:origin+'/diagnostics/a0c2c1-dent-mount/index.html',reuseExistingServer:false,timeout:30_000}
});
