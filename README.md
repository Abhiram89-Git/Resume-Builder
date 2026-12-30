# ResumeStudio

A browser-only React resume builder for any profession. Includes three layouts,
fourteen color palettes, reorderable sections, undo/redo, private JSON backups,
browser-local saving, and direct text-based PDF downloads. No account or backend.

## Run locally

Use Node.js 24.15+ LTS (the CI runtime) or Node.js 26+. The package also supports
the 22.22.2+ maintenance line, matching the test tooling's runtime requirements.

```powershell
npm.cmd ci
npm.cmd start
```

Open http://127.0.0.1:3000. The dev server binds to loopback and fails explicitly
if the port is occupied. `npm start` also works in shells that do not block
PowerShell scripts. Create React App has been replaced with Vite; the start
command is unchanged.

```powershell
npm.cmd run check
```

This runs ESLint, Vitest/Testing Library tests, and an optimized production build.
Use `npm.cmd run test:watch` for interactive unit testing.

## Editing

- Every visit starts with empty input fields. "Alex Morgan" is a placeholder,
  not an entered name.
- While fields are empty, the preview shows a clearly labelled fictional sample.
  The first nonblank detail switches the entire preview to your own data.
  Sample achievements are never mixed into your resume.
- **Load Demo Data** explicitly fills the form with the unchanged fictional
  sample. Do not present its example achievements as your own.
- Optional sections include certifications, languages, and volunteering, in
  addition to experience, education, skills, and projects. Empty sections are
  omitted from the preview and PDF.
- Use each section's **Move up/down** buttons to change its position. The
  navigation, editor, preview, backup, and PDF export follow that order.
  Contact details and the optional summary stay at the top.
- Enter your most recent experience and education first. Multiple nonempty
  lines in achievement descriptions become bullets.
- **Undo/Redo** cover the last 100 changes in this tab, including text, entry
  removal, ordering, palette/layout changes, clearing, and imports. New edits
  discard the redo branch. Native text-field keyboard shortcuts are unchanged.
- Clearing or replacing entered content asks for confirmation. Confirmed
  replacements can also be undone.
- Each repeatable section supports up to 100 entries; the add button explains
  when the limit is reached.

The desktop preview stays beside the form and scrolls independently for long
resumes. On mobile, panels stack and scroll normally. The A4 paper preview
scales to its panel without changing the exported font sizes.

### Layouts and ATS expectations

- **Chronological:** simple single-column layout. Experience is first by default.
- **Functional:** section headings in a left column, with their content beside
  them. The PDF uses one column while preserving the same section order.
- **Combination:** centered editorial heading and restrained accent rules.

There is no universal ATS score, and the app does not calculate or promise one.
Standard headings and text-based export support readability, but employer
systems, relevant experience, job requirements, and file requirements determine
screening. Chronological is the simplest layout for online applications.
Tailor content truthfully and avoid keyword stuffing.

## Drafts, backups, and privacy

Edits, layout, palette, and section order are saved in this browser's localStorage.
Details are not automatically filled when reopening the app: choose **Restore
saved draft** to continue. Layout, palette, and ordering preferences are restored
automatically. Changing preferences before restoration does not erase the saved
details. Older version-1 drafts remain readable; new optional fields start blank.

**Backup JSON** downloads the currently entered resume and its design settings,
not the display-only sample or undo history. **Import JSON** validates the entire
file before replacing anything. Invalid JSON, unsupported formats, invalid
field types, duplicate/missing sections, and oversized imports leave current
details untouched. The file limit is 2 MB; the same limit applies to backups and
local saves. Importing over entered content asks for confirmation.

Backups and localStorage contain personal data in plain text, not encrypted.
They are not uploaded or synchronized by the app. Store downloaded backups
privately and avoid shared devices. Private browsing, clearing site data, or
changing domains can remove or hide saved drafts. Confirmed **Clear Form**
replaces saved details with an empty form while retaining design settings.
Undo can recover them in the current tab.

Storage, import, and export errors are displayed explicitly. An unreadable
stored draft is left untouched until you edit or change a design preference.
Always keep a private JSON backup if the resume matters.

## PDF export

1. Enter your full name and resume details.
2. Select **Download PDF** and wait for the file to download.

The app generates an A4 PDF locally using pdfmake and bundled Roboto fonts.
No print dialog or external PDF service is used. Browser-added date/time, page
title, and page URL are not included. Text remains selectable and valid links
remain clickable. Every layout exports in one column, in your chosen section
order, with your selected palette and a styled heading. PDF typography is
standardized rather than an exact screenshot of the preview. Long entries
can split across pages; long resumes are not shrunk to one page.
Invalid website addresses are flagged in the editor and remain plain text.

PDF generation is loaded only when requested. Errors are displayed with a retry
option (press **Download PDF** again); your entered data remains in the editor.
On mobile, your browser may open the PDF or offer a save/share action instead.
Using the browser's own Print command is separate and can still add browser
headers and footers depending on its settings.

Inspect the PDF and follow each
employer's required format; selectable text does not guarantee ATS acceptance.

## Browser and accessibility checks

Install the test browsers once after installing/updating Playwright:

```powershell
npx.cmd playwright install chromium firefox webkit
npm.cmd run test:e2e
```

The command builds the app and starts a temporary loopback-only production
preview at port 4173. Tests use isolated browser contexts and synthetic data.
They cover:

- Chromium, Firefox, and an emulated iPhone/WebKit environment.
- Blank starts, instant updates, optional sections, ordering, undo/redo,
  confirmation, local restoration, and actual JSON downloads/imports.
- Layout widths of 320, 390, 768, 1440, and 1920 pixels and sticky desktop preview.
- Keyboard activation, desktop Tab navigation, and automated axe WCAG checks.
- Actual downloaded multipage PDF extraction, tail content, custom section
  order, clickable links, and absence of browser headers/footers across all
  layouts in all three browser projects.

Mobile keyboard activation is checked with explicit focus;
real external-keyboard navigation depends on device accessibility settings.
The HTML test report can be opened with `npx.cmd playwright show-report`.

Automated accessibility checks are not a full WCAG certification. Real iOS and
Android devices, real screen readers, landscape use, and native mobile
save/share behavior still require testing.

## CI and Vercel

The GitHub Actions workflow runs lint, unit tests, build, and browser checks on
pull requests and pushes to `main`/`master`. It targets Node.js 24 on Ubuntu.
The workflow must run in your repository before its hosted status is verified.

Import the repository into Vercel using:

- Framework: **Vite**
- Install: `npm ci`
- Build: `npm run build`
- Output: `build`

The checked-in Vercel configuration specifies the build and basic response
headers, including a same-origin Content Security Policy. Inline styles remain
allowed for theme colors and preview scaling. No environment variables or
third-party scripts are required. Verify HTTPS, response headers, JSON downloads,
and PDF download behavior on the deployed URL.

No deployment has been provisioned by these source changes. Connecting your
Vercel account, domain setup, physical-device checks, manual accessibility review,
and ongoing dependency/uptime maintenance remain release responsibilities.
