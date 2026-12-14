import type { PDFDocumentProxy } from "pdfjs-dist";
import type { TextContent } from "pdfjs-dist/types/src/display/api";
export type Chapter = { title: string; page: number; depth: number };
export type TextLine = { text: string; y: number; size: number };

export function pageLines(content: TextContent): TextLine[] {
    const rows = new Map<number, { x: number; text: string; size: number }[]>();
    for (const item of content.items) {
        if (!("str" in item) || !item.str.trim()) continue;
        const y = Math.round(item.transform[5] / 3) * 3;
        const list = rows.get(y) ?? [];
        list.push({ x: item.transform[4], text: item.str, size: Math.abs(item.height) }); rows.set(y, list);
    }
    return [...rows].sort(([a], [b]) => b - a).map(([y, items]) => ({ y, text: items.sort((a, b) => a.x - b.x).map(item => item.text).join(" ").replace(/\s+/g, " ").trim(), size: Math.max(...items.map(item => item.size)) }));
}
const romans: Record<string, number> = { I: 1, II: 2, III: 3, IV: 4, V: 5 };
function heading(text: string) {
    if (text.length > 110 || /\.{2,}|…|\s\d+\s*$/.test(text) && !/^chapter\s+(?:[1-5]|I{1,3}|IV|V)$/i.test(text)) return null;
    const chapter = /^chapter\s+([1-5]|III|II|IV|I|V)(?:\s*[:.\-–—]?\s+[^.!?]+)?$/i.exec(text);
    if (chapter) return { key: `chapter-${romans[chapter[1].toUpperCase()] ?? chapter[1]}`, title: text };
    const section = /^(abstract|references|bibliography|appendices|appendix(?:\s+[A-Z0-9])?)(?:\s*[:–—-]\s*[^.!?]+)?$/i.exec(text);
    return section ? { key: /append/i.test(section[1]) ? section[1].toLowerCase() : /references|bibliography/i.test(section[1]) ? "references" : "abstract", title: text } : null;
}
/** Conservative top-of-page candidates; skip TOCs, dotted leaders and multi-heading index pages. */
export function detectChapterHeadings(lines: TextLine[], page: number): (Chapter & { key: string })[] {
    const top = lines.slice(0, 14);
    if (top.some(line => /^(?:table of )?contents\b/i.test(line.text))) return [];
    const candidates = top.map(line => heading(line.text)).filter(item => item !== null);
    if (candidates.length > 2) return [];
    return candidates.slice(0, 1).map(item => ({ ...item, page, depth: 0 }));
}
export async function embeddedChapters(pdf: PDFDocumentProxy): Promise<Chapter[]> {
    const result: Chapter[] = [];
    try {
        const outline = await pdf.getOutline();
        async function visit(items: NonNullable<typeof outline>, depth: number) {
            if (depth > 8) return;
            for (const item of items) {
                if (result.length >= 200) return;
                try {
                    const dest = typeof item.dest === "string" ? await pdf.getDestination(item.dest) : item.dest;
                    if (dest?.length) {
                        const index = typeof dest[0] === "number" ? dest[0] : await pdf.getPageIndex(dest[0]);
                        if (Number.isInteger(index) && index >= 0 && index < pdf.numPages && item.title.trim()) result.push({ title: item.title.trim().slice(0, 160), page: index + 1, depth });
                    }
                } catch { /* Invalid bookmarks do not block valid siblings or text detection. */ }
                if (item.items) await visit(item.items, depth + 1);
            }
        }
        if (outline) await visit(outline, 0);
    } catch { /* Missing/unsupported outline falls back to headings. */ }
    return result.filter((item, index) => !result.slice(0, index).some(previous => previous.page === item.page && previous.title === item.title));
}
export function searchPages(texts: string[], query: string) {
    const term = query.trim().toLocaleLowerCase();
    if (!term) return [];
    return texts.flatMap((text, index) => {
        const position = text.toLocaleLowerCase().indexOf(term);
        return position < 0 ? [] : [{ page: index + 1, snippet: text.slice(Math.max(0, position - 45), position + term.length + 90) }];
    });
}
