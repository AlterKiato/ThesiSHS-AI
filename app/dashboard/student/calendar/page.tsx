import { requireRole } from "@/lib/auth/authorization";
import { readResearchCalendar } from "@/lib/services/research-calendar.service";
import { manilaToday } from "@/lib/research-progress";
import DashboardHeader from "@/components/dashboard/dashboard-header";
import ResearchCalendar from "@/components/dashboard/research-calendar";

export default async function StudentCalendarPage() {
    await requireRole([3]);
    const initial = await readResearchCalendar({});
    return <main className="dashboard-page"><DashboardHeader title="Research Calendar" description="Your group’s official research deadlines." />
        <ResearchCalendar initial={initial} today={initial.success ? initial.data.today : manilaToday()} /></main>;
}
