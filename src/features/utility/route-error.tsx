import { isRouteErrorResponse, Link, useRouteError } from "react-router-dom";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";
import { Button } from "@/shared/components/ui/button";

/** Router-level error boundary: renders instead of crashing the app. */
export function RouteError() {
  const error = useRouteError();
  const status = isRouteErrorResponse(error) ? error.status : 500;
  const message = isRouteErrorResponse(error) ? error.statusText : error instanceof Error ? error.message : "Unknown error";
  return (
    <div className="grid min-h-dvh place-items-center bg-background px-5">
      <div className="max-w-md text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-danger-soft text-danger"><AlertTriangle className="size-6" /></span>
        <h1 className="text-page-title mt-5">{status === 404 ? "Page not found" : "Unexpected error"}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{message}</p>
        <div className="mt-6 flex justify-center gap-2">
          <Button variant="outline" onClick={() => window.location.reload()}><RefreshCw /> Reload</Button>
          <Button asChild><Link to="/dashboards/sales"><Home /> Dashboard</Link></Button>
        </div>
      </div>
    </div>
  );
}
