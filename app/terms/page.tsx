import type { Metadata } from 'next'
import Link from 'next/link'
import LegalPage, { ContactLine, Fill } from '@/components/LegalPage'
import { BUSINESS, TERMS } from '@/lib/legal'

export const metadata: Metadata = { title: 'Terms & Conditions | Flow Capitals' }

export default function Terms() {
  return (
    <LegalPage title="Terms & Conditions" intro="The agreement between you and Flow Capitals when you use this website or become a member.">
      <h2>1. Who we are</h2>
      <p>Flow Capitals is the trade name of <Fill value={BUSINESS.owner} label="full legal name" />, <Fill value={BUSINESS.address} label="postal address in Belgium" />, enterprise number <Fill value={BUSINESS.enterpriseNumber} label="enterprise number" />. You can reach us through <ContactLine />. See also our <Link href="/legal-notice">Legal Notice</Link>.</p>

      <h2>2. What we offer</h2>
      <p>We offer trading education: a member platform with a trading journal, a community, live calls and, depending on your membership, video courses and personal mentoring. The offer you accept says what your membership includes.</p>

      <h2>3. Education only</h2>
      <p>We do not give financial advice, manage money or guarantee results. You make your own trading decisions. Our <Link href="/risk-disclaimer">Risk Disclaimer</Link> is part of these terms.</p>

      <h2>4. Becoming a member</h2>
      <p>You must be at least 18 years old. Membership starts with a conversation through our contact form. Before you agree to anything, we send you the total price, what is included, how long it lasts and these terms in writing. The agreement starts when you accept that offer. We may decline an application.</p>

      <h2>5. Your account</h2>
      <ul>
        <li>Your account is personal. Do not share your login or let others use it.</li>
        <li>Member accounts work on one device at a time. Contact us when you change devices.</li>
        <li>Change your temporary password after your first login, and tell us quickly if you think someone else has used your account.</li>
      </ul>

      <h2>6. Price and payment</h2>
      <p>The price is the total price in the offer you accept, including any VAT that applies.</p>
      <p><Fill value={TERMS.payment} label="how and when members pay" /></p>

      <h2>7. Duration and cancellation</h2>
      <p><Fill value={TERMS.cancellation} label="how long a membership lasts and how to cancel" /></p>

      <h2>8. Your 14-day right of withdrawal</h2>
      <p>If you are a consumer and we made the agreement at a distance, for example by email, message or video call, you can withdraw within 14 days of the day the agreement was made. You do not have to give a reason.</p>
      <p>To withdraw, send us a clear message before the 14 days end, through <ContactLine />. You can use the form at the bottom of this page, but you do not have to. We confirm that we received it and refund you within 14 days, using the payment method you used unless you agree to another one.</p>
      <ul>
        <li><strong>If you asked us to start during the 14 days:</strong> you pay a fair share for the part of the service you received before you withdrew. This only applies if you expressly asked us to start early.</li>
        <li><strong>If the service was fully delivered within the 14 days:</strong> the right ends, but only if you agreed to this beforehand and confirmed that you understood it.</li>
        <li><strong>For digital content, such as videos:</strong> the right ends when access starts, but only if you expressly agreed to immediate access and confirmed that you would lose the right.</li>
      </ul>

      <h2>9. Refunds after 14 days</h2>
      <p><Fill value={TERMS.refund} label="refund policy after the legal period" /></p>
      <p>This does not affect your legal rights if we do not deliver what we agreed, or if digital content or a digital service does not work as it should.</p>

      <h2>10. Our content</h2>
      <p>Courses, recordings, analysis and documents are for your personal use during your membership. Do not record, copy, share, resell or publish them without our written permission.</p>

      <h2>11. Community rules</h2>
      <ul>
        <li>Treat other members with respect. Harassment, discrimination and spam are not allowed.</li>
        <li>Do not promote other services, sell signals, or offer to manage money.</li>
        <li>Only post results that are real and your own, and do not share other people&apos;s private information.</li>
      </ul>
      <p>We can remove posts that break these rules. For a serious or repeated breach, we can suspend or end your access. We tell you why and, where possible, give you a chance to fix it first.</p>

      <h2>12. What you post</h2>
      <p>What you post stays yours. You allow us to show it in the member area, following the privacy setting you choose. We only show your payouts on our public website with your separate consent, which you can withdraw at any time.</p>

      <h2>13. Responsibility</h2>
      <p>We work with care, but we cannot promise a trading result or a platform that is never interrupted. We are not responsible for losses from your own trading decisions, or for the actions of brokers, prop firms and other outside services.</p>
      <p>Nothing in these terms excludes or limits responsibility that cannot be excluded or limited by law, such as for intent, gross negligence or physical injury, or for not delivering the main services we agreed.</p>

      <h2>14. Changes</h2>
      <p>We may update these terms for new members. If a change affects your current membership, we tell you in advance and the change does not reduce what you already paid for without your agreement.</p>

      <h2>15. Complaints</h2>
      <p>Please contact us first, so that we can try to solve it. If we cannot, consumers can turn to the Consumer Mediation Service: North Gate II, Boulevard du Roi Albert II 8 box 1, 1000 Brussels, +32 2 702 52 20, <a href="https://www.mediationconsommateur.be">mediationconsommateur.be</a>.</p>

      <h2>16. Applicable law</h2>
      <p>Belgian law applies. If you are a consumer living in another EU country, you also keep the protection of the mandatory rules of that country. Disputes go to the court that is competent by law.</p>

      <h2>Withdrawal form</h2>
      <p>Only fill in and return this form if you want to withdraw from the agreement.</p>
      <ul>
        <li>To: Flow Capitals, <Fill value={BUSINESS.address} label="postal address in Belgium" />, <Fill value={BUSINESS.email} label="contact email address" /></li>
        <li>I hereby give notice that I withdraw from my agreement for the following service: …</li>
        <li>Agreed on: …</li>
        <li>Name: …</li>
        <li>Address: …</li>
        <li>Date: …</li>
        <li>Signature (only if you send this form on paper): …</li>
      </ul>
    </LegalPage>
  )
}
