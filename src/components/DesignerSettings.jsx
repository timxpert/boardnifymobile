import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertCircle, Trash2, ArrowRight } from 'lucide-react';
import { useAuth } from '../AuthContext';
import { supabase } from '../supabase';
import { useNavigate } from 'react-router-dom';

export default function DesignerSettings() {
  const { user, profile, updateProfile, signOut } = useAuth();
  const navigate = useNavigate();

  // Username State
  const [username, setUsername] = useState(profile?.username || '');
  const [isSavingUser, setIsSavingUser] = useState(false);

  // Password States
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [passError, setPassError] = useState('');
  const [isUpdatingPass, setIsUpdatingPass] = useState(false);

  // Delete State
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // --- Handlers ---

  const handleUpdateUsername = async () => {
    if (!username.trim() || username === profile.username) return;
    setIsSavingUser(true);
    const { error } = await supabase.from('profiles').update({ username }).eq('id', user.id);
    if (!error) {
      updateProfile({ username });
    }
    setIsSavingUser(false);
  };

  const handleUpdatePassword = async () => {
    setPassError('');
    if (passwords.new !== passwords.confirm) {
      setPassError('New passwords do not match');
      return;
    }
    if (passwords.new.length < 6) {
      setPassError('Password must be at least 6 characters');
      return;
    }

    setIsUpdatingPass(true);
    const { error } = await supabase.auth.updateUser({ password: passwords.new });
    if (error) {
      setPassError(error.message);
    } else {
      alert('Password updated successfully!');
      setShowPasswordModal(false);
      setPasswords({ current: '', new: '', confirm: '' });
    }
    setIsUpdatingPass(false);
  };

  const handleUpdateTheme = async (theme) => {
    const { error } = await supabase.from('profiles').update({ theme }).eq('id', user.id);
    if (!error) updateProfile({ theme });
  };

  const handleUpdateSize = async (size) => {
    const { error } = await supabase.from('profiles').update({ board_size: size }).eq('id', user.id);
    if (!error) updateProfile({ board_size: size });
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    const { error } = await supabase.from('profiles').update({ deleted_at: new Date() }).eq('id', user.id);
    if (!error) {
      await signOut();
      navigate('/recover-account'); // Navigating to a recovery/info screen
    }
    setIsDeleting(false);
  };

  return (
    <div className="min-h-screen bg-[#FDFDFF] p-6 pb-24">
      <div className="mb-10 mt-4">
        <h2 className="text-4xl font-black text-darkText tracking-tight mb-2">Settings</h2>
        <p className="text-gray-500 font-medium">Customize your workspace and account.</p>
      </div>

      <div className="space-y-10">
        {/* Profile Section */}
        <section>
          <h3 className="text-xs font-bold text-primary uppercase tracking-widest mb-4">Profile</h3>
          <div className="bg-white rounded-3xl p-6 border border-border shadow-sm space-y-6">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">Username</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="flex-1 bg-softBg border border-border rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-primary/20 outline-none"
                />
                <button 
                  onClick={handleUpdateUsername}
                  disabled={isSavingUser || username === profile?.username}
                  className="bg-primary text-white text-xs font-bold px-4 rounded-xl disabled:opacity-50"
                >
                  {isSavingUser ? '...' : 'Save'}
                </button>
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">Email</label>
              <input 
                type="email" 
                value={user?.email} 
                disabled 
                className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm font-medium text-gray-400"
              />
            </div>
          </div>
        </section>

        {/* Board Customization */}
        <section>
          <h3 className="text-xs font-bold text-primary uppercase tracking-widest mb-4">Board Customization</h3>
          <div className="bg-white rounded-3xl p-6 border border-border shadow-sm space-y-8">
            {/* Theme Swatches */}
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase mb-4 block">Board Theme</label>
              <div className="flex gap-4">
                {[
                  { id: 'purple', color: 'bg-[#6B46FA]' },
                  { id: 'brown', color: 'bg-[#8B4513]' },
                  { id: 'slate', color: 'bg-[#5D5386]' },
                  { id: 'dark', color: 'bg-[#1A1A24]' }
                ].map((t) => (
                  <button 
                    key={t.id}
                    onClick={() => handleUpdateTheme(t.id)}
                    className={`w-12 h-12 rounded-full ${t.color} border-4 transition-all ${profile?.theme === t.id ? 'border-primary ring-4 ring-primary/10' : 'border-transparent'}`}
                  />
                ))}
              </div>
            </div>

            {/* Board Size */}
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase mb-4 block">Board Spacing</label>
              <div className="bg-softBg p-1.5 rounded-2xl flex gap-1">
                {['S', 'M', 'L'].map((s) => (
                  <button 
                    key={s}
                    onClick={() => handleUpdateSize(s)}
                    className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${profile?.board_size === s ? 'bg-white text-primary shadow-sm' : 'text-gray-400'}`}
                  >
                    {s === 'S' ? 'Compact' : s === 'M' ? 'Standard' : 'Spacious'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Security */}
        <section>
          <h3 className="text-xs font-bold text-primary uppercase tracking-widest mb-4">Security</h3>
          <div className="bg-white rounded-3xl p-2 border border-border shadow-sm overflow-hidden">
            <button 
              onClick={() => setShowPasswordModal(true)}
              className="w-full flex items-center justify-between p-4 hover:bg-softBg transition-colors text-left"
            >
              <div>
                <p className="text-sm font-bold text-darkText">Reset Password</p>
                <p className="text-[11px] text-gray-400 mt-0.5">Change your account password</p>
              </div>
              <ArrowRight size={18} className="text-gray-300" />
            </button>
          </div>
        </section>

        {/* Danger Zone */}
        <section>
          <h3 className="text-xs font-bold text-red-500 uppercase tracking-widest mb-4">Danger Zone</h3>
          <div className="bg-red-50 rounded-3xl p-2 border border-red-100 shadow-sm overflow-hidden">
            <button 
              onClick={() => setShowDeleteModal(true)}
              className="w-full flex items-center justify-between p-4 hover:bg-red-100/50 transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 text-red-600 rounded-xl">
                  <Trash2 size={18} />
                </div>
                <div>
                  <p className="text-sm font-bold text-red-600">Delete Account</p>
                  <p className="text-[11px] text-red-400 mt-0.5">Soft delete for 30 days</p>
                </div>
              </div>
            </button>
          </div>
        </section>

        <button 
          onClick={signOut}
          className="w-full py-4 text-gray-400 text-sm font-bold hover:text-darkText transition-colors"
        >
          Sign Out of Boardnify
        </button>
      </div>

      {/* Password Modal */}
      <AnimatePresence>
        {showPasswordModal && (
          <div className="fixed inset-0 z-50 flex items-end justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-darkText/60 backdrop-blur-sm"
              onClick={() => setShowPasswordModal(false)}
            />
            <motion.div 
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
              className="relative w-full max-w-[400px] bg-white rounded-t-[40px] p-8 pb-12 shadow-2xl"
            >
              <div className="flex justify-between items-center mb-8">
                <h4 className="text-2xl font-black text-darkText">New Password</h4>
                <button onClick={() => setShowPasswordModal(false)} className="p-2 bg-gray-100 rounded-full">
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4">
                {passError && (
                  <div className="bg-red-50 text-red-600 p-3 rounded-xl text-xs font-bold flex items-center gap-2">
                    <AlertCircle size={14} /> {passError}
                  </div>
                )}
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1 mb-1 block">New Password</label>
                  <input 
                    type="password" 
                    value={passwords.new}
                    onChange={(e) => setPasswords({...passwords, new: e.target.value})}
                    className="w-full bg-softBg border border-border rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1 mb-1 block">Confirm Password</label>
                  <input 
                    type="password" 
                    value={passwords.confirm}
                    onChange={(e) => setPasswords({...passwords, confirm: e.target.value})}
                    className="w-full bg-softBg border border-border rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <button 
                  onClick={handleUpdatePassword}
                  disabled={isUpdatingPass}
                  className="w-full bg-primary text-white font-bold py-4 rounded-2xl shadow-xl shadow-primary/20 mt-4 disabled:opacity-50"
                >
                  {isUpdatingPass ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-red-900/40 backdrop-blur-md"
              onClick={() => setShowDeleteModal(false)}
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-[340px] bg-white rounded-[40px] p-8 text-center shadow-2xl"
            >
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trash2 size={32} />
              </div>
              <h4 className="text-xl font-black text-darkText mb-3">Delete Account?</h4>
              <p className="text-sm text-gray-500 leading-relaxed mb-8">
                Your profile will be deactivated immediately. You have <span className="font-bold text-darkText">30 days</span> to recover your account before permanent deletion.
              </p>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={handleDeleteAccount}
                  disabled={isDeleting}
                  className="w-full bg-red-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-red-200 disabled:opacity-50"
                >
                  {isDeleting ? 'Deleting...' : 'Yes, Delete My Account'}
                </button>
                <button 
                  onClick={() => setShowDeleteModal(false)}
                  className="w-full py-2 text-gray-400 font-bold text-sm"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
