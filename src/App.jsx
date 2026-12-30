import './App.css';
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Check, Download, Eye, FileText, Plus, Redo2, ShieldCheck, Trash2, Undo2, Upload } from 'lucide-react';
import { DEFAULT_ORDER, DEMO_DATA, DRAFT_KEY, EMPTY_FORM, MAX_BACKUP_BYTES, MAX_ENTRIES, PERSONAL_FIELDS, SECTIONS, THEMES, TEMPLATES, hasContent, hasResumeContent, normalizeDraft, safeHref, serializeDraft } from './resumeModel';
import useResumeHistory from './useResumeHistory';

function readDraft() {
  try {
    const saved = window.localStorage.getItem(DRAFT_KEY);
    return saved ? { snapshot: normalizeDraft(JSON.parse(saved)) } : {};
  } catch (error) {
    console.error('Unable to restore resume draft:', error);
    return { error: 'Your saved draft could not be loaded. It has not been overwritten. Editing will save a new draft.' };
  }
}

export default function ResumeGenerator() {
  const [draft] = useState(readDraft);
  const { snapshot, update, undo, redo, canUndo, canRedo } = useResumeHistory({
    formData: EMPTY_FORM,
    template: draft.snapshot?.template || 'chronological',
    currentTheme: draft.snapshot?.currentTheme || 'classic',
    sectionOrder: draft.snapshot?.sectionOrder || DEFAULT_ORDER,
  });
  const { formData, template, currentTheme, sectionOrder } = snapshot;
  const [restoreAvailable, setRestoreAvailable] = useState(() => !!draft.snapshot && hasResumeContent(draft.snapshot.formData));
  const [storageError, setStorageError] = useState(draft.error || '');
  const [exportError, setExportError] = useState('');
  const [exporting, setExporting] = useState(false);
  const [transferError, setTransferError] = useState('');
  const [feedback, setFeedback] = useState('');
  const lastSaved = useRef({ snapshot, persistedSnapshot: draft.snapshot || snapshot });
  const latestSnapshot = useRef(snapshot);
  const importRequest = useRef(0);
  const exportRequest = useRef(0);
  const importRef = useRef(null);
  const downloadCleanup = useRef(null);
  const viewportRef = useRef(null);
  const paperRef = useRef(null);
  const [paperSize, setPaperSize] = useState({ width: 794, height: 1123, scale: 1 });
  const activeTheme = THEMES[currentTheme];
  const showingDemo = !hasResumeContent(formData);
  const orderedSections = sectionOrder.map(key => SECTIONS.find(section => section.key === key));

  useEffect(() => { latestSnapshot.current = snapshot; }, [snapshot]);

  useEffect(() => {
    const previous = lastSaved.current;
    if (previous.snapshot === snapshot) return;
    try {
      const persistedForm = previous.snapshot.formData !== snapshot.formData ? snapshot.formData : previous.persistedSnapshot.formData;
      const persistedSnapshot = { ...snapshot, formData: persistedForm };
      window.localStorage.setItem(DRAFT_KEY, serializeDraft(persistedSnapshot));
      lastSaved.current = { snapshot, persistedSnapshot };
      setRestoreAvailable(hasResumeContent(persistedForm));
      setStorageError('');
    } catch (error) {
      console.error('Unable to save resume draft:', error);
      setStorageError('Your changes could not be saved in this browser. Keep this tab open and export your resume before leaving.');
    }
  }, [snapshot]);

  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      const width = paperRef.current.offsetWidth;
      const height = paperRef.current.offsetHeight;
      const availableWidth = viewportRef.current.clientWidth;
      if (width && availableWidth) setPaperSize({ width, height, scale: Math.min(1, availableWidth / width) });
    });
    observer.observe(viewportRef.current);
    observer.observe(paperRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => {
    importRequest.current += 1;
    exportRequest.current += 1;
    downloadCleanup.current?.();
  }, []);

  const updateForm = change => update(previous => ({ ...previous, formData: change(previous.formData) }));
  const setTemplate = value => update(previous => previous.template === value ? previous : { ...previous, template: value });
  const setCurrentTheme = value => update(previous => previous.currentTheme === value ? previous : { ...previous, currentTheme: value });
  const handlePersonalChange = (name, value) => updateForm(previous => ({ ...previous, [name]: value }));
  const handleArrayChange = (section, index, field, value) => updateForm(previous => ({
    ...previous, [section]: previous[section].map((item, i) => i === index ? { ...item, [field]: value } : item),
  }));
  const addField = section => updateForm(previous => previous[section].length >= MAX_ENTRIES ? previous : {
    ...previous, [section]: [...previous[section], { ...EMPTY_FORM[section][0] }],
  });
  const removeField = (section, index) => updateForm(previous => ({
    ...previous, [section]: previous[section].filter((_, i) => i !== index),
  }));
  const moveSection = (index, direction) => update(previous => {
    const order = [...previous.sectionOrder];
    [order[index], order[index + direction]] = [order[index + direction], order[index]];
    return { ...previous, sectionOrder: order };
  });
  const replaceForm = (next, message) => {
    if (hasResumeContent(formData) && !window.confirm(message)) return;
    updateForm(() => next);
    setFeedback('Resume updated. Use Undo to recover the previous content.');
  };

  const downloadFile = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const revoke = URL.revokeObjectURL.bind(URL);
    downloadCleanup.current?.();
    downloadCleanup.current = () => revoke(url);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    try { anchor.click(); } finally { anchor.remove(); }
    const timer = setTimeout(() => { revoke(url); downloadCleanup.current = null; }, 60000);
    downloadCleanup.current = () => { clearTimeout(timer); revoke(url); };
  };

  const exportBackup = () => {
    setTransferError('');
    setFeedback('');
    try {
      downloadFile(new Blob([serializeDraft(snapshot)], { type: 'application/json' }), 'resumestudio-backup.json');
      setFeedback('Backup downloaded. It contains personal data; store it privately.');
    } catch (error) {
      downloadCleanup.current?.();
      downloadCleanup.current = null;
      console.error('Unable to export resume backup:', error);
      setTransferError(`Backup could not be downloaded: ${error.message}`);
    }
  };

  const importBackup = async event => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const request = ++importRequest.current;
    setTransferError('');
    setFeedback('');
    try {
      if (file.size > MAX_BACKUP_BYTES) throw new Error('Choose a JSON backup no larger than 2 MB.');
      const imported = normalizeDraft(JSON.parse(await file.text()));
      if (request !== importRequest.current) return;
      if (hasResumeContent(latestSnapshot.current.formData) && !window.confirm('Replace your current resume with this backup? You can undo this change.')) return;
      update(() => imported);
      setFeedback('Draft imported. Review your details before exporting.');
    } catch (error) {
      if (request !== importRequest.current) return;
      console.error('Unable to import resume backup:', error);
      setTransferError(`Backup could not be imported: ${error.message}`);
    }
  };

  const downloadResume = async () => {
    setExportError('');
    if (!formData.fullName.trim()) {
      setExportError('Add your full name before exporting your resume.');
      document.getElementById('personal-fullName')?.focus();
      return;
    }
    setExporting(true);
    const request = ++exportRequest.current;
    try {
      const { generateResumePdf } = await import('./resumePdf');
      const blob = await generateResumePdf(snapshot);
      if (request !== exportRequest.current) return;
      const name = formData.fullName.trim().replace(/[<>:"/\\|?*]|\p{Cc}/gu, '-').slice(0, 100);
      downloadFile(blob, `Resume - ${name}.pdf`);
    } catch (error) {
      if (request !== exportRequest.current) return;
      downloadCleanup.current?.();
      downloadCleanup.current = null;
      console.error('Unable to download resume PDF:', error);
      setExportError('The PDF could not be downloaded. Please try again. Your resume is still available in the editor.');
    } finally { if (request === exportRequest.current) setExporting(false); }
  };

  return (
    <div className="app-shell">
      <a className="skip-link" href="#resume-editor">Skip to editor</a>
      <header className="app-header">
        <div className="brand"><span className="brand-mark"><FileText size={23} aria-hidden="true" /></span><span>Resume<span className="brand-light">Studio</span><small>A thoughtful first impression.</small></span></div>
        <div className="header-actions">
          <span className="local-badge"><span /> Local draft. No account needed.</span>
          <button className="button button-primary" onClick={downloadResume} disabled={exporting} aria-busy={exporting}><Download size={17} aria-hidden="true" /> {exporting ? 'Preparing PDF...' : 'Download PDF'}</button>
        </div>
      </header>
      <main className="app-main">
        <section className="workspace-intro" aria-labelledby="workspace-title">
          <div><p className="eyebrow">YOUR EXPERIENCE. YOUR NEXT CHAPTER.</p><h1 id="workspace-title">Make a lasting first impression.</h1><p>A clear story. A considered design. A resume that feels like you.</p></div>
          <button className="button button-secondary" onClick={() => replaceForm(DEMO_DATA, 'Replace your current details with the demo? You can undo this change.')}><Eye size={16} aria-hidden="true" /> Load Demo Data</button>
        </section>
        <section className="design-panel" aria-label="Resume design">
          <div className="template-picker">
            <div className="control-heading"><span className="step-number">01</span><h2>Choose your layout</h2><span className="subtle">Made for every profession</span></div>
            <div className="template-options">
              {Object.entries(TEMPLATES).map(([key, option]) => (
                <button key={key} className="template-option" onClick={() => setTemplate(key)} aria-pressed={template === key} title={option.description}>
                  <span className={`template-miniature miniature-${key}`} aria-hidden="true"><i /><i /><i /><i /></span>
                  <span className="template-copy"><strong>{option.name}</strong><small>{option.subtitle}</small></span>
                  <span className="selection-indicator" aria-hidden="true">{template === key && <Check size={12} />}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="theme-picker">
            <div className="control-heading"><span className="step-number">02</span><h2>Make it yours</h2></div>
            <div className="theme-options">
              {Object.entries(THEMES).map(([key, theme]) => <button key={key} className="theme-swatch" onClick={() => setCurrentTheme(key)} aria-label={`${theme.name} theme`} aria-pressed={currentTheme === key} title={theme.name} style={{ '--swatch': theme.headerColor }}>{currentTheme === key && <Check size={14} aria-hidden="true" />}</button>)}
            </div>
            <p className="theme-caption">{activeTheme.name} <span>/ Color palette</span></p>
          </div>
        </section>
        <div className="draft-toolbar">
          <p className="draft-notice" role={storageError ? 'alert' : 'status'}>{storageError || 'Each visit starts with empty fields. Edits save only in this browser; restore your saved draft manually. Avoid shared devices for personal information.'}</p>
          {restoreAvailable && showingDemo && <button className="button button-secondary" onClick={() => updateForm(() => lastSaved.current.persistedSnapshot.formData)}>Restore saved draft</button>}
        </div>
        <div className="editing-toolbar" role="group" aria-label="Editing and backups">
          <button className="button button-secondary" onClick={undo} disabled={!canUndo} title="Undo the last change"><Undo2 size={16} aria-hidden="true" /> Undo</button>
          <button className="button button-secondary" onClick={redo} disabled={!canRedo} title="Redo the last undone change"><Redo2 size={16} aria-hidden="true" /> Redo</button>
          <span className="toolbar-divider" />
          <button className="button button-secondary" onClick={exportBackup}><Download size={16} aria-hidden="true" /> Backup JSON</button>
          <button className="button button-secondary" onClick={() => importRef.current.click()}><Upload size={16} aria-hidden="true" /> Import JSON</button>
          <input ref={importRef} hidden type="file" accept=".json,application/json" aria-label="Import resume backup" onChange={importBackup} />
          <span className="history-hint">Last 100 edits in this tab. Backups stay on your device.</span>
        </div>
        {feedback && <p className="action-feedback" role="status">{feedback}</p>}
        {transferError && <p role="alert">{transferError}</p>}
        {exportError && <p role="alert">{exportError}</p>}
        <div className="workspace">
          <section className="editor-panel" id="resume-editor" aria-labelledby="editor-heading" tabIndex={-1}>
            <div className="panel-heading"><div><p className="eyebrow">THE CONTENT</p><h2 id="editor-heading">Your Details</h2></div><button className="button button-quiet" onClick={() => replaceForm(EMPTY_FORM, 'Clear all current details? You can undo this change. Your selected layout and section order will stay.')} >Clear Form</button></div>
            <nav className="section-nav" aria-label="Resume sections">
              <a href="#personal">Profile</a>{orderedSections.map(section => <a key={section.key} href={`#${section.key}`}>{section.label}</a>)}
            </nav>
            <div className="editor-content">
              <section className="form-section" id="personal" aria-labelledby="personal-heading">
                <div className="section-heading"><span className="section-number">01</span><div><h3 id="personal-heading">Personal Information</h3><p>Only your name is required to export. Empty sections are omitted.</p></div></div>
                <div className="field-grid">
                  {PERSONAL_FIELDS.map(field => <Field key={field.name} {...field} id={`personal-${field.name}`} value={formData[field.name]} onChange={value => handlePersonalChange(field.name, value)} wide={field.name === 'fullName' || field.name === 'headline'} />)}
                  <Field id="personal-summary" name="summary" label="Professional summary" placeholder="Optional: introduce your strengths, experience, and what you bring to your next role." multiline wide value={formData.summary} onChange={value => handlePersonalChange('summary', value)} />
                </div>
              </section>
              {orderedSections.map((section, sectionIndex) => (
                <section key={section.key} id={section.key} className="form-section" aria-labelledby={`${section.key}-heading`}>
                  <div className="section-heading"><span className="section-number">{String(sectionIndex + 2).padStart(2, '0')}</span><div><h3 id={`${section.key}-heading`}>{section.label}</h3><p>{section.hint}</p></div>
                    <div className="section-order-controls">
                      <button aria-label={`Move ${section.label} up`} title="Move section up" disabled={sectionIndex === 0} onClick={() => moveSection(sectionIndex, -1)}><ArrowUp size={15} aria-hidden="true" /></button>
                      <button aria-label={`Move ${section.label} down`} title="Move section down" disabled={sectionIndex === orderedSections.length - 1} onClick={() => moveSection(sectionIndex, 1)}><ArrowDown size={15} aria-hidden="true" /></button>
                    </div>
                  </div>
                  {formData[section.key].map((item, index) => (
                    <fieldset key={index} className="entry-card">
                      <legend>{section.label === 'Skills' ? 'Skill group' : 'Entry'} {String(index + 1).padStart(2, '0')}</legend>
                      {formData[section.key].length > 1 && <button className="remove-entry" aria-label={`Remove ${section.label} entry ${index + 1}`} onClick={() => removeField(section.key, index)}><Trash2 size={15} aria-hidden="true" /></button>}
                      <div className="field-grid">{section.fields.map(field => <Field key={field.name} {...field} id={`${section.key}-${index}-${field.name}`} ariaLabel={`${field.label} ${index + 1}`} value={item[field.name]} onChange={value => handleArrayChange(section.key, index, field.name, value)} />)}</div>
                    </fieldset>
                  ))}
                  <button className="add-entry" onClick={() => addField(section.key)} disabled={formData[section.key].length >= MAX_ENTRIES}><Plus size={15} aria-hidden="true" /> {formData[section.key].length >= MAX_ENTRIES ? `Maximum ${MAX_ENTRIES} entries reached` : `Add ${section.label}`}</button>
                </section>
              ))}
              <div className="writing-tip"><ShieldCheck size={20} aria-hidden="true" /><p><strong>Good content beats a magic score.</strong> Match your genuine skills to each role and show achievements rather than just responsibilities. Use the arrow buttons to put the most relevant sections first.</p></div>
            </div>
          </section>
          <section className="preview-panel" aria-labelledby="preview-heading">
            <div className="preview-toolbar"><div><span className="preview-dot" /><h2 id="preview-heading">Live preview</h2><span className="preview-template">{TEMPLATES[template].name}</span></div><span className="paper-badge">A4 / {Math.round(paperSize.scale * 100)}%</span></div>
            <div className="resume-preview-frame" role="region" aria-label="Resume preview" tabIndex={0}>
              <div className="resume-viewport" ref={viewportRef}><div className="resume-sheet-size" style={{ width: paperSize.width * paperSize.scale, height: paperSize.height * paperSize.scale }}>
                <article id="resume-preview" ref={paperRef} className={`resume-document template-${template}`} style={{ '--resume-ink': activeTheme.headerColor, '--resume-accent': activeTheme.accentColor, transform: `scale(${paperSize.scale})` }} aria-label="Resume document">
                  <ResumeContent formData={showingDemo ? DEMO_DATA : formData} sectionOrder={sectionOrder} />
                </article>
              </div></div>
            </div>
            <p className="preview-footnote"><FileText size={14} aria-hidden="true" /> {showingDemo ? 'Sample preview only. Start typing to see your own resume.' : 'Your resume updates as you type. No demo content is included.'}</p>
            <details className="guidance-card"><summary><Download size={16} aria-hidden="true" /> PDF download</summary><p>Download an A4 PDF directly, without a print dialog, browser date, page title, or page URL. Text stays selectable and valid links stay clickable. All layouts export in one column with your selected colors and section order. PDF typography is standardized for consistent output across devices.</p></details>
            <details className="guidance-card"><summary><ShieldCheck size={17} aria-hidden="true" /> What about an ATS score?</summary><p>There is no universal ATS score. This app does not score or predict employer screening results. The Chronological layout uses one column and standard headings; all PDFs use selectable text. Tailor your content truthfully and follow the employer's file-format requirements.</p></details>
          </section>
        </div>
      </main>
    </div>
  );
}

function Field({ id, name, label, placeholder, type = 'text', value, onChange, multiline, wide, required, ariaLabel }) {
  const Input = multiline ? 'textarea' : 'input';
  const linkField = ['website', 'linkedIn', 'gitHub', 'link'].includes(name);
  const invalidLink = linkField && value.trim() && !safeHref(value.trim());
  return <div className={`field${wide ? ' field-wide' : ''}`}>
    <label htmlFor={id}>{label}{required && <span className="required-mark" aria-hidden="true"> *</span>}</label>
    <Input id={id} name={name} type={multiline ? undefined : type} rows={multiline ? 4 : undefined} value={value} onChange={event => onChange(event.target.value)} placeholder={placeholder} aria-label={ariaLabel || label} aria-required={required || undefined} aria-invalid={invalidLink ? true : undefined} aria-describedby={invalidLink ? `${id}-error` : undefined} />
    {invalidLink && <p className="field-error" id={`${id}-error`}>Enter a valid website address. This link is currently shown as plain text.</p>}
  </div>;
}

function ResumeDescription({ text }) {
  const lines = text.split('\n').map(line => line.replace(/^\s*[-*\u2022]\s+/, '').trim()).filter(Boolean);
  if (!lines.length) return null;
  return lines.length > 1 ? <ul className="resume-bullets">{lines.map((line, index) => <li key={index}>{line}</li>)}</ul> : <p className="resume-description">{lines[0]}</p>;
}

function ResumeLink({ value, className }) {
  const href = safeHref(value.trim());
  return href ? <a href={href} className={className}>{value.trim().replace(/^https?:\/\//i, '').replace(/\/$/, '')}</a> : <span className={className}>{value}</span>;
}

function ResumeSection({ title, children }) {
  return <section className="resume-section"><h2 className="resume-section-title">{title}</h2><div className="resume-section-content">{children}</div></section>;
}

function ResumeEntry({ item, kind }) {
  if (kind === 'skills' || kind === 'languages') {
    const title = kind === 'skills' ? item.category : item.name;
    const text = kind === 'skills' ? item.items : item.proficiency;
    return <p className="resume-entry resume-skill">{title && <strong>{title}{text ? ': ' : ''}</strong>}{text}</p>;
  }
  const title = kind === 'workExperience' ? item.position || item.company
    : kind === 'education' ? item.institution
      : kind === 'volunteering' ? item.role || item.organization : item.name;
  const date = kind === 'certifications' ? item.date : item.duration;
  const organization = kind === 'workExperience' ? [item.position && item.company, item.location].filter(Boolean).join(' | ')
    : kind === 'volunteering' ? item.role && item.organization : kind === 'certifications' ? item.issuer : '';
  return <div className="resume-entry">
    <div className="resume-entry-heading">{title && <h3>{title}</h3>}{date && <span className="resume-date">{date}</span>}</div>
    {organization && <p className="resume-organization">{organization}</p>}
    {kind === 'education' && <p>{item.certification}{item.cgpa && `${item.certification ? ' | ' : ''}${item.cgpa}`}</p>}
    {item.link?.trim() && <ResumeLink value={item.link} className="resume-project-link" />}
    {item.technologies?.trim() && <p className="resume-methods">{item.technologies}</p>}
    {item.description && <ResumeDescription text={item.description} />}
  </div>;
}

function ResumeContent({ formData, sectionOrder }) {
  return <>
    <header className="resume-masthead">
      <h1 className="resume-title">{formData.fullName.trim() || 'Your Full Name'}</h1>
      {formData.headline.trim() && <p className="resume-headline">{formData.headline}</p>}
      <div className="resume-contact">
        {formData.address.trim() && <span>{formData.address}</span>}
        {formData.phone.trim() && <span>{formData.phone}</span>}
        {formData.email.trim() && <a href={`mailto:${formData.email}`}>{formData.email}</a>}
        {[formData.website, formData.linkedIn, formData.gitHub].filter(value => value.trim()).map((value, index) => <ResumeLink key={index} value={value} />)}
      </div>
    </header>
    {formData.summary.trim() && <ResumeSection title="Professional Summary"><p className="resume-summary">{formData.summary}</p></ResumeSection>}
    <div className="resume-body">{sectionOrder.map(key => {
      const entries = formData[key].filter(hasContent);
      if (!entries.length) return null;
      return <ResumeSection key={key} title={SECTIONS.find(section => section.key === key).label}>{entries.map((item, index) => <ResumeEntry key={index} item={item} kind={key} />)}</ResumeSection>;
    })}</div>
  </>;
}
