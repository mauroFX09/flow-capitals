import type { Metadata } from 'next'
import Link from 'next/link'
import LegalPage, { ContactLine, Fill } from '@/components/LegalPage'
import { BUSINESS } from '@/lib/legal'

export const metadata: Metadata = { title: 'Legal Notice | Flow Capitals' }

export default function LegalNotice() {
  return (
    <LegalPage title="Legal Notice" intro="Who is behind this website and how to reach us.">
      <h2>Who we are</h2>
      <p>Flow Capitals is the trade name under which this website and its trading education are offered.</p>
      <ul>
        <li><strong>Trade name:</strong> Flow Capitals</li>
        <li><strong>Responsible person or company:</strong> <Fill value={BUSINESS.owner} label="full legal name" /></li>
        <li><strong>Legal form:</strong> <Fill value={BUSINESS.legalForm} label="legal form" /></li>
        <li><strong>Address:</strong> <Fill value={BUSINESS.address} label="postal address in Belgium" /></li>
        <li><strong>Enterprise number:</strong> <Fill value={BUSINESS.enterpriseNumber} label="enterprise number" /></li>
        <li><strong>VAT:</strong> <Fill value={BUSINESS.vat} label="VAT number or exemption" /></li>
        <li><strong>Contact:</strong> <ContactLine /></li>
      </ul>

      <h2>What we do</h2>
      <p>We provide trading education, mentoring and a community. We do not provide investment advice, manage money, execute orders or sell financial products, and we are not licensed or supervised by the Belgian Financial Services and Markets Authority (FSMA). Read the full <Link href="/risk-disclaimer">Risk Disclaimer</Link>.</p>

      <h2>Hosting</h2>
      <p>This website is hosted by Vercel Inc. (<a href="https://vercel.com">vercel.com</a>), in the United States.</p>

      <h2>Copyright</h2>
      <p>The texts, videos, images, logo and course material on this website belong to Flow Capitals or are used with permission. Please ask us before you copy or publish them.</p>

      <h2>Other pages</h2>
      <p>See also our <Link href="/terms">Terms &amp; Conditions</Link>, <Link href="/privacy">Privacy Policy</Link> and <Link href="/cookies">Cookie Policy</Link>.</p>
    </LegalPage>
  )
}
