import {defineConfig} from '@playwright/test';
const group=process.env.A7_PROOF_GROUP==='historical'?'historical':'core';
const port='49220',origin='http://127.0.0.1:'+port;
const testMatch=group==='core'?['a7-combat-muted.spec.ts','production-lot-a-portee.spec.ts','resource-cycle-hud.spec.ts','soins-contexte.spec.ts']:
 ['premier-poisson.spec.ts','carrelet-tactile.spec.ts','relais-lots-hud.spec.ts','scierie-retour-quai.spec.ts','fend-sel-cap.spec.ts','patelle-tactile-angles.spec.ts','lisiere-mobile.spec.ts'];
export default defineConfig({testDir:'tests',testMatch,workers:1,retries:0,timeout:150000,expect:{timeout:12000},reporter:[['list'],['json',{outputFile:'a7-'+group+'-report.json'}]],use:{baseURL:origin,trace:'retain-on-failure',launchOptions:{executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']}},webServer:{command:'npm exec -- vite preview --host 127.0.0.1 --port '+port+' --strictPort',url:origin,reuseExistingServer:false,timeout:25000}});
