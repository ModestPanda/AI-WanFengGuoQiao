import {build} from 'esbuild';
import {readFileSync as read, writeFileSync as write} from 'node:fs';
const bundle=await build({entryPoints:['src/main.js'],bundle:true,format:'iife',write:false,minify:true,target:'es2020',loader:{'.jpg':'dataurl'},legalComments:'none'});
const html=read('src/page.html','utf8').replace('/*@STYLE*/',()=>read('src/style.css','utf8')).replace('/*@BUNDLE*/',()=>bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')).replace('<!--@LICENSE-->',()=>`<!--\n${read('node_modules/three/LICENSE','utf8')}\n-->`);
write('index.html',html); console.log('Built single-file game:',Buffer.byteLength(html),'bytes');
