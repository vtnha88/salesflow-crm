/**
 * Application routes. Every page is lazy-loaded so each module ships
 * as its own chunk. See docs/ROUTES.md for the complete route map.
 */
import { lazy } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppLayout } from "@/layouts/app-layout";
import { AuthLayout } from "@/layouts/auth-layout";
import { BlankLayout } from "@/layouts/blank-layout";
import { SettingsLayout } from "@/layouts/settings-layout";
import { RouteError } from "@/features/utility";

/** Lazy-load a named page export (modules may also export helpers). */
const page = <T,>(loader: () => Promise<T>, name: keyof T & string) =>
  lazy(() => loader().then((m) => ({ default: m[name] as unknown as React.ComponentType })));

/* Dashboards */
const SalesOverview = page(() => import("@/features/dashboards"), "SalesOverviewPage");
const SalesAnalytics = page(() => import("@/features/dashboards"), "SalesAnalyticsPage");
const RevenueDashboard = page(() => import("@/features/dashboards"), "RevenueDashboardPage");
const ActivityDashboard = page(() => import("@/features/dashboards"), "ActivityDashboardPage");
/* Leads */
const LeadList = page(() => import("@/features/leads"), "LeadListPage");
const LeadGrid = page(() => import("@/features/leads"), "LeadGridPage");
const LeadDetails = page(() => import("@/features/leads"), "LeadDetailsPage");
const LeadCreate = page(() => import("@/features/leads"), "LeadCreatePage");
const LeadEdit = page(() => import("@/features/leads"), "LeadEditPage");
const LeadImport = page(() => import("@/features/leads"), "LeadImportPage");
/* Contacts */
const ContactList = page(() => import("@/features/contacts"), "ContactListPage");
const ContactGrid = page(() => import("@/features/contacts"), "ContactGridPage");
const ContactDetails = page(() => import("@/features/contacts"), "ContactDetailsPage");
const ContactCreate = page(() => import("@/features/contacts"), "ContactCreatePage");
const ContactEdit = page(() => import("@/features/contacts"), "ContactEditPage");
/* Companies */
const CompanyList = page(() => import("@/features/companies"), "CompanyListPage");
const CompanyGrid = page(() => import("@/features/companies"), "CompanyGridPage");
const CompanyDetails = page(() => import("@/features/companies"), "CompanyDetailsPage");
const CompanyCreate = page(() => import("@/features/companies"), "CompanyCreatePage");
const CompanyEdit = page(() => import("@/features/companies"), "CompanyEditPage");
/* Customers */
const CustomerList = page(() => import("@/features/customers"), "CustomerListPage");
const CustomerDetails = page(() => import("@/features/customers"), "CustomerDetailsPage");
const CustomerCreate = page(() => import("@/features/customers"), "CustomerCreatePage");
const CustomerEdit = page(() => import("@/features/customers"), "CustomerEditPage");
/* Deals & pipeline */
const DealList = page(() => import("@/features/deals"), "DealListPage");
const DealDetails = page(() => import("@/features/deals"), "DealDetailsPage");
const DealCreate = page(() => import("@/features/deals"), "DealCreatePage");
const DealEdit = page(() => import("@/features/deals"), "DealEditPage");
const PipelineBoard = page(() => import("@/features/pipeline"), "PipelineBoardPage");
const PipelineAnalytics = page(() => import("@/features/pipeline"), "PipelineAnalyticsPage");
const PipelineSettings = page(() => import("@/features/pipeline"), "PipelineSettingsPage");
/* Tasks & activities */
const TaskList = page(() => import("@/features/tasks"), "TaskListPage");
const TaskBoard = page(() => import("@/features/tasks"), "TaskBoardPage");
const TaskDetails = page(() => import("@/features/tasks"), "TaskDetailsPage");
const TaskCreate = page(() => import("@/features/tasks"), "TaskCreatePage");
const ActivityTimelinePage = page(() => import("@/features/activities"), "ActivityTimelinePage");
const ActivityList = page(() => import("@/features/activities"), "ActivityListPage");
const ActivityDetails = page(() => import("@/features/activities"), "ActivityDetailsPage");
/* Calendar */
const CalendarMonth = page(() => import("@/features/calendar"), "CalendarMonthPage");
const CalendarWeek = page(() => import("@/features/calendar"), "CalendarWeekPage");
const CalendarDay = page(() => import("@/features/calendar"), "CalendarDayPage");
const MeetingDetails = page(() => import("@/features/calendar"), "MeetingDetailsPage");
/* Products */
const ProductList = page(() => import("@/features/products"), "ProductListPage");
const ProductDetails = page(() => import("@/features/products"), "ProductDetailsPage");
const ProductCreate = page(() => import("@/features/products"), "ProductCreatePage");
const ProductEdit = page(() => import("@/features/products"), "ProductEditPage");
/* Reports */
const SalesReport = page(() => import("@/features/reports"), "SalesReportPage");
const RevenueReport = page(() => import("@/features/reports"), "RevenueReportPage");
const LeadReport = page(() => import("@/features/reports"), "LeadReportPage");
const ConversionReport = page(() => import("@/features/reports"), "ConversionReportPage");
const PerformanceReport = page(() => import("@/features/reports"), "PerformanceReportPage");
/* Team, users, roles */
const TeamMembers = page(() => import("@/features/team"), "TeamMembersPage");
const MemberDetails = page(() => import("@/features/team"), "MemberDetailsPage");
const UserList = page(() => import("@/features/users"), "UserListPage");
const UserDetails = page(() => import("@/features/users"), "UserDetailsPage");
const Roles = page(() => import("@/features/roles"), "RolesPermissionsPage");
/* Settings */
const ProfileSettings = page(() => import("@/features/settings"), "ProfileSettingsPage");
const AccountSettings = page(() => import("@/features/settings"), "AccountSettingsPage");
const GeneralSettings = page(() => import("@/features/settings"), "GeneralSettingsPage");
const NotificationSettings = page(() => import("@/features/settings"), "NotificationSettingsPage");
const SecuritySettings = page(() => import("@/features/settings"), "SecuritySettingsPage");
const AppearanceSettings = page(() => import("@/features/settings"), "AppearanceSettingsPage");
/* Auth */
const Login = page(() => import("@/features/auth"), "LoginPage");
const Register = page(() => import("@/features/auth"), "RegisterPage");
const ForgotPassword = page(() => import("@/features/auth"), "ForgotPasswordPage");
const ResetPassword = page(() => import("@/features/auth"), "ResetPasswordPage");
const VerifyEmail = page(() => import("@/features/auth"), "VerifyEmailPage");
const LockScreen = page(() => import("@/features/auth"), "LockScreenPage");
/* Utility */
const NotFound = page(() => import("@/features/utility"), "NotFoundPage");
const ServerError = page(() => import("@/features/utility"), "ServerErrorPage");
const Maintenance = page(() => import("@/features/utility"), "MaintenancePage");
const ComingSoon = page(() => import("@/features/utility"), "ComingSoonPage");
const EmptyStates = page(() => import("@/features/utility"), "EmptyStatesPage");
const Components = page(() => import("@/features/utility"), "ComponentsShowcasePage");

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <Navigate to="/dashboards/sales" replace /> },
      { path: "dashboards", element: <Navigate to="/dashboards/sales" replace /> },
      { path: "dashboards/sales", element: <SalesOverview /> },
      { path: "dashboards/analytics", element: <SalesAnalytics /> },
      { path: "dashboards/revenue", element: <RevenueDashboard /> },
      { path: "dashboards/activity", element: <ActivityDashboard /> },

      { path: "leads", element: <LeadList /> },
      { path: "leads/grid", element: <LeadGrid /> },
      { path: "leads/new", element: <LeadCreate /> },
      { path: "leads/import", element: <LeadImport /> },
      { path: "leads/:id", element: <LeadDetails /> },
      { path: "leads/:id/edit", element: <LeadEdit /> },

      { path: "contacts", element: <ContactList /> },
      { path: "contacts/grid", element: <ContactGrid /> },
      { path: "contacts/new", element: <ContactCreate /> },
      { path: "contacts/:id", element: <ContactDetails /> },
      { path: "contacts/:id/edit", element: <ContactEdit /> },

      { path: "companies", element: <CompanyList /> },
      { path: "companies/grid", element: <CompanyGrid /> },
      { path: "companies/new", element: <CompanyCreate /> },
      { path: "companies/:id", element: <CompanyDetails /> },
      { path: "companies/:id/edit", element: <CompanyEdit /> },

      { path: "customers", element: <CustomerList /> },
      { path: "customers/new", element: <CustomerCreate /> },
      { path: "customers/:id", element: <CustomerDetails /> },
      { path: "customers/:id/edit", element: <CustomerEdit /> },

      { path: "deals", element: <DealList /> },
      { path: "deals/new", element: <DealCreate /> },
      { path: "deals/:id", element: <DealDetails /> },
      { path: "deals/:id/edit", element: <DealEdit /> },

      { path: "pipeline", element: <PipelineBoard /> },
      { path: "pipeline/analytics", element: <PipelineAnalytics /> },
      { path: "pipeline/settings", element: <PipelineSettings /> },

      { path: "tasks", element: <TaskList /> },
      { path: "tasks/board", element: <TaskBoard /> },
      { path: "tasks/new", element: <TaskCreate /> },
      { path: "tasks/:id", element: <TaskDetails /> },

      { path: "activities", element: <ActivityTimelinePage /> },
      { path: "activities/list", element: <ActivityList /> },
      { path: "activities/:id", element: <ActivityDetails /> },

      { path: "calendar", element: <CalendarMonth /> },
      { path: "calendar/week", element: <CalendarWeek /> },
      { path: "calendar/day", element: <CalendarDay /> },
      { path: "calendar/meetings/:id", element: <MeetingDetails /> },

      { path: "products", element: <ProductList /> },
      { path: "products/new", element: <ProductCreate /> },
      { path: "products/:id", element: <ProductDetails /> },
      { path: "products/:id/edit", element: <ProductEdit /> },

      { path: "reports", element: <Navigate to="/reports/sales" replace /> },
      { path: "reports/sales", element: <SalesReport /> },
      { path: "reports/revenue", element: <RevenueReport /> },
      { path: "reports/leads", element: <LeadReport /> },
      { path: "reports/conversion", element: <ConversionReport /> },
      { path: "reports/performance", element: <PerformanceReport /> },

      { path: "team", element: <TeamMembers /> },
      { path: "team/:id", element: <MemberDetails /> },
      { path: "users", element: <UserList /> },
      { path: "users/:id", element: <UserDetails /> },
      { path: "roles", element: <Roles /> },

      {
        path: "settings",
        element: <SettingsLayout />,
        children: [
          { index: true, element: <Navigate to="/settings/profile" replace /> },
          { path: "profile", element: <ProfileSettings /> },
          { path: "account", element: <AccountSettings /> },
          { path: "general", element: <GeneralSettings /> },
          { path: "notifications", element: <NotificationSettings /> },
          { path: "security", element: <SecuritySettings /> },
          { path: "appearance", element: <AppearanceSettings /> },
        ],
      },

      { path: "utility/empty-states", element: <EmptyStates /> },
      { path: "components", element: <Components /> },
    ],
  },
  {
    path: "/auth",
    element: <AuthLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <Navigate to="/auth/login" replace /> },
      { path: "login", element: <Login /> },
      { path: "register", element: <Register /> },
      { path: "forgot-password", element: <ForgotPassword /> },
      { path: "reset-password", element: <ResetPassword /> },
      { path: "verify-email", element: <VerifyEmail /> },
    ],
  },
  {
    element: <BlankLayout />,
    errorElement: <RouteError />,
    children: [
      { path: "/auth/lock", element: <LockScreen /> },
      { path: "/utility/404", element: <NotFound /> },
      { path: "/utility/500", element: <ServerError /> },
      { path: "/utility/maintenance", element: <Maintenance /> },
      { path: "/utility/coming-soon", element: <ComingSoon /> },
      { path: "*", element: <NotFound /> },
    ],
  },
]);
