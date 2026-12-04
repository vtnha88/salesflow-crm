import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, Contact, FileText, Handshake, Moon, Plus, Sparkles, Sun } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/shared/components/ui/dialog";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "@/shared/components/ui/command";
import { ALL_PAGES } from "@/shared/constants/navigation";
import { useLayoutStore, useThemeStore } from "@/shared/stores/ui-store";
import { useCollection } from "@/shared/hooks/use-data";
import { contactName } from '@/shared/mocks';
import { formatCurrency } from "@/shared/utils/format";

/** Global search (⌘K / Ctrl+K): pages, records and quick actions. */
export function CommandPalette() {
  const { commandOpen: open, setCommandOpen: setOpen } = useLayoutStore();
  const setMode = useThemeStore((s) => s.setMode);
  const navigate = useNavigate();
  const leads = useCollection("leads");
  const contacts = useCollection("contacts");
  const companies = useCollection("companies");
  const deals = useCollection("deals");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!useLayoutStore.getState().commandOpen);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setOpen]);

  const go = (href: string) => {
    setOpen(false);
    navigate(href);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent hideClose className="top-[18%] max-w-xl translate-y-0 gap-0 overflow-hidden p-0">
        <DialogTitle className="sr-only">Search</DialogTitle>
        <Command loop>
          <CommandInput placeholder="Search pages, leads, contacts, companies, deals…" />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup heading="Quick actions">
              <CommandItem onSelect={() => go("/leads/new")}><Plus /> Create lead</CommandItem>
              <CommandItem onSelect={() => go("/deals/new")}><Plus /> Create deal</CommandItem>
              <CommandItem onSelect={() => go("/tasks/new")}><Plus /> Create task</CommandItem>
              <CommandItem onSelect={() => { setMode("dark"); setOpen(false); }}><Moon /> Switch to dark theme</CommandItem>
              <CommandItem onSelect={() => { setMode("light"); setOpen(false); }}><Sun /> Switch to light theme</CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Pages">
              {ALL_PAGES.map((p) => (
                <CommandItem key={p.href} value={`page ${p.section} ${p.title}`} onSelect={() => go(p.href)}>
                  <FileText />
                  <span>{p.title}</span>
                  <span className="ml-auto text-xs text-muted-foreground">{p.section}</span>
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup heading="Leads">
              {leads.slice(0, 50).map((l) => (
                <CommandItem key={l.id} value={`lead ${l.name} ${l.companyName}`} onSelect={() => go(`/leads/${l.id}`)}>
                  <Sparkles /> {l.name}
                  <span className="ml-auto text-xs text-muted-foreground">{l.companyName}</span>
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup heading="Contacts">
              {contacts.map((c) => (
                <CommandItem key={c.id} value={`contact ${contactName(c)} ${c.email}`} onSelect={() => go(`/contacts/${c.id}`)}>
                  <Contact /> {contactName(c)}
                  <span className="ml-auto text-xs text-muted-foreground">{c.title}</span>
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup heading="Companies">
              {companies.map((c) => (
                <CommandItem key={c.id} value={`company ${c.name} ${c.domain}`} onSelect={() => go(`/companies/${c.id}`)}>
                  <Building2 /> {c.name}
                  <span className="ml-auto text-xs text-muted-foreground">{c.industry}</span>
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup heading="Deals">
              {deals.map((d) => (
                <CommandItem key={d.id} value={`deal ${d.title}`} onSelect={() => go(`/deals/${d.id}`)}>
                  <Handshake /> <span className="truncate">{d.title}</span>
                  <span className="ml-auto text-xs tabular text-muted-foreground">{formatCurrency(d.value, { compact: true })}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
