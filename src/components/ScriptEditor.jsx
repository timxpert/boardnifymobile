import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ArrowLeft, Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, List, Loader2, CheckCircle2, ChevronLeft, Type } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import UnderlineExtension from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import { supabase } from '../supabase';
import { useAuth } from '../AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

const Toolbar = ({ editor }) => {
  if (!editor) return null;

  return (
    <div className="flex items-center justify-between px-4 py-2 border border-border rounded-xl mx-4 mt-4 bg-white shadow-sm sticky top-[72px] z-10 overflow-x-auto no-scrollbar">
      <div className="flex gap-1 items-center">
        <button 
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`w-10 h-10 flex items-center justify-center rounded-lg transition-colors ${editor.isActive('bold') ? 'bg-primary text-white' : 'text-darkText hover:bg-softBg'}`}
        >
          <Bold size={18} />
        </button>
        <button 
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`w-10 h-10 flex items-center justify-center rounded-lg transition-colors ${editor.isActive('italic') ? 'bg-primary text-white' : 'text-darkText hover:bg-softBg'}`}
        >
          <Italic size={18} />
        </button>
        <button 
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={`w-10 h-10 flex items-center justify-center rounded-lg transition-colors ${editor.isActive('underline') ? 'bg-primary text-white' : 'text-darkText hover:bg-softBg'}`}
        >
          <Underline size={18} />
        </button>
      </div>
      
      <div className="w-px h-6 bg-border mx-2"></div>
      
      <div className="flex gap-1 items-center">
        <button 
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
          className={`w-10 h-10 flex items-center justify-center rounded-lg transition-colors ${editor.isActive({ textAlign: 'left' }) ? 'bg-primary text-white' : 'text-gray-500 hover:bg-softBg'}`}
        >
          <AlignLeft size={18} />
        </button>
        <button 
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
          className={`w-10 h-10 flex items-center justify-center rounded-lg transition-colors ${editor.isActive({ textAlign: 'center' }) ? 'bg-primary text-white' : 'text-gray-500 hover:bg-softBg'}`}
        >
          <AlignCenter size={18} />
        </button>
        <button 
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
          className={`w-10 h-10 flex items-center justify-center rounded-lg transition-colors ${editor.isActive({ textAlign: 'right' }) ? 'bg-primary text-white' : 'text-gray-500 hover:bg-softBg'}`}
        >
          <AlignRight size={18} />
        </button>
      </div>
      
      <div className="w-px h-6 bg-border mx-2"></div>
      
      <button 
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        className={`w-10 h-10 flex items-center justify-center rounded-lg transition-colors ${editor.isActive('bulletList') ? 'bg-primary text-white' : 'text-gray-500 hover:bg-softBg'}`}
      >
        <List size={18} />
      </button>
    </div>
  );
};

export default function ScriptEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  // Client mode detection
  const clientToken = localStorage.getItem('boardnify_client_token');
  const isClient = !!clientToken;

  const [script, setScript] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState('saved'); // 'saved' | 'saving' | 'error'
  const [title, setTitle] = useState('');
  const lastSavedContent = useRef('');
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

  const editor = useEditor({
    extensions: [
      StarterKit,
      UnderlineExtension,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
    ],
    editable: !isClient,
    editorProps: {
      attributes: {
        class: 'prose prose-sm max-w-none focus:outline-none min-h-[500px] px-6 py-8 text-gray-800 leading-relaxed text-[16px]',
      },
    },
  });

  // Fetch script
  useEffect(() => {
    if (designerId && id) fetchScript();
  }, [designerId, id]);

  const fetchScript = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('scripts')
      .select('*')
      .eq('id', id)
      .eq('designer_id', designerId)
      .single();

    if (data && !error) {
      setScript(data);
      setTitle(data.title);
      if (editor && data.content) {
        editor.commands.setContent(data.content);
        lastSavedContent.current = data.content;
      }
    }
    setLoading(false);
  };

  // Auto-save logic
  const saveContent = useCallback(async () => {
    if (!editor || !id) return;
    
    const currentContent = editor.getHTML();
    if (currentContent === lastSavedContent.current) return;

    setSaveStatus('saving');
    const { error } = await supabase
      .from('scripts')
      .update({ 
        content: currentContent,
        updated_at: new Date()
      })
      .eq('id', id);

    if (!error) {
      setSaveStatus('saved');
      lastSavedContent.current = currentContent;
    } else {
      setSaveStatus('error');
    }
  }, [editor, id]);

  useEffect(() => {
    if (isClient) return;
    const interval = setInterval(saveContent, 3000);
    return () => clearInterval(interval);
  }, [saveContent, isClient]);

  const handleTitleBlur = async () => {
    if (title === script?.title) return;
    
    setSaveStatus('saving');
    const { error } = await supabase
      .from('scripts')
      .update({ title })
      .eq('id', id);

    if (!error) {
      setSaveStatus('saved');
      setScript(prev => ({ ...prev, title }));
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <Loader2 size={32} className="animate-spin text-primary" />
    </div>
  );

  return (
    <div className="min-h-screen bg-white relative flex flex-col pb-20">
      {/* Top Bar */}
      <div className="flex justify-between items-center px-4 py-4 border-b border-border bg-white sticky top-0 z-20 shadow-sm">
        <div className="flex items-center gap-3 flex-1 overflow-hidden">
          <button onClick={() => navigate('/scripts')} className="text-gray-400 hover:text-darkText p-2 hover:bg-softBg rounded-full transition-colors">
            <ChevronLeft size={24} />
          </button>
          <div className="flex-1">
            <input 
              type="text" 
              value={title}
              readOnly={isClient}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleTitleBlur}
              className={`text-darkText font-bold text-lg focus:outline-none w-full bg-transparent truncate ${isClient ? 'cursor-default' : ''}`}
              placeholder="Script Title"
            />
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {!isClient && (
            <div className="flex items-center gap-3 px-3 py-1.5 bg-softBg rounded-full border border-border/50">
              {saveStatus === 'saving' ? (
                <div className="flex items-center gap-1.5 text-primary">
                  <Loader2 size={12} className="animate-spin" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">Saving</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-green-600">
                  <CheckCircle2 size={12} />
                  <span className="text-[10px] font-bold uppercase tracking-wider">Saved</span>
                </div>
              )}
            </div>
          )}
          <FeatureFeedback feature="script" isDesigner={!isClient} />
        </div>
      </div>

      {!isClient && <Toolbar editor={editor} />}

      {/* Editor Content */}
      <div className="flex-1 overflow-y-auto">
        <EditorContent editor={editor} />
      </div>

      {/* Bottom Stats Bar */}
      <div className="fixed bottom-0 w-full max-w-[430px] bg-white border-t border-border flex items-center justify-between px-6 py-4 z-10 shadow-[0_-4px_12px_rgba(0,0,0,0.03)]">
        <div className="flex gap-8">
          <div className="flex flex-col">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-0.5">Words</span>
            <span className="text-darkText font-bold text-sm">{editor?.storage.characterCount?.words?.() || editor?.getText().split(/\s+/).filter(x => x).length || 0}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-0.5">Updated</span>
            <span className="text-darkText font-bold text-sm">
              {script?.updated_at ? new Date(script.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
            </span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-softBg flex items-center justify-center text-gray-400">
            <Type size={18} />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Standard</span>
            <span className="text-primary font-bold text-[10px] uppercase">Format</span>
          </div>
        </div>
      </div>

      <style>{`
        .prose p { margin-bottom: 1.5em; }
        .prose h1, .prose h2, .prose h3 { color: #5031D1; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; font-size: 14px; margin-top: 2em; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
