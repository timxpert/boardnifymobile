import React, { useState, useEffect } from 'react';
import { Layout } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../supabase';

export default function ClientAcceptInvite() {
  const navigate = useNavigate();
  const { token } = useParams();
  const [invite, setInvite] = useState(null);
  const [designer, setDesigner] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInviteDetails();
  }, [token]);

  const fetchInviteDetails = async () => {
    try {
      const { data: inviteData, error: inviteError } = await supabase
        .from('client_invites')
        .select('*')
        .eq('token', token)
        .single();
      
      if (inviteError) throw inviteError;
      setInvite(inviteData);

      const { data: designerData, error: designerError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', inviteData.designer_id)
        .single();
      
      if (designerError) throw designerError;
      setDesigner(designerData);
    } catch (err) {
      console.error('Error fetching invite:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDecline = async () => {
    await supabase.from('client_invites').update({ status: 'declined' }).eq('token', token);
    alert('Invite declined.');
    navigate('/');
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading invite...</div>;
  if (!invite) return <div className="min-h-screen flex items-center justify-center">Invite not found or expired.</div>;

  return (
    <div className="min-h-screen bg-[#FDFDFF] flex flex-col items-center py-12 px-6">
      <h1 className="text-3xl font-bold text-primary mb-12">Boardnify</h1>

      <div className="w-20 h-20 rounded-full overflow-hidden bg-gray-900 border-2 border-white shadow-sm mb-4">
        <img src={designer?.avatar_url || "https://i.pravatar.cc/150?img=47"} alt={designer?.username} className="w-full h-full object-cover" />
      </div>
      
      <h2 className="text-lg font-medium text-darkText text-center mb-1">{designer?.username}</h2>
      <p className="text-gray-600 text-center mb-8">has invited you to view their board.</p>

      <div className="w-full bg-primary/5 border border-primary/10 rounded-2xl p-5 mb-8">
        <div className="flex items-center gap-3 mb-4">
          <Layout className="text-primary" size={24} />
          <span className="text-sm font-semibold text-gray-600 tracking-widest uppercase">ACTIVE PROJECT</span>
        </div>
        
        <h3 className="text-lg font-semibold text-darkText mb-1">Modern Penthouse Concept</h3>
        <p className="text-sm text-gray-600 mb-4">Interior Design • Spring 2024 Collection</p>

        <div className="grid grid-cols-3 gap-2 h-24">
          <div className="bg-gray-200 rounded-lg overflow-hidden">
             <img src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&q=80&w=300&h=300" alt="Preview 1" className="w-full h-full object-cover" />
          </div>
          <div className="bg-gray-200 rounded-lg overflow-hidden">
             <img src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&q=80&w=300&h=300" alt="Preview 2" className="w-full h-full object-cover" />
          </div>
          <div className="bg-primary/20 rounded-lg overflow-hidden relative">
             <img src="https://images.unsplash.com/photo-1600607687644-b048bedfb8ea?auto=format&fit=crop&q=80&w=300&h=300" alt="Preview 3" className="w-full h-full object-cover mix-blend-multiply opacity-50" />
          </div>
        </div>
      </div>

      <div className="w-full space-y-3 mt-auto">
        <button 
          onClick={() => navigate(`/invite/${token}/welcome`)}
          className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm"
        >
          <span>Accept invite</span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        </button>
        <button 
          onClick={handleDecline}
          className="w-full bg-white border border-border text-primary font-medium py-3.5 rounded-xl transition-colors hover:bg-gray-50 shadow-sm"
        >
          Decline
        </button>
      </div>

      <p className="text-xs text-gray-500 mt-10">
        Secure collaboration powered by <span className="font-bold text-gray-600">Boardnify</span>
      </p>

    </div>
  );
}
