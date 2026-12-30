import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('empty start, live editing, optional sections, history, and private JSON round-trip', async ({ page }) => {
  const name = page.getByRole('textbox', { name: 'Full Name', exact: true });
  const preview = page.getByRole('region', { name: 'Resume preview' });
  await expect(name).toHaveValue('');
  await expect(preview).toContainText('Alex Morgan');
  await name.fill('Taylor Example');
  await page.getByRole('textbox', { name: 'Institution / College Name 1', exact: true }).fill('My University');
  await page.getByRole('textbox', { name: 'Company Name 1', exact: true }).fill('My Organization');
  await page.getByRole('textbox', { name: 'Certification Name 1', exact: true }).fill('My Credential');
  await page.getByRole('textbox', { name: 'Language 1', exact: true }).fill('French');
  await page.getByRole('textbox', { name: 'Volunteer Organization 1', exact: true }).fill('My Community');
  await page.getByRole('button', { name: 'Move Education up', exact: true }).click();
  await page.getByRole('button', { name: 'Forest theme', exact: true }).click();
  await expect(preview).not.toContainText('Alex Morgan');
  await expect(preview.getByRole('heading', { level: 2 })).toHaveText(['Education', 'Work Experience', 'Certifications', 'Languages', 'Volunteering']);
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Backup JSON', exact: true }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('resumestudio-backup.json');
  const json = await readFile(await download.path(), 'utf8');
  const backup = JSON.parse(json);
  expect(backup.formData.fullName).toBe('Taylor Example');
  expect(backup.sectionOrder[0]).toBe('education');

  await page.reload();
  await expect(name).toHaveValue('');
  await expect(preview).toContainText('Alex Morgan');
  await page.getByRole('button', { name: 'Restore saved draft', exact: true }).click();
  await expect(name).toHaveValue('Taylor Example');
  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('button', { name: 'Clear Form', exact: true }).click();
  await expect(name).toHaveValue('');
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(name).toHaveValue('Taylor Example');
  await page.getByRole('button', { name: 'Redo', exact: true }).click();
  await expect(name).toHaveValue('');
  await page.getByLabel('Import resume backup').setInputFiles({ name: 'resume.json', mimeType: 'application/json', buffer: Buffer.from(json) });
  await expect(name).toHaveValue('Taylor Example');
  await expect(page.getByRole('button', { name: 'Forest theme', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(preview).toContainText('My Credential');
  await page.getByLabel('Import resume backup').setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{"bad":') });
  await expect(page.getByRole('alert')).toContainText('Backup could not be imported');
  await expect(name).toHaveValue('Taylor Example');
});

test('responsive scaled paper and a sticky desktop preview', async ({ page, isMobile }) => {
  await page.getByRole('textbox', { name: 'Full Name', exact: true }).fill('Responsive Example');
  for (const width of [320, 390, 768, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    await expect.poll(() => page.evaluate(() => {
      const sheet = document.querySelector('.resume-sheet-size');
      const viewport = document.querySelector('.resume-viewport');
      return document.documentElement.scrollWidth <= window.innerWidth + 1 &&
        sheet.getBoundingClientRect().width <= viewport.clientWidth + 1;
    })).toBe(true);
  }
  if (!isMobile) {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.evaluate(() => window.scrollTo(0, document.querySelector('.workspace').offsetTop + 100));
    await expect.poll(() => page.locator('.preview-panel').evaluate(element => Math.round(element.getBoundingClientRect().top))).toBe(20);
    await page.locator('.editor-content').evaluate(element => { element.scrollTop = 500; });
    await expect.poll(() => page.locator('.preview-panel').evaluate(element => Math.round(element.getBoundingClientRect().top))).toBe(20);
  }
});

test('keyboard controls and automated WCAG accessibility checks', async ({ page, isMobile }) => {
  if (isMobile) await page.getByRole('link', { name: 'Skip to editor' }).focus();
  else await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to editor' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#resume-editor')).toBeFocused();
  const sample = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(sample.violations).toEqual([]);
  await page.getByRole('textbox', { name: 'Full Name', exact: true }).fill('Accessible Example');
  await page.getByRole('button', { name: 'Move Education up', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Move Education up', exact: true })).toBeDisabled();
  const edited = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(edited.violations).toEqual([]);
});

test('all templates download searchable PDFs without browser headers or footers', async ({ page }) => {
  const vercel = JSON.parse(await readFile('vercel.json', 'utf8'));
  const policy = vercel.headers[0].headers.find(header => header.key === 'Content-Security-Policy').value;
  await page.route('**/*', async route => {
    if (!route.request().isNavigationRequest()) return route.continue();
    const response = await route.fetch();
    await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': policy } });
  });
  await page.reload();
  await page.evaluate(() => {
    document.title = 'Browser Print Header Marker';
    window.location.hash = 'skills';
    window.print = () => { throw new Error('Native printing must not be used for PDF download'); };
  });
  await page.getByRole('button', { name: 'Load Demo Data', exact: true }).click();
  await page.getByRole('textbox', { name: 'Full Name', exact: true }).fill('PDF Example');
  await page.getByRole('textbox', { name: 'Certification Name 1', exact: true }).fill('Verified Credential Marker');
  await page.getByRole('textbox', { name: 'Institution / College Name 1', exact: true }).fill('Université Example');
  await page.getByRole('textbox', { name: 'Language 1', exact: true }).fill('Français');
  await page.getByRole('textbox', { name: 'Proficiency 1', exact: true }).fill('Fluent');
  await page.getByRole('textbox', { name: 'Volunteer Organization 1', exact: true }).fill('Community Service Marker');
  await page.getByRole('button', { name: 'Move Education up', exact: true }).click();
  await page.getByRole('textbox', { name: 'Project description 1', exact: true }).fill(
    Array.from({ length: 65 }, (_, index) => `Achievement ${index + 1}: delivered a meaningful result for the team.`).join('\n')
  );
  for (const template of ['Chronological', 'Functional', 'Combination']) {
    await page.getByRole('button', { name: new RegExp(template, 'i') }).click();
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download PDF', exact: true }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('Resume - PDF Example.pdf');
    const loadingTask = getDocument({ data: new Uint8Array(await readFile(await download.path())) });
    const pdf = await loadingTask.promise;
    try {
      expect(pdf.numPages).toBeGreaterThan(1);
      expect(pdf.numPages).toBeLessThanOrEqual(6);
      let text = '';
      let websiteLink = false;
      for (let number = 1; number <= pdf.numPages; number++) {
        const pdfPage = await pdf.getPage(number);
        const content = await pdfPage.getTextContent();
        text += content.items.filter(item => 'str' in item).map(item => item.str).join(' ') + ' ';
        websiteLink ||= (await pdfPage.getAnnotations()).some(annotation => annotation.url?.startsWith('https://example.com'));
      }
      text = text.replace(/\s+/g, ' ');
      for (const marker of ['PDF Example', 'Achievement 65:', 'Verified Credential Marker', 'Université Example', 'Français', 'Fluent', 'Community Service Marker']) expect(text).toContain(marker);
      expect(text.toLowerCase()).toContain('education');
      expect(text.toLowerCase()).toContain('work experience');
      expect(text.toLowerCase().indexOf('education')).toBeLessThan(text.toLowerCase().indexOf('work experience'));
      expect(text).not.toContain('Your Details');
      expect(text).not.toContain('Backup JSON');
      expect(text).not.toContain('Browser Print Header Marker');
      expect(text).not.toContain('localhost');
      expect(text).not.toContain('127.0.0.1');
      expect(text).not.toContain('#skills');
      expect(text).not.toMatch(/\d{1,2}\/\d{1,2}\/\d{2,4},?\s+\d{1,2}:\d{2}/);
      expect(websiteLink).toBe(true);
    } finally { await loadingTask.destroy(); }
  }
  await expect(page).toHaveTitle('Browser Print Header Marker');
});
