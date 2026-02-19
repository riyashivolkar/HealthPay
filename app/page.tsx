"use client";

import { useState, useRef } from "react";
import { ClaimSummary } from "@/components/claim-summary";
import { PatientInfo } from "@/components/patient-info";
import { BillsSection } from "@/components/bills-section";
import { AuditIssues } from "@/components/audit-issues";
import { DocumentSegments } from "@/components/document-segments";
import { PDFViewer } from "@/components/pdf-viewer";
import { FileText } from "lucide-react";
import data from "@/lib/data.json";

export default function Dashboard() {
  const [currentPage, setCurrentPage] = useState(1);
  const [activeTab, setActiveTab] = useState("overview");

  // Section refs
  const overviewRef = useRef<HTMLDivElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const patientRef = useRef<HTMLDivElement>(null);
  const billsRef = useRef<HTMLDivElement>(null);
  const auditRef = useRef<HTMLDivElement>(null);

  const handlePageJump = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };

  const scrollTo = (ref: any, tab: string) => {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    setActiveTab(tab);
  };

  return (
    <div className="h-screen flex flex-col bg-slate-50 text-slate-800">
      <header className="sticky top-0 z-50 backdrop-blur bg-white/80 border-b border-slate-200 shadow-sm">
        <div className="px-8 py-5 flex items-center gap-4">
          <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-3 shadow-md">
            <FileText className="w-6 h-6 text-white" />
          </div>

          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Medical Claims Review
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Claim ID:{" "}
              <span className="font-medium text-slate-900">
                {data.claim_id}
              </span>
            </p>
          </div>
        </div>
      </header>

      {/* ================= MAIN ================= */}
      <div className="flex-1 grid grid-cols-1 xl:grid-cols-[55%_45%] overflow-hidden">
        {/* ================= LEFT SIDE (PDF) ================= */}
        <div className="border-r border-slate-200 h-full overflow-hidden bg-slate-100 flex flex-col">
          <div className="flex-1 overflow-auto p-6">
            <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
              <PDFViewer
                onPageJump={handlePageJump}
                currentPage={currentPage}
                pdfUrl="/claim-document.pdf"
              />
            </div>
          </div>
        </div>

        {/* ================= RIGHT SIDE ================= */}
        <div className="h-full overflow-auto py-2  bg-slate-50">
          <div className="px-4 py-8 space-y-5 max-w-6xl mx-auto">
            {/* ===== TABS NAVIGATION ===== */}
            <div className="sticky top-0 z-30 bg-slate-50 pb-4">
              <div className="flex gap-3 overflow-x-auto no-scrollbar">
                <Tab
                  label="Overview"
                  active={activeTab === "overview"}
                  onClick={() => scrollTo(overviewRef, "overview")}
                />
                <Tab
                  label="Claim Summary"
                  active={activeTab === "summary"}
                  onClick={() => scrollTo(summaryRef, "summary")}
                />
                <Tab
                  label="Patient Info"
                  active={activeTab === "patient"}
                  onClick={() => scrollTo(patientRef, "patient")}
                />
                <Tab
                  label="Bills"
                  active={activeTab === "bills"}
                  onClick={() => scrollTo(billsRef, "bills")}
                />
                <Tab
                  label="Audit Issues"
                  active={activeTab === "audit"}
                  onClick={() => scrollTo(auditRef, "audit")}
                />
              </div>
            </div>

            {/* ===== Quick Stats ===== */}
            <div ref={overviewRef}>
              <QuickStats />
            </div>

            <div ref={summaryRef}>
              <ClaimSummary data={data} onPageJump={handlePageJump} />
            </div>

            <div ref={patientRef}>
              <PatientInfo data={data} />
            </div>

            <div ref={billsRef}>
              <BillsSection data={data} onPageJump={handlePageJump} />
            </div>

            <div ref={auditRef}>
              <AuditIssues data={data} />
            </div>

            <DocumentSegments data={data} onPageJump={handlePageJump} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= TAB COMPONENT ================= */
function Tab({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-full text-[12px] font-medium transition-all duration-200 whitespace-nowrap ${
        active
          ? "bg-orange-600 text-white shadow"
          : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
      }`}
    >
      {label}
    </button>
  );
}

/* ================= QUICK STATS ================= */
function QuickStats() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
      <h3 className="text-xl font-semibold mb-6">Quick Statistics</h3>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <StatCard
          label="Total Bills"
          value={data.edited_data.nme_analysis.bills.length}
        />

        <StatCard
          label="Total Items"
          value={data.edited_data.nme_analysis.bills.reduce(
            (sum, bill) => sum + bill.items.length,
            0,
          )}
        />

        <StatCard
          label="NME Items"
          value={data.edited_data.nme_analysis.bills.reduce(
            (sum, bill) => sum + bill.items.filter((i) => i.is_nme).length,
            0,
          )}
          highlight="orange"
        />

        <StatCard
          label="Total Deductions"
          value={`₹${data.edited_data.nme_analysis.bills
            .reduce(
              (sum, bill) =>
                sum +
                bill.items
                  .filter((i) => i.is_nme)
                  .reduce((s, i) => s + (i.nme_bill_amount || 0), 0),
              0,
            )
            .toFixed(0)}`}
          highlight="red"
        />
      </div>
    </div>
  );
}

/* ================= STAT CARD ================= */
function StatCard({
  label,
  value,
  highlight,
}: {
  label: string;
  value: any;
  highlight?: "orange" | "red";
}) {
  const colorStyles =
    highlight === "orange"
      ? "bg-orange-50 border-orange-200 text-orange-700"
      : highlight === "red"
        ? "bg-red-50 border-red-200 text-red-700"
        : "bg-slate-50 border-slate-200 text-slate-700";

  return (
    <div
      className={`rounded-xl p-6 border shadow-sm hover:shadow-md transition-all duration-200 ${colorStyles}`}
    >
      <p className="text-[10px]  uppercase tracking-wider mb-2 opacity-70">
        {label}
      </p>
      <p className="text-lg font-semibold tracking-tight">{value}</p>
    </div>
  );
}
