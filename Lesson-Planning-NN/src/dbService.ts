import { collection, getDocs, doc, setDoc, deleteDoc, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { LessonPlan } from './types';
import { INITIAL_LESSON_PLANS, INITIAL_CLASSES, INITIAL_SUBJECTS } from './data/mockData';

// Recursive helper to sanitize objects and arrays of any undefined property values before Firestore serialization
function cleanUndefined(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(item => cleanUndefined(item));
  } else if (obj !== null && typeof obj === 'object') {
    const cleaned: any = {};
    for (const key of Object.keys(obj)) {
      const val = obj[key];
      if (val !== undefined) {
        cleaned[key] = cleanUndefined(val);
      }
    }
    return cleaned;
  }
  return obj;
}

// Fetch all lesson plans and seed if empty
export async function getLessonPlansFromFirestore(): Promise<LessonPlan[]> {
  const collectionName = 'lesson_plans';
  try {
    const querySnapshot = await getDocs(collection(db, collectionName));
    if (querySnapshot.empty) {
      // Seed initial lesson plans to Firestore
      for (const plan of INITIAL_LESSON_PLANS) {
        await setDoc(doc(db, collectionName, plan.id), cleanUndefined(plan));
      }
      return INITIAL_LESSON_PLANS;
    }
    const plans: LessonPlan[] = [];
    querySnapshot.forEach((docSnap) => {
      plans.push(docSnap.data() as LessonPlan);
    });
    return plans;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, collectionName);
    return [];
  }
}

// Save/Update single lesson plan
export async function saveLessonPlanToFirestore(plan: LessonPlan): Promise<void> {
  const collectionName = 'lesson_plans';
  try {
    const cleanedPlan = cleanUndefined(plan);
    console.log(`[Firestore DB] Saving lesson plan to path ${collectionName}/${plan.id}`, cleanedPlan);
    await setDoc(doc(db, collectionName, plan.id), cleanedPlan);
    console.log(`[Firestore DB] Successfully wrote lesson plan ${plan.id} to Firestore`);
  } catch (error) {
    console.error(`[Firestore DB] Error saving lesson plan ${plan.id}`, error);
    handleFirestoreError(error, OperationType.WRITE, `${collectionName}/${plan.id}`);
  }
}

// Delete single lesson plan
export async function deleteLessonPlanFromFirestore(planId: string): Promise<void> {
  const collectionName = 'lesson_plans';
  try {
    console.log(`[Firestore DB] Deleting lesson plan ${planId} from path ${collectionName}/${planId}`);
    await deleteDoc(doc(db, collectionName, planId));
    console.log(`[Firestore DB] Successfully deleted lesson plan ${planId}`);
  } catch (error) {
    console.error(`[Firestore DB] Error deleting lesson plan ${planId}`, error);
    handleFirestoreError(error, OperationType.DELETE, `${collectionName}/${planId}`);
  }
}

// Fetch all classes and seed if empty
export async function getClassesFromFirestore(): Promise<string[]> {
  const collectionName = 'classes';
  try {
    const querySnapshot = await getDocs(collection(db, collectionName));
    if (querySnapshot.empty) {
      // Seed initial classes to Firestore
      for (const cls of INITIAL_CLASSES) {
        await setDoc(doc(db, collectionName, cls), { name: cls });
      }
      return INITIAL_CLASSES;
    }
    const classesList: string[] = [];
    querySnapshot.forEach((docSnap) => {
      // We look at doc ID or the 'name' field
      classesList.push(docSnap.id);
    });
    return classesList;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, collectionName);
    return [];
  }
}

// Save class to Firestore
export async function saveClassToFirestore(className: string): Promise<void> {
  const collectionName = 'classes';
  try {
    console.log(`[Firestore DB] Saving school class to path ${collectionName}/${className}`);
    await setDoc(doc(db, collectionName, className), { name: className });
    console.log(`[Firestore DB] Successfully wrote school class ${className} to Firestore`);
  } catch (error) {
    console.error(`[Firestore DB] Error saving school class ${className}`, error);
    handleFirestoreError(error, OperationType.WRITE, `${collectionName}/${className}`);
  }
}

// Fetch all subjects and seed if empty
export async function getSubjectsFromFirestore(): Promise<string[]> {
  const collectionName = 'subjects';
  try {
    const querySnapshot = await getDocs(collection(db, collectionName));
    if (querySnapshot.empty) {
      // Seed initial subjects
      for (const subj of INITIAL_SUBJECTS) {
        await setDoc(doc(db, collectionName, subj), { name: subj });
      }
      return INITIAL_SUBJECTS;
    }
    const subjectsList: string[] = [];
    querySnapshot.forEach((docSnap) => {
      subjectsList.push(docSnap.id);
    });
    return subjectsList;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, collectionName);
    return [];
  }
}

// Save subject to Firestore
export async function saveSubjectToFirestore(subjectName: string): Promise<void> {
  const collectionName = 'subjects';
  try {
    console.log(`[Firestore DB] Saving academic subject to path ${collectionName}/${subjectName}`);
    await setDoc(doc(db, collectionName, subjectName), { name: subjectName });
    console.log(`[Firestore DB] Successfully wrote academic subject ${subjectName} to Firestore`);
  } catch (error) {
    console.error(`[Firestore DB] Error saving academic subject ${subjectName}`, error);
    handleFirestoreError(error, OperationType.WRITE, `${collectionName}/${subjectName}`);
  }
}

// Real-time Listeners
export function subscribeToLessonPlans(callback: (plans: LessonPlan[]) => void, onError: (err: any) => void) {
  const collectionName = 'lesson_plans';
  return onSnapshot(
    collection(db, collectionName),
    (snapshot) => {
      const plans: LessonPlan[] = [];
      snapshot.forEach((docSnap) => {
        plans.push(docSnap.data() as LessonPlan);
      });
      callback(plans);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, collectionName);
      onError(error);
    }
  );
}

export function subscribeToClasses(callback: (classes: string[]) => void, onError: (err: any) => void) {
  const collectionName = 'classes';
  return onSnapshot(
    collection(db, collectionName),
    (snapshot) => {
      const classesList: string[] = [];
      snapshot.forEach((docSnap) => {
        classesList.push(docSnap.id);
      });
      callback(classesList);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, collectionName);
      onError(error);
    }
  );
}

export function subscribeToSubjects(callback: (subjects: string[]) => void, onError: (err: any) => void) {
  const collectionName = 'subjects';
  return onSnapshot(
    collection(db, collectionName),
    (snapshot) => {
      const subjectsList: string[] = [];
      snapshot.forEach((docSnap) => {
        subjectsList.push(docSnap.id);
      });
      callback(subjectsList);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, collectionName);
      onError(error);
    }
  );
}
