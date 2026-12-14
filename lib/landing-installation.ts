import { detectPwaPlatform } from "./pwa/platform";

export type InstallPlatform = "windows" | "macos" | "android" | "ios" | "other";
export function detectInstallPlatform(source: { userAgent: string; maxTouchPoints?: number }): InstallPlatform {
    const platform = detectPwaPlatform(source);
    if (platform === "android" || platform === "ios") return platform;
    if (platform === "desktop" && /Windows NT/i.test(source.userAgent)) return "windows";
    if (platform === "desktop" && /Macintosh/i.test(source.userAgent)) return "macos";
    return "other";
}
export const installGuides: Record<InstallPlatform, { label: string; steps: string[]; source?: string }> = {
    windows: { label: "Windows", steps: ["Open this site in an up-to-date Chrome or Microsoft Edge browser.", "In Chrome, use the address-bar Install icon when offered, or More → Cast, save, and share → Install page as app. In Edge, look under Settings and more → More tools → Apps → Install this site as an app.", "Confirm the browser's instructions. Launch from your app shortcut or browser app list."], source: "https://support.microsoft.com/en-us/edge/install-manage-or-uninstall-apps-in-microsoft-edge" },
    macos: { label: "macOS", steps: ["Open this site in Safari on macOS Sonoma 14 or later, or in an up-to-date Chrome browser.", "In Safari, choose File → Add to Dock (or Share → Add to Dock), then Add. In Chrome, use the Install icon or More → Cast, save, and share → Install page as app when available.", "Launch the saved app from the Dock, Applications or your browser's app list. You may need to sign in again."], source: "https://support.apple.com/en-ca/104996" },
    android: { label: "Android", steps: ["Open this site in an up-to-date Chrome browser.", "Open More beside the address bar → Install and create shortcut → Install. Menu labels may also say Install app or Add to Home screen.", "Follow the browser prompt, then open ThesiSHS AI from your home screen or app launcher."], source: "https://support.google.com/chrome/answer/9658361?hl=en&co=GENIE.Platform%3DAndroid" },
    ios: { label: "iOS / iPadOS", steps: ["Open this site in Safari on your iPhone or iPad.", "Open Share (from Page Menu if needed) ? Add to Home Screen.", "On iPad, check View More. If the action is missing, check Edit Actions.", "Turn on Open as Web App when shown, tap Add, then launch from the home-screen icon."], source: "https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/27/ios/27" },
    other: { label: "Other / browser access", steps: ["Open this site in a current browser with JavaScript and cookies enabled.", "Continue in the browser using Log in or Create a Student account. Installation is optional.", "If your browser offers Install app or Add to Home Screen, follow its instructions. Otherwise, bookmark the site for easy access."] },
};
