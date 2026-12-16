// HMI Motion landing page copy (/store/hmi-motion/). Published 2026-12-16, not linked from the store yet.
// Markup: src/pages/store/hmi-motion/index.astro + src/components/hmi/. Preview clips: src/data/hmi/previews.json,
// written by ~/Documents/Scripts/hmi_motion/tools/site_previews.py. Licence source of truth:
// hmi_motion/docs/LICENCE_TIERS.md (change both). Store rule: never say how the animations were made.

export const hmiMail = 'studio@jacopocastellano.com';

const mailto = (subject: string, lines: string[]) =>
  `mailto:${hmiMail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;

const enquiryLines = [
  'Hello Jacopo,',
  '',
  'Company:',
  'Role:',
  'Licence of interest (Programme / Enterprise / Enterprise + Source kit):',
  'Vehicle programme or product (if Programme):',
  'Target player (lottie-android, iOS, Qt, LVGL/ThorVG, web, other):',
  'Maintenance (yes / no):',
  'Timeline:',
  '',
];

export const meta = {
  title: 'HMI Motion: animation library for vehicle screens',
  description:
    'A library of 214 motion moments for instrument clusters, infotainment, head-up displays and connected-car apps, in nineteen themes with day and night looks, gradient looks included. Lottie, dotLottie and video. Licences from one designer to a whole carmaker.',
};

export const hero = {
  label: 'HMI Motion',
  h1: 'Motion for every screen in the car.',
  intro:
    'A library of 214 animations for instrument clusters, infotainment, head-up displays and the apps around the car: startup, charging, voice, alerts, driver assistance, parking, lighting, security, digital key. Each one ships in nineteen themes, each with a night and a day look, and plays the same on the web, on phones and on embedded displays.',
  ctaPrimary: { label: 'Ask for a licence quote', href: mailto('HMI Motion: licence enquiry', enquiryLines) },
  ctaSecondary: { label: 'See the licences', href: '#licences' },
};

export const facts = [
  { n: '214', label: 'moments' },
  { n: '38', label: 'looks: 19 themes, night and day' },
  { n: '6', label: 'formats per animation' },
  { n: '0', label: 'effects, masks or expressions' },
];

export const sets = [
  { title: 'Foundations', count: 24, text: 'Loaders and progress, connectivity, success and error states, micro-interactions.' },
  { title: 'Car cockpit', count: 64, text: 'Startup and shutdown, EV and energy, voice assistant, notifications, drive modes and ADAS, media and calls, climate, navigation.' },
  { title: 'Connected apps', count: 36, text: 'Phone, watch, tablet and web: remote control, charging, digital key, software updates, onboarding, widgets.' },
  { title: 'Wide cluster', count: 6, text: 'Startup, shutdown, charging and alert moments drawn for 1920x720 and 3840x720 cluster screens.' },
  { title: 'Motorcycle', count: 20, text: 'TFT cluster and rider app: riding modes, lean angle, traction control, quickshifter, heated grips, tyre check.' },
  { title: 'Truck and fleet', count: 24, text: 'Cluster and fleet app: driving time, trailer, axle load, platooning, cargo temperature, deliveries.' },
  { title: 'Parking and body', count: 14, text: 'Park sensors, park assist, auto-park, surround view, kerb warning; doors, trunk, frunk, charge port, mirrors, sunroof.' },
  { title: 'Lighting and wellbeing', count: 12, text: 'Welcome light, headlights, high-beam assist, ambient colour; break reminder, breathing guide, massage, focus mode.' },
  { title: 'Head-up display and security', count: 14, text: 'Sparse HUD hints for turns, lanes and distance; sentry, alarm, valet mode, child lock, pet mode, vehicle located.' },
];

export const themes = {
  title: 'One library, nineteen characters',
  text:
    'A theme is more than a palette. Graphite moves with calm precision, Lumen is fast and electric, Atelier is slow and warm. Each theme sets its own easing, timing and line style, and every theme has a day twin for bright cabins and light app screens. Safety colours stay the same in every theme.',
  core: ['Graphite', 'Lumen', 'Atelier'],
  extended: ['Chrono', 'Avionic', 'Signal', 'Fjord', 'Prism', 'Postcard', 'Kontor', 'Terrain'],
  gradientTitle: 'Gradient looks',
  gradientText:
    'Eight looks where the active colour flows along each arc and bar: Nocturne, Aurora, Copper, Glacier, Halo, Dusk, Ocean and Sunset. The gradients stay recolourable with one call, like every flat colour.',
  recolour:
    'Every file carries named colour slots (energy, line, accent, muted, track, surface). One call turns a whole file to your brand palette, on the web and on embedded players.',
};

export const runtime = {
  title: 'Built for the players cars actually use',
  text:
    'Every file follows strict runtime rules, so it looks the same in a browser, in an Android Automotive app and on a microcontroller display.',
  rules: [
    'Shape layers only: no images, precomps, text or 3D layers',
    'No effects, masks, track mattes or expressions; glow is drawn with layered strokes',
    'No text: your UI puts the numbers and labels in the space the animation leaves',
    'Alerts never loop while driving; only charging, voice and parked states loop',
    'Line art at 7:1 contrast or better, energy and safety colours at 3:1 or better',
    'Median file size 4 kB, the largest 68 kB',
  ],
  players: [
    { name: 'lottie-web', status: 'Verified' },
    { name: 'ThorVG (LVGL, Tizen)', status: 'Verified, matches lottie-web' },
    { name: 'rlottie', status: 'Verified, matches lottie-web' },
    { name: 'lottie-android', status: 'In testing' },
    { name: 'lottie-ios', status: 'In testing' },
    { name: 'Qt Lottie / VectorImage', status: 'In testing' },
  ],
};

export const formats = [
  { title: 'Lottie JSON', text: '400 x 400 at 60 fps, transparent. Wide set at 1920x720 and 3840x720.' },
  { title: 'dotLottie', text: 'The same animation compressed, with its colour slots.' },
  { title: 'Light variant', text: 'No glow layers, bolder lines, 30 fps, for 96 to 160 px displays and microcontrollers.' },
  { title: 'WebM with alpha', text: 'For web pages and video players.' },
  { title: 'PNG sequence', text: 'Straight alpha, zipped, for engines without a Lottie player.' },
  { title: 'ProRes 4444', text: 'On request, for concept films and editing.' },
];

export type Tier = {
  id: string;
  name: string;
  who: string;
  price: string;
  priceNote?: string;
  items: string[];
  cta: { label: string; href?: string };
  highlight?: boolean;
};

export const selfServe: Tier[] = [
  {
    id: 'indie', name: 'Indie', who: 'One designer or developer', price: '€89', priceNote: 'one payment',
    items: ['The whole library, every theme and format', 'Prototypes, portfolios, concept videos, pitches', 'Updates for the current version', 'Not for software shipped in a vehicle'],
    cta: { label: 'Available soon' },
  },
  {
    id: 'studio', name: 'Studio', who: 'One company, up to 10 people', price: '€299', priceNote: 'one payment',
    items: ['Everything in Indie', 'Client projects, demos and pitches', 'Apps and websites that are not vehicle software', 'Not for software shipped in a vehicle'],
    cta: { label: 'Available soon' },
  },
];

export const enterprise: Tier[] = [
  {
    id: 'programme', name: 'Programme', who: 'One vehicle programme or product line', price: 'On quote',
    items: ['Production use in one programme, its facelifts and regional variants', 'Unlimited vehicles, units and people on the programme', 'Perpetual licence, one invoice', 'Your suppliers may use it on the programme'],
    cta: { label: 'Ask for a quote', href: mailto('HMI Motion: Programme licence', enquiryLines) },
  },
  {
    id: 'enterprise', name: 'Enterprise', who: 'The whole company', price: 'On quote', highlight: true,
    items: ['Every programme, product and brand of the company and its affiliates', 'Unlimited vehicles, units and people', 'Suppliers may use it on your projects', 'Perpetual licence, originality warranty and indemnity'],
    cta: { label: 'Ask for a quote', href: mailto('HMI Motion: Enterprise licence', enquiryLines) },
  },
  {
    id: 'source', name: 'Enterprise + Source kit', who: 'Companies with their own HMI team', price: 'On quote',
    items: ['Everything in Enterprise', 'The editable motion system behind the library', 'Make new moments, themes and screen sizes in the same style', 'Source escrow on request'],
    cta: { label: 'Ask for a quote', href: mailto('HMI Motion: Enterprise + Source kit', enquiryLines) },
  },
];

export const addOns = [
  { title: 'Maintenance', text: 'New collections and themes every year, runtime fixes, a compatibility check on your player, answers within two business days. A yearly fee on top of any company licence.' },
  { title: 'Segment exclusivity', text: 'No other company licenses the library in your segment, for example motorcycles, heavy trucks or one region, for two years.' },
  { title: 'Customisation', text: 'Your brand theme, your logo in the startup, your screen sizes, new moments, and testing on your hardware. Quoted per project.' },
];

export const procurement = {
  title: 'Ready for a purchasing department',
  items: [
    { title: 'Contract and invoice', text: 'A written licence agreement, a one-page order form, an invoice and payment by bank transfer. No checkout, no subscription.' },
    { title: 'Originality warranty', text: 'Every animation is drawn new for this library. No stock elements, no third-party assets, no material from earlier client work. Vehicles are generic drawings.' },
    { title: 'Indemnity', text: 'If a third party claims copyright in the library as delivered, the licensor defends you.' },
    { title: 'Technical datasheet', text: 'Runtime rules, player test results, formats and file sizes, sent with every quote.' },
  ],
};

export const faq = [
  { q: 'Can we change the animations?', a: 'Yes. Recolour, resize, retime and combine them as you need. Your changes are yours; the library stays licensed, not sold.' },
  { q: 'Do we pay per vehicle?', a: 'No. Every company licence covers unlimited vehicles and units, with no royalties and no unit reports.' },
  { q: 'Can our Tier 1 or agency use the files?', a: 'Yes, for your projects. Programme and Enterprise licences let your suppliers work with the library on your products.' },
  { q: 'Is it a safety component?', a: 'No. The library is the motion layer. Where regulation needs a tell-tale symbol, your own certified symbol stays in place; the animations use the ISO 2575 colour convention.' },
  { q: 'Which screens and players?', a: 'Square files at 400 x 400 for any screen size, wide files for 1920x720 and 3840x720 clusters. Verified on lottie-web, ThorVG and rlottie; Android, iOS and Qt tests are under way.' },
  { q: 'Can we see the files before buying?', a: 'Yes. Companies get a sample set and the datasheet with the quote, to test on their own hardware.' },
];

export const end = {
  label: 'Next step',
  lead: 'Tell me about your programme and the player you use. You get a quote, the datasheet and a sample set to test.',
  cta: { label: 'Ask for a licence quote', href: mailto('HMI Motion: licence enquiry', enquiryLines) },
};
