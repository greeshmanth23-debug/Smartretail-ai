const PAGE_WIDTH = 842;
const PAGE_HEIGHT = 595;
const MARGIN = 36;
const USABLE_WIDTH = PAGE_WIDTH - MARGIN * 2;
const BOTTOM_LIMIT = 46;
const CELL_PAD_X = 7;
const LINE_HEIGHT = 13;

const toPdfAscii = (value) =>
    String(value ?? '')
        .replace(/₹\s*/g, 'Rs. ')
        .replace(/[–—]/g, '-')
        .replace(/[‘’]/g, "'")
        .replace(/[“”]/g, '"')
        .replace(/[^\x20-\x7E]/g, ' ');

const escapePdfText = (value) =>
    toPdfAscii(value)
        .replace(/\\/g, '\\\\')
        .replace(/\(/g, '\\(')
        .replace(/\)/g, '\\)');

const wrapText = (value, colWidth, fontSize) => {
    const clean = toPdfAscii(value).trim();
    if (!clean) return ['-'];

    const maxChars = Math.max(4, Math.floor((colWidth - CELL_PAD_X * 2) / (fontSize * 0.56)));
    const words = clean.split(/\s+/);
    const lines = [];
    let current = '';

    for (const word of words) {
        if (word.length > maxChars) {
            if (current) {
                lines.push(current);
                current = '';
            }
            for (let i = 0; i < word.length; i += maxChars) {
                lines.push(word.slice(i, i + maxChars));
            }
            continue;
        }
        const candidate = current ? `${current} ${word}` : word;
        if (candidate.length <= maxChars) {
            current = candidate;
        } else {
            lines.push(current);
            current = word;
        }
    }
    if (current) lines.push(current);
    return lines.length ? lines : ['-'];
};

const drawText = (ops, font, size, x, y, rgb, text) => {
    ops.push(`BT /${font} ${size} Tf ${rgb} rg 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm (${escapePdfText(text)}) Tj ET`);
};

const drawRect = (ops, x, y, w, h, fillRgb, strokeRgb) => {
    if (fillRgb && strokeRgb) {
        ops.push(`${fillRgb} rg ${strokeRgb} RG 0.5 w ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re B`);
    } else if (fillRgb) {
        ops.push(`${fillRgb} rg ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
    } else if (strokeRgb) {
        ops.push(`${strokeRgb} RG 0.5 w ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re S`);
    }
};

const drawHLine = (ops, x1, x2, y, strokeRgb) => {
    ops.push(`${strokeRgb} RG 0.5 w ${x1.toFixed(2)} ${y.toFixed(2)} m ${x2.toFixed(2)} ${y.toFixed(2)} l S`);
};

const buildPdfBytes = (pageStreams) => {
    const objects = [];
    const addObj = (body) => {
        objects.push(body);
        return objects.length;
    };

    const fontRegularId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    const fontBoldId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');

    const pagesPlaceholderId = addObj('');
    const pageIds = [];

    for (const stream of pageStreams) {
        const contentId = addObj(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
        const pageId = addObj(
            `<< /Type /Page /Parent ${pagesPlaceholderId} 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentId} 0 R >>`
        );
        pageIds.push(pageId);
    }

    objects[pagesPlaceholderId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;
    const catalogId = addObj(`<< /Type /Catalog /Pages ${pagesPlaceholderId} 0 R >>`);

    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    for (let i = 0; i < objects.length; i++) {
        offsets.push(pdf.length);
        pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
    }

    const xrefStart = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n`;
    pdf += '0000000000 65535 f \n';
    for (let i = 1; i <= objects.length; i++) {
        pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

    return pdf;
};

export const buildReportPdfString = ({ title, subtitle, headers, rows, columnWeights }) => {
    const weights =
        columnWeights && columnWeights.length === headers.length
            ? columnWeights
            : headers.map(() => 1);
    const totalWeight = weights.reduce((sum, w) => sum + w, 0);
    const colWidths = weights.map((w) => (w / totalWeight) * USABLE_WIDTH);

    const colStarts = [];
    let cursorX = MARGIN;
    for (const width of colWidths) {
        colStarts.push(cursorX);
        cursorX += width;
    }

    const headerLines = headers.map((header, idx) => wrapText(header, colWidths[idx], 9));
    const maxHeaderLines = Math.max(...headerLines.map((lines) => lines.length));
    const headerHeight = maxHeaderLines * LINE_HEIGHT + 12;

    const pages = [];
    let ops = [];
    let y = PAGE_HEIGHT - MARGIN;

    const drawReportBanner = () => {
        drawText(ops, 'F2', 17, MARGIN, y - 16, '0.06 0.09 0.16', title);
        y -= 32;
        if (subtitle) {
            drawText(ops, 'F1', 9.5, MARGIN, y, '0.39 0.45 0.55', subtitle);
            y -= 14;
        }
        drawHLine(ops, MARGIN, PAGE_WIDTH - MARGIN, y, '0.88 0.91 0.94');
        y -= 14;
    };

    const drawTableHeader = () => {
        const boxBottom = y - headerHeight;
        drawRect(ops, MARGIN, boxBottom, USABLE_WIDTH, headerHeight, '0.12 0.16 0.23', '0.12 0.16 0.23');
        headers.forEach((_, colIdx) => {
            const lines = headerLines[colIdx];
            lines.forEach((line, lineIdx) => {
                const textY = y - 14 - lineIdx * LINE_HEIGHT;
                drawText(ops, 'F2', 9, colStarts[colIdx] + CELL_PAD_X, textY, '1 1 1', line);
            });
        });
        y = boxBottom;
    };

    drawReportBanner();
    drawTableHeader();

    rows.forEach((row, rowIndex) => {
        const cellLines = headers.map((_, idx) => wrapText(row[idx], colWidths[idx], 9));
        const maxLines = Math.max(...cellLines.map((lines) => lines.length));
        const rowHeight = maxLines * LINE_HEIGHT + 10;

        if (y - rowHeight < BOTTOM_LIMIT) {
            pages.push(ops);
            ops = [];
            y = PAGE_HEIGHT - MARGIN;
            drawTableHeader();
        }

        const boxBottom = y - rowHeight;
        const fillRgb = rowIndex % 2 === 1 ? '0.97 0.98 0.99' : '1 1 1';
        drawRect(ops, MARGIN, boxBottom, USABLE_WIDTH, rowHeight, fillRgb, null);
        drawHLine(ops, MARGIN, PAGE_WIDTH - MARGIN, boxBottom, '0.90 0.92 0.95');

        cellLines.forEach((lines, colIdx) => {
            lines.forEach((line, lineIdx) => {
                const textY = y - 13 - lineIdx * LINE_HEIGHT;
                drawText(ops, 'F1', 9, colStarts[colIdx] + CELL_PAD_X, textY, '0.12 0.16 0.23', line);
            });
        });

        y = boxBottom;
    });

    pages.push(ops);

    const totalPages = pages.length;
    const pageStreams = pages.map((pageOps, idx) => {
        const footerOps = [...pageOps];
        drawText(footerOps, 'F1', 8.5, MARGIN, 22, '0.45 0.50 0.58', 'SmartRetail AI');
        drawText(
            footerOps,
            'F1',
            8.5,
            PAGE_WIDTH - MARGIN - 58,
            22,
            '0.45 0.50 0.58',
            `Page ${idx + 1} of ${totalPages}`
        );
        return footerOps.join('\n');
    });

    return buildPdfBytes(pageStreams);
};

export const formatDateFilterSubtitle = (startDate, endDate) => {
    if (startDate && endDate) return `Date Range: ${startDate} to ${endDate}`;
    if (startDate) return `From Date: ${startDate}`;
    if (endDate) return `Up To Date: ${endDate}`;
    return 'Filter: All Dates';
};

export const downloadReportPdf = ({ filename, title, subtitle, headers, rows, columnWeights }) => {
    const pdfContent = buildReportPdfString({ title, subtitle, headers, rows, columnWeights });
    const bytes = new Uint8Array(pdfContent.length);
    for (let i = 0; i < pdfContent.length; i++) {
        bytes[i] = pdfContent.charCodeAt(i);
    }

    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
};
