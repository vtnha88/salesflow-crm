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
import { RouteError } from "@/pages/utility/route-error";

/** Lazy-load a named page export (modules may also export helpers). */
const page = <T,>(loader: () => Promise<T>, name: keyof T & string) =>
  lazy(() => loader().then((m) => ({ default: m[name] as unknown as React.ComponentType })));

/* Dashboards */
const SalesOverview = page(() => import("@/pages/dashboards/sales-overview"), "SalesOverviewPage");
const SalesAnalytics = page(() => import("@/pages/dashboards/sales-analytics"), "SalesAnalyticsPage");
const RevenueDashboard = page(() => import("@/pages/dashboards/revenue-dashboard"), "RevenueDashboardPage");
const ActivityDashboard = page(() => import("@/pages/dashboards/activity-dashboard"), "ActivityDashboardPage");
/* Leads */
const LeadList = page(() => import("@/pages/leads/lead-list"), "LeadListPage");
const LeadGrid = page(() => import("@/pages/leads/lead-grid"), "LeadGridPage");
const LeadDetails = page(() => import("@/pages/leads/lead-details"), "LeadDetailsPage");
const LeadCreate = page(() => import("@/pages/leads/lead-form-page"), "LeadCreatePage");
const LeadEdit = page(() => import("@/pages/leads/lead-form-page"), "LeadEditPage");
const LeadImport = page(() => import("@/pages/leads/lead-import"), "LeadImportPage");
/* Contacts */
const ContactList = page(() => import("@/pages/contacts/contact-list"), "ContactListPage");
const ContactGrid = page(() => import("@/pages/contacts/contact-grid"), "ContactGridPage");
const ContactDetails = page(() => import("@/pages/contacts/contact-details"), "ContactDetailsPage");
const ContactCreate = page(() => import("@/pages/contacts/contact-form-page"), "ContactCreatePage");
const ContactEdit = page(() => import("@/pages/contacts/contact-form-page"), "ContactEditPage");
/* Companies */
const CompanyList = page(() => import("@/pages/companies/company-list"), "CompanyListPage");
const CompanyGrid = page(() => import("@/pages/companies/company-grid"), "CompanyGridPage");
const CompanyDetails = page(() => import("@/pages/companies/company-details"), "CompanyDetailsPage");
const CompanyCreate = page(() => import("@/pages/companies/company-form-page"), "CompanyCreatePage");
const CompanyEdit = page(() => import("@/pages/companies/company-form-page"), "CompanyEditPage");
/* Customers */
const CustomerList = page(() => import("@/pages/customers/customer-list"), "CustomerListPage");
const CustomerDetails = page(() => import("@/pages/customers/customer-details"), "CustomerDetailsPage");
const CustomerCreate = page(() => import("@/pages/customers/customer-form-page"), "CustomerCreatePage");
const CustomerEdit = page(() => import("@/pages/customers/customer-form-page"), "CustomerEditPage");
/* Deals & pipeline */
const DealList = page(() => import("@/pages/deals/deal-list"), "DealListPage");
const DealDetails = page(() => import("@/pages/deals/deal-details"), "DealDetailsPage");
const DealCreate = page(() => import("@/pages/deals/deal-form-page"), "DealCreatePage");
const DealEdit = page(() => import("@/pages/deals/deal-form-page"), "DealEditPage");
const PipelineBoard = page(() => import("@/pages/pipeline/pipeline-board"), "PipelineBoardPage");
const PipelineAnalytics = page(() => import("@/pages/pipeline/pipeline-analytics"), "PipelineAnalyticsPage");
const PipelineSettings = page(() => import("@/pages/pipeline/pipeline-settings"), "PipelineSettingsPage");
/* Tasks & activities */
const TaskList = page(() => import("@/pages/tasks/task-list"), "TaskListPage");
const TaskBoard = page(() => import("@/pages/tasks/task-board"), "TaskBoardPage");
const TaskDetails = page(() => import("@/pages/tasks/task-details"), "TaskDetailsPage");
const TaskCreate = page(() => import("@/pages/tasks/task-create"), "TaskCreatePage");
const ActivityTimelinePage = page(() => import("@/pages/activities/activity-timeline"), "ActivityTimelinePage");
const ActivityList = page(() => import("@/pages/activities/activity-list"), "ActivityListPage");
const ActivityDetails = page(() => import("@/pages/activities/activity-details"), "ActivityDetailsPage");
/* Calendar */
const CalendarMonth = page(() => import("@/pages/calendar/calendar-pages"), "CalendarMonthPage");
const CalendarWeek = page(() => import("@/pages/calendar/calendar-pages"), "CalendarWeekPage");
const CalendarDay = page(() => import("@/pages/calendar/calendar-pages"), "CalendarDayPage");
const MeetingDetails = page(() => import("@/pages/calendar/meeting-details"), "MeetingDetailsPage");
/* Products */
const ProductList = page(() => import("@/pages/products/product-list"), "ProductListPage");
const ProductDetails = page(() => import("@/pages/products/product-details"), "ProductDetailsPage");
const ProductCreate = page(() => import("@/pages/products/product-form-page"), "ProductCreatePage");
const ProductEdit = page(() => import("@/pages/products/product-form-page"), "ProductEditPage");
/* Reports */
const SalesReport = page(() => import("@/pages/reports/report-pages"), "SalesReportPage");
const RevenueReport = page(() => import("@/pages/reports/report-pages"), "RevenueReportPage");
const LeadReport = page(() => import("@/pages/reports/report-pages"), "LeadReportPage");
const ConversionReport = page(() => import("@/pages/reports/report-pages"), "ConversionReportPage");
const PerformanceReport = page(() => import("@/pages/reports/report-pages"), "PerformanceReportPage");
/* Team, users, roles */
const TeamMembers = page(() => import("@/pages/team/team-members"), "TeamMembersPage");
const MemberDetails = page(() => import("@/pages/team/member-details"), "MemberDetailsPage");
const UserList = page(() => import("@/pages/users/user-list"), "UserListPage");
const UserDetails = page(() => import("@/pages/users/user-details"), "UserDetailsPage");
const Roles = page(() => import("@/pages/roles/roles-permissions"), "RolesPermissionsPage");
/* Settings */
const ProfileSettings = page(() => import("@/pages/settings/profile-settings"), "ProfileSettingsPage");
const AccountSettings = page(() => import("@/pages/settings/account-settings"), "AccountSettingsPage");
const GeneralSettings = page(() => import("@/pages/settings/general-settings"), "GeneralSettingsPage");
const NotificationSettings = page(() => import("@/pages/settings/notification-settings"), "NotificationSettingsPage");
const SecuritySettings = page(() => import("@/pages/settings/security-settings"), "SecuritySettingsPage");
const AppearanceSettings = page(() => import("@/pages/settings/appearance-settings"), "AppearanceSettingsPage");
/* Auth */
const Login = page(() => import("@/pages/auth/login"), "LoginPage");
const Register = page(() => import("@/pages/auth/register"), "RegisterPage");
const ForgotPassword = page(() => import("@/pages/auth/forgot-password"), "ForgotPasswordPage");
const ResetPassword = page(() => import("@/pages/auth/reset-password"), "ResetPasswordPage");
const VerifyEmail = page(() => import("@/pages/auth/verify-email"), "VerifyEmailPage");
const LockScreen = page(() => import("@/pages/auth/lock-screen"), "LockScreenPage");
/* Utility */
const NotFound = page(() => import("@/pages/utility/error-pages"), "NotFoundPage");
const ServerError = page(() => import("@/pages/utility/error-pages"), "ServerErrorPage");
const Maintenance = page(() => import("@/pages/utility/status-pages"), "MaintenancePage");
const ComingSoon = page(() => import("@/pages/utility/status-pages"), "ComingSoonPage");
const EmptyStates = page(() => import("@/pages/utility/empty-states"), "EmptyStatesPage");
const Components = page(() => import("@/pages/utility/components-showcase"), "ComponentsShowcasePage");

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
