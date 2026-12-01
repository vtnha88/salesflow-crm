import * as React from "react";
import { create } from "zustand";
import { AlertTriangle } from "lucide-react";
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle,
} from "./alert-dialog";
import { Button } from "./button";

interface ConfirmOptions {
  title: string;
  description?: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean;
}

interface ConfirmState {
  options: ConfirmOptions | null;
  resolve: ((v: boolean) => void) | null;
  open: (o: ConfirmOptions) => Promise<boolean>;
  close: (v: boolean) => void;
}

const useConfirmStore = create<ConfirmState>((set, get) => ({
  options: null,
  resolve: null,
  open: (options) => new Promise<boolean>((resolve) => set({ options, resolve })),
  close: (v) => {
    get().resolve?.(v);
    set({ options: null, resolve: null });
  },
}));

/**
 * Imperative confirmation dialog:
 *   if (await confirm({ title: "Delete lead?", destructive: true })) { ... }
 */
export const confirm = (o: ConfirmOptions) => useConfirmStore.getState().open(o);

/** Mount once at the app root. */
export function ConfirmDialogHost() {
  const { options, close } = useConfirmStore();
  return (
    <AlertDialog open={!!options} onOpenChange={(o) => !o && close(false)}>
      <AlertDialogContent>
        {options && (
          <>
            <div className="flex gap-4">
              {options.destructive && (
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-danger-soft text-danger">
                  <AlertTriangle className="size-5" />
                </span>
              )}
              <div className="space-y-1.5">
                <AlertDialogTitle>{options.title}</AlertDialogTitle>
                {options.description && <AlertDialogDescription>{options.description}</AlertDialogDescription>}
              </div>
            </div>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <AlertDialogCancel>{options.cancelText ?? "Cancel"}</AlertDialogCancel>
              <Button variant={options.destructive ? "destructive" : "default"} onClick={() => close(true)}>
                {options.confirmText ?? "Confirm"}
              </Button>
            </div>
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
}
