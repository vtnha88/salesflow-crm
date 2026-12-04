import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Select } from "@/shared/components/ui/select";
import { FormField } from "@/shared/components/forms/form-field";
import { useCollection } from "@/shared/hooks/use-data";
import { userService } from '@/shared/services';
import type { User, UserRole } from "@/shared/types";

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.email("Enter a valid work email"),
  title: z.string().min(2, "Job title is required"),
  roleId: z.string().min(1),
  team: z.enum(["Enterprise", "Mid-Market", "SMB", "Customer Success", "Operations"]),
});
type Values = z.infer<typeof schema>;

const ROLE_KEY: Record<string, UserRole> = { "role-admin": "admin", "role-manager": "manager", "role-rep": "sales_rep", "role-sdr": "sdr", "role-support": "support" };

/** Invite a teammate – creates a user with status "invited". */
export function InviteMemberDialog({ trigger }: { trigger?: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const roles = useCollection("roles");
  const { control, handleSubmit, reset, formState } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", title: "Account Executive", roleId: "role-rep", team: "Mid-Market" },
  });
  const submit = handleSubmit(async (v) => {
    const user: Omit<User, "id" | "createdAt"> = {
      ...v,
      role: ROLE_KEY[v.roleId] ?? "sales_rep",
      phone: "",
      status: "invited",
      location: "—",
      timezone: "UTC",
      avatarHue: Math.floor(Math.random() * 360),
      quota: 0,
      closedRevenue: 0,
      dealsWon: 0,
      lastActiveAt: new Date().toISOString(),
      bio: "",
    };
    await userService.create(user);
    toast.success(`Invitation sent to ${v.email}`);
    reset();
    setOpen(false);
  });
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger ?? <Button size="sm"><UserPlus /> Invite member</Button>}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite a team member</DialogTitle>
          <DialogDescription>They'll receive an email to join your workspace.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField control={control} name="name" label="Full name" required render={(f, inv) => <Input {...f} aria-invalid={inv} />} />
            <FormField control={control} name="email" label="Work email" required render={(f, inv) => <Input {...f} type="email" aria-invalid={inv} />} />
            <FormField control={control} name="title" label="Job title" required render={(f, inv) => <Input {...f} aria-invalid={inv} />} />
            <FormField control={control} name="team" label="Team" render={(f) => <Select value={f.value} onValueChange={f.onChange} options={["Enterprise", "Mid-Market", "SMB", "Customer Success", "Operations"].map((t) => ({ value: t, label: t }))} />} />
          </div>
          <FormField control={control} name="roleId" label="Role" render={(f) => <Select value={f.value} onValueChange={f.onChange} options={roles.map((r) => ({ value: r.id, label: r.name }))} />} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" loading={formState.isSubmitting}>Send invite</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
