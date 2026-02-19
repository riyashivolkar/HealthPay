"use client";

import { ClaimData } from "@/lib/types";
import {
  getTotalBillsAmount,
  getDiscrepancyAmount,
  auditAnalysis,
} from "@/lib/claim-data";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";

interface ClaimSummaryProps {
  data: ClaimData;
  onPageJump: (pageNumber: number) => void;
}

export function ClaimSummary({ data, onPageJump }: ClaimSummaryProps) {
  const totalBills = getTotalBillsAmount(data);
  const claimed =
    data.edited_data.patient_summary.hospitalization_details.claimed_amount;
  const discrepancy = getDiscrepancyAmount(data);

  const getStatusColor = (status: string) => {
    if (status === "NO_CAMOUNT") return "bg-orange-100 text-orange-800";
    if (status === "APPROVED") return "bg-green-100 text-green-800";
    if (status === "REJECTED") return "bg-red-100 text-red-800";
    return "bg-gray-100 text-gray-800";
  };

  return (
    <Card className="bg-white border border-gray-200">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="border-b border-gray-200 pb-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-2xl font-bold text-black">Claim Summary</h2>
            <Badge
              className={`${getStatusColor(data.status)} border-0 text-sm font-semibold`}
            >
              {data.status}
            </Badge>
          </div>
        </div>

        {/* Claim Info Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-sm text-gray-600 font-medium">Claim ID</p>
            <p className="text-lg font-semibold text-black">{data.claim_id}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-gray-600 font-medium">Claim Type</p>
            <p className="text-lg font-semibold text-black">
              {data.claim_type}
            </p>
          </div>
        </div>

        {/* Amount Comparison */}
        <div className="bg-gray-50 rounded-lg p-4 space-y-3 border border-gray-200">
          <h3 className="font-semibold text-black text-sm">Amount Details</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-700 text-sm">Total Bills Amount</span>
              <span className="font-bold text-black text-lg">
                ${totalBills.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-700 text-sm">Claimed Amount</span>
              <span className="font-bold text-black text-lg">
                ${claimed.toFixed(2)}
              </span>
            </div>
            <div className="border-t border-gray-300 pt-3 flex items-center justify-between">
              <span
                className={`font-semibold text-sm flex items-center gap-1 ${discrepancy > 0 ? "text-orange-600" : "text-green-600"}`}
              >
                <TrendingUp className="w-4 h-4" />
                Discrepancy (Status: {auditAnalysis.status})
              </span>
              <span
                className={`font-bold text-lg ${discrepancy > 0 ? "text-orange-600" : "text-green-600"}`}
              >
                {discrepancy > 0 ? "+" : ""}${discrepancy.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Discrepancy Reason */}
        {discrepancy !== 0 && (
          <div
            className={`${discrepancy > 0 ? "bg-orange-50 border-orange-200" : "bg-green-50 border-green-200"} rounded-lg p-4 border`}
          >
            <p
              className={`text-sm font-semibold ${discrepancy > 0 ? "text-orange-900" : "text-green-900"} mb-2`}
            >
              Discrepancy Analysis
            </p>
            <p
              className={`text-sm ${discrepancy > 0 ? "text-orange-800" : "text-green-800"}`}
            >
              {auditAnalysis.discrepancy_reason}
            </p>
          </div>
        )}

        {/* NME Deductions Summary */}
        <div className="bg-red-50 rounded-lg p-4 border border-red-200">
          <p className="text-sm font-semibold text-red-900 mb-3">
            NME Deductions Summary
          </p>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-red-700">NME Items Count</span>
              <Badge className="bg-red-600 text-white">
                {auditAnalysis.medical_legibility.flagged_items.length +
                  auditAnalysis.policy_violations.length}{" "}
                items
              </Badge>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-red-700">Total NME Deductions</span>
              <span className="font-bold text-red-700">
                ${getTotalBillsAmount(data) - claimed}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
