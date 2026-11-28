import { Category, DocFormat, LibraryDocument, Promotion, Video } from './models';

/** Mock data. Deterministic so every fresh install sees the same 100 documents. */

export const SEED_CATEGORIES: Category[] = [
  { id: 'legal', name: 'Legal Templates', slug: 'legal-templates', color: '#7a3b2e', description: 'Contracts, agreements and notices drafted for everyday business.' },
  { id: 'business', name: 'Business Plans', slug: 'business-plans', color: '#2f5d50', description: 'Investor-ready plans, pitch outlines and strategy frameworks.' },
  { id: 'finance', name: 'Finance & Accounting', slug: 'finance-accounting', color: '#2b4a7a', description: 'Budgets, forecasts, ledgers and reporting models.' },
  { id: 'marketing', name: 'Marketing', slug: 'marketing', color: '#a3542a', description: 'Campaign plans, content calendars and brand playbooks.' },
  { id: 'hr', name: 'HR & Policies', slug: 'hr-policies', color: '#5b4a7a', description: 'Handbooks, onboarding kits and workplace policies.' },
  { id: 'realestate', name: 'Real Estate', slug: 'real-estate', color: '#6b5a2a', description: 'Leases, inspection checklists and property analysis tools.' },
  { id: 'tech', name: 'Technology', slug: 'technology', color: '#1f5f6f', description: 'Specs, runbooks, architecture records and IT policies.' },
  { id: 'education', name: 'Education', slug: 'education', color: '#7a2e55', description: 'Lesson plans, study guides and course outlines.' },
  { id: 'safety', name: 'Health & Safety', slug: 'health-safety', color: '#8a3a3a', description: 'Risk assessments, safety manuals and compliance logs.' },
  { id: 'personal', name: 'Personal Finance', slug: 'personal-finance', color: '#3d6b35', description: 'Household budgets, debt planners and savings trackers.' },
];

const TITLES: Record<string, string[]> = {
  legal: ['Mutual Non-Disclosure Agreement', 'Independent Contractor Agreement', 'Website Terms of Service', 'Privacy Policy Starter Kit', 'Commercial Lease Addendum', 'Cease and Desist Letter Pack', 'Partnership Agreement', 'Software License Agreement', 'Master Services Agreement', 'Demand Letter Templates'],
  business: ['Startup Business Plan', 'Lean Canvas Workbook', 'Investor Pitch Outline', 'Five-Year Strategic Plan', 'Coffee Shop Business Plan', 'SaaS Go-to-Market Plan', 'Franchise Feasibility Study', 'SWOT Analysis Toolkit', 'Board Meeting Agenda Set', 'Operating Plan Template'],
  finance: ['12-Month Cash Flow Forecast', 'Small Business Budget Model', 'Three-Statement Financial Model', 'Invoice & Receipt Bundle', 'Break-Even Analysis Calculator', 'Expense Report Templates', 'Month-End Close Checklist', 'Accounts Receivable Aging Report', 'Startup Cap Table Model', 'Payroll Register Template'],
  marketing: ['Social Media Content Calendar', 'Brand Style Guide Template', 'Email Campaign Planner', 'Marketing Plan Blueprint', 'Customer Persona Worksheets', 'SEO Audit Checklist', 'Product Launch Playbook', 'Press Release Template Pack', 'Influencer Outreach Kit', 'Competitor Analysis Matrix'],
  hr: ['Employee Handbook', 'New Hire Onboarding Kit', 'Performance Review Forms', 'Remote Work Policy', 'Job Description Library', 'Interview Scorecard Set', 'PTO Tracking Workbook', 'Exit Interview Questionnaire', 'Code of Conduct Template', 'Training Needs Assessment'],
  realestate: ['Residential Lease Agreement', 'Rental Property Analyzer', 'Move-In Inspection Checklist', 'Property Management Agreement', 'Flip Budget Calculator', 'Tenant Application Packet', 'Open House Sign-In Sheets', 'Comparable Sales Worksheet', 'Landlord Notice Templates', 'Short-Term Rental Guidebook'],
  tech: ['Software Requirements Specification', 'Incident Response Runbook', 'Architecture Decision Records', 'API Documentation Template', 'IT Security Policy Bundle', 'Disaster Recovery Plan', 'Sprint Planning Toolkit', 'Cloud Cost Tracker', 'Code Review Checklist', 'Technical Interview Guide'],
  education: ['High School Lesson Plan Pack', 'Semester Course Syllabus', 'Study Planner Workbook', 'Rubric Builder Templates', 'Classroom Management Guide', 'Parent-Teacher Conference Forms', 'STEM Project Worksheets', 'Reading Log Collection', 'Grade Book Spreadsheet', 'Thesis Writing Guide'],
  safety: ['Workplace Risk Assessment', 'Safety Manual Template', 'Incident Report Forms', 'Fire Evacuation Plan', 'PPE Inspection Log', 'Forklift Safety Checklist', 'Hazard Communication Program', 'First Aid Kit Inventory', 'Toolbox Talk Collection', 'Ergonomics Assessment Guide'],
  personal: ['Household Budget Planner', 'Debt Snowball Tracker', 'Wedding Budget Workbook', 'Net Worth Tracker', 'Retirement Savings Planner', 'Monthly Bill Organizer', 'Holiday Spending Planner', 'Emergency Fund Calculator', 'Family Meal Budget Sheet', 'College Savings Planner'],
};

const SUMMARY_LEADS = [
  'A ready-to-use, professionally formatted',
  'A clear, fully editable',
  'A field-tested',
  'A concise, plain-English',
  'A comprehensive, step-by-step',
];
const SUMMARY_TAILS = [
  'Fill in the highlighted fields and you are done in minutes.',
  'Includes usage notes and worked examples on every section.',
  'Built for small teams that need something solid without starting from scratch.',
  'Updated for this year with clean formatting and print-ready layouts.',
  'Comes with a quick-start guide and a sample completed version.',
];
const AUTHORS = ['Harper & Lane Studio', 'Ridgeway Templates', 'M. Okafor', 'Clearline Docs', 'J. Whitfield', 'Northbound Press', 'Avery Chen', 'Paper Trail Co.', 'S. Delgado', 'Oak & Ledger'];
const TAG_POOL = ['editable', 'printable', 'small business', 'startup', 'checklist', 'template', 'guide', 'workbook', 'compliance', 'beginner', 'advanced', 'bundle'];

function formatFor(category: string, i: number): DocFormat {
  const byCat: Record<string, DocFormat[]> = {
    finance: ['XLSX', 'XLSX', 'PDF'], personal: ['XLSX', 'PDF'], business: ['DOCX', 'PPTX', 'PDF'],
    marketing: ['PPTX', 'DOCX', 'XLSX'], tech: ['DOCX', 'PDF'], education: ['PDF', 'DOCX', 'PPTX'],
  };
  const opts = byCat[category] ?? ['DOCX', 'PDF'];
  return opts[i % opts.length];
}

/** Small seeded PRNG (mulberry32) so mock data is stable. */
function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildSeedDocuments(): LibraryDocument[] {
  const rand = rng(20261127);
  const docs: LibraryDocument[] = [];
  const base = new Date('2026-11-01').getTime();
  let n = 0;
  for (const cat of SEED_CATEGORIES) {
    TITLES[cat.id].forEach((title, i) => {
      n++;
      const format = formatFor(cat.id, i);
      const price = [4.99, 7.99, 9.99, 12.99, 14.99, 19.99, 24.99, 29.99, 39.99, 49.99][Math.floor(rand() * 10)];
      const tags = [...new Set([TAG_POOL[Math.floor(rand() * TAG_POOL.length)], TAG_POOL[Math.floor(rand() * TAG_POOL.length)], format.toLowerCase()])];
      docs.push({
        id: `doc-${String(n).padStart(3, '0')}`,
        title,
        summary: `${SUMMARY_LEADS[n % SUMMARY_LEADS.length]} ${title.toLowerCase()} for ${cat.name.toLowerCase()}. ${SUMMARY_TAILS[(n * 3) % SUMMARY_TAILS.length]}`,
        categoryId: cat.id,
        price,
        format,
        pages: format === 'XLSX' ? 3 + Math.floor(rand() * 10) : 6 + Math.floor(rand() * 60),
        author: AUTHORS[Math.floor(rand() * AUTHORS.length)],
        publishedAt: new Date(base - Math.floor(rand() * 540) * 86400000).toISOString().slice(0, 10),
        rating: Math.round((3.4 + rand() * 1.6) * 10) / 10,
        reviews: Math.floor(rand() * 420),
        tags,
        featured: rand() > 0.85,
        active: true,
      });
    });
  }
  return docs;
}

export const SEED_PROMOTIONS: Promotion[] = [
  { id: 'promo-1', categoryId: 'legal', headline: 'Contracts that hold up', subheadline: 'NDAs, service agreements and licenses drafted in plain English.', ctaText: 'Browse legal templates', badge: 'Most popular', theme: 'ink', active: true, order: 1 },
  { id: 'promo-2', categoryId: 'finance', headline: 'Close the month in an afternoon', subheadline: 'Forecasts, budgets and three-statement models that just work.', ctaText: 'Shop finance models', badge: 'New this month', theme: 'accent', active: true, order: 2 },
  { id: 'promo-3', categoryId: 'hr', headline: 'Onboard like a 500-person company', subheadline: 'Handbooks, review forms and policies for growing teams.', ctaText: 'See HR kits', theme: 'paper', active: true, order: 3 },
  { id: 'promo-4', categoryId: 'education', headline: 'Back-to-class bundle', subheadline: 'Lesson plans, rubrics and planners for the semester ahead.', ctaText: 'Explore education', theme: 'accent', active: false, order: 4 },
];

/** Sample clips are public-domain demo files; swap in your own YouTube/Vimeo links from Admin → Videos. */
const SAMPLE = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/';
export const SEED_VIDEOS: Video[] = [
  { id: 'vid-001', title: 'Filling in an NDA in five minutes', description: 'Walk through every highlighted field of the Mutual NDA, what each clause protects, and the two edits most businesses should make before sending.', categoryId: 'legal', url: SAMPLE + 'ForBiggerBlazes.mp4', duration: '5:12', documentId: 'doc-001', publishedAt: '2026-11-18', active: true },
  { id: 'vid-002', title: 'Turning a lean canvas into a business plan', description: 'Start with the one-page canvas, then expand each box into a section of a full plan investors will actually read.', categoryId: 'business', url: SAMPLE + 'ForBiggerEscapes.mp4', duration: '8:45', documentId: 'doc-012', publishedAt: '2026-11-10', active: true },
  { id: 'vid-003', title: 'Building a 12-month cash flow forecast', description: 'Enter opening balances, set up recurring income and costs, and read the runway chart at the end of the model.', categoryId: 'finance', url: SAMPLE + 'ForBiggerFun.mp4', duration: '11:03', documentId: 'doc-021', publishedAt: '2026-11-22', active: true },
  { id: 'vid-004', title: 'Planning a month of social posts', description: 'Use the content calendar to batch ideas, assign channels and track what actually gets published.', categoryId: 'marketing', url: SAMPLE + 'ForBiggerJoyrides.mp4', duration: '6:20', documentId: 'doc-031', publishedAt: '2026-10-29', active: true },
  { id: 'vid-005', title: 'Customising your employee handbook', description: 'Which sections are legally required, which are optional, and how to adapt the tone to your company.', categoryId: 'hr', url: SAMPLE + 'ForBiggerMeltdowns.mp4', duration: '9:38', documentId: 'doc-041', publishedAt: '2026-10-15', active: true },
  { id: 'vid-006', title: 'Analysing a rental property in the spreadsheet', description: 'Plug in purchase price, rent and expenses to get cap rate, cash-on-cash return and a go/no-go answer.', categoryId: 'realestate', url: SAMPLE + 'ForBiggerBlazes.mp4', duration: '7:54', documentId: 'doc-052', publishedAt: '2026-11-05', active: true },
  { id: 'vid-007', title: 'Running an incident with the runbook', description: 'A mock outage, start to finish: declaring severity, assigning roles, updating status and writing the post-mortem.', categoryId: 'tech', url: SAMPLE + 'ForBiggerEscapes.mp4', duration: '12:30', documentId: 'doc-062', publishedAt: '2026-09-30', active: true },
  { id: 'vid-008', title: 'Writing a rubric students understand', description: 'Turn learning goals into clear criteria and performance levels using the rubric builder.', categoryId: 'education', url: SAMPLE + 'ForBiggerFun.mp4', duration: '4:47', documentId: 'doc-074', publishedAt: '2026-10-08', active: true },
  { id: 'vid-009', title: 'Doing a workplace risk assessment', description: 'Identify hazards, score likelihood and severity, and record controls in the assessment template.', categoryId: 'safety', url: SAMPLE + 'ForBiggerJoyrides.mp4', duration: '10:15', documentId: 'doc-081', publishedAt: '2026-11-01', active: true },
  { id: 'vid-010', title: 'Paying off debt with the snowball method', description: 'List your debts, set a monthly budget and watch the tracker show your payoff date move closer.', categoryId: 'personal', url: SAMPLE + 'ForBiggerMeltdowns.mp4', duration: '6:02', documentId: 'doc-092', publishedAt: '2026-11-25', active: true },
];
