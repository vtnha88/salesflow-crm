import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Home, LifeBuoy, RefreshCw, Search } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Brand } from "@/shared/components/layout/brand";
import { useDocumentTitle } from "@/shared/hooks/use-misc";
import { useLayoutStore } from "@/shared/stores/ui-store";
import { APP_CONFIG } from "@/shared/constants/app";

function ErrorShell({ code, title, description, children }: { code: string; title: string; description: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col px-5 py-8">
      <Brand />
      <div className="mx-auto flex max-w-lg flex-1 flex-col items-center justify-center text-center">
        <p className="bg-gradient-to-b from-primary to-primary/30 bg-clip-text text-[7rem] font-bold leading-none tracking-tighter text-transparent sm:text-[9rem]">{code}</p>
        <h1 className="text-page-title mt-4">{title}</h1>
        <p className="mt-2 text-muted-foreground">{description}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-2">{children}</div>
      </div>
      <p className="text-center text-xs text-muted-foreground">Need help? <a href={`mailto:${APP_CONFIG.supportEmail}`} className="text-primary hover:underline">{APP_CONFIG.supportEmail}</a></p>
    </div>
  );
}

export function NotFoundPage() {
  useDocumentTitle("Page not found");
  const navigate = useNavigate();
  const setCommandOpen = useLayoutStore((s) => s.setCommandOpen);
  return (
    <ErrorShell code="404" title="Page not found" description="The page you're looking for doesn't exist or has been moved.">
      <Button variant="outline" onClick={() => navigate(-1)}><ArrowLeft /> Go back</Button>
      <Button asChild><Link to="/dashboards/sales"><Home /> Dashboard</Link></Button>
      <Button variant="ghost" onClick={() => { navigate("/dashboards/sales"); setTimeout(() => setCommandOpen(true), 300); }}><Search /> Search</Button>
    </ErrorShell>
  );
}

export function ServerErrorPage() {
  useDocumentTitle("Something went wrong");
  return (
    <ErrorShell code="500" title="Something went wrong" description="We're having trouble processing your request. Our team has been notified – please try again in a moment.">
      <Button variant="outline" onClick={() => window.location.reload()}><RefreshCw /> Try again</Button>
      <Button asChild><Link to="/dashboards/sales"><Home /> Back to dashboard</Link></Button>
      <Button variant="ghost" asChild><a href={`mailto:${APP_CONFIG.supportEmail}`}><LifeBuoy /> Contact support</a></Button>
    </ErrorShell>
  );
}
