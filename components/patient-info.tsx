'use client';

import { ClaimData } from '@/lib/types';
import { Card } from '@/components/ui/card';

interface PatientInfoProps {
  data: ClaimData;
}

export function PatientInfo({ data }: PatientInfoProps) {
  const patient = data.edited_data.patient_summary.patient_details;
  const hospitalization = data.edited_data.patient_summary.hospitalization_details;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <Card className="bg-white border border-gray-200">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="border-b border-gray-200 pb-4">
          <h2 className="text-2xl font-bold text-black">Patient Information</h2>
        </div>

        {/* Personal Details */}
        <div>
          <h3 className="font-semibold text-black text-sm mb-3 text-orange-600">Personal Details</h3>
          <div className="space-y-3">
            <div>
              <p className="text-xs text-gray-600 font-medium uppercase tracking-wide">Full Name</p>
              <p className="text-black font-semibold">{patient.patient_name}</p>
            </div>
            <div>
              <p className="text-xs text-gray-600 font-medium uppercase tracking-wide">Date of Birth</p>
              <p className="text-black font-semibold">{formatDate(patient.patient_dob)} (Age: {patient.patient_age})</p>
            </div>
            <div>
              <p className="text-xs text-gray-600 font-medium uppercase tracking-wide">Policy Number</p>
              <p className="text-black font-semibold">{patient.patient_policy_no}</p>
            </div>
          </div>
        </div>

        {/* Contact Details */}
        <div>
          <h3 className="font-semibold text-black text-sm mb-3 text-orange-600">Contact Details</h3>
          <div className="space-y-3">
            <div>
              <p className="text-xs text-gray-600 font-medium uppercase tracking-wide">Mobile</p>
              <p className="text-black font-semibold">{patient.patient_mobile}</p>
            </div>
            <div>
              <p className="text-xs text-gray-600 font-medium uppercase tracking-wide">Email</p>
              <p className="text-black font-semibold break-all">{patient.patient_email}</p>
            </div>
          </div>
        </div>

        {/* Bank Details */}
        <div>
          <h3 className="font-semibold text-black text-sm mb-3 text-orange-600">Bank Details</h3>
          <div className="space-y-2 text-sm">
            <div>
              <p className="text-xs text-gray-600 font-medium uppercase tracking-wide">Bank Name</p>
              <p className="text-black">{patient.patient_bank_name}</p>
            </div>
            <div>
              <p className="text-xs text-gray-600 font-medium uppercase tracking-wide">Account Number</p>
              <p className="text-black font-mono">{patient.patient_bank_account_no}</p>
            </div>
            <div>
              <p className="text-xs text-gray-600 font-medium uppercase tracking-wide">IFSC Code</p>
              <p className="text-black font-mono">{patient.patient_bank_ifsc_code}</p>
            </div>
          </div>
        </div>

        {/* Treatment Details */}
        <div className="pt-4 border-t border-gray-200">
          <h3 className="font-semibold text-black text-sm mb-3 text-orange-600">Treatment Details</h3>
          <div className="space-y-3">
            <div>
              <p className="text-xs text-gray-600 font-medium uppercase tracking-wide">Diagnosis</p>
              <p className="text-black">{hospitalization.provisional_final_diagnosis}</p>
            </div>
            <div>
              <p className="text-xs text-gray-600 font-medium uppercase tracking-wide">Treating Doctor</p>
              <p className="text-black">{hospitalization.treating_doctor_name}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-600 font-medium uppercase tracking-wide">Admission Date</p>
                <p className="text-black">{formatDate(hospitalization.doa)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600 font-medium uppercase tracking-wide">Discharge Date</p>
                <p className="text-black">{formatDate(hospitalization.dod)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
