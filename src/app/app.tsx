import { RouterProvider } from "react-router-dom";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/shared/components/ui/primitives";
import { ConfirmDialogHost } from "@/shared/components/ui/confirm-dialog";
import { useApplyTheme, useResolvedTheme } from "@/shared/hooks/use-theme";
import { router } from "@/routes";

/** Root component: global providers, theme, toasts and confirm dialog. */
export function App() {
  useApplyTheme();
  const theme = useResolvedTheme();
  return (
    <TooltipProvider delayDuration={200}>
      <RouterProvider router={router} />
      <ConfirmDialogHost />
      <Toaster
        theme={theme}
        position="bottom-right"
        toastOptions={{
          classNames: {
            toast: "!rounded-lg !border !border-border !bg-popover !text-popover-foreground !shadow-pop",
            description: "!text-muted-foreground",
          },
        }}
        richColors
        closeButton
      />
    </TooltipProvider>
  );
}
