export interface Attachment {
  id: string;
  name: string;
  type: string;
  size: number;
  dataUrl: string; // Base64 data for persistent offline storage
}

export interface VerificationHistory {
  id: string;
  action: 'Created' | 'Edited' | 'Seen' | 'Verified' | 'Archived' | 'Restored' | 'Duplicated';
  userRole: 'Principal' | 'Teacher';
  timestamp: string;
  notes?: string;
}

export interface LessonPlan {
  id: string;
  teacherName: string;
  teacherEmail: string;
  title: string;
  subject: string;
  className: string;
  date: string; // YYYY-MM-DD
  duration: string; // e.g. "60 minutes"
  objectives: string;
  contentDescription: string;
  assessment: string;
  resourcesNeeded: string;
  status: 'Pending' | 'Seen' | 'Verified';
  seenAt?: string;
  verifiedAt?: string;
  notes?: string; // Principal feedback
  archived: boolean;
  attachments: Attachment[];
  history: VerificationHistory[];
}

export interface FilterState {
  search: string;
  className: string;
  subject: string;
  date: string;
  status: string; // 'All' | 'Pending' | 'Seen' | 'Verified' | 'Archived'
}
