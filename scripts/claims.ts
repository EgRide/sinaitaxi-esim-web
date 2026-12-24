/** Claims nobody can prove, taken off the site by the owner's decision (24 December 2026). The checks fail when one comes back, in the code or in anything the site sends. */
export const CLAIMS: RegExp[] = [
  /\b(60|sixty)[ -]?s(ec(ond)?s?)?\b/i, /\babout a minute\b/i, /\b(in|within|under|inside|takes) (about |under |only |just )?(an?|one|\d+|sixty)( (to|or) \d+)?[ -](seconds?|minutes?)\b/i, /\bin seconds\b/i, /average activation/i,
  /\d ?(%|percent) (less|cheaper|off|lower|savings?)\b/i, /\bcheaper than\b/i, /\bpass (most of )?the savings? on\b/i, /\b99[.,]\d+ ?%/, /\buptime\b/i,
  /aggregateRating|ratingValue|reviewCount/, /\b[1-5]\.\d ?(\/ ?5|out of 5|stars?)\b/i, /\btrusted by\b/i, /\d\+ (customers|travellers|travelers|users|reviews|carriers|networks|countries|destinations)\b/i, /\bmost popular\b/i, /\bbest value\b/i,
];
/** The first claim in a text, or null. */
export const claimIn = (text: string) => { for (const re of CLAIMS) { const m = re.exec(text); if (m) return m[0]; } return null; };
