/* Yuevaan AI Assistant — Knowledge Base
   Edit company details, projects, starter chips, and replies here.
   Works identically over both HTTPS and local file:// without extra network calls. */
'use strict';

window.YUEVAAN_CHAT_KB = {
  company: 'Yuevaan IT Consultancy',
  whatsappUrl: 'https://wa.me/97517585383',
  phonePrimary: '+975-17585383',
  emailPrimary: 'info@yuevaanconsultancy.bt',
  officeTimezone: 'Asia/Thimphu',
  officeHoursSummary: 'Mon–Fri 9:00 AM – 5:00 PM · Sat 9:00 AM – 1:00 PM (Sun closed, Bhutan Time)',
  greeting: 'Kuzuzangpo! I am the Yuevaan AI Assistant. How can I help you?',

  starterChips: [
    { label: 'Our Services', query: 'What services do you offer?', icon: 'services' },
    { label: '19 Projects', query: 'Show me your portfolio and past projects', icon: 'portfolio' },
    { label: 'Get a Quote', query: 'How can I get a quote or start a project?', icon: 'quote' },
    { label: 'Contact & Hours', query: 'How can I contact your Thimphu office?', icon: 'hours' },
  ],

  projects: [
    {
      keys: ['aws', 'zimdra', 'cloud migration'],
      text: 'AWS Cloud Migration Platform (2024–25) — migrated legacy systems to scalable AWS cloud infrastructure for Zimdra, Druk School, Zero Waste Bhutan (NEC), automobile industries, corporate enterprises, government agencies, and private institutions.',
      filter: 'cloud',
      service: 'Cloud & migration',
    },
    {
      keys: ['druk school', 'drukschool', 'school management', 'school erp'],
      text: 'School Management System — Druk School (2024) — centralized web platform digitizing academic, administrative, and financial operations for Druk School.',
      filter: 'web',
      service: 'ERP implementation',
    },
    {
      keys: ['zerowaste', 'zero waste', 'waste management'],
      text: 'Bhutan Zerowaste App (2024) — environmental conservation mobile application built for the National Environment Commission (NEC) & Zero Waste Bhutan to promote sustainable waste management, community reporting, and monitoring.',
      filter: 'mobile',
      service: 'Mobile application',
    },
    {
      keys: ['invest bhutan', 'moice', 'fdi', 'investment portal'],
      text: 'Invest Bhutan (2024) — digital investment promotion platform built for Invest Bhutan under the Ministry of Industry, Commerce & Employment (MoICE), funded by the Asian Development Bank (ADB).',
      filter: 'web',
      service: 'Web application',
    },
    {
      keys: ['innovate bhutan', 'mentor', 'mentee', 'youth development fund'],
      text: 'Innovate Bhutan Mentor & Mentee Online Platform (2024) — built with Innovate Bhutan & Bhutan Youth Development Fund to connect mentors, entrepreneurs, innovators, startups, students, and professionals for structured mentorship and knowledge sharing.',
      filter: 'web',
      service: 'Web application',
    },
    {
      keys: ['kgumsb', 'epayment', 'e-payment', 'medical sciences'],
      text: 'ePayment & Project Management System (2024) — built for Khesar Gyalpo University of Medical Sciences of Bhutan (KGUMSB), providing unified access to online payments, research grants, collaborations, and member services.',
      filter: 'web',
      service: 'System integration',
    },
    {
      keys: ['dcsi', 'product list', 'product directory', 'cottage'],
      text: 'Bhutan Product List — DCSI (2024) — national directory built for the Department of Cottage & Small Industry (DCSI, MoICE) showcasing authentic Made in Bhutan products with producer profiles, pricing, and catalog specifications.',
      filter: 'web',
      service: 'Web application',
    },
    {
      keys: ['hotel pos', 'hotel', 'pos', 'point of sale', 'hospitality'],
      text: 'Hotel POS System (2024) — complete Point of Sale, billing, table ordering, inventory, and property management solution built for Bhutan’s hospitality industry.',
      filter: 'web',
      service: 'ERP implementation',
    },
    {
      keys: ['unicef', 'mandala', 'child mandala'],
      text: 'Child Mandala App (2023) — educational iOS & Android mobile application developed in partnership with UNICEF Bhutan to support early childhood learning and development.',
      filter: 'mobile',
      service: 'Mobile application',
    },
    {
      keys: ['ricbl', 'ricb', 'insurance'],
      text: 'RICBL Mobile Application (2023) — mobile app for the Royal Insurance Corporation of Bhutan Limited enabling digital access to insurance, claims, and financial services.',
      filter: 'mobile',
      service: 'Mobile application',
    },
    {
      keys: ['nbsap', 'undp'],
      text: 'NBSAP Platform — UNDP Bhutan (2023) — National Biodiversity Strategies and Action Plan platform developed for UNDP Bhutan to track national conservation and biodiversity goals.',
      filter: 'web',
      service: 'Web application',
    },
    {
      keys: ['chm', 'clearing-house', 'clearing house', 'biodiversity', 'nbc'],
      text: 'Biodiversity User List / CHM (2023) — two-way Clearing-House Mechanism information exchange platform built for the National Biodiversity Center (NBC) supporting national planning and Convention on Biological Diversity (CBD) reporting.',
      filter: 'web',
      service: 'Web application',
    },
    {
      keys: ['bcci', 'chamber of commerce', 'membership database'],
      text: 'BCCI Membership Database System (2023) — digital business registration and membership certification system built for the Bhutan Chamber of Commerce & Industry (BCCI).',
      filter: 'web',
      service: 'Web application',
    },
    {
      keys: ['rim', 'result management', 'royal institute of management'],
      text: 'Result Management System for RIM (2023) — centralized platform for the Royal Institute of Management (RIM) managing assessments, examinations, marks entry, automated grading, and result publication.',
      filter: 'web',
      service: 'Web application',
    },
    {
      keys: ['bob', 'bank of bhutan', 'barcode'],
      text: 'Barcode Scanning Mobile App for BOB (2023) — smartphone camera barcode scanning app for Bank of Bhutan (BoB), integrated with inventory, sales, and asset management for instant updates.',
      filter: 'mobile',
      service: 'Mobile application',
    },
    {
      keys: ['ocp', 'ccms', 'consumer protection', 'grievance'],
      text: 'Office of Consumer Protection — OCP / CCMS (2023) — digital platform for consumer rights protection, public grievance redressal, and complaint management across Bhutan.',
      filter: 'web',
      service: 'Web application',
    },
    {
      keys: ['bmf', 'media foundation', 'radiola'],
      text: 'Bhutan Media Foundation — BMF / Radiola (2023) — iOS & Android mobile application developed for media partners and journalists across Bhutan.',
      filter: 'mobile',
      service: 'Mobile application',
    },
    {
      keys: ['lims', 'laboratory', 'animal health', 'ncah', 'agriculture'],
      text: 'LIMS — Laboratory Information System (2022) — comprehensive laboratory information management system for sample intake and lab workflows, developed for the Ministry of Agriculture & Forests / National Centre for Animal Health (NCAH).',
      filter: 'web',
      service: 'Web application',
    },
    {
      keys: ['cra', 'company registry', 'corporate regulatory'],
      text: 'Company Registry Authority — CRA (2021) — complete digital transformation solution for national business registration and compliance management for the Corporate Regulatory Authority of Bhutan.',
      filter: 'web',
      service: 'Web application',
    },
  ],

  projectFollowups: [
    { label: 'All 19 Projects', query: 'Show me your portfolio and past projects' },
    { label: 'How We Work', query: 'How does your delivery process work?' },
    { label: 'Get a Quote', query: 'How can I get a quote or start a project?' },
  ],

  intents: [
    {
      id: 'greeting',
      keywords: ['hi', 'hello', 'hey', 'kuzu', 'kuzuzangpo', 'good morning', 'good afternoon', 'good evening', 'greetings'],
      paragraphs: ['Kuzuzangpo! I am the Yuevaan AI Assistant. How can I help you?'],
      followups: [
        { label: 'Our Services', query: 'What services do you offer?' },
        { label: '19 Projects', query: 'Show me your portfolio and past projects' },
        { label: 'Office Hours', query: 'What are your office hours?' },
        { label: 'Start a Project', query: 'How can I get a quote or start a project?' },
      ],
    },
    {
      id: 'services',
      keywords: ['service', 'services', 'practice', 'practices', 'offer', 'do you do', 'what do you', 'capabilities', 'solutions', 'build', 'develop'],
      paragraphs: ['Yuevaan delivers end-to-end software and IT systems across six in-house practices. Tap any practice below to learn more:'],
      bullets: [
        'Web Applications — national registries, portals, LIMS & management platforms',
        'Mobile Applications — iOS & Android apps for public services, finance & education',
        'Cloud & Migration — AWS cloud architecture and legacy system migrations',
        'IT Infrastructure & Networking — secure enterprise deployments',
        'ERP Implementation — Finance, HR, Inventory, Sales, School ERP & Hotel POS',
        'System Integration — CRM, ERP, APIs, and ePayment gateways',
      ],
      actions: [
        { label: 'See Services Diagram', section: 'services' },
        { label: 'Start a Project →', section: 'contact' },
      ],
      followups: [
        { label: 'Web Apps (13)', query: 'Tell me about your web applications' },
        { label: 'Mobile Apps (5)', query: 'Tell me about your mobile apps' },
        { label: 'AWS Cloud', query: 'Tell me about AWS cloud migration' },
        { label: 'ERP & Integration', query: 'Tell me about ERP and system integration' },
      ],
    },
    {
      id: 'cloud',
      keywords: ['cloud', 'aws', 'migration', 'migrate', 'server', 'hosting', 'devops', 'infrastructure', 'network', 'networking'],
      paragraphs: [
        'We design and migrate legacy platforms onto scalable, secure AWS cloud infrastructure — trusted by Zimdra, Druk School, Zero Waste Bhutan (NEC), corporate enterprises, and government agencies.',
        'Our team also handles IT infrastructure, networking, and long-term operational support right from Thimphu.',
      ],
      actions: [
        { label: 'Filter Cloud Solutions', section: 'portfolio', filter: 'cloud' },
        { label: 'Enquire on Cloud Migration', section: 'contact', service: 'Cloud & migration' },
      ],
      followups: [
        { label: 'AWS Migration Project', query: 'Tell me about AWS Cloud Migration Platform' },
        { label: 'How We Work', query: 'How does your delivery process work?' },
        { label: 'Get a Quote', query: 'How can I get a quote or start a project?' },
      ],
    },
    {
      id: 'mobile',
      keywords: ['mobile', 'android', 'ios', 'flutter', 'app', 'apps', 'smartphone', 'iphone'],
      paragraphs: ['We build native and cross-platform iOS & Android applications deployed across Bhutan, including:'],
      bullets: [
        'Bhutan Zerowaste App (NEC, 2024)',
        'Child Mandala App (UNICEF Bhutan, 2023)',
        'RICBL Mobile Application (Royal Insurance Corp. of Bhutan, 2023)',
        'Barcode Scanning Mobile App (Bank of Bhutan, 2023)',
        'Bhutan Media Foundation — Radiola App (BMF, 2023)',
      ],
      actions: [
        { label: 'Filter Mobile Apps (5)', section: 'portfolio', filter: 'mobile' },
        { label: 'Discuss a Mobile App', section: 'contact', service: 'Mobile application' },
      ],
      followups: [
        { label: 'Child Mandala (UNICEF)', query: 'Tell me about Child Mandala App' },
        { label: 'RICBL App', query: 'Tell me about RICBL Mobile Application' },
        { label: 'Get a Quote', query: 'How can I get a quote or start a project?' },
      ],
    },
    {
      id: 'erp',
      keywords: ['erp', 'inventory', 'finance', 'hr', 'accounting', 'school', 'integration', 'integrate', 'integrating', 'system integration', 'connect', 'connecting', 'existing systems', 'api', 'crm'],
      paragraphs: [
        'We implement tailored ERP and operational platforms (Finance, HR, Inventory, Sales, School ERP, and Hotel POS) as well as API & ePayment integrations connecting your existing CRM, banking, and government registries.',
      ],
      actions: [
        { label: 'Enquire on ERP', section: 'contact', service: 'ERP implementation' },
        { label: 'View Web & ERP Projects', section: 'portfolio', filter: 'web' },
      ],
      followups: [
        { label: 'Druk School ERP', query: 'Tell me about Druk School Management System' },
        { label: 'Hotel POS', query: 'Tell me about Hotel POS System' },
        { label: 'KGUMSB ePayment', query: 'Tell me about KGUMSB ePayment' },
      ],
    },
    {
      id: 'web',
      keywords: ['web', 'website', 'portal', 'registry', 'system', 'systems', 'platform', 'software', 'custom'],
      paragraphs: [
        'We have 13 featured production web systems running across Bhutan — from national registries (CRA, LIMS, Invest Bhutan) and ePayment systems (KGUMSB) to education portals (Druk School, RIM), NBSAP & Biodiversity CHM, BCCI Membership DB, OCP, DCSI Product List, Innovate Bhutan, and Hotel POS.',
      ],
      actions: [
        { label: 'Filter Web Apps (13)', section: 'portfolio', filter: 'web' },
        { label: 'Discuss a Web Platform', section: 'contact', service: 'Web application' },
      ],
      followups: [
        { label: 'CRA Registry', query: 'Tell me about CRA' },
        { label: 'LIMS', query: 'Tell me about LIMS' },
        { label: 'Invest Bhutan', query: 'Tell me about Invest Bhutan' },
      ],
    },
    {
      id: 'portfolio',
      keywords: ['portfolio', 'project', 'projects', 'work', 'client', 'clients', 'delivered', 'experience', 'government', 'ministry', 'about', 'company', 'who are you', 'since'],
      paragraphs: [
        'Operating from Thimphu since 2017 (9 years), Yuevaan IT Consultancy has served 100+ organisations with 19 featured systems currently in production across Bhutan.',
        'Our clients include government agencies (MoICE, Ministry of Agriculture & Forests, NEC, NBC, OAG, OCP, CRA, NDI), international partners (UNICEF, UNDP, ADB), financial & corporate institutions (DHI, RICBL, Bank of Bhutan, Zimdra, BCCI), universities (KGUMSB, RIM), and NGOs (RSPN, BMF, Druk School).',
      ],
      actions: [
        { label: 'Browse All 19 Projects', section: 'portfolio', filter: 'all' },
        { label: 'Our Delivery Approach', section: 'approach' },
      ],
      followups: [
        { label: 'Web Apps (13)', query: 'Tell me about your web applications' },
        { label: 'Mobile Apps (5)', query: 'Tell me about your mobile apps' },
        { label: 'AWS Cloud', query: 'Tell me about AWS cloud migration' },
      ],
    },
    {
      id: 'process',
      keywords: ['process', 'approach', 'how do you work', 'how we work', 'timeline', 'sprint', 'support', 'maintenance', 'handover', 'training', 'warranty'],
      paragraphs: ['We follow a transparent three-phase delivery model designed for long-term reliability:'],
      bullets: [
        '01 Discover — two weeks mapping your workflow, auditing legacy data, and writing the exact technical scope & SLA',
        '02 Build — working software every 2 weeks on a live staging URL with security & QA',
        '03 Support — full documentation, hands-on staff training, and direct in-country Thimphu support',
      ],
      actions: [
        { label: 'See Delivery Phases', section: 'approach' },
        { label: 'Start a Project', section: 'contact' },
      ],
      followups: [
        { label: 'Get a Quote', query: 'How can I get a quote or start a project?' },
        { label: 'Our Services', query: 'What services do you offer?' },
        { label: 'Office Hours', query: 'What are your office hours?' },
      ],
    },
    {
      id: 'pricing',
      keywords: ['price', 'pricing', 'cost', 'quote', 'quotation', 'budget', 'estimate', 'how much', 'fee', 'rate', 'tender', 'rfp', 'proposal', 'start a project', 'hire'],
      paragraphs: [
        'Every system is scoped transparently based on your exact requirements, integrations, and timeline — whether it is a public tender/RFP or a private enterprise build.',
        'Share a short brief via our enquiry form or WhatsApp and our engineering leads will reply within one working day.',
      ],
      actions: [
        { label: 'Fill Project Enquiry →', section: 'contact' },
        { label: 'Chat on WhatsApp', whatsapp: true },
      ],
      followups: [
        { label: 'How We Work', query: 'How does your delivery process work?' },
        { label: '19 Projects', query: 'Show me your portfolio and past projects' },
        { label: 'Contact Details', query: 'How can I contact your Thimphu office?' },
      ],
    },
    {
      id: 'hours',
      keywords: ['office hours', 'working hours', 'business hours', 'opening hours', 'hour', 'hours', 'open', 'opening', 'close', 'closed', 'closing', 'timing', 'timings', 'what time', 'working day'],
      paragraphs: ['Our Thimphu office is currently {status} (Bhutan Time).'],
      bullets: [
        'Monday – Friday: 9:00 AM – 5:00 PM',
        'Saturday: 9:00 AM – 1:00 PM',
        'Sunday: Closed',
      ],
      actions: [
        { label: 'Contact & Map', section: 'contact' },
        { label: 'Chat on WhatsApp', whatsapp: true },
      ],
      followups: [
        { label: 'Contact Details', query: 'How can I contact your Thimphu office?' },
        { label: 'Start a Project', query: 'How can I get a quote or start a project?' },
      ],
    },
    {
      id: 'human',
      keywords: ['human', 'person', 'agent', 'staff', 'talk to someone', 'speak to someone', 'real person', 'representative'],
      paragraphs: [
        'You can reach our Thimphu engineering team directly on WhatsApp, by phone (+975-17585383 / +975-02-341120), or through our project enquiry form.',
      ],
      actions: [
        { label: 'Chat on WhatsApp', whatsapp: true },
        { label: 'Copy phone', copy: '+975-17585383' },
        { label: 'Open Contact Section', section: 'contact' },
      ],
      followups: [
        { label: 'Office Hours', query: 'What are your office hours?' },
        { label: 'Contact Details', query: 'How can I contact your Thimphu office?' },
      ],
    },
    {
      id: 'contact',
      keywords: ['contact', 'office', 'address', 'location', 'where', 'thimphu', 'phone', 'call', 'number', 'email', 'whatsapp', 'visit', 'map', 'direction', 'reach'],
      paragraphs: ['Visit or reach our Thimphu team directly (currently {status} in Bhutan Time):'],
      bullets: [
        'Office: NPPF Building, Rabten Lam, Block A, Site A, Floor 2nd & 3rd, Thimphu, Bhutan',
        'Phone: +975-17585383 · +975-02-341120',
        'Email: info@yuevaanconsultancy.bt · yuevaanconsultancy@gmail.com',
        'Hours: {hoursSummary}',
      ],
      actions: [
        { label: 'Open Contact & Map', section: 'contact' },
        { label: 'WhatsApp', whatsapp: true },
        { label: 'Copy email', copy: 'info@yuevaanconsultancy.bt' },
        { label: 'Copy phone', copy: '+975-17585383' },
      ],
      followups: [
        { label: 'Office Hours', query: 'What are your office hours?' },
        { label: 'Careers', query: 'Are you hiring or offering internships?' },
        { label: 'Start a Project', query: 'How can I get a quote or start a project?' },
      ],
    },
    {
      id: 'careers',
      keywords: ['job', 'jobs', 'career', 'careers', 'intern', 'internship', 'vacancy', 'vacancies', 'hiring', 'work with you', 'work for', 'cv', 'resume'],
      paragraphs: [
        'We are always glad to hear from engineers, designers, and IT specialists in Bhutan. Send your CV and portfolio to info@yuevaanconsultancy.bt and our team will review it for open roles or internships.',
      ],
      actions: [
        { label: 'Email info@yuevaanconsultancy.bt', href: 'mailto:info@yuevaanconsultancy.bt' },
        { label: 'Copy email', copy: 'info@yuevaanconsultancy.bt' },
      ],
      followups: [
        { label: 'Our Services', query: 'What services do you offer?' },
        { label: '19 Projects', query: 'Show me your portfolio and past projects' },
        { label: 'Contact Details', query: 'How can I contact your Thimphu office?' },
      ],
    },
    {
      id: 'privacy',
      keywords: ['privacy', 'cookie', 'cookies', 'data', 'security', 'safe', 'gdpr'],
      paragraphs: [
        'This website sets zero tracking cookies and zero third-party ad pixels. Right now this assistant runs locally in your browser without sending your messages to external servers.',
      ],
      actions: [
        { label: 'Read Privacy Policy', href: 'privacy.html' },
      ],
      followups: [
        { label: 'Our Services', query: 'What services do you offer?' },
        { label: 'Contact Details', query: 'How can I contact your Thimphu office?' },
      ],
    },
    {
      id: 'thanks',
      keywords: ['thank', 'thanks', 'kadrinchey', 'bye', 'goodbye', 'great', 'awesome'],
      paragraphs: [
        'You are very welcome! Let me know if you need anything else, or reach our Thimphu team anytime on WhatsApp or via the enquiry form.',
      ],
      actions: [
        { label: 'Start a Project', section: 'contact' },
        { label: 'Chat on WhatsApp', whatsapp: true },
      ],
      followups: [
        { label: 'Our Services', query: 'What services do you offer?' },
        { label: '19 Projects', query: 'Show me your portfolio and past projects' },
      ],
    },
  ],

  fallback: {
    paragraphs: [
      'I am not sure about that yet. Try picking a topic below, or reach our Thimphu team directly — we reply within one working day.',
    ],
    actions: [
      { label: 'Send Project Enquiry', section: 'contact' },
      { label: 'Chat on WhatsApp', whatsapp: true },
    ],
    followups: [
      { label: 'Our Services', query: 'What services do you offer?' },
      { label: '19 Projects', query: 'Show me your portfolio and past projects' },
      { label: 'Office Hours', query: 'What are your office hours?' },
      { label: 'Contact Details', query: 'How can I contact your Thimphu office?' },
    ],
  },
};
