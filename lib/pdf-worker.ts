// PDF Worker Setup for react-pdf
export const initPdfWorker = () => {
  if (typeof window !== 'undefined') {
    try {
      // Use the CDN version of pdf.js worker
      const pdfjsLib = require('pdfjs-dist/legacy/build/pdf');
      pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;
    } catch (error) {
      console.error('Failed to initialize PDF worker:', error);
    }
  }
};
