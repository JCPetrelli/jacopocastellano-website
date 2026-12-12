// Services page copy, English and Italian. /services/ renders `en`, /services/it/ renders `it`.
// The page markup lives in src/components/services/ServicesPage.astro.

export type Lang = 'en' | 'it';

export const servicesMail = 'studio@jacopocastellano.com';

const mailto = (subject: string, lines: string[]) =>
  `mailto:${servicesMail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;

type Item = { title: string; items: string[] };
type Card = { title: string; text: string };

export interface ServicesCopy {
  htmlLang: string;
  path: string;
  meta: { title: string; description: string };
  switchTo: { lang: Lang; label: string; path: string; aria: string };
  hero: { label: string; h1: string; intro: string; navAria: string };
  overview: { id: string; n: string; title: string; text: string; price: string; href?: string }[];
  common: { askQuote: string; opensMail: string; included: string; recentSites: string; source: string };
  newSite: { lead: string; text: string; included: string[] };
  care: { lead: string; text: string; areas: Item[]; fee: string };
  wp: { lead: string; whyTitle: string; whyText: string; reasons: (Card & { source?: { label: string; href: string } })[]; included: string[] };
  perf: { lead: string; text: string; areas: Item[]; report: string };
  audit: { lead: string; text: string; areas: Card[]; report: string; priceLabel: string; order: string; orderNote: string };
  video: { lead: string; text: string; areas: Item[] };
  steps: { title: string; items: { n: string; title: string; text: string }[] };
  end: { label: string; lead: string; contactForm: string };
  mails: { newSite: string; care: string; video: string; migration: string; performance: string; audit: string; general: string };
}

const recentSites = [
  { label: 'cerkiewtorun.pl', href: 'https://cerkiewtorun.pl' },
  { label: 'concertprograms.eu', href: 'https://concertprograms.eu' },
  { label: 'leonardocastellano.com', href: 'https://leonardocastellano.com' },
  { label: 'fattidisangue.it', href: 'https://fattidisangue.it' },
];
export { recentSites };

const ids = ['new-website', 'care-plan', 'wordpress-migration', 'performance-seo', 'website-audit', 'video-editing', 'puppet-theatre', 'classical-music'];

const en: ServicesCopy = {
  htmlLang: 'en',
  path: '/services/',
  meta: {
    title: 'Services',
    description: 'Services by Jacopo Castellano: new websites, a monthly website care plan, moving sites off WordPress, speed, SEO and AI visibility, website audits, and video editing for social media.',
  },
  switchTo: { lang: 'it', label: 'IT', path: '/services/it/', aria: 'Leggi questa pagina in italiano' },
  hero: {
    label: 'Services',
    h1: 'Websites and video.',
    intro: 'New websites and a monthly plan to look after them; moving a site off WordPress, making it faster and easier to find on Google and in AI assistants, and a fixed-price audit for those who first want to know where their site stands; video editing for social media; and video projections for puppet theatre, classical concerts and ballet. Everything except the audit is quoted individually after a first look at the project.',
    navAria: 'Services',
  },
  overview: [
    { title: 'New website', text: 'A fast website for a business, an artist or an association, in one or more languages, with nothing to patch.', price: 'Quote on request' },
    { title: 'Website care plan', text: 'Hosting, small changes, monitoring and a monthly report, for one fixed monthly fee.', price: 'Monthly fee' },
    { title: 'Moving off WordPress', text: 'Your site rebuilt as a fast static site, with the same content and addresses, and nothing left to patch.', price: 'Quote on request' },
    { title: 'Performance, SEO and AI visibility', text: 'A faster site that ranks properly on Google and can be read and cited by AI assistants.', price: 'Quote on request' },
    { title: 'Website audit', text: 'A written report on security, speed, search, AI visibility and accessibility, with what to fix first.', price: '€29, fixed price' },
    { title: 'Video editing', text: 'Reels, Shorts and clips edited from your footage, with subtitles and a private review page.', price: 'Quote on request' },
    { title: 'Projections for puppet theatre', text: 'Video projections built into the set of a puppet or children\'s show, played live during every performance.', price: 'Quote on request', href: '/puppet-theatre/' },
    { title: 'Projections for classical music', text: 'A videotrack for concerts and ballet, designed for the piece and played live with the music.', price: 'Quote on request', href: '/classical-music/' },
  ].map((o, i) => ({ ...o, id: ids[i], n: `0${i + 1}` })),
  common: {
    askQuote: 'Ask for a quote',
    opensMail: 'Opens a pre-written e-mail to',
    included: 'What is included',
    recentSites: 'Recent sites',
    source: 'Source',
  },
  newSite: {
    lead: 'A new website for a business, an artist or an association: fast, in one or more languages, and with nothing to patch.',
    text: 'I design and build static websites, from scratch or from the material you already have. They load quickly, cost little to host, and have no database, plugins or admin login that need constant updates and protection.',
    included: [
      'A design made for your content, starting from websites and references you like',
      'The pages you need: gallery, video, events, menu, blog or shop links',
      'One or more languages (English, Italian, German, Polish and others), set up so Google shows each visitor the right one',
      'Contact form, and call, map and WhatsApp buttons that work on phones',
      'Google Search Console, Google Analytics, sitemap and structured data set up from the first day',
      'Readable by AI assistants such as ChatGPT, Claude, Perplexity and Gemini, with an llms.txt file and a clear AI crawler policy',
      'Fast, low-cost static hosting with HTTPS; your domain and e-mail set up or kept as they are',
      'A simple way to update content yourself, or updates handled for you with the care plan',
    ],
  },
  care: {
    lead: 'Your website looked after every month: hosting, small changes, checks and a short report, for one fixed monthly fee.',
    text: 'For sites I build or move, and for existing static sites. Problems are found before visitors notice them, and small changes do not need a new quote each time.',
    areas: [
      { title: 'Hosting and safety', items: ['Hosting, HTTPS certificate and domain renewal checked', 'The site monitored around the clock, with an alert if it goes down', 'Software and security settings kept up to date', 'Backups of the site and its content'] },
      { title: 'Changes', items: ['Small changes sent by e-mail: text, images, opening hours, events, new pages', 'A set number of changes each month, without a new quote each time', 'A reply within two working days'] },
      { title: 'Monthly report', items: ['Visitors, most-read pages and where people come from', 'The Google searches that show your site, and visits from AI assistants', 'Broken links and loading speed checked', 'A full website audit once a year'] },
    ],
    fee: 'The monthly fee depends on the size of the site and how often it changes. You can stop the plan at the end of any month, and the site and its files stay yours.',
  },
  wp: {
    lead: 'I rebuild WordPress websites as fast static sites, with the same content and addresses, and without the database, plugins and admin login that need constant updating and protection.',
    whyTitle: 'Why move',
    whyText: 'WordPress runs a large share of the web, which also makes it the most common target for automated attacks. The WordPress core is well maintained; most of the risk comes from plugins, themes and missed updates.',
    reasons: [
      {
        title: 'A large attack surface',
        text: 'Most WordPress sites depend on many third-party plugins, each maintained by a different developer. Patchstack counted 7,966 new security vulnerabilities in the WordPress ecosystem in 2024, 96% of them in plugins, and a third of them were made public before a fix existed.',
        source: { label: 'Patchstack, State of WordPress Security 2025', href: 'https://patchstack.com/whitepaper/state-of-wordpress-security-in-2025/' },
      },
      {
        title: 'Risk in the supply chain',
        text: 'In June 2024, attackers took over the accounts of several plugin developers on WordPress.org and pushed updates that silently created administrator accounts on the sites that installed them. Sites that updated promptly, as recommended, were the ones affected.',
        source: { label: 'Wordfence, June 2024', href: 'https://www.wordfence.com/blog/2024/06/supply-chain-attack-on-wordpress-org-plugins-leads-to-5-maliciously-compromised-wordpress-plugins/' },
      },
      { title: 'Continuous maintenance', text: 'A WordPress site runs code on the server for every visit and needs regular updates to the core, the theme, the plugins and PHP. When updates stop, the site becomes exposed. A static site has no database and no admin login to attack.' },
      { title: 'Uncertain governance', text: 'In 2024 a public dispute between Automattic and the hosting company WP Engine led WordPress.org to block WP Engine from its update servers and to take over a widely used plugin. For many owners it showed how much their site depends on decisions outside their control.' },
    ],
    included: [
      'All pages, posts, images and documents moved to the new site',
      'Same web addresses, or permanent redirects from the old ones, so search rankings and shared links keep working',
      'A design that matches the current site, or a refreshed one if you prefer',
      'Contact forms, galleries, video and multiple languages rebuilt without plugins',
      'A simple way to update content yourself, or updates handled for you',
      'Hosting on fast, low-cost static hosting with HTTPS, and your domain and e-mail left as they are',
      'Google Search Console and Analytics checked after the switch',
    ],
  },
  perf: {
    lead: 'A technical review and repair of an existing website, on any platform, so that it loads quickly, ranks properly on Google, and can be read and cited by AI assistants such as ChatGPT, Claude, Perplexity and Gemini.',
    text: 'More people now ask an AI assistant instead of searching. Those tools read websites the way search engines do, and they skip pages that are slow, hidden behind scripts or missing basic information.',
    areas: [
      { title: 'Speed', items: ['Core Web Vitals measured on real pages: loading (LCP), responsiveness (INP) and layout stability (CLS)', 'Images resized and converted to modern formats, loaded only when needed', 'Unused scripts, fonts and trackers removed; caching and compression set correctly'] },
      { title: 'Search engines', items: ['Titles, descriptions, headings and canonical addresses reviewed page by page', 'Sitemap, robots.txt, redirects and broken links fixed', 'Structured data (schema.org) so Google can show rich results', 'Google Search Console and Google Analytics set up or repaired'] },
      { title: 'AI assistants', items: ['Content that ChatGPT, Claude, Perplexity and Gemini can read without running scripts', 'An llms.txt file: a plain-text map of the site for AI tools', 'A clear policy for AI crawlers (GPTBot, ClaudeBot, PerplexityBot and others) in robots.txt', 'Social share cards so links look right on LinkedIn, WhatsApp and X'] },
    ],
    report: 'You receive a report with the measurements before and after, the list of changes made, and the points that need your decision.',
  },
  audit: {
    lead: 'A complete check of an existing website, delivered as a written report: what works, what is at risk, and what to fix first.',
    text: 'The audit changes nothing on the site. Every finding comes with the page where it occurs, why it matters and how to fix it, ranked by urgency, so you can act on it yourself, pass it to your current developer, or ask me to carry out the fixes.',
    areas: [
      { title: 'Security', text: 'Outdated software and plugins, HTTPS and certificate, security headers, exposed login pages and files that should not be public.' },
      { title: 'Speed', text: 'Core Web Vitals on mobile and desktop, page weight, images, scripts and fonts, and the slowest pages of the site.' },
      { title: 'Search engines', text: 'Indexing, titles and descriptions, headings, sitemap, robots.txt, redirects, broken links and structured data.' },
      { title: 'AI assistants', text: 'Whether ChatGPT, Claude, Perplexity and Gemini can read the content, the policy for AI crawlers, and llms.txt.' },
      { title: 'Accessibility', text: 'Contrast, text alternatives for images, keyboard navigation and form labels, checked against WCAG 2.2.' },
      { title: 'Mobile and content', text: 'Layout on phones and tablets, outdated or duplicate pages, missing contact details and privacy information.' },
    ],
    report: 'The report is a PDF in plain language, with a short summary for decision makers and the technical details for whoever does the work. It covers the whole site, whatever its size.',
    priceLabel: 'Fixed price, whole site',
    order: 'Order the audit',
    orderNote: 'Opens a pre-written order e-mail to {mail}. Payment by invoice.',
  },
  video: {
    lead: 'Short videos edited for social media and the web: Reels, Shorts and clips, in the formats each platform needs.',
    text: 'You send the footage with a private upload link, no account needed. I edit it in DaVinci Resolve and put each version on a private review page, where you can leave comments on exact frames. I apply the notes and send the next version until you approve it.',
    areas: [
      { title: 'Editing', items: ['Cut to the music and the story, in vertical 9:16 for Reels, TikTok and Shorts', 'Extra 16:9 or 1:1 versions for YouTube, websites and ads', 'Colour correction, titles, logo and sponsor elements'] },
      { title: 'Sound and subtitles', items: ['Audio cleaned and levelled, music placed in sync with the picture', 'Licensed or royalty-free music when needed', 'Subtitles in one or more languages, on the picture or as separate files'] },
      { title: 'Review and delivery', items: ['Each version on a private review page, with comments and drawings on exact frames', 'Numbered versions, so every note is applied to the right cut', 'Final files in the sizes and formats each platform needs'] },
    ],
  },
  steps: {
    title: 'How it works',
    items: [
      { n: '01', title: 'Your message', text: 'You send the pre-filled e-mail with your website address or a short description of the project.' },
      { n: '02', title: 'Review and quote', text: 'I look at the site or the footage and reply with a written proposal and a fixed quote. The audit has a fixed price, so you receive an invoice instead.' },
      { n: '03', title: 'The work', text: 'I carry out the agreed work. Website changes are made on a copy, and nothing changes on the live site until you approve it. Videos arrive version by version on a private review page.' },
      { n: '04', title: 'Handover', text: 'The site goes live with a short report of what was done, you receive the audit report, or the final video files are delivered. With the care plan, the monthly reports follow.' },
    ],
  },
  end: {
    label: 'Not sure which one you need?',
    lead: 'Start with the audit, or send me the address of your website and I will tell you what I would change first.',
    contactForm: 'Contact form',
  },
  mails: {
    newSite: mailto('Inquiry: a new website', ['Hello Jacopo,', '', 'I would like a new website and would appreciate a quote.', '', 'Business, project or person the site is for: ', 'Pages or sections I have in mind: ', 'Languages: ', 'Features (gallery, video, events, menu, blog, contact form, bookings): ', 'Do you already have a domain or e-mail address? ', 'Websites I like (links): ', 'Preferred timeframe: ', '', 'Anything else you should know: ', '', 'Kind regards,', '']),
    care: mailto('Inquiry: website care plan', ['Hello Jacopo,', '', 'I would like a monthly care plan for my website and would appreciate a quote.', '', 'Website address: ', 'Platform the site is built on (if known): ', 'How often the content changes, and what kind of changes: ', 'Current hosting provider: ', '', 'Anything else you should know: ', '', 'Kind regards,', '']),
    video: mailto('Inquiry: video editing', ['Hello Jacopo,', '', 'I would like a video edited and would appreciate a quote.', '', 'What the video is for (Reel, TikTok, Short, YouTube, website, sponsor): ', 'Approximate length of the final video: ', 'Amount of footage and how it was filmed (phone, camera, drone): ', 'Formats needed (9:16, 16:9, 1:1): ', 'Subtitles, and in which languages: ', 'Examples of videos I like (links): ', 'Deadline: ', '', 'Anything else you should know: ', '', 'Kind regards,', '']),
    migration: mailto('Inquiry: moving my website off WordPress', ['Hello Jacopo,', '', 'I would like to move my website away from WordPress and would appreciate a quote.', '', 'Website address: ', 'Approximate number of pages or posts: ', 'Features in use (blog, shop, contact forms, bookings, several languages, members area): ', 'Who updates the content, and how often: ', 'Current hosting provider: ', 'Preferred timeframe: ', '', 'Anything else you should know: ', '', 'Kind regards,', '']),
    performance: mailto('Inquiry: website performance, SEO and AI visibility', ['Hello Jacopo,', '', 'I would like my website to load faster and be easier to find on Google and in AI assistants, and would appreciate a quote.', '', 'Website address: ', 'Platform the site is built on (if known): ', 'Main goal (speed, Google ranking, visibility in ChatGPT / Perplexity / Gemini, all of these): ', 'Do you have access to Google Search Console or Google Analytics? ', 'Preferred timeframe: ', '', 'Anything else you should know: ', '', 'Kind regards,', '']),
    audit: mailto('Order: website audit', ['Hello Jacopo,', '', 'I would like to order the website audit (EUR 29).', '', 'Website address: ', 'Approximate number of pages: ', 'Platform the site is built on (if known): ', 'What concerns me most (security, speed, Google ranking, AI visibility, accessibility): ', '', 'Invoice details', 'Name or company: ', 'Address: ', 'VAT number (if any): ', '', 'Anything else you should know: ', '', 'Kind regards,', '']),
    general: mailto('Inquiry: website services', ['Hello Jacopo,', '', 'I am interested in your services.', '', 'Website address (if any): ', 'What I would like to achieve: ', '', 'Kind regards,', '']),
  },
};

const it: ServicesCopy = {
  htmlLang: 'it',
  path: '/services/it/',
  meta: {
    title: 'Servizi',
    description: 'Servizi di Jacopo Castellano: nuovi siti web, piano di assistenza mensile, migrazione da WordPress, velocità, SEO e visibilità nelle IA, audit dei siti e montaggio video per i social.',
  },
  switchTo: { lang: 'en', label: 'EN', path: '/services/', aria: 'Read this page in English' },
  hero: {
    label: 'Servizi',
    h1: 'Siti web e video.',
    intro: 'Nuovi siti web e un piano mensile per curarli; il passaggio da WordPress a un sito più sicuro, un sito più veloce e più facile da trovare su Google e negli assistenti IA, e un audit a prezzo fisso per chi vuole prima sapere com\'è messo il proprio sito; il montaggio video per i social; e le proiezioni video per il teatro di figura, i concerti di musica classica e il balletto. Tutto, tranne l\'audit, ha un preventivo su misura dopo un primo sguardo al progetto.',
    navAria: 'Servizi',
  },
  overview: [
    { title: 'Nuovo sito web', text: 'Un sito veloce per un\'attività, un artista o un\'associazione, in una o più lingue, senza nulla da aggiornare di continuo.', price: 'Preventivo su richiesta' },
    { title: 'Piano di assistenza', text: 'Hosting, piccole modifiche, monitoraggio e un report mensile, con un canone mensile fisso.', price: 'Canone mensile' },
    { title: 'Via da WordPress', text: 'Il tuo sito ricostruito come sito statico veloce, con gli stessi contenuti e indirizzi, e nulla da aggiornare di continuo.', price: 'Preventivo su richiesta' },
    { title: 'Velocità, SEO e visibilità nelle IA', text: 'Un sito più veloce, ben posizionato su Google e leggibile e citabile dagli assistenti IA.', price: 'Preventivo su richiesta' },
    { title: 'Audit del sito', text: 'Un report scritto su sicurezza, velocità, ricerca, visibilità nelle IA e accessibilità, con le priorità di intervento.', price: '29 €, prezzo fisso' },
    { title: 'Montaggio video', text: 'Reel, Shorts e clip montati dal tuo girato, con sottotitoli e una pagina privata di revisione.', price: 'Preventivo su richiesta' },
    { title: 'Proiezioni per il teatro di figura', text: 'Proiezioni video integrate nella scenografia di uno spettacolo di burattini o per bambini, suonate dal vivo a ogni replica.', price: 'Preventivo su richiesta', href: '/puppet-theatre/' },
    { title: 'Proiezioni per la musica classica', text: 'Una traccia video per concerti e balletti, pensata per il brano e suonata dal vivo con la musica.', price: 'Preventivo su richiesta', href: '/classical-music/' },
  ].map((o, i) => ({ ...o, id: ids[i], n: `0${i + 1}` })),
  common: {
    askQuote: 'Chiedi un preventivo',
    opensMail: 'Apre un\'e-mail già compilata a',
    included: 'Cosa è incluso',
    recentSites: 'Siti recenti',
    source: 'Fonte',
  },
  newSite: {
    lead: 'Un nuovo sito web per un\'attività, un artista o un\'associazione: veloce, in una o più lingue, e senza nulla da aggiornare di continuo.',
    text: 'Progetto e realizzo siti statici, da zero o partendo dal materiale che hai già. Si caricano velocemente, costano poco di hosting e non hanno database, plugin o pannelli di amministrazione da aggiornare e proteggere di continuo.',
    included: [
      'Una grafica pensata per i tuoi contenuti, partendo da siti e riferimenti che ti piacciono',
      'Le pagine che ti servono: galleria, video, eventi, menu, blog o link al negozio',
      'Una o più lingue (italiano, inglese, tedesco, polacco e altre), impostate in modo che Google mostri a ogni visitatore quella giusta',
      'Modulo di contatto e pulsanti per chiamata, mappa e WhatsApp che funzionano sul telefono',
      'Google Search Console, Google Analytics, sitemap e dati strutturati impostati dal primo giorno',
      'Leggibile dagli assistenti IA come ChatGPT, Claude, Perplexity e Gemini, con un file llms.txt e regole chiare per i crawler IA',
      'Hosting statico veloce ed economico con HTTPS; dominio ed e-mail configurati o lasciati come sono',
      'Un modo semplice per aggiornare i contenuti in autonomia, oppure aggiornamenti fatti da me con il piano di assistenza',
    ],
  },
  care: {
    lead: 'Il tuo sito curato ogni mese: hosting, piccole modifiche, controlli e un breve report, con un canone mensile fisso.',
    text: 'Per i siti che realizzo o trasferisco, e per siti statici già esistenti. I problemi vengono trovati prima che i visitatori se ne accorgano, e le piccole modifiche non richiedono ogni volta un nuovo preventivo.',
    areas: [
      { title: 'Hosting e sicurezza', items: ['Hosting, certificato HTTPS e rinnovo del dominio controllati', 'Il sito monitorato giorno e notte, con un avviso se va offline', 'Software e impostazioni di sicurezza sempre aggiornati', 'Backup del sito e dei suoi contenuti'] },
      { title: 'Modifiche', items: ['Piccole modifiche inviate per e-mail: testi, immagini, orari, eventi, nuove pagine', 'Un numero fisso di modifiche al mese, senza un nuovo preventivo ogni volta', 'Risposta entro due giorni lavorativi'] },
      { title: 'Report mensile', items: ['Visitatori, pagine più lette e da dove arrivano le persone', 'Le ricerche Google in cui compare il tuo sito, e le visite dagli assistenti IA', 'Controllo dei link non funzionanti e della velocità di caricamento', 'Un audit completo del sito una volta all\'anno'] },
    ],
    fee: 'Il canone mensile dipende dalle dimensioni del sito e da quanto spesso cambia. Puoi interrompere il piano alla fine di qualsiasi mese, e il sito e i suoi file restano tuoi.',
  },
  wp: {
    lead: 'Ricostruisco i siti WordPress come siti statici veloci, con gli stessi contenuti e indirizzi, e senza il database, i plugin e il pannello di amministrazione da aggiornare e proteggere di continuo.',
    whyTitle: 'Perché cambiare',
    whyText: 'WordPress fa funzionare una grande parte del web, e per questo è anche il bersaglio più comune degli attacchi automatici. Il nucleo di WordPress è ben mantenuto; la maggior parte del rischio viene da plugin, temi e aggiornamenti mancati.',
    reasons: [
      {
        title: 'Un\'ampia superficie di attacco',
        text: 'La maggior parte dei siti WordPress dipende da molti plugin di terze parti, ognuno mantenuto da uno sviluppatore diverso. Patchstack ha contato 7.966 nuove vulnerabilità di sicurezza nell\'ecosistema WordPress nel 2024, il 96% nei plugin, e un terzo è stato reso pubblico prima che esistesse una correzione.',
        source: { label: 'Patchstack, State of WordPress Security 2025', href: 'https://patchstack.com/whitepaper/state-of-wordpress-security-in-2025/' },
      },
      {
        title: 'Rischio nella catena di fornitura',
        text: 'Nel giugno 2024 alcuni attaccanti hanno preso il controllo degli account di diversi sviluppatori di plugin su WordPress.org e hanno pubblicato aggiornamenti che creavano di nascosto account amministratore sui siti che li installavano. I siti colpiti erano proprio quelli che si aggiornavano subito, come raccomandato.',
        source: { label: 'Wordfence, giugno 2024', href: 'https://www.wordfence.com/blog/2024/06/supply-chain-attack-on-wordpress-org-plugins-leads-to-5-maliciously-compromised-wordpress-plugins/' },
      },
      { title: 'Manutenzione continua', text: 'Un sito WordPress esegue codice sul server a ogni visita e ha bisogno di aggiornamenti regolari del nucleo, del tema, dei plugin e di PHP. Quando gli aggiornamenti si fermano, il sito resta esposto. Un sito statico non ha database né pannello di accesso da attaccare.' },
      { title: 'Una gestione incerta', text: 'Nel 2024 una disputa pubblica tra Automattic e la società di hosting WP Engine ha portato WordPress.org a bloccare a WP Engine l\'accesso ai server di aggiornamento e a prendere il controllo di un plugin molto diffuso. Per molti proprietari ha mostrato quanto il loro sito dipenda da decisioni fuori dal loro controllo.' },
    ],
    included: [
      'Tutte le pagine, gli articoli, le immagini e i documenti trasferiti nel nuovo sito',
      'Gli stessi indirizzi web, o reindirizzamenti permanenti dai vecchi, così posizionamento su Google e link condivisi continuano a funzionare',
      'Una grafica uguale a quella attuale, o rinnovata se preferisci',
      'Moduli di contatto, gallerie, video e più lingue ricostruiti senza plugin',
      'Un modo semplice per aggiornare i contenuti in autonomia, oppure aggiornamenti fatti da me',
      'Hosting statico veloce ed economico con HTTPS, con dominio ed e-mail lasciati come sono',
      'Google Search Console e Analytics controllati dopo il passaggio',
    ],
  },
  perf: {
    lead: 'Una revisione tecnica e la sistemazione di un sito esistente, su qualsiasi piattaforma, perché si carichi velocemente, si posizioni bene su Google e possa essere letto e citato da assistenti IA come ChatGPT, Claude, Perplexity e Gemini.',
    text: 'Sempre più persone chiedono a un assistente IA invece di cercare su Google. Questi strumenti leggono i siti come fanno i motori di ricerca, e saltano le pagine lente, nascoste dietro script o prive di informazioni di base.',
    areas: [
      { title: 'Velocità', items: ['Core Web Vitals misurati su pagine reali: caricamento (LCP), reattività (INP) e stabilità del layout (CLS)', 'Immagini ridimensionate e convertite in formati moderni, caricate solo quando servono', 'Script, font e tracker inutili rimossi; cache e compressione impostate correttamente'] },
      { title: 'Motori di ricerca', items: ['Titoli, descrizioni, intestazioni e indirizzi canonici controllati pagina per pagina', 'Sitemap, robots.txt, reindirizzamenti e link non funzionanti sistemati', 'Dati strutturati (schema.org) perché Google possa mostrare risultati arricchiti', 'Google Search Console e Google Analytics impostati o riparati'] },
      { title: 'Assistenti IA', items: ['Contenuti che ChatGPT, Claude, Perplexity e Gemini possono leggere senza eseguire script', 'Un file llms.txt: una mappa in testo semplice del sito per gli strumenti IA', 'Regole chiare per i crawler IA (GPTBot, ClaudeBot, PerplexityBot e altri) nel robots.txt', 'Anteprime social, perché i link appaiano bene su LinkedIn, WhatsApp e X'] },
    ],
    report: 'Ricevi un report con le misurazioni prima e dopo, l\'elenco delle modifiche fatte e i punti che richiedono una tua decisione.',
  },
  audit: {
    lead: 'Un controllo completo di un sito esistente, consegnato come report scritto: cosa funziona, cosa è a rischio e cosa sistemare per primo.',
    text: 'L\'audit non modifica nulla sul sito. Ogni problema riporta la pagina in cui si trova, perché è importante e come risolverlo, in ordine di urgenza, così puoi intervenire in autonomia, passarlo al tuo sviluppatore attuale o chiedere a me di fare le correzioni.',
    areas: [
      { title: 'Sicurezza', text: 'Software e plugin non aggiornati, HTTPS e certificato, intestazioni di sicurezza, pagine di accesso esposte e file che non dovrebbero essere pubblici.' },
      { title: 'Velocità', text: 'Core Web Vitals su mobile e desktop, peso delle pagine, immagini, script e font, e le pagine più lente del sito.' },
      { title: 'Motori di ricerca', text: 'Indicizzazione, titoli e descrizioni, intestazioni, sitemap, robots.txt, reindirizzamenti, link non funzionanti e dati strutturati.' },
      { title: 'Assistenti IA', text: 'Se ChatGPT, Claude, Perplexity e Gemini riescono a leggere i contenuti, le regole per i crawler IA e il file llms.txt.' },
      { title: 'Accessibilità', text: 'Contrasto, testi alternativi per le immagini, navigazione da tastiera ed etichette dei moduli, verificati secondo le WCAG 2.2.' },
      { title: 'Mobile e contenuti', text: 'Impaginazione su telefoni e tablet, pagine vecchie o duplicate, recapiti e informativa privacy mancanti.' },
    ],
    report: 'Il report è un PDF in linguaggio semplice, con un breve riepilogo per chi decide e i dettagli tecnici per chi farà il lavoro. Copre tutto il sito, qualunque sia la sua dimensione.',
    priceLabel: 'Prezzo fisso, tutto il sito',
    order: 'Ordina l\'audit',
    orderNote: 'Apre un\'e-mail d\'ordine già compilata a {mail}. Pagamento con fattura.',
  },
  video: {
    lead: 'Video brevi montati per i social e il web: Reel, Shorts e clip, nei formati richiesti da ogni piattaforma.',
    text: 'Mi invii il girato con un link di caricamento privato, senza bisogno di account. Lo monto in DaVinci Resolve e metto ogni versione su una pagina privata di revisione, dove puoi lasciare commenti su fotogrammi precisi. Applico le note e ti invio la versione successiva fino alla tua approvazione.',
    areas: [
      { title: 'Montaggio', items: ['Montato sulla musica e sulla storia, in verticale 9:16 per Reel, TikTok e Shorts', 'Versioni aggiuntive 16:9 o 1:1 per YouTube, siti web e pubblicità', 'Correzione colore, titoli, logo ed elementi degli sponsor'] },
      { title: 'Audio e sottotitoli', items: ['Audio pulito e livellato, musica a tempo con le immagini', 'Musica con licenza o royalty-free quando serve', 'Sottotitoli in una o più lingue, sull\'immagine o come file separati'] },
      { title: 'Revisione e consegna', items: ['Ogni versione su una pagina privata di revisione, con commenti e disegni su fotogrammi precisi', 'Versioni numerate, così ogni nota viene applicata al montaggio giusto', 'File finali nelle dimensioni e nei formati richiesti da ogni piattaforma'] },
    ],
  },
  steps: {
    title: 'Come funziona',
    items: [
      { n: '01', title: 'Il tuo messaggio', text: 'Mi invii l\'e-mail già compilata con l\'indirizzo del tuo sito o una breve descrizione del progetto.' },
      { n: '02', title: 'Analisi e preventivo', text: 'Guardo il sito o il girato e rispondo con una proposta scritta e un preventivo fisso. L\'audit ha un prezzo fisso, quindi ricevi direttamente la fattura.' },
      { n: '03', title: 'Il lavoro', text: 'Svolgo il lavoro concordato. Le modifiche al sito vengono fatte su una copia, e nulla cambia sul sito online finché non le approvi. I video arrivano versione dopo versione su una pagina privata di revisione.' },
      { n: '04', title: 'Consegna', text: 'Il sito va online con un breve report di quanto fatto, ricevi il report dell\'audit, oppure ti vengono consegnati i file video finali. Con il piano di assistenza seguono i report mensili.' },
    ],
  },
  end: {
    label: 'Non sai quale ti serve?',
    lead: 'Inizia con l\'audit, oppure mandami l\'indirizzo del tuo sito e ti dirò cosa cambierei per primo.',
    contactForm: 'Modulo di contatto',
  },
  mails: {
    newSite: mailto('Richiesta: un nuovo sito web', ['Buongiorno Jacopo,', '', 'vorrei un nuovo sito web e gradirei un preventivo.', '', 'Attività, progetto o persona a cui è destinato il sito: ', 'Pagine o sezioni che ho in mente: ', 'Lingue: ', 'Funzioni (galleria, video, eventi, menu, blog, modulo di contatto, prenotazioni): ', 'Ho già un dominio o un indirizzo e-mail? ', 'Siti che mi piacciono (link): ', 'Tempi desiderati: ', '', 'Altro che dovresti sapere: ', '', 'Cordiali saluti,', '']),
    care: mailto('Richiesta: piano di assistenza per il sito', ['Buongiorno Jacopo,', '', 'vorrei un piano di assistenza mensile per il mio sito e gradirei un preventivo.', '', 'Indirizzo del sito: ', 'Piattaforma su cui è costruito il sito (se la conosco): ', 'Quanto spesso cambiano i contenuti, e che tipo di modifiche: ', 'Fornitore di hosting attuale: ', '', 'Altro che dovresti sapere: ', '', 'Cordiali saluti,', '']),
    video: mailto('Richiesta: montaggio video', ['Buongiorno Jacopo,', '', 'vorrei far montare un video e gradirei un preventivo.', '', 'A cosa serve il video (Reel, TikTok, Short, YouTube, sito web, sponsor): ', 'Durata indicativa del video finale: ', 'Quantità di girato e come è stato ripreso (telefono, fotocamera, drone): ', 'Formati necessari (9:16, 16:9, 1:1): ', 'Sottotitoli, e in quali lingue: ', 'Esempi di video che mi piacciono (link): ', 'Scadenza: ', '', 'Altro che dovresti sapere: ', '', 'Cordiali saluti,', '']),
    migration: mailto('Richiesta: trasferire il mio sito da WordPress', ['Buongiorno Jacopo,', '', 'vorrei trasferire il mio sito da WordPress e gradirei un preventivo.', '', 'Indirizzo del sito: ', 'Numero indicativo di pagine o articoli: ', 'Funzioni in uso (blog, negozio, moduli di contatto, prenotazioni, più lingue, area riservata): ', 'Chi aggiorna i contenuti, e quanto spesso: ', 'Fornitore di hosting attuale: ', 'Tempi desiderati: ', '', 'Altro che dovresti sapere: ', '', 'Cordiali saluti,', '']),
    performance: mailto('Richiesta: velocità, SEO e visibilità nelle IA', ['Buongiorno Jacopo,', '', 'vorrei che il mio sito fosse più veloce e più facile da trovare su Google e negli assistenti IA, e gradirei un preventivo.', '', 'Indirizzo del sito: ', 'Piattaforma su cui è costruito il sito (se la conosco): ', 'Obiettivo principale (velocità, posizionamento su Google, visibilità in ChatGPT / Perplexity / Gemini, tutti questi): ', 'Ho accesso a Google Search Console o Google Analytics? ', 'Tempi desiderati: ', '', 'Altro che dovresti sapere: ', '', 'Cordiali saluti,', '']),
    audit: mailto('Ordine: audit del sito', ['Buongiorno Jacopo,', '', 'vorrei ordinare l\'audit del sito (29 EUR).', '', 'Indirizzo del sito: ', 'Numero indicativo di pagine: ', 'Piattaforma su cui è costruito il sito (se la conosco): ', 'Cosa mi preoccupa di più (sicurezza, velocità, posizionamento su Google, visibilità nelle IA, accessibilità): ', '', 'Dati per la fattura', 'Nome o ragione sociale: ', 'Indirizzo: ', 'Partita IVA o codice fiscale: ', '', 'Altro che dovresti sapere: ', '', 'Cordiali saluti,', '']),
    general: mailto('Richiesta: servizi per siti web', ['Buongiorno Jacopo,', '', 'mi interessano i tuoi servizi.', '', 'Indirizzo del sito (se c\'è): ', 'Cosa vorrei ottenere: ', '', 'Cordiali saluti,', '']),
  },
};

export const servicesCopy: Record<Lang, ServicesCopy> = { en, it };
