import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import type { PrintScope } from '../types';

const A4_WIDTH_PX = 794; // 210mm at 96dpi
const A4_HEIGHT_PX = 1123; // 297mm at 96dpi
const PAGE_PAD_X = 48; // ~12.7mm
const PAGE_PAD_TOP = 44; // ~11.6mm
const PAGE_PAD_BOTTOM = 44; // ~11.6mm
const FOOTER_HEIGHT = 28;
const CONTENT_HEIGHT = A4_HEIGHT_PX - PAGE_PAD_TOP - PAGE_PAD_BOTTOM - FOOTER_HEIGHT;
const COL_GAP_PX = 24;

function sanitizeFileName(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/[\\/:*?"<>|]/g, '_')
    .replace(/\s+/g, '_');
  return cleaned || '理科プリント';
}

async function captureElementToPng(element: HTMLElement): Promise<string> {
  const baseStyle = {
    position: 'static',
    margin: '0',
    opacity: '1',
    visibility: 'visible',
    transform: 'none',
  };
  try {
    return await toPng(element, {
      pixelRatio: 2,
      backgroundColor: '#ffffff',
      width: A4_WIDTH_PX,
      height: A4_HEIGHT_PX,
      cacheBust: true,
      style: baseStyle,
    });
  } catch {
    // Fallback if a cross-origin stylesheet prevents font CSS inspection
    return await toPng(element, {
      pixelRatio: 2,
      backgroundColor: '#ffffff',
      width: A4_WIDTH_PX,
      height: A4_HEIGHT_PX,
      skipFonts: true,
      style: baseStyle,
    });
  }
}

interface SectionRenderSpec {
  sourceEl: HTMLElement;
  label: string;
  twoColumns: boolean;
}

function buildPaginatedPages(
  host: HTMLElement,
  spec: SectionRenderSpec,
  worksheetTitle: string
): HTMLElement[] {
  const headerEl = spec.sourceEl.querySelector('header');
  const summaryEl = spec.sourceEl.querySelector('.pdf-summary-table');
  const itemNodes = Array.from(spec.sourceEl.querySelectorAll('ol > li.worksheet-item'));

  const innerWidth = A4_WIDTH_PX - PAGE_PAD_X * 2;
  const colWidth = spec.twoColumns ? (innerWidth - COL_GAP_PX) / 2 : innerWidth;

  const makePageShell = () => {
    const page = document.createElement('div');
    page.style.width = `${A4_WIDTH_PX}px`;
    page.style.height = `${A4_HEIGHT_PX}px`;
    page.style.boxSizing = 'border-box';
    page.style.backgroundColor = '#ffffff';
    page.style.color = '#0f172a';
    page.style.padding = `${PAGE_PAD_TOP}px ${PAGE_PAD_X}px ${PAGE_PAD_BOTTOM}px ${PAGE_PAD_X}px`;
    page.style.display = 'flex';
    page.style.flexDirection = 'column';
    page.style.justifyContent = 'space-between';
    page.style.fontFamily = '"BIZ UDPGothic", "Hiragino Sans", "Yu Gothic UI", sans-serif';
    page.className = 'bg-white text-[#0F172A]';

    const body = document.createElement('div');
    body.style.width = '100%';
    body.style.flex = '1';
    body.style.overflow = 'hidden';

    const footer = document.createElement('div');
    footer.style.height = `${FOOTER_HEIGHT}px`;
    footer.style.borderTop = '1px solid #cbd5e1';
    footer.style.display = 'flex';
    footer.style.alignItems = 'center';
    footer.style.justifyContent = 'space-between';
    footer.style.fontSize = '10px';
    footer.style.color = '#475569';
    footer.style.paddingTop = '6px';
    footer.style.flexShrink = '0';

    const leftSpan = document.createElement('span');
    leftSpan.textContent = worksheetTitle;
    const rightSpan = document.createElement('span');
    rightSpan.className = 'pdf-page-number';
    rightSpan.style.fontFamily = '"IBM Plex Mono", monospace';
    footer.appendChild(leftSpan);
    footer.appendChild(rightSpan);

    page.appendChild(body);
    page.appendChild(footer);
    host.appendChild(page);
    return { page, body, rightSpan };
  };

  const measureBlockHeight = (node: Element, widthPx: number): number => {
    const measurer = document.createElement('div');
    measurer.style.position = 'absolute';
    measurer.style.visibility = 'hidden';
    measurer.style.width = `${widthPx}px`;
    measurer.style.boxSizing = 'border-box';
    measurer.appendChild(node.cloneNode(true));
    host.appendChild(measurer);
    const height = measurer.getBoundingClientRect().height;
    host.removeChild(measurer);
    return height;
  };

  const pages: { page: HTMLElement; body: HTMLElement; rightSpan: HTMLElement }[] = [];
  let current = makePageShell();
  pages.push(current);

  let usedHeaderHeight = 0;

  if (headerEl) {
    const hClone = headerEl.cloneNode(true) as HTMLElement;
    hClone.style.marginBottom = '16px';
    current.body.appendChild(hClone);
    usedHeaderHeight += hClone.getBoundingClientRect().height + 16;
  }

  if (summaryEl) {
    const sClone = summaryEl.cloneNode(true) as HTMLElement;
    sClone.style.marginBottom = '16px';
    current.body.appendChild(sClone);
    usedHeaderHeight += sClone.getBoundingClientRect().height + 16;
  }

  if (!spec.twoColumns) {
    let remaining = CONTENT_HEIGHT - usedHeaderHeight;
    let currentList = document.createElement('ol');
    currentList.style.listStyle = 'none';
    currentList.style.margin = '0';
    currentList.style.padding = '0';
    current.body.appendChild(currentList);

    for (let i = 0; i < itemNodes.length; i++) {
      const node = itemNodes[i];
      const h = measureBlockHeight(node, colWidth);
      if (i > 0 && h > remaining && currentList.children.length > 0) {
        current = makePageShell();
        pages.push(current);
        remaining = CONTENT_HEIGHT;
        currentList = document.createElement('ol');
        currentList.style.listStyle = 'none';
        currentList.style.margin = '0';
        currentList.style.padding = '0';
        current.body.appendChild(currentList);
      }

      const clone = node.cloneNode(true) as HTMLElement;
      clone.style.borderBottom = '1px solid #e2e8f0';
      currentList.appendChild(clone);
      remaining -= h;
    }
  } else {
    const createTwoColGrid = (availHeight: number) => {
      const grid = document.createElement('div');
      grid.style.display = 'grid';
      grid.style.gridTemplateColumns = `1fr 1fr`;
      grid.style.columnGap = `${COL_GAP_PX}px`;
      grid.style.alignItems = 'start';
      grid.style.height = `${availHeight}px`;

      const leftCol = document.createElement('ol');
      leftCol.style.listStyle = 'none';
      leftCol.style.margin = '0';
      leftCol.style.padding = '0';

      const rightCol = document.createElement('ol');
      rightCol.style.listStyle = 'none';
      rightCol.style.margin = '0';
      rightCol.style.padding = '0';
      rightCol.style.borderLeft = '1px solid #cbd5e1';
      rightCol.style.paddingLeft = `${COL_GAP_PX / 2}px`;

      // Adjust left column spacing to visually center rule
      grid.style.columnGap = `${COL_GAP_PX / 2}px`;
      leftCol.style.paddingRight = `${COL_GAP_PX / 2}px`;

      grid.appendChild(leftCol);
      grid.appendChild(rightCol);
      return { grid, cols: [leftCol, rightCol] as const };
    };

    let availHeight = CONTENT_HEIGHT - usedHeaderHeight;
    let twoCol = createTwoColGrid(availHeight);
    current.body.appendChild(twoCol.grid);
    let colIdx = 0;
    let remaining = availHeight;

    for (let i = 0; i < itemNodes.length; i++) {
      const node = itemNodes[i];
      const h = measureBlockHeight(node, colWidth - COL_GAP_PX / 2);

      if (h > remaining && twoCol.cols[colIdx].children.length > 0) {
        if (colIdx === 0) {
          colIdx = 1;
          remaining = availHeight;
        } else {
          current = makePageShell();
          pages.push(current);
          availHeight = CONTENT_HEIGHT;
          twoCol = createTwoColGrid(availHeight);
          current.body.appendChild(twoCol.grid);
          colIdx = 0;
          remaining = availHeight;
        }
      }

      const clone = node.cloneNode(true) as HTMLElement;
      clone.style.borderBottom = '1px solid #e2e8f0';
      twoCol.cols[colIdx].appendChild(clone);
      remaining -= h;
    }
  }

  pages.forEach((p, idx) => {
    p.rightSpan.textContent = `${spec.label}  ${idx + 1} / ${pages.length}`;
  });

  return pages.map((p) => p.page);
}

const SCOPE_SUFFIX: Record<PrintScope, string> = {
  all: '4点セット',
  student: '生徒配布用',
  teacher: '採点・解説用',
  worksheet: '問題用紙',
  answer_sheet: '解答用紙',
  model_answers: '模範解答',
  explanations: '解答解説',
};

export async function exportWorksheetPdf(options: {
  worksheetTitle: string;
  scope: PrintScope;
  twoColumns: boolean;
  worksheetEl: HTMLElement | null;
  answerSheetEl: HTMLElement | null;
  modelAnswersEl: HTMLElement | null;
  explanationsEl: HTMLElement | null;
}): Promise<string> {
  const {
    worksheetTitle,
    scope,
    twoColumns,
    worksheetEl,
    answerSheetEl,
    modelAnswersEl,
    explanationsEl,
  } = options;

  if (document.fonts && typeof document.fonts.ready !== 'undefined') {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font ready errors
    }
  }

  const host = document.createElement('div');
  host.style.position = 'fixed';
  host.style.left = '0';
  host.style.top = '0';
  host.style.width = `${A4_WIDTH_PX}px`;
  host.style.backgroundColor = '#ffffff';
  host.style.zIndex = '-50';
  host.style.pointerEvents = 'none';
  document.body.appendChild(host);

  const includeWorksheet = scope === 'all' || scope === 'student' || scope === 'worksheet';
  const includeAnswerSheet = scope === 'all' || scope === 'student' || scope === 'answer_sheet';
  const includeModelAnswers = scope === 'all' || scope === 'teacher' || scope === 'model_answers';
  const includeExplanations = scope === 'all' || scope === 'teacher' || scope === 'explanations';

  try {
    const pagesToCapture: HTMLElement[] = [];

    if (includeWorksheet && worksheetEl) {
      pagesToCapture.push(
        ...buildPaginatedPages(
          host,
          { sourceEl: worksheetEl, label: '問題用紙', twoColumns },
          worksheetTitle
        )
      );
    }

    if (includeAnswerSheet && answerSheetEl) {
      pagesToCapture.push(
        ...buildPaginatedPages(
          host,
          { sourceEl: answerSheetEl, label: '解答用紙', twoColumns: false },
          worksheetTitle
        )
      );
    }

    if (includeModelAnswers && modelAnswersEl) {
      pagesToCapture.push(
        ...buildPaginatedPages(
          host,
          { sourceEl: modelAnswersEl, label: '模範解答', twoColumns: false },
          worksheetTitle
        )
      );
    }

    if (includeExplanations && explanationsEl) {
      pagesToCapture.push(
        ...buildPaginatedPages(
          host,
          { sourceEl: explanationsEl, label: '解答・解説', twoColumns: false },
          worksheetTitle
        )
      );
    }

    if (pagesToCapture.length === 0) {
      throw new Error('PDF出力する内容が見つかりませんでした。');
    }

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    for (let i = 0; i < pagesToCapture.length; i++) {
      const dataUrl = await captureElementToPng(pagesToCapture[i]);
      if (i > 0) {
        pdf.addPage('a4', 'portrait');
      }
      pdf.addImage(dataUrl, 'PNG', 0, 0, 210, 297, undefined, 'FAST');
    }

    const suffix = SCOPE_SUFFIX[scope] ?? 'プリント';
    const fileName = `${sanitizeFileName(worksheetTitle)}_${suffix}.pdf`;
    pdf.save(fileName);
    return fileName;
  } finally {
    if (host.parentNode) {
      host.parentNode.removeChild(host);
    }
  }
}
