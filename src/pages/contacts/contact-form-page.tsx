import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { PageHeader } from "@/components/navigation/page-header";
import { Card } from "@/components/ui/card";
import { RecordNotFound } from "@/components/crm/record-helpers";
import { useRecord } from "@/hooks/use-data";
import { contactService } from "@/services";
import { contactName } from "@/mocks";
import { ContactForm } from "./contact-form";

export function ContactCreatePage() {
  const navigate = useNavigate();
  return (
    <>
      <PageHeader title="Create contact" description="Add a person to your CRM." breadcrumbs={[{ label: "Contacts", href: "/contacts" }, { label: "Create" }]} />
      <Card className="p-5 sm:p-8">
        <ContactForm
          submitLabel="Create contact"
          onSubmit={async (v) => {
            const c = await contactService.create({ ...v, lastContactedAt: new Date().toISOString(), avatarHue: Math.floor(Math.random() * 360) });
            toast.success("Contact created");
            navigate(`/contacts/${c.id}`);
          }}
        />
      </Card>
    </>
  );
}

export function ContactEditPage() {
  const { id } = useParams();
  const contact = useRecord("contacts", id);
  const navigate = useNavigate();
  if (!contact) return <RecordNotFound entity="Contact" backHref="/contacts" />;
  const name = contactName(contact);
  return (
    <>
      <PageHeader title={`Edit ${name}`} breadcrumbs={[{ label: "Contacts", href: "/contacts" }, { label: name, href: `/contacts/${contact.id}` }, { label: "Edit" }]} />
      <Card className="p-5 sm:p-8">
        <ContactForm
          initial={contact}
          submitLabel="Save changes"
          onSubmit={async (v) => {
            await contactService.update(contact.id, v);
            toast.success("Contact updated");
            navigate(`/contacts/${contact.id}`);
          }}
        />
      </Card>
    </>
  );
}
