/**
 * Sidebar navigation definition. Add, remove or reorder items here –
 * the sidebar, mobile drawer and command palette read from this file.
 */
import {
  Activity, BarChart3, Building2, CalendarDays, CheckSquare, Contact, Handshake, KanbanSquare,
  LayoutDashboard, Package, Settings, ShieldCheck, Sparkles, UserRound, Users, UsersRound,
  type LucideIcon,
} from "lucide-react";

export interface NavLeaf {
  title: string;
  href: string;
  badge?: string;
}
export interface NavItem {
  title: string;
  icon: LucideIcon;
  href?: string;
  children?: NavLeaf[];
  badge?: string;
}
export interface NavSection {
  label: string;
  items: NavItem[];
}

export const NAVIGATION: NavSection[] = [
  {
    label: "Overview",
    items: [
      {
        title: "Dashboards",
        icon: LayoutDashboard,
        children: [
          { title: "Sales Overview", href: "/dashboards/sales" },
          { title: "Sales Analytics", href: "/dashboards/analytics" },
          { title: "Revenue", href: "/dashboards/revenue" },
          { title: "CRM Activity", href: "/dashboards/activity" },
        ],
      },
    ],
  },
  {
    label: "CRM",
    items: [
      {
        title: "Leads",
        icon: Sparkles,
        children: [
          { title: "Lead List", href: "/leads" },
          { title: "Lead Grid", href: "/leads/grid" },
          { title: "Create Lead", href: "/leads/new" },
          { title: "Import Leads", href: "/leads/import" },
        ],
      },
      {
        title: "Contacts",
        icon: Contact,
        children: [
          { title: "Contact List", href: "/contacts" },
          { title: "Contact Grid", href: "/contacts/grid" },
          { title: "Create Contact", href: "/contacts/new" },
        ],
      },
      {
        title: "Companies",
        icon: Building2,
        children: [
          { title: "Company List", href: "/companies" },
          { title: "Company Grid", href: "/companies/grid" },
          { title: "Create Company", href: "/companies/new" },
        ],
      },
      {
        title: "Customers",
        icon: UserRound,
        children: [
          { title: "Customer List", href: "/customers" },
          { title: "Create Customer", href: "/customers/new" },
        ],
      },
    ],
  },
  {
    label: "Sales",
    items: [
      {
        title: "Deals",
        icon: Handshake,
        children: [
          { title: "Deal List", href: "/deals" },
          { title: "Create Deal", href: "/deals/new" },
        ],
      },
      {
        title: "Pipeline",
        icon: KanbanSquare,
        children: [
          { title: "Kanban Board", href: "/pipeline" },
          { title: "Pipeline Analytics", href: "/pipeline/analytics" },
          { title: "Pipeline Settings", href: "/pipeline/settings" },
        ],
      },
      {
        title: "Products",
        icon: Package,
        children: [
          { title: "Product List", href: "/products" },
          { title: "Create Product", href: "/products/new" },
        ],
      },
    ],
  },
  {
    label: "Productivity",
    items: [
      {
        title: "Tasks",
        icon: CheckSquare,
        children: [
          { title: "Task List", href: "/tasks" },
          { title: "Task Board", href: "/tasks/board" },
          { title: "Create Task", href: "/tasks/new" },
        ],
      },
      {
        title: "Activities",
        icon: Activity,
        children: [
          { title: "Timeline", href: "/activities" },
          { title: "Activity List", href: "/activities/list" },
        ],
      },
      {
        title: "Calendar",
        icon: CalendarDays,
        children: [
          { title: "Month", href: "/calendar" },
          { title: "Week", href: "/calendar/week" },
          { title: "Day", href: "/calendar/day" },
        ],
      },
    ],
  },
  {
    label: "Insights",
    items: [
      {
        title: "Reports",
        icon: BarChart3,
        children: [
          { title: "Sales Reports", href: "/reports/sales" },
          { title: "Revenue Reports", href: "/reports/revenue" },
          { title: "Lead Reports", href: "/reports/leads" },
          { title: "Conversion Reports", href: "/reports/conversion" },
          { title: "Performance Reports", href: "/reports/performance" },
        ],
      },
    ],
  },
  {
    label: "Administration",
    items: [
      { title: "Team Members", icon: UsersRound, href: "/team" },
      { title: "Users", icon: Users, href: "/users" },
      { title: "Roles & Permissions", icon: ShieldCheck, href: "/roles" },
      {
        title: "Settings",
        icon: Settings,
        children: [
          { title: "Profile", href: "/settings/profile" },
          { title: "Account", href: "/settings/account" },
          { title: "General", href: "/settings/general" },
          { title: "Notifications", href: "/settings/notifications" },
          { title: "Security", href: "/settings/security" },
          { title: "Appearance", href: "/settings/appearance" },
        ],
      },
    ],
  },
  {
    label: "Pages",
    items: [
      {
        title: "Authentication",
        icon: ShieldCheck,
        children: [
          { title: "Login", href: "/auth/login" },
          { title: "Register", href: "/auth/register" },
          { title: "Forgot Password", href: "/auth/forgot-password" },
          { title: "Reset Password", href: "/auth/reset-password" },
          { title: "Email Verification", href: "/auth/verify-email" },
          { title: "Lock Screen", href: "/auth/lock" },
        ],
      },
      {
        title: "Utility",
        icon: Package,
        children: [
          { title: "Empty States", href: "/utility/empty-states" },
          { title: "404 Error", href: "/utility/404" },
          { title: "500 Error", href: "/utility/500" },
          { title: "Maintenance", href: "/utility/maintenance" },
          { title: "Coming Soon", href: "/utility/coming-soon" },
        ],
      },
      { title: "UI Components", icon: LayoutDashboard, href: "/components" },
    ],
  },
];

/** Flattened list of all navigable pages (used by global search). */
export const ALL_PAGES = NAVIGATION.flatMap((s) =>
  s.items.flatMap((i) =>
    i.children ? i.children.map((c) => ({ ...c, section: i.title, icon: i.icon })) : [{ title: i.title, href: i.href!, section: s.label, icon: i.icon }]
  )
);
