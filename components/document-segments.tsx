"use client";

import { ClaimData } from "@/lib/types";
import { Card } from "@/components/ui/card";

interface DocumentSegmentsProps {
  data: ClaimData;
  onPageJump: (pageNumber: number) => void;
}

export function DocumentSegments({ data, onPageJump }: DocumentSegmentsProps) {
  const segments = data.segments.aggregated_segments;

  // Format document type name
  const formatDocumentType = (type: string): string => {
    return type
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  // Flatten all page ranges from segments
  const allPages = Object.entries(segments).flatMap(([docType, segment]) => {
    return segment.page_ranges.flatMap((range) => ({
      docType,
      pages: Array.from(
        { length: range.end - range.start + 1 },
        (_, i) => range.start + i,
      ),
      range,
    }));
  });

  return (
    <Card className="bg-white border border-gray-200">
      <div className="p-6 space-y-4">
        {/* Header */}
        <div className="border-b border-gray-200 pb-4">
          <h2 className="text-2xl font-bold text-black">Document Segments</h2>
          <p className="text-sm text-gray-600 mt-1">
            {Object.keys(segments).length} document type
            {Object.keys(segments).length !== 1 ? "s" : ""} found
          </p>
        </div>

        {/* Segments Grid */}
        <div className="grid gap-3">
          {Object.entries(segments).map(([docType, segment]) => (
            <div
              key={docType}
              className="border border-gray-200 rounded-lg p-4 hover:border-orange-400 transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold text-black text-sm">
                  {formatDocumentType(docType)}
                </h3>
                <span className="text-xs bg-gray-100 text-gray-700 font-semibold px-2 py-1 rounded">
                  {segment.page_ranges.length} section
                  {segment.page_ranges.length !== 1 ? "s" : ""}
                </span>
              </div>

              {/* Page Ranges */}
              <div className="space-y-2">
                {segment.page_ranges.map((range, idx) => {
                  const pageCount = range.end - range.start + 1;
                  const pageText =
                    pageCount === 1
                      ? `Page ${range.start}`
                      : `Pages ${range.start}-${range.end}`;

                  return (
                    <div key={idx} className="flex items-center gap-2">
                      <button
                        onClick={() => onPageJump(range.start)}
                        className="flex-1 text-left px-3 py-2 bg-orange-50 hover:bg-orange-100 rounded border border-orange-200 text-orange-700 font-medium transition-colors text-sm"
                      >
                        {pageText}
                      </button>
                      <span className="text-xs text-gray-600 font-medium whitespace-nowrap">
                        {pageCount} {pageCount === 1 ? "page" : "pages"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Page Index */}
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 mt-6">
          <h3 className="font-semibold text-black text-sm mb-3">Page Index</h3>
          <div className="flex flex-wrap gap-2">
            {Array.from(
              {
                length: Math.max(
                  ...Object.values(segments).flatMap((s) =>
                    s.page_ranges.map((r) => r.end),
                  ),
                ),
              },
              (_, i) => i + 1,
            ).map((page) => {
              const docType = Object.entries(segments).find(([_, segment]) =>
                segment.page_ranges.some(
                  (range) => page >= range.start && page <= range.end,
                ),
              )?.[0];

              return (
                <button
                  key={page}
                  onClick={() => onPageJump(page)}
                  className={`w-10 h-10 rounded font-semibold text-sm transition-all ${
                    docType
                      ? "bg-orange-600 text-white hover:bg-orange-700 cursor-pointer"
                      : "bg-gray-200 text-gray-400 cursor-default"
                  }`}
                  title={docType ? formatDocumentType(docType) : "No data"}
                  disabled={!docType}
                >
                  {page}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </Card>
  );
}
