import {defineConfig,mergeConfig} from 'vite';import config from './vite-m05-local.config.js';import {execFileSync} from 'node:child_process';
const baseline=execFileSync('git',['show','69b1e9855f2fc628eb4f1a4aa0044adcb6706565:lab/editorial/nocturna/two-piece.js'],{encoding:'utf8'});
export default mergeConfig(config,defineConfig({plugins:[{name:'measured-opening-baseline',enforce:'pre',transform(_code,id){if(id.replaceAll('\\','/').endsWith('/lab/editorial/nocturna/two-piece.js'))return baseline;}}]}));
