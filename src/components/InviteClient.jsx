import React, { useState } from 'react';
import { ArrowLeft, Mail, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import { useAuth } from '../AuthContext';

export default function InviteClient() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user } = useAuth();

  const toggleFeature = (key) => setFeatures(prev => ({ ...prev, [key]: !prev[key] }));

  const handleSendInvite = async () => {
    if (!email) {
      setError('Please enter a client email.');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const token = crypto.randomUUID();
      const { error: insertError } = await supabase
        .from('client_invites')
        .insert([{
          designer_id: user.id,
          client_email: email,
          token: token,
          status: 'pending',
          feature_access: features
        }]);

      if (insertError) throw insertError;
      
      // In a real app, we would send an email here using an Edge Function.
      // For now, we'll just redirect back.
      navigate('/settings/clients');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFDFF] flex flex-col pb-10">
      <div className="flex justify-between items-center px-6 py-4 bg-white sticky top-0 z-20 border-b border-border">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/settings/clients')} className="text-primary p-1 -ml-1">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-xl font-bold text-primary">Boardnify</h1>
        </div>
        <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-900 border border-white">
          <img src="https://i.pravatar.cc/150?img=11" alt="Avatar" className="w-full h-full object-cover" />
        </div>
      </div>

      <div className="px-6 py-8 flex-1">
        <h2 className="text-[32px] font-bold text-darkText mb-2 tracking-tight">Invite your client</h2>
        <p className="text-gray-600 text-sm leading-relaxed mb-6">
          Share your progress and collaborate in real-time.
        </p>

        <div className="flex flex-wrap gap-2 mb-6">
          <button 
            onClick={() => toggleFeature('moodboard')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${features.moodboard ? 'bg-primary/10 text-primary' : 'bg-gray-100 text-gray-500'}`}
          >
            Moodboard
          </button>
          <button 
            onClick={() => toggleFeature('styleFrames')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${features.styleFrames ? 'bg-primary/10 text-primary' : 'bg-gray-100 text-gray-500'}`}
          >
            Style Frames
          </button>
          <button 
            onClick={() => toggleFeature('feedbackLoop')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${features.feedbackLoop ? 'bg-primary/10 text-primary' : 'bg-gray-100 text-gray-500'}`}
          >
            Feedback Loop
          </button>
        </div>

        <div className="w-full h-48 bg-[#6A9B9E] rounded-2xl mb-8 flex items-center justify-center overflow-hidden">
          {/* Decorative graphic element */}
          <div className="w-3/4 h-full bg-[#5A8789] rounded-t-full opacity-50 transform translate-y-8"></div>
        </div>

        <div className="space-y-6">
          <div>
            <h3 className="text-[11px] font-bold text-gray-500 tracking-widest uppercase mb-3 px-1">
              CLIENT EMAIL ADDRESS
            </h3>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input 
                type="email" 
                placeholder="Client email address" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 bg-white border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm font-medium"
              />
            </div>
          </div>

          {error && <p className="text-red-500 text-xs text-center">{error}</p>}

          <button 
            disabled={loading}
            onClick={handleSendInvite}
            className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-3.5 rounded-xl transition-colors shadow-sm disabled:opacity-50"
          >
            {loading ? 'Sending...' : 'Send invite'}
          </button>

          <p className="text-center text-xs text-gray-500 flex items-center justify-center gap-1.5">
            <span className="w-4 h-4 rounded-full bg-gray-400 text-white flex items-center justify-center text-[10px] font-bold">i</span>
            Client won't need to sign in.
          </p>
        </div>

        <div className="mt-10 bg-primary/5 border border-primary/10 rounded-2xl p-5 flex gap-4">
          <div className="w-10 h-10 rounded-xl bg-white border border-primary/10 flex items-center justify-center text-primary flex-shrink-0">
            <Shield size={20} />
          </div>
          <div>
            <h4 className="font-bold text-darkText mb-1 text-[15px]">Private Access</h4>
            <p className="text-sm text-gray-600 leading-relaxed pr-2">
              Only the invited email will have viewing permissions for this Board.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
