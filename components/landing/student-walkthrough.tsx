"use client";

import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import NavigationIcon from "@/components/dashboard/navigation-icon";
import type { WalkthroughVideo } from "@/lib/landing-content";
import page from "@/app/page.module.css";
import styles from "./landing.module.css";

const Context = createContext<(() => void) | null>(null);
export function WalkthroughProvider({ video, children }: { video: WalkthroughVideo | null; children: ReactNode }) {
    const [open, setOpen] = useState(false), player = useRef<HTMLVideoElement>(null);
    const pausedFocus = useRef<HTMLElement | null>(null);
    return <Context.Provider value={video ? () => { pausedFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null; setOpen(true); } : null}>
        {children}
        {video && <Dialog.Root open={open} onOpenChange={value => { if (!value) player.current?.pause(); setOpen(value); }}><Dialog.Portal>
            <Dialog.Overlay className={styles.videoOverlay} /><Dialog.Content className={styles.videoDialog} onCloseAutoFocus={event => { event.preventDefault(); pausedFocus.current?.focus({ preventScroll: true }); }}>
                <div className={styles.videoHeading}><Dialog.Title>Student Walkthrough</Dialog.Title><Dialog.Close asChild><button type="button" aria-label="Close Student walkthrough" title="Close"><NavigationIcon name="close" size={20} /></button></Dialog.Close></div>
                <Dialog.Description>Watch the guided Student workflow. Use the player controls to start or pause.</Dialog.Description>
                <video ref={player} src={video.src} controls playsInline preload="metadata">{video.captionsSrc && <track kind="captions" src={video.captionsSrc} srcLang="en" label="English" default />}Your browser does not support embedded video. <a href={video.src}>Open the Student walkthrough video</a>.</video>
            </Dialog.Content>
        </Dialog.Portal></Dialog.Root>}
    </Context.Provider>;
}
export function WalkthroughAction() {
    const play = useContext(Context);
    return play ? <button type="button" className={`${page.textAction} ${styles.walkthroughAction}`} onClick={play}>Watch Student Walkthrough</button>
        : <a href="#walkthrough" className={page.textAction} aria-label="Watch Student Walkthrough — coming soon">Watch Student Walkthrough</a>;
}
