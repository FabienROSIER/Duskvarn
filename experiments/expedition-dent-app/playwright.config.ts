import {defineConfig} from '@playwright/test';
const port=process.env.DUSK_DENT_APP_PORT??'49224',origin='http://127.0.0.1:'+port;
export default defineConfig({testDir:'.',testMatch:'dent-app.spec.ts',workers:1,retries:0,reporter:'list',timeout:480_000,
 use:{baseURL:origin,trace:'retain-on-failure',launchOptions:{executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']}},
 webServer:{command:'npm exec -- vite --mode expedition-dent-lab --host 127.0.0.1 --port '+port+' --strictPort',url:origin,reuseExistingServer:false,timeout:20_000,cwd:process.cwd()}});
