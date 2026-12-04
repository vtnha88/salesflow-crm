import * as React from "react";
import { useState } from "react";
import { Bell, Download, Heart, Info, Mail, Plus, Settings, Trash2, Palette } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Card, CardHeader } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Input, Textarea } from "@/shared/components/ui/input";
import { Select } from "@/shared/components/ui/select";
import { Alert } from "@/shared/components/ui/feedback";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { confirm } from "@/shared/components/ui/confirm-dialog";
import {
  Checkbox, Kbd, Label, Popover, PopoverContent, PopoverTrigger, Progress, RadioGroup, RadioGroupItem, Skeleton, Switch, Tabs,
  TabsContent, TabsList, TabsTrigger, Tooltip,
} from "@/shared/components/ui/primitives";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/shared/components/ui/dialog";
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/shared/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/shared/components/ui/dropdown-menu";
import { Field } from "@/shared/components/forms/form-field";
import { Combobox, CurrencyInput, MultiSelect, PhoneInput, TagInput } from "@/shared/components/forms/inputs";
import { DatePicker, DateRangePicker, useDateRange } from "@/shared/components/forms/date-pickers";
import { RichTextEditor } from "@/shared/components/forms/rich-text-editor";
import { FileUpload } from "@/shared/components/forms/file-upload";
import { Slider } from "@/shared/components/forms/slider";
import { AreaChart, BarChart, ComparisonChart, DonutChart, FunnelChart, LineChart, PieChart, ProgressRing, RadialChart, StackedBarChart } from "@/shared/components/charts/charts";
import { ChartCard } from "@/shared/components/charts/chart-card";
import { StatCard } from "@/shared/components/crm/stat-card";
import { AvatarGroup, CompanyLogo, EntityAvatar } from "@/shared/components/crm/entity-avatar";
import { LeadStatusBadge, PriorityBadge, ScoreBar, StatusBadge } from "@/shared/components/crm/badges";
import { ActivityTimeline, ContactInfoCard, DealCard, NotesPanel, ProfileHeader, SalesRepCard, TaskCard } from "@/shared/components/crm/crm-widgets";
import {
  ReactTableExample,
  ReactTableNoFiltersNoSorting,
  ReactTableWithFiltersAndSorting,
  ReactTableNested,
  ReactTableExpandable,
  MUITableNoFiltersNoSorting,
  MUITableWithFiltersAndSorting,
  MUITableNested,
  MUITableExpandable,
  AntTableNoFiltersNoSorting,
  AntTableWithFiltersAndSorting,
  AntTableNested,
  AntTableExpandable,
  TableComparisonSection,
} from "@/shared/components/tables/table-comparison";
import { Accordion, CardExamples, IconExamples, TabsExamples, CSSUtilitiesExamples } from "./component-examples";
import { useCollection, useCurrentUser, useEntityOptions, useLookup } from "@/shared/hooks/use-data";
import { analyticsService } from "@/shared/services/analytics";
import { formatCurrency } from "@/shared/utils/format";

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader title={title} description={description} />
      <div className="p-5 pt-4">{children}</div>
    </Card>
  );
}

function FormsDemo() {
  const opts = useEntityOptions();
  const [combo, setCombo] = useState("");
  const [multi, setMulti] = useState<string[]>(["pr-1"]);
  const [money, setMoney] = useState<number | undefined>(12500);
  const [phone, setPhone] = useState("+84 912 345 678");
  const [date, setDate] = useState<string | undefined>(new Date().toISOString());
  const [range, setRange] = useDateRange(14);
  const [tags, setTags] = useState(["VIP", "Q4"]);
  const [html, setHtml] = useState("<p>Write <b>rich</b> notes here.</p>");
  const [sel, setSel] = useState("qualified");
  const [slider, setSlider] = useState(60);
  const [email, setEmail] = useState("not-an-email");
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <Field label="Text input"><Input placeholder="Placeholder" /></Field>
      <Field label="With validation" error={/^\S+@\S+\.\S+$/.test(email) ? undefined : "Enter a valid email address"}><Input value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!/^\S+@\S+\.\S+$/.test(email)} /></Field>
      <Field label="Select"><Select value={sel} onValueChange={setSel} options={[{ value: "new", label: "New" }, { value: "qualified", label: "Qualified" }, { value: "won", label: "Won" }]} /></Field>
      <Field label="Combobox (searchable)"><Combobox value={combo} onChange={setCombo} options={opts.companies} placeholder="Pick a company" /></Field>
      <Field label="Multi-select"><MultiSelect value={multi} onChange={setMulti} options={opts.products} /></Field>
      <Field label="Currency input"><CurrencyInput value={money} onChange={setMoney} /></Field>
      <Field label="Phone input"><PhoneInput value={phone} onChange={setPhone} /></Field>
      <Field label="Date picker"><DatePicker value={date} onChange={setDate} /></Field>
      <Field label="Date range picker"><DateRangePicker value={range} onChange={setRange} align="start" className="w-full" /></Field>
      <Field label="Tags"><TagInput value={tags} onChange={setTags} /></Field>
      <Field label="Slider"><Slider value={slider} onChange={setSlider} /></Field>
      <Field label="Textarea"><Textarea placeholder="Multi-line text" /></Field>
      <div className="flex flex-wrap items-center gap-6">
        <div className="flex items-center gap-2"><Checkbox id="c1" defaultChecked /><Label htmlFor="c1">Checkbox</Label></div>
        <div className="flex items-center gap-2"><Switch id="s1" defaultChecked /><Label htmlFor="s1">Switch</Label></div>
        <RadioGroup defaultValue="a" className="flex gap-4">
          <div className="flex items-center gap-2"><RadioGroupItem id="ra" value="a" /><Label htmlFor="ra">Radio A</Label></div>
          <div className="flex items-center gap-2"><RadioGroupItem id="rb" value="b" /><Label htmlFor="rb">Radio B</Label></div>
        </RadioGroup>
      </div>
      <div className="md:col-span-2"><Field label="Rich text editor"><RichTextEditor value={html} onChange={setHtml} /></Field></div>
      <div className="md:col-span-2"><Field label="File upload"><FileUpload compact /></Field></div>
    </div>
  );
}

function FeedbackDemo() {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => toast.success("Deal saved", { description: "Lumen Analytics – $84,000" })}>Success toast</Button>
        <Button variant="outline" onClick={() => toast.error("Could not sync contacts")}>Error toast</Button>
        <Button variant="outline" onClick={() => toast.info("New lead assigned to you")}>Info toast</Button>
        <Button variant="outline" onClick={() => toast("Task completed", { action: { label: "Undo", onClick: () => toast("Undone") } })}>Toast with action</Button>
        <Button variant="outline" onClick={() => toast.promise(new Promise((r) => setTimeout(r, 1200)), { loading: "Exporting…", success: "Export ready", error: "Failed" })}>Promise toast</Button>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <Alert variant="info" title="Heads up">Your trial ends in 7 days.</Alert>
        <Alert variant="success" title="Import complete">48 leads were added.</Alert>
        <Alert variant="warning" title="Quota at risk">You're 22% behind target.</Alert>
        <Alert variant="danger" title="Payment failed">Update your billing details.</Alert>
      </div>
      <div className="flex flex-wrap gap-2">
        <Dialog>
          <DialogTrigger asChild><Button>Open dialog</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Dialog title</DialogTitle><DialogDescription>Dialogs are built on Radix and fully accessible.</DialogDescription></DialogHeader>
            <Field label="Name"><Input defaultValue="SalesFlow" /></Field>
            <DialogFooter><Button>Save</Button></DialogFooter>
          </DialogContent>
        </Dialog>
        <Button variant="destructive" onClick={async () => (await confirm({ title: "Delete 3 deals?", description: "This cannot be undone.", destructive: true, confirmText: "Delete" })) && toast.success("Deleted")}>
          <Trash2 /> Confirmation dialog
        </Button>
        <Sheet>
          <SheetTrigger asChild><Button variant="outline">Open drawer</Button></SheetTrigger>
          <SheetContent>
            <SheetHeader><SheetTitle>Quick view</SheetTitle><SheetDescription>Drawers are great for previews and filters.</SheetDescription></SheetHeader>
            <SheetBody className="space-y-4"><Skeleton className="h-24" /><Skeleton className="h-4 w-2/3" /><Skeleton className="h-4 w-1/2" /></SheetBody>
            <SheetFooter><Button>Apply</Button></SheetFooter>
          </SheetContent>
        </Sheet>
        <Popover>
          <PopoverTrigger asChild><Button variant="outline">Popover</Button></PopoverTrigger>
          <PopoverContent><p className="text-sm font-medium">Popover content</p><p className="mt-1 text-xs text-muted-foreground">Any content can go here.</p></PopoverContent>
        </Popover>
        <Tooltip content="Tooltips explain icon buttons"><Button variant="outline" size="icon" aria-label="Info"><Info /></Button></Tooltip>
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="outline">Dropdown</Button></DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem><Mail /> Email</DropdownMenuItem>
            <DropdownMenuItem><Settings /> Settings</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem destructive><Trash2 /> Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card className="space-y-3 p-4"><p className="text-xs text-muted-foreground">Loading skeleton</p><div className="flex items-center gap-3"><Skeleton className="size-10 rounded-full" /><div className="flex-1 space-y-2"><Skeleton className="h-4 w-1/2" /><Skeleton className="h-3 w-1/3" /></div></div><Skeleton className="h-20" /></Card>
        <Card><EmptyState compact icon={Bell} title="Empty state" description="Use for empty lists and zero results." action={<Button size="sm"><Plus /> Create</Button>} /></Card>
      </div>
    </div>
  );
}

function ChartsDemo() {
  const monthly = analyticsService.monthlyRevenue();
  const money = (v: number) => formatCurrency(v, { compact: true });
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <ChartCard title="Line chart"><LineChart data={monthly} xKey="month" height={220} valueFormatter={money} series={[{ key: "revenue", label: "Revenue" }, { key: "lastYear", label: "Last year", dashed: true, color: "var(--muted-foreground)" }]} /></ChartCard>
      <ChartCard title="Area chart"><AreaChart data={monthly} xKey="month" height={220} valueFormatter={money} series={[{ key: "mrr", label: "MRR" }]} /></ChartCard>
      <ChartCard title="Bar chart"><BarChart data={monthly.slice(-6)} xKey="month" height={220} barSize={22} series={[{ key: "deals", label: "Deals" }]} /></ChartCard>
      <ChartCard title="Stacked bar chart"><StackedBarChart data={monthly.slice(-6)} xKey="month" height={220} valueFormatter={money} barSize={22} series={[{ key: "newBusiness", label: "New" }, { key: "expansion", label: "Expansion", color: "var(--chart-2)" }, { key: "renewal", label: "Renewal", color: "var(--chart-3)" }]} /></ChartCard>
      <ChartCard title="Donut chart"><DonutChart data={analyticsService.leadSources()} height={180} centerLabel="leads" /></ChartCard>
      <ChartCard title="Pie chart"><PieChart data={analyticsService.revenueByProduct()} height={180} valueFormatter={money} /></ChartCard>
      <ChartCard title="Funnel chart"><FunnelChart data={analyticsService.conversionFunnel()} /></ChartCard>
      <ChartCard title="Radial chart"><RadialChart height={190} data={[{ name: "Calls", value: 82 }, { name: "Emails", value: 64 }, { name: "Demos", value: 45 }]} /></ChartCard>
      <ChartCard title="Progress chart">
        <div className="flex flex-wrap items-center justify-around gap-4">
          <ProgressRing value={78} sublabel="Quota" />
          <ProgressRing value={45} color="var(--warning)" sublabel="Pipeline" />
          <ProgressRing value={92} color="var(--success)" sublabel="Health" />
        </div>
      </ChartCard>
      <ChartCard title="Comparison chart"><ComparisonChart data={monthly.slice(-6)} xKey="month" currentKey="revenue" previousKey="lastYear" valueFormatter={money} height={220} /></ChartCard>
    </div>
  );
}

function CrmDemo() {
  const users = useLookup("users");
  const deals = useCollection("deals");
  const tasks = useCollection("tasks");
  const activities = useCollection("activities");
  const companies = useLookup("companies");
  const me = useCurrentUser();
  const deal = deals[0]!;
  const allUsers = [...users.values()];
  return (
    <div className="space-y-4">
      <ProfileHeader avatar={<EntityAvatar name="Nguyễn Văn An" hue={200} size="2xl" />} title="Nguyễn Văn An" subtitle="Head of Sales at Lumen Analytics" badges={<LeadStatusBadge status="qualified" />} meta={[{ icon: <Mail />, label: "an.nguyen@lumen.com" }]} actions={<Button size="sm">Primary action</Button>} />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Stat card" value="$248K" change={12.5} hint="vs last month" spark={[4, 6, 5, 8, 7, 9, 11]} icon={Heart} />
        <DealCard deal={deal} companyName={companies.get(deal.companyId)?.name} owner={users.get(deal.ownerId)} />
        <TaskCard task={tasks[0]!} assignee={users.get(tasks[0]!.assigneeId)} onToggle={() => toast.success("Toggled")} />
        <SalesRepCard user={allUsers[2]!} rank={1} />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <EntityAvatar name="Lê Minh" hue={30} size="lg" status="online" />
        <CompanyLogo name="Acme Corp" hue={250} size="lg" />
        <AvatarGroup people={allUsers.map((u) => ({ name: u.name, hue: u.avatarHue }))} max={5} />
        <StatusBadge kind="deal" value="won" />
        <StatusBadge kind="customer" value="at_risk" />
        <PriorityBadge priority="urgent" />
        <ScoreBar value={72} />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ContactInfoCard items={[{ icon: <Mail />, label: "Email", value: "an.nguyen@lumen.com" }, { icon: <Download />, label: "Source", value: "Website" }]} />
        <Card className="p-5"><p className="mb-4 text-section-title">Activity timeline</p><ActivityTimeline activities={activities.slice(0, 2)} users={users} /></Card>
        <Card className="p-5"><p className="mb-4 text-section-title">Notes panel</p><NotesPanel author={{ name: me.name, hue: me.avatarHue }} /></Card>
      </div>
    </div>
  );
}

export function ComponentsShowcasePage() {
  return (
    <>
      <PageHeader title="UI Components" description="Every reusable building block in the template, live and interactive." breadcrumbs={[{ label: "Pages" }, { label: "UI Components" }]} />
      <Tabs defaultValue="basics">
        <TabsList variant="line" className="mb-6">
          <TabsTrigger value="basics">Basics</TabsTrigger>
          <TabsTrigger value="accordion">Accordion</TabsTrigger>
          <TabsTrigger value="cards">Cards</TabsTrigger>
          <TabsTrigger value="icons">Icons</TabsTrigger>
          <TabsTrigger value="tabs-examples">Tabs</TabsTrigger>
          <TabsTrigger value="css-utils">CSS Utilities</TabsTrigger>
          <TabsTrigger value="forms">Forms</TabsTrigger>
          <TabsTrigger value="tables">Tables</TabsTrigger>
          <TabsTrigger value="feedback">Feedback</TabsTrigger>
          <TabsTrigger value="charts">Charts</TabsTrigger>
          <TabsTrigger value="crm">CRM</TabsTrigger>
        </TabsList>
        <TabsContent value="basics" className="space-y-4">
          <Section title="Buttons" description="Variants and sizes">
            <div className="flex flex-wrap items-center gap-2">
              <Button>Primary</Button><Button variant="secondary">Secondary</Button><Button variant="outline">Outline</Button><Button variant="ghost">Ghost</Button>
              <Button variant="soft">Soft</Button><Button variant="destructive">Destructive</Button><Button variant="link">Link</Button><Button loading>Loading</Button><Button disabled>Disabled</Button>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button size="xs">Extra small</Button><Button size="sm">Small</Button><Button>Default</Button><Button size="lg">Large</Button>
              <Button size="icon" aria-label="Add"><Plus /></Button><Button size="icon-sm" variant="outline" aria-label="Settings"><Settings /></Button>
            </div>
          </Section>
          <Section title="Badges">
            <div className="flex flex-wrap gap-2">
              <Badge>Default</Badge><Badge variant="neutral">Neutral</Badge><Badge variant="outline">Outline</Badge><Badge variant="success" dot>Success</Badge>
              <Badge variant="warning" dot>Warning</Badge><Badge variant="danger" dot>Danger</Badge><Badge variant="info" dot>Info</Badge><Badge variant="solid">Solid</Badge>
            </div>
          </Section>
          <Section title="Typography" description="Semantic text styles from styles/typography.css">
            <div className="space-y-2">
              <p className="text-display">Display heading</p><p className="text-page-title">Page title</p><p className="text-section-title">Section title</p>
              <p className="text-body">Body text – the quick brown fox jumps over the lazy dog.</p><p className="text-label">Label text</p><p className="text-caption">Caption text</p><p className="text-overline">Overline</p>
              <p className="text-metric">$1,248,000</p>
            </div>
          </Section>
          <Section title="Tabs, progress & keyboard hints">
            <Tabs defaultValue="a"><TabsList><TabsTrigger value="a">Overview</TabsTrigger><TabsTrigger value="b">Activity</TabsTrigger></TabsList><TabsContent value="a" className="pt-3 text-sm text-muted-foreground">Pill tabs.</TabsContent><TabsContent value="b" className="pt-3 text-sm text-muted-foreground">Second tab.</TabsContent></Tabs>
            <Progress value={64} className="mt-4" />
            <p className="mt-4 text-sm text-muted-foreground">Open search with <Kbd>⌘</Kbd> <Kbd>K</Kbd></p>
          </Section>
          <Section title="Palette" description="CSS variables from styles/theme.css">
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {["primary", "success", "warning", "danger", "info", "muted-foreground", "chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "chart-6"].map((c) => (
                <div key={c} className="space-y-1"><div className="h-10 rounded-md border" style={{ background: `var(--${c})` }} /><p className="truncate text-[11px] text-muted-foreground">--{c}</p></div>
              ))}
            </div>
          </Section>
        </TabsContent>
        <TabsContent value="accordion" className="space-y-4">
          <Section title="Accordion Examples" description="Expandable content panels">
            <Accordion
              items={[
                {
                  id: "faq-1",
                  title: "What is an Accordion component?",
                  icon: <Bell className="size-4" />,
                  content: "An accordion is a UI component that allows users to expand and collapse content sections. Only one section is typically open at a time.",
                },
                {
                  id: "faq-2",
                  title: "How do I use it in my project?",
                  icon: <Settings className="size-4" />,
                  content: "Import the Accordion component and pass an array of items with id, title, and content properties. The component manages the open/close state automatically.",
                },
                {
                  id: "faq-3",
                  title: "Can I customize the styling?",
                  icon: <Palette className="size-4" />,
                  content: "Yes, all components are built with Tailwind CSS and use CSS variables. You can easily customize colors, spacing, and other properties.",
                },
              ]}
            />
          </Section>
        </TabsContent>
        <TabsContent value="cards" className="space-y-4">
          <Section title="Card Examples" description="Various card layouts and configurations">
            <CardExamples />
          </Section>
        </TabsContent>
        <TabsContent value="icons" className="space-y-4">
          <Section title="Icon Gallery" description="Lucide React icons with sizes and colors">
            <IconExamples />
          </Section>
        </TabsContent>
        <TabsContent value="tabs-examples" className="space-y-4">
          <Section title="Tabs Component" description="Tabbed interface with multiple styles">
            <TabsExamples />
          </Section>
        </TabsContent>
        <TabsContent value="css-utils" className="space-y-4">
          <Section title="CSS Utilities" description="Tailwind utilities and design tokens">
            <CSSUtilitiesExamples />
          </Section>
        </TabsContent>
        <TabsContent value="forms"><Section title="Form controls" description="All controls work with React Hook Form + Zod via <FormField>"><FormsDemo /></Section></TabsContent>
        <TabsContent value="tables" className="space-y-4">
          <Section title="Comparison Overview" description="React Table vs MUI Table vs Ant Design Table">
            <TableComparisonSection />
          </Section>

          <Section title="React Table - Variations" description="Headless utility for building powerful tables (Used in this app)">
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="basic">Basic</TabsTrigger>
                <TabsTrigger value="filtered">Filtered</TabsTrigger>
                <TabsTrigger value="normal">Normal</TabsTrigger>
                <TabsTrigger value="nested">Nested</TabsTrigger>
                <TabsTrigger value="expandable">Expandable</TabsTrigger>
              </TabsList>
              <TabsContent value="basic" className="pt-4"><div className="overflow-auto"><ReactTableNoFiltersNoSorting /></div></TabsContent>
              <TabsContent value="filtered" className="pt-4"><div className="overflow-auto"><ReactTableWithFiltersAndSorting /></div></TabsContent>
              <TabsContent value="normal" className="pt-4"><div className="overflow-auto"><ReactTableExample /></div></TabsContent>
              <TabsContent value="nested" className="pt-4"><div className="overflow-auto"><ReactTableNested /></div></TabsContent>
              <TabsContent value="expandable" className="pt-4"><div className="overflow-auto"><ReactTableExpandable /></div></TabsContent>
            </Tabs>
          </Section>

          <Section title="MUI Table - Variations" description="Material-UI table component with built-in features">
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="basic">Basic</TabsTrigger>
                <TabsTrigger value="filtered">Filtered</TabsTrigger>
                <TabsTrigger value="normal">Normal</TabsTrigger>
                <TabsTrigger value="nested">Nested</TabsTrigger>
                <TabsTrigger value="expandable">Expandable</TabsTrigger>
              </TabsList>
              <TabsContent value="basic" className="pt-4"><div className="overflow-auto"><MUITableNoFiltersNoSorting /></div></TabsContent>
              <TabsContent value="filtered" className="pt-4"><div className="overflow-auto"><MUITableWithFiltersAndSorting /></div></TabsContent>
              <TabsContent value="normal" className="pt-4"><div className="overflow-auto"><MUITableNoFiltersNoSorting /></div></TabsContent>
              <TabsContent value="nested" className="pt-4"><div className="overflow-auto"><MUITableNested /></div></TabsContent>
              <TabsContent value="expandable" className="pt-4"><div className="overflow-auto"><MUITableExpandable /></div></TabsContent>
            </Tabs>
          </Section>

          <Section title="Ant Design Table - Variations" description="Ant Design table component from antd library">
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="basic">Basic</TabsTrigger>
                <TabsTrigger value="filtered">Filtered</TabsTrigger>
                <TabsTrigger value="normal">Normal</TabsTrigger>
                <TabsTrigger value="nested">Nested</TabsTrigger>
                <TabsTrigger value="expandable">Expandable</TabsTrigger>
              </TabsList>
              <TabsContent value="basic" className="pt-4"><div className="overflow-auto"><AntTableNoFiltersNoSorting /></div></TabsContent>
              <TabsContent value="filtered" className="pt-4"><div className="overflow-auto"><AntTableWithFiltersAndSorting /></div></TabsContent>
              <TabsContent value="normal" className="pt-4"><div className="overflow-auto"><AntTableNoFiltersNoSorting /></div></TabsContent>
              <TabsContent value="nested" className="pt-4"><div className="overflow-auto"><AntTableNested /></div></TabsContent>
              <TabsContent value="expandable" className="pt-4"><div className="overflow-auto"><AntTableExpandable /></div></TabsContent>
            </Tabs>
          </Section>
        </TabsContent>
        <TabsContent value="feedback"><Section title="Feedback & overlays"><FeedbackDemo /></Section></TabsContent>
        <TabsContent value="charts"><ChartsDemo /></TabsContent>
        <TabsContent value="crm"><CrmDemo /></TabsContent>
      </Tabs>
    </>
  );
}
