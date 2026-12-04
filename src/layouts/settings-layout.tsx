import { Suspense } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { Bell, Building, Lock, Palette, SlidersHorizontal, User } from "lucide-react";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { PageLoader } from "@/shared/components/layout/page-loader";
import { cn } from "@/shared/utils/cn";

const ITEMS = [
  { href: "/settings/profile", label: "Profile", icon: User, desc: "Your personal info" },
  { href: "/settings/account", label: "Account", icon: Building, desc: "Plan, billing & data" },
  { href: "/settings/general", label: "General", icon: SlidersHorizontal, desc: "Workspace defaults" },
  { href: "/settings/notifications", label: "Notifications", icon: Bell, desc: "Email & in-app alerts" },
  { href: "/settings/security", label: "Security", icon: Lock, desc: "Password, 2FA, sessions" },
  { href: "/settings/appearance", label: "Appearance", icon: Palette, desc: "Theme & density" },
];

/** Settings shell with a secondary navigation. */
export function SettingsLayout() {
  return (
    <>
      <PageHeader title="Settings" description="Manage your profile, workspace and preferences." breadcrumbs={[{ label: "Settings" }]} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[220px_1fr] lg:gap-10">
        <nav className="-mx-1 flex gap-1 relative overflow-x-auto px-1 pb-1 no-scrollbar lg:flex-col lg:overflow-visible">
          {ITEMS.map((i) => (
            <NavLink
              key={i.href}
              to={i.href}
              className={({ isActive }) =>
                cn(
                  "flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-accent hover:text-foreground",
                  isActive && "bg-accent text-foreground"
                )
              }
            >
              {({ isActive }) => (
                <>
                  <i.icon className={cn("size-4", isActive && "text-primary")} />
                  <span>{i.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="min-w-0 max-w-3xl">
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </div>
      </div>
    </>
  );
}
