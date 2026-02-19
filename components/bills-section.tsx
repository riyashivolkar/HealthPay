"use client";

import { ClaimData } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { ChevronDown, ChevronUp, FileText } from "lucide-react";

interface BillsSectionProps {
  data: ClaimData;
  onPageJump: (pageNumber: number) => void;
}

export function BillsSection({ data, onPageJump }: BillsSectionProps) {
  const [expandedBills, setExpandedBills] = useState<string[]>([
    data.edited_data.nme_analysis.bills[0]?.bill.bill_id,
  ]);

  const toggleBillExpanded = (billId: string) => {
    setExpandedBills((prev) =>
      prev.includes(billId)
        ? prev.filter((id) => id !== billId)
        : [...prev, billId],
    );
  };

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  return (
    <Card className="bg-white border border-gray-200 shadow-sm">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="border-b border-gray-200 pb-4">
          <h2 className="text-2xl font-bold text-black flex items-center gap-2">
            <FileText className="w-6 h-6 text-orange-600" />
            Bills
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            {data.edited_data.nme_analysis.bills.length} bill
            {data.edited_data.nme_analysis.bills.length !== 1 ? "s" : ""} found
          </p>
        </div>

        {/* Bills */}
        <div className="space-y-4">
          {data.edited_data.nme_analysis.bills.map((bill, index) => {
            const isExpanded = expandedBills.includes(bill.bill.bill_id);

            return (
              <div
                key={bill.bill.bill_id}
                className="border border-gray-200 rounded-xl overflow-hidden transition-all"
              >
                {/* Bill Header */}
                <div
                  onClick={() => toggleBillExpanded(bill.bill.bill_id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      toggleBillExpanded(bill.bill.bill_id);
                    }
                  }}
                  className="w-full cursor-pointer bg-gray-50 hover:bg-gray-100 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 transition-all"
                >
                  <div className="text-left space-y-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-sm font-semibold text-gray-500">
                        Bill {index + 1}
                      </span>
                      <span className="text-lg font-bold text-black">
                        {bill.bill.invoice_number}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onPageJump(bill.bill.page_number);
                        }}
                        className="text-sm font-semibold text-orange-600 hover:text-orange-700 hover:underline"
                      >
                        View Page {bill.bill.page_number}
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                      <span>{formatDate(bill.bill.bill_date)}</span>
                      <span className="font-semibold text-black">
                        ₹{bill.bill.net_amount.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-gray-600" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-600" />
                  )}
                </div>

                {/* Bill Items */}
                {isExpanded && (
                  <div className="bg-white border-t border-gray-200 p-4 sm:p-6 space-y-4">
                    {bill.items.map((item, idx) => (
                      <div
                        key={item.item_id}
                        className={`p-4 rounded-lg border transition-all ${
                          item.is_nme
                            ? "bg-red-50 border-red-300"
                            : "bg-gray-50 border-gray-200 hover:bg-gray-100"
                        }`}
                      >
                        <div className="flex gap-4 items-start">
                          {/* Index Number */}
                          <div
                            className={`min-w-[32px] h-8 flex items-center justify-center rounded-full text-xs font-bold ${
                              item.is_nme
                                ? "bg-red-600 text-white"
                                : "bg-gray-200 text-gray-700"
                            }`}
                          >
                            {idx + 1}
                          </div>

                          {/* Item Content */}
                          <div className="flex-1 space-y-2">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                              <div>
                                <p className="text-sm font-semibold text-black">
                                  {item.item_name}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {item.category}
                                </p>
                              </div>

                              <div className="text-sm font-bold text-black">
                                ₹{item.final_amount.toFixed(2)}
                              </div>
                            </div>

                            {item.is_nme && (
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge className="bg-red-600 text-white text-xs">
                                  NME
                                </Badge>
                                <span className="text-xs text-red-700 font-medium">
                                  {item.deduction_reason}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}

                    {/* Summary */}
                    <div className="pt-4 border-t border-gray-200 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Discount</span>
                        <span className="font-semibold text-black">
                          ₹{bill.bill.total_discount.toFixed(2)}
                        </span>
                      </div>

                      <div className="flex justify-between text-base font-bold">
                        <span>Net Amount</span>
                        <span className="text-orange-600">
                          ₹{bill.bill.net_amount.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
