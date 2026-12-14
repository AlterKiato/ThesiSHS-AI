import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth/authorization";
import { getCurrentReviewAdviser } from "@/lib/auth/research-adviser";
import { readResearchCalendar } from "@/lib/services/research-calendar.service";
import { manilaToday } from "@/lib/research-progress";
import DashboardHeader from "@/components/dashboard/dashboard-header";
import ResearchCalendar from "@/components/dashboard/research-calendar";

export default async function AdviserCalendarPage() {
    const actor = await requireRole([2]);
    if (!await getCurrentReviewAdviser(actor.userId)) redirect("/dashboard/adviser");
    const initial = await readResearchCalendar({});
    return <main className="dashboard-page"><DashboardHeader title="Research Calendar" description="Official research deadlines across your authorized groups." />
        <ResearchCalendar initial={initial} today={initial.success ? initial.data.today : manilaToday()} adviser /></main>;
}
