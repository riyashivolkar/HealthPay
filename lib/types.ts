export interface PatientDetails {
  patient_name: string;
  patient_mobile: string;
  patient_email: string;
  patient_age: number;
  patient_dob: string;
  patient_policy_no: string;
  patient_bank_account_no: string;
  patient_bank_name: string;
  patient_bank_branch_name: string;
  patient_bank_account_type: string;
  patient_bank_ifsc_code: string;
}

export interface HospitalizationDetails {
  doa: string;
  dod: string;
  claimed_amount: number;
  patient_paid_amount: number;
  type_of_nature_of_treatment: string;
  nature_of_treatment: string;
  provisional_final_diagnosis: string;
  treating_doctor_name: string;
  treating_doctor_registration_number: string;
  claim_registered_mobile_no: string;
  claim_registered_email_id: string;
}

export interface ClincialDetails {
  probable_line_of_treatment: string;
  physician_name: string;
}

export interface PatientSummary {
  patient_details: PatientDetails;
  hospitalization_details: HospitalizationDetails;
  clinical_details: ClincialDetails;
}

export interface BillItem {
  s_no: number;
  item_id: string;
  item_name: string;
  category: string;
  final_amount: number;
  is_nme: boolean;
  nme_item_name?: string;
  nme_bill_amount?: number;
  deduction_reason?: string;
}

export interface BillDetails {
  bill_id: string;
  bill_type: string;
  bill_date: string;
  invoice_number: string;
  net_amount: number;
  total_discount: number;
  facility_details: {
    name: string;
  };
  page_number: number;
}

export interface Bill {
  bill: BillDetails;
  items: BillItem[];
}

export interface NmeAnalysis {
  bills: Bill[];
}

export interface EditedData {
  nme_analysis: NmeAnalysis;
  patient_summary: PatientSummary;
}

export interface PageRange {
  start: number;
  end: number;
}

export interface DocumentSegment {
  page_ranges: PageRange[];
}

export interface Segments {
  aggregated_segments: {
    [key: string]: DocumentSegment;
  };
}

export interface ClaimData {
  session_id: string;
  claim_id: string;
  status: string;
  claim_type: string;
  created_at: string;
  edited_data: EditedData;
  segments: Segments;
}

export interface PageJumpData {
  pageNumber: number;
  documentType: string;
}
