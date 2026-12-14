"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useDisplayMode } from "@/lib/pwa/use-display-mode";
import { getDisplayMode } from "@/lib/pwa/display-mode";
import { detectInstallPlatform, installGuides, type InstallPlatform } from "@/lib/landing-installation";
import styles from "./landing.module.css";
import PlatformIcon from "./platform-icon";

type InstallPrompt = Event & { prompt(): Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
const subscribe = () => () => {};
const detectedPlatform = () => detectInstallPlatform(navigator);
const serverPlatform = (): InstallPlatform => "other";

export default function InstallationGuide() {
    const detected = useSyncExternalStore(subscribe, detectedPlatform, serverPlatform), mode = useDisplayMode();
    const [manual, setManual] = useState<InstallPlatform | null>(null), [available, setAvailable] = useState(false);
    const [busy, setBusy] = useState(false), [installed, setInstalled] = useState(false), [message, setMessage] = useState("");
    const prompt = useRef<InstallPrompt | null>(null);
    const platform = manual ?? detected, guide = installGuides[platform];
    useEffect(() => {
        const offer = (event: Event) => {
            const candidate = event as InstallPrompt;
            if (getDisplayMode() === "standalone" || typeof candidate.prompt !== "function" || !candidate.userChoice) return;
            event.preventDefault(); prompt.current = candidate; setAvailable(true);
        };
        const complete = () => { prompt.current = null; setAvailable(false); setInstalled(true); setMessage("Your browser reports that installation completed. Open ThesiSHS AI from your app icon."); };
        window.addEventListener("beforeinstallprompt", offer); window.addEventListener("appinstalled", complete);
        return () => { window.removeEventListener("beforeinstallprompt", offer); window.removeEventListener("appinstalled", complete); };
    }, []);
    async function install() {
        const current = prompt.current;
        if (!current || busy) return;
        prompt.current = null; setAvailable(false); setBusy(true);
        try {
            await current.prompt(); const choice = await current.userChoice;
            setMessage(choice.outcome === "dismissed" ? "Installation dismissed. Keep using your browser, or follow the manual steps when ready." : "Installation requested. Follow any remaining browser instructions, then look for the app icon.");
        } catch { setMessage("The installation prompt is unavailable. Continue in your browser or use the manual steps below."); }
        finally { setBusy(false); }
    }
    return <div className={styles.installation}>
        <p>Use ThesiSHS AI in your browser, or install this web app for a separate window.</p>
        <div className={styles.installToolbar}><label>Installation instructions for<select value={manual ?? "auto"} onChange={event => setManual(event.target.value === "auto" ? null : event.target.value as InstallPlatform)}><option value="auto">Automatic ({installGuides[detected].label})</option>{Object.entries(installGuides).map(([value, item]) => <option key={value} value={value}>{item.label}</option>)}</select></label>
            {mode === "standalone" ? <p role="status">Running in installed app mode.</p> : installed ? <p>Installed according to your browser.</p> : available && <button type="button" disabled={busy} onClick={() => void install()}>Install App</button>}
        </div>
        <p className={styles.smallNote}>Device detection is a hint. Choose another platform if needed; account access stays the same.</p>
        <p role="status" aria-live="polite">{message}</p>
        <div className={styles.installSteps}><h3 className={styles.platformHeading}><PlatformIcon platform={platform} />{guide.label}</h3><ol className={styles.instructions}>{guide.steps.map(step => <li key={step}>{step}</li>)}</ol>
            <p>No install option? Continue in your browser. Menus vary by version and device policy.</p>{guide.source && <a href={guide.source}>Official installation instructions</a>}
        </div>
        <div className={styles.accessCards}>
            <section><h3>Access</h3><ul><li>Installation is optional. Sign in with your ThesiSHS AI account.</li><li>Your role, group and permissions control available features.</li><li>Internet is required for accounts, records, messages and uploads. No full offline research mode.</li></ul></section>
            <section><h3>Updates</h3><ul><li>Save your work, then reopen or reload while online for current pages.</li><li>Keep your browser updated. You can return through the browser anytime.</li><li>Clearing browser data may reset saved preferences.</li></ul></section>
        </div>
        <h3>Compatibility</h3>
        <div className={styles.tableScroll} role="region" aria-label="Platform compatibility" tabIndex={0}><table className={styles.platformTable}><caption>Browser and installation guidance; availability varies by version and device policy.</caption><thead><tr><th scope="col">Platform</th><th scope="col">Browser</th><th scope="col">Installation</th></tr></thead><tbody>
            <tr><th scope="row"><span><PlatformIcon platform="windows" />Windows</span></th><td>Current Chrome or Edge</td><td>Browser install menu, when offered</td></tr>
            <tr><th scope="row"><span><PlatformIcon platform="macos" />macOS</span></th><td>Current Chrome or Safari</td><td>Chrome install menu; Safari Add to Dock needs Sonoma 14+</td></tr>
            <tr><th scope="row"><span><PlatformIcon platform="android" />Android</span></th><td>Current Chrome</td><td>Install app or Add to Home screen</td></tr>
            <tr><th scope="row"><span><PlatformIcon platform="ios" />iOS / iPadOS</span></th><td>Safari</td><td>Share ? Add to Home Screen</td></tr>
        </tbody></table></div>
        <ul className={styles.installRequirements}>
            <li><strong>Device:</strong> a current browser, PDF support and free space for browser data and downloads are general recommendations. Hardware and minimum OS performance have not been benchmarked.</li>
            <li><strong>Permissions:</strong> enable cookies and JavaScript for account access. Grant only permissions you need.</li>
            <li><strong>Notifications:</strong> installation alone does not enable them. Eligible Student/Adviser accounts can manage available push controls in Settings on supported installed-mobile profiles. Browser support, permission and server configuration still apply.</li>
            <li><strong>Desktop tools:</strong> Student workflows are responsive. Advanced Adviser review, evaluation and reports, and Admin account, group, publication, report and log management require a desktop browser. Installation does not change role permissions.</li>
        </ul>
        <p className={styles.smallNote}>No APK, executable installer or separate native application is included. Installation and notification availability vary by browser and device.</p>
    </div>;
}
