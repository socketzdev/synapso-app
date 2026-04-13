import { Metadata } from "next";
import CalendarView from "@/features/calendar/components/calendar-view";

export const metadata: Metadata = {
  title: "Calendar | Synapso",
  description: "Organize your team tasks, deadlines, and workload in a ClickUp-style calendar.",
};

export default function CalendarPage() {
  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-background">
      <CalendarView />
    </div>
  );
}
