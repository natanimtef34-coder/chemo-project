import { jsPDF } from 'jspdf';
import type { ReportEntry } from '../types/chemistry.ts';

export function buildReportMarkdown(
  entries: ReportEntry[],
  precisionSummary?: string,
): string {
  const generatedAt = new Date().toISOString().replace('T', ' ').slice(0, 19);
  const lines: string[] = [
    '# 3D Virtual Chemistry Laboratory — Experiment Report',
    `Generated: ${generatedAt} UTC`,
    `Mentor Lead: Professor Manuhe`,
    `Total Recorded Entries: ${entries.length}`,
    '',
  ];

  if (precisionSummary) {
    lines.push('## Precision & Accuracy Calibration Summary');
    lines.push(precisionSummary);
    lines.push('');
  }

  lines.push('## Recorded Experiments & Observations');
  lines.push('');

  if (entries.length === 0) {
    lines.push('_No experiment entries recorded yet._');
    return lines.join('\n');
  }

  entries.forEach((entry, idx) => {
    lines.push(`### ${idx + 1}. ${entry.title}`);
    lines.push(`- Timestamp: ${entry.timestamp}`);
    lines.push(`- Category: ${entry.category.toUpperCase()}`);
    lines.push(`- Equation: ${entry.equation}`);
    lines.push(`- Reactants: ${entry.reactants.length ? entry.reactants.join(' + ') : 'None'}`);
    lines.push(`- Final Product: ${entry.productFormula} (${entry.phase})`);
    lines.push(
      `- Conditions: Temp ${entry.temperature.toFixed(1)} °C | Vol ${entry.volumeMl.toFixed(1)} mL | Mass ${entry.massG.toFixed(2)} g | pH ${entry.pH.toFixed(2)}`,
    );
    lines.push(`- Observation: ${entry.observation}`);
    if (entry.studentNote.trim()) {
      lines.push(`- Student Note: ${entry.studentNote.trim()}`);
    }
    lines.push('');
    lines.push('---');
    lines.push('');
  });

  return lines.join('\n');
}

function sanitizePdfText(raw: string): string {
  // jsPDF standard Helvetica supports Latin-1; normalize Unicode subscripts/arrows cleanly
  return raw
    .replace(/→/g, '->')
    .replace(/⇌/g, '<=>')
    .replace(/↑/g, '(gas)')
    .replace(/↓/g, '(precipitate)')
    .replace(/°/g, ' deg ')
    .replace(/±/g, '+/-')
    .replace(/≈/g, '~=')
    .replace(/≥/g, '>=')
    .replace(/≤/g, '<=')
    .replace(/Δ/g, 'Delta')
    .replace(/μ/g, 'u')
    .replace(/₀/g, '0')
    .replace(/₁/g, '1')
    .replace(/₂/g, '2')
    .replace(/₃/g, '3')
    .replace(/₄/g, '4')
    .replace(/₅/g, '5')
    .replace(/₆/g, '6')
    .replace(/₇/g, '7')
    .replace(/₈/g, '8')
    .replace(/₉/g, '9')
    .replace(/⁺/g, '+')
    .replace(/⁻/g, '-')
    .replace(/²/g, '2')
    .replace(/³/g, '3')
    .replace(/—|–/g, '-');
}

export function exportMarkdownReportToPdf(
  markdown: string,
  filename = 'chemistry-lab-report.pdf',
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 16;
  const maxWidth = pageWidth - marginX * 2;
  let cursorY = 18;

  const ensureSpace = (neededMm: number) => {
    if (cursorY + neededMm > pageHeight - 16) {
      doc.addPage();
      cursorY = 18;
    }
  };

  const mdLines = markdown.split('\n');

  for (const rawLine of mdLines) {
    const line = sanitizePdfText(rawLine).trimEnd();

    if (!line.trim()) {
      cursorY += 3;
      continue;
    }

    if (line === '---') {
      ensureSpace(6);
      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(0.3);
      doc.line(marginX, cursorY, pageWidth - marginX, cursorY);
      cursorY += 5;
      continue;
    }

    if (line.startsWith('# ')) {
      ensureSpace(12);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.setTextColor(15, 23, 42);
      const wrapped = doc.splitTextToSize(line.slice(2), maxWidth);
      doc.text(wrapped, marginX, cursorY);
      cursorY += wrapped.length * 7 + 2;
      continue;
    }

    if (line.startsWith('## ')) {
      ensureSpace(10);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(2, 132, 199);
      const wrapped = doc.splitTextToSize(line.slice(3), maxWidth);
      doc.text(wrapped, marginX, cursorY);
      cursorY += wrapped.length * 6 + 2;
      continue;
    }

    if (line.startsWith('### ')) {
      ensureSpace(9);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      const wrapped = doc.splitTextToSize(line.slice(4), maxWidth);
      doc.text(wrapped, marginX, cursorY);
      cursorY += wrapped.length * 5.2 + 1.5;
      continue;
    }

    if (line.startsWith('- ')) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(51, 65, 85);
      const content = `* ${line.slice(2)}`;
      const wrapped = doc.splitTextToSize(content, maxWidth - 4);
      ensureSpace(wrapped.length * 4.5 + 1);
      doc.text(wrapped, marginX + 2, cursorY);
      cursorY += wrapped.length * 4.5 + 1;
      continue;
    }

    // Standard paragraph / italic
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    const cleaned = line.replace(/^_+|_+$/g, '');
    const wrapped = doc.splitTextToSize(cleaned, maxWidth);
    ensureSpace(wrapped.length * 4.8 + 1.5);
    doc.text(wrapped, marginX, cursorY);
    cursorY += wrapped.length * 4.8 + 1.5;
  }

  // Page numbers
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `3D Virtual Chemistry Laboratory - Report | Page ${p} of ${totalPages}`,
      marginX,
      pageHeight - 8,
    );
  }

  doc.save(filename);
}
