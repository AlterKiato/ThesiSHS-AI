/* eslint-disable @typescript-eslint/no-require-imports */
// Synthetic browser: actual onboarding, shell, navigation, Sheet and ResearchDialog.
// Next routing, identity, notifications and platform are doubles; no backend access.
const fs = require('node:fs'), assert = require('node:assert/strict');
const { build } = require('esbuild'), { chromium, expect } = require('@playwright/test');
async function main() {
    const out = 'test-results/onboard-ux'; fs.mkdirSync(out, { recursive: true });
    const bundle = await build({ write: false, outfile: 'onboard.js', bundle: true, platform: 'browser', format: 'iife', jsx: 'automatic',
        define: { 'process.env.NODE_ENV': '"production"', 'process.env': '{}' }, stdin: { resolveDir: process.cwd(), loader: 'tsx', contents: `
import React,{useState} from 'react';import{createRoot}from'react-dom/client';
import Tour,{StudentTourReplay}from'./components/dashboard/student-onboarding';
import Shell from'./components/dashboard/dashboard-shell';import Dialog from'./components/dashboard/research-dialog';
import{dashboardLinks}from'./lib/constants/dashboard-navigation';
window.model={id:101,role:3,group:false,mode:'browser',platform:'android',route:'/dashboard/student'};
function App(){const[,refresh]=useState(0);const[dialog,setDialog]=useState(false);window.configure=patch=>{Object.assign(window.model,patch);refresh(n=>n+1);};
const m=window.model;const content=<Shell links={dashboardLinks(m.role)} canViewAdviserReports={m.role===2}><main data-onboarding-page={m.route}>
<h1>Student workspace</h1><StudentTourReplay/><p>{m.group?'Group Alpha':'No research group assigned'}</p>
{m.group&&<details data-onboarding-target="academic-status"><summary>View academic status</summary>Academic results</details>}
<button onClick={()=>setDialog(true)}>Open sample form</button><div style={{height:'110vh'}}>Research workspace content</div>
<button>Last page action</button>{dialog&&<Dialog title="Sample form" submitLabel="Save" action={async()=>({success:true,message:'ok'})} onSuccess={()=>setDialog(false)} onClose={()=>setDialog(false)} showCancel><label>Note<input/></label></Dialog>}
</main></Shell>;
return m.role===3?<Tour key={m.id} accountId={m.id}>{content}</Tour>:content;}
createRoot(document.getElementById('root')).render(<App/>);` }, plugins: [{ name: 'offline', setup(b) {
            b.onResolve({ filter: /^next\/(navigation|link)$|use-display-mode$|notification-bell$|automatic-page-refresh$|theme-selector$|logout-button$|dashboard-header$|unread-indicators$/ }, args => ({ path: args.path, namespace: 'offline' }));
            b.onLoad({ filter: /.*/, namespace: 'offline' }, ({ path }) => {
                let contents;
                if (path === 'next/navigation') contents = `export const usePathname=()=>window.model.route;export const useSearchParams=()=>new URLSearchParams();export const useRouter=()=>({refresh(){},push(route){window.pushes=(window.pushes||0)+1;window.configure({route});}});`;
                else if (path === 'next/link') contents = `export default function Link({children,onNavigate,prefetch,...props}){return <a {...props} onClick={e=>{e.preventDefault();window.configure({route:props.href});onNavigate?.();}}>{children}</a>;}`;
                else if (path.endsWith('use-display-mode')) contents = `export const useDisplayMode=()=>window.model.mode;export const usePwaPlatform=()=>window.model.platform;`;
                else if (path.endsWith('dashboard-header')) contents = `export const useDashboardIdentity=()=>({displayName:'Synthetic Student',roleId:window.model.role});`;
                else if (path.endsWith('unread-indicators')) contents = `export const useMessageUnread=()=>null;export const unreadLabel=()=>'';export const MessageNavigationBadge=()=>null;`;
                else if (path.endsWith('automatic-page-refresh')) contents = `export default function Refresh(){return null;}`;
                else contents = `export default function Control(){return <button type="button" aria-label="${path.endsWith('notification-bell') ? 'Notifications' : path.endsWith('theme-selector') ? 'Theme' : 'Sign out'}">${path.endsWith('notification-bell') ? 'Notifications' : path.endsWith('theme-selector') ? 'Theme' : 'Sign out'}</button>;}`;
                return { loader: 'tsx', contents, resolveDir: process.cwd() };
            });
        } }] });
    const css = '@layer theme, base, components, utilities; @layer base {' + fs.readFileSync('node_modules/tailwindcss/preflight.css', 'utf8') + '}\n' + fs.readFileSync('app/globals.css', 'utf8').replace(/^@import.*$/gm, '') + '\n' + bundle.outputFiles.find(f => f.path.endsWith('.css')).text;
    const browser = await chromium.launch({ headless: true, args: ['--disable-gpu'] });
    let checks = 0; const errors = [], blocked = [];
    try {
        const context = await browser.newContext({ reducedMotion: 'reduce' });
        const page = await context.newPage(); page.setDefaultTimeout(8000); page.on('pageerror', e => errors.push(e.message));
        await page.route('**/*', route => {
            const url=route.request().url();
            if(url==='http://localhost:31998/')return route.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div></body></html>'});
            const assets={'/branding/thesishs-mark.svg':'public/branding/thesishs-mark.svg','/branding/thesishs-mark-dark.svg':'public/branding/thesishs-mark-dark.svg','/manrope.woff2':'app/fonts/manrope-variable.woff2','/serif.woff2':'app/fonts/source-serif-4-variable.woff2'};
            const asset=url.startsWith('http://localhost:31998/')&&assets[new URL(url).pathname];
            if(asset)return route.fulfill({path:asset});
            blocked.push(url);return route.abort();
        });
        async function load(width, height, theme) {
            await page.setViewportSize({ width, height }); await page.goto('http://localhost:31998/');
            await page.addStyleTag({ content: css }); await page.evaluate(theme => document.documentElement.dataset.theme = theme, theme);
            await page.addStyleTag({content:'@font-face{font-family:Manrope;src:url(/manrope.woff2)}@font-face{font-family:SourceSerif;src:url(/serif.woff2)}:root{--font-manrope:Manrope;--font-source-serif:SourceSerif}body{font-family:Manrope,Arial,sans-serif}'});
            await page.addScriptTag({ content: bundle.outputFiles.find(f => f.path.endsWith('.js')).text });
            assert.deepEqual(errors, []);
            await page.waitForFunction(() => typeof window.configure === 'function');
        }
        const welcome = () => page.getByRole('dialog', { name: 'Welcome to your Student workspace' });
        const tour = () => page.getByRole('complementary', { name: 'Student workspace tour' });
        async function bounds(locator) {
            const r = await locator.evaluate(n => { const r=n.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,overflow:n.scrollWidth-n.clientWidth}; });
            const size=page.viewportSize(); assert.ok(r.left>=0 && r.top>=0 && r.right<=size.width+1 && r.bottom<=size.height+1 && r.overflow<=1, JSON.stringify(r));
        }
        for (const [width,height,theme,mode,group] of [[1440,900,'light','browser',false],[390,844,'light','browser',false],[390,640,'dark','standalone',true],[320,480,'dark','browser',true]]) {
            await load(width,height,theme); await page.evaluate(() => localStorage.clear());
            // A new account forces a fresh keyed instance, even in a shared browser.
            await page.evaluate(({mode,group}) => window.configure({id:window.model.id+1,mode,group}), {mode,group});
            await expect(welcome()).toBeVisible(); await bounds(welcome());
            await page.keyboard.press('Tab'); assert.equal(await welcome().evaluate(n=>n.contains(document.activeElement)),true);
            await page.keyboard.press('Escape'); await expect(welcome()).toHaveCount(0);
            assert.equal(await page.evaluate(()=>localStorage.getItem('thesishs-student-onboarding-v1:'+window.model.id)),'dismissed');
            await page.getByRole('button',{name:'Replay Student tour'}).click(); await welcome().getByRole('button',{name:'Start tour'}).click();
            await expect(tour()).toBeVisible(); await bounds(tour());
            await expect(tour().getByRole('button',{name:'Back',exact:true})).toBeDisabled();
            await expect(tour().getByRole('heading')).toBeFocused();
            await page.locator('h1').evaluate(n=>n.dataset.researchDirty='true');
            page.once('dialog',d=>d.dismiss());
            await tour().getByRole('button',{name:'Next',exact:true}).click();
            await expect(tour()).toContainText('Step 1 of 12');
            await page.locator('h1').evaluate(n=>delete n.dataset.researchDirty);
            await tour().getByRole('button',{name:'Next',exact:true}).click();
            await tour().getByRole('button',{name:'Back',exact:true}).click();
            await tour().getByRole('button',{name:'Minimize tour'}).click();
            await page.getByRole('button',{name:'Open sample form'}).click();
            const form=page.getByRole('dialog',{name:'Sample form'});await expect(form).toBeVisible();await bounds(form);
            await form.getByRole('textbox').fill('Synthetic note');await page.keyboard.press('Tab');
            page.once('dialog',d=>d.accept());await page.keyboard.press('Escape');await expect(form).toHaveCount(0);
            await page.getByRole('button',{name:'Resume Student tour'}).click();
            await page.screenshot({path:`${out}/${width}-${height}-${theme}-${mode}.png`});
            const destinations=['/dashboard/student','/dashboard/student/group','/dashboard/student/workspace','/dashboard/student/workspace','/dashboard/student/submissions','/dashboard/student/submissions','/dashboard/student/tracker','/dashboard/student/submissions','/dashboard/student/messages','/dashboard/announcements','/dashboard/announcements','/dashboard/guide'];
            for(let i=1;i<destinations.length;i++){
                const before=await page.evaluate(()=>window.pushes||0);
                await tour().getByRole('button',{name:'Next',exact:true}).click();
                assert.equal(await page.evaluate(()=>window.model.route),destinations[i]);
                assert.equal(await page.evaluate(()=>window.pushes||0),before+Number(destinations[i]!==destinations[i-1]));
                if(i===7&&!group)await expect(tour()).toContainText('not visible on this screen');
                await tour().getByRole('button',{name:'Back',exact:true}).click();
                assert.equal(await page.evaluate(()=>window.model.route),destinations[i-1]);
                await tour().getByRole('button',{name:'Next',exact:true}).click();
            }
            await tour().getByRole('button',{name:'Finish',exact:true}).click();
            assert.equal(await page.evaluate(()=>localStorage.getItem('thesishs-student-onboarding-v1:'+window.model.id)),'finished');
            await page.evaluate(()=>window.configure({id:window.model.id+100}));await expect(welcome()).toBeVisible();
            await welcome().getByRole('button',{name:'Skip',exact:true}).click();
            await page.evaluate(()=>window.configure({id:window.model.id-100}));await expect(welcome()).toHaveCount(0);
            if(width<1024){
                await page.getByRole('button',{name:'Open navigation menu'}).click();
                const drawer=page.getByRole('dialog',{name:'Navigation',exact:true});await expect(drawer).toBeVisible();await bounds(drawer);
                await drawer.getByRole('link',{name:'System Guide',exact:true}).click();await expect(drawer).toHaveCount(0);
            }
            checks++;
        }
        // Destination content highlighting and responsive fallback.
        await page.setViewportSize({width:1440,height:900});await page.evaluate(()=>window.configure({platform:'desktop',mode:'browser'}));
        await page.getByRole('button',{name:'Replay Student tour'}).click();await welcome().getByRole('button',{name:'Start tour'}).click();
        await expect(page.locator('[data-student-tour-highlight]')).toHaveCount(1);
        await page.setViewportSize({width:390,height:640});await tour().getByRole('button',{name:'Next',exact:true}).click();
        await expect(page.locator('[data-student-tour-highlight]')).toHaveCount(1);assert.equal(await page.evaluate(()=>window.model.route),'/dashboard/student/group');
        // Same shell keeps role restrictions in both browser and standalone profiles.
        for(const mode of ['browser','standalone'])for(const role of [1,2]){
            await page.evaluate(({mode,role})=>window.configure({mode,role,platform:'android'}),{mode,role});
            await expect(tour()).toHaveCount(0);await expect(page.getByRole('button',{name:'Replay Student tour'})).toHaveCount(0);
            await page.getByRole('button',{name:'Open navigation menu'}).click();
            const drawer=page.getByRole('dialog',{name:'Navigation',exact:true});
            await expect(drawer.getByRole('link',{name:role===1?'Manage Users':'Evaluation Criteria',exact:true})).toHaveCount(0);
            await page.keyboard.press('Escape');checks++;
        }
        // Privacy settings can deny storage: no crash or blocked workspace.
        await page.evaluate(()=>{
            Storage.prototype.getItem=function(){throw new Error('storage denied');};
            Storage.prototype.setItem=function(){throw new Error('storage denied');};
            window.configure({id:9999,role:3});
        });
        await expect(welcome().getByRole('status')).toContainText('storage is unavailable');
        await welcome().getByRole('button',{name:'Start tour'}).click();
        await page.keyboard.press('Escape');await expect(tour()).toHaveCount(0);
        await expect(page.locator('#workspace-content')).toBeFocused();checks++;
        assert.deepEqual(errors,[]);assert.deepEqual(blocked,[]);
        fs.writeFileSync(`${out}/result.json`,JSON.stringify({checks,errors,blocked,evidence:'Synthetic browser with routing/platform/identity doubles. No backend, device or installed-PWA acceptance.'},null,2));
        console.log(`${checks} onboarding/responsive/role scenarios PASS`);
    } finally { await browser.close(); }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
