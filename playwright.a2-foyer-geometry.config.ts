import base from './playwright.config';
import {defineConfig} from '@playwright/test';
export default defineConfig({...base,testDir:'diagnostics/a2-foyer-catalogue',testMatch:'*.spec.ts',workers:1,retries:0});
