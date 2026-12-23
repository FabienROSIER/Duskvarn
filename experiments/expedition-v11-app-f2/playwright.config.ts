import {defineConfig} from '@playwright/test';
const port=process.env.DUSK_F2_PORT??'49220',origin='http://127.0.0.1:'+port;
export default defineConfig({testDir:'.',testMatch:'app-f2.spec.ts',workers:1,retries:0,reporter:'list',timeout:360_000,
 use:{baseURL:origin,trace:'retain-on-failure',launchOptions:{executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']}},
 webServer:{command:'npm exec -- vite --mode expedition-v11-lab --host 127.0.0.1 --port '+port+' --strictPort',url:origin,reuseExistingServer:false,timeout:20_000,cwd:process.cwd()}});
