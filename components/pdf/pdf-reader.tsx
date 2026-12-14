"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import { version } from "pdfjs-dist/package.json";
import { detectChapterHeadings, embeddedChapters, pageLines, searchPages, type Chapter } from "@/lib/pdf/outline";
import styles from "./pdf-reader.module.css";

const assets = `/api/pdf-engine/${version}/`;
type Fit = "width" | "page" | "zoom";
function PdfPage({ pdf, number, root, width, height, fit, zoom, text, active }: {
    pdf: PDFDocumentProxy; number: number; root: HTMLDivElement | null; width: number; height: number; fit: Fit; zoom: number; text: string; active: boolean;
}) {
    const element = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null);
    const [near, setNear] = useState(number === 1), [size, setSize] = useState({ width: 612, height: 792 }), [error, setError] = useState(false), [ready, setReady] = useState(false);
    const scale = fit === "zoom" ? zoom : Math.max(.1, Math.min((width - 32) / size.width, fit === "page" ? (height - 56) / size.height : Infinity));
    useEffect(() => {
        const observer = new IntersectionObserver(entries => setNear(entries[0].isIntersecting), { root, rootMargin: "600px 0px" });
        if (element.current) observer.observe(element.current);
        return () => observer.disconnect();
    }, [root]);
    useEffect(() => {
        if (!near) return;
        let alive = true, render: RenderTask | undefined;
        const target = canvas.current;
        void (async () => {
            try {
                const page = await pdf.getPage(number);
                if (!alive || !target) return;
                const natural = page.getViewport({ scale: 1 });
                if (natural.width !== size.width || natural.height !== size.height) { setSize({ width: natural.width, height: natural.height }); return; }
                const viewport = page.getViewport({ scale });
                const density = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(2_000_000 / (viewport.width * viewport.height)));
                target.width = Math.max(1, Math.floor(viewport.width * density)); target.height = Math.max(1, Math.floor(viewport.height * density));
                render = page.render({ canvas: target, viewport, transform: [density, 0, 0, density, 0, 0] });
                await render.promise;
                if (alive) setReady(true);
            } catch { if (alive) setError(true); }
        })();
        return () => { alive = false; render?.cancel(); if (target) { target.width = 0; target.height = 0; } };
    }, [pdf, number, near, scale, size.width, size.height]);
    return <section ref={element} className={styles.page} data-pdf-page={number} data-search-match={active} aria-label={`PDF page ${number}`} style={{ width: Math.max(1, size.width * scale) }}>
        <div className={styles.paper} style={{ aspectRatio: `${size.width} / ${size.height}` }}>
            <canvas ref={canvas} width={0} height={0} role="img" aria-label={`Manuscript page ${number}. Extracted text is available below.`} style={{ width: "100%", height: "100%" }} />
            {(!ready || error) && <p className={styles.pageStatus}>{error ? "This page could not render. Try reopening the PDF or download the original." : `Page ${number}${near ? " — rendering…" : " — scroll to render"}`}</p>}
        </div>
        <details className={styles.pageText}><summary>Page {number} text</summary><p>{text || "No text available yet. This page may be scanned or have no readable text layer."}</p></details>
    </section>;
}

export default function PdfReader({ bytes }: { bytes: Uint8Array }) {
    const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null), [error, setError] = useState("");
    const [chapters, setChapters] = useState<Chapter[]>([]), [origin, setOrigin] = useState(""), [texts, setTexts] = useState<string[]>([]), [indexDone, setIndexDone] = useState(false), [indexError, setIndexError] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const searchTrigger = useRef<HTMLButtonElement>(null), readerRoot = useRef<HTMLDivElement>(null), chrome = useRef<HTMLDivElement>(null);
    const [outlineOpen, setOutlineOpen] = useState(true), [fit, setFit] = useState<Fit>("width"), [zoom, setZoom] = useState(1), [current, setCurrent] = useState(1), [pageInput, setPageInput] = useState("1"), [query, setQuery] = useState(""), [match, setMatch] = useState(0);
    const root = useRef<HTMLDivElement>(null), [readingRoot, setReadingRoot] = useState<HTMLDivElement | null>(null), [dimensions, setDimensions] = useState({ width: 600, height: 700 });
    const attachRoot = useCallback((element: HTMLDivElement | null) => { root.current = element; setReadingRoot(element); }, []);
    const count = pdf?.numPages ?? 0;
    const activeChapter = [...chapters].filter(chapter => chapter.page <= current).sort((a, b) => b.page - a.page)[0];
    const matches = useMemo(() => searchPages(texts, query), [texts, query]);
    useEffect(() => {
        let alive = true, task: ReturnType<typeof import("pdfjs-dist")["getDocument"]> | undefined;
        void (async () => {
            try {
                const engine = await import("pdfjs-dist"); engine.GlobalWorkerOptions.workerSrc = `${assets}build/pdf.worker.min.mjs`;
                task = engine.getDocument({ data: bytes.slice(), enableXfa: false, cMapUrl: `${assets}cmaps/`, cMapPacked: true, iccUrl: `${assets}iccs/`, standardFontDataUrl: `${assets}standard_fonts/`, wasmUrl: `${assets}wasm/`, verbosity: 0 });
                task.onPassword = () => { if (alive) setError("This PDF is password-protected. Use an authorized unprotected copy or open the original with your PDF application. Password protection is not bypassed here."); void task?.destroy(); };
                const document = await task.promise;
                if (!alive) { await task.destroy(); return; }
                if (document.numPages > 500) { setError("This preview supports up to 500 pages. Open the original in your PDF application for this larger document."); await task.destroy(); return; }
                setPdf(document);
                const bookmarks = await embeddedChapters(document);
                if (!alive) return;
                if (bookmarks.length) { setChapters(bookmarks); setOrigin("PDF bookmarks"); }
                const allText: string[] = [], detected: (Chapter & { key: string })[] = [];
                for (let number = 1; number <= document.numPages && alive; number++) {
                    try {
                        const page = await document.getPage(number), content = await page.getTextContent(), lines = pageLines(content);
                        allText.push(lines.map(line => line.text).join("\n"));
                        if (!bookmarks.length) for (const item of detectChapterHeadings(lines, number)) if (!detected.some(existing => existing.key === item.key)) detected.push(item);
                    } catch { allText.push(""); if (alive) setIndexError(true); }
                    if (!alive) return;
                    if (number % 5 === 0 || number === document.numPages) { setTexts([...allText]); }
                    // Yield between pages so reading and navigation stay responsive.
                    await new Promise(resolve => setTimeout(resolve, 0));
                }
                if (!alive) return;
                if (!bookmarks.length) { setChapters(detected); setOrigin(detected.length ? "Detected headings — check page content" : ""); }
                setIndexDone(true);
            } catch { if (alive) setError(previous => previous || "This PDF could not be previewed. It may be damaged or unsupported. Choose another PDF or download/open the original."); }
        })();
        return () => { alive = false; void task?.destroy(); };
    }, [bytes]);
    useEffect(() => {
        const element = root.current;
        if (!element) return;
        const observer = new ResizeObserver(() => setDimensions({ width: element.clientWidth, height: element.clientHeight }));
        observer.observe(element); return () => observer.disconnect();
    }, [pdf, outlineOpen]);
    useEffect(() => {
        const element = readerRoot.current; if (!element) return;
        const size = () => {
            const bottom = document.querySelector<HTMLElement>('nav[aria-label="Primary dashboard pages"]');
            const inset = bottom && getComputedStyle(bottom).display !== "none" ? bottom.getBoundingClientRect().height : 0;
            const viewportHeight = Math.min(window.innerHeight, window.visualViewport?.height ?? window.innerHeight);
            const height = Math.max(320, viewportHeight - Math.max(8, element.getBoundingClientRect().top) - inset - 16);
            element.style.setProperty("--pdf-workspace-height", height + "px");
        };
        const observer = new ResizeObserver(size); if (chrome.current) observer.observe(chrome.current);
        size(); window.addEventListener("resize", size); window.addEventListener("scroll", size, { passive: true }); window.visualViewport?.addEventListener("resize", size);
        return () => { observer.disconnect(); window.removeEventListener("resize", size); window.removeEventListener("scroll", size); window.visualViewport?.removeEventListener("resize", size); };
    }, [pdf]);
    function go(page: number) {
        if (!pdf || !Number.isInteger(page) || page < 1 || page > count) return;
        const element = root.current?.querySelector<HTMLElement>(`[data-pdf-page="${page}"]`);
        if (element && root.current) { root.current.scrollTop += element.getBoundingClientRect().top - root.current.getBoundingClientRect().top - 16; setCurrent(page); setPageInput(String(page)); }
    }
    function moveMatch(next: number) { if (!matches.length) return; const value = (next + matches.length) % matches.length; setMatch(value); go(matches[value].page); }
    if (error) return <p role="alert" className={styles.message}>{error}</p>;
    if (!pdf) return <p role="status" className={styles.message}>Loading the PDF reader…</p>;
    return <div ref={readerRoot} className={styles.reader}>
        <div ref={chrome} className={styles.readerControls}>
        <div className={styles.toolbar} role="group" aria-label="PDF reading controls">
            {chapters.length > 0 && <button type="button" className={styles.outlineToggle} aria-expanded={outlineOpen} aria-controls="pdf-chapters" onClick={() => setOutlineOpen(value => !value)}>Chapters</button>}
            <div className={styles.pageNavigation} role="group" aria-label="Page navigation">
                <button type="button" aria-label="Previous page" disabled={current <= 1} onClick={() => go(current - 1)}>&lsaquo;</button>
                <input aria-label="Page" title="Page number; press Enter to navigate" type="number" min={1} max={count} value={pageInput} onChange={event => setPageInput(event.target.value)} onBlur={() => go(Number(pageInput))} onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); go(Number(pageInput)); } }} />
                <span aria-label="Total pages">/ {count}</span><button type="button" aria-label="Next page" disabled={current >= count} onClick={() => go(current + 1)}>&rsaquo;</button>
            </div>
            <div className={styles.zoomControls}><button type="button" aria-label="Zoom out" onClick={() => { setFit("zoom"); setZoom(value => Math.max(.25, value - .25)); }} disabled={fit === "zoom" && zoom <= .25}>&minus;</button>
            <select aria-label="PDF zoom" value={fit === "zoom" ? zoom : fit} onChange={event => { const value = event.target.value; if (value === "width" || value === "page") setFit(value); else { setFit("zoom"); setZoom(Number(value)); } }}><option value="width">Fit width</option><option value="page">Fit page</option>{Array.from({ length: 12 }, (_, index) => (index + 1) / 4).map(value => <option key={value} value={value}>{value * 100}%</option>)}</select>
            <button type="button" aria-label="Zoom in" onClick={() => { setFit("zoom"); setZoom(value => Math.min(3, value + .25)); }} disabled={fit === "zoom" && zoom >= 3}>+</button></div>
            <button ref={searchTrigger} type="button" className={styles.searchToggle} aria-expanded={searchOpen} onClick={() => setSearchOpen(value => !value)}>Search</button>
        </div>
        {searchOpen && <div className={styles.search} role="search" aria-label="Search manuscript text"><input aria-label="Find text" autoFocus type="search" placeholder="Find text" value={query} maxLength={200} onKeyDown={event => { if (event.key === "Escape") { event.preventDefault(); setSearchOpen(false); searchTrigger.current?.focus(); } if (event.key === "Enter") { event.preventDefault(); moveMatch(match); } }} onChange={event => { setQuery(event.target.value); setMatch(0); }} /><button type="button" aria-label="Previous match" disabled={!matches.length} onClick={() => moveMatch(match - 1)}>Previous</button><button type="button" aria-label="Next match" disabled={!matches.length} onClick={() => moveMatch(match + 1)}>Next</button><p role="status">{!indexDone ? "Reading text... " : indexError ? "Some text could not be read. " : texts.every(text => !text.trim()) ? "No text layer. " : ""}{query.trim() && matches.length + " matching pages"}</p></div>}
        {searchOpen && query.trim() && matches.length > 0 && <button type="button" className={styles.searchResult} onClick={() => go(matches[Math.min(match, matches.length - 1)].page)}>Page {matches[Math.min(match, matches.length - 1)].page}: {matches[Math.min(match, matches.length - 1)].snippet}</button>}
        {chapters.length > 0 && <label className={styles.mobileChapters}>Chapters<select aria-label="Chapter navigation" value={activeChapter?.page ?? ""} onChange={event => { if (event.target.value) go(Number(event.target.value)); }}><option value="">Choose chapter</option>{chapters.map((chapter, index) => <option key={index} value={chapter.page}>{chapter.title} - p. {chapter.page}</option>)}</select></label>}
        </div>
        <div className={styles.body} data-outline={outlineOpen && chapters.length > 0}>
            <aside id="pdf-chapters" className={styles.chapters} aria-label="Chapter outline" hidden={!outlineOpen || !chapters.length}><h2>Chapters</h2><p className="form-help">{origin || (indexDone ? "No reliable outline. Use page navigation." : "Checking bookmarks and headings…")}</p><ol>{chapters.map((chapter, index) => <li key={index} style={{ paddingInlineStart: `${Math.min(chapter.depth, 3) * .5}rem` }}><button type="button" onClick={() => go(chapter.page)}>{chapter.title}<span>Page {chapter.page}</span></button></li>)}</ol></aside>
            <div ref={attachRoot} className={styles.reading} role="region" aria-label="Continuous PDF pages" tabIndex={0} onScroll={() => {
                const viewport = root.current; if (!viewport) return;
                const threshold = viewport.getBoundingClientRect().top + 80;
                const pages = [...viewport.querySelectorAll<HTMLElement>("[data-pdf-page]")];
                const atBottom = viewport.scrollTop > 0 && viewport.scrollTop + viewport.clientHeight >= viewport.scrollHeight - 2;
                const visible = atBottom ? pages.at(-1) : pages.find(element => element.getBoundingClientRect().bottom > threshold);
                if (visible) { const page = Number(visible.dataset.pdfPage); setCurrent(page); setPageInput(String(page)); }
            }}>{Array.from({ length: count }, (_, index) => <PdfPage key={index + 1} pdf={pdf} number={index + 1} root={readingRoot} width={dimensions.width} height={dimensions.height} fit={fit} zoom={zoom} text={texts[index] || ""} active={Boolean(query.trim() && matches[match]?.page === index + 1)} />)}</div>
        </div>
    </div>;
}
