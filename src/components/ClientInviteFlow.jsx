import React from 'react';
import { Menu, Mail, UserPlus, Send } from 'lucide-react';
import { useStore } from '../store';

const TopBar = () => {
  const { setDrawerOpen } = useStore();
  return (
    <div className="flex justify-between items-center px-6 py-4 bg-white sticky top-0 z-20">
      <button onClick={() => setDrawerOpen(true)} className="text-primary p-1 -ml-1">
        <Menu size={24} />
      </button>
      <h1 className="text-xl font-bold text-darkText ml-4">Boardnify</h1>
      <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-900 border border-white">
        <img src="https://i.pravatar.cc/150?img=11" alt="Avatar" className="w-full h-full object-cover" />
      </div>
    </div>
  );
};

const StepPill = ({ text }) => (
  <div className="bg-[#F5F4FF] text-primary text-[10px] font-bold tracking-wider px-3 py-1 rounded-full w-max mb-4">
    {text}
  </div>
);

export default function ClientInviteFlow() {
  return (
    <div className="min-h-screen bg-white relative flex flex-col pb-16">
      <TopBar />

      <div className="px-6 py-2 mb-6">
        <h2 className="text-2xl font-bold text-darkText mb-2 tracking-tight">Client Onboarding Flow</h2>
        <p className="text-gray-500 text-sm leading-relaxed pr-4">
          The sequence of screens for inviting and welcoming new collaborators.
        </p>
      </div>

      <div className="px-6 space-y-8">
        
        {/* Step 1: Invite Collaborator */}
        <div>
          <StepPill text="STEP 1   Invite Collaborator" />
          <div className="border border-border rounded-2xl p-6 bg-white shadow-sm">
            <div className="w-10 h-10 rounded-full bg-[#F5F4FF] text-primary flex items-center justify-center mb-4">
              <Mail size={18} />
            </div>
            <h3 className="text-[17px] font-bold text-darkText mb-2">Bring your client in</h3>
            <p className="text-gray-500 text-[13px] leading-relaxed mb-6">
              They'll get an email to join the board and start reviewing your creative work.
            </p>
            
            <div className="space-y-1.5 mb-4">
              <label className="text-[10px] font-bold text-gray-500 tracking-wider">EMAIL ADDRESS</label>
              <input 
                type="email" 
                placeholder="client@company.com" 
                className="w-full px-4 py-3 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm"
              />
            </div>
            
            <button className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-3 rounded-lg flex items-center justify-center gap-2 transition-colors">
              <span>Send Invite</span>
              <Send size={14} className="transform rotate-45 -mt-0.5" />
            </button>
          </div>
        </div>

        {/* Step 2: Client Decision */}
        <div>
          <StepPill text="STEP 2   Client Decision" />
          <div className="border border-border rounded-2xl overflow-hidden bg-white shadow-sm flex flex-col">
            <div className="h-32 bg-gray-900 relative">
               <img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=600&auto=format&fit=crop" alt="Team" className="w-full h-full object-cover opacity-80" />
               <div className="absolute inset-0 bg-gradient-to-t from-white via-white/20 to-transparent"></div>
            </div>
            <div className="p-6 pt-2">
              <h3 className="text-[17px] font-bold text-darkText mb-2">Studio Prism invited you</h3>
              <p className="text-gray-500 text-[13px] leading-relaxed mb-6">
                Join the "Ethereal Brand Identity" board to view assets and provide feedback.
              </p>
              
              <div className="space-y-3">
                <button className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-3 rounded-lg transition-colors">
                  Accept Invitation
                </button>
                <button className="w-full bg-white border border-primary text-primary hover:bg-gray-50 font-medium py-3 rounded-lg transition-colors">
                  Decline
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Step 3: Profile Setup */}
        <div>
          <StepPill text="STEP 3   Profile Setup" />
          <div className="border border-border rounded-2xl p-6 bg-white shadow-sm">
            <div className="w-10 h-10 rounded-full bg-[#F5F4FF] text-primary flex items-center justify-center mb-4">
              <UserPlus size={18} />
            </div>
            <h3 className="text-[17px] font-bold text-darkText mb-2">How should we call you?</h3>
            <p className="text-gray-500 text-[13px] leading-relaxed mb-6">
              Enter your name so the team knows who is leaving comments on the boards.
            </p>
            
            <div className="space-y-1.5 mb-6">
              <label className="text-[10px] font-bold text-gray-500 tracking-wider">FULL NAME</label>
              <input 
                type="text" 
                defaultValue="Sarah Jenkins"
                className="w-full px-4 py-3 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm text-darkText"
              />
            </div>
            
            <button className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-3 rounded-lg mb-6 transition-colors">
              Finish Setup
            </button>

            <div className="pt-4 border-t border-border flex items-center justify-center gap-3">
               <div className="w-6 h-6 rounded-full overflow-hidden bg-gray-900">
                  <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop" alt="User" className="w-full h-full object-cover" />
               </div>
               <p className="text-xs text-gray-500 italic">Joined by 12 others in Studio Prism</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
