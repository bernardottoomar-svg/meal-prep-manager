import {readdir,readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {deflateSync} from 'node:zlib';
import path from 'node:path';
// Generate actual PNGs without external libraries.
function crc32(buf){let c=0xffffffff;for(const b of buf){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;}
function chunk(type,data){const t=Buffer.from(type),len=Buffer.alloc(4),crc=Buffer.alloc(4);len.writeUInt32BE(data.length);crc.writeUInt32BE(crc32(Buffer.concat([t,data])));return Buffer.concat([len,t,data,crc]);}
function icon(n){const raw=Buffer.alloc(n*(1+n*3));const seg=(x,y,a,b,c,d,w)=>{const dx=c-a,dy=d-b,t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)));return Math.hypot(x-a-t*dx,y-b-t*dy)<=w/2;};
const lines=[[140,230,372,230],[140,230,140,323],[372,230,372,323],[202,385,310,385],[116,230,396,230],[213,205,213,185],[213,185,299,185],[299,185,299,205],[117,268,140,268],[372,268,395,268],[217,103,210,125],[210,125,217,147],[256,103,249,125],[249,125,256,147],[295,103,288,125],[288,125,295,147]];
for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i+.5)*512/n,y=(j+.5)*512/n;const curve=(x<202&&y>=323&&Math.abs(Math.hypot(x-202,y-323)-62)<=11)||(x>310&&y>=323&&Math.abs(Math.hypot(x-310,y-323)-62)<=11);const fg=curve||lines.some(l=>seg(x,y,...l,22));const off=j*(1+n*3)+1+i*3;const t=(x+y)/1024;raw.set(fg?[255,255,255]:[Math.round(233+(121-233)*t),Math.round(40*t),Math.round(173+(255-173)*t)],off);}
const ih=Buffer.alloc(13);ih.writeUInt32BE(n,0);ih.writeUInt32BE(n,4);ih[8]=8;ih[9]=2;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ih),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);}
await mkdir('dist/icons',{recursive:true});for(const [name,n] of [['icon-192.png',192],['icon-512.png',512],['icon-maskable.png',512],['apple-touch-icon.png',180]]){const png=icon(n);await writeFile('dist/icons/'+name,png);await writeFile('dist/icons/'+name.replace('.png','-v111.png'),png);}
async function walk(dir){const entries=await readdir(dir,{withFileTypes:true});const out=[];for(const e of entries){const p=path.join(dir,e.name);if(e.isDirectory())out.push(...await walk(p));else out.push(p);}return out;}
const paths=(await walk('dist')).filter(p=>!p.endsWith('/sw.js')).sort();
const hash=createHash('sha256');for(const p of paths){hash.update(p);hash.update(await readFile(p));}const version=hash.digest('hex').slice(0,16);
const template=await readFile('scripts/sw-template.js','utf8');
await writeFile('dist/sw.js',template.replace('__BUILD_HASH__',version).replace('__PRECACHE_FILES__',JSON.stringify(paths.map(p=>'./'+p.slice(5)))));
console.log('Offline cache '+version+': '+paths.length+' files');
