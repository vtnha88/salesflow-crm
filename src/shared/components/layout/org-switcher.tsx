import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { toast } from "sonner";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { useLayoutStore } from "@/shared/stores/ui-store";
import { cn } from "@/shared/utils/cn";

const ORGS = [
  { id: "org-1", name: "SalesFlow Inc.", plan: "Enterprise", hue: 275 },
  { id: "org-2", name: "SalesFlow Vietnam", plan: "Business", hue: 160 },
  { id: "org-3", name: "Demo Sandbox", plan: "Trial", hue: 30 },
];

function OrgMark({ name, hue }: { name: string; hue: number }) {
  return (
    <span
      className="grid size-7 shrink-0 place-items-center rounded-md text-[11px] font-bold text-white"
      style={{ background: `oklch(0.55 0.16 ${hue})` }}
    >
      {name.slice(0, 2).toUpperCase()}
    </span>
  );
}

/** Workspace / organization switcher (UI only). */
export function OrgSwitcher({ collapsed }: { collapsed?: boolean }) {
  const { organizationId, setOrganization } = useLayoutStore();
  const org = ORGS.find((o) => o.id === organizationId) ?? ORGS[0]!;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          "flex w-full items-center gap-2.5 rounded-lg border border-sidebar-border bg-surface p-1.5 text-left shadow-xs transition hover:bg-sidebar-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
          collapsed && "justify-center border-transparent bg-transparent p-1 shadow-none"
        )}
      >
        <OrgMark name={org.name} hue={org.hue} />
        {!collapsed && (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-semibold">{org.name}</span>
              <span className="block text-[11px] text-muted-foreground">{org.plan} plan</span>
            </span>
            <ChevronsUpDown className="size-4 text-muted-foreground" />
          </>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-60">
        <DropdownMenuLabel>Organizations</DropdownMenuLabel>
        {ORGS.map((o) => (
          <DropdownMenuItem
            key={o.id}
            onSelect={() => {
              setOrganization(o.id);
              toast.success(`Switched to ${o.name}`);
            }}
          >
            <OrgMark name={o.name} hue={o.hue} />
            <span className="flex-1">
              <span className="block text-sm">{o.name}</span>
              <span className="block text-xs text-muted-foreground">{o.plan}</span>
            </span>
            {o.id === org.id && <Check className="!text-primary" />}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => toast.info("Organization creation is a UI demo")}>
          <Plus /> Create organization
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
