import { Link, useNavigate } from "react-router-dom";
import { CreditCard, Keyboard, Lock, LogOut, Monitor, Moon, Palette, Settings, Sun, User } from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem,
  DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { EntityAvatar } from "@/shared/components/crm/entity-avatar";
import { useCurrentUser } from "@/shared/hooks/use-data";
import { useThemeStore, type ThemeMode } from "@/shared/stores/ui-store";
import { useLayoutStore } from "@/shared/stores/ui-store";

export function ThemeMenuItems() {
  const { mode, setMode } = useThemeStore();
  return (
    <DropdownMenuRadioGroup value={mode} onValueChange={(v) => setMode(v as ThemeMode)}>
      <DropdownMenuRadioItem value="light"><Sun /> Light</DropdownMenuRadioItem>
      <DropdownMenuRadioItem value="dark"><Moon /> Dark</DropdownMenuRadioItem>
      <DropdownMenuRadioItem value="system"><Monitor /> System</DropdownMenuRadioItem>
    </DropdownMenuRadioGroup>
  );
}

export function UserMenu() {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const setCommandOpen = useLayoutStore((s) => s.setCommandOpen);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring/50" aria-label="Account menu">
        <EntityAvatar name={user.name} hue={user.avatarHue} size="md" status="online" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="flex items-center gap-2.5 py-2 font-normal text-foreground">
          <EntityAvatar name={user.name} hue={user.avatarHue} size="lg" />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">{user.name}</span>
            <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild><Link to="/settings/profile"><User /> Profile</Link></DropdownMenuItem>
        <DropdownMenuItem asChild><Link to="/settings/account"><CreditCard /> Billing & account</Link></DropdownMenuItem>
        <DropdownMenuItem asChild><Link to="/settings/general"><Settings /> Settings</Link></DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger><Palette /> Theme</DropdownMenuSubTrigger>
          <DropdownMenuSubContent><ThemeMenuItems /></DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuItem onSelect={() => setCommandOpen(true)}>
          <Keyboard /> Command menu <DropdownMenuShortcut>⌘K</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => navigate("/auth/lock")}><Lock /> Lock screen</DropdownMenuItem>
        <DropdownMenuItem destructive onSelect={() => navigate("/auth/login")}><LogOut /> Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
