export const THEMES = {
  classic: { name: 'Classic', headerColor: '#142d4e', accentColor: '#244c78' },
  modern: { name: 'Modern', headerColor: '#1e40af', accentColor: '#1d4ed8' },
  professional: { name: 'Professional', headerColor: '#334155', accentColor: '#475569' },
  creative: { name: 'Creative', headerColor: '#6b21a8', accentColor: '#7e22ce' },
  minimal: { name: 'Minimal', headerColor: '#18181b', accentColor: '#3f3f46' },
  elegant: { name: 'Elegant', headerColor: '#78350f', accentColor: '#92400e' },
  tech: { name: 'Tech', headerColor: '#075985', accentColor: '#0369a1' },
  vibrant: { name: 'Vibrant', headerColor: '#991b1b', accentColor: '#b91c1c' },
  forest: { name: 'Forest', headerColor: '#14532d', accentColor: '#166534' },
  teal: { name: 'Teal', headerColor: '#134e4a', accentColor: '#115e59' },
  indigo: { name: 'Indigo', headerColor: '#312e81', accentColor: '#4338ca' },
  rose: { name: 'Rose', headerColor: '#881337', accentColor: '#9f1239' },
  olive: { name: 'Olive', headerColor: '#3f4b24', accentColor: '#52612e' },
  plum: { name: 'Plum', headerColor: '#581c50', accentColor: '#75286b' },
};

export const TEMPLATES = {
  chronological: { name: 'Chronological', subtitle: 'The timeless classic', description: 'One column and clear headings. Our simplest layout for online applications.' },
  functional: { name: 'Functional', subtitle: 'A modern perspective', description: 'Section headings in a refined left column. Exports in one column, preserving your section order.' },
  combination: { name: 'Combination', subtitle: 'A confident introduction', description: 'An editorial heading with a subtle accent. A polished option for any profession.' },
};

export const PERSONAL_FIELDS = [
  { name: 'fullName', label: 'Full Name', placeholder: 'Alex Morgan', required: true },
  { name: 'headline', label: 'Professional title', placeholder: 'e.g., Operations Manager or Recent Graduate' },
  { name: 'email', label: 'Email', placeholder: 'you@example.com', type: 'email' },
  { name: 'phone', label: 'Phone Number', placeholder: '+1 555 010 1234', type: 'tel' },
  { name: 'address', label: 'City / Region', placeholder: 'e.g., London, United Kingdom' },
  { name: 'website', label: 'Portfolio / Website', placeholder: 'yourwebsite.com' },
  { name: 'linkedIn', label: 'LinkedIn URL', placeholder: 'linkedin.com/in/yourname' },
  { name: 'gitHub', label: 'GitHub URL (optional)', placeholder: 'For applicants who use GitHub' },
];

export const SECTIONS = [
  {
    key: 'workExperience', label: 'Work Experience', hint: 'Start with your most recent role. Include internships if relevant.',
    fields: [
      { name: 'company', label: 'Company Name', placeholder: 'Organization or employer' },
      { name: 'position', label: 'Position / Role', placeholder: 'Your role or job title' },
      { name: 'duration', label: 'Dates', placeholder: 'e.g., Jan 2023 - Present' },
      { name: 'location', label: 'Location', placeholder: 'City, country, or remote' },
      { name: 'description', label: 'Role description', placeholder: 'Describe your impact. Use one achievement per line and real results where possible.', multiline: true, wide: true },
    ],
  },
  {
    key: 'education', label: 'Education', hint: 'Add degrees, professional qualifications, or relevant training.',
    fields: [
      { name: 'institution', label: 'Institution / College Name', placeholder: 'School, university, or training provider', wide: true },
      { name: 'certification', label: 'Degree / Certification', placeholder: 'Qualification and area of study', wide: true },
      { name: 'duration', label: 'Dates', placeholder: 'e.g., 2020 - 2024' },
      { name: 'cgpa', label: 'CGPA / % (Optional)', placeholder: 'e.g., 3.8 / 4.0 or 95%' },
    ],
  },
  {
    key: 'skills', label: 'Skills', hint: 'Focus on relevant skills you can demonstrate. Avoid keyword stuffing.',
    fields: [
      { name: 'category', label: 'Skill category', placeholder: 'e.g., Leadership or Tools', wide: true },
      { name: 'items', label: 'Skills', placeholder: 'e.g., Project planning, budgeting, stakeholder communication', multiline: true, wide: true },
    ],
  },
  {
    key: 'projects', label: 'Featured Projects', hint: 'Optional: include academic, personal, community, or professional projects.',
    fields: [
      { name: 'name', label: 'Project Name', placeholder: 'Project or initiative name', wide: true },
      { name: 'link', label: 'Live / GitHub Link', placeholder: 'Optional project or case-study URL', wide: true },
      { name: 'technologies', label: 'Tools / Methods', placeholder: 'Optional tools, methods, or technologies', wide: true },
      { name: 'description', label: 'Project description', placeholder: 'What did you do, and what changed? Use one achievement per line.', multiline: true, wide: true },
    ],
  },
  {
    key: 'certifications', label: 'Certifications', hint: 'Optional: include relevant credentials and professional licenses.',
    fields: [
      { name: 'name', label: 'Certification Name', placeholder: 'Credential or license', wide: true },
      { name: 'issuer', label: 'Issuing Organization', placeholder: 'Awarding body' },
      { name: 'date', label: 'Date / Expiry', placeholder: 'e.g., Awarded 2025, expires 2028' },
      { name: 'link', label: 'Credential URL', placeholder: 'Optional verification link', wide: true },
    ],
  },
  {
    key: 'languages', label: 'Languages', hint: 'Optional: describe your spoken languages and proficiency honestly.',
    fields: [
      { name: 'name', label: 'Language', placeholder: 'e.g., English' },
      { name: 'proficiency', label: 'Proficiency', placeholder: 'e.g., Native, fluent, or B2' },
    ],
  },
  {
    key: 'volunteering', label: 'Volunteering', hint: 'Optional: highlight community contributions and transferable skills.',
    fields: [
      { name: 'organization', label: 'Volunteer Organization', placeholder: 'Organization or cause', wide: true },
      { name: 'role', label: 'Volunteer Role', placeholder: 'Your role' },
      { name: 'duration', label: 'Volunteer Dates', placeholder: 'e.g., 2023 - Present' },
      { name: 'description', label: 'Volunteer achievements', placeholder: 'One contribution or achievement per line', multiline: true, wide: true },
    ],
  },
];

export const DEFAULT_ORDER = SECTIONS.map(section => section.key);
export const EMPTY_FORM = {
  fullName: '', headline: '', summary: '', address: '', phone: '', email: '', website: '', linkedIn: '', gitHub: '',
  ...Object.fromEntries(SECTIONS.map(section => [
    section.key, [Object.fromEntries(section.fields.map(field => [field.name, '']))],
  ])),
};

export const DEMO_DATA = {
  ...EMPTY_FORM,
  fullName: 'Alex Morgan', headline: 'Operations & Project Coordinator', address: 'London, United Kingdom',
  phone: '+44 20 7946 0000', email: 'alex@example.com', website: 'example.com', linkedIn: '', gitHub: '',
  summary: 'Operations professional who brings structure to complex projects and helps teams deliver dependable results. Experienced in coordinating stakeholders, improving everyday processes, and turning plans into clear, practical actions.',
  workExperience: [
    { company: 'Example & Co.', position: 'Operations Coordinator', duration: 'Jan 2023 - Present', location: 'London, UK', description: 'Coordinated cross-functional delivery across four teams, keeping milestones and responsibilities visible.\nReduced monthly reporting preparation time by 25% through a shared reporting workflow.\nCreated onboarding guides that helped new colleagues work independently sooner.' },
    { company: 'Sample Group', position: 'Project Assistant', duration: 'Jun 2021 - Dec 2022', location: 'London, UK', description: 'Supported scheduling, documentation, and stakeholder updates for client projects.\nMaintained accurate project records and followed up on outstanding actions.' },
  ],
  education: [{ institution: 'Example University', certification: 'BA in Business Management', duration: '2018 - 2021', cgpa: 'First-class honours' }],
  skills: [
    { category: 'Professional', items: 'Project coordination, process improvement, stakeholder communication, budget tracking' },
    { category: 'Tools', items: 'Microsoft Excel, PowerPoint, Asana, Google Workspace' },
  ],
  projects: [{ name: 'Community Fundraising Initiative', link: '', technologies: 'Event planning, volunteer coordination', description: 'Organized a community event with 15 volunteers, raising funds for a local community program.' }],
};

export const DRAFT_KEY = 'resume-builder-draft-v1';
export const MAX_BACKUP_BYTES = 2 * 1024 * 1024;
export const MAX_ENTRIES = 100;
export const hasContent = item => Object.values(item).some(value => typeof value === 'string' && value.trim());
export const hasResumeContent = data => Object.entries(EMPTY_FORM).some(([key, initial]) => (
  Array.isArray(initial) ? data[key].some(hasContent) : data[key].trim()
));

export function normalizeDraft(value) {
  if (!value || ![1, 2].includes(value.version)) throw new Error('Unsupported draft version. Choose a ResumeStudio JSON backup.');
  const source = value.formData;
  if (!source || typeof source !== 'object' || Array.isArray(source)) throw new Error('The backup is missing resume details.');
  const legacyDefaults = { headline: '', summary: '', website: '', certifications: EMPTY_FORM.certifications, languages: EMPTY_FORM.languages, volunteering: EMPTY_FORM.volunteering };
  const data = value.version === 1 ? { ...legacyDefaults, ...source } : source;
  const formData = Object.fromEntries(Object.entries(EMPTY_FORM).map(([key, initial]) => {
    if (!Array.isArray(initial)) {
      if (typeof data[key] !== 'string') throw new Error(`Invalid text field: ${key}.`);
      return [key, data[key]];
    }
    if (!Array.isArray(data[key]) || data[key].length < 1 || data[key].length > MAX_ENTRIES) {
      throw new Error(`${key} must contain between 1 and ${MAX_ENTRIES} entries.`);
    }
    const items = data[key].map(item => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) throw new Error(`Invalid entry in ${key}.`);
      return Object.fromEntries(Object.keys(initial[0]).map(field => {
        if (typeof item[field] !== 'string') throw new Error(`Invalid ${key} field: ${field}.`);
        return [field, item[field]];
      }));
    });
    return [key, items];
  }));
  if (!Object.hasOwn(TEMPLATES, value.template) || !Object.hasOwn(THEMES, value.currentTheme)) {
    throw new Error('The backup contains an unsupported template or color palette.');
  }
  const sectionOrder = value.version === 1 ? DEFAULT_ORDER : value.sectionOrder;
  if (!Array.isArray(sectionOrder) || sectionOrder.length !== DEFAULT_ORDER.length ||
      new Set(sectionOrder).size !== DEFAULT_ORDER.length || sectionOrder.some(key => !DEFAULT_ORDER.includes(key))) {
    throw new Error('The backup must list each supported section exactly once.');
  }
  return { formData, template: value.template, currentTheme: value.currentTheme, sectionOrder: [...sectionOrder] };
}

export function serializeDraft(snapshot) {
  const draft = { version: 2, ...snapshot };
  normalizeDraft(draft);
  const json = JSON.stringify(draft, null, 2);
  if (new Blob([json]).size > MAX_BACKUP_BYTES) throw new Error('This draft exceeds the 2 MB backup limit. Shorten it before saving a backup.');
  return json;
}

export function safeHref(value) {
  try {
    const url = new URL(value.includes('://') ? value : `https://${value}`);
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url.href : undefined;
  } catch {
    // Invalid links remain visible as text instead of becoming broken anchors.
    return undefined;
  }
}
