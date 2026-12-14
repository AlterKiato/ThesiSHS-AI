import type { InstallPlatform } from "@/lib/landing-installation";

// Small monochrome platform cues; visible platform/browser names carry the meaning.
export default function PlatformIcon({ platform }: { platform: InstallPlatform }) {
    return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        {platform === "windows" ? <path d="M3 5 11 4v7H3ZM14 3.5 22 2v9h-8ZM3 14h8v7l-8-1ZM14 14h8v9l-8-1.5Z" /> : platform === "android" ? <><path d="m7 4-2-3m12 3 2-3M4 10a8 8 0 0 1 16 0ZM4 13v5h16v-5M8 18v4m8-4v4M1 12v5m22-5v5" /><path d="M8 7h.01M16 7h.01" /></> : platform === "macos" ? <><path d="M13 6c0-3 2-4 4-4 0 2-1 4-4 4ZM12 8c-3-3-8-1-8 4 0 4 3 10 5 10 1 0 2-1 3-1s2 1 3 1c2 0 4-4 5-7-4-1-4-5-1-7-2-2-5-2-7 0Z" /></> : platform === "ios" ? <><circle cx="12" cy="12" r="10" /><path d="m16 8-2 6-6 2 2-6ZM12 4v1m8 7h-1m-7 7v1m-7-8H4" /></> : <><circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2c5 5 5 15 0 20-5-5-5-15 0-20Z" /></>}
    </svg>;
}
