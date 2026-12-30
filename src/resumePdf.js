import pdfMake from 'pdfmake/build/pdfmake';
import fonts from 'pdfmake/build/vfs_fonts';
import { SECTIONS, THEMES, hasContent, safeHref } from './resumeModel';

pdfMake.addVirtualFileSystem(fonts);

function website(value, color) {
  const text = value.trim();
  const link = safeHref(text);
  return { text: link ? text.replace(/^https?:\/\//i, '').replace(/\/$/, '') : text, ...(link ? { link } : {}), color };
}

function entryContent(item, kind, accent) {
  if (kind === 'skills' || kind === 'languages') {
    const title = kind === 'skills' ? item.category : item.name;
    const detail = kind === 'skills' ? item.items : item.proficiency;
    return [{ text: [{ text: title ? `${title}${detail ? ': ' : ''}` : '', bold: true }, { text: detail }], margin: [0, 0, 0, 9] }];
  }
  const title = kind === 'workExperience' ? item.position || item.company
    : kind === 'education' ? item.institution
      : kind === 'volunteering' ? item.role || item.organization : item.name;
  const date = kind === 'certifications' ? item.date : item.duration;
  const organization = kind === 'workExperience' ? [item.position && item.company, item.location].filter(Boolean).join(' | ')
    : kind === 'volunteering' ? item.role && item.organization : kind === 'certifications' ? item.issuer : '';
  const nodes = [];
  if (title || date) nodes.push({
    columns: [
      { text: title || '', bold: true, fontSize: 10.5, width: '*' },
      { text: date || '', color: '#536174', fontSize: 8.5, alignment: 'right', width: '35%' },
    ],
    columnGap: 12, margin: [0, 0, 0, 4], headlineLevel: 2,
  });
  if (organization) nodes.push({ text: organization, color: '#536174', margin: [0, 0, 0, 4] });
  if (kind === 'education' && (item.certification || item.cgpa)) nodes.push({ text: [item.certification, item.cgpa].filter(Boolean).join(' | ') });
  if (item.link?.trim()) nodes.push({ ...website(item.link, accent), margin: [0, 3, 0, 3] });
  if (item.technologies?.trim()) nodes.push({ text: item.technologies, italics: true, margin: [0, 3, 0, 3] });
  const lines = item.description?.split('\n').map(line => line.replace(/^\s*[-*\u2022]\s+/, '').trim()).filter(Boolean) || [];
  if (lines.length > 1) nodes.push({ ul: lines.map(text => ({ text, margin: [0, 0, 0, 3] })), margin: [0, 4, 0, 0] });
  else if (lines.length) nodes.push({ text: lines[0], margin: [0, 4, 0, 0] });
  return { stack: nodes, margin: [0, 0, 0, 11] };
}

export function buildResumePdf({ formData: data, currentTheme, template, sectionOrder }) {
  const theme = THEMES[currentTheme];
  const centered = template === 'combination';
  const contacts = [data.address, data.phone].filter(value => value.trim()).map(text => ({ text }));
  if (data.email.trim()) contacts.push({ text: data.email.trim(), link: `mailto:${data.email.trim()}` });
  contacts.push(...[data.website, data.linkedIn, data.gitHub].filter(value => value.trim()).map(value => website(value, '#536174')));
  const masthead = [
    { text: data.fullName.trim(), fontSize: centered ? 31 : 27, bold: !centered, color: theme.headerColor, margin: [0, 0, 0, 6] },
  ];
  if (data.headline.trim()) masthead.push({ text: data.headline, fontSize: 12, color: theme.accentColor, margin: [0, 0, 0, 8] });
  if (contacts.length) masthead.push({
    text: contacts.flatMap((contact, index) => index ? [{ text: '   |   ' }, contact] : [contact]),
    fontSize: 8.5, color: '#536174', margin: [0, 0, 0, 10],
  });
  const content = [];
  if (centered) content.push({ canvas: [{ type: 'line', x1: 0, y1: 0, x2: 504.56, y2: 0, lineWidth: 3, lineColor: theme.accentColor }], margin: [0, 0, 0, 16] });
  content.push({
    table: { widths: ['*'], body: [[{ stack: masthead, alignment: centered ? 'center' : 'left' }]] },
    layout: {
      hLineWidth: index => index === 1 && template !== 'functional' ? 1 : 0,
      vLineWidth: index => index === 0 && template === 'functional' ? 3 : 0,
      hLineColor: () => theme.headerColor, vLineColor: () => theme.accentColor,
      paddingLeft: () => template === 'functional' ? 14 : 0, paddingRight: () => 0,
      paddingTop: () => 0, paddingBottom: () => 4,
    },
    margin: [0, 0, 0, 8],
  });
  const heading = text => ({ text, style: 'sectionHeading', headlineLevel: 1 });
  if (data.summary.trim()) content.push(heading('Professional Summary'), { text: data.summary, margin: [0, 0, 0, 4] });
  for (const key of sectionOrder) {
    const entries = data[key].filter(hasContent);
    if (!entries.length) continue;
    content.push(heading(SECTIONS.find(section => section.key === key).label));
    content.push(...entries.map(item => entryContent(item, key, theme.accentColor)));
  }
  return {
    info: { title: `Resume - ${data.fullName.trim()}`, creator: 'ResumeStudio' },
    pageSize: 'A4', pageMargins: [45.36, 45.36, 45.36, 45.36],
    defaultStyle: { font: 'Roboto', fontSize: 9.5, color: '#26364b', lineHeight: 1.3 },
    styles: { sectionHeading: { bold: true, fontSize: 10, color: theme.headerColor, margin: [0, 14, 0, 8] } },
    content,
    pageBreakBefore: (node, container) => !!node.headlineLevel && container.getFollowingNodesOnPage().length === 0,
  };
}

export async function generateResumePdf(snapshot) {
  return pdfMake.createPdf(buildResumePdf(snapshot)).getBlob();
}
