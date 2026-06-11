import React, { useState, useRef } from 'react';
import { LessonPlan, Attachment, VerificationHistory } from '../types';
import {
  Plus,
  Edit2,
  Trash2,
  Copy,
  Archive,
  RotateCcw,
  Upload,
  BookOpen,
  Layers,
  Calendar,
  Clock,
  ChevronDown,
  User,
  Paperclip,
  CheckCircle,
  Eye,
  Settings,
  X,
  FileText,
  Bookmark,
  Sparkles
} from 'lucide-react';

interface TeacherViewProps {
  lessonPlans: LessonPlan[];
  onUpdatePlans: (plans: LessonPlan[]) => void;
  subjects: string[];
  classes: string[];
  onUpdateSubjects: (subj: string[]) => void;
  onUpdateClasses: (cls: string[]) => void;
  teacherEmail: string;
  teacherName: string;
}

export default function TeacherView({
  lessonPlans,
  onUpdatePlans,
  subjects,
  classes,
  onUpdateSubjects,
  onUpdateClasses,
  teacherEmail,
  teacherName
}: TeacherViewProps) {
  // List management states
  const [showArchived, setShowArchived] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);

  // Form Field States
  const [title, setTitle] = useState('');
  const [selectedSubject, setSelectedSubject] = useState(subjects[0] || '');
  const [selectedClass, setSelectedClass] = useState(classes[0] || '');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [duration, setDuration] = useState('45 mins');
  const [objectives, setObjectives] = useState('');
  const [contentDescription, setContentDescription] = useState('');
  const [assessment, setAssessment] = useState('');
  const [resourcesNeeded, setResourcesNeeded] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);

  // Category Configuration States
  const [isClassManagerOpen, setIsClassManagerOpen] = useState(false);
  const [isSubjectManagerOpen, setIsSubjectManagerOpen] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [newSubjName, setNewSubjName] = useState('');

  // Drag and drop attachment helper states
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filter plans created by this teacher
  const teacherPlans = lessonPlans.filter((p) => p.teacherEmail === teacherEmail);
  const visiblePlans = teacherPlans.filter((p) => p.archived === showArchived);

  // Open form for Create State
  const openCreateForm = () => {
    setEditingPlanId(null);
    setTitle('');
    setSelectedSubject(subjects[0] || '');
    setSelectedClass(classes[0] || '');
    setDate(new Date().toISOString().split('T')[0]);
    setDuration('45 mins');
    setObjectives('');
    setContentDescription('');
    setAssessment('');
    setResourcesNeeded('');
    setAttachments([]);
    setIsFormOpen(true);
  };

  // Open form for Edit State
  const openEditForm = (plan: LessonPlan) => {
    setEditingPlanId(plan.id);
    setTitle(plan.title);
    setSelectedSubject(plan.subject);
    setSelectedClass(plan.className);
    setDate(plan.date);
    setDuration(plan.duration);
    setObjectives(plan.objectives);
    setContentDescription(plan.contentDescription);
    setAssessment(plan.assessment);
    setResourcesNeeded(plan.resourcesNeeded);
    setAttachments(plan.attachments || []);
    setIsFormOpen(true);
  };

  // Delete Action
  const handleDeletePlan = (planId: string) => {
    if (confirm('Are you sure you want to permanently delete this lesson plan? This register revision cannot be undone.')) {
      onUpdatePlans(lessonPlans.filter((p) => p.id !== planId));
    }
  };

  // Duplicate Action
  const handleDuplicatePlan = (plan: LessonPlan) => {
    const timestamp = new Date().toISOString();
    const duplicated: LessonPlan = {
      ...plan,
      id: 'plan-' + Math.random().toString(36).substr(2, 9),
      title: `${plan.title} (Duplicate)`,
      status: 'Pending',
      seenAt: undefined,
      verifiedAt: undefined,
      notes: undefined,
      archived: false,
      history: [
        {
          id: 'h-' + Math.random().toString(36).substr(2, 9),
          action: 'Created',
          userRole: 'Teacher',
          timestamp,
          notes: `Duplicated from standard plan '${plan.title}'`
        }
      ]
    };

    onUpdatePlans([duplicated, ...lessonPlans]);
  };

  // Archive / Restore Action
  const handleToggleArchive = (planId: string, archive: boolean) => {
    const updated = lessonPlans.map((p) => {
      if (p.id === planId) {
        const actionType = archive ? ('Archived' as const) : ('Restored' as const);
        const logItem: VerificationHistory = {
          id: 'h-' + Math.random().toString(36).substr(2, 9),
          action: actionType,
          userRole: 'Teacher',
          timestamp: new Date().toISOString()
        };
        return {
          ...p,
          archived: archive,
          history: [...p.history, logItem]
        };
      }
      return p;
    });
    onUpdatePlans(updated);
  };

  // Drag & drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const processFiles = (files: FileList) => {
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const newAttachment: Attachment = {
          id: 'attach-' + Math.random().toString(36).substr(2, 9),
          name: file.name,
          type: file.type || 'application/octet-stream',
          size: file.size,
          dataUrl: reader.result as string
        };
        setAttachments((prev) => [...prev, newAttachment]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
    }
  };

  const removeAttachment = (attachmentId: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== attachmentId));
  };

  // Manage classes and subjects lists
  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (newClassName.trim() && !classes.includes(newClassName.trim())) {
      const updated = [...classes, newClassName.trim()];
      onUpdateClasses(updated);
      setSelectedClass(newClassName.trim());
      setNewClassName('');
      setIsClassManagerOpen(false);
    }
  };

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSubjName.trim() && !subjects.includes(newSubjName.trim())) {
      const updated = [...subjects, newSubjName.trim()];
      onUpdateSubjects(updated);
      setSelectedSubject(newSubjName.trim());
      setNewSubjName('');
      setIsSubjectManagerOpen(false);
    }
  };

  // Submit complete Plan form
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) return;

    const timestamp = new Date().toISOString();

    if (editingPlanId) {
      // Edit record
      const updated = lessonPlans.map((p) => {
        if (p.id === editingPlanId) {
          const isPlanUpdated =
            p.title !== title ||
            p.subject !== selectedSubject ||
            p.className !== selectedClass ||
            p.date !== date ||
            p.duration !== duration ||
            p.objectives !== objectives ||
            p.contentDescription !== contentDescription ||
            p.assessment !== assessment ||
            p.resourcesNeeded !== resourcesNeeded ||
            JSON.stringify(p.attachments) !== JSON.stringify(attachments);

          let newHistory = p.history;
          if (isPlanUpdated) {
            newHistory = [
              ...p.history,
              {
                id: 'h-' + Math.random().toString(36).substr(2, 9),
                action: 'Edited',
                userRole: 'Teacher',
                timestamp
              }
            ];
          }

          return {
            ...p,
            title,
            subject: selectedSubject,
            className: selectedClass,
            date,
            duration,
            objectives,
            contentDescription,
            assessment,
            resourcesNeeded,
            attachments,
            status: isPlanUpdated ? ('Pending' as const) : p.status, // Go back to pending if changed
            history: newHistory
          };
        }
        return p;
      });
      onUpdatePlans(updated);
    } else {
      // Create fresh plan
      const newPlan: LessonPlan = {
        id: 'plan-' + Math.random().toString(36).substr(2, 9),
        teacherName,
        teacherEmail,
        title,
        subject: selectedSubject || subjects[0] || 'General Elective',
        className: selectedClass || classes[0] || 'Grade A',
        date,
        duration,
        objectives,
        contentDescription,
        assessment,
        resourcesNeeded,
        status: 'Pending',
        archived: false,
        attachments,
        history: [
          {
            id: 'h-' + Math.random().toString(36).substr(2, 9),
            action: 'Created',
            userRole: 'Teacher',
            timestamp
          }
        ]
      };
      onUpdatePlans([newPlan, ...lessonPlans]);
    }

    setIsFormOpen(false);
    setEditingPlanId(null);
  };

  return (
    <div className="space-y-4">
      {/* Upper toolbar banner */}
      <div className="bg-white border text-slate-900 border-slate-350 shadow-xs px-4 py-3.5 flex flex-col md:flex-row items-start md:items-center justify-between gap-3.5 rounded">
        <div>
          <div className="flex items-center gap-1.5">
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-900">Teacher Workspace</h2>
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-wide">Session Active</span>
          </div>
     
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          {/* Create Button */}
          <button
            id="create_plan_btn"
            onClick={openCreateForm}
            className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded cursor-pointer transition uppercase tracking-wide border border-transparent shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span>Lesson Plan</span>
          </button>

          {/* Toggle Archive */}
          <button
            id="toggle_archive_btn"
            onClick={() => setShowArchived(!showArchived)}
            className={`px-3 py-1.5 rounded border font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5 uppercase tracking-wide ${
              showArchived
                ? 'bg-amber-500/10 border-amber-305 text-amber-800 hover:bg-amber-500/15'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Archive className="w-3.5 h-3.5 shrink-0" />
            <span>{showArchived ? 'View Active' : 'Archived'}</span>
          </button>
        </div>
      </div>

      {isFormOpen ? (
        /* CREATION / EDITING FORM SECTION */
        <div id="lesson_plan_form_container" className="bg-white rounded border border-slate-350 shadow-xs overflow-visible animate-in slide-in-from-bottom-2 duration-200">
          <div className="bg-indigo-950 p-4 text-white flex justify-between items-center border-b border-indigo-900">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                {editingPlanId ? 'Modify Lesson Plan Draft' : 'Draft New Lesson Plan'}
              </h3>
              <p className="text-indigo-200 text-[10px] uppercase font-mono tracking-widest mt-0.5">
                Outline detailed objectives and assessment plans
              </p>
            </div>
            <button
              id="close_form_btn"
              onClick={() => setIsFormOpen(false)}
              className="p-1 px-2 text-indigo-300 hover:text-white rounded transition cursor-pointer text-[10px] font-bold uppercase"
            >
              Close
            </button>
          </div>

          <form onSubmit={handleFormSubmit} className="p-4 md:p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
              {/* Plan Title */}
              <div className="md:col-span-8">
                <label htmlFor="form_title" className="block text-[10px] font-black text-slate-700 uppercase tracking-wider mb-1">
                  Lesson Plan Title <span className="text-red-500">*</span>
                </label>
                <input
                  id="form_title"
                  type="text"
                  required
                  placeholder="e.g. Chemical Balancing and Reaction Weights"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded text-slate-950 placeholder:text-slate-400 text-xs focus:outline-none focus:border-indigo-600 focus:bg-white transition-all font-semibold"
                />
              </div>

              {/* Session Duration */}
              <div className="md:col-span-4">
                <label htmlFor="form_duration" className="block text-[10px] font-black text-slate-700 uppercase tracking-wider mb-1">
                  Session Duration
                </label>
                <div className="relative">
                  <Clock className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <input
                    id="form_duration"
                    type="text"
                    placeholder="e.g. 45 mins"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-300 rounded text-slate-950 placeholder:text-slate-400 text-xs focus:outline-none focus:border-indigo-600 focus:bg-white transition-all font-mono text-xs font-semibold"
                  />
                </div>
              </div>

              {/* Class Selector */}
              <div className="md:col-span-4">
                <div className="flex justify-between items-center mb-1">
                  <label htmlFor="form_class" className="block text-[10px] font-black text-slate-700 uppercase tracking-wider">
                    School Class
                  </label>
                </div>
                <div className="relative min-w-0 font-semibold text-slate-900">
                  <Layers className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                  <select
                    id="form_class"
                    value={selectedClass}
                    onChange={(e) => setSelectedClass(e.target.value)}
                    className="w-full pl-8 pr-10 py-1.5 bg-slate-50 border border-slate-300 rounded text-slate-900 text-xs focus:outline-none focus:border-indigo-600 appearance-none cursor-pointer font-bold animate-none"
                  >
                    {classes.map((cls) => (
                      <option key={cls} value={cls}>{cls}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                </div>
              </div>

              {/* Subject Selector */}
              <div className="md:col-span-4">
                <div className="flex justify-between items-center mb-1">
                  <label htmlFor="form_subject" className="block text-[10px] font-black text-slate-700 uppercase tracking-wider">
                    Subject Field
                  </label>
                </div>
                <div className="relative min-w-0 font-semibold text-slate-900">
                  <BookOpen className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                  <select
                    id="form_subject"
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    className="w-full pl-8 pr-10 py-1.5 bg-slate-50 border border-slate-300 rounded text-slate-900 text-xs focus:outline-none focus:border-indigo-650 appearance-none cursor-pointer font-bold animate-none"
                  >
                    {subjects.map((sub) => (
                      <option key={sub} value={sub}>{sub}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                </div>
              </div>

              {/* target date */}
              <div className="md:col-span-4">
                <label htmlFor="form_date" className="block text-[10px] font-black text-slate-700 uppercase tracking-wider mb-1">
                  Execution Date Schedule
                </label>
                <div className="relative">
                  <Calendar className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                  <input
                    id="form_date"
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-300 rounded text-slate-950 text-xs focus:outline-none focus:border-indigo-650 focus:bg-white transition-all cursor-pointer font-mono font-bold"
                  />
                </div>
              </div>
            </div>

            {/* Core learning details */}
            <div className="space-y-3.5">
              <div>
                <label htmlFor="form_objectives" className="block text-[10px] font-black text-slate-700 uppercase tracking-wider mb-1">
                  1. Learning Objectives
                </label>
                <textarea
                  id="form_objectives"
                  rows={2}
                  required
                  placeholder="Outline the learning goals students are expected to acquire..."
                  value={objectives}
                  onChange={(e) => setObjectives(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-slate-900 placeholder:text-slate-400 text-xs focus:outline-none focus:border-indigo-650 focus:bg-white transition-all resize-none font-medium"
                />
              </div>

              <div>
                <label htmlFor="form_content" className="block text-[10px] font-black text-slate-700 uppercase tracking-wider mb-1">
                  2. Lesson Content, Methods & Step-by-Step Activities
                </label>
                <textarea
                  id="form_content"
                  rows={3}
                  required
                  placeholder="Describe the lesson sequence, methodology, and timing segmentations..."
                  value={contentDescription}
                  onChange={(e) => setContentDescription(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-slate-900 placeholder:text-slate-400 text-xs focus:outline-none focus:border-indigo-655 focus:bg-white transition-all resize-none font-sans font-medium text-xs leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="form_assessment" className="block text-[10px] font-black text-slate-700 uppercase tracking-wider mb-1">
                    3. Student Assessment Method
                  </label>
                  <textarea
                    id="form_assessment"
                    rows={2}
                    placeholder="How will understanding be verified? Exit slips, laboratory files, quizzes..."
                    value={assessment}
                    onChange={(e) => setAssessment(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-slate-900 placeholder:text-slate-400 text-xs focus:outline-none focus:border-indigo-650 focus:bg-white transition-all resize-none font-medium"
                  />
                </div>

                <div>
                  <label htmlFor="form_resources" className="block text-[10px] font-black text-slate-700 uppercase tracking-wider mb-1">
                    4. Instruction Materials & Resources Required
                  </label>
                  <textarea
                    id="form_resources"
                    rows={2}
                    placeholder="Whiteboard markers, textbooks, safety kits, worksheets..."
                    value={resourcesNeeded}
                    onChange={(e) => setResourcesNeeded(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-slate-900 placeholder:text-slate-400 text-xs focus:outline-none focus:border-indigo-650 focus:bg-white transition-all resize-none font-medium"
                  />
                </div>
              </div>
            </div>

            {/* Offline Drag & Drop Attachment uploads */}
            <div>
              <label className="block text-[10px] font-black text-slate-700 uppercase tracking-wider mb-1">
                Auxiliary PDF / Image Worksheets (Offline Attachment Library)
              </label>

              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border border-dashed rounded p-3 text-center cursor-pointer transition-all ${
                  isDragging
                    ? 'border-indigo-600 bg-indigo-50/20'
                    : 'border-slate-300 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-400'
                }`}
              >
                <input
                  type="file"
                  multiple
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Upload className="w-6 h-6 text-slate-400 mx-auto mb-1" />
                <p className="text-xs font-bold text-slate-800">
                  Drag and drop files here, or <span className="text-indigo-650 hover:underline cursor-pointer">browse locally</span>
                </p>
                <p className="text-[10px] text-slate-500 mt-0.5 font-semibold">
                  Supports templates, safety sheets, graphics. Saved securely in local storage.
                </p>
              </div>

              {/* Show attachments currently assigned */}
              {attachments.length > 0 && (
                <div className="mt-2.5 space-y-1">
                  <p className="text-[10px] font-black text-slate-700 uppercase tracking-wider">
                    Attached Files ({attachments.length}):
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {attachments.map((file) => (
                      <div
                        key={file.id}
                        className="flex items-center justify-between p-2 rounded bg-orange-50 border border-orange-200 text-xs text-slate-805"
                      >
                        <div className="flex items-center gap-1.5 truncate">
                          <Paperclip className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                          <span className="truncate font-semibold">{file.name}</span>
                          <span className="text-[10px] text-slate-450 font-mono shrink-0">
                            ({(file.size / 1024).toFixed(0)} KB)
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeAttachment(file.id)}
                          className="text-red-500 hover:text-red-700 font-bold px-1 text-sm cursor-pointer"
                          title="Remove file attachment"
                        >
                          &times;
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Actions Submit bar */}
            <div className="pt-3 border-t border-slate-250 flex gap-2">
              <button
                id="form_cancel_btn"
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="flex-1 border border-slate-350 hover:bg-slate-50 text-slate-750 font-bold text-xs py-2 rounded transition cursor-pointer uppercase tracking-wider text-center"
              >
                Discard Changes
              </button>

              <button
                id="form_submit_btn"
                type="submit"
                className="flex-1 bg-indigo-600 hover:bg-indigo-750 text-white font-bold text-xs py-2 rounded shadow-xs transition cursor-pointer uppercase tracking-wider text-center"
              >
                {editingPlanId ? 'Save Changes' : 'Submit Draft Register'}
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* STANDARD TEACHER LIST LAYOUT */
        <div className="space-y-3">
          <div className="flex justify-between items-center px-1">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-805">
              {showArchived ? 'Archived Offline Register Records' : 'Active Registered Lesson Blueprints'} ({visiblePlans.length})
            </h3>
            <span className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-wide">Teacher Admin Desk</span>
          </div>

          {visiblePlans.length === 0 ? (
            <div className="bg-white border border-slate-300 rounded p-8 text-center shadow-xs">
              <div className="h-10 w-10 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-2">
                <Bookmark className="w-5 h-5 text-slate-450" />
              </div>
              <p className="text-slate-900 text-xs font-bold uppercase tracking-wide">
                {showArchived ? 'No archived lesson plans' : 'Your lesson plan binder is empty'}
              </p>
              <p className="text-slate-500 text-xs mt-1 max-w-sm mx-auto leading-relaxed font-semibold">
                {showArchived
                  ? 'Archiving old plans is a great way to clean up your workspace while keeping records safe.'
                  : 'Get started immediately by drafting your very first beautiful lesson plan register record.'}
              </p>
              {!showArchived && (
                <button
                  id="empty_create_btn"
                  onClick={openCreateForm}
                  className="mt-3 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-750 text-white rounded text-[10px] font-black cursor-pointer transition-all uppercase tracking-wider"
                >
                  Draft First Lesson Plan
                </button>
              )}
            </div>
          ) : (
            <div className="bg-white border border-slate-300 rounded shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-205 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      <th className="py-3 px-4 font-black">Class & Subject</th>
                      <th className="py-3 px-4 font-black">Lesson Title & Details</th>
                      <th className="py-3 px-4 font-black">Date & Duration</th>
                      <th className="py-3 px-4 font-black">Files</th>
                      <th className="py-3 px-4 font-black">Verification Status</th>
                      <th className="py-3 px-4 text-right font-black">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {visiblePlans.map((plan) => (
                      <tr
                        key={plan.id}
                        id={`t-plan-${plan.id}`}
                        className="hover:bg-slate-50/50 transition-colors text-xs text-slate-700"
                      >
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex flex-col gap-1 items-start">
                            <span className="px-1.5 py-0.5 bg-slate-50 border border-slate-300 text-slate-800 font-mono text-[9px] font-bold rounded">
                              {plan.className}
                            </span>
                            <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100">
                              {plan.subject}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 max-w-sm">
                          <div className="flex flex-col gap-1">
                            <span className="font-black text-slate-900 leading-snug">{plan.title}</span>
                            <span className="text-[11px] text-slate-500 line-clamp-1 italic">{plan.objectives}</span>
                            {plan.notes && (
                              <div className="mt-1.5 p-1.5 rounded bg-amber-50 border border-amber-205 text-[11px]">
                                <span className="font-black text-amber-900 uppercase text-[9px] tracking-wider flex items-center gap-1 mb-0.5">
                                  <Sparkles className="w-3 h-3 text-amber-700" /> Evaluation feedback:
                                </span>
                                <span className="text-slate-800 italic">"{plan.notes}"</span>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-slate-650">
                          <div className="flex flex-col gap-1 font-mono text-[11px]">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-slate-400" />
                              <span className="font-bold text-slate-800">{plan.date}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-slate-400" />
                              <span>{plan.duration || '45 mins'}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {plan.attachments && plan.attachments.length > 0 ? (
                            <div className="flex items-center gap-1.5 text-orange-700 font-bold bg-orange-50/50 border border-orange-100 px-2 py-0.5 rounded w-fit" title="Attached resources">
                              <Paperclip className="w-3.5 h-3.5 text-orange-600" />
                              <span className="font-mono text-[10px]">{plan.attachments.length} file(s)</span>
                            </div>
                          ) : (
                            <span className="text-slate-400 text-[11px] font-mono">None</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {plan.status === 'Verified' ? (
                            <span className="bg-emerald-50 border border-emerald-205 text-emerald-800 text-[9px] font-mono font-bold px-2 py-0.5 rounded inline-flex items-center gap-1 uppercase tracking-wider">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                              Verified
                            </span>
                          ) : plan.status === 'Seen' ? (
                            <span className="bg-indigo-50 border border-indigo-200 text-indigo-900 text-[9px] font-mono font-bold px-2 py-0.5 rounded inline-flex items-center gap-1 uppercase tracking-wider">
                              <span className="h-1.5 w-1.5 rounded-full bg-indigo-550"></span>
                              Seen
                            </span>
                          ) : (
                            <span className="bg-slate-100 border border-slate-250 text-slate-705 text-[9px] font-mono font-bold px-2 py-0.5 rounded inline-flex items-center gap-1 uppercase tracking-wider">
                              <span className="h-1.5 w-1.5 rounded-full bg-slate-400"></span>
                              Review Pending
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1 text-slate-905">
                            {/* edit */}
                            <button
                              id={`edit-btn-${plan.id}`}
                              onClick={() => openEditForm(plan)}
                              className="p-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 hover:text-slate-950 rounded cursor-pointer transition-colors"
                              title="Edit plan details"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>

                            {/* duplicate */}
                            <button
                              id={`dup-btn-${plan.id}`}
                              onClick={() => handleDuplicatePlan(plan)}
                              className="p-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 hover:text-slate-955 rounded cursor-pointer transition-colors"
                              title="Duplicate plan"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>

                            {/* archive / restore */}
                            <button
                              id={`archive-btn-${plan.id}`}
                              onClick={() => handleToggleArchive(plan.id, !plan.archived)}
                              className={`p-1.5 border rounded cursor-pointer transition-colors ${
                                plan.archived
                                  ? 'bg-amber-50 border-amber-300 text-amber-900 font-bold'
                                  : 'bg-white hover:bg-slate-100 border-slate-300 text-slate-700 hover:text-slate-950'
                              }`}
                              title={plan.archived ? 'Restore to Active list' : 'Archive plan'}
                            >
                              {plan.archived ? (
                                <RotateCcw className="w-3.5 h-3.5 font-bold" />
                              ) : (
                                <Archive className="w-3.5 h-3.5" />
                              )}
                            </button>

                            {/* permanently delete */}
                            <button
                              id={`del-btn-${plan.id}`}
                              onClick={() => handleDeletePlan(plan.id)}
                              className="p-1.5 bg-white hover:bg-red-50 border border-red-200 text-red-600 hover:text-red-800 rounded cursor-pointer transition-colors"
                              title="Permanently remove plan record"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* CLASS MANAGER MODAL CONTAINER */}
      {isClassManagerOpen && (
        <div className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-100">
          <form onSubmit={handleAddClass} className="bg-white rounded border border-slate-350 shadow-md max-w-sm w-full overflow-hidden animate-in zoom-in-95 duration-100 text-slate-900">
            <div className="bg-indigo-950 p-3 text-white flex justify-between items-center border-b border-indigo-900">
              <span className="text-xs font-black uppercase tracking-wider text-white">Register New Class Room</span>
              <button
                type="button"
                onClick={() => setIsClassManagerOpen(false)}
                className="p-1 hover:bg-indigo-900 rounded text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-3.5">
              <div>
                <label htmlFor="new_class_input" className="block text-[10px] font-black text-slate-705 uppercase tracking-wider mb-1">
                  Class Name Label
                </label>
                <input
                  id="new_class_input"
                  type="text"
                  required
                  placeholder="e.g. Grade 11-Tech"
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded text-slate-900 text-xs focus:outline-none focus:border-indigo-600 font-semibold"
                />
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsClassManagerOpen(false)}
                  className="flex-1 py-1.5 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded font-black text-[10px] uppercase tracking-wider cursor-pointer text-center"
                >
                  Cancel
                </button>
                <button
                  id="save_new_class_btn"
                  type="submit"
                  className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded font-black text-[10px] uppercase tracking-wider cursor-pointer shadow-xs text-center border border-transparent"
                >
                  Add Option
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* SUBJECT MANAGER MODAL CONTAINER */}
      {isSubjectManagerOpen && (
        <div className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-100">
          <form onSubmit={handleAddSubject} className="bg-white rounded border border-slate-350 shadow-md max-w-sm w-full overflow-hidden animate-in zoom-in-95 duration-100 text-slate-900">
            <div className="bg-indigo-950 p-3 text-white flex justify-between items-center border-b border-indigo-900">
              <span className="text-xs font-black uppercase tracking-wider text-white">Register New Subject Topic</span>
              <button
                type="button"
                onClick={() => setIsSubjectManagerOpen(false)}
                className="p-1 hover:bg-indigo-900 rounded text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-3.5">
              <div>
                <label htmlFor="new_subject_input" className="block text-[10px] font-black text-slate-705 uppercase tracking-wider mb-1">
                  Subject Title
                </label>
                <input
                  id="new_subject_input"
                  type="text"
                  required
                  placeholder="e.g. General Biology"
                  value={newSubjName}
                  onChange={(e) => setNewSubjName(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded text-slate-900 text-xs focus:outline-none focus:border-indigo-600 font-semibold"
                />
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsSubjectManagerOpen(false)}
                  className="flex-1 py-1.5 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded font-black text-[10px] uppercase tracking-wider cursor-pointer text-center"
                >
                  Cancel
                </button>
                <button
                  id="save_new_subj_btn"
                  type="submit"
                  className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded font-black text-[10px] uppercase tracking-wider cursor-pointer shadow-xs text-center border border-transparent"
                >
                  Add Option
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
