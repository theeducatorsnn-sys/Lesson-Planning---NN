import { LessonPlan } from '../types';

export const INITIAL_CLASSES = [
  'IX',
  'X',
  'Others'
];

export const INITIAL_SUBJECTS = [
  'Computer'
];

export const INITIAL_LESSON_PLANS: LessonPlan[] = [
  {
    id: 'plan-1',
    teacherName: 'Sarah Jenkins',
    teacherEmail: 'sarah.j@y.com',
    title: 'Introduction to Python Programming',
    subject: 'Computer',
    className: 'IX',
    date: '2026-06-08',
    duration: '45 mins',
    objectives: 'Students will understand variables, simple console input/output of data, write standard syntax structures, and run simple arithmetic exercises in Python.',
    contentDescription: '1. Hello world and dynamic naming syntax introduction (10 mins)\n2. Practice writing basic calculation loops (15 mins)\n3. Exercise sheet solving on conditional control triggers (15 mins)\n4. Interactive recap on board (5 mins)',
    assessment: 'Formative assessment where each student submits a short program calculating simple interest.',
    resourcesNeeded: 'Computers with Python IDE pre-installed, reference handouts, coding guide.',
    status: 'Verified',
    seenAt: '2026-06-05T08:30:00Z',
    verifiedAt: '2026-06-05T09:12:00Z',
    notes: 'Approved. Perfect introduction sequence for secondary students.',
    archived: false,
    attachments: [],
    history: [
      {
        id: 'h-1-1',
        action: 'Created',
        userRole: 'Teacher',
        timestamp: '2026-06-04T14:20:00Z'
      },
      {
        id: 'h-1-2',
        action: 'Seen',
        userRole: 'Principal',
        timestamp: '2026-06-05T08:30:00Z'
      },
      {
        id: 'h-1-3',
        action: 'Verified',
        userRole: 'Principal',
        timestamp: '2026-06-05T09:12:00Z',
        notes: 'Approved. Perfect introduction sequence for secondary students.'
      }
    ]
  },
  {
    id: 'plan-2',
    teacherName: 'Sarah Jenkins',
    teacherEmail: 'sarah.j@y.com',
    title: 'Understanding Binary & Logic Gates',
    subject: 'Computer',
    className: 'X',
    date: '2026-06-09',
    duration: '50 mins',
    objectives: 'Build visual AND, OR, NOT gate layouts, compile corresponding truth tables, and convert simple decimal numbers to binary systems.',
    contentDescription: '1. Introductory digital circuit diagrams on blackboard (15 mins).\n2. Practical logic gate assembly board worksheets (15 mins).\n3. Binary number conversion math drill (15 mins).\n4. Circle Q&A feedback (5 mins).',
    assessment: 'Short 5-question logic gate conversion truth table slip at the end of class.',
    resourcesNeeded: 'Logic helper worksheet diagram templates, colored pens, scratch paper.',
    status: 'Seen',
    seenAt: '2026-06-05T10:00:00Z',
    archived: false,
    attachments: [],
    history: [
      {
        id: 'h-2-1',
        action: 'Created',
        userRole: 'Teacher',
        timestamp: '2026-06-04T15:10:00Z'
      },
      {
        id: 'h-2-2',
        action: 'Seen',
        userRole: 'Principal',
        timestamp: '2026-06-05T10:00:00Z'
      }
    ]
  },
  {
    id: 'plan-3',
    teacherName: 'Marcus Vance',
    teacherEmail: 'marcus.v@y.com',
    title: 'Computer Networks and IP Addressing',
    subject: 'Computer',
    className: 'IX',
    date: '2026-06-10',
    duration: '60 mins',
    objectives: 'Distinguish between LAN and WAN topologies, identify the format of IPv4 addresses, and successfully subnet simple routers.',
    contentDescription: '1. Interactive group network map layout illustration (15 mins).\n2. Direct instructions defining IP components and addresses (20 mins).\n3. Hands-on routing trace activity in simulator (15 mins).\n4. Lab cleanup and wrap-up (10 mins).',
    assessment: 'Create a network diagram connecting 3 mock LAN subnet nodes.',
    resourcesNeeded: 'Network simulation tools, printed LAN worksheets, dry erase boards.',
    status: 'Pending',
    archived: false,
    attachments: [],
    history: [
      {
        id: 'h-3-1',
        action: 'Created',
        userRole: 'Teacher',
        timestamp: '2026-06-05T02:00:00Z'
      }
    ]
  },
  {
    id: 'plan-4',
    teacherName: 'Ellen Wood',
    teacherEmail: 'ellen.w@y.com',
    title: 'Relational Database Queries & SQL',
    subject: 'Computer',
    className: 'X',
    date: '2026-06-11',
    duration: '50 mins',
    objectives: 'Define primary and foreign database keys. Construct SELECT, INSERT, and UPDATE queries to fetch and modify datasets.',
    contentDescription: '1. Direct instruction with visual relation tables (15 mins).\n2. Practice writing interactive SQL strings inside local prompt containers (20 mins).\n3. Self-paced select syntax sheet challenge (10 mins).\n4. Quick review of exit tickets (5 mins).',
    assessment: 'Complete 3 database queries requesting combined fields with specific constraints.',
    resourcesNeeded: 'Chalkboard, interactive database workspace sheets.',
    status: 'Pending',
    archived: false,
    attachments: [],
    history: [
      {
        id: 'h-4-1',
        action: 'Created',
        userRole: 'Teacher',
        timestamp: '2026-06-05T04:45:00Z'
      }
    ]
  },
  {
    id: 'plan-5',
    teacherName: 'Marcus Vance',
    teacherEmail: 'marcus.v@y.com',
    title: 'Introduction to HTML & Web Pages',
    subject: 'Computer',
    className: 'Others',
    date: '2026-05-28',
    duration: '45 mins',
    objectives: 'Understand basic structure tags including html, head, body, headings, and paragraph blocks. Create a standalone profile web page.',
    contentDescription: '1. Live demonstration building an index page (10 mins).\n2. Student typing and layout customization (20 mins).\n3. Peer reviews on personal pages style (15 mins).',
    assessment: 'Submit a valid index.html detailing a custom hobbies outline.',
    resourcesNeeded: 'Computers, textual reference links.',
    status: 'Verified',
    seenAt: '2026-05-29T09:00:00Z',
    verifiedAt: '2026-05-29T09:30:00Z',
    notes: 'Approved. Great introductory web coding concepts.',
    archived: true,
    attachments: [],
    history: [
      {
        id: 'h-5-1',
        action: 'Created',
        userRole: 'Teacher',
        timestamp: '2026-05-28T11:00:00Z'
      },
      {
        id: 'h-5-2',
        action: 'Seen',
        userRole: 'Principal',
        timestamp: '2026-05-29T09:00:00Z'
      },
      {
        id: 'h-5-3',
        action: 'Verified',
        userRole: 'Principal',
        timestamp: '2026-05-29T09:30:00Z',
        notes: 'Approved. Great introductory web coding concepts.'
      },
      {
        id: 'h-5-4',
        action: 'Archived',
        userRole: 'Teacher',
        timestamp: '2026-05-30T16:00:00Z'
      }
    ]
  }
];

export function getStoredLessonPlans(): LessonPlan[] {
  const local = localStorage.getItem('educators_lesson_plans');
  if (!local) {
    localStorage.setItem('educators_lesson_plans', JSON.stringify(INITIAL_LESSON_PLANS));
    return INITIAL_LESSON_PLANS;
  }
  try {
    return JSON.parse(local);
  } catch (e) {
    return INITIAL_LESSON_PLANS;
  }
}

export function saveStoredLessonPlans(plans: LessonPlan[]): void {
  localStorage.setItem('educators_lesson_plans', JSON.stringify(plans));
}

export function getStoredClasses(): string[] {
  const local = localStorage.getItem('educators_classes');
  if (!local) {
    localStorage.setItem('educators_classes', JSON.stringify(INITIAL_CLASSES));
    return INITIAL_CLASSES;
  }
  try {
    return JSON.parse(local);
  } catch (e) {
    return INITIAL_CLASSES;
  }
}

export function saveStoredClasses(classes: string[]): void {
  localStorage.setItem('educators_classes', JSON.stringify(classes));
}

export function getStoredSubjects(): string[] {
  const local = localStorage.getItem('educators_subjects');
  if (!local) {
    localStorage.setItem('educators_subjects', JSON.stringify(INITIAL_SUBJECTS));
    return INITIAL_SUBJECTS;
  }
  try {
    return JSON.parse(local);
  } catch (e) {
    return INITIAL_SUBJECTS;
  }
}

export function saveStoredSubjects(subjects: string[]): void {
  localStorage.setItem('educators_subjects', JSON.stringify(subjects));
}
