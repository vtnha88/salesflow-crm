/** Global product configuration. Edit to rebrand the template. */
export const APP_CONFIG = {
  name: "SalesFlow",
  tagline: "CRM",
  version: "1.0.0",
  locale: "en-US",
  currency: "USD",
  supportEmail: "support@example.com",
  /** Simulated network latency for mock services (ms). Set to 0 to disable. */
  mockLatency: 250,
  /** localStorage key prefix used by the demo persistence layer. */
  storagePrefix: "salesflow",
} as const;

export const PAGE_SIZE_OPTIONS = [10, 20, 30, 50] as const;
