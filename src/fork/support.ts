/**
 * Support contacts for the fork.
 *
 * The numbers are the operator's own; the app only ever builds a `tel:` or a `wa.me` link from
 * them, so nothing here needs a backend. `wa.me` wants the international form without a plus,
 * `tel:` wants the same digits with it.
 */

export interface SupportContact {
  /** Shown to the user exactly as the operator writes it. */
  local: string;
  /** E.164 form, used for the links. */
  international: string;
}

export const SUPPORT_CONTACTS: readonly SupportContact[] = [
  { local: '01550222550', international: '+201550222550' },
  { local: '01000708595', international: '+201000708595' },
] as const;

/** `tel:` link for a contact. */
export function telUrl(contact: SupportContact): string {
  return `tel:${contact.international}`;
}

/** WhatsApp link for a contact: wa.me takes the number without the leading plus. */
export function whatsappUrl(contact: SupportContact): string {
  return `https://wa.me/${contact.international.replace(/^\+/, '')}`;
}
