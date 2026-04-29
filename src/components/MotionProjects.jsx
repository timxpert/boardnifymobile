import React, { useState, useEffect } from 'react';
import { Menu, Search, Download, Play, MoreVertical, Plus, X, Loader2, CheckCircle2, ChevronRight, Video, Link as LinkIcon, FileVideo, ChevronLeft } from 'lucide-react';
import { useStore } from '../store';
import FeatureFeedback from './FeatureFeedback';
import { supabase } from '../supabase';
import { useAuth } from '../AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

export default function MotionProjects() {
  const { user } = useAuth();
  // Client mode detection
  const clientToken = localStorage.getItem('boardnify_client_token');
  const clientName = localStorage.getItem('boardnify_client_name');
  const isClient = !!clientToken;

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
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
          <FeatureFeedback feature="motion" isDesigner={!isClient} />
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

// --- Modals ---

const AddProjectModal = ({ isOpen, onClose, onAdd }) => {
  const [title, setTitle] = useState('');
  const [type, setType] = useState('upload'); // 'upload' | 'embed'
  const [file, setFile] = useState(null);
  const [embedUrl, setEmbedUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!title.trim()) return;
    setLoading(true);
    await onAdd({ title, type, file, embedUrl, notes });
    setLoading(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={onClose} className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-[32px] p-8 w-full max-w-sm relative z-10 shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-bold text-darkText">New Project</h3>
          <button onClick={onClose} className="p-2 bg-softBg rounded-full text-gray-400"><X size={20} /></button>
        </div>

        <div className="space-y-5">
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Project Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-softBg border-none rounded-xl px-4 py-3 text-sm font-bold" placeholder="e.g. Brand Film 2024" />
          </div>

          <div className="flex bg-softBg p-1 rounded-xl">
            <button onClick={() => setType('upload')} className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all ${type === 'upload' ? 'bg-white text-primary shadow-sm' : 'text-gray-400'}`}>Upload File</button>
            <button onClick={() => setType('embed')} className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all ${type === 'embed' ? 'bg-white text-primary shadow-sm' : 'text-gray-400'}`}>Embed Link</button>
          </div>

          {type === 'upload' ? (
            <div className="border-2 border-dashed border-border rounded-xl p-6 flex flex-col items-center justify-center text-center bg-softBg/30 relative cursor-pointer hover:border-primary transition-colors">
              <input type="file" accept="video/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => setFile(e.target.files[0])} />
              {file ? (
                <p className="text-xs font-bold text-primary truncate w-full">{file.name}</p>
              ) : (
                <>
                  <FileVideo size={24} className="text-primary/40 mb-2" />
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Select MP4/MOV</p>
                </>
              )}
            </div>
          ) : (
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Vimeo / YouTube URL</label>
              <input value={embedUrl} onChange={(e) => setEmbedUrl(e.target.value)} className="w-full bg-softBg border-none rounded-xl px-4 py-3 text-sm" placeholder="https://..." />
            </div>
          )}

          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Initial Version Notes</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full bg-softBg border-none rounded-xl px-4 py-3 text-sm h-20" placeholder="What changed in this version?" />
          </div>

          <button onClick={handleSubmit} disabled={loading || (type === 'upload' && !file) || (type === 'embed' && !embedUrl)} className="w-full bg-primary text-white font-bold py-4 rounded-xl shadow-lg shadow-primary/30 flex items-center justify-center gap-2 disabled:opacity-50">
            {loading ? <Loader2 className="animate-spin" size={20} /> : <Plus size={20} />}
            <span>{loading ? 'Creating...' : 'Create Project'}</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};

// --- Video Detail Component ---

const ProjectDetail = ({ project, onClose, onUpdate, isClient = false }) => {
  const [versions, setVersions] = useState([]);
  const [activeTab, setActiveTab] = useState('player'); // 'player' | 'versions'
  const [isUploadingVersion, setIsUploadingVersion] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    fetchVersions();
  }, [project.id]);

  const fetchVersions = async () => {
    const { data } = await supabase
      .from('motion_versions')
      .select('*')
      .eq('project_id', project.id)
      .order('version_number', { ascending: false });
    if (data) setVersions(data);
  };

  const currentVersion = versions.find(v => v.is_current) || versions[0];

  const handleNewVersion = async (file) => {
    if (!file) return;
    setIsUploadingVersion(true);
    
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `${user.id}/${fileName}`;

    await supabase.storage.from('motion-videos').upload(filePath, file);
    const { data: { publicUrl } } = supabase.storage.from('motion-videos').getPublicUrl(filePath);

    await supabase.from('motion_versions').update({ is_current: false }).eq('project_id', project.id);

    await supabase.from('motion_versions').insert({
      project_id: project.id,
      version_number: versions.length + 1,
      video_url: publicUrl,
      notes: 'New version upload',
      is_current: true
    });

    fetchVersions();
    setIsUploadingVersion(false);
  };

  if (!currentVersion) return null;

  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col">
      <div className="flex items-center justify-between p-6 border-b border-border bg-white">
        <button onClick={onClose} className="p-2 bg-softBg rounded-full text-gray-400"><ChevronLeft size={24} /></button>
        <div className="text-center">
          <h3 className="font-bold text-darkText leading-none">{project.title}</h3>
          <span className="text-[10px] font-bold text-primary uppercase tracking-widest mt-1 inline-block">Version {currentVersion.version_number}</span>
        </div>
        <button className="p-2 text-gray-400"><MoreVertical size={20} /></button>
      </div>

      <div className="flex-1 overflow-y-auto pb-24">
        {activeTab === 'player' ? (
          <div className="p-6 space-y-6">
            <div className="rounded-2xl overflow-hidden shadow-2xl bg-black aspect-video relative">
              {currentVersion.video_url ? (
                <video src={currentVersion.video_url} controls className="w-full h-full" />
              ) : (
                <iframe src={currentVersion.embed_url} className="w-full h-full" allowFullScreen />
              )}
            </div>

            <div className="bg-softBg rounded-2xl p-6">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Version Notes</h4>
              <p className="text-darkText text-sm leading-relaxed">{currentVersion.notes || 'No notes for this version.'}</p>
            </div>

            <div className="flex gap-4">
              <a 
                href={currentVersion.video_url || currentVersion.embed_url} 
                target="_blank" 
                rel="noreferrer"
                className="flex-1 bg-primary text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-3 shadow-lg shadow-primary/20"
              >
                <Download size={20} />
                <span>Download Assets</span>
              </a>
            </div>
          </div>
        ) : (
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-bold text-darkText">Version History</h4>
              {!isClient && (
                <div className="relative">
                  <input type="file" accept="video/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handleNewVersion(e.target.files[0])} />
                  <button disabled={isUploadingVersion} className="text-primary text-xs font-bold flex items-center gap-1">
                    {isUploadingVersion ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                    UPLOAD NEW
                  </button>
                </div>
              )}
            </div>
            {versions.map(v => (
              <div key={v.id} className={`p-4 rounded-xl border ${v.is_current ? 'border-primary bg-primary/5' : 'border-border'} flex items-center justify-between`}>
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${v.is_current ? 'bg-primary text-white' : 'bg-softBg text-gray-400'}`}>
                    {v.version_number}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-darkText">Version {v.version_number}</p>
                    <p className="text-[10px] text-gray-400 uppercase tracking-widest">{new Date(v.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
                <button className="text-gray-400 hover:text-primary"><Download size={18} /></button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="fixed bottom-0 inset-x-0 bg-white border-t border-border flex p-4 gap-4 z-10">
        <button onClick={() => setActiveTab('player')} className={`flex-1 py-4 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${activeTab === 'player' ? 'bg-primary text-white shadow-lg' : 'text-gray-400 hover:bg-softBg'}`}>Player</button>
        <button onClick={() => setActiveTab('versions')} className={`flex-1 py-4 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${activeTab === 'versions' ? 'bg-primary text-white shadow-lg' : 'text-gray-400 hover:bg-softBg'}`}>Versions</button>
      </div>
    </div>
  );
};

// --- Main List ---

  useEffect(() => {
    if (designerId) fetchProjects();
  }, [designerId]);

  const fetchProjects = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('motion_projects')
      .select(`
        *,
        motion_versions (*)
      `)
      .eq('designer_id', designerId)
      .order('created_at', { ascending: false });
    
    if (data) {
      const processed = data.map(p => ({
        ...p,
        currentVersion: p.motion_versions.find(v => v.is_current) || p.motion_versions[0]
      }));
      setProjects(processed);
    }
    setLoading(false);
  };

  const handleAddProject = async (vals) => {
    let finalUrl = vals.embedUrl;
    
    if (vals.type === 'upload' && vals.file) {
      const fileExt = vals.file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${user.id}/${fileName}`;
      await supabase.storage.from('motion-videos').upload(filePath, vals.file);
      const { data: { publicUrl } } = supabase.storage.from('motion-videos').getPublicUrl(filePath);
      finalUrl = publicUrl;
    }

    const { data: projData } = await supabase
      .from('motion_projects')
      .insert({ designer_id: designerId, title: vals.title })
      .select();

    if (projData) {
      await supabase
        .from('motion_versions')
        .insert({
          project_id: projData[0].id,
          version_number: 1,
          video_url: vals.type === 'upload' ? finalUrl : null,
          embed_url: vals.type === 'embed' ? finalUrl : null,
          notes: vals.notes,
          is_current: true
        });
      fetchProjects();
    }
  };

  return (
    <div className="min-h-screen bg-white relative pb-32">
      <TopBar />

      <div className="px-6 py-6">
        <header className="mb-8">
          <h2 className="text-3xl font-bold text-darkText mb-1">Motion Projects</h2>
          <p className="text-gray-500 text-sm">Review video edits and deliverables.</p>
        </header>

        <div className="space-y-6">
          <AnimatePresence>
            {projects.map((project, idx) => (
              <motion.div 
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                onClick={() => setSelectedProject(project)}
                className="border border-border rounded-[24px] overflow-hidden bg-white shadow-sm active:scale-[0.98] transition-all"
              >
                <div className="relative aspect-video bg-gray-900 group">
                  {project.currentVersion?.video_url ? (
                    <video src={project.currentVersion.video_url} className="w-full h-full object-cover opacity-60" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/20 to-darkText flex items-center justify-center">
                      <Video size={48} className="text-white/20" />
                    </div>
                  )}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-16 h-16 bg-white/10 backdrop-blur-xl rounded-full flex items-center justify-center text-white border border-white/20">
                       <Play fill="currentColor" size={24} className="ml-1" />
                    </div>
                  </div>
                  <div className="absolute top-4 right-4 bg-primary text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-lg">
                    V{project.currentVersion?.version_number || 1}
                  </div>
                </div>
                <div className="p-5 flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-darkText text-lg mb-1">{project.title}</h3>
                    <p className="text-xs text-gray-400 font-medium tracking-wide uppercase">Updated {new Date(project.updated_at || project.created_at).toLocaleDateString()}</p>
                  </div>
                  <button className="w-10 h-10 rounded-xl bg-softBg flex items-center justify-center text-primary">
                    <Download size={20} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {projects.length === 0 && !loading && (
            <div className="py-20 flex flex-col items-center text-gray-400 text-center">
              <Video size={64} strokeWidth={1} className="mb-4 opacity-10" />
              <p className="text-sm">No motion projects yet.<br/>Upload your first edit to get started.</p>
            </div>
          )}
        </div>
      </div>

      {!isClient && (
        <button 
          onClick={() => setIsAddOpen(true)}
          className="fixed bottom-24 right-6 w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center shadow-lg shadow-primary/40 active:scale-90 transition-transform z-30"
        >
          <Plus size={32} />
        </button>
      )}

      <AddProjectModal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} onAdd={handleAddProject} />
      
      {selectedProject && (
        <ProjectDetail 
          project={selectedProject} 
          isClient={isClient}
          onClose={() => setSelectedProject(null)}
          onUpdate={fetchProjects}
        />
      )}

      <FeatureFeedback feature="motion" isDesigner={!isClient} />
    </div>
  );
}
