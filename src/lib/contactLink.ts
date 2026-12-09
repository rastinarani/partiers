/** Turns a phone number or email someone typed into a tap-to-contact link. */
export function contactHref(contact: string): string | null {
  const value = contact.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return `mailto:${value}`;
  const digits = value.replace(/[^\d+]/g, "");
  if (/^\+?\d{7,15}$/.test(digits) && /^[\d\s().+-]+$/.test(value)) return `tel:${digits}`;
  return null;
}
