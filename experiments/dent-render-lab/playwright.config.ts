import {defineConfig} from '@playwright/test';
const port=process.env.DUSK_DENT_RENDER_PORT??'49243',origin='http://127.0.0.1:'+port;
export default defineConfig({testDir:'.',testMatch:'dent-render.spec.ts',workers:1,retries:0,reporter:'list',timeout:100_000,
 use:{baseURL:origin,trace:'retain-on-failure',launchOptions:{executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']}},
 webServer:{command:'npm exec -- vite --host 127.0.0.1 --port '+port+' --strictPort',url:origin+'/experiments/dent-render-lab/',reuseExistingServer:false,timeout:20_000,cwd:process.cwd()}});
