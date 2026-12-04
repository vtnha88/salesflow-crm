import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Card } from "@/shared/components/ui/card";
import { RecordNotFound } from "@/shared/components/crm/record-helpers";
import { useRecord } from "@/shared/hooks/use-data";
import { dealService } from '@/shared/services';
import { DealForm, type DealFormValues } from "./deal-form";

const statusFor = (v: DealFormValues) => (v.stageId === "st-won" ? "won" : v.stageId === "st-lost" ? "lost" : "open") as "won" | "lost" | "open";

export function DealCreatePage() {
  const navigate = useNavigate();
  return (
    <>
      <PageHeader title="Create deal" description="Open a new opportunity." breadcrumbs={[{ label: "Deals", href: "/deals" }, { label: "Create" }]} />
      <Card className="p-5 sm:p-8">
        <DealForm
          submitLabel="Create deal"
          onSubmit={async (v) => {
            const d = await dealService.create({ ...v, status: statusFor(v) });
            toast.success("Deal created");
            navigate(`/deals/${d.id}`);
          }}
        />
      </Card>
    </>
  );
}

export function DealEditPage() {
  const { id } = useParams();
  const deal = useRecord("deals", id);
  const navigate = useNavigate();
  if (!deal) return <RecordNotFound entity="Deal" backHref="/deals" />;
  return (
    <>
      <PageHeader title="Edit deal" description={deal.title} breadcrumbs={[{ label: "Deals", href: "/deals" }, { label: deal.title, href: `/deals/${deal.id}` }, { label: "Edit" }]} />
      <Card className="p-5 sm:p-8">
        <DealForm
          initial={deal}
          submitLabel="Save changes"
          onSubmit={async (v) => {
            await dealService.update(deal.id, { ...v, status: statusFor(v) });
            toast.success("Deal updated");
            navigate(`/deals/${deal.id}`);
          }}
        />
      </Card>
    </>
  );
}
