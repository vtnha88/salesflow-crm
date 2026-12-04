import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Card } from "@/shared/components/ui/card";
import { RecordNotFound } from "@/shared/components/crm/record-helpers";
import { useRecord } from "@/shared/hooks/use-data";
import { customerService } from '@/shared/services';
import { CustomerForm } from "./customer-form";

export function CustomerCreatePage() {
  const navigate = useNavigate();
  return (
    <>
      <PageHeader title="Create customer" description="Set up a new paying account." breadcrumbs={[{ label: "Customers", href: "/customers" }, { label: "Create" }]} />
      <Card className="p-5 sm:p-8">
        <CustomerForm
          submitLabel="Create customer"
          onSubmit={async (v) => {
            const c = await customerService.create({ ...v, lifetimeValue: v.mrr, avatarHue: Math.floor(Math.random() * 360) });
            toast.success("Customer created");
            navigate(`/customers/${c.id}`);
          }}
        />
      </Card>
    </>
  );
}

export function CustomerEditPage() {
  const { id } = useParams();
  const customer = useRecord("customers", id);
  const navigate = useNavigate();
  if (!customer) return <RecordNotFound entity="Customer" backHref="/customers" />;
  return (
    <>
      <PageHeader title={`Edit ${customer.name}`} breadcrumbs={[{ label: "Customers", href: "/customers" }, { label: customer.name, href: `/customers/${customer.id}` }, { label: "Edit" }]} />
      <Card className="p-5 sm:p-8">
        <CustomerForm
          initial={customer}
          submitLabel="Save changes"
          onSubmit={async (v) => {
            await customerService.update(customer.id, v);
            toast.success("Customer updated");
            navigate(`/customers/${customer.id}`);
          }}
        />
      </Card>
    </>
  );
}
