import './App.css'
import React, { useState, useRef } from 'react';
import { Plus, X, Download, Eye } from 'lucide-react';

const DEMO_DATA = {
  personal: {
    fullName: 'Abhiram Naik Banoth',
    address: 'Chinnabanjara, Garla, Mahabubabad, Telangana - 507210',
    phone: '8919894480',
    email: 'abhiramniakbanoth@gmail.com',
    linkedIn: 'linkedin.com/in/abhiramnaik',
    gitHub: 'github.com/abhiramnaik',
  },
  education: [
    { institution: 'Nxtwave Disruptive Technologies', certification: 'Industry Ready Certification in Full-stack Development', duration: 'Jan 2023 – Ongoing', cgpa: '' },
    { institution: 'IIITDM Kancheepuram', certification: 'B.Tech in Mechanical Engineering', duration: '2022 – 2026', cgpa: '7.8' },
    { institution: 'Narayana Junior College, Vijayawada', certification: 'Intermediate – MPC', duration: '2020 – 2022', cgpa: '96.7%' },
    { institution: 'RR High School, Khammam', certification: 'Secondary School Certificate', duration: '2019 – 2020', cgpa: '10.0' },
  ],
  skills: [
    { category: 'Frontend', items: 'HTML5, CSS3, Bootstrap, JavaScript, React.js' },
    { category: 'Backend', items: 'Node.js, Express.js, Python' },
    { category: 'Databases', items: 'SQLite, MongoDB' },
    { category: 'Other', items: 'REST API, Git, Vercel, Railway, C, Java, NumPy, OOPs' },
  ],
  projects: [
    { name: 'Canvas Studio', link: 'flam-canvas-production.up.railway.app', description: 'Production-grade real-time collaborative drawing application supporting 100+ concurrent users with instant stroke synchronization, global undo/redo, and color-coded ghost cursors.', technologies: 'HTML5 · CSS3 · JavaScript · Node.js · Express.js · Vercel · Railway' },
    { name: 'Jobby App', link: 'jobbybyabhi.ccbp.tech', description: 'Comprehensive job search solution with secure JWT authentication, dynamic job listings, and advanced filtering. Built with React components and RESTful API integration.', technologies: 'React.js · JavaScript · CSS · Bootstrap · JWT · REST API' },
    { name: 'FarmConnect', link: 'farm-connect-bay.vercel.app', description: 'Full-stack agricultural marketplace connecting farmers directly with consumers. Features user authentication, product listings, shopping cart functionality, and responsive design.', technologies: 'React.js · React Router · JavaScript · CSS3 · REST API' },
  ],
  workExperience: [
    { company: 'CampussBuzz', position: 'Full Stack Developer', duration: 'Feb 2025 – Dec 2025', location: 'Remote, Telangana', description: 'Developing and designing full-stack web applications with focus on scalable architecture, performance optimization, and user experience. Contributed to both frontend and backend development using modern technologies and best practices.' },
  ],
};

const THEMES = {
  classic:      { name: 'Classic',      headerColor: '#001a4d', accentColor: '#2563eb', bgColor: '#ffffff', textColor: '#0f172a', sectionBg: '#f8fafc' },
  modern:       { name: 'Modern',       headerColor: '#1e40af', accentColor: '#3b82f6', bgColor: '#ffffff', textColor: '#1f2937', sectionBg: '#f3f4f6' },
  professional: { name: 'Professional', headerColor: '#374151', accentColor: '#6366f1', bgColor: '#ffffff', textColor: '#111827', sectionBg: '#f9fafb' },
  creative:     { name: 'Creative',     headerColor: '#7c3aed', accentColor: '#a855f7', bgColor: '#fafaf9', textColor: '#1f2937', sectionBg: '#f5f3ff' },
  minimal:      { name: 'Minimal',      headerColor: '#000000', accentColor: '#404040', bgColor: '#ffffff', textColor: '#000000', sectionBg: '#fafafa' },
  elegant:      { name: 'Elegant',      headerColor: '#92400e', accentColor: '#b45309', bgColor: '#fffbf0', textColor: '#78350f', sectionBg: '#fef3c7' },
  tech:         { name: 'Tech',         headerColor: '#0369a1', accentColor: '#0284c7', bgColor: '#f0f9ff', textColor: '#0c2d48', sectionBg: '#e0f2fe' },
  vibrant:      { name: 'Vibrant',      headerColor: '#dc2626', accentColor: '#f87171', bgColor: '#ffffff', textColor: '#7c2d12', sectionBg: '#fef2f2' },
};

const TEMPLATES = {
  chronological: { name: 'Chronological', description: 'Clean ATS-friendly single-column. Education → Skills → Projects → Experience.', icon: '📋' },
  functional:    { name: 'Functional',    description: 'Two-column: sidebar with education & skills, main area for projects & experience.', icon: '⚡' },
  combination:   { name: 'Combination',   description: 'Bold gradient header, card-grid layout for skills & education, timeline experience.', icon: '🎯' },
};

const safeHref = (url) => (!url ? '#' : /^https?:\/\//i.test(url) ? url : `https://${url}`);

const EMPTY_FORM = {
  fullName: '', address: '', phone: '', email: '', linkedIn: '', gitHub: '',
  education:      [{ institution: '', certification: '', duration: '', cgpa: '' }],
  skills:         [{ category: '', items: '' }],
  projects:       [{ name: '', link: '', description: '', technologies: '' }],
  workExperience: [{ company: '', position: '', duration: '', location: '', description: '' }],
};

function loadHtml2Pdf() {
  return new Promise((resolve, reject) => {
    if (window.html2pdf) { resolve(window.html2pdf); return; }
    const existing = document.querySelector('script[data-html2pdf]');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.html2pdf));
      existing.addEventListener('error', reject);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
    script.setAttribute('data-html2pdf', 'true');
    script.onload  = () => resolve(window.html2pdf);
    script.onerror = () => reject(new Error('Failed to load html2pdf'));
    document.head.appendChild(script);
  });
}

export default function ResumeGenerator() {
  const [template, setTemplate]       = useState('chronological');
  const [currentTheme, setCurrentTheme] = useState('classic');
  const activeTheme = THEMES[currentTheme];
  const [formData, setFormData]       = useState(EMPTY_FORM);
  const [isDownloading, setIsDownloading] = useState(false);
  const previewRef = useRef(null);

  const loadDemoData = () => setFormData({
    ...DEMO_DATA.personal,
    education:      DEMO_DATA.education,
    skills:         DEMO_DATA.skills,
    projects:       DEMO_DATA.projects,
    workExperience: DEMO_DATA.workExperience,
  });

  const clearForm = () => setFormData(EMPTY_FORM);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleArrayChange = (index, field, value, section) => {
    const updated = formData[section].map((item, i) => i === index ? { ...item, [field]: value } : item);
    setFormData(prev => ({ ...prev, [section]: updated }));
  };

  const addField = (section) => {
    const blank = {
      education:      { institution: '', certification: '', duration: '', cgpa: '' },
      skills:         { category: '', items: '' },
      projects:       { name: '', link: '', description: '', technologies: '' },
      workExperience: { company: '', position: '', duration: '', location: '', description: '' },
    };
    setFormData(prev => ({ ...prev, [section]: [...prev[section], blank[section]] }));
  };

  const removeField = (index, section) =>
    setFormData(prev => ({ ...prev, [section]: prev[section].filter((_, i) => i !== index) }));

  // ── Clones resume into an off-screen 794px container so html2canvas
  //    captures the full width with zero scroll / clip offset ──────────────
  const downloadResume = async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    let wrapper = null;

    try {
      const html2pdf = await loadHtml2Pdf();
      const source   = previewRef.current;
      if (!source) { alert('Preview not found.'); return; }

      wrapper = document.createElement('div');
      wrapper.style.cssText = [
        'position:fixed',
        'left:-9999px',
        'top:0',
        'width:794px',
        'overflow:visible',
        'z-index:-9999',
        `background:${activeTheme.bgColor}`,
      ].join(';');

      const clone = source.cloneNode(true);
      clone.style.borderRadius = '0';
      clone.style.boxShadow    = 'none';
      clone.style.overflow     = 'visible';
      clone.style.width        = '794px';
      wrapper.appendChild(clone);
      document.body.appendChild(wrapper);

      // One rAF + small timeout so browser finishes painting
      await new Promise(r => requestAnimationFrame(() => setTimeout(r, 120)));

      await html2pdf().set({
        margin:   0,
        filename: `resume-${(formData.fullName || 'resume').replace(/\s+/g, '-')}.pdf`,
        image:    { type: 'jpeg', quality: 0.98 },
        html2canvas: {
          scale:           2,
          useCORS:         true,
          allowTaint:      true,
          logging:         false,
          backgroundColor: activeTheme.bgColor,
          scrollX:         0,
          scrollY:         0,
          x:               0,
          y:               0,
          width:           794,
          windowWidth:     794,
        },
        jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4', compress: true },
      }).from(clone).save();

    } catch (err) {
      console.error('PDF error:', err);
      alert('PDF error: ' + err.message);
    } finally {
      if (wrapper?.parentNode) wrapper.parentNode.removeChild(wrapper);
      setIsDownloading(false);
    }
  };

  const inputCls = 'w-full mb-3 p-2 border border-slate-300 rounded-lg focus:border-blue-500 outline-none text-sm';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-900 to-slate-900 p-3 md:p-6">
      <div className="max-w-7xl mx-auto">

        <div className="mb-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-2 tracking-tight">Resume Builder Pro</h1>
          <p className="text-blue-200 text-lg">Choose your template, fill your details, download instantly</p>
        </div>

        {/* Template Selector */}
        <div className="mb-8 bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 shadow-2xl">
          <h2 className="text-2xl font-bold text-white mb-6">📋 Choose Your Resume Template</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Object.entries(TEMPLATES).map(([key, temp]) => (
              <button key={key} onClick={() => setTemplate(key)}
                className={`p-6 rounded-xl border-2 transition-all transform hover:scale-105 text-left ${
                  template === key ? 'border-white bg-white/20 shadow-lg' : 'border-white/30 bg-white/5 hover:bg-white/10'
                }`}>
                <div className="text-4xl mb-3">{temp.icon}</div>
                <h3 className="text-xl font-bold text-white mb-2">{temp.name}</h3>
                <p className="text-blue-100 text-sm">{temp.description}</p>
                {template === key && <div className="mt-3 text-green-400 text-sm font-semibold">✓ Selected</div>}
              </button>
            ))}
          </div>
        </div>

        {/* Theme Selector */}
        <div className="mb-8 bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 shadow-2xl">
          <h2 className="text-2xl font-bold text-white mb-6">🎨 Choose Resume Color Theme</h2>
          <div className="flex flex-wrap gap-4 justify-center items-center">
            {Object.entries(THEMES).map(([key, theme]) => (
              <button key={key} onClick={() => setCurrentTheme(key)} title={theme.name}
                className={`w-20 h-20 rounded-xl transition-all transform hover:scale-110 border-4 flex items-center justify-center shadow-lg ${
                  currentTheme === key ? 'border-white scale-110' : 'border-white/30 hover:border-white/50'
                }`}
                style={{ backgroundColor: theme.headerColor }}>
                {currentTheme === key && <span className="text-white text-2xl font-bold">✓</span>}
              </button>
            ))}
          </div>
        </div>

        {/* Demo Banner */}
        <div className="mb-8 bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/50 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white font-semibold flex items-center gap-2"><Eye size={20} /> Want to see how it looks? Load demo data first!</p>
          <button onClick={loadDemoData}
            className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-2 rounded-lg hover:shadow-lg transition font-semibold whitespace-nowrap">
            Load Demo Data
          </button>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* ── FORM ── */}
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-h-[90vh] overflow-y-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
              <h2 className="text-3xl font-bold" style={{ color: activeTheme.textColor }}>Your Details</h2>
              <button onClick={clearForm} className="text-red-600 hover:bg-red-50 px-4 py-2 rounded-lg transition font-semibold whitespace-nowrap">Clear Form</button>
            </div>

            {/* Personal */}
            <div className="mb-10">
              <h3 className="text-lg font-bold mb-5 pb-3 border-b-2" style={{ color: activeTheme.textColor, borderColor: activeTheme.accentColor }}>👤 Personal Information</h3>
              {[
                { name: 'fullName', placeholder: 'Full Name *',  type: 'text'  },
                { name: 'address',  placeholder: 'Address',      type: 'text'  },
                { name: 'phone',    placeholder: 'Phone Number', type: 'tel'   },
                { name: 'email',    placeholder: 'Email',        type: 'email' },
                { name: 'linkedIn', placeholder: 'LinkedIn URL', type: 'text'  },
                { name: 'gitHub',   placeholder: 'GitHub URL',   type: 'text'  },
              ].map(({ name, placeholder, type }) => (
                <input key={name} type={type} name={name} placeholder={placeholder}
                  value={formData[name]} onChange={handleInputChange}
                  className="w-full mb-4 p-3 border-2 border-slate-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none text-sm transition" />
              ))}
            </div>

            {/* Education */}
            <SectionHeader label="🎓 Education" theme={activeTheme} onAdd={() => addField('education')} />
            {formData.education.map((edu, idx) => (
              <div key={idx} className="mb-5 p-5 rounded-lg border-2 relative" style={{ backgroundColor: activeTheme.sectionBg, borderColor: activeTheme.accentColor }}>
                <RemoveBtn show={formData.education.length > 1} onClick={() => removeField(idx, 'education')} />
                {[
                  ['institution',  'Institution / College Name'],
                  ['certification','Degree / Certification'],
                  ['duration',     'Duration (e.g., 2020 – 2024)'],
                  ['cgpa',         'CGPA / % (Optional)'],
                ].map(([f, p]) => (
                  <input key={f} type="text" placeholder={p} value={edu[f]} className={inputCls}
                    onChange={e => handleArrayChange(idx, f, e.target.value, 'education')} />
                ))}
              </div>
            ))}

            {/* Skills */}
            <SectionHeader label="🛠️ Skills" theme={activeTheme} onAdd={() => addField('skills')} />
            {formData.skills.map((skill, idx) => (
              <div key={idx} className="mb-5 p-5 rounded-lg border-2 relative" style={{ backgroundColor: activeTheme.sectionBg, borderColor: activeTheme.accentColor }}>
                <RemoveBtn show={formData.skills.length > 1} onClick={() => removeField(idx, 'skills')} />
                <input type="text" placeholder="Category (e.g., Frontend, Backend)" value={skill.category} className={inputCls}
                  onChange={e => handleArrayChange(idx, 'category', e.target.value, 'skills')} />
                <textarea placeholder="Skills (comma-separated)" value={skill.items} rows={2}
                  className="w-full p-2 border border-slate-300 rounded-lg focus:border-blue-500 outline-none text-sm"
                  onChange={e => handleArrayChange(idx, 'items', e.target.value, 'skills')} />
              </div>
            ))}

            {/* Projects */}
            <SectionHeader label="🚀 Featured Projects" theme={activeTheme} onAdd={() => addField('projects')} />
            {formData.projects.map((project, idx) => (
              <div key={idx} className="mb-5 p-5 rounded-lg border-2 relative" style={{ backgroundColor: activeTheme.sectionBg, borderColor: activeTheme.accentColor }}>
                <RemoveBtn show={formData.projects.length > 1} onClick={() => removeField(idx, 'projects')} />
                {[
                  ['name',        'Project Name'],
                  ['link',        'Live / GitHub Link'],
                  ['technologies','Technologies (e.g., React.js · Node.js)'],
                ].map(([f, p]) => (
                  <input key={f} type="text" placeholder={p} value={project[f]} className={inputCls}
                    onChange={e => handleArrayChange(idx, f, e.target.value, 'projects')} />
                ))}
                <textarea placeholder="Project Description" value={project.description} rows={2}
                  className="w-full p-2 border border-slate-300 rounded-lg focus:border-blue-500 outline-none text-sm"
                  onChange={e => handleArrayChange(idx, 'description', e.target.value, 'projects')} />
              </div>
            ))}

            {/* Work Experience */}
            <SectionHeader label="💼 Work Experience" theme={activeTheme} onAdd={() => addField('workExperience')} />
            {formData.workExperience.map((exp, idx) => (
              <div key={idx} className="mb-5 p-5 rounded-lg border-2 relative" style={{ backgroundColor: activeTheme.sectionBg, borderColor: activeTheme.accentColor }}>
                <RemoveBtn show={formData.workExperience.length > 1} onClick={() => removeField(idx, 'workExperience')} />
                {[
                  ['company', 'Company Name *'],
                  ['position','Position / Role *'],
                  ['duration','Duration (e.g., Feb 2025 – Present)'],
                  ['location','Location'],
                ].map(([f, p]) => (
                  <input key={f} type="text" placeholder={p} value={exp[f]} className={inputCls}
                    onChange={e => handleArrayChange(idx, f, e.target.value, 'workExperience')} />
                ))}
                <textarea placeholder="Role Description & Key Achievements" value={exp.description} rows={3}
                  className="w-full p-2 border border-slate-300 rounded-lg focus:border-blue-500 outline-none text-sm"
                  onChange={e => handleArrayChange(idx, 'description', e.target.value, 'workExperience')} />
              </div>
            ))}
          </div>

          {/* ── PREVIEW + DOWNLOAD ── */}
          <div className="flex flex-col gap-4">
            <div ref={previewRef}
              style={{ backgroundColor: activeTheme.bgColor, color: activeTheme.textColor }}
              className="rounded-2xl shadow-2xl overflow-hidden border border-gray-200">
              {template === 'chronological' && <ChronologicalTemplate formData={formData} theme={activeTheme} />}
              {template === 'functional'    && <FunctionalTemplate    formData={formData} theme={activeTheme} />}
              {template === 'combination'   && <CombinationTemplate   formData={formData} theme={activeTheme} />}
            </div>

            <button onClick={downloadResume} disabled={isDownloading}
              className="w-full text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center gap-2 transition hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed"
              style={{ backgroundColor: activeTheme.headerColor }}>
              {isDownloading
                ? <><span className="animate-spin inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full" /> Generating PDF...</>
                : <><Download size={22} /> Download as PDF</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Shared UI helpers ────────────────────────────────────────────────────────
function SectionHeader({ label, theme, onAdd }) {
  return (
    <div className="flex items-center justify-between mb-5 pb-3 border-b-2 mt-2" style={{ borderColor: theme.accentColor }}>
      <h3 className="text-lg font-bold" style={{ color: theme.textColor }}>{label}</h3>
      <button onClick={onAdd} className="text-white p-2 rounded-lg hover:opacity-80 transition" style={{ backgroundColor: theme.accentColor }}>
        <Plus size={18} />
      </button>
    </div>
  );
}

function RemoveBtn({ show, onClick }) {
  if (!show) return null;
  return (
    <button onClick={onClick} className="absolute top-2 right-2 text-red-500 hover:text-red-700">
      <X size={16} />
    </button>
  );
}

// ══════════════════════════════════════════════════════════════════
//  CHRONOLOGICAL — ATS-clean, matches Abhiram's resume style
//  Sections: Name/Contact → Education → Skills → Projects → Experience
// ══════════════════════════════════════════════════════════════════
function ChronologicalTemplate({ formData, theme }) {
  const wrap    = { fontFamily: '"Helvetica Neue", Arial, sans-serif', backgroundColor: theme.bgColor, color: theme.textColor, padding: '1.8rem 2rem', lineHeight: 1.55, fontSize: '0.82rem' };
  const secHead = { fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: theme.headerColor, borderBottom: `1.5px solid ${theme.headerColor}`, paddingBottom: '0.18rem', marginBottom: '0.5rem', marginTop: '0.85rem' };
  const row     = { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' };
  const muted   = { color: '#64748b', fontSize: '0.7rem', whiteSpace: 'nowrap', marginLeft: '0.5rem' };
  const tag     = { display: 'inline-block', fontSize: '0.67rem', padding: '0.05rem 0.3rem', background: `${theme.accentColor}18`, color: theme.accentColor, borderRadius: '3px', marginRight: '0.22rem', marginBottom: '0.15rem' };

  return (
    <div style={wrap}>
      {/* ── Header ── */}
      <div style={{ textAlign: 'center', borderBottom: `2px solid ${theme.headerColor}`, paddingBottom: '0.6rem', marginBottom: '0.1rem' }}>
        <div style={{ fontSize: '1.45rem', fontWeight: 900, letterSpacing: '0.06em', textTransform: 'uppercase', color: theme.headerColor }}>
          {formData.fullName || 'Your Full Name'}
        </div>
        <div style={{ fontSize: '0.72rem', color: '#334155', marginTop: '0.25rem' }}>
          {[formData.address, formData.phone && `Phone: ${formData.phone}`, formData.email && `Email: ${formData.email}`].filter(Boolean).join('  |  ')}
        </div>
        {(formData.linkedIn || formData.gitHub) && (
          <div style={{ fontSize: '0.7rem', marginTop: '0.1rem' }}>
            {formData.linkedIn && <a href={safeHref(formData.linkedIn)} style={{ color: theme.accentColor, marginRight: '1rem' }}>LinkedIn</a>}
            {formData.gitHub   && <a href={safeHref(formData.gitHub)}   style={{ color: theme.accentColor }}>GitHub</a>}
          </div>
        )}
      </div>

      {/* ── Education ── */}
      {formData.education.some(e => e.institution || e.certification) && (
        <>
          <div style={secHead}>Education</div>
          {formData.education.map((edu, i) => (edu.institution || edu.certification) && (
            <div key={i} style={{ marginBottom: '0.5rem' }}>
              <div style={row}>
                <span style={{ fontWeight: 700, color: theme.headerColor }}>{edu.institution}</span>
                <span style={muted}>{edu.duration}</span>
              </div>
              <div style={{ fontStyle: 'italic', fontSize: '0.76rem' }}>
                {edu.certification}{edu.cgpa ? ` (${edu.cgpa} CGPA)` : ''}
              </div>
            </div>
          ))}
        </>
      )}

      {/* ── Skills ── */}
      {formData.skills.some(s => s.category || s.items) && (
        <>
          <div style={secHead}>Skills</div>
          {formData.skills.map((s, i) => (s.category || s.items) && (
            <div key={i} style={{ marginBottom: '0.22rem' }}>
              <span style={{ fontWeight: 700 }}>{s.category}: </span>
              <span>{s.items}</span>
            </div>
          ))}
        </>
      )}

      {/* ── Featured Projects ── */}
      {formData.projects.some(p => p.name) && (
        <>
          <div style={secHead}>Featured Projects</div>
          {formData.projects.map((p, i) => p.name && (
            <div key={i} style={{ marginBottom: '0.7rem' }}>
              <div>
                <span style={{ fontWeight: 700, color: theme.headerColor }}>{p.name}</span>
                {p.link && (
                  <> — <a href={safeHref(p.link)} style={{ color: theme.accentColor, fontSize: '0.69rem' }}>
                    Live: {p.link}
                  </a></>
                )}
              </div>
              {p.description && (
                <div style={{ marginTop: '0.15rem', lineHeight: 1.5 }}>{p.description}</div>
              )}
              {p.technologies && (
                <div style={{ marginTop: '0.22rem' }}>
                  {p.technologies.split(/[,·•]/).map(t => t.trim()).filter(Boolean).map((t, j) => (
                    <span key={j} style={tag}>{t}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </>
      )}

      {/* ── Work Experience ── */}
      {formData.workExperience.some(e => e.company || e.position) && (
        <>
          <div style={secHead}>Work Experience</div>
          {formData.workExperience.map((exp, i) => (exp.company || exp.position) && (
            <div key={i} style={{ marginBottom: '0.65rem' }}>
              <div style={row}>
                <span style={{ fontWeight: 700, color: theme.headerColor }}>{exp.company}</span>
                <span style={muted}>{exp.duration}</span>
              </div>
              <div style={{ ...row, marginTop: '0.04rem' }}>
                <span style={{ fontStyle: 'italic' }}>{exp.position}</span>
                <span style={muted}>{exp.location}</span>
              </div>
              {exp.description && (
                <div style={{ marginTop: '0.2rem', lineHeight: 1.5 }}>{exp.description}</div>
              )}
            </div>
          ))}
        </>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
//  FUNCTIONAL — two-column sidebar
// ══════════════════════════════════════════════════════════════════
function FunctionalTemplate({ formData, theme }) {
  return (
    <div style={{ fontFamily: '"Helvetica Neue", Arial, sans-serif', backgroundColor: theme.bgColor, color: theme.textColor }}>
      {/* Header */}
      <div style={{ backgroundColor: theme.headerColor, color: '#fff', padding: '1.1rem 1.4rem' }}>
        <div style={{ fontSize: '1.35rem', fontWeight: 900, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
          {formData.fullName || 'Your Full Name'}
        </div>
        <div style={{ fontSize: '0.69rem', marginTop: '0.22rem', opacity: 0.85 }}>
          {[formData.phone && `Phone: ${formData.phone}`, formData.email, formData.address].filter(Boolean).join('   |   ')}
        </div>
        {(formData.linkedIn || formData.gitHub) && (
          <div style={{ fontSize: '0.64rem', marginTop: '0.1rem', opacity: 0.75 }}>
            {[formData.linkedIn, formData.gitHub].filter(Boolean).join('   ·   ')}
          </div>
        )}
      </div>

      <div style={{ display: 'flex' }}>
        {/* Sidebar */}
        <div style={{ width: '33%', flexShrink: 0, backgroundColor: theme.sectionBg, padding: '0.9rem', borderRight: `3px solid ${theme.accentColor}` }}>
          <FuncSideSection title="Education" accent={theme.accentColor}>
            {formData.education.map((edu, i) => (edu.institution || edu.certification) && (
              <div key={i} style={{ marginBottom: '0.55rem' }}>
                <div style={{ fontWeight: 700, fontSize: '0.71rem', color: theme.headerColor }}>{edu.institution}</div>
                <div style={{ fontSize: '0.66rem', fontStyle: 'italic' }}>{edu.certification}</div>
                <div style={{ fontSize: '0.62rem', color: '#94a3b8' }}>{edu.duration}{edu.cgpa ? ` · ${edu.cgpa}` : ''}</div>
              </div>
            ))}
          </FuncSideSection>

          <FuncSideSection title="Skills" accent={theme.accentColor}>
            {formData.skills.map((s, i) => (s.category || s.items) && (
              <div key={i} style={{ marginBottom: '0.48rem' }}>
                <div style={{ fontSize: '0.62rem', fontWeight: 700, color: theme.headerColor, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{s.category}</div>
                <div style={{ fontSize: '0.68rem', marginTop: '0.06rem', lineHeight: 1.4 }}>{s.items}</div>
              </div>
            ))}
          </FuncSideSection>
        </div>

        {/* Main */}
        <div style={{ flex: 1, padding: '0.9rem 1rem' }}>
          <FuncMainSection title="Featured Projects" headerColor={theme.headerColor}>
            {formData.projects.map((p, i) => p.name && (
              <div key={i} style={{ marginBottom: '0.65rem' }}>
                <div style={{ fontWeight: 700, fontSize: '0.78rem', color: theme.headerColor }}>
                  {p.name}
                  {p.link && <a href={safeHref(p.link)} style={{ fontWeight: 400, fontSize: '0.65rem', color: theme.accentColor, marginLeft: '0.4rem' }}>Live: {p.link}</a>}
                </div>
                {p.technologies && <div style={{ fontSize: '0.64rem', color: theme.accentColor, margin: '0.08rem 0' }}>{p.technologies}</div>}
                {p.description  && <div style={{ fontSize: '0.7rem', lineHeight: 1.5 }}>{p.description}</div>}
              </div>
            ))}
          </FuncMainSection>

          <FuncMainSection title="Work Experience" headerColor={theme.headerColor}>
            {formData.workExperience.map((exp, i) => (exp.company || exp.position) && (
              <div key={i} style={{ marginBottom: '0.65rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.77rem', color: theme.headerColor }}>{exp.company}</span>
                  <span style={{ fontSize: '0.63rem', color: '#94a3b8' }}>{exp.duration}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.7rem', fontStyle: 'italic', color: theme.accentColor }}>{exp.position}</span>
                  <span style={{ fontSize: '0.63rem', color: '#94a3b8' }}>{exp.location}</span>
                </div>
                {exp.description && <div style={{ fontSize: '0.7rem', marginTop: '0.18rem', lineHeight: 1.5 }}>{exp.description}</div>}
              </div>
            ))}
          </FuncMainSection>
        </div>
      </div>
    </div>
  );
}

function FuncSideSection({ title, accent, children }) {
  return (
    <div style={{ marginBottom: '0.9rem' }}>
      <div style={{ fontSize: '0.59rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: accent, borderBottom: `2px solid ${accent}`, paddingBottom: '0.14rem', marginBottom: '0.38rem' }}>{title}</div>
      {children}
    </div>
  );
}

function FuncMainSection({ title, headerColor, children }) {
  return (
    <div style={{ marginBottom: '0.75rem' }}>
      <div style={{ fontSize: '0.61rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: headerColor, borderBottom: `1.5px solid ${headerColor}`, paddingBottom: '0.14rem', marginBottom: '0.38rem' }}>{title}</div>
      {children}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
//  COMBINATION — gradient header + card grid + timeline
// ══════════════════════════════════════════════════════════════════
function CombinationTemplate({ formData, theme }) {
  const visibleExp = formData.workExperience.filter(e => e.company || e.position);
  const secHead = { fontSize: '0.85rem', fontWeight: 800, color: theme.headerColor, borderBottom: `2px solid ${theme.accentColor}`, paddingBottom: '0.18rem', marginBottom: '0.5rem' };

  return (
    <div style={{ fontFamily: '"Helvetica Neue", Arial, sans-serif', backgroundColor: theme.bgColor, color: theme.textColor, fontSize: '0.81rem' }}>
      {/* Gradient header */}
      <div style={{ background: `linear-gradient(135deg, ${theme.headerColor} 0%, ${theme.accentColor} 100%)`, color: '#fff', padding: '1.3rem 1.5rem' }}>
        <div style={{ fontSize: '1.4rem', fontWeight: 900, letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '0.3rem' }}>
          {formData.fullName || 'Your Full Name'}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', fontSize: '0.68rem', opacity: 0.9 }}>
          {formData.phone    && <span>📞 {formData.phone}</span>}
          {formData.email    && <span>✉️ {formData.email}</span>}
          {formData.address  && <span>📍 {formData.address}</span>}
          {formData.linkedIn && <span>🔗 {formData.linkedIn}</span>}
          {formData.gitHub   && <span>💻 {formData.gitHub}</span>}
        </div>
      </div>

      <div style={{ padding: '1rem 1.3rem' }}>
        {/* Education grid */}
        {formData.education.some(e => e.institution || e.certification) && (
          <div style={{ marginBottom: '0.85rem' }}>
            <div style={secHead}>Education</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '0.38rem' }}>
              {formData.education.map((edu, i) => (edu.institution || edu.certification) && (
                <div key={i} style={{ padding: '0.42rem 0.5rem', backgroundColor: theme.sectionBg, borderRadius: '0.28rem', borderLeft: `3px solid ${theme.accentColor}` }}>
                  <div style={{ fontWeight: 700, fontSize: '0.73rem', color: theme.headerColor }}>{edu.institution}</div>
                  <div style={{ fontSize: '0.67rem', fontStyle: 'italic' }}>{edu.certification}</div>
                  <div style={{ fontSize: '0.61rem', color: '#94a3b8', marginTop: '0.04rem' }}>{edu.duration}{edu.cgpa ? ` · ${edu.cgpa}` : ''}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Skills grid */}
        {formData.skills.some(s => s.category || s.items) && (
          <div style={{ marginBottom: '0.85rem' }}>
            <div style={secHead}>Skills</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '0.33rem' }}>
              {formData.skills.map((s, i) => (s.category || s.items) && (
                <div key={i} style={{ padding: '0.38rem 0.48rem', borderRadius: '0.28rem', backgroundColor: theme.sectionBg, border: `1px solid ${theme.accentColor}28` }}>
                  <div style={{ fontSize: '0.6rem', fontWeight: 700, color: theme.accentColor, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{s.category}</div>
                  <div style={{ fontSize: '0.67rem', marginTop: '0.06rem', lineHeight: 1.4 }}>{s.items}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Projects */}
        {formData.projects.some(p => p.name) && (
          <div style={{ marginBottom: '0.85rem' }}>
            <div style={secHead}>Featured Projects</div>
            {formData.projects.map((p, i) => p.name && (
              <div key={i} style={{ marginBottom: '0.5rem', padding: '0.42rem 0.5rem', backgroundColor: theme.sectionBg, borderRadius: '0.28rem', borderLeft: `3px solid ${theme.accentColor}` }}>
                <div style={{ fontWeight: 700, fontSize: '0.77rem', color: theme.headerColor }}>
                  {p.name}
                  {p.link && <a href={safeHref(p.link)} style={{ fontWeight: 400, fontSize: '0.64rem', color: theme.accentColor, marginLeft: '0.38rem' }}>Live: {p.link}</a>}
                </div>
                {p.technologies && <div style={{ fontSize: '0.63rem', color: theme.accentColor, margin: '0.08rem 0' }}>{p.technologies}</div>}
                {p.description  && <div style={{ fontSize: '0.7rem', lineHeight: 1.5 }}>{p.description}</div>}
              </div>
            ))}
          </div>
        )}

        {/* Experience timeline */}
        {visibleExp.length > 0 && (
          <div>
            <div style={secHead}>Work Experience</div>
            {visibleExp.map((exp, i) => (
              <div key={i} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.65rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '0.2rem' }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: theme.accentColor, flexShrink: 0 }} />
                  {i < visibleExp.length - 1 && <div style={{ width: 2, flex: 1, backgroundColor: `${theme.accentColor}40`, marginTop: '2px' }} />}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.77rem', color: theme.headerColor }}>{exp.company}</span>
                    <span style={{ fontSize: '0.62rem', color: '#94a3b8' }}>{exp.duration}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.7rem', fontStyle: 'italic', color: theme.accentColor }}>{exp.position}</span>
                    <span style={{ fontSize: '0.62rem', color: '#94a3b8' }}>{exp.location}</span>
                  </div>
                  {exp.description && <div style={{ fontSize: '0.7rem', marginTop: '0.18rem', lineHeight: 1.5 }}>{exp.description}</div>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}