import { ClaimData, Bill, BillItem } from './types';

/**
 * Validate claim data structure
 * @param data - Data to validate
 * @returns { valid: boolean; errors: string[] }
 */
export function validateClaimData(data: unknown): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data || typeof data !== 'object') {
    return { valid: false, errors: ['Data must be an object'] };
  }

  const claim = data as any;

  // Check required fields
  if (!claim.claim_id) errors.push('Missing claim_id');
  if (!claim.status) errors.push('Missing status');
  if (!claim.claim_type) errors.push('Missing claim_type');
  if (!claim.edited_data) errors.push('Missing edited_data');
  if (!claim.segments) errors.push('Missing segments');

  // Check nested objects
  if (claim.edited_data) {
    if (!claim.edited_data.nme_analysis) {
      errors.push('Missing edited_data.nme_analysis');
    } else if (!Array.isArray(claim.edited_data.nme_analysis.bills)) {
      errors.push('edited_data.nme_analysis.bills must be an array');
    }

    if (!claim.edited_data.patient_summary) {
      errors.push('Missing edited_data.patient_summary');
    } else {
      if (!claim.edited_data.patient_summary.patient_details) {
        errors.push('Missing patient_summary.patient_details');
      }
      if (!claim.edited_data.patient_summary.hospitalization_details) {
        errors.push('Missing patient_summary.hospitalization_details');
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validate individual bill structure
 * @param bill - Bill to validate
 * @returns { valid: boolean; errors: string[] }
 */
export function validateBill(bill: any): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!bill.bill) errors.push('Missing bill object');
  if (!Array.isArray(bill.items)) errors.push('Items must be an array');

  if (bill.bill) {
    if (!bill.bill.bill_id) errors.push('Missing bill.bill_id');
    if (!bill.bill.invoice_number) errors.push('Missing bill.invoice_number');
    if (bill.bill.net_amount === undefined) errors.push('Missing bill.net_amount');
    if (bill.bill.page_number === undefined) errors.push('Missing bill.page_number');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Sanitize claim data - remove or normalize problematic values
 * @param data - Raw claim data
 * @returns Sanitized ClaimData
 */
export function sanitizeClaimData(data: any): ClaimData {
  return {
    session_id: data.session_id || '',
    claim_id: String(data.claim_id || ''),
    status: String(data.status || 'UNKNOWN'),
    claim_type: String(data.claim_type || ''),
    created_at: data.created_at || new Date().toISOString(),
    edited_data: {
      nme_analysis: {
        bills: Array.isArray(data.edited_data?.nme_analysis?.bills)
          ? data.edited_data.nme_analysis.bills.map(sanitizeBill)
          : [],
      },
      patient_summary: {
        patient_details: {
          patient_name: data.edited_data?.patient_summary?.patient_details?.patient_name || 'N/A',
          patient_mobile: data.edited_data?.patient_summary?.patient_details?.patient_mobile || '',
          patient_bank_account_no: data.edited_data?.patient_summary?.patient_details?.patient_bank_account_no || '',
          patient_bank_name: data.edited_data?.patient_summary?.patient_details?.patient_bank_name || '',
          patient_bank_branch_name: data.edited_data?.patient_summary?.patient_details?.patient_bank_branch_name || '',
          patient_bank_account_type: data.edited_data?.patient_summary?.patient_details?.patient_bank_account_type || '',
          patient_bank_ifsc_code: data.edited_data?.patient_summary?.patient_details?.patient_bank_ifsc_code || '',
          patient_email: data.edited_data?.patient_summary?.patient_details?.patient_email || '',
          patient_age: Number(data.edited_data?.patient_summary?.patient_details?.patient_age) || 0,
          patient_dob: data.edited_data?.patient_summary?.patient_details?.patient_dob || '',
          patient_policy_no: data.edited_data?.patient_summary?.patient_details?.patient_policy_no || '',
        },
        hospitalization_details: {
          doa: data.edited_data?.patient_summary?.hospitalization_details?.doa || '',
          dod: data.edited_data?.patient_summary?.hospitalization_details?.dod || '',
          claimed_amount: Number(data.edited_data?.patient_summary?.hospitalization_details?.claimed_amount) || 0,
          patient_paid_amount: Number(data.edited_data?.patient_summary?.hospitalization_details?.patient_paid_amount) || 0,
          type_of_nature_of_treatment: data.edited_data?.patient_summary?.hospitalization_details?.type_of_nature_of_treatment || '',
          nature_of_treatment: data.edited_data?.patient_summary?.hospitalization_details?.nature_of_treatment || '',
          provisional_final_diagnosis: data.edited_data?.patient_summary?.hospitalization_details?.provisional_final_diagnosis || '',
          treating_doctor_name: data.edited_data?.patient_summary?.hospitalization_details?.treating_doctor_name || '',
          treating_doctor_registration_number: data.edited_data?.patient_summary?.hospitalization_details?.treating_doctor_registration_number || '',
          claim_registered_mobile_no: data.edited_data?.patient_summary?.hospitalization_details?.claim_registered_mobile_no || '',
          claim_registered_email_id: data.edited_data?.patient_summary?.hospitalization_details?.claim_registered_email_id || '',
        },
        clinical_details: {
          probable_line_of_treatment: data.edited_data?.patient_summary?.clinical_details?.probable_line_of_treatment || '',
          physician_name: data.edited_data?.patient_summary?.clinical_details?.physician_name || '',
        },
      },
    },
    segments: {
      aggregated_segments: data.segments?.aggregated_segments || {},
    },
  };
}

/**
 * Sanitize individual bill
 */
function sanitizeBill(bill: any): Bill {
  return {
    bill: {
      bill_id: String(bill.bill?.bill_id || ''),
      bill_type: String(bill.bill?.bill_type || ''),
      bill_date: String(bill.bill?.bill_date || ''),
      invoice_number: String(bill.bill?.invoice_number || ''),
      net_amount: Number(bill.bill?.net_amount) || 0,
      total_discount: Number(bill.bill?.total_discount) || 0,
      facility_details: {
        name: String(bill.bill?.facility_details?.name || ''),
      },
      page_number: Number(bill.bill?.page_number) || 0,
    },
    items: Array.isArray(bill.items) ? bill.items.map(sanitizeItem) : [],
  };
}

/**
 * Sanitize individual item
 */
function sanitizeItem(item: any): BillItem {
  return {
    s_no: Number(item.s_no || item['s.no.']) || 0,
    item_id: String(item.item_id || ''),
    item_name: String(item.item_name || ''),
    category: String(item.category || ''),
    final_amount: Number(item.final_amount) || 0,
    is_nme: Boolean(item.is_nme),
    nme_item_name: item.nme_item_name ? String(item.nme_item_name) : undefined,
    nme_bill_amount: item.nme_bill_amount ? Number(item.nme_bill_amount) : undefined,
    deduction_reason: item.deduction_reason ? String(item.deduction_reason) : undefined,
  };
}

/**
 * Get all NME items across all bills
 */
export function getAllNmeItems(claimData: ClaimData) {
  return claimData.edited_data.nme_analysis.bills.flatMap(bill =>
    bill.items
      .filter(item => item.is_nme)
      .map(item => ({
        ...item,
        bill_id: bill.bill.bill_id,
        invoice_number: bill.bill.invoice_number,
        page_number: bill.bill.page_number,
      }))
  );
}

/**
 * Get deduction summary by reason
 */
export function getDeductionSummary(claimData: ClaimData) {
  const deductions: Record<string, { count: number; amount: number }> = {};

  claimData.edited_data.nme_analysis.bills.forEach(bill => {
    bill.items.filter(item => item.is_nme).forEach(item => {
      const reason = item.deduction_reason || 'Unknown';
      if (!deductions[reason]) {
        deductions[reason] = { count: 0, amount: 0 };
      }
      deductions[reason].count += 1;
      deductions[reason].amount += item.nme_bill_amount || 0;
    });
  });

  return deductions;
}

/**
 * Format currency
 */
export function formatCurrency(amount: number, currency = '₹'): string {
  return `${currency}${amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

/**
 * Format date
 */
export function formatDate(
  dateString: string,
  options?: Intl.DateTimeFormatOptions
): string {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', options || {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return dateString;
  }
}

/**
 * Get claim status color
 */
export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    'APPROVED': 'bg-green-100 text-green-800',
    'REJECTED': 'bg-red-100 text-red-800',
    'PENDING': 'bg-yellow-100 text-yellow-800',
    'NO_CAMOUNT': 'bg-orange-100 text-orange-800',
    'PARTIAL': 'bg-blue-100 text-blue-800',
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
}

/**
 * Generate claim summary report
 */
export function generateClaimSummary(claimData: ClaimData) {
  const bills = claimData.edited_data.nme_analysis.bills;
  const patient = claimData.edited_data.patient_summary;

  const totalItems = bills.reduce((sum, bill) => sum + bill.items.length, 0);
  const nmeItems = bills.reduce(
    (sum, bill) => sum + bill.items.filter(item => item.is_nme).length,
    0
  );
  const totalBilledAmount = bills.reduce((sum, bill) => sum + bill.bill.net_amount, 0);
  const totalDeductedAmount = bills.reduce(
    (sum, bill) =>
      sum + bill.items.filter(item => item.is_nme).reduce((s, item) => s + (item.nme_bill_amount || 0), 0),
    0
  );
  const claimedAmount = patient.hospitalization_details.claimed_amount;
  const discrepancy = totalBilledAmount - claimedAmount;

  return {
    claimId: claimData.claim_id,
    status: claimData.status,
    patientName: patient.patient_details.patient_name,
    billCount: bills.length,
    itemCount: totalItems,
    nmeItemCount: nmeItems,
    totalBilledAmount,
    totalDeductedAmount,
    netPayableAmount: totalBilledAmount - totalDeductedAmount,
    claimedAmount,
    discrepancy,
    discrepancyPercentage: ((discrepancy / totalBilledAmount) * 100).toFixed(2),
  };
}
