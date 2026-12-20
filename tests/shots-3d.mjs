import { chromium } from 'playwright';
import fs from 'node:fs'; import path from 'node:path';
const BASE='https://toolbox.test';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.json':'application/json','.xml':'text/xml','.txt':'text/plain','.webmanifest':'application/manifest+json','.ico':'image/x-icon'};
const b=await chromium.launch({executablePath:'/opt/hatch/bin/hatch-chromium-sandbox',args:['--no-sandbox']});
const errors=[];
async function shot(name,url,{dark=false,mobile=false,scroll=0,hover=false}={}){
 const ctx=await b.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:1000},colorScheme:dark?'dark':'light'});
 await ctx.route('**/*',async route=>{
   const u=route.request().url();
   if(!u.startsWith(BASE)){await route.fulfill({status:200,contentType:'text/javascript',body:''});return;}
   let f=path.join('dist',decodeURIComponent(new URL(u).pathname));
   if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');
   if(!fs.existsSync(f))f=path.join('dist','404.html');
   await route.fulfill({status:200,contentType:types[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)});
 });
 const pg=await ctx.newPage();
 if(dark) await pg.addInitScript(()=>{try{localStorage.setItem('mika-tools:theme','"dark"')}catch{}});
 pg.on('console',m=>{if(m.type()==='error')errors.push(name+': '+m.text())});
 pg.on('pageerror',e=>errors.push(name+': '+e.message));
 await pg.goto(BASE+url,{waitUntil:'load'});
 await pg.waitForTimeout(2200);
 if(scroll){await pg.evaluate(y=>window.scrollTo(0,y),scroll); await pg.waitForTimeout(1300);}
 if(hover){await pg.mouse.move(420,430); await pg.waitForTimeout(700);}
 const overflow=await pg.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
 const title=await pg.title();
 await pg.screenshot({path:`tests/screenshots-3d/${name}.png`});
 console.log(name,'overflow',overflow,'|',title); await ctx.close();
}
await shot('home-light','/');
await shot('home-dark','/',{dark:true});
await shot('home-mobile','/',{mobile:true});
await shot('home-scroll','/',{scroll:1050,hover:true});
await shot('category-light','/category/pdf/');
await shot('tool-dark','/tools/qr-generator/',{dark:true});
await shot('info-light','/about/');
await shot('tool-mobile','/tools/word-counter/',{mobile:true});
console.log('ERRORS',errors.length,errors.slice(0,5));
await b.close();
