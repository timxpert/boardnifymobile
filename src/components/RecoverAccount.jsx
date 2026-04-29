import React, { useState, useEffect } from 'react';
import { ArrowLeft, AlertCircle, Heart, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';

export default function RecoverAccount() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isDeletedView, setIsDeletedView] = useState(false);

  useEffect(() => {
    // Check if we just came from account deletion
    const path = window.location.pathname;
    if (path === '/account-deleted') {
      setIsDeletedView(true);
    }
  }, []);

  const handleRecover = async () => {
    setLoading(true);
    setError('');
    
    // 1. Sign in to verify identity
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    // 2. Restore account (remove deleted_at)
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ deleted_at: null })
      .eq('id', authData.user.id);

    if (updateError) {
      setError(updateError.message);
    } else {
      setSuccess(true);
      setTimeout(() => navigate('/dashboard'), 2000);
    }
    setLoading(false);
  };

  if (isDeletedView) {
    return (
      <div className="min-h-screen bg-[#FDFDFF] px-8 flex flex-col items-center justify-center text-center">
        <div className="w-20 h-20 bg-red-100 text-red-600 rounded-3xl flex items-center justify-center mb-8">
          <Heart size={40} className="fill-current" />
        </div>
        <h2 className="text-3xl font-black text-darkText mb-4 tracking-tight">Account Deactivated</h2>
        <p className="text-gray-500 leading-relaxed mb-8">
          We're sorry to see you go. Your account has been scheduled for permanent deletion in <span className="font-bold text-darkText">30 days</span>. 
        </p>
        <div className="bg-softBg p-6 rounded-3xl mb-8 w-full border border-border">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Time Remaining</p>
          <p className="text-4xl font-black text-primary tracking-tighter">29D : 23H</p>
        </div>
        <button 
          onClick={() => setIsDeletedView(false)}
          className="text-primary font-bold text-sm hover:underline"
        >
          Wait, I want to restore my account
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFDFF] px-8 pt-20 flex flex-col">
      <button onClick={() => navigate('/')} className="w-10 h-10 flex items-center justify-center bg-white border border-border rounded-xl text-gray-500 hover:text-darkText mb-12 shadow-sm transition-all">
         <ArrowLeft size={20} />
      </button>

      <div className="flex-1">
        <div className="mb-10">
          <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-6">
            <Shield size={24} />
          </div>
          <h2 className="text-3xl font-black text-darkText mb-3 tracking-tight">Restore Account</h2>
          <p className="text-gray-500 font-medium leading-relaxed">Enter your credentials to deactivate the 30-day deletion timer and restore your workspace.</p>
        </div>
        
        <div className="space-y-4">
          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-xs font-bold flex items-center gap-2 border border-red-100">
              <AlertCircle size={14} /> {error}
            </div>
          )}
          {success && (
            <div className="bg-green-50 text-green-600 p-4 rounded-2xl text-xs font-bold border border-green-100">
              Account restored successfully! Redirecting...
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1 mb-1 block">Email Address</label>
            <input 
              type="email" 
              placeholder="name@company.com" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white border border-border rounded-2xl px-5 py-4 text-sm font-medium focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1 mb-1 block">Password</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white border border-border rounded-2xl px-5 py-4 text-sm font-medium focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            />
          </div>

          <button 
            onClick={handleRecover}
            disabled={loading || success}
            className="w-full bg-primary text-white font-bold py-4 rounded-2xl shadow-xl shadow-primary/20 hover:bg-primary/90 transition-all transform active:scale-[0.98] mt-4 disabled:opacity-50"
          >
            {loading ? 'Verifying...' : 'Restore Access'}
          </button>
        </div>
      </div>
    </div>
  );
}
