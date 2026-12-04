import { Link } from "react-router-dom";
import { Bell, CalendarX, FileSpreadsheet, Handshake, Inbox, Search, ServerCrash, Sparkles, Upload, Users, WifiOff } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Card } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { EmptyState } from "@/shared/components/ui/empty-state";

/** Gallery of empty states to reuse across modules. */
export function EmptyStatesPage() {
  const items = [
    { icon: Sparkles, title: "No leads yet", description: "Capture your first lead or import a list to start building pipeline.", action: <><Button size="sm" asChild><Link to="/leads/new">Create lead</Link></Button><Button size="sm" variant="outline" asChild><Link to="/leads/import"><Upload /> Import</Link></Button></> },
    { icon: Search, title: "No results found", description: "We couldn't find anything matching “Acme”. Try a different keyword.", action: <Button size="sm" variant="outline" onClick={() => toast.info("Filters cleared")}>Clear search</Button> },
    { icon: Handshake, title: "Your pipeline is empty", description: "Deals you create will appear on the board grouped by stage.", action: <Button size="sm" asChild><Link to="/deals/new">Create deal</Link></Button> },
    { icon: CalendarX, title: "No meetings scheduled", description: "Enjoy the focus time – or book a demo with a hot lead.", action: <Button size="sm" variant="outline" asChild><Link to="/calendar">Open calendar</Link></Button> },
    { icon: Users, title: "Invite your team", description: "SalesFlow works best with your whole team. Invite teammates to collaborate.", action: <Button size="sm" asChild><Link to="/team">Invite members</Link></Button> },
    { icon: Bell, title: "You're all caught up", description: "New notifications about deals, tasks and mentions will show up here." },
    { icon: FileSpreadsheet, title: "No reports saved", description: "Build a custom report from any data in your CRM.", action: <Button size="sm" variant="outline" asChild><Link to="/reports/sales">Browse reports</Link></Button> },
    { icon: WifiOff, title: "You're offline", description: "Check your connection. We'll sync your changes when you're back.", action: <Button size="sm" variant="outline" onClick={() => toast.success("Reconnected")}>Retry</Button> },
    { icon: ServerCrash, title: "Couldn't load data", description: "Something went wrong while fetching this view.", action: <Button size="sm" variant="outline" onClick={() => toast.success("Reloaded")}>Try again</Button> },
    { icon: Inbox, title: "Inbox zero", description: "No emails need your attention right now." },
  ];
  return (
    <>
      <PageHeader title="Empty States" description="Ready-made empty, no-result and error states for every module." breadcrumbs={[{ label: "Pages" }, { label: "Empty States" }]} />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map((i) => (
          <Card key={i.title}>
            <EmptyState icon={i.icon} title={i.title} description={i.description} action={i.action} />
          </Card>
        ))}
      </div>
    </>
  );
}
