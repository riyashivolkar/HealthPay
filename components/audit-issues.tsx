'use client';

import { ClaimData } from '@/lib/types';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, AlertTriangle, CheckCircle } from 'lucide-react';
import { getNmeItemsCount, getTotalNmeDeductions, auditAnalysis } from '@/lib/claim-data';

interface AuditIssuesProps {
  data: ClaimData;
}

export function AuditIssues({ data }: AuditIssuesProps) {
  const nmeCount = getNmeItemsCount(data);
  const totalDeductions = getTotalNmeDeductions(data);

  // Collect all NME items with their deduction reasons
  const nmeItems = data.edited_data.nme_analysis.bills.flatMap(bill =>
    bill.items
      .filter(item => item.is_nme)
      .map(item => ({
        item_name: item.item_name,
        deduction_reason: item.deduction_reason || '',
        amount: item.nme_bill_amount || 0,
        bill_invoice: bill.bill.invoice_number,
        bill_page: bill.bill.page_number
      }))
  );

  // Group deduction reasons
  const deductionReasons = nmeItems.reduce((acc, item) => {
    const reason = item.deduction_reason;
    const existing = acc.find(r => r.reason === reason);
    if (existing) {
      existing.count += 1;
      existing.amount += item.amount;
    } else {
      acc.push({ reason, count: 1, amount: item.amount });
    }
    return acc;
  }, [] as Array<{ reason: string; count: number; amount: number }>);

  // Medical legibility flags
  const medicalFlags = auditAnalysis.medical_legibility.flagged_items || [];
  
  // Policy violations
  const policyViolations = auditAnalysis.policy_violations || [];

  const hasIssues = nmeCount > 0;

  return (
    <Card className="bg-white border border-gray-200">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="border-b border-gray-200 pb-4">
          <h2 className="text-2xl font-bold text-black">Audit Issues & Analysis</h2>
        </div>

        {/* Audit Summary Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <p className="text-xs text-gray-600 font-medium uppercase tracking-wide mb-1">Bills Analyzed</p>
            <p className="text-2xl font-bold text-black">{auditAnalysis.bills_analyzed}</p>
          </div>
          <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
            <p className="text-xs text-orange-600 font-medium uppercase tracking-wide mb-1">Medical Issues</p>
            <p className="text-2xl font-bold text-orange-700">{auditAnalysis.medical_legibility_issues}</p>
          </div>
          <div className="bg-red-50 rounded-lg p-4 border border-red-200">
            <p className="text-xs text-red-600 font-medium uppercase tracking-wide mb-1">Policy Violations</p>
            <p className="text-2xl font-bold text-red-700">{auditAnalysis.policy_violations_count}</p>
          </div>
        </div>

        {hasIssues ? (
          <>
            {/* NME Summary */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                <p className="text-xs text-red-600 font-medium uppercase tracking-wide mb-1">NME Items Found</p>
                <p className="text-3xl font-bold text-red-700">{nmeCount}</p>
              </div>
              <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                <p className="text-xs text-red-600 font-medium uppercase tracking-wide mb-1">Total NME Deductions</p>
                <p className="text-3xl font-bold text-red-700">${totalDeductions.toFixed(2)}</p>
              </div>
            </div>

            {/* Medical Legibility Flags */}
            {medicalFlags.length > 0 && (
              <div>
                <h3 className="font-semibold text-black text-sm mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-orange-600" />
                  Medical Legibility Flags
                </h3>
                <div className="space-y-2">
                  {medicalFlags.map((flag, index) => (
                    <div key={index} className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-orange-900">{flag.item_name}</p>
                          <p className="text-xs text-orange-700 mt-1">{flag.flag_reason}</p>
                          <p className="text-xs text-orange-600 mt-2 italic">{flag.recommendation}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Policy Violations */}
            {policyViolations.length > 0 && (
              <div>
                <h3 className="font-semibold text-black text-sm mb-3 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600" />
                  Policy Violations
                </h3>
                <div className="space-y-2">
                  {policyViolations.map((violation, index) => (
                    <div key={index} className="bg-red-50 border border-red-200 rounded-lg p-3">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-red-900">{violation.item_name}</p>
                          <p className="text-xs text-red-700 mt-1">{violation.rule_name}</p>
                          <p className="text-xs text-red-600 mt-2 italic">{violation.violation_details}</p>
                        </div>
                        <div className="text-right ml-2">
                          <p className="text-sm font-bold text-red-700">${violation.amount_impacted.toFixed(2)}</p>
                        </div>
                      </div>
                      <p className="text-xs text-red-600">{violation.recommendation}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Deduction Categories */}
            {deductionReasons.length > 0 && (
              <div>
                <h3 className="font-semibold text-black text-sm mb-3">Deduction Categories</h3>
                <div className="space-y-2">
                  {deductionReasons.map((reason, index) => (
                    <div
                      key={index}
                      className="bg-orange-50 border border-orange-200 rounded-lg p-3 flex items-start justify-between"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <AlertCircle className="w-4 h-4 text-orange-600 flex-shrink-0" />
                          <p className="text-sm font-semibold text-orange-900">{reason.reason}</p>
                        </div>
                        <p className="text-xs text-orange-700">
                          {reason.count} item{reason.count !== 1 ? 's' : ''} • ${reason.amount.toFixed(2)}
                        </p>
                      </div>
                      <Badge className="bg-orange-600 text-white text-xs ml-2 flex-shrink-0">
                        {reason.count}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Detailed NME Items */}
            <div>
              <h3 className="font-semibold text-black text-sm mb-3">NME Items Details</h3>
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {nmeItems.map((item, index) => (
                  <div key={index} className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="text-sm font-semibold text-black">{item.item_name}</p>
                        <p className="text-xs text-gray-600 mt-1">{item.deduction_reason}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-red-700">${item.amount.toFixed(2)}</p>
                        <button
                          onClick={() => {}}
                          className="text-xs text-orange-600 hover:text-orange-700 font-medium hover:underline"
                        >
                          Page {item.bill_page}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
            <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-2" />
            <p className="text-green-700 font-semibold">No audit issues found</p>
            <p className="text-sm text-green-600 mt-2">All items are approved for payment.</p>
          </div>
        )}
      </div>
    </Card>
  );
}
