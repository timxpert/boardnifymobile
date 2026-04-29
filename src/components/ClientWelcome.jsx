import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../supabase';

export default function ClientWelcome() {
  const navigate = useNavigate();
  const { token } = useParams();
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleEnterBoard = async () => {
    if (!name.trim()) return;
    setLoading(true);
    try {
      const { error } = await supabase
        .from('client_invites')
        .update({ 
          client_name: name,
          status: 'accepted'
        })
        .eq('token', token);

      if (error) throw error;

      localStorage.setItem('boardnify_client_token', token);
      localStorage.setItem('boardnify_client_name', name);
      
      // Force reload to update app state
      window.location.href = '/moodboard';
    } catch (err) {
      console.error('Error accepting invite:', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFDFF] flex flex-col items-center justify-center py-12 px-6">
      
      <div className="flex flex-col items-center flex-1 justify-center w-full max-w-[320px]">
        <div className="w-20 h-20 rounded-full bg-[#C2B5FA] flex items-center justify-center text-primary mb-8 shadow-sm">
          <Check size={40} strokeWidth={3} />
        </div>
        
        <h1 className="text-[32px] font-bold text-[#0F172A] mb-2 tracking-tight">You're in!</h1>
        <p className="text-gray-600 mb-8 text-center">What should we call you?</p>

        <div className="w-full space-y-6">
          <input 
            type="text" 
            placeholder="Your name" 
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-4 bg-white border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm font-medium shadow-sm text-center"
          />

          <button 
            disabled={loading || !name.trim()}
            onClick={handleEnterBoard}
            className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-3.5 rounded-xl transition-colors shadow-sm disabled:opacity-50"
          >
            {loading ? 'Entering...' : 'Enter board'}
          </button>
        </div>
      </div>

      <p className="text-[10px] font-bold text-gray-400 mt-auto tracking-widest uppercase">
        POWERED BY <span className="text-primary">Boardnify</span>
      </p>

    </div>
  );
}
