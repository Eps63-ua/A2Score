import { jsPDF } from 'jspdf';
import 'svg2pdf.js';

const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;

const PAGE_MARGIN = 32;
const TITLE_Y = 34;
const TITLE_FONT_SIZE = 16;
const GAP_AFTER_TITLE = 26;

type PdfOptions = {
  title?: string;
};

const getSvgSize = (svgElement: SVGSVGElement) => {
  const viewBox = svgElement.getAttribute('viewBox');

  if (viewBox) {
    const [, , width, height] = viewBox.split(' ').map(Number);

    if (width && height) {
      return { width, height };
    }
  }

  const width = Number(svgElement.getAttribute('width')) || A4_WIDTH;
  const height = Number(svgElement.getAttribute('height')) || A4_HEIGHT;

  return { width, height };
};

const removeInjectedBackground = (svgContent: string) => {
  return svgContent.replace(
    /<rect[^>]*data-sonicsheet-bg="true"[^>]*><\/rect>/,
    ''
  );
};

const parseSvgString = (svgContent: string): SVGSVGElement => {
  const cleanSvgContent = removeInjectedBackground(svgContent);

  const parser = new DOMParser();
  const documentSvg = parser.parseFromString(cleanSvgContent, 'image/svg+xml');
  const svgElement = documentSvg.documentElement;

  if (svgElement.nodeName.toLowerCase() !== 'svg') {
    throw new Error('El contenido recibido no es un SVG válido.');
  }

  return svgElement as unknown as SVGSVGElement;
};

const fillPdfPageWhite = (pdf: jsPDF) => {
  pdf.setFillColor(255, 255, 255);
  pdf.rect(0, 0, A4_WIDTH, A4_HEIGHT, 'F');
};

export const downloadSvgPagesAsPdf = async (
  svgPages: string[],
  filename: string,
  options?: PdfOptions
) => {
  if (svgPages.length === 0) {
    throw new Error('No hay páginas SVG para exportar.');
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
  });

  for (let index = 0; index < svgPages.length; index++) {
    if (index > 0) {
      pdf.addPage('a4', 'portrait');
    }

    fillPdfPageWhite(pdf);

    const svgElement = parseSvgString(svgPages[index]);
    const svgSize = getSvgSize(svgElement);

    let contentTopY = PAGE_MARGIN;

    if (index === 0 && options?.title?.trim()) {
      pdf.setFont('times', 'normal');
      pdf.setFontSize(TITLE_FONT_SIZE);
      pdf.text(options.title.trim(), A4_WIDTH / 2, TITLE_Y, {
        align: 'center',
      });

      contentTopY = TITLE_Y + GAP_AFTER_TITLE;
    }

    const availableWidth = A4_WIDTH - PAGE_MARGIN * 2;
    const availableHeight = A4_HEIGHT - contentTopY - PAGE_MARGIN;

    const scale = Math.min(
      availableWidth / svgSize.width,
      availableHeight / svgSize.height
    );

    const renderWidth = svgSize.width * scale;
    const renderHeight = svgSize.height * scale;

    const x = (A4_WIDTH - renderWidth) / 2;

    /*
      Importante:
      No centramos verticalmente.
      La partitura empieza justo debajo del título o del margen superior.
    */
    const y = contentTopY;

    await (pdf as any).svg(svgElement, {
      x,
      y,
      width: renderWidth,
      height: renderHeight,
    });
  }

  pdf.save(filename);
};