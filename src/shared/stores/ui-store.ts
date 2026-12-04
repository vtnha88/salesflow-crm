import { create } from "zustand";
import { persist } from "zustand/middleware";
import { APP_CONFIG } from "@/shared/constants/app";

export type ThemeMode = "light" | "dark" | "system";
export type AccentColor = "indigo" | "blue" | "emerald" | "rose" | "amber";
export type Density = "comfortable" | "compact";

interface ThemeState {
  mode: ThemeMode;
  accent: AccentColor;
  density: Density;
  setMode: (m: ThemeMode) => void;
  setAccent: (a: AccentColor) => void;
  setDensity: (d: Density) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      mode: "system",
      accent: "indigo",
      density: "comfortable",
      setMode: (mode) => set({ mode }),
      setAccent: (accent) => set({ accent }),
      setDensity: (density) => set({ density }),
    }),
    { name: `${APP_CONFIG.storagePrefix}-theme` }
  )
);

interface LayoutState {
  sidebarCollapsed: boolean;
  mobileNavOpen: boolean;
  commandOpen: boolean;
  organizationId: string;
  toggleSidebar: () => void;
  setMobileNavOpen: (v: boolean) => void;
  setCommandOpen: (v: boolean) => void;
  setOrganization: (id: string) => void;
}

export const useLayoutStore = create<LayoutState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      mobileNavOpen: false,
      commandOpen: false,
      organizationId: "org-1",
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen }),
      setCommandOpen: (commandOpen) => set({ commandOpen }),
      setOrganization: (organizationId) => set({ organizationId }),
    }),
    {
      name: `${APP_CONFIG.storagePrefix}-layout`,
      partialize: (s) => ({ sidebarCollapsed: s.sidebarCollapsed, organizationId: s.organizationId }),
    }
  )
);
