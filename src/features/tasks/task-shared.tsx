import { LayoutGrid, List } from "lucide-react";
import { ViewSwitcher } from "@/shared/components/navigation/page-header";

export function TaskViewSwitcher() {
  return (
    <ViewSwitcher
      items={[
        { label: "List", href: "/tasks", icon: <List /> },
        { label: "Board", href: "/tasks/board", icon: <LayoutGrid /> },
      ]}
    />
  );
}
