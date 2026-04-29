import React, { useState, useEffect } from 'react';
import { Menu, Search, MoreVertical, Plus, Image as ImageIcon, Filter, X, CheckCircle2, Clock, Trash2, Loader2, Maximize2 } from 'lucide-react';
import { useStore } from '../store';
import FeatureFeedback from './FeatureFeedback';
import { supabase } from '../supabase';
import { useAuth } from '../AuthContext';
import { AnimatePresence, motion } from 'framer-motion';

export default function StyleFrames() {
  const { user } = useAuth();
  // Client mode detection
  const clientToken = localStorage.getItem('boardnify_client_token');
  const clientName = localStorage.getItem('boardnify_client_name');
  const isClient = !!clientToken;

  const [frames, setFrames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [selectedFrame, setSelectedFrame] = useState(null);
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
        <div className="flex items-center gap-3 text-gray-500">
          <FeatureFeedback feature="styleframes" isDesigner={!isClient} />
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

// --- Modal Components ---

const UploadModal = ({ isOpen, onClose, onUpload }) => {
  const [file, setFile] = useState(null);
  const [caption, setCaption] = useState('');
  const [status, setStatus] = useState('review');
  const [isUploading, setIsUploading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!file) return;
    setIsUploading(true);
    await onUpload(file, caption, status);
    setIsUploading(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={onClose} className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-3xl p-8 w-full max-w-sm relative z-10 shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-bold text-darkText">Upload Frame</h3>
          <button onClick={onClose} className="p-2 bg-softBg rounded-full text-gray-400"><X size={20} /></button>
        </div>

        <div className="space-y-5">
          <div className="border-2 border-dashed border-border rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:border-primary transition-colors bg-softBg/30 relative">
            <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => setFile(e.target.files[0])} />
            {file ? (
              <p className="text-sm font-bold text-primary truncate w-full">{file.name}</p>
            ) : (
              <>
                <ImageIcon size={32} className="text-primary/40 mb-2" />
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Select Image</p>
              </>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Caption</label>
            <input 
              value={caption} onChange={(e) => setCaption(e.target.value)}
              className="w-full bg-softBg border-none rounded-xl px-4 py-3 text-darkText outline-none"
              placeholder="Frame title or description"
            />
          </div>

          <button 
            onClick={handleSubmit} disabled={isUploading || !file}
            className="w-full bg-primary text-white font-bold py-4 rounded-xl shadow-lg shadow-primary/30 mt-4 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isUploading ? <Loader2 className="animate-spin" size={20} /> : <Plus size={20} />}
            <span>{isUploading ? 'Uploading...' : 'Add Frame'}</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const PreviewModal = ({ frame, isOpen, onClose, onStatusUpdate, onDelete, isClient = false }) => {
  if (!isOpen || !frame) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 overflow-auto flex flex-col">
        <div className="flex justify-between items-center p-6 bg-gradient-to-b from-black/50 to-transparent fixed top-0 inset-x-0 z-10">
          <button onClick={onClose} className="p-2 bg-white/10 rounded-full text-white backdrop-blur-md"><X size={24} /></button>
          {!isClient && (
            <div className="flex gap-2">
              <button onClick={() => onDelete(frame.id)} className="p-2 bg-red-500/20 text-red-500 rounded-full backdrop-blur-md"><Trash2 size={24} /></button>
            </div>
          )}
        </div>

        <div className="flex-1 flex items-center justify-center p-4">
          <img src={frame.image_url} alt={frame.caption} className="max-w-full max-h-[80vh] object-contain shadow-2xl rounded-lg" />
        </div>

        <div className="p-8 bg-white rounded-t-3xl space-y-6">
          <div>
            <h3 className="text-2xl font-bold text-darkText mb-2">{frame.caption || 'Untitled Frame'}</h3>
            <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
              frame.status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
            }`}>
              {frame.status}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => onStatusUpdate(frame.id, 'approved')}
              className={`flex flex-col items-center gap-3 p-4 rounded-2xl border-2 transition-all ${
                frame.status === 'approved' ? 'border-green-500 bg-green-50' : 'border-border hover:border-green-300'
              }`}
            >
              <CheckCircle2 size={24} className={frame.status === 'approved' ? 'text-green-600' : 'text-gray-300'} />
              <span className="text-sm font-bold text-darkText">Approve</span>
            </button>
            <button 
              onClick={() => onStatusUpdate(frame.id, 'review')}
              className={`flex flex-col items-center gap-3 p-4 rounded-2xl border-2 transition-all ${
                frame.status === 'review' ? 'border-blue-500 bg-blue-50' : 'border-border hover:border-blue-300'
              }`}
            >
              <Clock size={24} className={frame.status === 'review' ? 'text-blue-600' : 'text-gray-300'} />
              <span className="text-sm font-bold text-darkText">In Review</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// --- Main Page ---

  useEffect(() => {
    if (designerId) fetchFrames();
  }, [designerId]);

  const fetchFrames = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('style_frames')
      .select('*')
      .eq('designer_id', designerId)
      .order('created_at', { ascending: false });
    
    if (data) setFrames(data);
    setLoading(false);
  };

  const handleUpload = async (file, caption, status) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `${user.id}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('style-frames')
      .upload(filePath, file);

    if (uploadError) return alert('Upload failed');

    const { data: { publicUrl } } = supabase.storage
      .from('style-frames')
      .getPublicUrl(filePath);

    const { data, error } = await supabase
      .from('style_frames')
      .insert({
        designer_id: user.id,
        image_url: publicUrl,
        caption,
        status
      })
      .select();

    if (!error) setFrames([data[0], ...frames]);
  };

  const handleStatusUpdate = async (id, newStatus) => {
    setFrames(prev => prev.map(f => f.id === id ? { ...f, status: newStatus } : f));
    if (selectedFrame?.id === id) setSelectedFrame({ ...selectedFrame, status: newStatus });
    
    await supabase.from('style_frames').update({ status: newStatus }).eq('id', id);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this frame?')) {
      setFrames(prev => prev.filter(f => f.id !== id));
      setSelectedFrame(null);
      await supabase.from('style_frames').delete().eq('id', id);
    }
  };

  const filteredFrames = frames.filter(f => {
    if (filter === 'all') return true;
    return f.status === filter;
  });

  return (
    <div className="min-h-full bg-white relative pb-32">
      <TopBar />
      
      <div className="px-6 py-6">
        <header className="mb-8">
          <h2 className="text-3xl font-bold text-darkText mb-1">Style Frames</h2>
          <p className="text-gray-500 text-sm">Visual direction & art review</p>
        </header>

        {/* Tab Filters */}
        <div className="flex bg-softBg rounded-xl p-1 mb-8">
          {['all', 'approved', 'review'].map((t) => (
            <button 
              key={t}
              onClick={() => setFilter(t)}
              className={`flex-1 text-sm font-bold py-3 rounded-lg transition-all capitalize ${
                filter === t ? 'bg-white text-primary shadow-sm' : 'text-gray-400 hover:text-darkText'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Image Grid */}
        <div className="grid grid-cols-2 gap-4">
          <AnimatePresence>
            {filteredFrames.map((frame, idx) => (
              <motion.div 
                key={frame.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                onClick={() => setSelectedFrame(frame)}
                className="group relative border border-border rounded-2xl overflow-hidden bg-white shadow-sm active:scale-95 transition-transform"
              >
                <div className="relative aspect-square overflow-hidden bg-gray-50">
                  <img src={frame.image_url} alt={frame.caption} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute top-2 right-2">
                    <span className={`text-[9px] font-bold px-2 py-1 rounded-full uppercase tracking-wider backdrop-blur-md ${
                      frame.status === 'review' ? 'bg-blue-500/20 text-blue-600' : 'bg-green-500/20 text-green-700'
                    }`}>
                      {frame.status}
                    </span>
                  </div>
                </div>
                <div className="p-3">
                  <h3 className="font-bold text-darkText text-xs truncate uppercase tracking-tighter">{frame.caption || 'Untitled Frame'}</h3>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {filteredFrames.length === 0 && !loading && (
            <div className="col-span-2 py-20 flex flex-col items-center text-gray-400 text-center">
              <ImageIcon size={48} strokeWidth={1} className="mb-4 opacity-20" />
              <p className="text-sm">No frames found in this category.</p>
            </div>
          )}
        </div>
      </div>

      {!isClient && (
        <button 
          onClick={() => setIsUploadOpen(true)}
          className="fixed bottom-24 right-6 w-14 h-14 bg-primary text-white rounded-full flex items-center justify-center shadow-lg shadow-primary/40 active:scale-90 transition-transform z-30"
        >
          <Plus size={28} />
        </button>
      )}

      <UploadModal isOpen={isUploadOpen} onClose={() => setIsUploadOpen(false)} onUpload={handleUpload} />
      
      <PreviewModal 
        frame={selectedFrame} 
        isOpen={!!selectedFrame} 
        isClient={isClient}
        onClose={() => setSelectedFrame(null)} 
        onStatusUpdate={handleStatusUpdate}
        onDelete={handleDelete}
      />

      <FeatureFeedback feature="styleframes" isDesigner={!isClient} />
    </div>
  );
}
