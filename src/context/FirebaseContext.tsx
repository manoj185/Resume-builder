import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  User,
  signInWithPopup,
  signOut as fbSignOut,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  doc,
  collection,
  setDoc,
  getDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import { ResumeData, SavedResumeSummary, DocumentMode } from '../types';

interface FirebaseContextType {
  user: User | null;
  authLoading: boolean;
  cloudResumes: SavedResumeSummary[];
  activeCloudResumeId: string | null;
  isSaving: boolean;
  saveStatus: 'idle' | 'saving' | 'saved' | 'error';
  lastSavedAt: Date | null;
  errorMessage: string | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  saveResumeToCloud: (
    resume: ResumeData,
    title?: string,
    documentMode?: DocumentMode,
    targetId?: string
  ) => Promise<string>;
  loadResumeFromCloud: (resumeId: string) => Promise<{ resumeData: ResumeData; title: string } | null>;
  deleteResumeFromCloud: (resumeId: string) => Promise<void>;
  setActiveCloudResumeId: (id: string | null) => void;
  clearError: () => void;
}

const FirebaseContext = createContext<FirebaseContextType | undefined>(undefined);

// Recursively strips undefined fields to prevent Firestore serialization errors
function sanitizeForFirestore(obj: unknown): unknown {
  if (obj === undefined) return null;
  if (obj === null) return null;
  if (Array.isArray(obj)) {
    return obj.map(sanitizeForFirestore);
  }
  if (typeof obj === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      if (value !== undefined) {
        result[key] = sanitizeForFirestore(value);
      }
    }
    return result;
  }
  return obj;
}

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cloudResumes, setCloudResumes] = useState<SavedResumeSummary[]>([]);
  const [activeCloudResumeId, setActiveCloudResumeId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Monitor Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);

      if (currentUser) {
        // Sync user profile document in /users/{userId}
        const userRef = doc(db, 'users', currentUser.uid);
        const userPath = `users/${currentUser.uid}`;
        try {
          const userSnap = await getDoc(userRef);
          if (!userSnap.exists()) {
            await setDoc(userRef, {
              userId: currentUser.uid,
              email: currentUser.email || 'anonymous@user.com',
              displayName: currentUser.displayName || 'Candidate',
              photoURL: currentUser.photoURL || '',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(
              userRef,
              {
                displayName: currentUser.displayName || 'Candidate',
                photoURL: currentUser.photoURL || '',
                updatedAt: serverTimestamp(),
              },
              { merge: true }
            );
          }
        } catch (error) {
          console.warn('User profile sync note:', error);
          // If security rules reject update, log error conforming to Firebase skill
          try {
            handleFirestoreError(error, OperationType.WRITE, userPath);
          } catch {
            // Non-fatal for initial auth load
          }
        }
      } else {
        setCloudResumes([]);
        setActiveCloudResumeId(null);
      }
    });

    return () => unsubscribe();
  }, []);

  // Listen to User Resumes Subcollection
  useEffect(() => {
    if (!user) {
      setCloudResumes([]);
      return;
    }

    const resumesPath = `users/${user.uid}/resumes`;
    const resumesRef = collection(db, 'users', user.uid, 'resumes');
    const q = query(resumesRef, orderBy('updatedAt', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: SavedResumeSummary[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            userId: data.userId,
            title: data.title || 'Untitled Resume',
            documentMode: data.documentMode || 'resume',
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : undefined,
            updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : undefined,
          };
        });
        setCloudResumes(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, resumesPath);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const signInWithGoogle = async () => {
    try {
      setErrorMessage(null);
      await signInWithPopup(auth, googleProvider);
    } catch (error: any) {
      if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/cancelled-popup-request') {
        return;
      }
      console.error('Google Sign-In Error:', error);
      setErrorMessage(error.message || 'Failed to sign in with Google');
    }
  };

  const signOut = async () => {
    try {
      setErrorMessage(null);
      await fbSignOut(auth);
      setActiveCloudResumeId(null);
    } catch (error: any) {
      console.error('Sign-Out Error:', error);
      setErrorMessage(error.message || 'Failed to sign out');
    }
  };

  const saveResumeToCloud = async (
    resume: ResumeData,
    customTitle?: string,
    documentMode: DocumentMode = 'resume',
    targetId?: string
  ): Promise<string> => {
    if (!user) {
      setErrorMessage('Please sign in with Google to save to cloud.');
      throw new Error('Not authenticated');
    }

    setIsSaving(true);
    setSaveStatus('saving');
    setErrorMessage(null);

    const docId = targetId || activeCloudResumeId || `res_${Date.now()}`;
    const resumePath = `users/${user.uid}/resumes/${docId}`;
    const docRef = doc(db, 'users', user.uid, 'resumes', docId);

    const resumeTitle = (
      customTitle?.trim() ||
      resume.name?.trim() ||
      `${resume.personal.name ? `${resume.personal.name} - ` : ''}${resume.personal.title || 'Professional Resume'}`
    ).substring(0, 128);

    const cleanResumeData = sanitizeForFirestore(resume) as Record<string, unknown>;

    try {
      const existingSnap = await getDoc(docRef);
      if (existingSnap.exists()) {
        await setDoc(
          docRef,
          {
            id: docId,
            userId: user.uid,
            title: resumeTitle,
            documentMode,
            resumeData: cleanResumeData,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } else {
        await setDoc(docRef, {
          id: docId,
          userId: user.uid,
          title: resumeTitle,
          documentMode,
          resumeData: cleanResumeData,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      setActiveCloudResumeId(docId);
      setIsSaving(false);
      setSaveStatus('saved');
      setLastSavedAt(new Date());

      // Auto-clear saved notification after 3s
      setTimeout(() => {
        setSaveStatus((prev) => (prev === 'saved' ? 'idle' : prev));
      }, 3000);

      return docId;
    } catch (error) {
      setIsSaving(false);
      setSaveStatus('error');
      setErrorMessage('Failed to save to cloud. Check Firestore security permissions.');
      handleFirestoreError(error, OperationType.WRITE, resumePath);
    }
  };

  const loadResumeFromCloud = async (
    resumeId: string
  ): Promise<{ resumeData: ResumeData; title: string } | null> => {
    if (!user) return null;

    const resumePath = `users/${user.uid}/resumes/${resumeId}`;
    const docRef = doc(db, 'users', user.uid, 'resumes', resumeId);

    try {
      const snap = await getDoc(docRef);
      if (!snap.exists()) {
        throw new Error('Resume not found');
      }
      const data = snap.data();
      setActiveCloudResumeId(resumeId);
      return {
        resumeData: data.resumeData as ResumeData,
        title: data.title || 'Saved Resume',
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, resumePath);
    }
  };

  const deleteResumeFromCloud = async (resumeId: string): Promise<void> => {
    if (!user) return;

    const resumePath = `users/${user.uid}/resumes/${resumeId}`;
    const docRef = doc(db, 'users', user.uid, 'resumes', resumeId);

    try {
      await deleteDoc(docRef);
      if (activeCloudResumeId === resumeId) {
        setActiveCloudResumeId(null);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, resumePath);
    }
  };

  const clearError = useCallback(() => {
    setErrorMessage(null);
  }, []);

  return (
    <FirebaseContext.Provider
      value={{
        user,
        authLoading,
        cloudResumes,
        activeCloudResumeId,
        isSaving,
        saveStatus,
        lastSavedAt,
        errorMessage,
        signInWithGoogle,
        signOut,
        saveResumeToCloud,
        loadResumeFromCloud,
        deleteResumeFromCloud,
        setActiveCloudResumeId,
        clearError,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
};

export const useFirebase = () => {
  const context = useContext(FirebaseContext);
  if (!context) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return context;
};
