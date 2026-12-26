// Business details and policy choices shown on the legal pages, the footer and the Contact page.
// Fill in each null once, here, and every page updates. While a detail is null, the legal pages show a
// yellow marker in its place plus a "Draft" notice at the top.
type Detail = string | null

export const BUSINESS = {
  owner: null as Detail,            // full legal name of the person(s) or company behind Flow Capitals
  legalForm: null as Detail,        // e.g. "sole proprietorship" or "BV"
  address: null as Detail,          // street, number, postcode, town, Belgium
  email: null as Detail,            // must be a mailbox you own (flowcapitals.com belongs to someone else)
  enterpriseNumber: null as Detail, // ten digits from the Crossroads Bank for Enterprises (KBO/BCE)
  vat: null as Detail,              // VAT number, or a sentence saying the VAT exemption applies
}

// Full sentences, shown as written in the Terms & Conditions.
export const TERMS = {
  payment: null as Detail,          // how and when members pay
  cancellation: null as Detail,     // how long a membership lasts, and how to stop it
  refund: null as Detail,           // refunds after the 14-day legal period
}

export const IS_DRAFT = [...Object.values(BUSINESS), ...Object.values(TERMS)].some(value => !value)

export const LAST_UPDATED = '26 December 2026'

export const LEGAL_LINKS = [
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms & Conditions', href: '/terms' },
  { label: 'Cookie Policy', href: '/cookies' },
  { label: 'Risk Disclaimer', href: '/risk-disclaimer' },
  { label: 'Legal Notice', href: '/legal-notice' },
]
