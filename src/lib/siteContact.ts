// How families can reach Nikki and Manna directly. Safe to import anywhere.

/** Owner confirmed this spelling on 2026-12-16. */
export const SITE_EMAIL = "nikkitheawesome@gmail.com";

/** Shown as a click-to-call link next to the booking form and in the footer. Set to null to hide. */
export const SITE_PHONE: string | null = "778 580 8235";

/** How soon families hear back, used in plain sentences ("We'll reply within a day"). */
export const REPLY_TIME = "within a day";

export interface ContactLink {
  kind: "phone" | "email";
  label: string;
  href: string;
}

export function contactLinks(phone: string | null = SITE_PHONE, email: string = SITE_EMAIL): ContactLink[] {
  const links: ContactLink[] = [];
  if (phone) links.push({ kind: "phone", label: phone, href: `tel:${phone.replace(/[^\d+]/g, "")}` });
  links.push({ kind: "email", label: email, href: `mailto:${email}` });
  return links;
}
