// 從這個分支抓網站檔案，核對 SHA-256 後寫入指定資料夾。用法：node deploy.mjs <commit> <目的資料夾> [只上傳的檔名…]
import fs from 'node:fs';import path from 'node:path';import {createHash} from 'node:crypto';
const [,,sha,dest,...only]=process.argv,B=`https://raw.githubusercontent.com/jacknack901/yoya-creative/${sha}/`;
const get=async p=>{for(let i=0;;i++)try{const r=await fetch(B+p);if(!r.ok)throw Error(r.status);return Buffer.from(await r.arrayBuffer())}catch(e){if(i>3)throw Error(p+' '+e.message)}};
const h=b=>createHash('sha256').update(b).digest('hex');
if(!fs.existsSync(path.join(dest,'index.html')))throw Error('找不到目的資料夾');
const list=JSON.parse(await get('_deploy/files.json')).filter(([p,s])=>(!only.length||only.includes(p))&&!(fs.existsSync(path.join(dest,p))&&h(fs.readFileSync(path.join(dest,p)))===s)),data=[];
// 全部抓完並核對後才開始寫入
for(const [p,s] of list){const b=await get(p);if(h(b)!==s)throw Error('校驗不符 '+p);data.push([p,b])}
console.log('downloaded',data.length);
for(const [p,b] of data){const f=path.join(dest,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,b);await new Promise(r=>setTimeout(r,120))}
console.log('written',list.filter(([p,s])=>h(fs.readFileSync(path.join(dest,p)))===s).length,'/',list.length);
