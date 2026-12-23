import {defineConfig} from 'vite';import {fileURLToPath} from 'node:url';
export default defineConfig({base:'./',build:{target:'es2022',rollupOptions:{input:fileURLToPath(new URL('./index.html',import.meta.url))}}});
