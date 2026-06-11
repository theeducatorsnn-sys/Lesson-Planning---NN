import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { doc, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';
import {
  getStoredLessonPlans,
  saveStoredLessonPlans,
  getStoredClasses,
  saveStoredClasses,
  getStoredSubjects,
  saveStoredSubjects
} from './data/mockData';
import {
  getLessonPlansFromFirestore,
  saveLessonPlanToFirestore,
  deleteLessonPlanFromFirestore,
  getClassesFromFirestore,
  saveClassToFirestore,
  getSubjectsFromFirestore,
  saveSubjectToFirestore,
  subscribeToLessonPlans,
  subscribeToClasses,
  subscribeToSubjects
} from './dbService';
import { LessonPlan } from './types';
import Header from './components/Header';
import PrincipalView from './components/PrincipalView';
import TeacherLogin from './components/TeacherLogin';
import TeacherView from './components/TeacherView';
import { Wifi, WifiOff } from 'lucide-react';

export default function App() {
  // Navigation active tab
  const [activeTab, setActiveTab] = useState<'principal' | 'teacher'>('principal');

  // Authenticated Session
  const [teacherSession, setTeacherSession] = useState<{ email: string; name: string; uid: string } | null>(() => {
    const saved = localStorage.getItem('educators_teacher_session');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  // Application Data States
  const [lessonPlans, setLessonPlans] = useState<LessonPlan[]>([]);
  const [classes, setClasses] = useState<string[]>([]);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // Load from Firestore (or local storage fallback) upon mounting
  useEffect(() => {
    const initDb = async () => {
      try {
        const targetClasses = ['IX', 'X', 'Others'];
        const targetSubjects = ['Computer'];

        // 1. Fetch, clean, and write plans
        const rawPlans = await getLessonPlansFromFirestore();
        const cleanedPlans = rawPlans.map(p => {
          let updated = false;
          let subValue = p.subject;
          let clsValue = p.className;
          
          if (p.subject !== 'Computer') {
            subValue = 'Computer';
            updated = true;
          }
          if (!targetClasses.includes(p.className)) {
            clsValue = 'Others';
            updated = true;
          }
          
          return {
            ...p,
            subject: subValue,
            className: clsValue,
            _updated: updated
          };
        });

        // Save updated ones back to firestore
        for (const p of cleanedPlans) {
          if (p._updated) {
            const { _updated, ...rest } = p;
            await saveLessonPlanToFirestore(rest);
          }
        }

        const plans = cleanedPlans.map(({ _updated, ...rest }) => rest);
        setLessonPlans(plans);
        saveStoredLessonPlans(plans);

        // 2. Clear out classes collection in firestore and write exactly the target classes
        const classesList = await getClassesFromFirestore();
        for (const cls of classesList) {
          if (!targetClasses.includes(cls)) {
            await deleteDoc(doc(db, 'classes', cls));
          }
        }
        for (const cls of targetClasses) {
          if (!classesList.includes(cls)) {
            await saveClassToFirestore(cls);
          }
        }
        setClasses(targetClasses);
        saveStoredClasses(targetClasses);

        // 3. Clear out subjects collection in firestore and write exactly Computer
        const subjectsList = await getSubjectsFromFirestore();
        for (const sub of subjectsList) {
          if (!targetSubjects.includes(sub)) {
            await deleteDoc(doc(db, 'subjects', sub));
          }
        }
        for (const sub of targetSubjects) {
          if (!subjectsList.includes(sub)) {
            await saveSubjectToFirestore(sub);
          }
        }
        setSubjects(targetSubjects);
        saveStoredSubjects(targetSubjects);
      } catch (e) {
        console.error('Failed to initialize or seed Firestore, using offline fallback:', e);
        setLessonPlans(getStoredLessonPlans());
        setClasses(getStoredClasses());
        setSubjects(getStoredSubjects());
      }
    };

    initDb();

    // Real-time subscriptions for instant collaboration sync
    const unsubscribePlans = subscribeToLessonPlans(
      (plans) => {
        console.log('[Firestore Sync] Received updated lesson plans:', plans);
        // Clean incoming plans to stay in sync with IX, X, Others and Computer
        const cleaned = plans.map(p => ({
          ...p,
          subject: p.subject === 'Computer' ? 'Computer' : 'Computer',
          className: ['IX', 'X', 'Others'].includes(p.className) ? p.className : 'Others'
        }));
        setLessonPlans(cleaned);
        saveStoredLessonPlans(cleaned);
      },
      (err) => console.error('Lesson plans subscription error:', err)
    );

    const unsubscribeClasses = subscribeToClasses(
      (classesList) => {
        const filtered = classesList.filter(c => ['IX', 'X', 'Others'].includes(c));
        console.log('[Firestore Sync] Received updated school classes:', filtered);
        setClasses(filtered);
        saveStoredClasses(filtered);
      },
      (err) => console.error('Classes subscription error:', err)
    );

    const unsubscribeSubjects = subscribeToSubjects(
      (subjectsList) => {
        const filtered = subjectsList.filter(s => s === 'Computer');
        console.log('[Firestore Sync] Received updated academic subjects:', filtered);
        setSubjects(filtered);
        saveStoredSubjects(filtered);
      },
      (err) => console.error('Subjects subscription error:', err)
    );

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      unsubscribePlans();
      unsubscribeClasses();
      unsubscribeSubjects();
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Update handlers with Firestore reconciliation
  const handleUpdatePlans = async (newPlans: LessonPlan[]) => {
    // Optimistic UI update
    setLessonPlans(newPlans);
    saveStoredLessonPlans(newPlans);

    try {
      // 1. Reconcile deleted plans
      const existingIds = new Set(newPlans.map(p => p.id));
      const deletedPlans = lessonPlans.filter(p => !existingIds.has(p.id));
      for (const delPlan of deletedPlans) {
        await deleteLessonPlanFromFirestore(delPlan.id);
      }

      // 2. Reconcile added or updated plans
      const oldPlansMap = new Map(lessonPlans.map(p => [p.id, p]));
      for (const plan of newPlans) {
        const oldPlan = oldPlansMap.get(plan.id);
        if (!oldPlan || JSON.stringify(oldPlan) !== JSON.stringify(plan)) {
          await saveLessonPlanToFirestore(plan);
        }
      }
    } catch (e) {
      console.error('Error reconciling plans with Firestore:', e);
    }
  };

  const handleUpdateClasses = async (newClasses: string[]) => {
    setClasses(newClasses);
    saveStoredClasses(newClasses);

    try {
      const oldClassesSet = new Set(classes);
      const addedClasses = newClasses.filter(c => !oldClassesSet.has(c));
      for (const cls of addedClasses) {
        await saveClassToFirestore(cls);
      }

      const newClassesSet = new Set(newClasses);
      const removedClasses = classes.filter(c => !newClassesSet.has(c));
      for (const cls of removedClasses) {
        await deleteDoc(doc(db, 'classes', cls));
      }
    } catch (e) {
      console.error('Error reconciling classes with Firestore:', e);
    }
  };

  const handleUpdateSubjects = async (newSubjects: string[]) => {
    setSubjects(newSubjects);
    saveStoredSubjects(newSubjects);

    try {
      const oldSubjectsSet = new Set(subjects);
      const addedSubjects = newSubjects.filter(s => !oldSubjectsSet.has(s));
      for (const subj of addedSubjects) {
        await saveSubjectToFirestore(subj);
      }

      const newSubjectsSet = new Set(newSubjects);
      const removedSubjects = subjects.filter(s => !newSubjectsSet.has(s));
      for (const subj of removedSubjects) {
        await deleteDoc(doc(db, 'subjects', subj));
      }
    } catch (e) {
      console.error('Error reconciling subjects with Firestore:', e);
    }
  };

  const handleLoginSuccess = (email: string, name: string, uid: string) => {
    const session = { email, name, uid };
    setTeacherSession(session);
    localStorage.setItem('educators_teacher_session', JSON.stringify(session));
  };

  const handleLogout = () => {
    setTeacherSession(null);
    localStorage.removeItem('educators_teacher_session');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-650 selection:text-white flex flex-col font-sans">
      
      {/* Dynamic Header Component */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        teacherSession={teacherSession}
        onLogout={handleLogout}
      />

      {/* Mobile Online / Offline Alert banner */}
      <div className="block sm:hidden">
        {!isOnline && (
          <div className="bg-amber-505 text-slate-950 px-4 py-2 text-xs font-bold font-mono tracking-wide flex items-center justify-center gap-1">
            <WifiOff className="w-3.5 h-3.5" />
            OFFLINE MODE — ALL EDITS BACKED UP LOCALLY
          </div>
        )}
      </div>

      {/* Main Core Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
        
        {/* Animated Slide/Fade transitions for switching workspace scopes */}
        <AnimatePresence mode="wait">
          {activeTab === 'principal' ? (
            <motion.div
              key="principal-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.16 }}
            >
              {/* Principal dashboard content - Instant access, no logins */}
              <PrincipalView
                lessonPlans={lessonPlans}
                onUpdatePlans={handleUpdatePlans}
                classes={classes}
                subjects={subjects}
              />
            </motion.div>
          ) : (
            <motion.div
              key="teacher-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.16 }}
              className="w-full"
            >
              {!teacherSession ? (
                /* Prompt login form using requested credentials */
                <TeacherLogin onLoginSuccess={handleLoginSuccess} />
              ) : (
                /* Authenticated Teacher workspace functions */
                <TeacherView
                  lessonPlans={lessonPlans}
                  onUpdatePlans={handleUpdatePlans}
                  classes={classes}
                  subjects={subjects}
                  onUpdateClasses={handleUpdateClasses}
                  onUpdateSubjects={handleUpdateSubjects}
                  teacherEmail={teacherSession.email}
                  teacherName={teacherSession.name}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>

      </main>

      {/* Humble Footer */}
      <footer className="py-6 border-t border-slate-900 bg-slate-900/10 text-center text-[11px] font-mono text-slate-500 mt-12">
        <p>© 2026 The Educators Lesson Plan Register. All operations are sandboxed and offline-resilient.</p>
      </footer>
    </div>
  );
}
