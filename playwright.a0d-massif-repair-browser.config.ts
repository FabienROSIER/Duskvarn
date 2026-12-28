import {defineConfig} from '@playwright/test';
const port=process.env.DUSK_A0D_REPAIR_BROWSER_PORT??'49239',origin='http://127.0.0.1:'+port;
export default defineConfig({
 testDir:'diagnostics/a0d-massif-repair-browser',testMatch:'preflight.spec.ts',projects:[{name:'chromium-real',use:{browserName:'chromium',launchOptions:{executablePath:process.env.DUSK_CHROMIUM_PATH}}}],
 use:{baseURL:origin,headless:true,trace:'retain-on-failure',viewport:{width:960,height:640}},workers:1,retries:0,forbidOnly:true,timeout:300_000,expect:{timeout:10000},
 reporter:[['list'],['json',{outputFile:'a0d-massif-repair-browser-report.json'}]],outputDir:'test-results/a0d-massif-repair-browser',
 webServer:{command:'npm exec -- vite --mode alpine-lab --host 127.0.0.1 --port '+port+' --strictPort',url:origin+'/diagnostics/a0d-massif-repair-browser/index.html',reuseExistingServer:false,timeout:30_000}
});
