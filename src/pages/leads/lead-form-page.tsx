import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Card } from "@/shared/components/ui/card";
import { RecordNotFound } from "@/shared/components/crm/record-helpers";
import { useRecord } from "@/shared/hooks/use-data";
import { leadService } from '@/shared/services';
import { CURRENT_USER_ID } from '@/shared/mocks';
import { LeadForm } from "./lead-form";

export function LeadCreatePage() {
  const navigate = useNavigate();
  return (
    <>
      <PageHeader title="Create lead" description="Add a new prospect to your pipeline." breadcrumbs={[{ label: "Leads", href: "/leads" }, { label: "Create" }]} />
      <Card className="p-5 sm:p-8">
        <LeadForm
          submitLabel="Create lead"
          onSubmit={async (v) => {
            const lead = await leadService.create({
              ...v,
              ownerId: v.ownerId || CURRENT_USER_ID,
              lastActivityAt: new Date().toISOString(),
              avatarHue: Math.floor(Math.random() * 360),
            });
            toast.success("Lead created", { description: lead.name });
            navigate(`/leads/${lead.id}`);
          }}
        />
      </Card>
    </>
  );
}

export function LeadEditPage() {
  const { id } = useParams();
  const lead = useRecord("leads", id);
  const navigate = useNavigate();
  if (!lead) return <RecordNotFound entity="Lead" backHref="/leads" />;
  return (
    <>
      <PageHeader
        title={`Edit ${lead.name}`}
        description="Update lead details and qualification."
        breadcrumbs={[{ label: "Leads", href: "/leads" }, { label: lead.name, href: `/leads/${lead.id}` }, { label: "Edit" }]}
      />
      <Card className="p-5 sm:p-8">
        <LeadForm
          initial={lead}
          submitLabel="Save changes"
          onSubmit={async (v) => {
            await leadService.update(lead.id, v);
            toast.success("Lead updated");
            navigate(`/leads/${lead.id}`);
          }}
        />
      </Card>
    </>
  );
}
