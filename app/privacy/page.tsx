import type { Metadata } from 'next'
import Link from 'next/link'
import LegalPage, { ContactLine, Fill, Table } from '@/components/LegalPage'
import { BUSINESS } from '@/lib/legal'

export const metadata: Metadata = { title: 'Privacy Policy | Flow Capitals' }

export default function PrivacyPolicy() {
  return (
    <LegalPage title="Privacy Policy" intro="Which personal data we collect, why we need it, who can see it and what you can ask us to do with it.">
      <h2>Who is responsible</h2>
      <p>The person or company responsible for your data is <Fill value={BUSINESS.owner} label="full legal name" />, trading as Flow Capitals, <Fill value={BUSINESS.address} label="postal address in Belgium" />. For any question about your data, use <ContactLine />.</p>

      <h2>What we collect and why</h2>
      <Table head={['Data', 'Why we use it', 'Legal basis']} rows={[
        ['Contact form: name, email, subject and message', 'To answer you and discuss a possible membership.', 'Steps you ask for before a contract, or our legitimate interest in answering you'],
        ['Account: name, email, password (stored only in hashed form), membership type and a device code', 'To give you access and keep your account secure.', 'Our contract with you, and our legitimate interest in security'],
        ['Profile, if you fill it in: photo, country, experience, goals, preferred markets, bio and prop firm accounts', 'To personalise your guidance.', 'Our contract with you'],
        ['Journal: trades, results, notes, emotions and screenshots', 'To run your journal and statistics and to support your mentoring.', 'Our contract with you'],
        ['Course progress', 'To show which lessons you finished.', 'Our contract with you'],
        ['Payout Wall: screenshots, amounts and captions you post', 'To show them on the Wall in the member area, unless you mark a post as private.', 'Our contract with you'],
        ['Payouts on our public website: first name, amount, date and screenshot', 'To show real results to visitors.', 'Your consent'],
        ['Technical data: IP address, browser and time of a request', 'To deliver the website and to stop abuse, such as spam through the contact form.', 'Our legitimate interest in a safe website'],
        ['Contract and payment records', 'To manage your membership and our bookkeeping.', 'Our contract with you and our legal obligations'],
      ]} />
      <p>Fields that we need are required in the form. Without them we cannot answer you or give you an account. We do not sell your data, use it for advertising profiles, or make automated decisions about you.</p>
      <p>Please do not put sensitive information, such as health details, in messages, notes or screenshots. Hide account numbers and other private details before you upload an image.</p>

      <h2>Who can see your data</h2>
      <ul>
        <li><strong>Flow Capitals administrators</strong> can see your profile, trades and posts, to guide you and manage the platform.</li>
        <li><strong>Other members</strong> can see your name, your photo and the Wall posts you do not mark as private.</li>
        <li><strong>Visitors of our website</strong> can only see a payout that we show there with your consent.</li>
        <li><strong>Image links:</strong> your profile photo and Wall images can be opened by anyone who has the exact link to the file. Trade screenshots are private.</li>
      </ul>
      <p>We also use these suppliers:</p>
      <Table head={['Supplier', 'What for']} rows={[
        ['Vercel', 'Hosting of the website'],
        ['Supabase', 'Database, login and file storage'],
        ['Resend', 'Emails about your account and membership'],
        ['Discord', 'Our community and live calls. Discord handles your data under its own privacy policy.'],
      ]} />
      <p>We may also share data when the law requires it, for example with a public authority.</p>

      <h2>Data outside Europe</h2>
      <p>Some suppliers process data outside the European Economic Area, mainly in the United States. Vercel, Supabase and Resend include the European Commission&apos;s standard contractual clauses in their data processing terms to protect your data. You can ask us for more information about these safeguards.</p>

      <h2>How long we keep it</h2>
      <ul>
        <li><strong>Contact messages:</strong> until your question is handled and we no longer need the message for follow-up.</li>
        <li><strong>Account, profile, journal and posts:</strong> while you are a member. After that, we delete them when they are no longer needed, or earlier when you ask and the law allows it.</li>
        <li><strong>Payouts on the public website:</strong> until you withdraw your consent.</li>
        <li><strong>Contract and payment records:</strong> as long as Belgian tax and accounting law requires.</li>
      </ul>

      <h2>Your rights</h2>
      <p>You can ask us to:</p>
      <ul>
        <li>give you access to your data or a copy of it;</li>
        <li>correct data that is wrong;</li>
        <li>delete your data;</li>
        <li>limit how we use your data;</li>
        <li>send your data to you or to another service in a usable format.</li>
      </ul>
      <p>You can also <strong>object</strong> to anything we do based on our legitimate interest, and <strong>withdraw your consent</strong> at any time. Withdrawing does not affect what happened before. We answer within one month and may ask you to confirm who you are.</p>
      <p>Not satisfied? You can file a complaint with the Belgian Data Protection Authority: Rue de la Presse 35, 1000 Brussels, +32 2 274 48 00, <a href="https://www.dataprotectionauthority.be">dataprotectionauthority.be</a>.</p>

      <h2>Cookies and changes</h2>
      <p>Our <Link href="/cookies">Cookie Policy</Link> explains what we store in your browser. When we change this privacy policy, we update the date at the top of the page. We tell members about important changes.</p>
    </LegalPage>
  )
}
