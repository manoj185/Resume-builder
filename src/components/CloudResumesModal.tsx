import React, { useState } from 'react';
import {
  Cloud,
  FileText,
  Trash2,
  Check,
  Plus,
  Loader2,
  X,
  Clock,
  LogIn,
  AlertCircle,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { ResumeData, DocumentMode } from '../types';

interface CloudResumesModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentResume: ResumeData;
  documentMode: DocumentMode;
  onLoadResume: (loaded: ResumeData, title: string) => void;
  onNewBlankResume?: () => void;
}

export const CloudResumesModal: React.FC<CloudResumesModalProps> = ({
  isOpen,
  onClose,
  currentResume,
  documentMode,
  onLoadResume,
  onNewBlankResume,
}) => {
  const {
    user,
    authLoading,
    cloudResumes,
    activeCloudResumeId,
    isSaving,
    saveStatus,
    signInWithGoogle,
    saveResumeToCloud,
    loadResumeFromCloud,
    deleteResumeFromCloud,
    setActiveCloudResumeId,
  } = useFirebase();

  const [newTitle, setNewTitle] = useState('');
  const [loadingDocId, setLoadingDocId] = useState<string | null>(null);
  const [deletingDocId, setDeletingDocId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSaveCurrent = async () => {
    try {
      const titleToUse = newTitle.trim() || currentResume.personal.name || currentResume.name || 'My Professional Resume';
      const docId = await saveResumeToCloud(currentResume, titleToUse, documentMode);
      setNewTitle('');
      setFeedback('Saved to Firestore successfully!');
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: any) {
      setFeedback('Save failed. Please check permissions.');
      setTimeout(() => setFeedback(null), 4000);
    }
  };

  const handleSaveAsNew = async () => {
    try {
      const titleToUse = (newTitle.trim() || `${currentResume.personal.name || 'Resume'} (Copy)`).slice(0, 128);
      const newDocId = `res_${Date.now()}`;
      await saveResumeToCloud(currentResume, titleToUse, documentMode, newDocId);
      setActiveCloudResumeId(newDocId);
      setNewTitle('');
      setFeedback('Created new cloud copy!');
      setTimeout(() => setFeedback(null), 3000);
    } catch (err) {
      setFeedback('Failed to create copy.');
      setTimeout(() => setFeedback(null), 4000);
    }
  };

  const handleLoad = async (id: string) => {
    try {
      setLoadingDocId(id);
      const result = await loadResumeFromCloud(id);
      if (result) {
        onLoadResume(result.resumeData, result.title);
        setFeedback(`Loaded "${result.title}"`);
        setTimeout(() => {
          onClose();
        }, 500);
      }
    } catch (err) {
      setFeedback('Failed to load resume from cloud.');
    } finally {
      setLoadingDocId(null);
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string, title: string) => {
    e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete "${title}" from your cloud storage?`)) {
      return;
    }
    try {
      setDeletingDocId(id);
      await deleteResumeFromCloud(id);
      setFeedback(`Deleted "${title}"`);
      setTimeout(() => setFeedback(null), 3000);
    } catch (err) {
      setFeedback('Failed to delete.');
    } finally {
      setDeletingDocId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between bg-stone-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-100 text-blue-600">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900 flex items-center gap-2">
                <span>Cloud Resumes & Firestore Sync</span>
                {user && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-semibold uppercase tracking-wider">
                    Synced
                  </span>
                )}
              </h2>
              <p className="text-xs text-stone-500">
                {user ? `Logged in as ${user.email}` : 'Sign in to access your resumes across any browser or device'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Feedback banner */}
          {feedback && (
            <div className="p-3 bg-blue-50 border border-blue-200 text-blue-800 rounded-xl text-xs flex items-center gap-2">
              <Sparkles className="w-4 h-4 shrink-0 text-blue-600" />
              <span>{feedback}</span>
            </div>
          )}

          {!user ? (
            /* Unauthenticated View */
            <div className="py-8 text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shadow-xs">
                <Cloud className="w-7 h-7" />
              </div>
              <div className="space-y-1 max-w-md mx-auto">
                <h3 className="text-sm font-bold text-stone-800">Sign in to Save Resumes in the Cloud</h3>
                <p className="text-xs text-stone-500 leading-relaxed">
                  Connect securely with Google Sign-in to persist your resumes, access them from anywhere, and never lose your career milestones.
                </p>
              </div>
              <div className="pt-2">
                <button
                  onClick={signInWithGoogle}
                  disabled={authLoading}
                  className="px-5 py-2.5 rounded-xl bg-white hover:bg-stone-50 text-stone-800 text-xs font-bold border border-stone-300 shadow-xs inline-flex items-center gap-2.5 transition-all cursor-pointer hover:border-stone-400"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>Sign in with Google</span>
                </button>
              </div>
            </div>
          ) : (
            /* Authenticated View */
            <div className="space-y-6">
              {/* Save Current Resume Card */}
              <div className="p-4 bg-stone-50 border border-stone-200 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                    <span>Save Current Active Resume</span>
                  </div>
                  {activeCloudResumeId && (
                    <span className="text-[10px] font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                      Currently linked: {activeCloudResumeId.slice(0, 10)}...
                    </span>
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder={currentResume.personal.name ? `${currentResume.personal.name} - ${currentResume.personal.title || 'Resume'}` : 'Resume Title...'}
                    maxLength={100}
                    className="flex-1 px-3 py-2 text-xs border border-stone-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-500 bg-white"
                  />
                  <button
                    onClick={handleSaveCurrent}
                    disabled={isSaving}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {isSaving ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Cloud className="w-3.5 h-3.5" />
                    )}
                    <span>{activeCloudResumeId ? 'Update Cloud' : 'Save to Cloud'}</span>
                  </button>
                  {activeCloudResumeId && (
                    <button
                      onClick={handleSaveAsNew}
                      disabled={isSaving}
                      className="px-3 py-2 bg-white hover:bg-stone-100 text-stone-700 text-xs font-bold rounded-xl border border-stone-300 transition-colors cursor-pointer disabled:opacity-50"
                      title="Save as a separate new document version"
                    >
                      <span>Save as Copy</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Cloud Resumes List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-stone-700 uppercase tracking-wider">
                    Your Saved Resumes ({cloudResumes.length})
                  </h3>
                  {onNewBlankResume && (
                    <button
                      onClick={() => {
                        onNewBlankResume();
                        setActiveCloudResumeId(null);
                        setFeedback('Created new blank resume canvas');
                      }}
                      className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Start Blank</span>
                    </button>
                  )}
                </div>

                {cloudResumes.length === 0 ? (
                  <div className="p-8 text-center border-2 border-dashed border-stone-200 rounded-xl space-y-2">
                    <FileText className="w-8 h-8 mx-auto text-stone-300" />
                    <p className="text-xs font-medium text-stone-600">No resumes saved in Firestore yet</p>
                    <p className="text-[11px] text-stone-400">Click &quot;Save to Cloud&quot; above to store your first resume in your secure database.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5 max-h-72 overflow-y-auto pr-1">
                    {cloudResumes.map((item) => {
                      const isActive = activeCloudResumeId === item.id;
                      const isLoadingThis = loadingDocId === item.id;
                      const isDeletingThis = deletingDocId === item.id;

                      return (
                        <div
                          key={item.id}
                          onClick={() => handleLoad(item.id)}
                          className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between group ${
                            isActive
                              ? 'bg-blue-50/70 border-blue-300 ring-1 ring-blue-300'
                              : 'bg-white hover:bg-stone-50 border-stone-200 hover:border-stone-300 shadow-xs'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className={`p-2 rounded-lg shrink-0 ${isActive ? 'bg-blue-600 text-white' : 'bg-stone-100 text-stone-600 group-hover:bg-blue-100 group-hover:text-blue-600'}`}>
                              {isLoadingThis ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <FileText className="w-4 h-4" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <h4 className="text-xs font-bold text-stone-900 truncate">
                                  {item.title}
                                </h4>
                                {isActive && (
                                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-600 text-white">
                                    ACTIVE
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-3 text-[11px] text-stone-400 mt-0.5">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {item.updatedAt ? new Date(item.updatedAt).toLocaleDateString() : 'Recently'}
                                </span>
                                <span className="capitalize">{item.documentMode || 'Resume'}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleLoad(item.id);
                              }}
                              disabled={isLoadingThis}
                              className="px-2.5 py-1 text-[11px] font-bold text-blue-600 hover:bg-blue-100/60 rounded-lg transition-colors cursor-pointer"
                            >
                              {isActive ? 'Reload' : 'Open'}
                            </button>
                            <button
                              onClick={(e) => handleDelete(e, item.id, item.title)}
                              disabled={isDeletingThis}
                              className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                              title="Delete resume from cloud"
                            >
                              {isDeletingThis ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Trash2 className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-stone-100 bg-stone-50/50 flex items-center justify-between text-xs text-stone-500">
          <div className="flex items-center gap-1.5 text-[11px]">
            <Cloud className="w-3.5 h-3.5 text-blue-600" />
            <span>Encrypted in Firebase Firestore with Zero-Trust Security Rules</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-bold text-stone-700 hover:bg-stone-200/60 rounded-xl transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
