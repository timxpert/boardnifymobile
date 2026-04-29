import React from 'react';
import { Menu, Share, Search, MoreVertical, Edit2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useStore } from '../store';

const TopBar = () => {
  const { setDrawerOpen } = useStore();
  return (
    <div className="flex justify-between items-center px-6 py-4 bg-[#F5F4FF] sticky top-0 z-10">
      <button onClick={() => setDrawerOpen(true)} className="text-primary p-1 -ml-1">
        <Menu size={24} />
      </button>
      <h1 className="text-xl font-bold text-primary ml-4">Boardnify</h1>
      <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-900 border border-white">
        <img src="https://i.pravatar.cc/150?img=11" alt="Avatar" className="w-full h-full object-cover" />
      </div>
    </div>
  );
};

export default function FeedbackPanel() {
  return (
    <div className="min-h-screen bg-[#F5F4FF] relative flex flex-col">
      <TopBar />

      <div className="px-6 py-6 pb-6">
        <h1 className="text-4xl font-bold text-primary leading-tight tracking-tight mb-2">Luxury<br/>Branding<br/>Concept</h1>
        <p className="text-gray-500 text-sm mb-6">Phase 2: Visual Identity & Color Palette</p>
        
        <div className="flex justify-end mb-8">
           <button className="bg-primary text-white rounded-xl px-4 py-3 flex items-center gap-2 font-medium shadow-md shadow-primary/20">
              <Share size={18} />
              Share Board
           </button>
        </div>

        {/* Board Visual Sneak Peek */}
        <div className="w-full h-32 bg-white rounded-t-3xl overflow-hidden shadow-inner relative opacity-80">
           {/* Abstract shapes matching the image */}
           <div className="absolute -top-10 left-10 w-32 h-32 bg-primary/20 rounded-full blur-xl"></div>
           <div className="absolute top-10 right-10 w-24 h-24 bg-purple-900/40 rounded-full blur-lg"></div>
           <div className="absolute inset-0 bg-gradient-to-t from-white to-transparent opacity-50"></div>
        </div>
      </div>

      {/* Bottom Sheet */}
      <motion.div 
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="absolute bottom-0 w-full bg-white rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.05)] flex flex-col flex-1 h-[65%] max-h-[600px] z-20 pb-20"
      >
        
        {/* Handle */}
        <div className="w-full flex justify-center pt-4 pb-2">
          <div className="w-12 h-1.5 bg-[#E5E0FF] rounded-full"></div>
        </div>

        {/* Sheet Header */}
        <div className="flex justify-between items-center px-6 py-3 border-b border-border">
          <div>
            <h3 className="text-xl font-bold text-primary mb-0.5">Client Feedback</h3>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-[#12B76A]"></div>
              <p className="text-xs text-gray-500 font-medium">Project Lead is active</p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-gray-500">
             <button className="p-1 hover:text-darkText transition-colors"><Search size={20} /></button>
             <button className="p-1 hover:text-darkText transition-colors"><MoreVertical size={20} /></button>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 bg-white">
          <div className="flex justify-center">
             <span className="bg-[#F5F4FF] text-primary text-[10px] font-bold px-3 py-1 rounded-full tracking-wide">Today</span>
          </div>

          {/* Client Message */}
          <div className="flex gap-3">
             <div className="w-10 h-10 rounded-full bg-[#E5E0FF] text-primary flex items-center justify-center flex-shrink-0 mt-2">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
             </div>
             <div>
               <div className="bg-[#F5F4FF] rounded-2xl rounded-tl-sm p-4 text-darkText leading-relaxed">
                  The hero visual looks stunning. Can we try making the lavender glow a bit more prominent in the center?
               </div>
               <p className="text-[10px] text-gray-400 mt-2 ml-1">10:24 AM • Sarah (Client)</p>
             </div>
          </div>

          {/* Designer Message */}
          <div className="flex gap-3 flex-row-reverse">
             <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center flex-shrink-0 mt-2">
                <Edit2 size={18} />
             </div>
             <div>
               <div className="bg-primary text-white rounded-2xl rounded-tr-sm p-4 leading-relaxed max-w-[280px]">
                  Absolutely! I'll adjust the luminous intensity and re-export the 3D render.
               </div>
               <p className="text-[10px] text-gray-400 mt-2 mr-1 text-right">10:28 AM • You</p>
             </div>
          </div>
          
           {/* Client Typing Indicator (mock) */}
           <div className="flex gap-3 opacity-50">
             <div className="w-10 h-10 rounded-full bg-[#E5E0FF] text-primary flex items-center justify-center flex-shrink-0 mt-2">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
             </div>
             <div>
               <div className="bg-[#F5F4FF] rounded-2xl rounded-tl-sm p-4 text-primary font-bold tracking-widest text-lg flex items-center gap-1 h-12">
                  <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{animationDelay: '150ms'}}></span>
                  <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{animationDelay: '300ms'}}></span>
               </div>
             </div>
          </div>

        </div>

      </motion.div>
    </div>
  );
}
