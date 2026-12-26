import type { Metadata } from 'next'
import LegalPage, { ContactLine } from '@/components/LegalPage'

export const metadata: Metadata = { title: 'Risk Disclaimer | Flow Capitals' }

export default function RiskDisclaimer() {
  return (
    <LegalPage title="Risk Disclaimer" intro="Flow Capitals is education. It is not financial advice. Trading can cost you money, so please read this before you act on anything you learn here.">
      <h2>Education, not financial advice</h2>
      <p>Everything we share is general education. This covers our website, courses, live calls, market analysis, trade journals, mentoring and Discord community.</p>
      <p>It is not investment advice, a personal recommendation, or an offer to buy or sell a financial instrument. We do not assess whether an investment suits your finances, goals or experience. Mentoring is about your learning process, your plan and your discipline. It does not tell you which trades to take.</p>
      <p>Charts, trades and setups that we discuss are examples used for teaching. They are not signals to copy.</p>

      <h2>We are not a licensed financial firm</h2>
      <p>Flow Capitals is not a bank, broker, investment firm or asset manager, and is not licensed or supervised by the Belgian Financial Services and Markets Authority (FSMA). We do not hold or manage money for anyone and we do not trade for you. You can check whether a firm is authorised on <a href="https://www.fsma.be">fsma.be</a>.</p>

      <h2>Trading is risky</h2>
      <ul>
        <li>You can lose some or all of the money you trade with. Most people who trade leveraged products lose money.</li>
        <li>Leverage makes both gains and losses larger, and losses can build up very quickly.</li>
        <li>Only trade with money you can afford to lose. Do not trade with borrowed money or money you need to live on.</li>
        <li>If you are unsure, speak to a licensed financial adviser first.</li>
      </ul>

      <h2>Rules on products in Belgium</h2>
      <p>In Belgium, offering certain leveraged products to consumers through electronic trading platforms is prohibited. This includes over-the-counter contracts for difference (CFDs), rolling spot forex and binary options. When we discuss a market, we are not offering or promoting a product. You are responsible for checking that a product or provider is allowed where you live.</p>

      <h2>Results and payouts</h2>
      <p>Payouts, certificates and results on this website are the results of specific people. They are not typical results and they do not predict yours. Past performance is not a guarantee of future results. We do not promise or guarantee any profit, payout or funded account.</p>
      <p>Statistics or charts that illustrate our platform may be examples and not real trading results.</p>

      <h2>Prop firms</h2>
      <p>Prop firms are independent companies with their own rules, fees and decisions. You can lose the fee you pay for an evaluation, and an account can be closed when you break a rule. Prop firm accounts are often simulated accounts. Read the firm&apos;s conditions before you pay.</p>

      <h2>Your own decisions</h2>
      <p>You decide whether, what and how you trade, and you carry the result of those decisions. This does not limit any right that the law gives you.</p>

      <h2>Questions</h2>
      <p>Contact us through <ContactLine />.</p>
    </LegalPage>
  )
}
