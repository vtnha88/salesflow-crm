import type { BillingCycle, Product, ProductStatus } from "@/shared/types";
import { createRng, daysAgo } from "./_seed";

const rng = createRng(1001);

const CATALOG: Array<[string, string, BillingCycle, number]> = [
  ["SalesFlow Starter", "Subscription", "monthly", 29],
  ["SalesFlow Growth", "Subscription", "monthly", 79],
  ["SalesFlow Business", "Subscription", "monthly", 149],
  ["SalesFlow Enterprise", "Subscription", "yearly", 2400],
  ["Forecasting Add-on", "Add-on", "monthly", 25],
  ["Revenue Intelligence", "Add-on", "monthly", 45],
  ["Email Sequences", "Add-on", "monthly", 19],
  ["Advanced Reporting", "Add-on", "monthly", 35],
  ["Data Enrichment Credits", "Usage", "one_time", 199],
  ["API Access – Pro", "Add-on", "yearly", 1200],
  ["Onboarding – Standard", "Services", "one_time", 1500],
  ["Onboarding – Premium", "Services", "one_time", 4500],
  ["Data Migration", "Services", "one_time", 2800],
  ["Sales Playbook Workshop", "Services", "one_time", 3200],
  ["Custom Integration", "Services", "one_time", 6500],
  ["Premium Support", "Support", "yearly", 3600],
  ["Dedicated CSM", "Support", "yearly", 9600],
  ["24/7 Phone Support", "Support", "yearly", 4800],
  ["SSO & SCIM", "Security", "yearly", 1800],
  ["Audit Log Retention", "Security", "yearly", 900],
  ["Sandbox Environment", "Platform", "yearly", 2400],
  ["Extra Storage 100GB", "Usage", "monthly", 15],
  ["Call Recording", "Add-on", "monthly", 22],
  ["WhatsApp Channel", "Add-on", "monthly", 18],
  ["Zalo OA Connector", "Add-on", "monthly", 18],
  ["Territory Management", "Add-on", "monthly", 30],
  ["CPQ Module", "Add-on", "monthly", 55],
  ["E-signature Bundle", "Usage", "one_time", 99],
  ["Training Seat Pack", "Services", "one_time", 750],
  ["Legacy CRM Connector", "Platform", "yearly", 1200],
];

export const productsSeed: Product[] = CATALOG.map(([name, category, billing, price], i) => {
  const status: ProductStatus = i === 29 ? "archived" : i === 26 || i === 24 ? "draft" : "active";
  const unitsSold = status === "draft" ? 0 : rng.int(12, 900);
  return {
    id: `pr-${i + 1}`,
    name,
    sku: `SF-${category.slice(0, 3).toUpperCase()}-${String(i + 1).padStart(3, "0")}`,
    category,
    price,
    cost: Math.round(price * (0.18 + rng.next() * 0.3)),
    billing,
    status,
    description: `${name} helps revenue teams move faster with less manual work. Includes setup guidance and standard SLA.`,
    unitsSold,
    revenue: unitsSold * price,
    features: ["Unlimited pipelines", "Role-based access", "Usage analytics", "Email support"].slice(0, rng.int(2, 4)),
    hue: (i * 23 + 200) % 360,
    createdAt: daysAgo(rng.int(30, 600)),
  };
});
