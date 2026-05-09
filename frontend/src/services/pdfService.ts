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

export const downloadSvgAsPdf = async (
  svgContent: string,
  filename: string,
  options?: PdfOptions
) => {
  const svgElement = parseSvgString(svgContent);
  const svgSize = getSvgSize(svgElement);

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
  });

  const pageWidth = A4_WIDTH;
  const pageHeight = A4_HEIGHT;

  pdf.setFillColor(255, 255, 255);
  pdf.rect(0, 0, pageWidth, pageHeight, 'F');

  const title = options?.title?.trim();

  let contentTopY = PAGE_MARGIN;

  if (title) {
    pdf.setFont('times', 'normal');
    pdf.setFontSize(TITLE_FONT_SIZE);
    pdf.text(title, pageWidth / 2, TITLE_Y, {
      align: 'center',
    });

    contentTopY = TITLE_Y + GAP_AFTER_TITLE;
  }

  const availableWidth = pageWidth - PAGE_MARGIN * 2;
  const availableHeight = pageHeight - contentTopY - PAGE_MARGIN;

  const scale = Math.min(
    availableWidth / svgSize.width,
    availableHeight / svgSize.height
  );

  const renderWidth = svgSize.width * scale;
  const renderHeight = svgSize.height * scale;

  const x = (pageWidth - renderWidth) / 2;
  const y = contentTopY;

  await (pdf as any).svg(svgElement, {
    x,
    y,
    width: renderWidth,
    height: renderHeight,
  });

  pdf.save(filename);
};