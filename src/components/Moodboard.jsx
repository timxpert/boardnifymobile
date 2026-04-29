import React, { useState, useEffect, useRef } from 'react';
import { Menu, Type, Image as ImageIcon, Square, MessageSquare, Hand, Play, Plus, Search, MoreVertical, Share2, LayoutGrid, Folder, Users, PenTool, MousePointer2, ZoomIn, ZoomOut, Maximize, X, Video, Link, FileText, Trash2 } from 'lucide-react';
import { useStore } from '../store';
import FeatureFeedback from './FeatureFeedback';
import { supabase } from '../supabase';
import { useAuth } from '../AuthContext';
import Draggable from 'react-draggable';
import { AnimatePresence, motion } from 'framer-motion';

export default function Moodboard() {
  const { user } = useAuth();
  // Client mode detection
  const clientToken = localStorage.getItem('boardnify_client_token');
  const clientName = localStorage.getItem('boardnify_client_name');
  const isClient = !!clientToken;

  const [elements, setElements] = useState([]);
  const [modalType, setModalType] = useState(null);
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
          <FeatureFeedback feature="moodboard" isDesigner={!isClient} />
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

// --- Element Components ---

const MoodboardElement = ({ element, onDragEnd, onDelete, isClient = false }) => {
  const nodeRef = useRef(null);

  const renderContent = () => {
    switch (element.type) {
      case 'text':
        return <p className="text-darkText font-medium text-lg leading-relaxed">{element.content?.text}</p>;
      case 'video':
        const videoId = element.content?.url?.split('v=')[1] || element.content?.url?.split('/').pop();
        return (
          <div className="aspect-video w-full rounded-lg overflow-hidden bg-black">
            <iframe 
              className="w-full h-full" 
              src={`https://www.youtube.com/embed/${videoId}`} 
              title="Video" frameBorder="0" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowFullScreen
            ></iframe>
          </div>
        );
      case 'document':
        return (
          <div className="flex gap-3 items-start">
            <div className="p-2 bg-primary/10 rounded-lg text-primary"><FileText size={20} /></div>
            <div>
              <h4 className="font-bold text-darkText text-sm">{element.content?.title}</h4>
              <p className="text-xs text-gray-500 mt-1">{element.content?.description}</p>
            </div>
          </div>
        );
      case 'link':
        return (
          <a href={element.content?.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-primary font-bold hover:underline">
            <Link size={16} />
            <span>{element.content?.label}</span>
          </a>
        );
      default:
        return null;
    }
  };

  return (
    <Draggable
      nodeRef={nodeRef}
      defaultPosition={{ x: element.position_x, y: element.position_y }}
      onStop={(e, data) => onDragEnd(element.id, data.x, data.y)}
      bounds="parent"
      handle=".drag-handle"
      disabled={isClient}
    >
      <div 
        ref={nodeRef} 
        className="absolute z-10 bg-white rounded-xl shadow-lg border border-border p-4 min-w-[200px] max-w-[300px] cursor-default group"
        onContextMenu={(e) => { 
          if (isClient) return;
          e.preventDefault(); 
          onDelete(element.id); 
        }}
      >
        {!isClient && (
          <>
            <div className="drag-handle absolute -top-3 -left-3 w-8 h-8 bg-primary text-white rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-move shadow-lg">
              <Hand size={14} />
            </div>
            <button 
              onClick={() => onDelete(element.id)}
              className="absolute -top-3 -right-3 w-8 h-8 bg-red-500 text-white rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
            >
              <Trash2 size={14} />
            </button>
          </>
        )}
        {renderContent()}
      </div>
    </Draggable>
  );
};

// --- Modal Component ---

const ElementModal = ({ type, isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({});

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={onClose} className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-3xl p-8 w-full max-w-sm relative z-10 shadow-2xl">
        <h3 className="text-2xl font-bold text-darkText mb-6 capitalize">Add {type}</h3>
        
        <div className="space-y-4">
          {type === 'text' && (
            <textarea 
              autoFocus className="w-full bg-softBg rounded-xl p-4 min-h-[120px] outline-none" 
              placeholder="Type something..." onChange={(e) => setFormData({ text: e.target.value })}
            />
          )}
          {type === 'video' && (
            <input 
              autoFocus className="w-full bg-softBg rounded-xl p-4 outline-none" 
              placeholder="YouTube URL" onChange={(e) => setFormData({ url: e.target.value })}
            />
          )}
          {type === 'document' && (
            <>
              <input className="w-full bg-softBg rounded-xl p-4 outline-none" placeholder="Title" onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
              <textarea className="w-full bg-softBg rounded-xl p-4 outline-none" placeholder="Description" onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
            </>
          )}
          {type === 'link' && (
            <>
              <input className="w-full bg-softBg rounded-xl p-4 outline-none" placeholder="Label" onChange={(e) => setFormData({ ...formData, label: e.target.value })} />
              <input className="w-full bg-softBg rounded-xl p-4 outline-none" placeholder="URL" onChange={(e) => setFormData({ ...formData, url: e.target.value })} />
            </>
          )}
          
          <button 
            onClick={() => onSave(formData)}
            className="w-full bg-primary text-white font-bold py-4 rounded-xl shadow-lg mt-4"
          >
            Add to Board
          </button>
        </div>
      </motion.div>
    </div>
  );
};

// --- Main Page ---

  useEffect(() => {
    if (designerId) fetchElements();
  }, [designerId]);

  const fetchElements = async () => {
    const { data } = await supabase.from('moodboard_elements').select('*').eq('designer_id', designerId);
    if (data) setElements(data);
  };

  const handleAddElement = async (content) => {
    const newElement = {
      designer_id: designerId,
      type: modalType,
      content,
      position_x: 100,
      position_y: 100
    };

    const { data, error } = await supabase.from('moodboard_elements').insert(newElement).select();
    if (!error) {
      setElements([...elements, data[0]]);
      setModalType(null);
    }
  };

  const handleDragEnd = async (id, x, y) => {
    await supabase.from('moodboard_elements').update({ position_x: x, position_y: y }).eq('id', id);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Remove from moodboard?')) {
      setElements(elements.filter(e => e.id !== id));
      await supabase.from('moodboard_elements').delete().eq('id', id);
    }
  };

  return (
    <div className="min-h-screen bg-white relative flex flex-col overflow-hidden">
      <TopBar />
      
      <div className="flex-1 flex relative">
        {/* Left Sidebar */}
        <div className="w-16 border-r border-border bg-white z-10 flex flex-col items-center py-6 gap-8 text-gray-500">
          <button className="w-10 h-10 flex items-center justify-center rounded-lg bg-softBg text-primary"><LayoutGrid size={20} /></button>
          <button className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-50"><Folder size={20} /></button>
          <button className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-50"><Share2 size={20} /></button>
          <button className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-50"><Users size={20} /></button>
        </div>

        {/* Canvas Area */}
        <div className="flex-1 relative overflow-hidden bg-white" style={{
          backgroundImage: 'radial-gradient(#E5E0FF 2px, transparent 2px)',
          backgroundSize: '32px 32px'
        }}>
          {elements.map(el => (
            <MoodboardElement key={el.id} element={el} isClient={isClient} onDragEnd={handleDragEnd} onDelete={handleDelete} />
          ))}

          {elements.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-gray-400 pointer-events-none">
              <p className="text-lg">Canvas is empty. Add some inspiration!</p>
            </div>
          )}
        </div>

        {/* Floating Toolbar */}
        {!isClient && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white/80 backdrop-blur-lg rounded-full shadow-2xl border border-border px-4 py-3 flex items-center gap-4 z-20">
             <button onClick={() => setModalType('text')} className="p-2 text-primary hover:bg-softBg rounded-full transition-colors"><Type size={20} /></button>
             <button onClick={() => setModalType('video')} className="p-2 text-primary hover:bg-softBg rounded-full transition-colors"><Video size={20} /></button>
             <button onClick={() => setModalType('document')} className="p-2 text-primary hover:bg-softBg rounded-full transition-colors"><FileText size={20} /></button>
             <button onClick={() => setModalType('link')} className="p-2 text-primary hover:bg-softBg rounded-full transition-colors"><Link size={20} /></button>
             <div className="w-px h-6 bg-border mx-1" />
             <button className="p-3 bg-primary text-white rounded-full shadow-lg shadow-primary/30 active:scale-95 transition-transform">
                <Plus size={24} />
             </button>
          </div>
        )}

        <ElementModal 
          type={modalType} 
          isOpen={!!modalType} 
          onClose={() => setModalType(null)} 
          onSave={handleAddElement} 
        />

        <FeatureFeedback feature="moodboard" isDesigner={!isClient} />
      </div>
    </div>
  );
}
