/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require('node:fs'), assert = require('node:assert/strict');
const { build } = require('esbuild'), { chromium, expect } = require('@playwright/test');
async function main() {
    const out = 'test-results/ai-ops05-browser'; fs.mkdirSync(out, { recursive: true });
    const result = await build({ write: false, outfile: 'chat.js', bundle: true, platform: 'browser', format: 'iife', jsx: 'automatic',
        define: { 'process.env.NODE_ENV': '"production"' }, stdin: { resolveDir: process.cwd(), loader: 'tsx', contents: `
import React from 'react';import{createRoot}from'react-dom/client';import Assistant from'./components/dashboard/adviser-research-assistant';import Admin from'./components/dashboard/developer-ai-evaluation';
window.model={available:true,calls:[],hold:false,error:false,quota:false,access:true};
const root=createRoot(document.getElementById('root'));window.mount=()=>root.render(<><Assistant submissionId={10}><main><h1>Adviser research workspace</h1></main></Assistant><Admin feature="admin"/></>);window.mount();
` }, plugins: [{ name: 'offline-actions', setup(b) {
            b.onResolve({ filter: /^@\/lib\/actions\/adviser-research-assistant.action$/ }, () => ({ path: 'actions', namespace: 'offline' }));
            b.onResolve({filter:/^@\/lib\/actions\/developer-ai-evaluation.action$/},()=>({path:'admin-actions',namespace:'offline-admin'}));
            b.onLoad({filter:/.*/,namespace:'offline-admin'},()=>({loader:'js',contents:`export async function getDeveloperEvaluationAvailabilityAction(){return {available:true,budget:{remaining:3,accountRemaining:3,globalRemaining:10,busy:false,waitSeconds:0},syntheticBands:{totalUsers:'5-9',totalGroups:'10-19',totalResearchPapers:'10-19',totalPublishedPapers:'5-9'}}}export async function runDeveloperEvaluationAction(){return {mode:'generated',feature:'admin',analysis:{observations:[{text:'Fictional published papers occupy the lower supplied band.',metricIds:['totalPublishedPapers']}],attention:[{text:'Verify publication readiness before drawing conclusions.',metricIds:['totalPublishedPapers']}],actions:[{text:'Discuss publication prerequisites with responsible staff.',metricIds:['totalPublishedPapers']}],limitations:[{text:'No dates or review backlog were supplied.',metricIds:[]}]}}}`}));
            b.onLoad({ filter: /.*/, namespace: 'offline' }, () => ({ loader: 'js', contents: `
export async function getResearchDemoAvailabilityAction(){return window.model.access?{success:true,recoveryContext:{accountId:2,submissionId:10,version:'v1',mode:'synthetic',authority:'research'}}:{success:false};}
export async function getResearchChatAvailabilityAction(){return window.model.available?{available:true,accountId:2,inputMode:'flexible-synthetic',expiresAt:new Date(Date.now()+3600000).toISOString(),budget:{remaining:window.model.quota?0:3,accountRemaining:window.model.quota?0:3,globalRemaining:10,busy:false,waitSeconds:0}}:{available:false};}
export async function runResearchChatAction(input){window.model.calls.push(input);while(window.model.hold)await new Promise(resolve=>setTimeout(resolve,20));if(window.model.error)return{success:false,mode:'privacy',message:'This text is not approved for synthetic processing.'};return{success:true,accountId:2,exchange:{question:input.question,excerpt:input.excerpt,answer:'Consider aligning the study question, sampling strategy and analysis.\\nHuman review is required.',receipt:'a'.repeat(64),expiresAt:Date.now()+1800000}};}
` }));
        } }] });
    const css = fs.readFileSync(require.resolve('tailwindcss/preflight.css'), 'utf8') + '\n' + fs.readFileSync('app/globals.css', 'utf8').replace(/^@import.*$/gm, '') + '\n' + result.outputFiles.find(f => f.path.endsWith('.css')).text;
    const browser = await chromium.launch({ headless: true, args: ['--disable-gpu'] });
    const errors = [], blocked = []; let checks = 0;
    try {
        const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
        const page = await context.newPage(); page.setDefaultTimeout(10000); page.on('pageerror', e => errors.push(e.message));
        await page.route('**/*', route => route.request().url() === 'http://localhost:31999/' ? route.fulfill({ contentType: 'text/html', body: '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div></body></html>' }) : (blocked.push(route.request().url()), route.abort()));
        for (const [width, height, theme] of [[1440,900,'light'],[390,844,'light'],[390,640,'dark'],[768,900,'dark']]) {
            await page.setViewportSize({ width, height }); await page.goto('http://localhost:31999/');
            await page.addStyleTag({ content: css }); await page.evaluate(theme => document.documentElement.dataset.theme = theme, theme);
            await page.addScriptTag({ content: result.outputFiles.find(f => f.path.endsWith('.js')).text });
            await page.getByRole('button', { name: 'Open AI Research Assistant', exact: true }).click();
            const panel = page.getByRole('dialog', { name: 'AI Research Assistant', exact: true });
            await expect(panel).toBeVisible(); const q = panel.getByRole('textbox', { name: 'Research question' });await panel.getByRole('checkbox').check();
            await panel.getByText('Paste a research excerpt (optional)', { exact: true }).click();
            await panel.getByRole('textbox', { name: 'Research excerpt' }).fill('A fictional study used a short questionnaire.');
            await q.fill('How can this fictional study improve its method?');
            await page.evaluate(() => window.model.hold = true);
            await panel.getByRole('button', { name: 'Send message', exact: true }).click();
            await expect(panel.getByRole('status')).toHaveText('Preparing research guidance...');
            await expect(panel.getByRole('button', { name: 'Send message', exact: true })).toBeDisabled();
            await page.evaluate(() => window.model.hold = false);
            await expect(panel.getByRole('button', { name: 'Copy response 1' })).toBeVisible();
            await panel.getByRole('button', { name: 'Copy response 1' }).click();
            assert.match(await page.evaluate(() => navigator.clipboard.readText()), /sampling strategy/);
            await q.fill('What should I verify next?'); await panel.getByRole('button', { name: 'Send message', exact: true }).click();
            await expect(panel.getByRole('button', { name: 'Copy response 2' })).toBeVisible();
            const calls = await page.evaluate(() => window.model.calls); assert.equal(calls.length, 2);assert.equal(calls[0].syntheticContentConfirmed,true); assert.equal(calls[1].history[0].question, calls[0].question); assert.equal(calls[0].excerpt, 'A fictional study used a short questionnaire.');
            await page.screenshot({ path: `${out}/${width}-${height}-${theme}.png` });
            const geometry = await panel.evaluate(node => { const rect = node.getBoundingClientRect(); return { left:rect.left,right:rect.right,top:rect.top,bottom:rect.bottom,overflow:node.scrollWidth-node.clientWidth }; });
            assert.ok(geometry.left >= 0 && geometry.right <= width && geometry.top >= 0 && geometry.bottom <= height && geometry.overflow <= 1, JSON.stringify(geometry));
            await panel.getByRole('button', { name: 'Clear conversation', exact: true }).click();
            await expect(panel.getByRole('button', { name: 'Copy response 1' })).toHaveCount(0); await expect(q).toHaveValue('');
            assert.equal(await panel.getByRole('textbox', { name: 'Research excerpt' }).inputValue(), '');
            await expect(panel.getByRole('checkbox')).not.toBeChecked();await panel.getByRole('checkbox').check();await page.evaluate(() => window.model.error = true); await q.fill('Unapproved request'); await panel.getByRole('button', { name: 'Send message', exact: true }).click();
            await expect(panel.getByRole('status')).toContainText('not approved');
            await page.evaluate(() => window.model.quota = true); await panel.getByRole('button', { name: 'Refresh availability', exact: true }).click();
            await expect(panel.getByText(/Daily quota exhausted/)).toBeVisible(); await expect(panel.getByRole('button', { name: 'Send message', exact: true })).toBeDisabled();
            assert.deepEqual(await page.evaluate(() => ({ local:localStorage.length,session:sessionStorage.length })), { local:0,session:0 });
            await panel.getByRole('button', { name: 'Close AI Research Assistant', exact: true }).click();
            await expect(panel).toHaveCount(0);
            await page.getByText(/^AI Evaluation . Synthetic Data$/).click();await page.getByRole('button',{name:'Generate AI evaluation',exact:true}).click();
            for(const title of ['Key observations','Areas requiring attention','Suggested administrative actions','Data limitations'])await expect(page.getByRole('heading',{name:title,exact:true})).toBeVisible();
            checks++;
        }
        assert.deepEqual(errors, []); assert.deepEqual(blocked, []);
        fs.writeFileSync(`${out}/result.json`, JSON.stringify({ checks, errors, blocked, evidence:'Synthetic browser, mocked actions; no authenticated runtime or provider acceptance' }, null, 2));
        console.log(`${checks} responsive Light/Dark scenarios PASS; input, follow-up, loading, clipboard, clear, privacy error, quota and memory-only storage PASS`);
    } finally { await browser.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
