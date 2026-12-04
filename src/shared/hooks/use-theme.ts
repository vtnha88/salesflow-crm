import { useEffect, useState } from "react";
import { useThemeStore } from "@/shared/stores/ui-store";

const media = () => window.matchMedia("(prefers-color-scheme: dark)");

/** Applies the theme (light / dark / system), accent and density to <html>. */
export function useApplyTheme() {
  const { mode, accent, density } = useThemeStore();
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => root.classList.toggle("dark", mode === "dark" || (mode === "system" && media().matches));
    apply();
    if (mode !== "system") return;
    const mq = media();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [mode]);

  useEffect(() => {
    const root = document.documentElement;
    if (accent === "indigo") root.removeAttribute("data-accent");
    else root.setAttribute("data-accent", accent);
    root.setAttribute("data-density", density);
  }, [accent, density]);
}

/** Resolved theme ("light" | "dark") – useful for charts. */
export function useResolvedTheme() {
  const mode = useThemeStore((s) => s.mode);
  const [systemDark, setSystemDark] = useState(() => media().matches);
  useEffect(() => {
    const mq = media();
    const fn = () => setSystemDark(mq.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);
  return mode === "system" ? (systemDark ? "dark" : "light") : mode;
}
