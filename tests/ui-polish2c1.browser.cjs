/* eslint-disable @typescript-eslint/no-require-imports */
// Actual public components/theme. Next image/link and browser install/media APIs doubled.
// No authentication, backend, real installation, recording or external requests.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {build}=require('esbuild'),{chromium,expect}=require('@playwright/test');
async function main(){
 const out='test-results/ui-polish2c1';fs.mkdirSync(out,{recursive:true});
 const result=await build({write:false,outfile:'public.js',bundle:true,platform:'browser',format:'iife',jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'},stdin:{resolveDir:process.cwd(),loader:'tsx',contents:`
import React,{useState}from'react';import{createRoot}from'react-dom/client';import Home from'./app/page';import{ThemeProvider}from'./components/theme-provider';
import{WalkthroughProvider,WalkthroughAction}from'./components/landing/student-walkthrough';import{BackToTop}from'./components/landing/public-navigation';import{detectInstallPlatform}from'./lib/landing-installation';
window.detectInstallPlatform=detectInstallPlatform;
function App(){const[fixture,setFixture]=useState(false);window.showVideoFixture=()=>setFixture(true);return <ThemeProvider>{fixture?<WalkthroughProvider video={{src:'/__fixture-video.webm'}}><div data-public-landing><div style={{position:'fixed',top:30,left:30}}><WalkthroughAction/></div><div style={{height:3000}}/><BackToTop/><footer id="contact">Fixture footer</footer></div></WalkthroughProvider>:<Home/>}</ThemeProvider>};createRoot(document.getElementById('root')).render(<App/>);`},plugins:[{name:'local-only',setup(b){
 b.onResolve({filter:/^next\/(image|link)$/},a=>({path:a.path,namespace:'local'}));
 b.onLoad({filter:/.*/,namespace:'local'},({path})=>({loader:'tsx',resolveDir:process.cwd(),contents:path==='next/image'?`export default function Image({unoptimized,priority,fill,...p}){return <img {...p}/>} `:`export default function Link({prefetch,scroll,onNavigate,...p}){return <a {...p}/>} `}));
 }}]});
 const css='@layer theme, base, components, utilities; @layer base {'+fs.readFileSync('node_modules/tailwindcss/preflight.css','utf8')+'}\n'+fs.readFileSync('app/globals.css','utf8').replace(/^@import.*$/gm,'')+'\n'+result.outputFiles.find(f=>f.path.endsWith('.css')).text;
 const browser=await chromium.launch({headless:true,args:['--disable-gpu']});const errors=[],blocked=[];let captures=0;
 try{
 const context=await browser.newContext({reducedMotion:'reduce',userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36'});const page=await context.newPage();page.setDefaultTimeout(8000);page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',route=>{const u=new URL(route.request().url());if(u.origin!=='http://localhost:31996'){blocked.push(u.origin);return route.abort()}
 if(u.pathname==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div></body></html>'});
 if(u.pathname==='/__fixture-video.webm')return route.fulfill({status:404,body:''});
 const file=u.pathname==='/manrope.woff2'?'app/fonts/manrope-variable.woff2':u.pathname==='/serif.woff2'?'app/fonts/source-serif-4-variable.woff2':'public'+u.pathname;
 if(!u.pathname.includes('..')&&fs.existsSync(file))return route.fulfill({path:file});blocked.push(u.pathname);return route.abort();});
 async function load(width){await page.setViewportSize({width,height:900});await page.goto('http://localhost:31996/');await page.addStyleTag({content:css});await page.addStyleTag({content:'@font-face{font-family:Manrope;src:url(/manrope.woff2)}@font-face{font-family:SourceSerif;src:url(/serif.woff2)}:root{--font-manrope:Manrope;--font-source-serif:SourceSerif}'});await page.evaluate(()=>{const mm=window.matchMedia.bind(window),query=mm('(display-mode: standalone)');window.matchMedia=q=>q==='(display-mode: standalone)'?query:mm(q);window.setStandalone=()=>{Object.defineProperty(navigator,'standalone',{configurable:true,value:true});query.dispatchEvent(new Event('change'));};window.pauseCount=0;HTMLMediaElement.prototype.pause=function(){window.pauseCount++};});await page.addScriptTag({content:result.outputFiles.find(f=>f.path.endsWith('.js')).text});await page.evaluate(()=>document.fonts.ready);}
 async function theme(name){await page.getByRole('button',{name:'Change theme',exact:true}).click();await page.getByRole('menuitemradio',{name,exact:true}).click();}
 async function capture(name){assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' overflow');await page.screenshot({path:out+'/'+name+'.png',fullPage:false});captures++;}
 const sections=()=>page.getByRole('navigation',{name:'Page sections',exact:true});
 async function go(label,id,mobile){if(mobile)await page.getByRole('button',{name:'Public navigation',exact:true}).click();await sections().getByRole('link',{name:label,exact:true}).click();await expect(page.locator('#public-sections a[href="#'+id+'"]')).toHaveAttribute('aria-current','location');if(mobile)await expect(page.getByRole('button',{name:'Public navigation'})).toHaveAttribute('aria-expanded','false');assert.ok(await page.locator('#'+id).evaluate(n=>n.getBoundingClientRect().top>=document.getElementById('top').getBoundingClientRect().bottom-1),'Anchor below sticky header');}

 for(const width of [1440,390]){
  await load(width); const mobile=width<800;
  for(const mode of ['Light','Dark']){
   await theme(mode);await go('About Us','about',mobile);
   await expect(page.getByRole('heading',{name:'Who it supports',exact:true})).toBeVisible();
   if(!mobile){const cards=await page.locator('[class*="supportCards"] article').evaluateAll(ns=>ns.map(n=>n.getBoundingClientRect().height));assert.equal(new Set(cards).size,1);}
   await capture('about-'+width+'-'+mode);
   await expect(page.locator('#tutorial')).toHaveCount(0);
   const header=page.locator('#top');assert.equal(await header.evaluate(n=>getComputedStyle(n).backdropFilter),'blur(10px)');
   const tint=await header.evaluate(n=>getComputedStyle(n).backgroundColor);assert.ok(/\/\s*0\.94|,\s*0\.94/.test(tint),'Header has 94 percent tint: '+tint);
   await go('Install App','install',mobile);await expect(page.getByRole('table')).toBeVisible();assert.equal(await page.getByRole('table').locator('tbody tr').count(),4);
   await page.getByLabel('Installation instructions for').selectOption('ios');await expect(page.locator('[class*="installSteps"] h3')).toHaveText('iOS / iPadOS');await capture('install-'+width+'-'+mode);
  }
 }
 await page.evaluate(()=>{const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=async()=>{};e.userChoice=Promise.resolve({outcome:'dismissed'});window.dispatchEvent(e);});
 await page.getByRole('button',{name:'Install App',exact:true}).click();await expect(page.getByRole('status').filter({hasText:'Installation dismissed.'})).toBeVisible();
 await page.evaluate(()=>{for(const sheet of document.styleSheets){for(let i=sheet.cssRules.length-1;i>=0;i--){const rule=sheet.cssRules[i];if(rule instanceof CSSSupportsRule&&rule.conditionText.includes('backdrop-filter'))sheet.deleteRule(i);}}});
 const fallback=await page.locator('#top').evaluate(n=>({color:getComputedStyle(n).backgroundColor,blur:getComputedStyle(n).backdropFilter}));assert.equal(fallback.blur,'none');assert.ok(/^rgb\(/.test(fallback.color),'Opaque fallback: '+fallback.color);
 assert.deepEqual(errors,[]);assert.deepEqual(blocked,[]);console.log(JSON.stringify({status:'PASS',viewports:[1440,390],themes:['Light','Dark'],captures,checks:'role cards, anchors, tint/blur, tutorial removed, platform override, prompt dismissal'}));
 }finally{await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
