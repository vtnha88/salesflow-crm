import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Camera, Trash2 } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/shared/components/ui/button";
import { Input, Textarea } from "@/shared/components/ui/input";
import { Select } from "@/shared/components/ui/select";
import { FormField } from "@/shared/components/forms/form-field";
import { PhoneInput } from "@/shared/components/forms/inputs";
import { EntityAvatar } from "@/shared/components/crm/entity-avatar";
import { FadeIn } from "@/shared/components/motion";
import { useCurrentUser } from "@/shared/hooks/use-data";
import { userService } from '@/shared/services';
import { SettingsCard } from "./settings-card";

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.email("Enter a valid email"),
  phone: z.string(),
  title: z.string().min(2, "Job title is required"),
  location: z.string(),
  timezone: z.string(),
  bio: z.string().max(280, "Max 280 characters"),
});
type Values = z.infer<typeof schema>;

const TIMEZONES = ["ICT", "SGT", "JST", "IST", "CET", "GMT", "EST", "PST"].map((t) => ({ value: t, label: t }));

export function ProfileSettingsPage() {
  const me = useCurrentUser();
  const fileRef = useRef<HTMLInputElement>(null);
  const { control, handleSubmit, formState, watch } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: me.name, email: me.email, phone: me.phone, title: me.title, location: me.location, timezone: me.timezone, bio: me.bio },
  });
  const bio = watch("bio");
  const submit = handleSubmit(async (v) => {
    await userService.update(me.id, v);
    toast.success("Profile updated");
  });

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      <FadeIn delay={0.1} duration={0.5}>
        <SettingsCard title="Photo" description="Shown on your profile, comments and assignments.">
          <div className="flex items-center gap-5">
            <EntityAvatar name={me.name} hue={me.avatarHue} size="2xl" />
            <div className="flex flex-wrap gap-2">
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && toast.success(`${e.target.files[0].name} uploaded`)} />
              <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}><Camera /> Upload photo</Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => toast.info("Photo removed")}><Trash2 /> Remove</Button>
              <p className="w-full text-xs text-muted-foreground">JPG, PNG or GIF. Max 2 MB.</p>
            </div>
          </div>
        </SettingsCard>
      </FadeIn>

      <FadeIn delay={0.2} duration={0.5}>
        <SettingsCard
          title="Personal information"
          description="Update your name and contact details."
          footer={<Button type="submit" size="sm" loading={formState.isSubmitting}>Save changes</Button>}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField control={control} name="name" label="Full name" required render={(f, inv) => <Input {...f} aria-invalid={inv} />} />
            <FormField control={control} name="title" label="Job title" required render={(f, inv) => <Input {...f} aria-invalid={inv} />} />
            <FormField control={control} name="email" label="Email" required render={(f, inv) => <Input {...f} type="email" aria-invalid={inv} />} />
            <FormField control={control} name="phone" label="Phone" render={(f) => <PhoneInput value={f.value} onChange={f.onChange} />} />
            <FormField control={control} name="location" label="Location" render={(f) => <Input {...f} />} />
            <FormField control={control} name="timezone" label="Timezone" render={(f) => <Select value={f.value} onValueChange={f.onChange} options={TIMEZONES} />} />
            <FormField control={control} name="bio" label="Bio" hint={`${bio?.length ?? 0}/280`} className="sm:col-span-2" render={(f, inv) => <Textarea {...f} aria-invalid={inv} rows={3} />} />
          </div>
        </SettingsCard>
      </FadeIn>
    </form>
  );
}
