import React from 'react';
import { ArrowLeft, Menu, Download, MessageSquare, Clock, Layers, Folder, Clapperboard, Settings, Send } from 'lucide-react';
import { useStore } from '../store';
import { useNavigate } from 'react-router-dom';

const TopBar = () => {
  const { setDrawerOpen } = useStore();
  const navigate = useNavigate();
  return (
    <div className="flex justify-between items-center px-6 py-4 bg-white border-b border-border sticky top-0 z-20">
      <button onClick={() => navigate(-1)} className="text-primary hover:text-darkText transition-colors">
        <ArrowLeft size={20} />
      </button>
      <div className="flex-1 ml-4 flex flex-col justify-center">
        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">MotionBoards</span>
        <h1 className="text-lg font-bold text-primary leading-tight">Summer Campaign Edit</h1>
      </div>
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-200 border border-border">
          <img src="https://i.pravatar.cc/150?img=11" alt="Avatar" className="w-full h-full object-cover" />
        </div>
        <button onClick={() => setDrawerOpen(true)} className="text-primary p-1">
          <Menu size={24} />
        </button>
      </div>
    </div>
  );
};

export default function VideoReview() {
  return (
    <div className="min-h-screen bg-white relative flex flex-col pb-6">
      <TopBar />

      <div className="px-6 py-6 space-y-6">
        
        {/* Video Player Area */}
        <div className="w-full aspect-[16/10] bg-gray-900 rounded-2xl overflow-hidden relative shadow-md">
           <img src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=600&auto=format&fit=crop" alt="Video thumbnail" className="w-full h-full object-cover opacity-80" />
           <div className="absolute inset-0 flex items-center justify-center">
             <button className="w-14 h-14 bg-primary text-white rounded-full flex items-center justify-center shadow-lg hover:scale-105 transition-transform pl-1">
                <Play fill="currentColor" size={24} />
             </button>
           </div>
        </div>

        {/* Download Action */}
        <div className="space-y-3 flex flex-col items-center">
           <button className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-3.5 rounded-xl flex items-center justify-center gap-2 shadow-sm transition-colors">
              <Download size={18} />
              <span>Download video</span>
           </button>
           <p className="text-sm font-medium text-gray-500 tracking-wide">MP4 · 84 MB</p>
        </div>

        {/* Feedback Card */}
        <div className="bg-[#F5F4FF] rounded-2xl p-5 border border-[#E5E0FF]">
           <div className="flex items-center gap-2 mb-4 text-darkText">
              <MessageSquare size={18} className="text-primary" />
              <h3 className="font-semibold text-[15px]">Client Feedback</h3>
           </div>
           
           <div className="bg-white border border-border rounded-xl p-4 shadow-sm mb-4">
              <textarea 
                className="w-full bg-transparent focus:outline-none resize-none text-sm text-darkText placeholder:text-gray-400 min-h-[60px]"
                placeholder="Add your comments or change requests here..."
              ></textarea>
           </div>
           
           <div className="flex justify-end">
             <button className="bg-[#5A4B9C] hover:bg-[#4C3E8A] text-white text-sm font-medium px-5 py-2.5 rounded-lg flex items-center gap-2 shadow-sm transition-colors">
               <span>Send Feedback</span>
               <Send size={14} className="transform rotate-45 -mt-0.5" />
             </button>
           </div>
        </div>

        {/* Info Cards */}
        <div className="space-y-4">
           {/* Deadline */}
           <div className="bg-[#F5F4FF] rounded-2xl p-5 border border-[#E5E0FF] flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center flex-shrink-0 shadow-sm">
                 <Clock size={18} />
              </div>
              <div>
                 <p className="text-[11px] font-bold text-gray-500 tracking-widest mb-0.5">DEADLINE</p>
                 <p className="text-darkText font-medium text-[15px]">Oct 24, 2023</p>
              </div>
           </div>

           {/* Version */}
           <div className="bg-[#F5F4FF] rounded-2xl p-5 border border-[#E5E0FF] flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-[#E5E0FF] text-primary flex items-center justify-center flex-shrink-0 border border-white">
                 <Layers size={18} />
              </div>
              <div>
                 <p className="text-[11px] font-bold text-gray-500 tracking-widest mb-0.5">VERSION</p>
                 <p className="text-darkText font-medium text-[15px]">V2 Final Review</p>
              </div>
           </div>
        </div>

      </div>

      {/* Custom Bottom Navigation for MotionBoards */}
      <div className="fixed bottom-0 w-full max-w-[430px] bg-white border-t border-border flex justify-between items-center px-6 py-4 pb-6 z-20 shadow-[0_-4px_20px_rgba(0,0,0,0.03)]">
        <button className="flex flex-col items-center gap-1 text-gray-400 hover:text-darkText w-20">
          <Folder size={22} />
          <span className="text-[9px] font-bold tracking-widest uppercase mt-0.5">Projects</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-primary bg-softBg px-4 py-1.5 rounded-xl w-24">
          <Clapperboard size={22} />
          <span className="text-[9px] font-bold tracking-widest uppercase mt-0.5">Reviews</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-gray-400 hover:text-darkText w-20">
          <Settings size={22} />
          <span className="text-[9px] font-bold tracking-widest uppercase mt-0.5">Settings</span>
        </button>
      </div>

    </div>
  );
}

// Temporary internal component for the play button since lucide doesn't have a filled play
const Play = ({ size, fill }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="5 3 19 12 5 21 5 3"></polygon>
  </svg>
);
