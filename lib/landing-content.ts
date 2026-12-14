// Public researcher and walkthrough metadata only. No account, manuscript or service data.
export type LandingImage = { src: string; width: number; height: number; alt: string };
export type WalkthroughVideo = { src: string; captionsSrc?: string };
// Set only after the owner supplies a reviewed local video (and captions, if available).
export const studentWalkthroughVideo: WalkthroughVideo | null = null;

export const researchers: { name: string; initials: string; image?: LandingImage }[] = [
    { name: "Tupaz, Carmela Rico", initials: "CT" }, { name: "Camacho, Jerymy", initials: "JC" },
    { name: "Yusores, Liam", initials: "LY" }, { name: "Ybarrita, Kent", initials: "KY" },
];
