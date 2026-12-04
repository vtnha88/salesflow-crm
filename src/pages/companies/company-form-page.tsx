import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Card } from "@/shared/components/ui/card";
import { RecordNotFound } from "@/shared/components/crm/record-helpers";
import { useRecord } from "@/shared/hooks/use-data";
import { companyService } from '@/shared/services';
import { CompanyForm } from "./company-form";

export function CompanyCreatePage() {
  const navigate = useNavigate();
  return (
    <>
      <PageHeader title="Create company" description="Add a new account." breadcrumbs={[{ label: "Companies", href: "/companies" }, { label: "Create" }]} />
      <Card className="p-5 sm:p-8">
        <CompanyForm
          submitLabel="Create company"
          onSubmit={async (v) => {
            const c = await companyService.create({ ...v, hue: Math.floor(Math.random() * 360) });
            toast.success("Company created");
            navigate(`/companies/${c.id}`);
          }}
        />
      </Card>
    </>
  );
}

export function CompanyEditPage() {
  const { id } = useParams();
  const company = useRecord("companies", id);
  const navigate = useNavigate();
  if (!company) return <RecordNotFound entity="Company" backHref="/companies" />;
  return (
    <>
      <PageHeader title={`Edit ${company.name}`} breadcrumbs={[{ label: "Companies", href: "/companies" }, { label: company.name, href: `/companies/${company.id}` }, { label: "Edit" }]} />
      <Card className="p-5 sm:p-8">
        <CompanyForm
          initial={company}
          submitLabel="Save changes"
          onSubmit={async (v) => {
            await companyService.update(company.id, v);
            toast.success("Company updated");
            navigate(`/companies/${company.id}`);
          }}
        />
      </Card>
    </>
  );
}
