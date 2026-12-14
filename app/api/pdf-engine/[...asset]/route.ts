import { readFile } from "node:fs/promises";
import path from "node:path";
import { version } from "pdfjs-dist/package.json";

export const runtime = "nodejs";
// Public engine assets only; manuscripts never pass through this route.
export async function GET(_request: Request, { params }: { params: Promise<{ asset: string[] }> }) {
    const { asset } = await params;
    if (asset[0] !== version) return new Response(null, { status: 404 });
    const parts = asset.slice(1), name = parts.join("/");
    if (!(name === "build/pdf.worker.min.mjs" || name === "LICENSE" || /^(?:cmaps|standard_fonts|wasm|iccs)\/LICENSE[A-Z0-9_-]*$/.test(name) || /^(cmaps|standard_fonts|wasm|iccs)\/[A-Za-z0-9_.-]+\.(bcmap|pfb|ttf|wasm|js|icc)$/.test(name))) return new Response(null, { status: 404 });
    try {
        const bytes = await readFile(path.join(process.cwd(), "node_modules/pdfjs-dist", ...parts));
        return new Response(bytes, { headers: {
            "Content-Type": (name.endsWith(".mjs") || name.endsWith(".js")) ? "text/javascript" : name.endsWith(".wasm") ? "application/wasm" : "application/octet-stream",
            "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff",
        } });
    } catch { return new Response(null, { status: 404 }); }
}
