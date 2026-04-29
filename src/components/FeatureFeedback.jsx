import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Mic, User, MessageSquare, CheckCircle2 } from 'lucide-react';
import { supabase } from '../supabase';
import { useAuth } from '../AuthContext';

export default function FeatureFeedback({ feature, isDesigner = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);
  const { user } = useAuth();
  
  // Client mode support
  const clientToken = localStorage.getItem('boardnify_client_token');
  const clientName = localStorage.getItem('boardnify_client_name');
  const effectiveDesignerId = isDesigner ? user?.id : null; // In client mode, we need to fetch designer_id from the invite
  const [designerId, setDesignerId] = useState(effectiveDesignerId);
  
  const storageKey = `feedback:${feature}`;
  
  useEffect(() => {
    if (isOpen) {
      fetchComments();
      if (isDesigner) markAsRead();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!designerId && clientToken) {
      fetchDesignerId();
    }
  }, [clientToken]);

  useEffect(() => {
    if (!designerId) return;

    const subscription = supabase
      .channel(`feedback:${feature}:${designerId}`)
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'feedback',
        filter: `designer_id=eq.${designerId}`
      }, (payload) => {
        if (payload.new.feature === feature) {
          setComments(prev => [...prev, payload.new]);
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [designerId, feature]);

  const fetchDesignerId = async () => {
    const { data } = await supabase.from('client_invites').select('designer_id').eq('token', clientToken).single();
    if (data) setDesignerId(data.designer_id);
  };

  const fetchComments = async () => {
    if (!designerId) return;
    setLoading(true);
    const { data } = await supabase
      .from('feedback')
      .select('*')
      .eq('designer_id', designerId)
      .eq('feature', feature)
      .order('created_at', { ascending: true });
    
    if (data) setComments(data);
    setLoading(false);
  };

  const markAsRead = async () => {
    if (!designerId) return;
    await supabase
      .from('feedback')
      .update({ is_read: true })
      .eq('designer_id', designerId)
      .eq('feature', feature)
      .eq('is_read', false);
  };

  const handleSend = async () => {
    if (!inputText.trim() || !designerId) return;
    
    const newComment = {
      designer_id: designerId,
      client_token: clientToken,
      client_name: isDesigner ? 'Designer' : clientName,
      feature: feature,
      message: inputText,
      is_read: isDesigner
    };
    
    const { error } = await supabase.from('feedback').insert([newComment]);
    if (!error) setInputText('');
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await uploadVoiceNote(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingDuration(0);
      timerRef.current = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);
    } catch (err) {
      console.error('Error starting recording:', err);
      alert('Could not access microphone.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      clearInterval(timerRef.current);
    }
  };

  const uploadVoiceNote = async (blob) => {
    if (!designerId) return;
    
    const fileName = `${Date.now()}.webm`;
    const filePath = `${designerId}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('voice-notes')
      .upload(filePath, blob);

    if (uploadError) {
      console.error('Upload error:', uploadError);
      return;
    }

    const { data: { publicUrl } } = supabase.storage
      .from('voice-notes')
      .getPublicUrl(filePath);

    const newComment = {
      designer_id: designerId,
      client_token: clientToken,
      client_name: isDesigner ? 'Designer' : clientName,
      feature: feature,
      voice_note_url: publicUrl,
      is_read: isDesigner
    };
    
    await supabase.from('feedback').insert([newComment]);
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <>
      {isDesigner ? (
        <button 
          onClick={() => setIsOpen(true)}
          className="relative p-2 text-primary hover:bg-primary/5 rounded-full transition-colors"
        >
          <MessageSquare size={24} />
          {comments.some(c => !c.is_read && c.client_name !== 'Designer') && (
            <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-primary border-2 border-white rounded-full" />
          )}
        </button>
      ) : (
        <div className="fixed bottom-6 left-6 right-6 z-40">
          <button 
            onClick={() => setIsOpen(true)}
            className="w-full bg-primary text-white font-bold py-4 rounded-2xl shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
          >
            <MessageSquare size={20} />
            Leave feedback
          </button>
        </div>
      )}

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 z-50"
              onClick={() => setIsOpen(false)}
            />
            <motion.div 
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 right-0 bg-white rounded-t-[32px] z-[60] max-h-[80vh] flex flex-col shadow-2xl"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-darkText capitalize">{feature} Feedback</h3>
                  <p className="text-sm text-gray-500">
                    {isDesigner ? 'Client comments for this section' : 'Collaborate with your designer'}
                  </p>
                </div>
                <button onClick={() => setIsOpen(false)} className="p-2 bg-gray-50 rounded-full text-gray-400">
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {comments.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <MessageSquare size={48} className="mx-auto mb-4 opacity-20" />
                    <p>No feedback here yet.</p>
                  </div>
                ) : (
                  comments.map((comment) => (
                    <div key={comment.id} className={`flex flex-col ${comment.client_name === (isDesigner ? 'Designer' : clientName) ? 'items-end' : 'items-start'}`}>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">{comment.client_name}</span>
                        <span className="text-[11px] text-gray-300">
                          {new Date(comment.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                        <div className={`max-w-[85%] p-4 rounded-2xl text-sm ${
                          comment.client_name === (isDesigner ? 'Designer' : clientName) 
                          ? 'bg-primary text-white rounded-tr-none' 
                          : 'bg-gray-100 text-darkText rounded-tl-none'
                        }`}>
                          {comment.message}
                          {comment.voice_note_url && (
                            <div className="flex flex-col gap-2 min-w-[200px]">
                              <div className="flex items-center gap-2 mb-1">
                                <Mic size={14} className={comment.client_name === (isDesigner ? 'Designer' : clientName) ? 'text-white/60' : 'text-primary'} />
                                <span className={`text-[10px] font-bold uppercase tracking-wider ${comment.client_name === (isDesigner ? 'Designer' : clientName) ? 'text-white/60' : 'text-gray-400'}`}>Voice Note</span>
                              </div>
                              <audio controls src={comment.voice_note_url} className="w-full h-8 brightness-90 contrast-125" />
                            </div>
                          )}
                        </div>
                    </div>
                  ))
                )}
              </div>

              <div className="p-6 border-t border-gray-100 bg-gray-50/50">
                <div className="flex items-center gap-3 bg-white p-2 border border-gray-200 rounded-2xl">
                  {isRecording ? (
                    <div className="flex-1 flex items-center gap-3 px-2">
                      <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                      <span className="text-xs font-bold text-red-500 uppercase tracking-widest flex-1">Recording... {formatDuration(recordingDuration)}</span>
                      <button 
                        onClick={stopRecording}
                        className="p-2 bg-red-500 text-white rounded-xl shadow-md"
                      >
                        <CheckCircle2 size={18} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <button 
                        onClick={startRecording}
                        className="p-2 text-gray-400 hover:text-primary transition-colors"
                      >
                        <Mic size={20} />
                      </button>
                      <input 
                        type="text" 
                        placeholder="Type your feedback..."
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        className="flex-1 text-sm bg-transparent border-none focus:ring-0 placeholder:text-gray-400"
                      />
                      <button 
                        onClick={handleSend}
                        className="p-2 bg-primary text-white rounded-xl shadow-md shadow-primary/20"
                      >
                        <Send size={18} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
