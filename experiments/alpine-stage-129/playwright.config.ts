import {defineConfig} from '@playwright/test';import {fileURLToPath} from 'node:url';
const port=process.env.DUSK_TEST_PORT??'49384',origin='http://127.0.0.1:'+port,root=fileURLToPath(new URL('../..',import.meta.url));
export default defineConfig({testDir:'.',testMatch:'*.spec.ts',workers:1,retries:0,timeout:120_000,expect:{timeout:12000},reporter:'list',use:{baseURL:origin,trace:'retain-on-failure',launchOptions:{executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']}},
webServer:{command:'npm exec -- vite --config experiments/alpine-stage-129/vite.config.ts --host 127.0.0.1 --port '+port+' --strictPort',cwd:root,url:origin,reuseExistingServer:false,timeout:40000}});
