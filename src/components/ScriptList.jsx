import React, { useState, useEffect } from 'react';
import { Menu, Plus, FileText, ChevronRight, X, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import FeatureFeedback from './FeatureFeedback';
import { supabase } from '../supabase';
import { useAuth } from '../AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

export default function ScriptList() {
  const navigate = useNavigate();
  const { user } = useAuth();
  // Client mode detection
  const clientToken = localStorage.getItem('boardnify_client_token');
  const clientName = localStorage.getItem('boardnify_client_name');
  const isClient = !!clientToken;

  const [scripts, setScripts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [designerId, setDesignerId] = useState(isClient ? null : user?.id);

  useEffect(() => {
    if (isClient && !designerId) {
      fetchDesignerId();
    }
  }, [isClient, designerId]);

  const fetchDesignerId = async () => {
    const { data } = await supabase.from('client_invites').select('designer_id').eq('token', clientToken).single();
    if (data) setDesignerId(data.designer_id);
  };

  const TopBar = () => {
    const { setDrawerOpen } = useStore();
    const { profile } = useAuth();
    return (
      <div className="flex justify-between items-center px-6 py-4 bg-white sticky top-0 z-20 border-b border-border shadow-sm">
        <div className="flex items-center gap-4">
          <button onClick={() => setDrawerOpen(true)} className="text-primary p-1 -ml-1">
            <Menu size={24} />
          </button>
          <h1 className="text-xl font-bold text-primary">Boardnify</h1>
        </div>
        <div className="flex items-center gap-3">
          <FeatureFeedback feature="script" isDesigner={!isClient} />
          <div className="flex items-center gap-2 ml-1">
            <div className="text-right hidden xs:block">
              <p className="text-[10px] font-bold text-darkText leading-tight">{isClient ? clientName : profile?.username}</p>
              <p className="text-[9px] text-gray-400 uppercase tracking-tighter">{isClient ? 'Client' : 'Designer'}</p>
            </div>
            <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-200 border border-white">
              <img src={isClient ? `https://ui-avatars.com/api/?name=${clientName}&background=B4A5FA&color=fff` : (profile?.avatar_url || "https://i.pravatar.cc/150?img=11")} alt="Avatar" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>
      </div>
    );
  };

const ScriptModal = ({ isOpen, onClose, onAdd }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!title.trim()) return;
    setLoading(true);
    await onAdd({ title, content });
    setLoading(false);
    onClose();
    setTitle('');
    setContent('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: 'spring', damping: 25, stiffness: 300 }} className="bg-white rounded-t-[32px] w-full p-8 relative z-10 shadow-2xl">
        <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-6" />
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-bold text-darkText">New Script</h3>
          <button onClick={onClose} className="p-2 bg-softBg rounded-full text-gray-400"><X size={20} /></button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Script Title</label>
            <input 
              value={title} onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-softBg border-none rounded-xl px-4 py-4 text-darkText outline-none font-medium"
              placeholder="e.g. Urban Rebrand Concept"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Initial Content (Optional)</label>
            <textarea 
              value={content} onChange={(e) => setContent(e.target.value)}
              className="w-full bg-softBg border-none rounded-xl px-4 py-4 text-darkText outline-none font-medium min-h-[120px]"
              placeholder="Paste your concept or script notes here..."
            />
          </div>
          <button 
            onClick={handleSubmit} disabled={loading}
            className="w-full bg-primary text-white font-bold py-4 rounded-xl shadow-lg shadow-primary/30 mt-4 flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : <Plus size={20} />}
            <span>{loading ? 'Creating...' : 'Create Script'}</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};

  useEffect(() => {
    if (designerId) fetchScripts();
  }, [designerId]);

  const fetchScripts = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('scripts')
      .select('*')
      .eq('designer_id', designerId)
      .order('created_at', { ascending: false });
    
    if (data) setScripts(data);
    setLoading(false);
  };

  const handleAddScript = async (newScript) => {
    const { data, error } = await supabase
      .from('scripts')
      .insert({
        designer_id: user.id,
        title: newScript.title,
        content: newScript.content
      })
      .select();

    if (!error && data) {
      setScripts([data[0], ...scripts]);
      navigate(`/script/${data[0].id}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFDFF] relative flex flex-col pb-32">
      <TopBar />
      <div className="px-6 py-8">
        <header className="mb-8">
          <h2 className="text-3xl font-bold text-darkText mb-1">Scripts</h2>
          <p className="text-gray-500 text-sm">Draft concepts and review voiceovers.</p>
        </header>
        
        <div className="space-y-4">
          <AnimatePresence>
            {scripts.map((script, idx) => (
               <motion.div 
                 key={script.id} 
                 initial={{ opacity: 0, x: -20 }}
                 animate={{ opacity: 1, x: 0 }}
                 transition={{ delay: idx * 0.05 }}
                 onClick={() => navigate(`/script/${script.id}`)}
                 className="bg-white border border-border rounded-2xl p-4 flex items-center justify-between shadow-sm cursor-pointer hover:border-primary/50 transition-all active:scale-[0.98]"
               >
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                        <FileText size={24} />
                     </div>
                     <div>
                        <h3 className="font-bold text-darkText text-[16px]">{script.title}</h3>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {new Date(script.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} • {script.content?.split(' ').length || 0} words
                        </p>
                     </div>
                  </div>
                  <ChevronRight size={20} className="text-gray-300" />
               </motion.div>
            ))}
          </AnimatePresence>

          {scripts.length === 0 && !loading && (
            <div className="py-20 flex flex-col items-center text-gray-400 text-center">
              <div className="w-20 h-20 bg-softBg rounded-full flex items-center justify-center mb-4">
                <FileText size={32} strokeWidth={1} />
              </div>
              <p className="text-sm font-medium">No scripts yet.<br/>Tap the + button to start drafting.</p>
            </div>
          )}
        </div>
      </div>

      {!isClient && (
        <button 
          onClick={() => setIsModalOpen(true)}
          className="fixed bottom-24 right-6 w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center shadow-lg shadow-primary/40 hover:bg-primary/90 transition-transform active:scale-90 z-20"
        >
          <Plus size={32} />
        </button>
      )}

      <ScriptModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onAdd={handleAddScript} />

      <FeatureFeedback feature="script" isDesigner={!isClient} />
    </div>
  );
}
