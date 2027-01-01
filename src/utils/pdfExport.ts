import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import JSZip from 'jszip';
import type { PrintScope } from '../types';

const A4_WIDTH_PX = 794; // 210mm at 96dpi
const A4_HEIGHT_PX = 1123; // 297mm at 96dpi
const PAGE_PAD_X = 48; // ~12.7mm
const PAGE_PAD_TOP = 44; // ~11.6mm
const PAGE_PAD_BOTTOM = 52; // ~13.7mm
const SAFETY_PAD = 32; // extra cushion below live content height so nothing ever clips
const CONTENT_HEIGHT = A4_HEIGHT_PX - PAGE_PAD_TOP - PAGE_PAD_BOTTOM - SAFETY_PAD;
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
  twoColumns: boolean;
}

function buildPaginatedPages(
  host: HTMLElement,
  spec: SectionRenderSpec
): HTMLElement[] {
  const headerEl = spec.sourceEl.querySelector('header');
  const summaryEl = spec.sourceEl.querySelector('.pdf-summary-table');
  const topList = spec.sourceEl.querySelector('ol');
  const itemNodes = topList
    ? Array.from(topList.children).filter((el) => el.tagName === 'LI')
    : Array.from(spec.sourceEl.querySelectorAll('ol > li.worksheet-item'));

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
    page.style.justifyContent = 'flex-start';
    page.style.overflow = 'hidden';
    page.style.fontFamily = '"BIZ UDPGothic", "Hiragino Sans", "Yu Gothic UI", sans-serif';
    page.className = 'bg-white text-[#0F172A]';

    const body = document.createElement('div');
    body.style.width = '100%';
    body.style.boxSizing = 'border-box';
    body.style.paddingBottom = '6px';

    page.appendChild(body);
    host.appendChild(page);
    return { page, body };
  };

  const getBodyHeight = (body: HTMLElement): number => {
    return Math.ceil(body.getBoundingClientRect().height);
  };

  const ensureTopBorderForSplitRow = (el: HTMLElement) => {
    const row = el.classList.contains('pdf-answer-row')
      ? el
      : (el.querySelector('.pdf-answer-row') as HTMLElement | null);
    if (row) {
      row.style.borderTop = '1px solid #0f172a';
    }
  };

  const pages: { page: HTMLElement; body: HTMLElement }[] = [];
  let current = makePageShell();
  pages.push(current);

  if (headerEl) {
    const hClone = headerEl.cloneNode(true) as HTMLElement;
    hClone.style.marginBottom = '14px';
    current.body.appendChild(hClone);
  }

  // Paginate summary table (in 解答・解説) using exact live DOM checks!
  if (summaryEl) {
    const tableEl = summaryEl.querySelector('table');
    const theadEl = tableEl?.querySelector('thead');
    const tbodyRows = tableEl ? Array.from(tableEl.querySelectorAll('tbody > tr')) : [];

    if (tableEl && tbodyRows.length > 0) {
      const makeSummaryWrapper = () => {
        const wrap = document.createElement('div');
        wrap.className = 'pdf-summary-table';
        wrap.style.marginTop = '0';
        wrap.style.marginBottom = '16px';
        wrap.style.width = '100%';
        const tbl = document.createElement('table');
        tbl.className = tableEl.className;
        tbl.style.width = '100%';
        tbl.style.borderCollapse = 'collapse';
        if (theadEl) {
          tbl.appendChild(theadEl.cloneNode(true));
        }
        const tb = document.createElement('tbody');
        tbl.appendChild(tb);
        wrap.appendChild(tbl);
        return { wrap, tb };
      };

      let sumPart = makeSummaryWrapper();
      current.body.appendChild(sumPart.wrap);

      for (let ri = 0; ri < tbodyRows.length; ri++) {
        const rowClone = tbodyRows[ri].cloneNode(true);
        sumPart.tb.appendChild(rowClone);

        if (getBodyHeight(current.body) > CONTENT_HEIGHT) {
          sumPart.tb.removeChild(rowClone);
          if (sumPart.tb.children.length === 0) {
            current.body.removeChild(sumPart.wrap);
          }
          current = makePageShell();
          pages.push(current);
          sumPart = makeSummaryWrapper();
          current.body.appendChild(sumPart.wrap);
          sumPart.tb.appendChild(rowClone);
        }
      }
    } else {
      const sClone = summaryEl.cloneNode(true) as HTMLElement;
      sClone.style.marginBottom = '16px';
      sClone.classList.remove('overflow-x-auto');
      current.body.appendChild(sClone);
    }
  }

  const makeListItemWrapper = (sourceLi: Element, children: Element[]): HTMLLIElement => {
    const li = document.createElement('li');
    li.className = sourceLi.className;
    li.style.borderBottom = '1px solid #e2e8f0';
    for (const child of children) {
      li.appendChild(child);
    }
    return li;
  };

  // Detect whether this source is an AnswerSheet so we preserve clean spacing & borders
  const isAnswerSheetSource =
    Boolean(spec.sourceEl.querySelector('.pdf-answer-row')) &&
    !spec.sourceEl.querySelector('.pdf-section-lead');
  const isGroupedAnswerSheet = Boolean(spec.sourceEl.querySelector('.pdf-answer-header'));

  // Break an oversized section (e.g., 大問 with diagram + table + many sub-questions)
  // into atomic blocks: [lead + first sub-item], then each remaining sub-item.
  const decomposeOversizedItem = (node: Element): HTMLElement[] => {
    // 1. Grouped worksheet section
    const leadEl = node.querySelector(':scope > .pdf-section-lead');
    const subListEl = node.querySelector(':scope > .pdf-sub-list');
    if (leadEl && subListEl) {
      const subs = Array.from(subListEl.querySelectorAll(':scope > .pdf-sub-item'));
      if (subs.length > 1) {
        const blocks: HTMLElement[] = [];
        const firstWrap = document.createElement('div');
        firstWrap.className = subListEl.className;
        firstWrap.appendChild(subs[0].cloneNode(true));
        blocks.push(makeListItemWrapper(node, [leadEl.cloneNode(true) as Element, firstWrap]));

        for (let s = 1; s < subs.length; s++) {
          const contWrap = document.createElement('div');
          contWrap.className = subListEl.className;
          contWrap.style.marginTop = '0';
          contWrap.appendChild(subs[s].cloneNode(true));
          const contLi = document.createElement('li');
          contLi.style.paddingTop = '8px';
          contLi.style.paddingBottom = '8px';
          contLi.style.borderBottom = '1px solid #e2e8f0';
          contLi.appendChild(contWrap);
          blocks.push(contLi);
        }
        return blocks;
      }
    }

    // 2. Grouped answer sheet section
    const ansHeaderEl = node.querySelector(':scope > .pdf-answer-header');
    const ansRows = Array.from(node.querySelectorAll('.pdf-answer-row'));
    if (ansHeaderEl && ansRows.length > 1) {
      const blocks: HTMLElement[] = [];
      const firstLi = document.createElement('li');
      firstLi.appendChild(ansHeaderEl.cloneNode(true));
      const firstRowClone = ansRows[0].cloneNode(true) as HTMLElement;
      firstRowClone.style.borderTop = '1px solid #0f172a';
      firstLi.appendChild(firstRowClone);
      blocks.push(firstLi);

      for (let r = 1; r < ansRows.length; r++) {
        const rowLi = document.createElement('li');
        rowLi.appendChild(ansRows[r].cloneNode(true));
        blocks.push(rowLi);
      }
      return blocks;
    }

    const single = node.cloneNode(true) as HTMLElement;
    if (!isAnswerSheetSource) {
      single.style.borderBottom = '1px solid #e2e8f0';
    }
    return [single];
  };

  if (!spec.twoColumns) {
    const makeList = () => {
      const ol = document.createElement('ol');
      ol.style.listStyle = 'none';
      ol.style.margin = '0';
      ol.style.padding = '0';
      return ol;
    };

    let currentList = makeList();
    current.body.appendChild(currentList);

    const startNewPage = () => {
      current = makePageShell();
      pages.push(current);
      currentList = makeList();
      current.body.appendChild(currentList);
    };

    for (let i = 0; i < itemNodes.length; i++) {
      const node = itemNodes[i];
      const clone = node.cloneNode(true) as HTMLElement;
      const hadItemsOnPage = currentList.children.length > 0;
      const hadAnythingOnPage = hadItemsOnPage || current.body.children.length > 1;

      if (isGroupedAnswerSheet && hadItemsOnPage) {
        clone.style.marginTop = '20px';
      }
      if (isAnswerSheetSource && !isGroupedAnswerSheet && !hadItemsOnPage) {
        ensureTopBorderForSplitRow(clone);
      }
      if (!isAnswerSheetSource) {
        clone.style.borderBottom = '1px solid #e2e8f0';
      }

      // Live DOM fit test!
      currentList.appendChild(clone);
      if (getBodyHeight(current.body) <= CONTENT_HEIGHT) {
        continue;
      }

      // Overflowed! Remove it and check if it fits intact on a fresh page.
      currentList.removeChild(clone);

      if (hadAnythingOnPage) {
        const probePage = makePageShell();
        const probeList = makeList();
        const probeClone = node.cloneNode(true) as HTMLElement;
        probeClone.style.marginTop = '0';
        if (isAnswerSheetSource && !isGroupedAnswerSheet) {
          ensureTopBorderForSplitRow(probeClone);
        }
        if (!isAnswerSheetSource) {
          probeClone.style.borderBottom = '1px solid #e2e8f0';
        }
        probeList.appendChild(probeClone);
        probePage.body.appendChild(probeList);
        const fitsFresh = getBodyHeight(probePage.body) <= CONTENT_HEIGHT;
        host.removeChild(probePage.page);

        if (fitsFresh) {
          startNewPage();
          clone.style.marginTop = '0';
          if (isAnswerSheetSource && !isGroupedAnswerSheet) {
            ensureTopBorderForSplitRow(clone);
          }
          currentList.appendChild(clone);
          continue;
        }
      }

      // Oversized even for a fresh page — split cleanly between sub-questions / answer rows!
      const chunks = decomposeOversizedItem(node);
      for (let ci = 0; ci < chunks.length; ci++) {
        const chunk = chunks[ci];
        if (ci === 0 && isGroupedAnswerSheet && currentList.children.length > 0) {
          chunk.style.marginTop = '20px';
        } else {
          chunk.style.marginTop = '0';
        }
        if (isAnswerSheetSource && currentList.children.length === 0) {
          ensureTopBorderForSplitRow(chunk);
        }
        currentList.appendChild(chunk);
        if (getBodyHeight(current.body) > CONTENT_HEIGHT) {
          const canMoveToNext =
            currentList.children.length > 1 || current.body.children.length > 1;
          if (canMoveToNext) {
            currentList.removeChild(chunk);
            startNewPage();
            chunk.style.marginTop = '0';
            if (isAnswerSheetSource) {
              ensureTopBorderForSplitRow(chunk);
            }
            currentList.appendChild(chunk);
          }
        }
      }
    }
  } else {
    const createTwoColGrid = () => {
      const grid = document.createElement('div');
      grid.style.display = 'grid';
      grid.style.gridTemplateColumns = `1fr 1fr`;
      grid.style.columnGap = `${COL_GAP_PX / 2}px`;
      grid.style.alignItems = 'start';

      const leftCol = document.createElement('ol');
      leftCol.style.listStyle = 'none';
      leftCol.style.margin = '0';
      leftCol.style.padding = '0';
      leftCol.style.paddingRight = `${COL_GAP_PX / 2}px`;

      const rightCol = document.createElement('ol');
      rightCol.style.listStyle = 'none';
      rightCol.style.margin = '0';
      rightCol.style.padding = '0';
      rightCol.style.borderLeft = '1px solid #cbd5e1';
      rightCol.style.paddingLeft = `${COL_GAP_PX / 2}px`;

      grid.appendChild(leftCol);
      grid.appendChild(rightCol);
      return { grid, cols: [leftCol, rightCol] as const };
    };

    let twoCol = createTwoColGrid();
    current.body.appendChild(twoCol.grid);
    let colIdx = 0;

    const advanceColumn = () => {
      if (colIdx === 0) {
        colIdx = 1;
      } else {
        current = makePageShell();
        pages.push(current);
        twoCol = createTwoColGrid();
        current.body.appendChild(twoCol.grid);
        colIdx = 0;
      }
    };

    for (let i = 0; i < itemNodes.length; i++) {
      const node = itemNodes[i];
      const clone = node.cloneNode(true) as HTMLElement;
      clone.style.borderBottom = '1px solid #e2e8f0';

      twoCol.cols[colIdx].appendChild(clone);
      if (getBodyHeight(current.body) <= CONTENT_HEIGHT) {
        continue;
      }

      twoCol.cols[colIdx].removeChild(clone);

      // Measure if intact node fits on a fresh 2-col column
      const probePage = makePageShell();
      const probeGrid = createTwoColGrid();
      const probeClone = node.cloneNode(true) as HTMLElement;
      probeClone.style.borderBottom = '1px solid #e2e8f0';
      probeGrid.cols[0].appendChild(probeClone);
      probePage.body.appendChild(probeGrid.grid);
      const fitsFresh = getBodyHeight(probePage.body) <= CONTENT_HEIGHT;
      host.removeChild(probePage.page);

      if (fitsFresh && (twoCol.cols[colIdx].children.length > 0 || pages.length === 1)) {
        advanceColumn();
        twoCol.cols[colIdx].appendChild(clone);
        if (getBodyHeight(current.body) > CONTENT_HEIGHT && pages.length === 1) {
          twoCol.cols[colIdx].removeChild(clone);
          advanceColumn();
          twoCol.cols[colIdx].appendChild(clone);
        }
        continue;
      }

      const chunks = decomposeOversizedItem(node);
      for (const chunk of chunks) {
        twoCol.cols[colIdx].appendChild(chunk);
        if (getBodyHeight(current.body) > CONTENT_HEIGHT && twoCol.cols[colIdx].children.length > 0) {
          twoCol.cols[colIdx].removeChild(chunk);
          advanceColumn();
          twoCol.cols[colIdx].appendChild(chunk);
          if (getBodyHeight(current.body) > CONTENT_HEIGHT && twoCol.cols[colIdx].children.length > 1) {
            twoCol.cols[colIdx].removeChild(chunk);
            advanceColumn();
            twoCol.cols[colIdx].appendChild(chunk);
          }
        }
      }
    }
  }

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

export interface ExportPdfResult {
  fileName: string;
  fileCount: number;
}

function triggerBlobDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function renderPagesToPdf(pages: HTMLElement[]): Promise<jsPDF> {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  for (let i = 0; i < pages.length; i++) {
    const dataUrl = await captureElementToPng(pages[i]);
    if (i > 0) {
      pdf.addPage('a4', 'portrait');
    }
    pdf.addImage(dataUrl, 'PNG', 0, 0, 210, 297, undefined, 'FAST');
  }

  return pdf;
}

export async function exportWorksheetPdf(options: {
  worksheetTitle: string;
  scope: PrintScope;
  twoColumns: boolean;
  worksheetEl: HTMLElement | null;
  answerSheetEl: HTMLElement | null;
  modelAnswersEl: HTMLElement | null;
  explanationsEl: HTMLElement | null;
}): Promise<ExportPdfResult> {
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

  const targets: { label: string; sourceEl: HTMLElement; useTwoCol: boolean }[] = [];
  if (includeWorksheet && worksheetEl) {
    targets.push({ label: '問題用紙', sourceEl: worksheetEl, useTwoCol: twoColumns });
  }
  if (includeAnswerSheet && answerSheetEl) {
    targets.push({ label: '解答用紙', sourceEl: answerSheetEl, useTwoCol: false });
  }
  if (includeModelAnswers && modelAnswersEl) {
    targets.push({ label: '模範解答', sourceEl: modelAnswersEl, useTwoCol: false });
  }
  if (includeExplanations && explanationsEl) {
    targets.push({ label: '解答・解説', sourceEl: explanationsEl, useTwoCol: false });
  }

  try {
    if (targets.length === 0) {
      throw new Error('PDF出力する内容が見つかりませんでした。');
    }

    const baseName = sanitizeFileName(worksheetTitle);

    // Single sheet selected -> download that single PDF directly
    if (targets.length === 1) {
      const target = targets[0];
      const pages = buildPaginatedPages(host, {
        sourceEl: target.sourceEl,
        twoColumns: target.useTwoCol,
      });
      if (pages.length === 0) {
        throw new Error('PDF出力する内容が見つかりませんでした。');
      }
      const pdf = await renderPagesToPdf(pages);
      const fileName = `${baseName}_${target.label}.pdf`;
      pdf.save(fileName);
      return { fileName, fileCount: 1 };
    }

    // Multiple sheets selected -> generate separate PDF files inside a named folder (ZIP)
    const zip = new JSZip();
    const folder = zip.folder(baseName) ?? zip;
    let builtCount = 0;

    for (const target of targets) {
      const pages = buildPaginatedPages(host, {
        sourceEl: target.sourceEl,
        twoColumns: target.useTwoCol,
      });
      if (pages.length === 0) continue;

      const pdf = await renderPagesToPdf(pages);
      const pdfBytes = pdf.output('arraybuffer');
      folder.file(`${baseName}_${target.label}.pdf`, pdfBytes);
      builtCount += 1;

      // Clean out already-rendered pages to keep DOM light between PDFs
      while (host.firstChild) {
        host.removeChild(host.firstChild);
      }
    }

    if (builtCount === 0) {
      throw new Error('PDF出力する内容が見つかりませんでした。');
    }

    const suffix = SCOPE_SUFFIX[scope] ?? 'セット';
    const zipFileName = `${baseName}_${suffix}.zip`;
    const blob = await zip.generateAsync({ type: 'blob' });
    triggerBlobDownload(blob, zipFileName);
    return { fileName: zipFileName, fileCount: builtCount };
  } finally {
    if (host.parentNode) {
      host.parentNode.removeChild(host);
    }
  }
}
