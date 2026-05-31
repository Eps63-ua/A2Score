declare global {
  interface Window {
    verovio: any;
  }
}

let toolkit: any = null;

const waitForVerovio = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    const maxAttempts = 100;
    let attempts = 0;

    const interval = window.setInterval(() => {
      attempts++;

      if (window.verovio) {
        window.clearInterval(interval);
        resolve();
      }

      if (attempts >= maxAttempts) {
        window.clearInterval(interval);
        reject(new Error('No se ha podido cargar Verovio.'));
      }
    }, 100);
  });
};

const addWhiteBackgroundToSvg = (svg: string): string => {
  if (!svg) return svg;

  if (svg.includes('data-sonicsheet-bg="true"')) {
    return svg;
  }

  return svg.replace(
    /<svg([^>]*)>/,
    `<svg$1><rect data-sonicsheet-bg="true" x="0" y="0" width="100%" height="100%" fill="white"></rect>`
  );
};

export const renderKernToSvgPages = async (
  kernData: string
): Promise<string[]> => {
  await waitForVerovio();

  if (!toolkit) {
    toolkit = new window.verovio.toolkit();
  }

  toolkit.setOptions({
    inputFrom: 'humdrum',
    pageWidth: 1600,
    pageHeight: 2200,
    scale: 45,
    adjustPageHeight: false,
    footer: 'none',
  });

  const loaded = toolkit.loadData(kernData);

  if (!loaded) {
    throw new Error('El contenido **kern no se ha podido cargar.');
  }

  const pageCount = toolkit.getPageCount();
  const pages: string[] = [];

  for (let page = 1; page <= pageCount; page++) {
    const svg = toolkit.renderToSVG(page, {});
    pages.push(addWhiteBackgroundToSvg(svg));
  }

  return pages;
};