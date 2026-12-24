// The words of the three guides, once: the pages, their structured data and the Markdown copies all read them here.
import type { IconName } from '@/ui/kit';
export interface Qa { q: string; a: string }

export const HOW = { title: 'Travel data, the way it should be', sub: 'No more queuing at airport SIM kiosks. No more roaming bills. Buy a Sinai Taxi eSIM at home, install it before you board, and get online when your plane lands.', short: 'We’ve stripped everything that doesn’t matter. Search, pick, pay, scan. No waiting for a physical SIM in the mail.' };
export const STEPS: Array<{ t: string; s: string; tip: string }> = [
  { t: "Search your destination", s: "Type the country you’re flying to and we’ll show every plan we offer there in one tidy list. No fake discounts and no fake countdown timers. Just real options at real prices.", tip: "Travelling to multiple countries? Look for the regional plans on the country page." },
  { t: "Pick a plan that fits the trip", s: "Three things to decide: how many days you’ll be there, how much data you’ll use, and whether unlimited is worth the premium. We split the catalogue into Unlimited and Standard tabs so you don’t have to scroll past plans you’d never buy.", tip: "Heavy on maps and video calls? Unlimited is usually worth it. A weekend trip checking emails? A 1 to 3 GB Standard plan is plenty." },
  { t: "Pay with Stripe in one go", s: "Apple Pay, Google Pay, or any major card. Stripe handles the entire transaction and we never see your card number. The price you see is the price you pay.", tip: "If you’re in the EU, your bank may ask you to confirm in its app. That’s expected." },
  { t: "Scan the QR code, you’re done", s: "Your order page shows the QR code, and we email you the link to it. On iPhone, open the camera, point at the QR and tap the banner. On Android, open Settings, then Mobile Network, then Add eSIM. Install it now and activate it when you land.", tip: "Save the QR to your camera roll before you fly. If you lose your phone signal, you’ll still have it offline." },
];
export const WHAT = [
  'Getting your phone on a foreign network used to mean physically swapping out a tiny plastic chip. Find a shop. Buy the SIM. Pop the tray, lose the chip in your hotel room, eject the new one.',
  'An eSIM is software. Every iPhone since the XS and most flagship Androids since 2019 have a small embedded chip that can hold up to 8 carrier profiles at once. Installing a Sinai Taxi eSIM means writing one of those profiles to your phone: no plastic, no eject pin, no kiosk.',
  'Your normal SIM (or eSIM) stays untouched. WhatsApp keeps ringing your home number; you just get local data alongside it. When the trip ends, switch the travel eSIM off in Settings and forget about it until next time.',
];
export const IPHONE = [
  "Open Settings, then Cellular (or Mobile Data).",
  "Tap Add eSIM or Add Cellular Plan.",
  "Choose Use QR code and scan the code from your receipt.",
  "Name the line Travel so you can tell it apart from your home line.",
  "Set the new line as your Data line. Keep your home line for calls and texts.",
];
export const ANDROID = [
  "Open Settings, then Connections, then SIM manager (or Mobile Network, then Add eSIM).",
  "Tap Add mobile plan, then Scan carrier QR code.",
  "Scan the code from your receipt.",
  "Confirm activation and rename the line Travel for clarity.",
  "Toggle the new line as your default for Mobile Data.",
];
export const BEFORE = { t: 'Install it before you fly. Activate it when you land.', s: 'Validity on most plans starts the moment data is first used, not the moment you bought the eSIM. So install the QR while you’re still on hotel Wi-Fi, then keep the line switched off until you’re at the gate or just landed. You’ll get the full validity window of your plan.' };
export const FIXES: Qa[] = [
  { q: "“No service” after landing", a: "Toggle airplane mode off and on. If still nothing, go to Settings, then Cellular, tap your travel line, and make sure Data Roaming is on for that line specifically. Yes, even though it’s a local eSIM." },
  { q: "Apps work but maps and browsing don’t", a: "Your home line is probably your default for Mobile Data. Open Settings, then Cellular, then Mobile Data, and pick the travel line. Calls and SMS stay on your home line." },
  { q: "QR code says “already used”", a: "An eSIM profile can only be installed once. If you accidentally removed it, contact us and we’ll look at it with you. Don’t try to scan the same QR twice on a different phone." },
  { q: "Slower than expected on Unlimited plans", a: "Most Unlimited plans have a fair-usage policy: full speed up to a daily limit, slower after. We show the exact policy on every Unlimited plan before you buy." },
];
export const HOW_FAQ: Qa[] = [
  { q: "Can I keep my home number while using a travel eSIM?", a: "Yes, that’s the whole point. Your home SIM (or eSIM) stays active for calls and texts; the travel eSIM handles data. WhatsApp, iMessage and banking codes all still work as normal." },
  { q: "What happens if I don’t use all my data?", a: "Data doesn’t roll over after the validity window ends. Pick a plan that matches your trip length and usage. 5 to 10 GB is usually plenty for a one-week trip with maps, social media and the occasional video call." },
  { q: "Can I top up if I run out?", a: "Yes. Open your order, scroll to Top up this eSIM, pick a refill plan, and pay. The top-up adds fresh data to the same eSIM, with no reinstall needed." },
  { q: "Do I need to remove the eSIM when I get home?", a: "No. Just switch it off in Settings; it stays installed silently. Next time you travel to the same country you can reuse it if validity hasn’t expired, or top it up. Most modern phones can hold 8 or more eSIM profiles." },
  { q: "Why is Sinai Taxi cheaper than carrier roaming?", a: "Roaming bundles are profit centres for your home carrier: you’re paying retail for the carrier’s relationship with the foreign network. We buy the same wholesale data Airalo negotiates directly with 600+ carriers worldwide and pass most of the saving on." },
  { q: "Is my payment safe?", a: "Yes. We use Stripe to process every payment. Sinai Taxi never sees or stores your card number; only Stripe does." },
];

export const WHY = { title: 'The travel data layer, built like a product', sub: 'We built Sinai Taxi the way we’d want it ourselves: low friction, honest pricing, and a polished checkout.' };
/** `n` = how many destinations the service sells today; 0 when it did not answer. */
export const eight = (n: number): Array<{ icon: IconName; t: string; s: string }> => [
  { icon: "zap", t: "Instant activation", s: "Buy, scan, connect. Your order goes to the network partner as soon as the payment is through, and the QR appears on your order page. A few payments get a quick check first." },
  { icon: "globe", t: n > 0 ? `${n} destinations` : "Destinations worldwide", s: "Every continent. From single-country plans for a weekend in Lisbon to plans covering many countries. The list grows as our network partner adds coverage." },
  { icon: "tag", t: "Transparent pricing in EUR", s: "The price you see is the price you pay. No service fees layered on at checkout. No fake discounts. No tip prompt." },
  { icon: "lock", t: "Stripe secured payments", s: "Sinai Taxi never sees or stores card numbers. Stripe handles every transaction end to end. Apple Pay, Google Pay, all major cards." },
  { icon: "list-checks", t: "Real install instructions", s: "Your order page doesn’t just show a QR code. It shows step-by-step install instructions for your phone, iPhone or Android." },
  { icon: "repeat", t: "Top up without reinstalling", s: "Run low mid-trip? Open your order, hit Top up, pick a refill plan, pay. No new QR to scan and no second profile cluttering your settings." },
  { icon: "plane", t: "Built by people who travel", s: "We made the things we wished existed: a compatibility checker on every plan, live data usage on your order, an obvious top-up button." },
  { icon: "radio", t: "A proven network partner", s: "Your data runs on local networks through Airalo, our network partner, wrapped in a checkout that respects your time." },
];
export const COMPARE = { head: ['', 'Sinai Taxi eSIM', 'Carrier roaming', 'Kiosk SIM card'], rows: [
  ['Setup before flying', 'Yes', 'Yes', 'No'], ['Cost compared with your home network', '80% less', 'Full price', '60% less'], ['No SIM swap or eject pin', 'Yes', 'Yes', 'No'], ['Keep your home number', 'Yes', 'Yes', 'Partial'], ['Pay in EUR', 'Yes', 'Depends', 'No'],
  ['Instant top-up mid-trip', 'Yes', 'Depends', 'No'], ['Refund if it doesn’t work', 'Yes', 'Rare', 'No'], ['QR code can be re-issued', 'Yes', 'Not applicable', 'No'],
], note: 'Cost comparison based on representative travel data plans across major EU and US carriers (Vodafone, Verizon, Orange, T-Mobile) versus equivalent Sinai Taxi plans, October 2025.' };
export const DONT = [
  { t: "No countdown pressure", s: "No fake countdown timers. No “3 people are viewing this plan” messages. No exit pop-ups. The price is the price." },
  { t: "No subscription traps", s: "Every plan is a one-time purchase. Top-ups are explicit, not auto-renewing." },
  { t: "No long onboarding", s: "Search, pick, pay, scan. If we can shave a step, we shave it." },
];
export const story = (n: number) => [
  'Sinai Taxi started in transportation. We’ve been moving travellers around the Sinai peninsula for years, and the same friction kept coming up at airport pickups: a passenger steps off the plane, opens the ride app, and watches the spinner go nowhere because their data plan is dead. Then comes the roaming bill the next morning.',
  `That problem isn’t unique to Egypt. So we built Sinai Taxi eSIM as a global eSIM marketplace covering ${n > 0 ? `${n} destinations` : 'destinations worldwide'}, from Tokyo to São Paulo, Cape Town to Reykjavík. Whether you’re flying into JFK, Heathrow, Changi, or Cairo, you can land already online.`,
  'Our principle is simple: one focused product that does one thing well, and gets you connected in a new country without the friction. Find a country, pick a plan, scan a QR, go.',
];

export const INSTALL = { title: 'How to install your eSIM', sub: 'One QR code, two ways to do it. This is the universal guide. Your own order page also shows instructions for your phone, straight from the network.' };
export const INSTALL_BEFORE = { t: 'Install before you fly. Activate when you land.', s: 'Most plans start their validity countdown the moment data is first used, not the moment you buy. Install the QR code while you’re still on Wi-Fi at home, then keep the travel line switched off until you’re at the gate or just landed.' };
export const PHONES = [
  { id: 'iphone', t: 'On iPhone', s: 'iPhone XS or later, running iOS 16 or later', qr: 'Scan the QR code, recommended', qrSteps: [
  "Open the order page on a second device, or print the QR.",
  "On the iPhone you want to install on, open Settings, then Cellular (or Mobile Data).",
  "Tap Add eSIM and choose Use QR code.",
  "Point the camera at the QR. iOS detects it in 1 to 2 seconds.",
  "Confirm the carrier name and tap Continue. Label this line Travel so it doesn’t get confused with your home line.",
  "Set the travel line as your Mobile Data line. Keep your home line for calls and texts.",
], hand: 'Manual entry, if the QR fails', handSteps: [
  "Open Settings, then Cellular, Add eSIM, Use QR Code, and Enter Details Manually.",
  "On your order page, open Activation code. Copy the SM-DP+ address and activation code.",
  "Paste both into the iPhone fields exactly as shown. They are case-sensitive.",
  "Tap Next and confirm. Label and assign the line as above.",
] },
  { id: 'android', t: 'On Android', s: 'Samsung, Pixel, Xiaomi, OnePlus, Motorola and others', qr: 'Scan the QR code', qrSteps: [
  "Open Settings, then Connections (or Network), then SIM manager or Mobile network, then Add eSIM.",
  "Wait briefly while the phone searches for a carrier. Eventually it offers Scan carrier QR code.",
  "Tap Scan and point at the QR.",
  "Confirm the carrier name. Rename the profile Travel.",
  "Toggle the new line as the default for Mobile Data.",
], hand: 'Manual entry, by brand', handSteps: [
  "On Pixel: Settings, Network and internet, SIMs, Download a SIM instead.",
  "On Samsung: Settings, Connections, SIM manager, Add eSIM, Enter activation code.",
  "On Xiaomi: Settings, SIMs and mobile networks, Add eSIM, Don’t have a QR code?",
  "Paste the SM-DP+ address and activation code from your order page.",
] },
];
export const LANDED: Array<{ t: string; s: string }> = [
  { t: "Turn airplane mode on, then off", s: "Forces the phone to scan for the local network and pick up the travel eSIM’s carrier." },
  { t: "Make the travel line your data line", s: "Open Settings, then Cellular or Mobile Network, then Mobile Data, and pick the travel line. Calls and SMS stay on your home line." },
  { t: "Enable data roaming on the travel line", s: "Yes, even though it’s a local eSIM. In Settings, tap the travel line and turn Data Roaming on. This is the most common cause of “no service”." },
  { t: "Test", s: "Open a maps app. If a tile loads without Wi-Fi, you’re connected. Apps that were already running may need a restart to switch to mobile data." },
];
export const TROUBLE: Qa[] = [
  { q: "QR code won’t scan", a: "On iPhone, scan from the standalone Camera app and tap the banner, not from inside Settings. On Android, only scan from the eSIM picker." },
  { q: "“This code is no longer valid”", a: "An eSIM profile can only be installed once. If you accidentally removed it from a device, the QR is dead. Contact us. Don’t try to re-scan." },
  { q: "No service after landing", a: "Toggle airplane mode. Then enable Data Roaming on the travel line specifically. It’s a separate toggle per line, not a global setting." },
  { q: "Slower than expected", a: "If you bought an Unlimited plan, check the fair-usage policy on the plan. Most are full speed up to a daily limit, then slower." },
  { q: "iPhone keeps using my home line for data", a: "Open Settings, then Cellular, then Mobile Data, and select the travel line. Also turn off Allow Mobile Data Switching if you want to force the travel line." },
  { q: "Can’t make calls from the travel line", a: "Most travel eSIMs are data-only by design. Use WhatsApp, FaceTime or Signal for calls. Your home number still works for incoming calls and SMS." },
];
export const INSTALL_FAQ: Qa[] = [
  { q: "Which iPhones support eSIM?", a: "iPhone XS, XS Max, XR and every model after. iPhones bought in the US since the iPhone 14 are eSIM-only, with no physical SIM tray. Older iPhones such as the iPhone X, 8, and 7 do not support eSIM and need a physical travel SIM instead." },
  { q: "Which Android phones support eSIM?", a: "Most flagships since 2019: Samsung Galaxy S20 series and later, Pixel 3 and later, OnePlus 11 and 12, Xiaomi 13 and 14, Huawei P40 and later where Google services are present. Not all regional variants ship with eSIM enabled. For example, some Samsung Galaxy phones sold in Hong Kong, China and India do not have eSIM hardware." },
  { q: "How long does activation take?", a: "Installation takes about a minute. Activation on the foreign network happens automatically when you switch on the line at your destination, usually within a few minutes of landing and turning off airplane mode." },
  { q: "I scanned the QR code but nothing happens", a: "On iPhone, open the camera app first, point at the QR code, and tap the yellow banner that appears. On Android, you may need to open Settings, then Mobile network, then Add eSIM, then Scan QR before scanning." },
  { q: "My phone says “No service” after landing", a: "Toggle airplane mode off and on. Then go to Settings, then Cellular, tap your travel line, and make sure Data Roaming is enabled for that line specifically." },
  { q: "Can I use the eSIM on more than one device?", a: "No. An eSIM profile can only be installed on one device. The QR code is single-use. If you accidentally remove the profile, contact support." },
];
