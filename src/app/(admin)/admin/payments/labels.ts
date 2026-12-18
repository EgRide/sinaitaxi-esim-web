// Plain words for what the payment check and the eSIM server report. Server-safe; no secrets.

/** Why the payment check held a payment (codes from the eSIM server's payment check). */
const REASONS: Record<string, string> = {
  radar_review: 'Stripe Radar asked for a review',
  risk_highest: 'Stripe rates the risk highest',
  risk_elevated: 'Stripe rates the risk elevated',
  risk_not_assessed: 'Stripe could not assess the risk',
  risk_score_high: 'High Stripe risk score',
  cvc_failed: 'Card security code (CVC) check failed',
  no_strong_authentication: 'No 3-D Secure or wallet check',
  card_billing_country_differ: 'Card and billing countries differ',
  prepaid_card: 'Prepaid card',
  several_cards_one_email: 'Several cards used with this email',
  several_cards_one_address: 'Several cards from one internet address',
  one_card_several_emails: 'One card used with several emails',
  many_payments_one_address: 'Many payments from one internet address in an hour',
  unpaid_attempts: 'Several unpaid attempts in the last hour',
  mismatch_wave: 'Many mismatched cards in the last hour',
};
export const reasonLabel = (code: string): string => REASONS[code] ?? code.replace(/_/g, ' ');

/** What the eSIM server answered an approval with. */
const APPROVED: Record<string, string> = {
  fulfilled: 'eSIM bought and sent to the customer.',
  in_progress: 'The purchase is under way. The order updates when Airalo answers.',
  held: 'The payment is held again. Check the order.',
  failed: 'Approved, but the eSIM could not be bought. Refund the customer, or try again later.',
  blocked: 'Approved, but the purchase was stopped (the payment changed in Stripe, or Airalo is closed to this server). Nothing was bought.',
  needs_review: 'Approved, but Airalo may or may not have issued the eSIM. Nothing is refunded until that is settled.',
};
export const approvedText = (outcome: string): string => APPROVED[outcome] ?? `Approved (${outcome.replace(/_/g, ' ')}).`;
