/* eslint-disable @typescript-eslint/no-require-imports */
// Actual public components/theme. Next image/link and browser install/media APIs doubled.
// No authentication, backend, real installation, recording or external requests.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {build}=require('esbuild'),{chromium,expect}=require('@playwright/test');
async function main(){
 const out='test-results/ui-polish2c';fs.mkdirSync(out,{recursive:true});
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
  await load(width);await theme('Light');await capture('hero-'+width+'-Light');await expect(page.getByRole('heading',{name:'Your research, moving forward.'})).toBeVisible();
  assert.ok(await page.locator('a[href="/login"]').count()>=1);assert.ok(await page.locator('a[href="/register"]').count()>=1);
  await expect(page.locator('video')).toHaveCount(0);await page.getByRole('link',{name:'Watch Student Walkthrough — coming soon'}).click();await expect(page.locator('#walkthrough')).toContainText('Video coming soon');await expect(page.getByRole('dialog')).toHaveCount(0);
  await go('About Us','about',width<1201);await expect(page.getByRole('link',{name:'Back to top',exact:true})).toBeVisible();
  for(const name of ['Tupaz, Carmela Rico','Camacho, Jerymy','Yusores, Liam','Ybarrita, Kent'])await expect(page.getByText(name,{exact:true})).toBeVisible();
  const rects=()=>page.locator('#about,#install').evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return {height:r.height,width:r.width,x:r.x}}));const light=await rects();await capture('public-'+width+'-Light');await theme('Dark');assert.deepEqual(await rects(),light,'Themes preserve section geometry');await capture('public-'+width+'-Dark');
  await expect(page.locator('#tutorial')).toHaveCount(0);
  await go('Install App','install',width<1201);const select=page.getByRole('combobox',{name:'Installation instructions for'});await expect(select).toHaveValue('auto');
  for(const [value,label]of [['windows','Windows'],['macos','macOS'],['android','Android'],['ios','iOS / iPadOS'],['other','Other / browser access']]){await select.selectOption(value);await expect(page.locator('#install h3').first()).toHaveText(label);}
  await expect(page.getByRole('button',{name:'Install App',exact:true})).toHaveCount(0);
  await page.locator('#contact').scrollIntoViewIfNeeded();await expect(page.getByRole('link',{name:'Back to top',exact:true})).toHaveCount(0);
  assert.equal(await page.getByRole('link',{name:'thesishs.system@gmail.com'}).getAttribute('href'),'mailto:thesishs.system@gmail.com');assert.equal(await page.getByRole('link',{name:'ybarritakent@gmail.com'}).getAttribute('href'),'mailto:ybarritakent@gmail.com');
  await go('Research Workflow','workflow',width<1201);await go('About Us','about',width<1201);await page.getByRole('link',{name:'Back to top',exact:true}).click();await expect(page.locator('#public-sections a[href="#home"]')).toHaveAttribute('aria-current','location');
 }
 const platforms=await page.evaluate(()=>[
  window.detectInstallPlatform({userAgent:'Windows NT 10.0'}),window.detectInstallPlatform({userAgent:'Macintosh',maxTouchPoints:0}),window.detectInstallPlatform({userAgent:'Macintosh',maxTouchPoints:5}),window.detectInstallPlatform({userAgent:'Android'}),window.detectInstallPlatform({userAgent:'Linux'}),window.detectInstallPlatform({userAgent:'unknown'})]);assert.deepEqual(platforms,['windows','macos','ios','android','other','other']);
 await go('Install App','install',true);
 for(const outcome of ['dismissed','accepted','error']){
  await page.evaluate(outcome=>{const offer=new Event('beforeinstallprompt',{cancelable:true});offer.prompt=async()=>{window.promptCalls=(window.promptCalls||0)+1;if(outcome==='error')throw Error('fixture failure')};offer.userChoice=Promise.resolve({outcome});window.dispatchEvent(offer)},outcome);
  await page.getByRole('button',{name:'Install App',exact:true}).click();await expect(page.getByRole('button',{name:'Install App',exact:true})).toHaveCount(0);await expect(page.locator('#install [aria-live="polite"]')).toContainText(outcome==='dismissed'?'dismissed':outcome==='error'?'unavailable':'requested');
 }
 assert.equal(await page.evaluate(()=>window.promptCalls),3);await page.evaluate(()=>window.dispatchEvent(new Event('appinstalled')));await expect(page.locator('#install')).toContainText('Installed according to your browser');await page.evaluate(()=>window.setStandalone());await expect(page.locator('#install')).toContainText('Running in installed app mode');
 await page.evaluate(()=>window.showVideoFixture());await page.evaluate(()=>window.scrollTo(0,1200));await expect(page.getByRole('link',{name:'Back to top',exact:true})).toBeVisible();const scroll=await page.evaluate(()=>scrollY);const trigger=page.getByRole('button',{name:'Watch Student Walkthrough',exact:true});await trigger.click();const dialog=page.getByRole('dialog',{name:'Student Walkthrough',exact:true});await expect(dialog).toBeVisible();await expect(dialog.locator('video')).toHaveAttribute('controls','');await expect(page.getByRole('link',{name:'Back to top',exact:true})).toBeHidden();await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);await expect(trigger).toBeFocused();assert.equal(await page.evaluate(()=>scrollY),scroll);assert.ok(await page.evaluate(()=>window.pauseCount)>0);
 assert.deepEqual(errors,[]);assert.deepEqual(blocked,[]);fs.writeFileSync(out+'/result.json',JSON.stringify({captures,platforms,errors,blocked,evidence:'Actual public components in isolated Chromium; mocked Next routing/images and install/media signals. No live installation, playback, backend or physical-device evidence.'},null,2));console.log('Public navigation, tutorial removal, platform/manual installation, install outcomes, video readiness, contacts and responsive/theme checks PASS; '+captures+' captures');
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
