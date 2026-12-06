const SOBHA = 'https://www.sobha.com/wp-content/uploads';
const BRIGADE = 'https://d1di04ifehjy6m.cloudfront.net/media/filer_public';

export const HERO_SLIDES = [
  `${BRIGADE}/35/42/3542d02f-5763-4537-be29-3926a8ba8e43/aerial-day_hr.webp`,
  `${SOBHA}/2021/03/SOBHA-Dream-Acres-New-Tower.webp`,
  `${BRIGADE}/45/25/452579bf-8850-4435-a2f8-df79400c0f8a/infinity_pool_hr.webp`,
  `${BRIGADE}/00/fb/00fba7b3-67a1-433f-b356-46fcd39986f0/aerial-night_hr.webp`,
];

export const CATEGORIES = [
  { name: 'Apartments', count: '8,500+ listings', to: '/search?types=Apartment', img: `${SOBHA}/2021/03/SOBHA-Dream-Acres-New-Tower.webp`, tint: '#1a3c3c' },
  { name: 'Villas & Houses', count: '2,100+ listings', to: '/search?types=Villa', img: `${SOBHA}/2020/09/0001_Entry-gate-2-1.webp`, tint: '#2a1c0a' },
  { name: 'Commercial', count: '1,800+ listings', to: '/search?types=Office', img: `${BRIGADE}/b3/3c/b33c33b7-2028-4461-8f58-775be063240e/community-building_hr.webp`, tint: '#1B1464' },
  { name: 'New Projects', count: '450+ projects', to: '/search?new=1', img: `${BRIGADE}/35/42/3542d02f-5763-4537-be29-3926a8ba8e43/aerial-day_hr.webp`, tint: '#8B6914' },
];

export const BUILDERS = ['Sobha', 'Brigade Group', 'Prestige Group', 'Godrej Properties', 'Assetz', 'Puravankara', 'Salarpuria Sattva', 'Mantri Developers', 'Adarsh Developers', 'Sattva Group'];

export const TRUST = [
  { icon: 'shield', title: 'Identity Verified', desc: 'Every professional undergoes identity and credential checks. We tell you exactly what was verified.' },
  { icon: 'doc', title: 'Listing Content Reviewed', desc: 'Listings are checked for required fields, accurate media and consistency before they go live.' },
  { icon: 'check', title: 'Availability Confirmed', desc: 'Availability is confirmed with a date stamp. Stale or unconfirmed listings are clearly marked.' },
];

export const STEPS = [
  { n: '01', t: 'Search', d: 'Find homes by area, project or builder with smart filters and a live map.' },
  { n: '02', t: 'Compare', d: 'Save favourites and compare up to three properties side by side.' },
  { n: '03', t: 'Enquire', d: 'Send an enquiry or book a site visit in one tap on WhatsApp.' },
  { n: '04', t: 'Visit', d: 'A verified agent walks you through the property and the paperwork.' },
  { n: '05', t: 'Move in', d: 'Close with full transparency on price, documents and timelines.' },
];

export const PRO_CARDS = [
  { n: '01', t: 'For Property Owners', d: 'List your property for free, reach qualified buyers and tenants, and track enquiries from one place.', c: 'List your property', to: '/post-property' },
  { n: '02', t: 'For Agents & Agencies', d: 'Get verified, receive qualified leads and respond faster with Eeloka’s tools.', c: 'Join as an agent', to: '/register?role=agent' },
  { n: '03', t: 'For Developers', d: 'Showcase projects to serious buyers across Bangalore with verified listings.', c: 'List your project', to: '/post-property?mode=builder' },
];

export const TESTIMONIALS = [
  { text: 'Eeloka gave us complete clarity on what was verified about each listing. No other platform explained their checks this transparently.', name: 'Sarah M.', role: 'Home buyer, Whitefield' },
  { text: 'I listed my apartment on a Monday and had three verified enquiries by Wednesday. The WhatsApp updates made it effortless.', name: 'Ramesh K.', role: 'Owner, Koramangala' },
  { text: 'As an agent, the lead quality is noticeably better. Buyers arrive knowing what they want and what was checked.', name: 'Rahul K.', role: 'Agent, Indiranagar' },
  { text: 'We listed our project and the enquiries started the same week. The approval process is quick and professional.', name: 'Deepak J.', role: 'Developer, Sarjapur Road' },
];

export const HERO_STATS = [
  { n: 12500, s: '+', l: 'Verified listings' },
  { n: 85, s: '+', l: 'Localities covered' },
  { n: 4200, s: '+', l: 'Trusted agents' },
  { n: 98, s: '%', l: 'Happy customers' },
];
