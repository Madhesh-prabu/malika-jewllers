import { siteConfig } from "@/config/site";

/**
 * Starter Scheme Terms. A draft only — the shop should have its CA or lawyer
 * review and adjust it (Admin → Savings scheme → Terms) before taking payments.
 *
 * Format: "## " starts a heading, "- " starts a bullet, other lines are paragraphs.
 */
export const DEFAULT_TERMS = `## About the scheme
The Gold Savings Scheme of ${siteConfig.name}, ${siteConfig.location} ("we", "us") lets you pay a fixed amount every month and use the total to buy jewellery from our showroom. It is a jewellery purchase plan. It is not a deposit, an investment or a digital gold product, and it is not regulated by SEBI or the Reserve Bank of India.

## Joining
- Enrolment is completed at our showroom. Please bring a photo ID. We will ask for your PAN where the law requires it.
- You will receive a copy of these terms and a private link to your online passbook.

## Payments
- Each plan has at most 11 monthly instalments.
- Pay each instalment on or before its due date at our showroom by cash, UPI, card or bank transfer. You get a receipt for every payment, and it is shown in your passbook.
- As required by the Income Tax Act, we cannot accept cash of ₹2,00,000 or more from one person in one day.

## 11 + 1 Jewellery Plan
- When all instalments are paid, we add the bonus shown for your plan as a discount on your jewellery purchase.
- The bonus is not paid in cash. It is not given if instalments are not completed or the plan is closed early.

## Gold Weight Plan
- Each payment is converted to gold weight at our published rate for the plan's purity on the day of payment, and the weight is recorded in your passbook.
- At redemption you receive jewellery for the gold weight saved. Making charges (with any discount stated for your plan), GST and other charges are payable at the time of purchase.

## Redemption
- Your savings can only be used to buy jewellery from our showroom. They cannot be withdrawn as cash, except as stated under "Closing early".
- Please buy your jewellery within 12 months of your first payment. Your passbook shows the last date.
- GST and other applicable charges are payable at the time of purchase. If the jewellery costs more than your savings, you pay the difference.

## Missed payments
- If an instalment is late, please pay it as soon as you can. If all instalments are not paid by the end of the plan, you can still use the amount paid to buy jewellery, without the bonus.

## Closing early
- You may stop the scheme at any time and use the amount paid to buy jewellery. No bonus is given.
- Any cash refund is limited to the amount you paid, without bonus or interest.

## Other
- Keep your receipts and passbook link safe, and tell us if your mobile number changes.
- We may change these terms for new members. Changes will not reduce benefits already promised to existing members.
- For questions or complaints, please contact us at the showroom, by phone or on WhatsApp.`;

export type TermsBlock = { kind: "h"; text: string } | { kind: "p"; text: string } | { kind: "ul"; items: string[] };

/** Turn the simple terms format into blocks for rendering. */
export function parseTerms(text: string): TermsBlock[] {
  const blocks: TermsBlock[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("## ")) blocks.push({ kind: "h", text: line.slice(3) });
    else if (line.startsWith("- ")) {
      const last = blocks[blocks.length - 1];
      if (last?.kind === "ul") last.items.push(line.slice(2));
      else blocks.push({ kind: "ul", items: [line.slice(2)] });
    } else blocks.push({ kind: "p", text: line });
  }
  return blocks;
}
