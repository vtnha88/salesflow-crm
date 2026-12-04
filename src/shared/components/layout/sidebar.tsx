import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ChevronRight, LifeBuoy, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { NAVIGATION, type NavItem } from "@/shared/constants/navigation";
import { useLayoutStore } from "@/shared/stores/ui-store";
import { cn } from "@/shared/utils/cn";
import { Brand } from "./brand";
import { OrgSwitcher } from "./org-switcher";
import { Collapsible, CollapsibleContent, CollapsibleTrigger, Tooltip } from "@/shared/components/ui/primitives";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/shared/components/ui/dropdown-menu";
import { Button } from "@/shared/components/ui/button";

const itemBase =
  "group flex h-8 w-full items-center gap-2.5 rounded-md px-2 text-[13px] font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40";

function isActivePath(pathname: string, href: string) {
  return pathname === href || (href !== "/" && pathname.startsWith(href + "/"));
}

function itemIsActive(pathname: string, item: NavItem) {
  if (item.href) return isActivePath(pathname, item.href);
  // A group is active when any child (or any nested route of a child's base path) matches
  return !!item.children?.some((c) => isActivePath(pathname, c.href) || pathname.startsWith(c.href.split("/").slice(0, 2).join("/") + "/"));
}

function SidebarGroupItem({ item, collapsed, onNavigate }: { item: NavItem; collapsed: boolean; onNavigate?: () => void }) {
  const { pathname } = useLocation();
  const active = itemIsActive(pathname, item);
  const [open, setOpen] = useState(active);
  const Icon = item.icon;

  // Single link
  if (item.href) {
    const link = (
      <NavLink
        to={item.href}
        onClick={onNavigate}
        className={cn(itemBase, active && "bg-sidebar-accent text-foreground", collapsed && "justify-center px-0")}
      >
        <Icon className={cn("size-4 shrink-0 text-sidebar-muted group-hover:text-foreground", active && "text-primary group-hover:text-primary")} />
        {!collapsed && <span className="truncate">{item.title}</span>}
      </NavLink>
    );
    return collapsed ? (
      <Tooltip content={item.title} side="right">
        {link}
      </Tooltip>
    ) : (
      link
    );
  }

  // Collapsed rail: show children in a flyout menu
  if (collapsed) {
    return (
      <DropdownMenu>
        <Tooltip content={item.title} side="right">
          <DropdownMenuTrigger className={cn(itemBase, "justify-center px-0", active && "bg-sidebar-accent")}>
            <Icon className={cn("size-4 text-sidebar-muted", active && "text-primary")} />
          </DropdownMenuTrigger>
        </Tooltip>
        <DropdownMenuContent side="right" align="start" className="w-52">
          <DropdownMenuLabel>{item.title}</DropdownMenuLabel>
          {item.children!.map((c) => (
            <DropdownMenuItem key={c.href} asChild>
              <Link to={c.href} className={cn(isActivePath(pathname, c.href) && "text-primary")}>
                {c.title}
              </Link>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  // Expanded nested group
  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger className={cn(itemBase, active && "text-foreground")}>
        <Icon className={cn("size-4 shrink-0 text-sidebar-muted group-hover:text-foreground", active && "text-primary group-hover:text-primary")} />
        <span className="flex-1 truncate text-left">{item.title}</span>
        <ChevronRight className={cn("size-3.5 text-sidebar-muted transition-transform", open && "rotate-90")} />
      </CollapsibleTrigger>
      <CollapsibleContent className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
        <div className="relative ml-[17px] mt-0.5 space-y-0.5 border-l border-sidebar-border pl-3">
          {item.children!.map((c) => (
            <NavLink
              key={c.href}
              to={c.href}
              end
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  "relative flex h-7 items-center rounded-md px-2 text-[13px] text-sidebar-muted transition-colors hover:bg-sidebar-accent hover:text-foreground",
                  isActive && "font-medium text-foreground before:absolute before:-left-[13px] before:top-1.5 before:h-4 before:w-px before:bg-primary"
                )
              }
            >
              {c.title}
            </NavLink>
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

export function SidebarNav({ collapsed = false, onNavigate }: { collapsed?: boolean; onNavigate?: () => void }) {
  return (
    <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-3 scrollbar-thin">
      {NAVIGATION.map((section) => (
        <div key={section.label}>
          {!collapsed ? (
            <p className="mb-1 px-2 text-[11px] font-semibold uppercase tracking-wider text-sidebar-muted/80">{section.label}</p>
          ) : (
            <div className="mx-auto mb-2 h-px w-5 bg-sidebar-border" />
          )}
          <div className="space-y-0.5">
            {section.items.map((item) => (
              <SidebarGroupItem key={item.title} item={item} collapsed={collapsed} onNavigate={onNavigate} />
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}

function UpgradeCard() {
  return (
    <div className="rounded-lg border border-sidebar-border bg-gradient-to-br from-primary-soft to-surface p-3">
      <div className="flex items-center gap-2 text-[13px] font-semibold">
        <LifeBuoy className="size-4 text-primary" /> Need help?
      </div>
      <p className="mt-1 text-xs text-muted-foreground">Read the docs to customize this template for your product.</p>
      <Button asChild size="xs" variant="outline" className="mt-2.5 w-full">
        <Link to="/components">Browse components</Link>
      </Button>
    </div>
  );
}

/** Desktop sidebar (≥ lg). Collapses to an icon rail. */
export function Sidebar() {
  const { sidebarCollapsed: collapsed, toggleSidebar } = useLayoutStore();
  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200 lg:flex",
        collapsed ? "w-[68px]" : "w-[260px]"
      )}
    >
      <div className={cn("flex h-14 items-center px-4", collapsed && "justify-center px-0")}>
        <Brand collapsed={collapsed} />
      </div>
      <div className={cn("px-3", collapsed && "px-2")}>
        <OrgSwitcher collapsed={collapsed} />
      </div>
      <SidebarNav collapsed={collapsed} />
      <div className={cn("space-y-3 border-t border-sidebar-border p-3", collapsed && "px-2")}>
        {!collapsed && <UpgradeCard />}
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleSidebar}
          className={cn("w-full justify-start text-sidebar-muted", collapsed && "justify-center px-0")}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
          {!collapsed && "Collapse"}
        </Button>
      </div>
    </aside>
  );
}
