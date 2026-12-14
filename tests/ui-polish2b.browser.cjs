/* eslint-disable @typescript-eslint/no-require-imports */
// Actual presentation components and theme store; identity, routing and reads doubled.
const fs = require('node:fs'), assert = require('node:assert/strict');
const { build } = require('esbuild'), { chromium, expect } = require('@playwright/test');
async function main() {
    const out = 'test-results/ui-polish2b'; fs.mkdirSync(out, { recursive: true });
    const bundle = await build({ write: false, outfile: 'polish2b.js', bundle: true, platform: 'browser', format: 'iife', jsx: 'automatic',
        define: { 'process.env.NODE_ENV': '"production"', 'process.env': '{}' }, stdin: { resolveDir: process.cwd(), loader: 'tsx', contents: `
import React,{useState}from'react';import{createRoot}from'react-dom/client';
import Shell from'./components/dashboard/dashboard-shell';import Header,{DashboardIdentityProvider}from'./components/dashboard/dashboard-header';
import{ThemeProvider,useTheme}from'./components/theme-provider';import{dashboardLinks}from'./lib/constants/dashboard-navigation';
import Workspace from'./components/dashboard/messaging/messaging-workspace';import{Context}from'./components/dashboard/messaging/messaging-context';
import TrackerLoading from'./app/dashboard/student/tracker/loading';
const group={groupId:1,name:'Synthetic research group',strand:'STEM',section:'A',canRead:true,canSend:true};const visible=()=>{};
const messages=Array.from({length:40},(_,i)=>({id:i+1,groupId:1,senderId:i%2?20:30,senderName:'Synthetic Student',content:'Synthetic message '+i+' '+('research '.repeat(12)),createdAt:'2026-12-02T08:'+String(i).padStart(2,'0')+':00Z'}));
window.model={surface:'ordinary',role:3,route:'/dashboard/student',mode:'browser',platform:'desktop',mra:false};
function ThemeBridge(){window.selectTheme=useTheme().select;return null;}
function App(){const[,update]=useState(0);const[draft,setDraft]=useState('');window.configure=patch=>{Object.assign(window.model,patch);update(x=>x+1)};const m=window.model;
const client={select(){},draft:setDraft,send(){window.sends=(window.sends||0)+1},acknowledgeDisplayed(){},retry(){}};
const view={selected:1,phase:'ready',conversation:group,conversations:[group],messages,draft,ackBoundary:null,loadingOlder:false,hasOlder:false,nextOffset:null,unread:null,notice:'',uncertain:false,sending:false};
return <ThemeProvider><ThemeBridge/><DashboardIdentityProvider displayName="Synthetic Account" roleId={m.role}><Shell links={dashboardLinks(m.role)} canViewAdviserReports={m.mra}>
{m.surface==='messages'?<Context.Provider value={{client,view,userId:20,roleId:3,base:'/dashboard/student/messages',setPageConversationVisible:visible}}><Workspace/></Context.Provider>:m.surface==='skeleton'?<TrackerLoading/>:<main className="dashboard-page"><Header title="Research workspace" description="Follow your research, upcoming work and Adviser feedback."/><section className="dashboard-panel"><h2>Research records</h2><p>Synthetic content to check the common page boundary.</p></section></main>}
</Shell></DashboardIdentityProvider></ThemeProvider>}
createRoot(document.getElementById('root')).render(<App/>);` }, plugins: [{ name: 'offline', setup(b) {
            b.onResolve({filter:/^\/images\//},a=>({path:a.path,external:true}));
            b.onResolve({ filter: /^next\/(navigation|link|image)$|use-display-mode$|notification-bell$|automatic-page-refresh$|logout-button$|unread-indicators$/ }, a => ({ path: a.path, namespace: 'offline' }));
            b.onLoad({ filter: /.*/, namespace: 'offline' }, ({ path }) => {
                let contents;
                if (path === 'next/navigation') contents = `export const usePathname=()=>window.model.route;export const useSearchParams=()=>new URLSearchParams();export const useRouter=()=>({refresh(){}});`;
                else if (path === 'next/link') contents = `export default function Link({children,onNavigate,prefetch,...p}){return <a {...p}>{children}</a>}`;
                else if (path === 'next/image') contents = `export default function Image({unoptimized,priority,fill,...p}){return <img {...p}/>}`;
                else if (path.endsWith('use-display-mode')) contents = `export const useDisplayMode=()=>window.model.mode;export const usePwaPlatform=()=>window.model.platform;`;
                else if (path.endsWith('unread-indicators')) contents = `export const useMessageUnread=()=>null;export const unreadLabel=()=>'';export const MessageNavigationBadge=()=>null;export const UnreadBadge=()=>null;`;
                else if (path.endsWith('automatic-page-refresh')) contents = `export default function Refresh(){return null}`;
                else contents = `export default function Control(){return <button aria-label="${path.endsWith('notification-bell') ? 'Notifications' : 'Sign out'}">${path.endsWith('notification-bell') ? 'Alerts' : 'Sign out'}</button>}`;
                return { loader: 'tsx', contents, resolveDir: process.cwd() };
            });
        } }] });
    const css = '@layer theme, base, components, utilities; @layer base {' + fs.readFileSync('node_modules/tailwindcss/preflight.css', 'utf8') + '}\n' + fs.readFileSync('app/globals.css', 'utf8').replace(/^@import.*$/gm, '') + '\n' + bundle.outputFiles.find(f => f.path.endsWith('.css')).text;
    const browser = await chromium.launch({ headless: true, args: ['--disable-gpu'] });
    const errors = [], blocked = []; let scenarios = 0;
    try {
        const page = await browser.newPage({ reducedMotion: 'reduce' }); page.setDefaultTimeout(8000);
        page.on('pageerror', e => errors.push(e.message));
        await page.route('**/*', route => {
            const url = new URL(route.request().url());
            if (url.origin !== 'http://localhost:31997') { blocked.push(url.origin); return route.abort(); }
            if (url.pathname === '/') return route.fulfill({ contentType: 'text/html', body: '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color"></head><body><div id="root"></div></body></html>' });
            const file = url.pathname === '/manrope.woff2' ? 'app/fonts/manrope-variable.woff2' : url.pathname === '/serif.woff2' ? 'app/fonts/source-serif-4-variable.woff2' : `public${url.pathname}`;
            if (!url.pathname.includes('..') && fs.existsSync(file)) return route.fulfill({ path: file });
            blocked.push(url.pathname); return route.abort();
        });
        await page.goto('http://localhost:31997/'); await page.addStyleTag({ content: css });
        await page.addStyleTag({ content: '@font-face{font-family:Manrope;src:url(/manrope.woff2)}@font-face{font-family:SourceSerif;src:url(/serif.woff2)}:root{--font-manrope:Manrope;--font-source-serif:SourceSerif}' });
        await page.addScriptTag({ content: bundle.outputFiles.find(f => f.path.endsWith('.js')).text });
        async function theme(value) {
            if(!await page.getByRole('button', { name: 'Change theme', exact: true }).filter({ visible: true }).count()){await page.evaluate(value=>window.selectTheme(value.toLowerCase()),value);return;}
            await page.getByRole('button', { name: 'Change theme', exact: true }).filter({ visible: true }).first().click();
            await page.getByRole('menuitemradio', { name: value, exact: true }).click();
            await expect(page.locator('html')).toHaveAttribute('data-theme', value.toLowerCase());
        }
        async function capture(name) {
            await page.evaluate(() => document.fonts.ready);
            assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${name}: horizontal overflow`);
            await page.screenshot({ path: `${out}/${name}.png`, fullPage: true }); scenarios++;
        }
        async function contrast(locator, minimum = 4.5) {
            const ratio = await locator.evaluate(n => {
                const luminance = value => {
                    const c = value.match(/[\d.]+/g).slice(0,3).map(Number).map(x => x / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4);
                    return c[0] * .2126 + c[1] * .7152 + c[2] * .0722;
                };
                let parent = n, background;
                do { background = getComputedStyle(parent).backgroundColor; parent = parent.parentElement; } while (parent && background === 'rgba(0, 0, 0, 0)');
                const a = luminance(getComputedStyle(n).color), b = luminance(background);
                return (Math.max(a,b) + .05) / (Math.min(a,b) + .05);
            });
            assert.ok(ratio >= minimum, `Contrast ${ratio.toFixed(2)} < ${minimum}`);
        }
        const measurements=[];
        async function geometry(selector){return page.locator(selector).evaluate(n=>{const r=n.getBoundingClientRect(),s=getComputedStyle(n);return {x:r.x,y:r.y,width:r.width,height:r.height,padding:s.padding,margin:s.margin,borderRadius:s.borderRadius}})}
        for(const [width,mode,platform] of [[1920,'browser','desktop'],[1280,'browser','desktop'],[390,'browser','android'],[390,'standalone','android']]){
            await page.setViewportSize({width,height:900});
            await page.evaluate(p=>window.configure(p),{surface:'ordinary',role:3,route:'/dashboard/student',mode,platform,mra:false});
            let commonX;
            for(const route of ['/dashboard/student','/dashboard/student/group','/dashboard/student/submissions']){
                await page.evaluate(route=>window.configure({route}),route);
                await theme('Light');const light={main:await geometry('#workspace-content > main'),heading:await geometry('h1'),header:await geometry('#workspace-content > main > header')};
                await contrast(page.locator('h1'));await theme('Dark');
                assert.deepEqual({main:await geometry('#workspace-content > main'),heading:await geometry('h1'),header:await geometry('#workspace-content > main > header')},light,'Theme changes must preserve Student geometry');
                const gutter=width>=1440?32:width>=1024?24:16;
                const padding=light.main.padding.split(' ').map(parseFloat);assert.equal(padding[1],gutter);
                assert.ok(light.main.width<=1280);if(commonX===undefined)commonX=light.heading.x;else assert.equal(light.heading.x,commonX);
                measurements.push({width,mode,route,...light});
            }
            await theme('Light');await capture('student-'+width+'-'+mode);
            await page.evaluate(()=>window.configure({surface:'messages',route:'/dashboard/student/messages'}));
            let light;
            for(const value of ['Light','Dark']){
                await theme(value);const main=await geometry('#workspace-content > main');const heading=await geometry('h1');
                assert.equal(heading.x,commonX,JSON.stringify({width,mode,main,heading,commonX}));assert.ok(main.width<=1280);
                const workspace=await geometry('main > [data-adviser]');assert.equal(workspace.x,heading.x);
                const history=page.getByLabel('Message history',{exact:true}),composer=page.getByRole('textbox',{name:'Message',exact:true});
                await expect(composer).toBeVisible();const box=await composer.boundingBox();
                assert.ok(box.y+box.height<=900-(mode==='standalone'?72:0)+1,'Composer stays above bottom navigation');
                assert.ok(await history.evaluate(n=>n.scrollHeight>n.clientHeight),'Messages scroll internally');
                assert.ok(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+2),'No page-height overflow');
                if(light)assert.deepEqual({main,heading,workspace},light,'Message geometry matches between themes');else light={main,heading,workspace};
                await capture('messages-'+width+'-'+mode+'-'+value);
            }
            const composer=page.getByRole('textbox',{name:'Message',exact:true});await composer.fill('Synthetic draft preserved');
            await theme('Light');await expect(composer).toHaveValue('Synthetic draft preserved');
            await page.evaluate(()=>window.configure({surface:'skeleton',route:'/dashboard/student/tracker'}));
            for(const value of ['Light','Dark']){await theme(value);await expect(page.locator('[data-skeleton="tracker"]')).toBeVisible();await expect(page.getByRole('status')).toHaveCount(1);await expect(page.locator('[data-skeleton] button,[data-skeleton] input')).toHaveCount(0);await capture('tracker-loading-'+width+'-'+mode+'-'+value);}
        }
        await page.setViewportSize({width:1440,height:900});
        for(const [role,mra,label]of [[1,false,'admin'],[2,true,'mra'],[2,false,'ra']]){
            await page.evaluate(p=>window.configure(p),{surface:'ordinary',mode:'browser',platform:'desktop',role,mra,route:role===1?'/dashboard/admin':'/dashboard/adviser'});
            await theme('Light');await contrast(page.locator('[data-desktop-navbar] a[aria-current="page"]').first());await capture(label+'-navigation-Light');
        }
        await page.setViewportSize({width:390,height:900});await page.evaluate(()=>window.configure({role:3,route:'/dashboard/student',mode:'standalone',platform:'android'}));
        await page.getByRole('button',{name:'Open navigation menu'}).click();const drawer=page.getByRole('dialog',{name:'Navigation',exact:true});await expect(drawer).toBeVisible();await contrast(drawer.getByRole('button',{name:'Close navigation menu'}),3);await capture('student-drawer-Light');await page.keyboard.press('Escape');
        assert.equal(await page.evaluate(()=>window.sends||0),0);
        assert.deepEqual(errors,[]); assert.deepEqual(blocked,[]);
        fs.writeFileSync(`${out}/presentation.json`,JSON.stringify({scenarios,measurements,errors,blocked,evidence:'Isolated real presentation/theme components; mocked routes, identity and reads. Not authenticated Next, backend, physical device or installed PWA acceptance.'},null,2));
        console.log(`${scenarios} delta captures; theme geometry, Student boundaries, navigation contrast, Messages scrolling/composer and Tracker skeleton PASS`);
    } finally { await browser.close(); }
}
main().catch(e=>{console.error(e);process.exitCode=1});
