import { Link } from "react-router-dom";
import { Menu, Moon, Plus, Search, Sun } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Kbd } from "@/shared/components/ui/primitives";
import { Sheet, SheetContent, SheetTitle } from "@/shared/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/shared/components/ui/dropdown-menu";
import { useLayoutStore } from "@/shared/stores/ui-store";
import { useResolvedTheme } from "@/shared/hooks/use-theme";
import { NotificationsMenu } from "./notifications-menu";
import { ThemeMenuItems, UserMenu } from "./user-menu";
import { SidebarNav } from "./sidebar";
import { Brand } from "./brand";
import { OrgSwitcher } from "./org-switcher";

function MobileNav() {
  const { mobileNavOpen, setMobileNavOpen } = useLayoutStore();
  return (
    <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
      <SheetContent side="left" className="w-[290px] max-w-[85vw] bg-sidebar p-0">
        <SheetTitle className="sr-only">Navigation</SheetTitle>
        <div className="flex h-14 items-center px-4">
          <Brand />
        </div>
        <div className="px-3">
          <OrgSwitcher />
        </div>
        <SidebarNav onNavigate={() => setMobileNavOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}

export function Header() {
  const { setMobileNavOpen, setCommandOpen } = useLayoutStore();
  const resolved = useResolvedTheme();
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background/85 px-4 backdrop-blur-md md:px-6">
      <Button variant="ghost" size="icon" className="-ml-2 lg:hidden" onClick={() => setMobileNavOpen(true)} aria-label="Open navigation">
        <Menu />
      </Button>
      <div className="lg:hidden">
        <Brand collapsed />
      </div>

      <button
        onClick={() => setCommandOpen(true)}
        className="ml-1 flex h-9 w-full max-w-sm items-center gap-2 rounded-md border bg-surface px-3 text-sm text-muted-foreground shadow-xs transition hover:border-ring/50 max-sm:w-9 max-sm:justify-center max-sm:px-0"
        aria-label="Search"
      >
        <Search className="size-4 shrink-0" />
        <span className="flex-1 truncate text-left max-sm:hidden">Search anything…</span>
        <span className="flex gap-0.5 max-sm:hidden">
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </span>
      </button>

      <div className="ml-auto flex items-center gap-1">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="sm" className="max-sm:size-8 max-sm:px-0">
              <Plus /> <span className="max-sm:hidden">Create</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel>Create new</DropdownMenuLabel>
            <DropdownMenuItem asChild><Link to="/leads/new">Lead</Link></DropdownMenuItem>
            <DropdownMenuItem asChild><Link to="/contacts/new">Contact</Link></DropdownMenuItem>
            <DropdownMenuItem asChild><Link to="/companies/new">Company</Link></DropdownMenuItem>
            <DropdownMenuItem asChild><Link to="/deals/new">Deal</Link></DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild><Link to="/tasks/new">Task</Link></DropdownMenuItem>
            <DropdownMenuItem asChild><Link to="/products/new">Product</Link></DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Change theme">
              {resolved === "dark" ? <Moon /> : <Sun />}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <ThemeMenuItems />
          </DropdownMenuContent>
        </DropdownMenu>

        <NotificationsMenu />
        <div className="ml-1">
          <UserMenu />
        </div>
      </div>
      <MobileNav />
    </header>
  );
}
