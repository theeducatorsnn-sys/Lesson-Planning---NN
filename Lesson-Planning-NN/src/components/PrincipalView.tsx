import { useState, useRef } from 'react';
import { LessonPlan, FilterState } from '../types';
import {
  Search,
  Filter,
  CheckCircle,
  Eye,
  History,
  Printer,
  FileSpreadsheet,
  FileText,
  Calendar,
  Layers,
  BookOpen,
  User,
  Clock,
  ChevronDown,
  X,
  FileDown,
  Paperclip,
  Check,
  RotateCcw
} from 'lucide-react';

interface PrincipalViewProps {
  lessonPlans: LessonPlan[];
  onUpdatePlans: (plans: LessonPlan[]) => void;
  subjects: string[];
  classes: string[];
}

export default function PrincipalView({
  lessonPlans,
  onUpdatePlans,
  subjects,
  classes
}: PrincipalViewProps) {
  // Filters State
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    className: '',
    subject: '',
    date: '',
    status: 'All'
  });

  const [selectedPlan, setSelectedPlan] = useState<LessonPlan | null>(null);
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
  const [feedbackNotes, setFeedbackNotes] = useState('');
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [historyPlan, setHistoryPlan] = useState<LessonPlan | null>(null);

  // Filter lesson plans (excluding archived records unless status specifically asks for "Archived", but usually principal looks at active active plans)
  const activePlans = lessonPlans.filter(p => !p.archived);

  const filteredPlans = activePlans.filter((plan) => {
    // Search by teacher name
    if (filters.search && !plan.teacherName.toLowerCase().includes(filters.search.toLowerCase())) {
      return false;
    }
    // Filter by class
    if (filters.className && plan.className !== filters.className) {
      return false;
    }
    // Filter by subject
    if (filters.subject && plan.subject !== filters.subject) {
      return false;
    }
    // Filter by date
    if (filters.date && plan.date !== filters.date) {
      return false;
    }
    // Filter by verification status
    if (filters.status !== 'All' && plan.status !== filters.status) {
      return false;
    }
    return true;
  });

  // Action: Mark as Seen
  const handleMarkAsSeen = (planId: string) => {
    const updatedPlans = lessonPlans.map((p) => {
      if (p.id === planId) {
        // Only progress if pending
        if (p.status === 'Pending') {
          const timestamp = new Date().toISOString();
          const newHistoryItem = {
            id: 'h-' + Math.random().toString(36).substr(2, 9),
            action: 'Seen' as const,
            userRole: 'Principal' as const,
            timestamp
          };
          return {
            ...p,
            status: 'Seen' as const,
            seenAt: timestamp,
            history: [...p.history, newHistoryItem]
          };
        }
      }
      return p;
    });
    onUpdatePlans(updatedPlans);
    // If selectedPlan is open, update its state
    if (selectedPlan && selectedPlan.id === planId) {
      const updated = updatedPlans.find(p => p.id === planId);
      if (updated) setSelectedPlan(updated);
    }
  };

  // Action: Open Verify Modal
  const openVerifyModal = (plan: LessonPlan) => {
    setSelectedPlan(plan);
    setFeedbackNotes(plan.notes || '');
    setIsVerifyModalOpen(true);
  };

  // Action: Submit Verification
  const handleSubmitVerification = () => {
    if (!selectedPlan) return;

    const updatedPlans = lessonPlans.map((p) => {
      if (p.id === selectedPlan.id) {
        const timestamp = new Date().toISOString();
        const newHistoryItem = {
          id: 'h-' + Math.random().toString(36).substr(2, 9),
          action: 'Verified' as const,
          userRole: 'Principal' as const,
          timestamp,
          notes: feedbackNotes || undefined
        };
        return {
          ...p,
          status: 'Verified' as const,
          verifiedAt: timestamp,
          notes: feedbackNotes || undefined,
          seenAt: p.seenAt || timestamp, // Make sure seen is populated
          history: [...p.history, newHistoryItem]
        };
      }
      return p;
    });

    onUpdatePlans(updatedPlans);
    setIsVerifyModalOpen(false);
    // Sync current detail view if open
    const updated = updatedPlans.find(p => p.id === selectedPlan.id);
    if (updated) setSelectedPlan(updated);
  };

  // Switch filter helper
  const handleStatusFilterChange = (status: string) => {
    setFilters(prev => ({ ...prev, status }));
  };

  const handleResetFilters = () => {
    setFilters({
      search: '',
      className: '',
      subject: '',
      date: '',
      status: 'All'
    });
  };

  // Print Logic: prints either the currently selected plan or the list of filtered plans
  const handlePrint = (planToPrint?: LessonPlan) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const plansHtml = planToPrint
      ? [planToPrint]
      : filteredPlans;

    const pageTitle = planToPrint
      ? `Lesson Plan - ${planToPrint.title}`
      : 'Educators Lesson Plan Export';

    let contentStr = '';
    plansHtml.forEach((p, idx) => {
      contentStr += `
        <div class="lesson-plan-card" style="page-break-after: always; padding: 20px; border: 1px solid #e2e8f0; margin-bottom: 20px; font-family: system-ui, sans-serif; background: #fff;">
          <div style="border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 16px;">
            <div style="float: right; text-align: right;">
              <span style="font-size: 14px; color: #64748b; font-weight: 500;">Status: <strong>${p.status.toUpperCase()}</strong></span><br/>
              <span style="font-size: 12px; color: #64748b;">Class: ${p.className}</span>
            </div>
            <h1 style="font-size: 20px; margin: 0; color: #0f172a; font-weight: 700;">${p.title}</h1>
            <p style="margin: 4px 0 0 0; color: #475569; font-size: 14px;">
              Teacher: <strong>${p.teacherName}</strong>${p.teacherEmail && p.teacherEmail !== 'admin@y.com' ? ` (${p.teacherEmail})` : ''}
            </p>
          </div>

          <table style="width: 100%; border-collapse: collapse; margin-bottom: 15px;">
            <tr>
              <td style="width: 25%; font-weight: 600; color: #475569; padding: 6px 0; border-bottom: 1px solid #f1f5f9; font-size: 13px;">Subject:</td>
              <td style="padding: 6px 0; border-bottom: 1px solid #f1f5f9; font-size: 13px;">${p.subject}</td>
              <td style="width: 20%; font-weight: 600; color: #475569; padding: 6px 0; border-bottom: 1px solid #f1f5f9; font-size: 13px;">Target Date:</td>
              <td style="padding: 6px 0; border-bottom: 1px solid #f1f5f9; font-size: 13px;">${p.date}</td>
            </tr>
            <tr>
              <td style="font-weight: 600; color: #475569; padding: 6px 0; border-bottom: 1px solid #f1f5f9; font-size: 13px;">Duration:</td>
              <td style="padding: 6px 0; border-bottom: 1px solid #f1f5f9; font-size: 13px;">${p.duration}</td>
              <td style="font-weight: 600; color: #475569; padding: 6px 0; border-bottom: 1px solid #f1f5f9; font-size: 13px;">Attachments:</td>
              <td style="padding: 6px 0; border-bottom: 1px solid #f1f5f9; font-size: 13px;">${p.attachments.length > 0 ? `${p.attachments.length} files attached` : 'None'}</td>
            </tr>
          </table>

          <div style="margin-bottom: 16px;">
            <h3 style="font-size: 14px; margin: 10px 0 6px 0; color: #0f172a; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Learning Objectives</h3>
            <div style="font-size: 13.5px; color: #334155; line-height: 1.5; white-space: pre-wrap; background: #f8fafc; padding: 10px; border-radius: 6px; border: 1px solid #f1f5f9;">${p.objectives}</div>
          </div>

          <div style="margin-bottom: 16px;">
            <h3 style="font-size: 14px; margin: 10px 0 6px 0; color: #0f172a; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Lesson Content & Activities</h3>
            <div style="font-size: 13.5px; color: #334155; line-height: 1.5; white-space: pre-wrap; background: #f8fafc; padding: 10px; border-radius: 6px; border: 1px solid #f1f5f9;">${p.contentDescription}</div>
          </div>

          <div style="margin-bottom: 16px;">
            <h3 style="font-size: 14px; margin: 10px 0 6px 0; color: #0f172a; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Student Assessment</h3>
            <div style="font-size: 13.5px; color: #334155; line-height: 1.5; white-space: pre-wrap; background: #f8fafc; padding: 10px; border-radius: 6px; border: 1px solid #f1f5f9;">${p.assessment}</div>
          </div>

          <div style="margin-bottom: 16px;">
            <h3 style="font-size: 14px; margin: 10px 0 6px 0; color: #0f172a; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Resources & Materials Required</h3>
            <div style="font-size: 13.5px; color: #334155; line-height: 1.5; white-space: pre-wrap; background: #f8fafc; padding: 10px; border-radius: 6px; border: 1px solid #f1f5f9;">${p.resourcesNeeded}</div>
          </div>

          ${p.notes ? `
          <div style="margin-top: 20px; padding: 12px; border: 1px solid #fed7aa; background-color: #fffbfe; border-radius: 8px;">
            <h4 style="font-size: 13px; margin: 0 0 4px 0; color: #c2410c; font-weight: 600;">Principal Evaluation Feedback:</h4>
            <p style="font-size: 13px; margin: 0; color: #431407; font-style: italic;">"${p.notes}"</p>
          </div>
          ` : ''}

          <div style="margin-top: 30px; border-top: 1px dashed #cbd5e1; padding-top: 10px; font-size: 11px; color: #64748b; display: flex; justify-content: space-between;">
            <span>System Timestamp Verification Date: ${p.verifiedAt ? new Date(p.verifiedAt).toLocaleDateString() : p.seenAt ? `Seen ${new Date(p.seenAt).toLocaleDateString()}` : 'Pending Verification'}</span>
            <span>Educators Lesson Plan Register</span>
          </div>
        </div>
      `;
    });

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${pageTitle}</title>
        <style>
          body { background-color: #f1f5f9; padding: 20px; margin: 0; }
          @media print {
            body { background: transparent; padding: 0; }
            .lesson-plan-card { border: none !important; margin: 0 !important; box-shadow: none !important; }
            .no-print { display: none !important; }
          }
        </style>
      </head>
      <body>
        <div class="no-print" style="max-width: 800px; margin: 0 auto 20px auto; padding: 12px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; font-family: Arial, sans-serif;">
          <span style="font-size: 14px; font-weight: 500; color: #334155;">Print Document Generator</span>
          <button onclick="window.print()" style="padding: 8px 16px; background: #0f172a; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 13px; font-weight:600;">
            Accept & Print / Save PDF
          </button>
        </div>
        <div style="max-width: 800px; margin: 0 auto;">
          ${contentStr}
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
  };

  // Excel Export Logic: Generates a neatly formatted CSV that Excel imports perfectly
  const handleExportToExcel = () => {
    // Generate CSV content
    const headers = [
      'Lesson Plan ID',
      'Teacher Name',
      'Teacher Email',
      'Lesson Title',
      'Class Name',
      'Subject',
      'Execution Date',
      'Duration',
      'Status',
      'Seen Date',
      'Verified Date',
      'Objectives',
      'Evaluation Notes'
    ];

    const rows = filteredPlans.map((p) => [
      p.id,
      p.teacherName,
      p.teacherEmail,
      p.title,
      p.className,
      p.subject,
      p.date,
      p.duration,
      p.status,
      p.seenAt ? new Date(p.seenAt).toLocaleDateString() : '',
      p.verifiedAt ? new Date(p.verifiedAt).toLocaleDateString() : '',
      p.objectives.replace(/"/g, '""'), // Escape double quotes for CSV
      (p.notes || '').replace(/"/g, '""')
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' + // UTF-8 byte order mark for Excel
      [headers.join(','), ...rows.map((r) => r.map((val) => `"${val}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'lesson_plans_register_export.csv');
    document.body.appendChild(link); // Required for FF
    link.click();
    document.body.removeChild(link);
  };

  const handleOpenHistory = (plan: LessonPlan) => {
    setHistoryPlan(plan);
    setIsHistoryModalOpen(true);
  };

  return (
    <div className="space-y-4">
      {/* Search and Filters Strip */}
      <div className="bg-slate-900 border text-slate-100 border-slate-800 p-4 rounded shadow-md">
        <div className="flex flex-col gap-3">
          {/* Main search and action row */}
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-400">Academic Lesson Plan Register</h2>

            {/* Quick Export tools */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                id="export_excel_btn"
                onClick={handleExportToExcel}
                disabled={filteredPlans.length === 0}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-800 disabled:text-slate-600 text-white border border-transparent rounded text-xs font-bold cursor-pointer transition-all active:scale-[0.98] shadow-xs"
                title="Export Filtered Register data to Excel CSV"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" />
                <span>Export Excel</span>
              </button>

              <button
                id="export_pdf_btn"
                onClick={() => handlePrint()}
                disabled={filteredPlans.length === 0}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 disabled:bg-slate-800 disabled:text-slate-600 text-white border border-transparent rounded text-xs font-bold cursor-pointer transition-all active:scale-[0.98] shadow-xs"
                title="Print or Save Filtered List to PDF"
              >
                <Printer className="w-3.5 h-3.5 shrink-0" />
                <span>Print Register (PDF)</span>
              </button>

              {(filters.className || filters.subject || filters.date || filters.status !== 'All') && (
                <button
                  id="reset_filters_btn"
                  onClick={handleResetFilters}
                  className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-705 rounded text-xs font-semibold cursor-pointer transition-all"
                >
                  <RotateCcw className="w-3 h-3 shrink-0" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>

          {/* Core filters panel */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-3 border-t border-slate-800">
            {/* Subject selector */}
            <div>
              <label htmlFor="subject_select" className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                Subject
              </label>
              <div className="relative">
                <BookOpen className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
                <select
                  id="subject_select"
                  value={filters.subject}
                  onChange={(e) => setFilters((prev) => ({ ...prev, subject: e.target.value }))}
                  className="w-full pl-7.5 pr-6 py-1.5 bg-slate-950 border border-slate-800 rounded text-xs font-semibold text-slate-200 focus:outline-none focus:border-indigo-500 transition-all appearance-none cursor-pointer"
                >
                  <option value="">All Subjects</option>
                  {subjects.map((subj) => (
                    <option key={subj} value={subj}>{subj}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
              </div>
            </div>

            {/* Class selector */}
            <div>
              <label htmlFor="class_select" className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                Class
              </label>
              <div className="relative">
                <Layers className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
                <select
                  id="class_select"
                  value={filters.className}
                  onChange={(e) => setFilters((prev) => ({ ...prev, className: e.target.value }))}
                  className="w-full pl-7.5 pr-6 py-1.5 bg-slate-950 border border-slate-800 rounded text-xs font-semibold text-slate-200 focus:outline-none focus:border-indigo-500 transition-all appearance-none cursor-pointer"
                >
                  <option value="">All Classes</option>
                  {classes.map((cls) => (
                    <option key={cls} value={cls}>{cls}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
              </div>
            </div>

            {/* Target Date finder */}
            <div>
              <label htmlFor="date_filter" className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                Execution Date
              </label>
              <div className="relative">
                <Calendar className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
                <input
                  id="date_filter"
                  type="date"
                  value={filters.date}
                  onChange={(e) => setFilters((prev) => ({ ...prev, date: e.target.value }))}
                  className="w-full pl-7.5 pr-2 py-1 bg-slate-950 border border-slate-800 rounded text-xs font-semibold text-slate-200 focus:outline-none focus:border-indigo-500 transition-all cursor-pointer"
                />
              </div>
            </div>

            {/* Verification Status selector */}
            <div>
              <label htmlFor="status_filter" className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                Verification Status
              </label>
              <div className="relative">
                <CheckCircle className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
                <select
                  id="status_filter"
                  value={filters.status}
                  onChange={(e) => handleStatusFilterChange(e.target.value)}
                  className="w-full pl-7.5 pr-6 py-1.5 bg-slate-950 border border-slate-800 rounded text-xs font-semibold text-slate-200 focus:outline-none focus:border-indigo-500 transition-all appearance-none cursor-pointer"
                >
                  <option value="All">All statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Seen">Seen</option>
                  <option value="Verified">Verified</option>
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lesson Plans Active List */}
      <div className="w-full space-y-3">
        <div className="flex justify-between items-center px-1">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Registered Lesson Plans ({filteredPlans.length} records)
          </h3>
          <span className="text-[10px] font-mono text-slate-500 font-bold uppercase tracking-widest">Principal Panel</span>
        </div>

        {filteredPlans.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded p-12 text-center shadow-md">
            <div className="h-10 w-10 bg-slate-950 flex items-center justify-center mx-auto mb-3 rounded border border-slate-800">
              <Search className="w-5 h-5 text-slate-500" />
            </div>
            <p className="text-slate-100 text-sm font-bold">No lesson plans found</p>
            <p className="text-slate-400 text-xs mt-1 max-w-sm mx-auto leading-relaxed">
              Adjust or clear your navigation search queries and subject filters above to show registered entries.
            </p>
            <button
              id="reset_empty_filters_btn"
              onClick={handleResetFilters}
              className="mt-4 px-3 py-1.5 bg-slate-800 hover:bg-slate-750 text-white rounded text-xs font-bold cursor-pointer transition-all border border-slate-700"
            >
              Reset Search Filters
            </button>
          </div>
        ) : (
          <div className="bg-slate-900 border border-slate-800 rounded shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-950 border-b border-slate-850 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="py-3 px-4 font-black">Class & Subject</th>
                    <th className="py-3 px-4 font-black">Lesson Title</th>
                    <th className="py-3 px-4 font-black">Date</th>
                    <th className="py-3 px-4 font-black">Status</th>
                    <th className="py-3 px-4 text-right font-black">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/85">
                  {filteredPlans.map((plan) => {
                    const isSelected = selectedPlan?.id === plan.id;
                    return (
                      <tr
                        key={plan.id}
                        id={`plan-card-${plan.id}`}
                        onClick={() => setSelectedPlan(plan)}
                        className={`transition-all cursor-pointer hover:bg-slate-800/40 text-xs ${
                          isSelected ? 'bg-indigo-950/40 text-slate-100 border-l-2 border-l-indigo-500' : 'text-slate-300'
                        }`}
                      >
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="flex flex-col gap-1 items-start">
                            <span className="font-mono text-[9px] uppercase font-extrabold text-slate-300 bg-slate-955 border border-slate-800 px-1.5 py-0.5 rounded">
                              {plan.className}
                            </span>
                            <span className="text-[10px] font-bold text-indigo-400 bg-indigo-950/50 px-1.5 py-0.5 rounded border border-indigo-900/60">
                              {plan.subject}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-100 line-clamp-2 max-w-xs sm:max-w-md">
                            {plan.title}
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-slate-300">
                          <div className="flex items-center gap-1.5 font-mono">
                            <Calendar className="w-3.5 h-3.5 text-slate-500" />
                            <span className="font-bold text-slate-200">{plan.date}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          {plan.status === 'Verified' ? (
                            <span className="bg-emerald-950/45 border border-emerald-900/60 text-emerald-400 text-[9px] font-mono tracking-wide font-extrabold px-2 py-0.5 rounded inline-flex items-center gap-1 uppercase">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                              Verified
                            </span>
                          ) : plan.status === 'Seen' ? (
                            <span className="bg-indigo-950/45 border border-indigo-900/60 text-indigo-400 text-[9px] font-mono tracking-wide font-extrabold px-2 py-0.5 rounded inline-flex items-center gap-1 uppercase">
                              <span className="h-1.5 w-1.5 rounded-full bg-indigo-550"></span>
                              Seen
                            </span>
                          ) : (
                            <span className="bg-slate-950 border border-slate-800 text-slate-400 text-[9px] font-mono tracking-wide font-extrabold px-2 py-0.5 rounded inline-flex items-center gap-1 uppercase">
                              <span className="h-1.5 w-1.5 rounded-full bg-slate-500"></span>
                              Pending
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1.5">
                            {plan.status === 'Pending' && (
                              <button
                                id={`quick-seen-${plan.id}`}
                                onClick={() => handleMarkAsSeen(plan.id)}
                                className="flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-750 border border-slate-700 rounded text-[9px] font-extrabold text-slate-200 uppercase cursor-pointer transition-colors animate-none"
                                title="Instant confirm you have Seen this draft"
                              >
                                <Eye className="w-3 h-3 text-slate-400" />
                                <span>Mark Seen</span>
                              </button>
                            )}
                            
                            {plan.status !== 'Verified' && (
                              <button
                                id={`quick-verify-${plan.id}`}
                                onClick={() => openVerifyModal(plan)}
                                className="flex items-center gap-1 px-2.5 py-1 bg-indigo-650 hover:bg-indigo-700 text-white rounded text-[9px] font-extrabold uppercase cursor-pointer shadow-xs transition-colors"
                                title="Verify with Evaluation and feedback"
                              >
                                <Check className="w-3 h-3" />
                                <span>Verify Plan</span>
                              </button>
                            )}

                            <button
                              id={`quick-history-${plan.id}`}
                              onClick={() => handleOpenHistory(plan)}
                              className="flex items-center justify-center p-1.5 bg-slate-805 hover:bg-slate-750 text-slate-400 hover:text-slate-200 border border-slate-700 rounded cursor-pointer transition-colors"
                              title="View Complete Register Log"
                            >
                              <History className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* DETAILED VIEWING / LESSON PLAN MODAL */}
      {selectedPlan && (
        <div className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs flex items-center justify-center p-4 z-40 animate-in fade-in duration-100 text-slate-100">
          <div className="bg-slate-900 rounded border border-slate-800 shadow-md max-w-2xl w-full overflow-hidden animate-in zoom-in-95 duration-100 text-slate-100 flex flex-col max-h-[85vh]">
            <div className="bg-slate-955 p-4 text-white flex justify-between items-center border-b border-slate-850 shrink-0">
              <div>
                <div className="flex items-center gap-1.5 mb-0.5 text-xs">
                  <span className="px-1.5 py-0.5 bg-indigo-600 text-white font-mono text-[9px] font-black rounded uppercase">
                    {selectedPlan.className}
                  </span>
                  <span className="text-[11px] font-mono font-bold text-indigo-400 bg-indigo-950/30 px-1 py-0.5 rounded">
                    {selectedPlan.subject}
                  </span>
                </div>
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-300">Full Lesson Plan Structure</h4>
              </div>
              <button
                id="close_selected_plan_modal"
                onClick={() => setSelectedPlan(null)}
                className="p-1 px-3 bg-slate-800 hover:bg-slate-750 text-indigo-200 hover:text-white rounded text-[10px] font-bold uppercase transition cursor-pointer border border-slate-700"
              >
                Close
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto font-sans">
              {/* Header Title & Print */}
              <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
                <h3 className="text-sm font-black text-slate-100 tracking-tight leading-snug">
                  {selectedPlan.title}
                </h3>
                <button
                  id="print_detail_btn"
                  onClick={() => handlePrint(selectedPlan)}
                  className="p-1.5 px-2 bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-300 hover:text-white rounded cursor-pointer transition-all flex items-center gap-1"
                  title="Print Single Lesson Plan"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-black uppercase tracking-wide">Print</span>
                </button>
              </div>

              {/* Status and dates information display */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 bg-slate-955 p-3.5 rounded border border-slate-850 text-xs text-slate-350">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-bold uppercase text-[9px] tracking-wider">Teacher:</span>
                  <span className="text-slate-200 font-bold">{selectedPlan.teacherName}</span>
                </div>
                {selectedPlan.teacherEmail && selectedPlan.teacherEmail !== 'admin@y.com' && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 font-bold uppercase text-[9px] tracking-wider font-sans">Email:</span>
                    <span className="text-slate-300 font-bold break-all">{selectedPlan.teacherEmail}</span>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-bold uppercase text-[9px] tracking-wider">Scheduled Date:</span>
                  <span className="text-slate-200 font-mono font-bold">{selectedPlan.date}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-bold uppercase text-[9px] tracking-wider">Duration:</span>
                  <span className="text-slate-200 font-bold">{selectedPlan.duration || 'N/A'}</span>
                </div>
                <div className="flex justify-between items-center sm:col-span-2 border-t border-slate-800/60 pt-2 border-dashed">
                  <span className="text-slate-500 font-bold uppercase text-[9px] tracking-wider">Verification Status:</span>
                  <span>
                    {selectedPlan.status === 'Verified' ? (
                      <strong className="text-emerald-400 font-black font-mono text-[9px] uppercase bg-emerald-950 px-2 py-0.5 rounded border border-emerald-900/60">VERIFIED</strong>
                    ) : selectedPlan.status === 'Seen' ? (
                      <strong className="text-indigo-400 font-black font-mono text-[9px] uppercase bg-indigo-950 px-2 py-0.5 rounded border border-indigo-900 text-indigo-400">SEEN</strong>
                    ) : (
                      <strong className="text-amber-400 font-black font-mono text-[9px] uppercase bg-amber-955/40 px-2 py-0.5 rounded border border-amber-900/60">PENDING</strong>
                    )}
                  </span>
                </div>
              </div>

              {/* Fields */}
              <div className="space-y-4 font-semibold text-slate-100">
                <div>
                  <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
                    1. Learning Objectives
                  </h5>
                  <div className="text-xs text-slate-305 bg-slate-950 p-2.5 rounded border border-slate-850 leading-relaxed whitespace-pre-wrap font-medium">
                    {selectedPlan.objectives}
                  </div>
                </div>

                <div>
                  <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
                    2. Content & Activities Description
                  </h5>
                  <div className="text-xs text-slate-305 bg-slate-955 p-2.5 rounded border border-slate-850 leading-relaxed whitespace-pre-wrap font-medium">
                    {selectedPlan.contentDescription}
                  </div>
                </div>

                <div>
                  <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
                    3. Student Assessment Method
                  </h5>
                  <div className="text-xs text-slate-305 bg-slate-955 p-2.5 rounded border border-slate-850 leading-relaxed whitespace-pre-wrap font-medium">
                    {selectedPlan.assessment}
                  </div>
                </div>

                <div>
                  <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
                    4. Resources & Materials
                  </h5>
                  <div className="text-xs text-slate-305 bg-slate-955 p-2.5 rounded border border-slate-850 leading-relaxed whitespace-pre-wrap font-medium">
                    {selectedPlan.resourcesNeeded}
                  </div>
                </div>

                {/* Attachments Section */}
                {selectedPlan.attachments && selectedPlan.attachments.length > 0 && (
                  <div>
                    <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                      <Paperclip className="w-3.5 h-3.5" />
                      Attachments ({selectedPlan.attachments.length})
                    </h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {selectedPlan.attachments.map((file) => (
                        <a
                          key={file.id}
                          href={file.dataUrl}
                          download={file.name}
                          className="flex items-center justify-between p-2 rounded bg-slate-950 border border-slate-850 hover:bg-slate-800 text-xs text-slate-300 font-bold transition cursor-pointer text-slate-300"
                          title="Download teacher attachment"
                        >
                          <span className="truncate font-sans text-xs">{file.name}</span>
                          <span className="font-mono text-[9px] text-orange-400 shrink-0 font-bold ml-2">
                            {(file.size / 1024).toFixed(1)} KB
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Principal Feedback display */}
                {selectedPlan.notes && (
                  <div className="bg-amber-955/20 p-3 rounded border border-amber-900/60">
                    <h5 className="text-[10px] font-black text-amber-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5 text-amber-600" />
                      Principal Evaluation Notes
                    </h5>
                    <p className="text-xs text-amber-200 italic font-bold leading-relaxed">
                      "{selectedPlan.notes}"
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons inside Modal Footer */}
            <div className="p-4 bg-slate-950 border-t border-slate-850 flex flex-col sm:flex-row gap-2 shrink-0">
              <button
                id="insp_view_history_btn"
                onClick={() => handleOpenHistory(selectedPlan)}
                className="flex-1 text-slate-300 hover:text-slate-100 bg-slate-800 hover:bg-slate-750 border border-slate-700 font-bold text-[10px] py-2 px-3 rounded transition cursor-pointer flex items-center justify-center gap-1 font-mono uppercase tracking-wide"
              >
                <History className="w-3.5 h-3.5 text-slate-500" />
                View Register Log
              </button>

              {selectedPlan.status === 'Pending' && (
                <button
                  id="insp_mark_seen_btn"
                  onClick={() => handleMarkAsSeen(selectedPlan.id)}
                  className="flex-1 bg-slate-800 hover:bg-slate-750 text-slate-200 hover:text-white border border-slate-700 font-black text-[10px] py-2 px-3 rounded transition cursor-pointer flex items-center justify-center gap-1 uppercase tracking-wide"
                >
                  <Eye className="w-3.5 h-3.5 text-slate-400" />
                  Mark Seen
                </button>
              )}

              {selectedPlan.status !== 'Verified' ? (
                <button
                  id="insp_verify_btn"
                  onClick={() => openVerifyModal(selectedPlan)}
                  className="flex-1 bg-indigo-650 hover:bg-indigo-700 text-white font-black text-[10px] py-2 px-3 rounded transition cursor-pointer flex items-center justify-center gap-1 uppercase tracking-wide shadow-xs border border-transparent"
                >
                  <CheckCircle className="w-3.5 h-3.5" />
                  Verify & Evaluate
                </button>
              ) : (
                <div className="flex-1 text-center py-2 bg-emerald-950/45 text-emerald-400 text-[10px] font-black rounded border border-emerald-900/60 flex items-center justify-center gap-1 uppercase tracking-wider">
                  <Check className="w-4 h-4 text-green-500" />
                  Verified Record
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* VERIFY / EVALUATE FEEDBACK MODAL */}
      {isVerifyModalOpen && selectedPlan && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded shadow-lg border border-slate-800 max-w-md w-full overflow-hidden animate-in fade-in-50 zoom-in-95 duration-150 text-slate-100">
            <div className="bg-slate-950 p-4 text-white flex justify-between items-center border-b border-slate-850 font-sans">
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-100">Verify Lesson Plan</h4>
                <p className="text-indigo-400 text-[9px] uppercase font-mono tracking-widest mt-0.5">Evaluation for: {selectedPlan.title}</p>
              </div>
              <button
                id="close_verify_modal_btn"
                onClick={() => setIsVerifyModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white rounded transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3.5 text-slate-100 font-sans">
              <div>
                <label htmlFor="feedback_textarea" className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">
                  Principal Evaluation & Feedback Notes
                </label>
                <textarea
                  id="feedback_textarea"
                  rows={4}
                  placeholder="Approved. Objectives are clear, interactive student assessment plans are properly aligned. Ensure materials are ready."
                  value={feedbackNotes}
                  onChange={(e) => setFeedbackNotes(e.target.value)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded text-slate-100 placeholder:text-slate-650 text-xs focus:outline-none focus:border-indigo-500 focus:bg-slate-955 transition-all resize-none font-medium"
                />
                <p className="text-[10px] text-slate-500 mt-1 leading-relaxed font-semibold">
                  These feedback notes will be immediately visible on the teacher's console when they review their status.
                </p>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  id="cancel_verification_btn"
                  onClick={() => setIsVerifyModalOpen(false)}
                  className="flex-1 border border-slate-700 bg-slate-850 hover:bg-slate-800 text-slate-300 font-bold text-xs py-2 rounded cursor-pointer transition-all uppercase tracking-wide"
                >
                  Go Back
                </button>
                <button
                  id="submit_verification_btn"
                  onClick={handleSubmitVerification}
                  className="flex-1 bg-indigo-650 hover:bg-indigo-700 text-white font-bold text-xs py-2 rounded cursor-pointer transition-all shadow-xs uppercase tracking-wide"
                >
                  Verify Plan & Authorize
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VERIFICATION HISTORY LOG MODAL */}
      {isHistoryModalOpen && historyPlan && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded shadow-md border border-slate-800 max-w-lg w-full overflow-hidden animate-in fade-in-50 zoom-in-95 duration-150 text-slate-100 font-sans">
            <div className="bg-slate-955 p-4 text-white flex justify-between items-center border-b border-slate-850">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-white font-sans">Verification History Log</h4>
                <p className="text-slate-400 text-[9px] uppercase font-mono tracking-widest mt-0.5">Timeline for: {historyPlan.title}</p>
              </div>
              <button
                id="close_history_modal_btn"
                onClick={() => setIsHistoryModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white rounded transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 max-h-[380px] overflow-y-auto space-y-3.5 text-slate-100">
              {historyPlan.history && historyPlan.history.length > 0 ? (
                <div className="relative border-l border-slate-800 pl-4 space-y-4 ml-1.5 font-medium">
                  {historyPlan.history.map((log) => (
                    <div key={log.id} className="relative">
                      {/* Left timeline dot */}
                      <span className="absolute -left-[20.5px] top-1 h-3 w-3 rounded-full border-2 border-slate-900 bg-indigo-500 ring-2 ring-indigo-950/40"></span>

                      <div className="text-xs">
                        <div className="flex items-center gap-1.5">
                          <span className="font-extrabold text-slate-100">
                            {log.action}
                          </span>
                          <span className="text-[9px] uppercase font-mono font-black px-1.5 py-0.5 rounded bg-slate-950 text-slate-300 border border-slate-800">
                            {log.userRole}
                          </span>
                        </div>
                        <p className="text-[9px] text-slate-400 font-mono mt-0.5">
                          {new Date(log.timestamp).toLocaleString()}
                        </p>
                        {log.notes && (
                          <div className="mt-1 p-2 bg-slate-950 rounded text-xs text-slate-205 border border-slate-850 italic font-medium leading-relaxed">
                            "{log.notes}"
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 text-center py-6">
                  No explicit timeline logs recorded yet for this item.
                </p>
              )}

              <div className="pt-2">
                <button
                  id="close_history_bottom_btn"
                  onClick={() => setIsHistoryModalOpen(false)}
                  className="w-full bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold text-xs py-2 rounded cursor-pointer transition-all uppercase tracking-wide border border-slate-700"
                >
                  Close Register History
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
