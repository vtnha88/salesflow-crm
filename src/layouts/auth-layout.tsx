import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { Quote } from "lucide-react";
import { Brand } from "@/shared/components/layout/brand";
import { EntityAvatar } from "@/shared/components/crm/entity-avatar";

function Showcase() {
  return (
    <div className="relative hidden overflow-hidden bg-[oklch(0.22_0.06_275)] p-10 text-white lg:flex lg:flex-col">
      <div className="absolute inset-0 opacity-[0.15] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]" />
      <div className="absolute -right-24 -top-24 size-96 rounded-full bg-[oklch(0.55_0.22_280)] opacity-40 blur-3xl" />
      <div className="absolute -bottom-32 -left-16 size-96 rounded-full bg-[oklch(0.6_0.15_200)] opacity-25 blur-3xl" />

      <div className="relative">
        <div className="[&_span]:text-white [&_.text-muted-foreground]:text-white/60">
          <Brand />
        </div>
      </div>

      {/* Product preview card */}
      <div className="relative mt-16 max-w-md self-center">
        <div className="rounded-2xl border border-white/15 bg-white/10 p-5 shadow-2xl backdrop-blur-md">
          <p className="text-xs font-medium uppercase tracking-wider text-white/60">Pipeline this quarter</p>
          <p className="mt-1 text-3xl font-semibold tabular">$2.48M</p>
          <div className="mt-4 flex h-24 items-end gap-1.5">
            {[38, 52, 44, 61, 58, 72, 66, 80, 76, 92, 88, 100].map((h, i) => (
              <div key={i} className="flex-1 rounded-t bg-gradient-to-t from-white/30 to-white/80" style={{ height: `${h}%` }} />
            ))}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3 border-t border-white/10 pt-4 text-xs">
            <div><p className="text-white/60">Win rate</p><p className="mt-0.5 text-base font-semibold">34.2%</p></div>
            <div><p className="text-white/60">Avg. deal</p><p className="mt-0.5 text-base font-semibold">$48.6K</p></div>
            <div><p className="text-white/60">Cycle</p><p className="mt-0.5 text-base font-semibold">39 days</p></div>
          </div>
        </div>
      </div>

      <figure className="relative mt-auto max-w-md">
        <Quote className="size-6 text-white/40" />
        <blockquote className="mt-3 text-lg leading-relaxed text-white/90">
          “SalesFlow gave our team one place to manage every lead and deal. Forecast reviews went from hours to minutes.”
        </blockquote>
        <figcaption className="mt-4 flex items-center gap-3 text-sm">
          <EntityAvatar name="Nguyễn Minh Anh" hue={300} />
          <span>
            <span className="block font-medium">Nguyễn Minh Anh</span>
            <span className="block text-white/60">Head of Sales, sample customer</span>
          </span>
        </figcaption>
      </figure>
    </div>
  );
}

/** Split-screen layout for authentication pages. */
export function AuthLayout() {
  return (
    <div className="grid grid-cols-1 min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col px-5 py-8 sm:px-10">
        <div className="lg:hidden">
          <Brand />
        </div>
        <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-10">
          <Suspense fallback={<div className="h-96" />}>
            <Outlet />
          </Suspense>
        </div>
        <p className="text-center text-xs text-muted-foreground">© {new Date().getFullYear()} SalesFlow. Demo template – no real authentication.</p>
      </div>
      <Showcase />
    </div>
  );
}
