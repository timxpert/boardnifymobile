import React, { useState } from 'react';
import { ArrowLeft, CheckSquare, Image as ImageIcon, Layout, FileText, Video } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Toggle = ({ active, onClick }) => (
  <div onClick={onClick} className={`w-[44px] h-6 rounded-full flex items-center px-0.5 transition-colors cursor-pointer flex-shrink-0 ${active ? 'bg-primary' : 'bg-gray-200'}`}>
    <div className={`w-5 h-5 bg-white rounded-full shadow-sm transform transition-transform ${active ? 'translate-x-5' : 'translate-x-0'}`}></div>
  </div>
);

export default function ClientPermissions() {
  const navigate = useNavigate();
  // Simulating pre-loaded data
  const [permissions, setPermissions] = useState({
    taskTracker: true,
    moodboard: true,
    styleFrames: false,
    script: true,
    motionProjects: false
  });

  const togglePermission = (key) => setPermissions(prev => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="min-h-screen bg-[#FDFDFF] flex flex-col pb-10">
      <div className="flex justify-between items-center px-6 py-4 bg-white sticky top-0 z-20 border-b border-border">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/settings/clients')} className="text-primary p-1 -ml-1">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-xl font-bold text-primary">Sarah Jenkins</h1>
        </div>
        <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-900 border border-white">
          <img src="https://i.pravatar.cc/150?img=44" alt="Avatar" className="w-full h-full object-cover" />
        </div>
      </div>

      <div className="px-6 py-8 flex-1">
        <p className="text-darkText text-[15px] mb-6">
          Choose what Sarah Jenkins can see.
        </p>

        <div className="space-y-4 mb-8">
          {[
            { key: 'taskTracker', icon: CheckSquare, title: 'Task Tracker', desc: 'Real-time project milestones' },
            { key: 'moodboard', icon: ImageIcon, title: 'Moodboard', desc: 'Visual direction and inspiration' },
            { key: 'styleFrames', icon: Layout, title: 'Style Frames', desc: 'Detailed design mockups' },
            { key: 'script', icon: FileText, title: 'Script', desc: 'Content and narrative flow' },
            { key: 'motionProjects', icon: Video, title: 'Motion Projects', desc: 'Animations and video renders' },
          ].map(feature => (
            <div key={feature.key} className="bg-primary/5 border border-primary/10 rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-white border border-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                  <feature.icon size={20} />
                </div>
                <div>
                  <h4 className="font-semibold text-darkText text-[15px] leading-tight mb-0.5">{feature.title}</h4>
                  <p className="text-[13px] text-gray-500">{feature.desc}</p>
                </div>
              </div>
              <Toggle active={permissions[feature.key]} onClick={() => togglePermission(feature.key)} />
            </div>
          ))}
        </div>

        <button 
          onClick={() => navigate('/settings/clients')}
          className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-3.5 rounded-xl transition-colors mb-4"
        >
          Save changes
        </button>

        <button className="w-full text-[#E53E3E] font-medium py-3.5 rounded-xl hover:bg-[#FFF5F5] transition-colors">
          Remove client access
        </button>

      </div>
    </div>
  );
}
