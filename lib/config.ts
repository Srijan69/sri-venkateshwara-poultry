// lib/config.ts
// ---------------------------------------------------------------------------
// Public, non-secret configuration — committed intentionally so the Vercel
// build is self-contained (no env vars to wire up).
//
// The Supabase URL + publishable (anon) key below are SAFE to expose:
// they are the public API surface of the project, protected by Row Level
// Security. RLS allows the anon role to INSERT bookings only — never to read
// anyone's data. The service-role / secret key is NEVER placed in this repo.
// ---------------------------------------------------------------------------

export const SITE = {
  name: "Sri Venkateshwara Poultry Farm",
  shortName: "SV Poultry",
  tagline: "Laid this morning. On your table today.",
  description:
    "Farm-fresh eggs from Sri Venkateshwara Poultry Farm — white, country/nati and organic. Book a tray online and taste the difference of same-day local eggs.",
  // Updated to the real deployment URL once Vercel assigns it.
  url: "https://sri-venkateshwara-poultry.vercel.app",
} as const;

export const FARM = {
  name: "Sri Venkateshwara Poultry Farm",
  phoneDisplay: "+91 98765 43210",
  phoneHref: "tel:+919876543210",
  whatsappHref: "https://wa.me/919876543210",
  email: "orders@svpoultry.farm",
  addressLines: [
    "Survey No. 42, Village Main Road",
    "Chikkaballapur, Karnataka 562101",
  ],
  hours: "Open daily · 6:00 AM – 7:00 PM",
  established: 2009,
} as const;

// Public Supabase credentials (see note above — safe to commit).
export const SUPABASE = {
  url: "https://jbsiwmgmzwkhjsqxiubz.supabase.co",
  anonKey: "sb_publishable_kShp41yUmockMcpKFZE2CQ_3PGNdtD7",
} as const;
