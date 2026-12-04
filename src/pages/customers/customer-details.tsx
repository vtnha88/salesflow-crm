import { Link, useParams } from "react-router-dom";
import { CalendarClock, CreditCard, FileText, Mail, Pencil, Phone, Trash2, Users } from "lucide-react";
import { differenceInDays, format, parseISO, subMonths } from "date-fns";
import { toast } from "sonner";
import { DetailCrumbs } from "@/shared/components/navigation/page-header";
import { Card, CardHeader } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Progress } from "@/shared/components/ui/primitives";
import { Alert } from "@/shared/components/ui/feedback";
import { CompanyLogo, EntityAvatar } from "@/shared/components/crm/entity-avatar";
import { ContactInfoCard, DetailList } from "@/shared/components/crm/crm-widgets";
import { StatusBadge } from "@/shared/components/crm/badges";
import { RecordNotFound, useDeleteRecords } from "@/shared/components/crm/record-helpers";
import { AreaChart, ProgressRing } from "@/shared/components/charts/charts";
import { ChartCard } from "@/shared/components/charts/chart-card";
import { useLookup, useRecord } from "@/shared/hooks/use-data";
import { customerService } from '@/shared/services';
import { contactName } from '@/shared/mocks';
import { formatCurrency, formatDate } from "@/shared/utils/format";

export function CustomerDetailsPage() {
  const { id } = useParams();
  const customer = useRecord("customers", id);
  const companies = useLookup("companies");
  const contacts = useLookup("contacts");
  const users = useLookup("users");
  const remove = useDeleteRecords({ entity: "Customer", remove: (ids) => customerService.remove(ids), redirectTo: "/customers" });
  if (!customer) return <RecordNotFound entity="Customer" backHref="/customers" />;

  const company = companies.get(customer.companyId);
  const contact = contacts.get(customer.contactId);
  const csm = users.get(customer.ownerId);
  const daysToRenewal = differenceInDays(parseISO(customer.renewalDate), new Date());
  const usage = Array.from({ length: 12 }, (_, i) => ({
    month: format(subMonths(new Date(), 11 - i), "MMM"),
    activeUsers: Math.round(customer.seats * (0.55 + (i / 11) * 0.35 + ((i * 13) % 7) / 100)),
    seats: customer.seats,
  }));
  const invoices = Array.from({ length: 5 }, (_, i) => ({
    id: `INV-${2400 + i * 7}`,
    date: subMonths(new Date(), i).toISOString(),
    amount: customer.mrr,
    status: i === 0 && customer.status === "at_risk" ? "overdue" : "paid",
  }));
  const healthColor = customer.healthScore >= 70 ? "var(--success)" : customer.healthScore >= 45 ? "var(--warning)" : "var(--danger)";

  return (
    <>
      <DetailCrumbs title={customer.name} items={[{ label: "Customers", href: "/customers" }, { label: customer.name }]} />

      <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <CompanyLogo name={customer.name} hue={company?.hue ?? customer.avatarHue} size="xl" className="rounded-xl" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-page-title">{customer.name}</h1>
              <StatusBadge kind="customer" value={customer.status} />
              <Badge variant="outline">{customer.plan}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">Customer since {formatDate(customer.customerSince, "MMMM yyyy")} · {customer.country}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" asChild><a href={`mailto:${customer.email}`}><Mail /> Email</a></Button>
          <Button variant="outline" size="sm" asChild><Link to={`/customers/${customer.id}/edit`}><Pencil /> Edit</Link></Button>
          <Button variant="outline" size="sm" className="text-danger" onClick={() => remove([customer.id], customer.name)} aria-label="Delete customer"><Trash2 /></Button>
          <Button size="sm" onClick={() => toast.success("QBR scheduled", { description: "Invitation sent to " + (contact ? contactName(contact) : customer.email) })}>
            <CalendarClock /> Schedule QBR
          </Button>
        </div>
      </div>

      {customer.status === "at_risk" && (
        <Alert variant="warning" className="mb-4" title="This account is at risk">
          Usage dropped over the last 30 days and one invoice is overdue. Reach out to the primary contact before renewal.
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
        <Card className="flex items-center gap-4 p-5 lg:col-span-1">
          <ProgressRing value={customer.healthScore} size={84} stroke={8} label={customer.healthScore} color={healthColor} />
          <div>
            <p className="text-sm font-semibold">Health score</p>
            <p className="text-xs text-muted-foreground">Usage, support & billing</p>
          </div>
        </Card>
        <Card className="p-5"><p className="text-xs text-muted-foreground">Monthly recurring revenue</p><p className="text-metric mt-1">{formatCurrency(customer.mrr)}</p><p className="text-xs text-muted-foreground">{formatCurrency(customer.mrr * 12, { compact: true })} ARR</p></Card>
        <Card className="p-5"><p className="text-xs text-muted-foreground">Lifetime value</p><p className="text-metric mt-1">{formatCurrency(customer.lifetimeValue, { compact: true })}</p><p className="text-xs text-muted-foreground">{customer.seats} seats</p></Card>
        <Card className="p-5">
          <p className="text-xs text-muted-foreground">Renewal</p>
          <p className="text-metric mt-1">{daysToRenewal} days</p>
          <Progress value={100 - Math.min(100, (daysToRenewal / 365) * 100)} className="mt-2" indicatorClassName={daysToRenewal < 30 ? "bg-warning" : undefined} />
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-4">
          <ChartCard title="Product adoption" description="Monthly active users vs. purchased seats" data={usage}>
            <AreaChart
              data={usage}
              xKey="month"
              height={240}
              series={[{ key: "activeUsers", label: "Active users" }, { key: "seats", label: "Seats", color: "var(--muted-foreground)", dashed: true }]}
            />
          </ChartCard>
          <Card>
            <CardHeader title="Billing history" description="Invoices for this subscription" />
            <div className="relative overflow-x-auto p-2 pt-3">
              <table className="w-full text-sm">
                <thead className="text-left text-xs text-muted-foreground">
                  <tr><th className="px-3 py-2 font-medium">Invoice</th><th className="px-3 py-2 font-medium">Date</th><th className="px-3 py-2 font-medium">Status</th><th className="px-3 py-2 text-right font-medium">Amount</th><th className="px-3 py-2" /></tr>
                </thead>
                <tbody>
                  {invoices.map((inv) => (
                    <tr key={inv.id} className="border-t">
                      <td className="px-3 py-2.5 font-medium">{inv.id}</td>
                      <td className="px-3 py-2.5 text-muted-foreground">{formatDate(inv.date)}</td>
                      <td className="px-3 py-2.5"><Badge variant={inv.status === "paid" ? "success" : "danger"} dot>{inv.status === "paid" ? "Paid" : "Overdue"}</Badge></td>
                      <td className="px-3 py-2.5 text-right font-semibold tabular">{formatCurrency(inv.amount)}</td>
                      <td className="px-3 py-2.5 text-right">
                        <Button variant="ghost" size="xs" onClick={() => toast.success(`${inv.id}.pdf downloaded`)}><FileText /> PDF</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Subscription" action={<CreditCard className="size-4 text-muted-foreground" />} />
            <div className="p-5 pt-4">
              <DetailList
                items={[
                  { label: "Plan", value: customer.plan },
                  { label: "Seats", value: customer.seats },
                  { label: "Billing", value: "Annual, invoiced monthly" },
                  { label: "Renewal date", value: formatDate(customer.renewalDate) },
                ]}
              />
            </div>
          </Card>
          {contact && (
            <ContactInfoCard
              title="Primary contact"
              action={<Link to={`/contacts/${contact.id}`} className="text-xs text-primary hover:underline">View</Link>}
              items={[
                { icon: <Users />, label: "Name", value: contactName(contact) },
                { icon: <Mail />, label: "Email", value: contact.email, href: `mailto:${contact.email}` },
                { icon: <Phone />, label: "Phone", value: contact.phone, href: `tel:${contact.phone}` },
              ]}
            />
          )}
          {csm && (
            <Card className="flex items-center gap-3 p-5">
              <EntityAvatar name={csm.name} hue={csm.avatarHue} size="lg" />
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Customer success manager</p>
                <p className="truncate text-sm font-medium">{csm.name}</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
