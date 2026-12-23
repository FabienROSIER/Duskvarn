import {defineConfig} from '@playwright/test';
import base from './playwright.config.ts';
export default defineConfig({...base,testDir:'.',testMatch:'cumul-da-ui.spec.ts'});
