import React, { useEffect, useState } from 'react';
import { Menu, Plus, LayoutGrid, CheckSquare, FileText, MessageSquare, Image as ImageIcon, Video, Clock } from 'lucide-react';
import { useStore } from '../store';
import { supabase } from '../supabase';
import { useAuth } from '../AuthContext';
import { formatDistanceToNow } from 'date-fns';

const TopBar = () => {
  const { setDrawerOpen } = useStore();
  const { profile } = useAuth();
  return (
    <div className="flex justify-between items-center px-6 py-4 bg-white border-b border-border sticky top-0 z-10">
      <button onClick={() => setDrawerOpen(true)} className="text-primary p-1 -ml-1">
        <Menu size={24} />
      </button>
      <h1 className="text-xl font-bold text-primary ml-4">Boardnify</h1>
      <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-200 border border-white">
        <img 
          src={profile?.avatar_url || "https://i.pravatar.cc/150?img=11"} 
          alt="Avatar" 
          className="w-full h-full object-cover" 
        />
      </div>
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, loading }) => (
  <div className="bg-softBg rounded-xl p-4 flex flex-col justify-between aspect-[4/3]">
    <div className="w-8 h-8 rounded text-primary flex items-center justify-center">
      <Icon size={24} strokeWidth={2.5} />
    </div>
    <div>
      <p className="text-[10px] font-bold text-gray-500 tracking-wider mb-0.5 leading-tight uppercase">{label}</p>
      {loading ? (
        <div className="h-8 w-12 bg-gray-200 animate-pulse rounded"></div>
      ) : (
        <p className="text-2xl font-bold text-primary">{value}</p>
      )}
    </div>
  </div>
);

export default function Dashboard() {
  const { user, profile } = useAuth();
  const [stats, setStats] = useState({
    tasks: 0,
    moodboards: 0,
    scripts: 0,
    styleframes: 0,
    feedback: 0
  });
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Counts in Parallel
      const [
        { count: taskCount },
        { count: moodboardCount },
        { count: scriptCount },
        { count: styleFrameCount },
        { count: feedbackCount }
      ] = await Promise.all([
        supabase.from('tasks').select('*', { count: 'exact', head: true }).eq('designer_id', user.id),
        supabase.from('moodboard_elements').select('*', { count: 'exact', head: true }).eq('designer_id', user.id),
        supabase.from('scripts').select('*', { count: 'exact', head: true }).eq('designer_id', user.id),
        supabase.from('style_frames').select('*', { count: 'exact', head: true }).eq('designer_id', user.id),
        supabase.from('feedback').select('*', { count: 'exact', head: true }).eq('designer_id', user.id).eq('is_read', false)
      ]);

      setStats({
        tasks: taskCount || 0,
        moodboards: moodboardCount || 0,
        scripts: scriptCount || 0,
        styleframes: styleFrameCount || 0,
        feedback: feedbackCount || 0
      });

      // 2. Fetch Recent Activity (Simulated multi-table fetch for demo, normally would use a view or dedicated activity table)
      const [tasks, scripts, frames, motion] = await Promise.all([
        supabase.from('tasks').select('id, title, created_at').eq('designer_id', user.id).order('created_at', { ascending: false }).limit(5),
        supabase.from('scripts').select('id, title, created_at').eq('designer_id', user.id).order('created_at', { ascending: false }).limit(5),
        supabase.from('style_frames').select('id, caption, created_at').eq('designer_id', user.id).order('created_at', { ascending: false }).limit(5),
        supabase.from('motion_projects').select('id, title, created_at').eq('designer_id', user.id).order('created_at', { ascending: false }).limit(5)
      ]);

      const combined = [
        ...(tasks.data || []).map(t => ({ ...t, type: 'task', desc: `New task added: ${t.title}` })),
        ...(scripts.data || []).map(s => ({ ...s, type: 'script', desc: `Script created: ${s.title}` })),
        ...(frames.data || []).map(f => ({ ...f, type: 'styleframe', desc: `Frame uploaded: ${f.caption || 'Untitled'}` })),
        ...(motion.data || []).map(m => ({ ...m, type: 'motion', desc: `Motion project started: ${m.title}` }))
      ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 10);

      setActivity(combined);
    } catch (err) {
      console.error('Error fetching dashboard data:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'task': return <CheckSquare size={20} className="text-blue-500" />;
      case 'script': return <FileText size={20} className="text-purple-500" />;
      case 'styleframe': return <ImageIcon size={20} className="text-pink-500" />;
      case 'motion': return <Video size={20} className="text-orange-500" />;
      default: return <Clock size={20} className="text-gray-500" />;
    }
  };

  return (
    <div className="min-h-full bg-white relative">
      <TopBar />
      
      <div className="px-6 py-6 space-y-8 pb-24">
        <header>
          <h2 className="text-[28px] leading-tight font-bold text-darkText mb-2">
            {getGreeting()},<br/>{profile?.username || 'Creative'}.
          </h2>
          <p className="text-sm text-gray-500 leading-relaxed">Here is what's happening with your projects today.</p>
        </header>

        {/* Stat Cards Grid */}
        <div className="grid grid-cols-2 gap-4">
          <StatCard icon={LayoutGrid} label="Active Projects" value={stats.tasks + stats.moodboards} loading={loading} />
          <StatCard icon={ImageIcon} label="Moodboards" value={stats.moodboards} loading={loading} />
          <StatCard icon={FileText} label="Scripts" value={stats.scripts} loading={loading} />
          <StatCard icon={MessageSquare} label="Pending Feedback" value={stats.feedback} loading={loading} />
        </div>

        {/* Recent Activity */}
        <div className="border border-border rounded-xl p-5 mb-8 bg-white shadow-sm min-h-[300px]">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-semibold text-lg text-darkText">Recent Activity</h3>
            <button className="text-xs font-semibold text-primary tracking-wider">VIEW ALL</button>
          </div>

          <div className="space-y-6">
            {loading ? (
              // Skeleton Loading
              [1, 2, 3].map(i => (
                <div key={i} className="flex gap-4 animate-pulse">
                  <div className="w-12 h-12 rounded-lg bg-gray-100 flex-shrink-0"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-100 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-50 rounded w-1/2"></div>
                  </div>
                </div>
              ))
            ) : activity.length > 0 ? (
              activity.map((item, idx) => (
                <React.Fragment key={`${item.type}-${item.id}`}>
                  <div className="flex gap-4">
                    <div className="w-12 h-12 rounded-lg bg-softBg flex-shrink-0 flex items-center justify-center shadow-inner">
                      {getActivityIcon(item.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-semibold text-sm text-darkText line-clamp-1">{item.desc}</h4>
                        <span className="text-[10px] text-gray-400 whitespace-nowrap ml-2">
                          {formatDistanceToNow(new Date(item.created_at))} ago
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">{item.type}</p>
                    </div>
                  </div>
                  {idx < activity.length - 1 && <div className="h-px bg-border w-full"></div>}
                </React.Fragment>
              ))
            ) : (
              <div className="py-12 flex flex-col items-center justify-center text-center">
                <div className="w-20 h-20 bg-softBg rounded-full flex items-center justify-center mb-4">
                  <Clock size={32} className="text-primary/40" />
                </div>
                <p className="text-sm text-gray-500">No activity yet. Start creating!</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* FAB */}
      <button className="fixed bottom-6 right-6 w-14 h-14 bg-primary text-white rounded-full flex items-center justify-center shadow-lg shadow-primary/30 hover:bg-primary/90 transition-transform hover:scale-105 z-20">
        <Plus size={24} />
      </button>
    </div>
  );
}
