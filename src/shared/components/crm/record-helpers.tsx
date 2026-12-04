import * as React from "react";
import { Link, useNavigate } from "react-router-dom";
import { FileQuestion } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { confirm } from "@/shared/components/ui/confirm-dialog";

/** Shown when a detail/edit route references a missing record. */
export function RecordNotFound({ entity, backHref }: { entity: string; backHref: string }) {
  return (
    <Card>
      <EmptyState
        icon={FileQuestion}
        title={`${entity} not found`}
        description={`This ${entity.toLowerCase()} may have been deleted or the link is incorrect.`}
        action={
          <Button asChild variant="outline">
            <Link to={backHref}>Back to list</Link>
          </Button>
        }
      />
    </Card>
  );
}

/** Returns a handler that confirms, deletes through a service and toasts. */
export function useDeleteRecords(opts: {
  entity: string;
  remove: (ids: string[]) => Promise<void>;
  redirectTo?: string;
}) {
  const navigate = useNavigate();
  return React.useCallback(
    async (ids: string[], label?: string) => {
      const plural = ids.length > 1;
      const ok = await confirm({
        title: plural ? `Delete ${ids.length} ${opts.entity.toLowerCase()}s?` : `Delete ${label ?? opts.entity.toLowerCase()}?`,
        description: "This action cannot be undone. The record will be permanently removed from your workspace.",
        confirmText: "Delete",
        destructive: true,
      });
      if (!ok) return false;
      await toast.promise(opts.remove(ids), {
        loading: "Deleting…",
        success: plural ? `${ids.length} ${opts.entity.toLowerCase()}s deleted` : `${opts.entity} deleted`,
        error: "Could not delete",
      }).unwrap();
      if (opts.redirectTo) navigate(opts.redirectTo);
      return true;
    },
    [navigate, opts]
  );
}

/** Sticky footer for create/edit forms. */
export function FormActions({ cancelHref, submitting, submitLabel = "Save" }: { cancelHref: string; submitting?: boolean; submitLabel?: string }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-4 mt-8 flex justify-end gap-2 border-t bg-background/90 px-4 py-3 backdrop-blur md:-mx-6 md:px-6 lg:-mx-8 lg:px-8">
      <Button type="button" variant="outline" asChild>
        <Link to={cancelHref}>Cancel</Link>
      </Button>
      <Button type="submit" loading={submitting}>
        {submitLabel}
      </Button>
    </div>
  );
}

/** Simple search + select toolbar used by grid views. */
export function GridToolbar({ children }: { children: React.ReactNode }) {
  return <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">{children}</div>;
}

/** Client-side pager for card grids. */
export function usePaged<T>(items: T[], pageSize: number) {
  const [page, setPage] = React.useState(0);
  const pages = Math.max(1, Math.ceil(items.length / pageSize));
  React.useEffect(() => setPage(0), [items.length]);
  return {
    page,
    pages,
    items: items.slice(page * pageSize, page * pageSize + pageSize),
    setPage,
  };
}

export function GridPager({ page, pages, setPage, total }: { page: number; pages: number; setPage: (p: number) => void; total: number }) {
  if (pages <= 1) return <p className="mt-6 text-center text-xs text-muted-foreground">{total} records</p>;
  return (
    <div className="mt-6 flex items-center justify-between">
      <p className="text-xs text-muted-foreground tabular">
        Page {page + 1} of {pages} · {total} records
      </p>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>
          Previous
        </Button>
        <Button variant="outline" size="sm" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>
          Next
        </Button>
      </div>
    </div>
  );
}
