import React from 'react';
import { act, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import App from './App.jsx';
import { DEFAULT_ORDER, EMPTY_FORM, MAX_BACKUP_BYTES, MAX_ENTRIES, normalizeDraft, serializeDraft } from './resumeModel';
import useResumeHistory from './useResumeHistory';
import { generateResumePdf } from './resumePdf';

vi.mock('./resumePdf', () => ({ generateResumePdf: vi.fn() }));

const draftKey = 'resume-builder-draft-v1';

beforeEach(() => {
  window.localStorage.clear();
  vi.spyOn(window, 'print').mockImplementation(() => {});
  vi.spyOn(window, 'confirm').mockReturnValue(true);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test('starts empty after reopening and restores a saved draft only on request', () => {
  const { unmount } = render(<App />);
  fireEvent.change(screen.getByRole('textbox', { name: 'Full Name' }), { target: { value: 'Alex Example' } });
  fireEvent.click(screen.getByRole('button', { name: 'Add Education' }));
  fireEvent.change(screen.getByRole('textbox', { name: 'Institution / College Name 2' }), { target: { value: 'Example University' } });
  fireEvent.click(screen.getByRole('button', { name: /functional/i }));
  fireEvent.click(screen.getByRole('button', { name: 'Teal theme' }));
  unmount();

  render(<App />);
  expect(screen.getAllByRole('textbox').every(input => input.value === '')).toBe(true);
  expect(JSON.parse(window.localStorage.getItem(draftKey)).formData.fullName).toBe('Alex Example');
  expect(screen.getByRole('button', { name: /functional/i })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: 'Teal theme' })).toHaveAttribute('aria-pressed', 'true');
  fireEvent.click(screen.getByRole('button', { name: 'Rose theme' }));
  expect(JSON.parse(window.localStorage.getItem(draftKey)).formData.fullName).toBe('Alex Example');
  fireEvent.click(screen.getByRole('button', { name: 'Restore saved draft' }));
  expect(screen.getByRole('textbox', { name: 'Full Name' })).toHaveValue('Alex Example');
  expect(screen.getByRole('textbox', { name: 'Institution / College Name 2' })).toHaveValue('Example University');
  expect(screen.getByRole('button', { name: 'Rose theme' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.queryByRole('button', { name: 'Restore saved draft' })).not.toBeInTheDocument();
});

test('shows a sample with empty fields and replaces it immediately without mixing in demo content', () => {
  render(<App />);
  const preview = within(screen.getByRole('region', { name: 'Resume preview' }));
  expect(screen.getAllByRole('textbox').every(input => input.value === '')).toBe(true);
  expect(preview.getByText('Alex Morgan')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Add Education' }));
  expect(preview.getByText('Alex Morgan')).toBeInTheDocument();
  fireEvent.change(screen.getByRole('textbox', { name: 'Institution / College Name 2' }), { target: { value: 'My University' } });
  expect(preview.getByText('My University')).toBeInTheDocument();
  expect(preview.queryByText('Alex Morgan')).not.toBeInTheDocument();
  expect(preview.queryByText('Example & Co.')).not.toBeInTheDocument();
  expect(screen.getByRole('textbox', { name: 'Full Name' })).toHaveValue('');
  fireEvent.change(screen.getByRole('textbox', { name: 'Full Name' }), { target: { value: 'My Name' } });
  expect(preview.getByText('My Name')).toBeInTheDocument();
  fireEvent.change(screen.getByRole('textbox', { name: 'Full Name' }), { target: { value: 'My New Name' } });
  expect(preview.getByText('My New Name')).toBeInTheDocument();
  expect(preview.queryByText('My Name')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Clear Form' }));
  expect(screen.getAllByRole('textbox').every(input => input.value === '')).toBe(true);
  expect(preview.getByText('Alex Morgan')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Restore saved draft' })).not.toBeInTheDocument();
});

test('uses Alex Morgan only as a placeholder until the user enters a name or loads the demo', () => {
  render(<App />);
  const name = screen.getByRole('textbox', { name: 'Full Name' });
  expect(name).toHaveAttribute('placeholder', 'Alex Morgan');
  expect(name).toHaveValue('');
  fireEvent.click(screen.getByRole('button', { name: 'Load Demo Data' }));
  expect(name).toHaveValue('Alex Morgan');
  expect(screen.getByRole('textbox', { name: 'Professional title' })).toHaveValue('Operations & Project Coordinator');
  fireEvent.click(screen.getByRole('button', { name: 'Clear Form' }));
  expect(name).toHaveValue('');
  expect(name).toHaveAttribute('placeholder', 'Alex Morgan');
});

test('preserves an invalid saved draft under StrictMode until an edit', () => {
  window.localStorage.setItem(draftKey, '{"version":1,"formData":{}}');
  vi.spyOn(console, 'error').mockImplementation(() => {});
  render(<React.StrictMode><App /></React.StrictMode>);
  expect(screen.getByRole('alert')).toHaveTextContent('could not be loaded');
  expect(window.localStorage.getItem(draftKey)).toBe('{"version":1,"formData":{}}');
  fireEvent.change(screen.getByRole('textbox', { name: 'Full Name' }), { target: { value: 'Alex Example' } });
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expect(JSON.parse(window.localStorage.getItem(draftKey)).formData.fullName).toBe('Alex Example');
});

test('reports storage failure while keeping the edited resume available', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Storage unavailable'); });
  vi.spyOn(console, 'error').mockImplementation(() => {});
  render(<App />);
  fireEvent.change(screen.getByRole('textbox', { name: 'Full Name' }), { target: { value: 'Alex Example' } });
  expect(screen.getByRole('alert')).toHaveTextContent('could not be saved');
  expect(within(screen.getByRole('region', { name: 'Resume preview' })).getByText('Alex Example')).toBeInTheDocument();
});

test('requires a name and downloads a PDF without opening print or changing the page title', async () => {
  document.title = 'Resume Builder';
  const blob = new Blob(['PDF'], { type: 'application/pdf' });
  generateResumePdf.mockResolvedValue(blob);
  vi.stubGlobal('URL', class extends URL {
    static createObjectURL = vi.fn(() => 'blob:resume-pdf');
    static revokeObjectURL = vi.fn();
  });
  const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () {
    expect(this.download).toBe('Resume - Alex Example.pdf');
    expect(this.href).toBe('blob:resume-pdf');
  });
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Download PDF' }));
  expect(generateResumePdf).not.toHaveBeenCalled();
  expect(screen.getByRole('alert')).toHaveTextContent('Add your full name');
  fireEvent.change(screen.getByRole('textbox', { name: 'Full Name' }), { target: { value: 'Alex Example' } });
  fireEvent.click(screen.getByRole('button', { name: 'Download PDF' }));
  expect(screen.getByRole('button', { name: 'Preparing PDF...' })).toBeDisabled();
  await waitFor(() => expect(click).toHaveBeenCalledTimes(1));
  expect(generateResumePdf).toHaveBeenCalledWith(expect.objectContaining({ formData: expect.objectContaining({ fullName: 'Alex Example' }) }));
  expect(URL.createObjectURL).toHaveBeenCalledWith(blob);
  expect(window.print).not.toHaveBeenCalled();
  expect(document.title).toBe('Resume Builder');
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('reports PDF failures and allows retry without changing the document title', async () => {
  document.title = 'Resume Builder';
  generateResumePdf.mockRejectedValue(new Error('PDF generation unavailable'));
  vi.spyOn(console, 'error').mockImplementation(() => {});
  render(<App />);
  fireEvent.change(screen.getByRole('textbox', { name: 'Full Name' }), { target: { value: 'Alex Example' } });
  fireEvent.click(screen.getByRole('button', { name: 'Download PDF' }));
  await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('PDF could not be downloaded'));
  expect(screen.getByRole('button', { name: 'Download PDF' })).toBeEnabled();
  expect(screen.getByRole('textbox', { name: 'Full Name' })).toHaveValue('Alex Example');
  expect(document.title).toBe('Resume Builder');
});

test.each(['Chronological', 'Functional', 'Combination'])('%s omits empty sections and renders multiline descriptions and grades correctly', template => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: new RegExp(template, 'i') }));
  fireEvent.change(screen.getByRole('textbox', { name: 'Full Name' }), { target: { value: 'Alex Example' } });
  const preview = within(screen.getByRole('region', { name: 'Resume preview' }));
  expect(preview.queryByText('Education')).not.toBeInTheDocument();
  expect(preview.queryByText('Skills')).not.toBeInTheDocument();
  expect(preview.queryByText('Featured Projects')).not.toBeInTheDocument();
  expect(preview.queryByText('Work Experience')).not.toBeInTheDocument();
  fireEvent.change(screen.getByRole('textbox', { name: 'Institution / College Name 1' }), { target: { value: 'Example University' } });
  fireEvent.change(screen.getByRole('textbox', { name: 'CGPA / % (Optional) 1' }), { target: { value: '95%' } });
  fireEvent.change(screen.getByRole('textbox', { name: 'Project Name 1' }), { target: { value: 'Example Project' } });
  fireEvent.change(screen.getByRole('textbox', { name: 'Project description 1' }), { target: { value: 'First achievement\nSecond achievement' } });
  expect(preview.getByText('Education')).toBeInTheDocument();
  expect(preview.getByText(/95%/)).not.toHaveTextContent('95% CGPA');
  expect(preview.getByText('First achievement').tagName).toBe('LI');
  expect(preview.getByText('Second achievement').tagName).toBe('LI');
});

test('clearing the form persists an empty draft', () => {
  const { unmount } = render(<App />);
  fireEvent.change(screen.getByRole('textbox', { name: 'Full Name' }), { target: { value: 'Alex Example' } });
  fireEvent.click(screen.getByRole('button', { name: 'Clear Form' }));
  unmount();
  render(<App />);
  expect(screen.getByRole('textbox', { name: 'Full Name' })).toHaveValue('');
});

test('restores legacy drafts and saves new optional professional profile fields', () => {
  const { unmount } = render(<App />);
  fireEvent.change(screen.getByRole('textbox', { name: 'Full Name' }), { target: { value: 'Alex Example' } });
  unmount();
  const legacy = JSON.parse(window.localStorage.getItem(draftKey));
  legacy.version = 1;
  delete legacy.formData.headline;
  delete legacy.formData.summary;
  delete legacy.formData.website;
  legacy.formData.education[0].metadata = { source: 'legacy' };
  window.localStorage.setItem(draftKey, JSON.stringify(legacy));

  const restored = render(<App />);
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expect(screen.getByRole('textbox', { name: 'Full Name' })).toHaveValue('');
  fireEvent.click(screen.getByRole('button', { name: 'Restore saved draft' }));
  expect(screen.getByRole('textbox', { name: 'Full Name' })).toHaveValue('Alex Example');
  expect(screen.getByRole('textbox', { name: 'Professional title' })).toHaveValue('');
  fireEvent.change(screen.getByRole('textbox', { name: 'Professional title' }), { target: { value: 'Operations Manager' } });
  fireEvent.change(screen.getByRole('textbox', { name: 'Professional summary' }), { target: { value: 'Experienced in team leadership and planning.' } });
  fireEvent.change(screen.getByRole('textbox', { name: 'Portfolio / Website' }), { target: { value: 'example.com' } });
  restored.unmount();
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Restore saved draft' }));
  const preview = within(screen.getByRole('region', { name: 'Resume preview' }));
  expect(preview.getByText('Operations Manager')).toBeInTheDocument();
  expect(preview.getByText('Experienced in team leadership and planning.')).toBeInTheDocument();
  expect(preview.getByRole('link', { name: 'example.com' })).toHaveAttribute('href', 'https://example.com/');
});

test('chronological layout puts experience before education and skips empty bullet lines', () => {
  render(<App />);
  fireEvent.change(screen.getByRole('textbox', { name: 'Company Name 1' }), { target: { value: 'Example Company' } });
  fireEvent.change(screen.getByRole('textbox', { name: 'Institution / College Name 1' }), { target: { value: 'Example University' } });
  fireEvent.change(screen.getByRole('textbox', { name: 'Role description 1' }), { target: { value: '- Led a project\n\n* Improved delivery' } });
  const preview = within(screen.getByRole('region', { name: 'Resume preview' }));
  expect(preview.getAllByRole('heading', { level: 2 }).map(heading => heading.textContent)).toEqual(['Work Experience', 'Education']);
  expect(preview.getAllByRole('listitem').map(item => item.textContent)).toEqual(['Led a project', 'Improved delivery']);
});

test('cancelling clear preserves edits; confirmed clear can be undone and redone', () => {
  render(<App />);
  const name = screen.getByRole('textbox', { name: 'Full Name' });
  fireEvent.change(name, { target: { value: 'Keep my work' } });
  window.confirm.mockReturnValueOnce(false);
  fireEvent.click(screen.getByRole('button', { name: 'Clear Form' }));
  expect(name).toHaveValue('Keep my work');
  fireEvent.click(screen.getByRole('button', { name: 'Clear Form' }));
  expect(name).toHaveValue('');
  fireEvent.click(screen.getByRole('button', { name: 'Undo', exact: true }));
  expect(name).toHaveValue('Keep my work');
  fireEvent.click(screen.getByRole('button', { name: 'Redo', exact: true }));
  expect(name).toHaveValue('');
  fireEvent.change(name, { target: { value: 'New direction' } });
  expect(screen.getByRole('button', { name: 'Redo', exact: true })).toBeDisabled();
});

test.each(['Chronological', 'Functional', 'Combination'])('%s preserves custom section order and renders optional sections', template => {
  render(<App />);
  fireEvent.change(screen.getByRole('textbox', { name: 'Company Name 1' }), { target: { value: 'My Company' } });
  fireEvent.change(screen.getByRole('textbox', { name: 'Institution / College Name 1' }), { target: { value: 'My University' } });
  fireEvent.change(screen.getByRole('textbox', { name: 'Certification Name 1' }), { target: { value: 'Project Management Credential' } });
  fireEvent.change(screen.getByRole('textbox', { name: 'Language 1' }), { target: { value: 'English' } });
  fireEvent.change(screen.getByRole('textbox', { name: 'Proficiency 1' }), { target: { value: 'Native' } });
  fireEvent.change(screen.getByRole('textbox', { name: 'Volunteer Organization 1' }), { target: { value: 'Community Group' } });
  fireEvent.click(screen.getByRole('button', { name: 'Move Education up' }));
  fireEvent.click(screen.getByRole('button', { name: new RegExp(template, 'i') }));
  const preview = within(screen.getByRole('region', { name: 'Resume preview' }));
  expect(preview.getAllByRole('heading', { level: 2 }).map(heading => heading.textContent)).toEqual(['Education', 'Work Experience', 'Certifications', 'Languages', 'Volunteering']);
  expect(preview.getByText('Project Management Credential')).toBeInTheDocument();
  expect(preview.getByText('Native')).toHaveTextContent('Native');
  expect(preview.getByText('Community Group')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Move Education up' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Move Volunteering down' })).toBeDisabled();
});

const backup = () => ({
  version: 2, formData: { ...EMPTY_FORM, fullName: 'Imported Person', languages: [{ name: 'French', proficiency: 'B2' }] },
  template: 'combination', currentTheme: 'forest', sectionOrder: [...DEFAULT_ORDER].reverse(),
});

function chooseFile(json, size) {
  const file = new File([json], 'backup.json', { type: 'application/json' });
  Object.defineProperty(file, 'text', { value: () => Promise.resolve(json) });
  if (size !== undefined) Object.defineProperty(file, 'size', { value: size });
  fireEvent.change(screen.getByLabelText('Import resume backup'), { target: { files: [file] } });
}

test('imports a validated backup atomically and supports undo of the replacement', async () => {
  render(<App />);
  fireEvent.change(screen.getByRole('textbox', { name: 'Full Name' }), { target: { value: 'Original Person' } });
  chooseFile(JSON.stringify(backup()));
  await waitFor(() => expect(screen.getByRole('textbox', { name: 'Full Name' })).toHaveValue('Imported Person'));
  expect(screen.getByRole('button', { name: 'Forest theme' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: /combination/i })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('textbox', { name: 'Language 1' })).toHaveValue('French');
  expect(JSON.parse(window.localStorage.getItem(draftKey)).sectionOrder).toEqual([...DEFAULT_ORDER].reverse());
  fireEvent.click(screen.getByRole('button', { name: 'Undo', exact: true }));
  expect(screen.getByRole('textbox', { name: 'Full Name' })).toHaveValue('Original Person');
  expect(screen.getByRole('button', { name: 'Classic theme' })).toHaveAttribute('aria-pressed', 'true');
});

test.each([
  ['malformed JSON', '{bad'],
  ['unsupported versions', JSON.stringify({ ...backup(), version: 99 })],
  ['duplicate section order', JSON.stringify({ ...backup(), sectionOrder: DEFAULT_ORDER.map(() => 'skills') })],
  ['invalid field types', JSON.stringify({ ...backup(), formData: { ...EMPTY_FORM, fullName: 42 } })],
])('rejects %s without changing current or saved details', async (_label, json) => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  render(<App />);
  fireEvent.change(screen.getByRole('textbox', { name: 'Full Name' }), { target: { value: 'Original Person' } });
  const saved = window.localStorage.getItem(draftKey);
  chooseFile(json);
  await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Backup could not be imported'));
  expect(screen.getByRole('textbox', { name: 'Full Name' })).toHaveValue('Original Person');
  expect(window.localStorage.getItem(draftKey)).toBe(saved);
});

test('rejects oversized imports before reading their content', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  render(<App />);
  chooseFile('{}', MAX_BACKUP_BYTES + 1);
  await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('no larger than 2 MB'));
  expect(screen.getByRole('textbox', { name: 'Full Name' })).toHaveValue('');
});

test('accepts a valid backup exactly at the 2 MB import limit', async () => {
  render(<App />);
  chooseFile(JSON.stringify(backup()).padEnd(MAX_BACKUP_BYTES, ' '));
  await waitFor(() => expect(screen.getByRole('textbox', { name: 'Full Name' })).toHaveValue('Imported Person'));
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('cancelling an import leaves the existing resume and theme intact', async () => {
  render(<App />);
  fireEvent.change(screen.getByRole('textbox', { name: 'Full Name' }), { target: { value: 'Original Person' } });
  window.confirm.mockReturnValueOnce(false);
  chooseFile(JSON.stringify(backup()));
  await waitFor(() => expect(window.confirm).toHaveBeenCalled());
  expect(screen.getByRole('textbox', { name: 'Full Name' })).toHaveValue('Original Person');
  expect(screen.getByRole('button', { name: 'Classic theme' })).toHaveAttribute('aria-pressed', 'true');
});

test('flags unsupported website protocols and preserves their text without a broken link', () => {
  render(<App />);
  const website = screen.getByRole('textbox', { name: 'Portfolio / Website' });
  fireEvent.change(website, { target: { value: 'ftp://example.com' } });
  expect(website).toHaveAttribute('aria-invalid', 'true');
  const preview = within(screen.getByRole('region', { name: 'Resume preview' }));
  expect(preview.getByText('ftp://example.com')).toBeInTheDocument();
  expect(preview.queryByRole('link')).not.toBeInTheDocument();
  fireEvent.change(website, { target: { value: 'https://example.com' } });
  expect(website).not.toHaveAttribute('aria-invalid');
  expect(preview.getByRole('link', { name: 'example.com' })).toHaveAttribute('href', 'https://example.com/');
});

test('serializes only entered content, not the sample, and enforces backup limits', () => {
  const empty = { formData: EMPTY_FORM, template: 'chronological', currentTheme: 'classic', sectionOrder: DEFAULT_ORDER };
  expect(normalizeDraft(JSON.parse(serializeDraft(empty))).formData.fullName).toBe('');
  const many = { ...backup(), formData: { ...EMPTY_FORM, languages: Array.from({ length: MAX_ENTRIES }, () => ({ name: 'English', proficiency: 'Fluent' })) } };
  expect(normalizeDraft(many).formData.languages).toHaveLength(MAX_ENTRIES);
  many.formData.languages.push({ name: 'French', proficiency: 'B2' });
  expect(() => normalizeDraft(many)).toThrow('between 1 and 100');
  const overhead = new Blob([serializeDraft(empty)]).size;
  const atLimit = serializeDraft({ ...empty, formData: { ...EMPTY_FORM, summary: 'x'.repeat(MAX_BACKUP_BYTES - overhead) } });
  expect(new Blob([atLimit]).size).toBe(MAX_BACKUP_BYTES);
  expect(() => serializeDraft({ ...empty, formData: { ...EMPTY_FORM, summary: 'x'.repeat(MAX_BACKUP_BYTES) } })).toThrow('2 MB');
});

test('history retains only the last 100 changes and redoes them in order', () => {
  const { result } = renderHook(() => useResumeHistory({ value: 0 }));
  act(() => {
    for (let value = 1; value <= 110; value++) result.current.update(() => ({ value }));
  });
  act(() => {
    for (let count = 0; count < 100; count++) result.current.undo();
  });
  expect(result.current.snapshot.value).toBe(10);
  expect(result.current.canUndo).toBe(false);
  act(() => {
    for (let count = 0; count < 100; count++) result.current.redo();
  });
  expect(result.current.snapshot.value).toBe(110);
  expect(result.current.canRedo).toBe(false);
});
