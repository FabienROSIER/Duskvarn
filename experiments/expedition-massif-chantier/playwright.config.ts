import {defineConfig} from '@playwright/test';
import base from '../expedition-massif-e2/playwright.config.ts';
export default defineConfig({...base,testDir:'.',testMatch:'chantier.spec.ts',outputDir:process.env.MASSIF_CHANTIER_OUTPUT??'.out',use:{...base.use,trace:'off'}});
