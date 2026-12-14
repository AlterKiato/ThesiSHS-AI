"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import BrandIdentity from "@/components/brand-identity";
import ThemeSelector from "@/components/theme-selector";
import NavigationIcon from "@/components/dashboard/navigation-icon";
import page from "@/app/page.module.css";
import styles from "./landing.module.css";

const sections = [{ id: "home", label: "Home" }, { id: "workflow", label: "Research Workflow" }, { id: "about", label: "About Us" }, { id: "install", label: "Install App" }];

export default function PublicNavigation() {
    const [active, setActive] = useState("home"), [open, setOpen] = useState(false);
    const header = useRef<HTMLElement>(null), trigger = useRef<HTMLButtonElement>(null);
    useEffect(() => {
        const element = header.current, parent = element?.parentElement;
        if (!element || !parent) return;
        let frame = 0;
        const update = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                parent.style.setProperty("--public-header-height", `${element.offsetHeight}px`);
                const threshold = element.getBoundingClientRect().bottom + 48;
                setActive(sections.reduce((current, section) => (document.getElementById(section.id)?.getBoundingClientRect().top ?? Infinity) <= threshold ? section.id : current, "home"));
            });
        };
        const observer = new ResizeObserver(update); observer.observe(element);
        window.addEventListener("scroll", update, { passive: true }); window.addEventListener("resize", update); update();
        return () => { observer.disconnect(); cancelAnimationFrame(frame); window.removeEventListener("scroll", update); window.removeEventListener("resize", update); parent.style.removeProperty("--public-header-height"); };
    }, []);
    useEffect(() => {
        if (!open) return;
        const outside = (event: PointerEvent) => { if (event.target instanceof Node && !header.current?.contains(event.target)) setOpen(false); };
        document.addEventListener("pointerdown", outside);
        return () => document.removeEventListener("pointerdown", outside);
    }, [open]);
    return <header ref={header} className={`${page.header} ${styles.stickyHeader} academic-navigation`} id="top" onKeyDown={event => {
        if (event.key === "Escape" && open) { event.preventDefault(); setOpen(false); trigger.current?.focus(); }
    }}>
        <Link href="/" className={page.brand} aria-label="ThesiSHS AI home"><BrandIdentity /></Link>
        <button ref={trigger} type="button" className={styles.menuTrigger} aria-label="Public navigation" title="Navigation" aria-expanded={open} aria-controls="public-sections" onClick={() => setOpen(!open)}><NavigationIcon name={open ? "close" : "menu"} size={20} /></button>
        <nav id="public-sections" aria-label="Page sections" className={`${page.sectionNavigation} ${styles.sectionLinks}`} data-open={open}>
            {sections.map(section => <a key={section.id} href={`#${section.id}`} aria-current={active === section.id ? "location" : undefined} onClick={() => setOpen(false)}>{section.label}</a>)}
        </nav>
        <div className={page.headerActions}><nav aria-label="Account"><Link href="/login" className={page.primaryAction}>Log in</Link></nav><ThemeSelector /></div>
    </header>;
}

export function BackToTop() {
    const [scrolled, setScrolled] = useState(false), [footerVisible, setFooterVisible] = useState(false);
    useEffect(() => {
        let frame = 0;
        const update = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => setScrolled(window.scrollY > Math.max(600, window.innerHeight))); };
        const footer = document.getElementById("contact"), observer = new IntersectionObserver(entries => setFooterVisible(entries[0].isIntersecting));
        if (footer) observer.observe(footer);
        window.addEventListener("scroll", update, { passive: true }); update();
        return () => { cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener("scroll", update); };
    }, []);
    return scrolled && !footerVisible ? <a href="#home" className={styles.backToTop} aria-label="Back to top" title="Back to top"><NavigationIcon name="chevron-up" size={20} /></a> : null;
}
