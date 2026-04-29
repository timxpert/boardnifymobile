import React from 'react';
import { NavLink } from 'react-router-dom';
import { useStore } from '../store';
import { X, Home, CheckSquare, Image as ImageIcon, Layout, FileText, Video, Settings, LogOut, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { supabase } from '../supabase';

export default function Sidebar({ isClient = false, featureAccess = null }) {
  const { isDrawerOpen, setDrawerOpen, settings, logout } = useStore();
  const [designer, setDesigner] = React.useState(null);

  React.useEffect(() => {
    if (isClient) {
      fetchDesignerInfo();
    }
  }, [isClient]);

  const fetchDesignerInfo = async () => {
    const clientToken = localStorage.getItem('boardnify_client_token');
    const { data: invite } = await supabase.from('client_invites').select('designer_id').eq('token', clientToken).single();
    if (invite) {
      const { data: profile } = await supabase.from('profiles').select('*').eq('id', invite.designer_id).single();
      if (profile) setDesigner(profile);
    }
  };

  const links = [
    { to: '/dashboard', icon: Home, label: 'Dashboard', show: !isClient },
    { to: '/tasks', icon: CheckSquare, label: 'Task Tracker', show: isClient ? featureAccess?.tasks : settings.showTaskTracker },
    { to: '/moodboard', icon: ImageIcon, label: 'Moodboard', show: isClient ? featureAccess?.moodboard : settings.showMoodboard },
    { to: '/style-frames', icon: Layout, label: 'Style Frames', show: isClient ? featureAccess?.styleframes : settings.showStyleFrames },
    { to: '/script', icon: FileText, label: 'Scripts', show: isClient ? featureAccess?.script : settings.showScript },
    { to: '/motion', icon: Video, label: 'Motion Projects', show: isClient ? featureAccess?.motion : settings.showMotion },
    { to: '/settings/clients', icon: Users, label: 'Clients', show: !isClient },
  ];

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 z-40"
            onClick={() => setDrawerOpen(false)}
          />
          <motion.div 
            initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
            transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
            className="absolute top-0 left-0 bottom-0 w-[280px] bg-white z-50 shadow-2xl flex flex-col"
          >
            <div className="p-6 flex items-center justify-between border-b border-border">
               <h2 className="text-xl font-bold text-primary">Boardnify</h2>
               <button onClick={() => setDrawerOpen(false)} className="text-gray-500 hover:text-darkText"><X size={24} /></button>
            </div>
            <div className="flex-1 overflow-y-auto py-4">
              {links.filter(l => l.show).map(link => (
                <NavLink 
                  key={link.to} 
                  to={link.to}
                  onClick={() => setDrawerOpen(false)}
                  className={({ isActive }) => `flex items-center gap-4 px-6 py-3 transition-colors ${isActive ? 'bg-[#F5F4FF] text-primary font-bold border-r-4 border-primary' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                  <link.icon size={20} />
                  <span>{link.label}</span>
                </NavLink>
              ))}
            </div>
            <div className="p-6 border-t border-border flex flex-col gap-4">
               <div className="flex items-center gap-3 mb-2">
                 <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-900 border border-border flex-shrink-0">
                   <img src={designer?.avatar_url || "https://i.pravatar.cc/150?img=11"} alt="Designer" className="w-full h-full object-cover" />
                 </div>
                 <div>
                   <p className="text-sm font-bold text-darkText leading-tight">{designer?.username || 'Alex Designer'}</p>
                   <p className="text-xs text-gray-500">{isClient ? 'Project Designer' : 'Pro Plan'}</p>
                 </div>
               </div>

               {!isClient && (
                 <NavLink 
                    to="/settings"
                    onClick={() => setDrawerOpen(false)}
                    className={({ isActive }) => `flex items-center gap-4 py-2 transition-colors ${isActive ? 'text-primary font-bold' : 'text-gray-600 hover:text-darkText'}`}
                  >
                    <Settings size={20} />
                    <span>Settings</span>
                  </NavLink>
               )}

               <button 
                 onClick={() => { 
                   if (isClient) {
                     localStorage.removeItem('boardnify_client_token');
                     localStorage.removeItem('boardnify_client_name');
                     window.location.href = '/';
                   } else {
                     logout(); 
                   }
                   setDrawerOpen(false); 
                 }} 
                 className="flex items-center gap-4 py-2 text-red-500 font-medium hover:text-red-600 transition-colors"
               >
                  <LogOut size={20} />
                  <span>{isClient ? 'Exit Board' : 'Log Out'}</span>
               </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
