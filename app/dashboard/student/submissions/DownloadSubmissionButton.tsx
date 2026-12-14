"use client";

import { useId, useState } from "react";
import { getSubmissionDownloadUrlAction } from "@/lib/actions/storage.action";
import NavigationIcon from "@/components/dashboard/navigation-icon";

export default function DownloadSubmissionButton({ submissionId }: { submissionId: number }) {
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState("");
    const messageId = useId();
    async function handleDownload() {
        setIsLoading(true);
        setMessage("");
        const tab = window.open("about:blank", "_blank");
        if (!tab) { setMessage("Allow a new tab to view the PDF, then try again."); setIsLoading(false); return; }
        tab.opener = null;
        const referrer = tab.document.createElement("meta");
        referrer.name = "referrer"; referrer.content = "no-referrer"; tab.document.head.append(referrer);
        tab.document.body.textContent = "Checking PDF access…";
        try {
            const url = await getSubmissionDownloadUrlAction(submissionId);
            if (!url) {
                if (!tab.closed && tab.location.href === "about:blank") tab.close();
                setMessage("The research document could not be accessed.");
                return;
            }
            if (!tab.closed && tab.location.href === "about:blank") tab.location.replace(url);
        } catch {
            try { if (!tab.closed && tab.location.href === "about:blank") tab.close(); } catch { /* The user navigated the placeholder. */ }
            setMessage("The research document could not be accessed.");
        } finally {
            setIsLoading(false);
        }
    }
    return (
        <div aria-busy={isLoading}>
            <button type="button" className="action-with-icon" onClick={handleDownload} disabled={isLoading} aria-describedby={messageId}>
                <NavigationIcon name="document" size={18} />{isLoading ? "Opening PDF…" : "View / Download PDF"}
            </button>
            <p id={messageId} className={message ? "form-message" : undefined} aria-live="polite" aria-atomic="true">{message}</p>
        </div>
    );
}
