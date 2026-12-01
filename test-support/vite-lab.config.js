// Explicit local-only QA build. Never used by npm run build or deployment config.
import {defineConfig} from 'vite';
import {resolve,join} from 'node:path';
import {copyFileSync,mkdirSync} from 'node:fs';
export default defineConfig({publicDir:false,build:{rollupOptions:{input:{experience:resolve('lab/experience/index.html'),motion:resolve('lab/motion/index.html')}}},plugins:[{name:'synthetic-lab-assets-only',writeBundle(options){const destination=join(options.dir,'lab/assets');mkdirSync(destination,{recursive:true});for(const file of ['portrait-v1.svg','tone-v1.wav','manifest.json'])copyFileSync(resolve('lab/assets',file),join(destination,file));}}]});
