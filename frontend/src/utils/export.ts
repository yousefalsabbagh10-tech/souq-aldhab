/**
 * Export utilities for Souq Aldhab
 * CSV export and Print functionality
 */

/** Convert array of objects to CSV string */
export function toCSV(data: Record<string, unknown>[], headers: { key: string; label: string }[]): string {
  const headerRow = headers.map((h) => `"${h.label}"`).join(',');
  const rows = data.map((row) =>
    headers
      .map((h) => {
        const val = row[h.key];
        const str = val === null || val === undefined ? '' : String(val);
        return `"${str.replace(/"/g, '""')}"`;
      })
      .join(',')
  );
  // BOM for Arabic support in Excel
  return '\uFEFF' + [headerRow, ...rows].join('\n');
}

/** Download CSV file */
export function downloadCSV(data: Record<string, unknown>[], headers: { key: string; label: string }[], filename: string) {
  const csv = toCSV(data, headers);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/** Print a specific HTML element with styled header */
export function printElement(elementId: string, title: string) {
  const element = document.getElementById(elementId);
  if (!element) return;

  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  printWindow.document.write(`
    <!DOCTYPE html>
    <html dir="rtl" lang="ar">
    <head>
      <meta charset="utf-8">
      <title>${title}</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: 'Cairo', sans-serif;
          color: #1e1812;
          padding: 40px;
          direction: rtl;
        }
        .print-header {
          text-align: center;
          border-bottom: 3px solid #a67c3e;
          padding-bottom: 20px;
          margin-bottom: 30px;
        }
        .print-header h1 {
          font-size: 24px;
          font-weight: 900;
          color: #a67c3e;
          margin-bottom: 4px;
        }
        .print-header p {
          font-size: 11px;
          color: #5f5240;
          text-transform: uppercase;
          letter-spacing: 3px;
        }
        .print-header .date {
          margin-top: 8px;
          font-size: 12px;
          color: #988b7a;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 16px;
        }
        th {
          background: #f7f3ee;
          color: #a67c3e;
          font-weight: 900;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 2px;
          padding: 12px 16px;
          border-bottom: 2px solid #a67c3e;
          text-align: right;
        }
        td {
          padding: 10px 16px;
          border-bottom: 1px solid #eae3da;
          font-size: 13px;
          color: #1e1812;
        }
        tr:nth-child(even) { background: #fcfaf7; }
        .footer {
          margin-top: 40px;
          padding-top: 16px;
          border-top: 1px solid #eae3da;
          text-align: center;
          font-size: 10px;
          color: #988b7a;
        }
        @media print {
          body { padding: 20px; }
        }
      </style>
    </head>
    <body>
      <div class="print-header">
        <h1>سوق الذهب — المنظومة الأمنية</h1>
        <p>Security Intelligence System — Hama Governorate</p>
        <div class="date">${title} — ${new Date().toLocaleDateString('ar-SY')} ${new Date().toLocaleTimeString('ar-SY')}</div>
      </div>
      ${element.innerHTML}
      <div class="footer">
        تم إنشاء هذا التقرير بواسطة منظومة سوق الذهب الأمنية — وزارة الداخلية — إدارة الأمن الجنائي
      </div>
    </body>
    </html>
  `);

  printWindow.document.close();
  setTimeout(() => {
    printWindow.print();
    printWindow.close();
  }, 500);
}

/** Generate a printable HTML table from data */
export function generatePrintTable(
  data: Record<string, unknown>[],
  headers: { key: string; label: string }[],
  title: string
) {
  const tableHTML = `
    <table>
      <thead>
        <tr>${headers.map((h) => `<th>${h.label}</th>`).join('')}</tr>
      </thead>
      <tbody>
        ${data
          .map(
            (row) =>
              `<tr>${headers
                .map((h) => {
                  const val = row[h.key];
                  return `<td>${val === null || val === undefined ? '—' : String(val)}</td>`;
                })
                .join('')}</tr>`
          )
          .join('')}
      </tbody>
    </table>
  `;

  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  printWindow.document.write(`
    <!DOCTYPE html>
    <html dir="rtl" lang="ar">
    <head>
      <meta charset="utf-8">
      <title>${title}</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Cairo', sans-serif; color: #1e1812; padding: 40px; direction: rtl; }
        .print-header { text-align: center; border-bottom: 3px solid #a67c3e; padding-bottom: 20px; margin-bottom: 30px; }
        .print-header h1 { font-size: 24px; font-weight: 900; color: #a67c3e; margin-bottom: 4px; }
        .print-header p { font-size: 11px; color: #5f5240; text-transform: uppercase; letter-spacing: 3px; }
        .print-header .date { margin-top: 8px; font-size: 12px; color: #988b7a; }
        table { width: 100%; border-collapse: collapse; margin-top: 16px; }
        th { background: #f7f3ee; color: #a67c3e; font-weight: 900; font-size: 11px; text-transform: uppercase; letter-spacing: 2px; padding: 12px 16px; border-bottom: 2px solid #a67c3e; text-align: right; }
        td { padding: 10px 16px; border-bottom: 1px solid #eae3da; font-size: 13px; }
        tr:nth-child(even) { background: #fcfaf7; }
        .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #eae3da; text-align: center; font-size: 10px; color: #988b7a; }
        @media print { body { padding: 20px; } }
      </style>
    </head>
    <body>
      <div class="print-header">
        <h1>سوق الذهب — المنظومة الأمنية</h1>
        <p>Security Intelligence System</p>
        <div class="date">${title} — ${new Date().toLocaleDateString('ar-SY')}</div>
      </div>
      ${tableHTML}
      <div class="footer">تم إنشاء هذا التقرير بواسطة منظومة سوق الذهب الأمنية</div>
    </body>
    </html>
  `);

  printWindow.document.close();
  setTimeout(() => { printWindow.print(); printWindow.close(); }, 500);
}
