"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ChevronUp,
  ChevronDown,
  FileText,
  Loader,
  Download,
} from "lucide-react";

import { Document, Page, pdfjs } from "react-pdf";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.js",
  import.meta.url,
).toString();

interface PDFViewerProps {
  onPageJump?: (pageNumber: number) => void;
  currentPage?: number;
  pdfUrl?: string;
}

export function PDFViewer({
  onPageJump,
  currentPage = 1,
  pdfUrl = "/claim-document.pdf",
}: PDFViewerProps) {
  const [displayPage, setDisplayPage] = useState(currentPage);
  const [numPages, setNumPages] = useState<number>(0); // Document has 14 pages based on PDF
  const [isLoading, setIsLoading] = useState(false);
  const [scale, setScale] = useState(1.2);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDisplayPage(currentPage);
  }, [currentPage]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= numPages) {
      setDisplayPage(newPage);
      onPageJump?.(newPage);
    }
  };

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setIsLoading(false);
  };

  const onDocumentLoadError = (error: Error) => {
    console.error("PDF load error:", error);
    setIsLoading(false);
  };

  return (
    <Card className="bg-white border border-gray-200 h-full flex flex-col">
      {/* Header */}
      <div className="border-b border-gray-200 p-4 bg-gray-50">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-black md:flex hidden items-center gap-2">
            Document Viewer
          </h2>
          <div className="flex items-center gap-2">
            <Button
              onClick={() => setScale(Math.max(0.75, scale - 0.25))}
              disabled={scale <= 0.75}
              variant="outline"
              size="sm"
              className="text-black border-gray-300 hover:bg-gray-100"
            >
              Zoom -
            </Button>
            <span className="text-sm text-gray-600 w-16 text-center font-semibold">
              {Math.round(scale * 100)}%
            </span>
            <Button
              onClick={() => setScale(Math.min(2, scale + 0.25))}
              disabled={scale >= 2}
              variant="outline"
              size="sm"
              className="text-black border-gray-300 hover:bg-gray-100"
            >
              Zoom +
            </Button>
            <a
              href={pdfUrl}
              download="claim-document.pdf"
              className="ml-2 text-orange-600 hover:text-orange-700"
              title="Download PDF"
            >
              <Download className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Viewer Area */}
      <div
        ref={containerRef}
        className="flex-1 overflow-auto bg-gray-100 flex justify-center py-4"
      >
        {isLoading ? (
          <div className="flex items-center justify-center">
            <div className="text-center">
              <Loader className="w-8 h-8 text-orange-600 animate-spin mx-auto mb-2" />
              <p className="text-gray-600 text-sm">Loading document...</p>
            </div>
          </div>
        ) : (
          <Suspense
            fallback={<div className="text-gray-600">Loading PDF...</div>}
          >
            <div className="bg-white shadow-lg">
              <Document
                file={pdfUrl}
                onLoadSuccess={onDocumentLoadSuccess}
                onLoadError={onDocumentLoadError}
              >
                <Page pageNumber={displayPage} scale={scale} />
              </Document>
            </div>
          </Suspense>
        )}
      </div>

      {/* Controls */}
      <div className="border-t border-gray-200 bg-gray-50 p-4 flex items-center justify-between gap-4">
        <Button
          onClick={() => handlePageChange(Math.max(1, displayPage - 1))}
          disabled={displayPage <= 1}
          size="sm"
          variant="outline"
          className="text-black border-gray-300 hover:bg-gray-100"
        >
          <ChevronUp className="w-4 h-4 mr-1" />
          <span className="text-xs">Prev</span>
        </Button>

        <div className="flex items-center gap-2 flex-1 justify-center">
          <input
            type="number"
            value={displayPage}
            onChange={(e) => handlePageChange(parseInt(e.target.value) || 1)}
            className="w-16 px-2 py-1 border border-gray-300 rounded text-center text-black font-semibold text-sm"
            min="1"
            max={numPages}
          />
          <span className="text-sm text-gray-600 whitespace-nowrap">
            / {numPages} pages
          </span>
        </div>

        <Button
          onClick={() => handlePageChange(displayPage + 1)}
          disabled={displayPage >= numPages}
          size="sm"
          variant="outline"
          className="text-black border-gray-300 hover:bg-gray-100"
        >
          <span className="text-xs">Next</span>
          <ChevronDown className="w-4 h-4 ml-1" />
        </Button>
      </div>
    </Card>
  );
}
