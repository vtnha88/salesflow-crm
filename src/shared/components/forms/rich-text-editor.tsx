import * as React from "react";
import { Bold, Italic, Link2, List, ListOrdered, Quote, Strikethrough, Underline, Undo2, Redo2 } from "lucide-react";
import { Tooltip } from "@/shared/components/ui/primitives";
import { cn } from "@/shared/utils/cn";

const TOOLS = [
  { cmd: "bold", icon: Bold, label: "Bold (Ctrl+B)" },
  { cmd: "italic", icon: Italic, label: "Italic (Ctrl+I)" },
  { cmd: "underline", icon: Underline, label: "Underline (Ctrl+U)" },
  { cmd: "strikeThrough", icon: Strikethrough, label: "Strikethrough" },
  { sep: true },
  { cmd: "insertUnorderedList", icon: List, label: "Bulleted list" },
  { cmd: "insertOrderedList", icon: ListOrdered, label: "Numbered list" },
  { cmd: "formatBlock", arg: "blockquote", icon: Quote, label: "Quote" },
  { cmd: "createLink", icon: Link2, label: "Insert link" },
  { sep: true },
  { cmd: "undo", icon: Undo2, label: "Undo" },
  { cmd: "redo", icon: Redo2, label: "Redo" },
] as const;

/**
 * Lightweight rich text editor (contentEditable). Emits HTML.
 * For advanced needs, swap with TipTap/Lexical – the props stay the same.
 */
export function RichTextEditor({
  value,
  onChange,
  placeholder = "Write something…",
  minHeight = 140,
  className,
}: {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [empty, setEmpty] = React.useState(!value);

  React.useEffect(() => {
    if (ref.current && ref.current.innerHTML !== value) {
      ref.current.innerHTML = value;
      setEmpty(!ref.current.textContent);
    }
  }, [value]);

  const exec = (cmd: string, arg?: string) => {
    ref.current?.focus();
    if (cmd === "createLink") {
      const url = window.prompt("Link URL", "https://");
      if (!url) return;
      document.execCommand(cmd, false, url);
    } else document.execCommand(cmd, false, arg);
    emit();
  };

  const emit = () => {
    if (!ref.current) return;
    setEmpty(!ref.current.textContent);
    onChange(ref.current.innerHTML);
  };

  return (
    <div className={cn("overflow-hidden rounded-md border border-input bg-surface shadow-xs focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/25", className)}>
      <div className="flex flex-wrap items-center gap-0.5 border-b bg-surface-muted/60 px-1.5 py-1">
        {TOOLS.map((t, i) =>
          "sep" in t ? (
            <span key={i} className="mx-1 h-4 w-px bg-border" />
          ) : (
            <Tooltip key={t.cmd + i} content={t.label}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => exec(t.cmd, "arg" in t ? t.arg : undefined)}
                className="grid size-7 place-items-center rounded text-muted-foreground transition hover:bg-accent hover:text-foreground"
                aria-label={t.label}
              >
                <t.icon className="size-4" />
              </button>
            </Tooltip>
          )
        )}
      </div>
      <div className="relative">
        {empty && <p className="pointer-events-none absolute left-3 top-2.5 text-sm text-muted-foreground">{placeholder}</p>}
        <div
          ref={ref}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          onInput={emit}
          className="prose-sm max-w-none px-3 py-2.5 text-sm leading-relaxed outline-none [&_a]:text-primary [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_blockquote]:text-muted-foreground [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
          style={{ minHeight }}
        />
      </div>
    </div>
  );
}
