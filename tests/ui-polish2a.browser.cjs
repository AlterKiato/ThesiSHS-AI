/* eslint-disable @typescript-eslint/no-require-imports */
// Actual presentation components and theme store; identity, routing and reads doubled.
const fs = require('node:fs'), assert = require('node:assert/strict');
const { build } = require('esbuild'), { chromium, expect } = require('@playwright/test');
async function main() {
    const out = 'test-results/ui-polish2a'; fs.mkdirSync(out, { recursive: true });
    const bundle = await build({ write: false, outfile: 'polish.js', bundle: true, platform: 'browser', format: 'iife', jsx: 'automatic',
        define: { 'process.env.NODE_ENV': '"production"', 'process.env': '{}' }, stdin: { resolveDir: process.cwd(), loader: 'tsx', contents: `
import React,{useState}from'react';import{createRoot}from'react-dom/client';
import Home from'./app/page';import Auth from'./app/(auth)/layout';import Shell from'./components/dashboard/dashboard-shell';
import Header,{DashboardIdentityProvider}from'./components/dashboard/dashboard-header';import{ThemeProvider}from'./components/theme-provider';
import{dashboardLinks}from'./lib/constants/dashboard-navigation';
window.model={surface:'landing',role:3,route:'/dashboard/student',mode:'browser',platform:'desktop',mra:false};
function App(){const[,update]=useState(0);window.configure=patch=>{Object.assign(window.model,patch);update(x=>x+1)};const m=window.model;
return <ThemeProvider>{m.surface==='landing'?<Home/>:m.surface==='auth'?<Auth><main className="auth-page"><h1>Welcome back</h1><form className="auth-form"><label>Email<input type="email"/></label><label>Password<input type="password"/></label><button>Log in</button></form></main></Auth>:<DashboardIdentityProvider displayName="Synthetic Account" roleId={m.role}><Shell links={dashboardLinks(m.role)} canViewAdviserReports={m.mra}><main className="dashboard-page"><Header title="Research workspace" description="Follow your research, upcoming work and Adviser feedback."/><section className="dashboard-panel"><h2>Research records</h2><p>Ordinary reading and form surfaces stay off-white.</p><label>Search research<input placeholder="Search by title"/></label><button>Search</button><p className="form-message">Example error feedback</p></section></main></Shell></DashboardIdentityProvider>}</ThemeProvider>}
createRoot(document.getElementById('root')).render(<App/>);` }, plugins: [{ name: 'offline', setup(b) {
            b.onResolve({filter:/^\/images\//},a=>({path:a.path,external:true}));
            b.onResolve({ filter: /^next\/(navigation|link|image)$|use-display-mode$|notification-bell$|automatic-page-refresh$|logout-button$|unread-indicators$/ }, a => ({ path: a.path, namespace: 'offline' }));
            b.onLoad({ filter: /.*/, namespace: 'offline' }, ({ path }) => {
                let contents;
                if (path === 'next/navigation') contents = `export const usePathname=()=>window.model.route;export const useSearchParams=()=>new URLSearchParams();export const useRouter=()=>({refresh(){}});`;
                else if (path === 'next/link') contents = `export default function Link({children,onNavigate,prefetch,...p}){return <a {...p}>{children}</a>}`;
                else if (path === 'next/image') contents = `export default function Image({unoptimized,priority,fill,...p}){return <img {...p}/>}`;
                else if (path.endsWith('use-display-mode')) contents = `export const useDisplayMode=()=>window.model.mode;export const usePwaPlatform=()=>window.model.platform;`;
                else if (path.endsWith('unread-indicators')) contents = `export const useMessageUnread=()=>null;export const unreadLabel=()=>'';export const MessageNavigationBadge=()=>null;`;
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
        for (const width of [1440, 390]) {
            await page.setViewportSize({ width, height: 900 });
            await page.evaluate(() => window.configure({ surface: 'landing' }));
            for (const value of ['Light', 'Dark']) {
                await theme(value); await expect(page.locator('#workflow img')).toHaveCount(2);
                assert.equal(await page.locator('img').evaluateAll(nodes => nodes.every(n => n.complete && n.naturalWidth > 0)), true);
                await expect(page.locator('#walkthrough')).toContainText('Video coming soon');
                await contrast(page.locator('#walkthrough h2')); await contrast(page.locator('#walkthrough p').first());
                await contrast(page.getByRole('link',{name:'Log in',exact:true}).first());
                await expect(page.locator('video')).toHaveCount(0); await capture(`landing-${width}-${value}`);
            }
            await page.evaluate(() => window.configure({ surface: 'auth' })); for(const value of ['Light','Dark']){await theme(value);await capture(`auth-${width}-${value}`);}
        }
        await page.setViewportSize({ width: 1440, height: 900 });
        for (const [role, mra, route, label] of [[3,false,'/dashboard/student','student'],[2,true,'/dashboard/adviser','mra'],[2,false,'/dashboard/adviser','ra'],[1,false,'/dashboard/admin','admin']]) {
            await page.evaluate(patch => window.configure(patch), { surface: 'workspace', role, mra, route });
            for (const value of ['Light','Dark']) {
                await theme(value); await contrast(page.locator('h1')); await contrast(page.locator('.form-message'));
                await contrast(page.getByRole('button',{name:'Change theme',exact:true}).filter({visible:true}).first(),3);
                await capture(`${label}-${value}`);
            }
        }
        await theme('Light'); await page.evaluate(() => window.configure({ role:3, route:'/dashboard/student/submissions',mra:false }));
        const spacing = await page.locator('#workspace-content > main').evaluate(n => ({ padding: getComputedStyle(n).paddingTop, header: getComputedStyle(n.querySelector('header')).paddingTop }));
        assert.deepEqual(spacing, { padding:'16px',header:'0px' }); await capture('student-heading-Light');
        await page.setViewportSize({width:390,height:844}); await page.evaluate(()=>window.configure({mode:'standalone',platform:'android'})); await capture('student-standalone-Light');
        await page.getByRole('button',{name:'Open navigation menu'}).click();
        const drawer=page.getByRole('dialog',{name:'Navigation',exact:true}); await expect(drawer).toBeVisible();
        await contrast(drawer.getByRole('button',{name:'Close navigation menu'}),3); await page.keyboard.press('Escape');
        await page.emulateMedia({colorScheme:'dark'});
        await page.getByRole('button',{name:'Change theme',exact:true}).filter({visible:true}).first().click();await page.getByRole('menuitemradio',{name:'System',exact:true}).click();
        await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
        assert.equal(await page.evaluate(()=>localStorage.getItem('thesishs-theme')),'system');
        assert.deepEqual(errors,[]); assert.deepEqual(blocked,[]);
        fs.writeFileSync(`${out}/presentation.json`,JSON.stringify({scenarios,spacing,errors,blocked,evidence:'Isolated real presentation/theme components; mocked routes, identity and reads. Not authenticated Next, backend, physical device or installed PWA acceptance.'},null,2));
        console.log(`${scenarios} presentation captures and Light/Dark/System, spacing, asset and overflow checks PASS`);
    } finally { await browser.close(); }
}
main().catch(e=>{console.error(e);process.exitCode=1});
