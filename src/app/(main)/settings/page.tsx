"use client";

import { motion, AnimatePresence } from "motion/react";
import { fadeIn, staggerContainer } from "@/animations/variants";
import { SPRING_SNAPPY } from "@/animations/springs";
import { Settings as SettingsIcon, ShieldAlert, LogOut } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { updateUserSettings } from "@/lib/firebase/firestore";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const { user, profile, logout } = useAuth();
  const router = useRouter();

  // Local state for immediate UI feedback
  const [hardcoreMode, setHardcoreMode] = useState(profile?.settings?.hardcoreMode ?? true);
  const [isSaving, setIsSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Sync from profile when it loads
  useEffect(() => {
    if (profile?.settings) {
      setHardcoreMode(profile.settings.hardcoreMode ?? true);
    }
  }, [profile]);

  const handleHardcoreToggle = async () => {
    if (!user) return;
    const newValue = !hardcoreMode;
    setHardcoreMode(newValue);
    
    setIsSaving(true);
    await updateUserSettings(user.uid, { hardcoreMode: newValue });
    setIsSaving(false);
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const confirmDeleteAccount = async () => {
    setIsDeleting(true);
    const { deleteAccount } = await import("@/lib/firebase/auth");
    try {
      await deleteAccount();
      router.push("/login");
    } catch (e: any) {
      alert(e.message || "Failed to delete account. You may need to sign in again first.");
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  return (
    <>
      <motion.div
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="pointer-events-auto flex w-full flex-col gap-10 pb-12"
      >
        <motion.div variants={fadeIn} className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-text-primary mb-2 flex items-center gap-2">
              <SettingsIcon className="w-8 h-8 text-text-secondary" />
              Command Center
            </h1>
            <p className="text-text-secondary text-sm">
              Tune the ecosystem. Make it yours.
            </p>
          </div>
          
          {isSaving && (
            <span className="text-xs font-bold text-accent uppercase tracking-widest animate-pulse">
              Saving...
            </span>
          )}
        </motion.div>

        {/* Friction Controls */}
        <motion.section variants={fadeIn} className="bg-surface border border-border p-6 sm:p-8 rounded-[var(--radius-lg)] shadow-sm">
          <h2 className="text-lg font-bold text-text-primary mb-6 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-accent" />
            Friction Controls
          </h2>
          
          <div className="flex items-center justify-between p-4 bg-bg border border-border/50 rounded-[var(--radius-md)]">
            <div className="flex flex-col max-w-[80%]">
              <span className="text-base font-bold text-text-primary mb-1">Hardcore Accountability</span>
              <span className="text-xs sm:text-sm text-text-secondary">
                Forces you to confirm every habit completion with a strict prompt: "Lying to yourself is a bad habit".
              </span>
            </div>
            
            <button 
              onClick={handleHardcoreToggle}
              className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
                hardcoreMode ? 'bg-accent' : 'bg-border'
              }`}
            >
              <span 
                className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                  hardcoreMode ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </motion.section>

        {/* Danger Zone */}
        <motion.section variants={fadeIn} className="bg-surface border border-danger/20 p-6 sm:p-8 rounded-[var(--radius-lg)] shadow-sm flex flex-col gap-4">
          <h2 className="text-lg font-bold text-danger mb-2 flex items-center gap-2">
            Danger Zone
          </h2>
          
          {/* Sign Out */}
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between p-4 bg-bg border border-border/50 rounded-[var(--radius-md)]">
            <div className="flex flex-col">
              <span className="text-base font-bold text-text-primary mb-1">Sign Out</span>
              <span className="text-xs sm:text-sm text-text-secondary">
                Securely disconnect from the ecosystem.
              </span>
            </div>
            
            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 px-5 py-2.5 bg-surface border border-border text-text-primary font-bold rounded-[var(--radius-md)] hover:bg-surface-hover hover:border-border-hover transition-colors w-full sm:w-auto justify-center"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>

          {/* Delete Account */}
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between p-4 bg-danger/5 border border-danger/20 rounded-[var(--radius-md)] mt-2">
            <div className="flex flex-col">
              <span className="text-base font-bold text-danger mb-1">Delete Account</span>
              <span className="text-xs sm:text-sm text-text-secondary max-w-[80%]">
                Permanently destroy your profile and all your data. This action cannot be undone.
              </span>
            </div>
            
            <button 
              onClick={() => setShowDeleteConfirm(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-danger text-white font-bold rounded-[var(--radius-md)] hover:bg-danger/90 transition-colors w-full sm:w-auto justify-center"
            >
              Delete Account
            </button>
          </div>
        </motion.section>
      </motion.div>

      {/* Delete Account Confirmation Modal */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: "spring", ...SPRING_SNAPPY }}
              className="bg-surface border border-danger p-6 sm:p-8 rounded-[var(--radius-lg)] shadow-2xl max-w-md w-full flex flex-col gap-6"
            >
              <div className="flex flex-col items-center text-center gap-4">
                <div className="w-16 h-16 rounded-full bg-danger/10 flex items-center justify-center">
                  <ShieldAlert className="w-8 h-8 text-danger" />
                </div>
                <h3 className="text-xl font-bold text-text-primary">
                  Are you ready to abandon the commitments you've made to yourself?
                </h3>
                <p className="text-sm text-text-secondary">
                  This will permanently destroy your progress, level, and all your journal entries.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 w-full">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={isDeleting}
                  className="flex-1 px-5 py-3 bg-surface border border-border text-text-primary font-bold rounded-[var(--radius-md)] hover:bg-surface-hover hover:border-border-hover transition-colors"
                >
                  I'm staying
                </button>
                <button
                  onClick={confirmDeleteAccount}
                  disabled={isDeleting}
                  className="flex-1 px-5 py-3 bg-danger text-white font-bold rounded-[var(--radius-md)] hover:bg-danger/90 transition-colors disabled:opacity-50"
                >
                  {isDeleting ? "Abandoning..." : "Yes, delete it all"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
