import { Suspense } from "react";
import { Outlet } from "react-router-dom";

/** Full-screen layout without navigation (errors, maintenance, lock screen). */
export function BlankLayout() {
  return (
    <div className="relative min-h-dvh overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
      <div className="relative">
        <Suspense fallback={null}>
          <Outlet />
        </Suspense>
      </div>
    </div>
  );
}
