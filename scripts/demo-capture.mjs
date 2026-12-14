import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createInterface } from 'node:readline/promises';
import { chromium } from '@playwright/test';

// Standalone media tool: no app, database, provider or test-fixture imports.
export const plans = {
  student: [
    ['dashboard', '/dashboard/student'], ['group-and-member-permissions', '/dashboard/student/group'],
    ['research-and-version-history', '/dashboard/student/submissions'],
    ['projects', '/dashboard/student/workspace?tab=projects'],
    ['tasks', '/dashboard/student/workspace?tab=tasks'], ['notes', '/dashboard/student/workspace?tab=notes'],
    ['messages', '/dashboard/student/messages'], ['tracker', '/dashboard/student/tracker'],
    ['repository', '/dashboard/repository'],
  ],
  mra: [
    ['dashboard', '/dashboard/adviser'], ['groups-and-assignments', '/dashboard/adviser/groups'],
    ['submissions', '/dashboard/adviser/submissions'], ['tracker', '/dashboard/adviser/tracker'],
    ['reports', '/dashboard/adviser/reports'], ['messages', '/dashboard/adviser/messages'],
  ],
  ra: [
    ['dashboard', '/dashboard/adviser'], ['assigned-groups', '/dashboard/adviser/groups'],
    ['authorized-submissions', '/dashboard/adviser/submissions'], ['tracker', '/dashboard/adviser/tracker'],
    ['messages', '/dashboard/adviser/messages'],
  ],
  admin: [
    ['dashboard', '/dashboard/admin'], ['users-and-designations', '/dashboard/admin/users'],
    ['groups', '/dashboard/admin/groups'], ['repository-and-publication-readiness', '/dashboard/admin/repository'],
    ['reports-and-export-controls', '/dashboard/admin/reports'], ['activity-logs', '/dashboard/admin/activity-logs'],
    ['announcements', '/dashboard/announcements'],
  ],
};

function options(argv) {
  const result = {};
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i];
    if (['--synthetic-approved', '--mobile', '--manual', '--help', '--dry-run'].includes(key)) result[key.slice(2)] = true;
    else if (['--url', '--role', '--out', '--credentials', '--sessions', '--account', '--submission', '--clearance-paper', '--only', '--hold'].includes(key) && argv[i + 1] && !argv[i + 1].startsWith('--')) result[key.slice(2)] = argv[++i];
    else throw new Error('Invalid arguments. Use --help.');
  }
  return result;
}

// Exact reviewed exports only. Resolve IDs from this deployment's static client
// references before executing its scripts; IDs from another build are not reused.
const safeActions = new Set([
  'getNotificationPreviewAction', 'getGroupMessageUnreadSummaryAction',
  'listMessageConversationsAction', 'getMessageConversationAction', 'getRecentGroupMessagesAction',
  'getOlderGroupMessagesAction', 'getGroupMessageUpdatesAction',
  'readAcademicPresentationAction', 'readRevisionsAction', 'readResearchTrackerAction',
  'readResearchProgressAction', 'listWorkspaceTasksAction', 'listWorkspaceNotesAction',
  'getWorkspaceNoteAction', 'readWorkspaceRevisionReferencesAction',
  'getResearchDemoAvailabilityAction',
  'getGroqResearchPilotAvailabilityAction', 'getAdminInterpretationAvailabilityAction',
  'readGroupPermissionsAction', 'getStudentEvaluationAction',
  // Only a browser preference cookie; service checks own current project. No DB write.
  'rememberStudentProjectAction',
]);

export function discoverReadActions(source, actions) {
  for (const match of source.matchAll(/createServerReference\)\("([a-f0-9]{40,42})",[^;]{0,240}?,"([A-Za-z]+Action)"\)/g)) {
    if (safeActions.has(match[2])) actions.set(match[1], match[2]);
  }
}

async function installGuard(context, origin, bypass, blocked, actions = new Map()) {
  await context.route('**/*', async route => {
    const request = route.request(), url = new URL(request.url());
    const readAction = request.method() === 'POST' && actions.has(request.headers()['next-action']);
    // Block workflow writes, AI calls, telemetry and off-origin capabilities.
    if (url.origin !== origin || !['GET', 'HEAD', 'OPTIONS'].includes(request.method()) && !readAction) {
      blocked.count++;
      return route.abort();
    }
    if (readAction) blocked.allowedReads = (blocked.allowedReads || 0) + 1;
    // Disable automatic redirects so a protection header never follows another origin.
    try {
      const response = await route.fetch({ headers: { ...request.headers(), ...(bypass ? { 'x-vercel-protection-bypass': bypass } : {}) }, maxRedirects: 0 });
      if (url.pathname.startsWith('/_next/static/') && url.pathname.endsWith('.js') && response.status() === 200) {
        const body = await response.body();
        discoverReadActions(body.toString('utf8'), actions);
        return route.fulfill({ response, body });
      }
      return route.fulfill({ response });
    } catch { blocked.count++; return route.abort(); }
  });
}

async function main() {
  const args = options(process.argv.slice(2));
  if (args.help) {
    console.log('node scripts/demo-capture.mjs --url https://DEPLOYED-ORIGIN --role student|mra|ra|admin --synthetic-approved [--credentials PRIVATE.json | --sessions PRIVATE.json | --manual] [--account ID] [--submission ID] [--clearance-paper ID] [--mobile] [--out DIRECTORY] [--only FEATURE,FEATURE] [--hold 4] [--dry-run]');
    return;
  }
  const url = new URL(args.url);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/') throw new Error('Provide a plain HTTPS deployed origin.');
  if (!plans[args.role] || !args['synthetic-approved']) throw new Error('Select one role and confirm owner-approved synthetic-only visible records.');
  if ([args.credentials, args.sessions, args.manual].filter(Boolean).length !== 1) throw new Error('Choose exactly one private authentication method.');
  if (args.submission && !/^[1-9][0-9]*$/.test(args.submission)) throw new Error('Invalid submission ID.');
  if (args['clearance-paper'] && (!/^[1-9][0-9]*$/.test(args['clearance-paper']) || args.role !== 'mra')) throw new Error('Select an authorized MRA clearance paper.');
  const hold = Number(args.hold ?? 4);
  if (!Number.isFinite(hold) || hold < 2 || hold > 30) throw new Error('Hold must be 2–30 seconds.');
  const steps = [...plans[args.role]];
  if (args.submission && ['mra', 'ra'].includes(args.role)) {
    const route = `/dashboard/adviser/submissions/${args.submission}`;
    steps.push(['review-workspace', route], ['revisions', route, 'Revisions'], ['academic-completion', route, 'Academic Completion'], ['ai-assistant-interface', route, 'button:Open AI Research Assistant']);
  }
  if (args['clearance-paper']) steps.push(['printable-clearance', `/research-clearance/${args['clearance-paper']}`]);
  if (args.role === 'student') steps.push(['revision-checklist', '/dashboard/student/submissions', 'Revisions']);
  const selected = steps.filter(([name]) => !args.only || args.only.split(',').includes(name));
  if (!selected.length) throw new Error('Unknown feature.');
  if (args['dry-run']) { console.log(JSON.stringify({ role: args.role, features: selected.map(([feature]) => feature), viewport: [1920, 1080], mobile: Boolean(args.mobile) })); return; }

  const repo = path.resolve(import.meta.dirname, '..');
  const output = path.resolve(args.out || path.join(os.tmpdir(), 'ThesiSHS-DEMO-A'));
  const relative = path.relative(repo, output);
  if (!relative.startsWith('..' + path.sep) && !path.isAbsolute(relative)) throw new Error('Media output must be outside the repository.');
  const run = path.join(output, new Date().toISOString().replace(/[:.]/g, '-'), args.role);
  fs.mkdirSync(run, { recursive: true });
  const manifest = { role: args.role, createdAt: new Date().toISOString(), targetOrigin: url.origin,
    syntheticApproval: 'Explicit owner confirmation required for this run',
    limitations: ['Read-only presentation capture; only exact reviewed read-action exports and the project-preference cookie action are allowed. Other POST requests are blocked.',
      'PDF signing/viewing, AI generation, clearance granting, publication, message sending and exports are not executed.',
      'Mobile is browser viewport emulation, not installed PWA or physical-device acceptance.',
      'Visible controls do not prove successful execution; review images before sharing. Original videos include navigation/loading time.'], captures: [] };
  const save = () => fs.writeFileSync(path.join(run, 'manifest.json'), JSON.stringify(manifest, null, 2));
  save();
  const bypass = process.env.DEMO_PROTECTION_BYPASS;
  const browser = await chromium.launch({ headless: !args.manual });
  try {
    const auth = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1920, height: 1080 } });
    let state;
    try {
      if (args.sessions) {
        const receipt = JSON.parse(fs.readFileSync(args.sessions, 'utf8'));
        const account = receipt.accounts?.find(a => a.role === args.role && (!args.account || String(a.id) === args.account));
        if (!account?.cookie) throw new Error('Private role session absent.');
        // Owner-selected genuine app session; no JWT creation or authority substitution.
        await auth.addCookies([{ name: 'thesishs_session', value: account.cookie, url: url.origin, secure: true, httpOnly: true, sameSite: 'Lax' }]);
      }
      const page = await auth.newPage();
      page.setDefaultTimeout(25000);
      // Protection secret is confined to the requested origin, never an external request.
      await auth.route('**/*', async route => {
        if (new URL(route.request().url()).origin !== url.origin) return args.manual ? route.continue() : route.abort();
        try {
          const response = await route.fetch({ headers: { ...route.request().headers(), ...(bypass ? { 'x-vercel-protection-bypass': bypass } : {}) }, maxRedirects: 0 });
          return route.fulfill({ response });
        } catch { return route.abort(); }
      });
      if (args.credentials || args.manual) {
        await page.goto(url.origin + '/login', { waitUntil: 'domcontentloaded' });
        if (args.manual) {
          const prompt = createInterface({ input: process.stdin, output: process.stdout });
          try { await prompt.question('Complete normal sign-in (and deployment protection if needed), then press Enter. No recording is active. '); }
          finally { prompt.close(); }
        } else {
          const credentials = JSON.parse(fs.readFileSync(args.credentials, 'utf8'));
          const account = credentials[args.role] || credentials.users?.find(a => a.role === args.role && String(a.id) === args.account);
          if (!account?.email || !account?.password) throw new Error('Private credentials absent.');
          await page.getByLabel('Email', { exact: true }).fill(account.email);
          await page.locator('#password').fill(account.password);
          await page.getByRole('button', { name: 'Login', exact: true }).click();
          await page.waitForURL(u => u.origin === url.origin && u.pathname === plans[args.role][0][1]);
        }
      }
      // From here even authentication validation is read-only.
      await auth.unroute('**/*');
      await installGuard(auth, url.origin, bypass, { count: 0 });
      const response = await page.goto(url.origin + plans[args.role][0][1], { waitUntil: 'networkidle', timeout: 45000 });
      if (response?.status() !== 200 || new URL(page.url()).pathname !== plans[args.role][0][1] || !await page.locator('main h1').count()) throw new Error('Authentication or protected target unavailable; no retry.');
      state = await auth.storageState(); // In memory only; never written beside media.
    } finally { await auth.close(); }

    for (const mobile of args.mobile ? [false, true] : [false]) {
      for (const [feature, route, tab] of mobile ? selected.slice(0, 2) : selected) {
        const directory = path.join(run, mobile ? 'mobile-browser' : 'desktop', feature);
        fs.mkdirSync(directory, { recursive: true });
        const viewport = mobile ? { width: 390, height: 844 } : { width: 1920, height: 1080 };
        const context = await browser.newContext({ storageState: state, viewport, deviceScaleFactor: 1,
          isMobile: mobile, hasTouch: mobile, serviceWorkers: 'block', acceptDownloads: false,
          recordVideo: { dir: directory, size: viewport } });
        const blocked = { count: 0 };
        await installGuard(context, url.origin, bypass, blocked);
        // Mask email/phone inputs and visible email text before any frame is painted.
        await context.addInitScript(() => {
          const redact = () => {
            if (!document.documentElement) return;
            if (!document.getElementById('demo-privacy-style')) {
              const style = document.createElement('style'); style.id = 'demo-privacy-style';
              style.textContent = 'input,textarea,[data-demo-private]{filter:blur(12px)!important}';
              document.documentElement.append(style);
            }
            for (const element of document.querySelectorAll('body *')) {
              if (['SCRIPT', 'STYLE'].includes(element.tagName)) continue;
              if ([...element.childNodes].some(n => n.nodeType === Node.TEXT_NODE && /[\w.+-]+@[\w.-]+\.[a-z]{2,}|https?:\/\/\S*(?:token=|signature=)/i.test(n.textContent || ''))) element.setAttribute('data-demo-private', '');
            }
          };
          new MutationObserver(redact).observe(document, { childList: true, subtree: true });
        });
        const page = await context.newPage(), video = page.video();
        page.setDefaultTimeout(25000);
        const item = { feature, role: args.role, layout: mobile ? 'mobile-browser' : 'desktop', viewport, status: 'BLOCKED', screenshot: null, video: null, blockedRequests: 0, limitations: [] };
        try {
          const response = await page.goto(url.origin + route, { waitUntil: 'networkidle', timeout: 45000 });
          if (response?.status() !== 200 || new URL(page.url()).pathname !== new URL(url.origin + route).pathname) throw new Error('Route unavailable.');
          await page.locator('main h1').first().waitFor();
          if (tab) await page.getByRole(tab.startsWith('button:') ? 'button' : 'tab', { name: tab.replace(/^button:/, ''), exact: true }).click();
          await page.evaluate(() => document.fonts.ready);
          await page.locator('[aria-busy="true"]:visible').first().waitFor({ state: 'hidden', timeout: 15000 });
          await page.waitForTimeout(hold * 1000);
          // Full-page screenshots temporarily resize Chromium and can reframe the
          // final video frames. Keep the recorded viewport fixed for both assets.
          await page.screenshot({ path: path.join(directory, 'screenshot.png'), fullPage: false });
          item.screenshot = path.relative(run, path.join(directory, 'screenshot.png'));
          item.status = 'CAPTURED';
        } catch {
          item.limitations.push('Route, authentication, content readiness or requested tab unavailable; raw errors withheld. No automatic retry.');
        } finally {
          await context.close();
          const source = await video.path();
          const target = path.join(directory, 'recording.webm');
          fs.renameSync(source, target);
          item.video = path.relative(run, target);
          item.blockedRequests = blocked.count;
          item.allowedReadRequests = blocked.allowedReads || 0;
          if (blocked.count) item.limitations.push('Client requests blocked by read-only capture policy; some live panels may be unavailable.');
          manifest.captures.push(item); save();
          console.log(`${args.role}/${item.layout}/${feature}: ${item.status}`);
        }
      }
    }
  } catch {
    manifest.limitations.push('Authentication/browser infrastructure blocked this run. No automatic retry; no raw diagnostics or authentication material saved.');
    process.exitCode = 1;
  } finally { await browser.close(); save(); console.log(`Output: ${run}`); }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  main().catch(() => { console.error('Capture configuration or browser startup failed. Check local inputs; secret-bearing errors withheld.'); process.exitCode = 1; });
}
