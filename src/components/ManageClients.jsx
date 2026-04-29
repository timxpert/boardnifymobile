import React from 'react';
import { ArrowLeft, Search, UserPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function ManageClients() {
  const navigate = useNavigate();

  const clients = [
    { id: 1, initials: 'JD', name: 'Julianne Devis', subtitle: 'Joined Oct 12, 2023', color: 'bg-primary/10 text-primary' },
    { id: 2, initials: 'MK', name: 'Marcus Karter', subtitle: 'Joined Sep 28, 2023', color: 'bg-primary/10 text-primary' },
    { id: 3, initials: 'AA', name: 'Avery Adams', subtitle: 'Invite pending', isPending: true, color: 'bg-primary/10 text-primary' },
    { id: 4, initials: 'SL', name: 'Sarah Loft', subtitle: 'Joined Aug 04, 2023', color: 'bg-primary/10 text-primary' }
  ];

  return (
    <div className="min-h-screen bg-[#FDFDFF] flex flex-col pb-6">
      <div className="flex justify-between items-center px-6 py-4 bg-white sticky top-0 z-20 border-b border-border">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/settings')} className="text-primary p-1 -ml-1">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-xl font-bold text-primary">Manage clients</h1>
        </div>
        <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-900 border border-white">
          <img src="https://i.pravatar.cc/150?img=11" alt="Avatar" className="w-full h-full object-cover" />
        </div>
      </div>

      <div className="px-6 py-6 flex-1 overflow-y-auto">
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text" 
            placeholder="Search clients..." 
            className="w-full pl-12 pr-4 py-3 bg-white border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm"
          />
        </div>

        <button 
          onClick={() => navigate('/settings/clients/invite')}
          className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors mb-8"
        >
          <UserPlus size={20} />
          <span>Invite New Client</span>
        </button>

        <h3 className="text-[11px] font-bold text-gray-500 tracking-widest uppercase mb-4 px-1">
          ACTIVE CLIENTS ({clients.length})
        </h3>

        <div className="space-y-3 mb-12">
          {clients.map(client => (
            <div 
              key={client.id}
              onClick={() => navigate(`/settings/clients/${client.id}`)}
              className="bg-white border border-border rounded-2xl p-4 flex items-center justify-between cursor-pointer hover:border-primary/30 hover:shadow-sm transition-all"
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-full ${client.color} flex items-center justify-center font-bold text-lg`}>
                  {client.initials}
                </div>
                <div>
                  <h4 className="font-semibold text-darkText text-[15px]">{client.name}</h4>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    {client.isPending && <div className="w-1.5 h-1.5 rounded-full bg-[#8B4513]"></div>}
                    <span className={`text-sm ${client.isPending ? 'text-[#8B4513] font-medium' : 'text-gray-500'}`}>
                      {client.subtitle}
                    </span>
                  </div>
                </div>
              </div>
              <ArrowLeft size={16} className="text-gray-300 rotate-180" />
            </div>
          ))}
        </div>

        <div className="flex flex-col items-center justify-center text-center px-4 opacity-60">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4 text-primary">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="8" r="3" />
              <circle cx="6" cy="14" r="2" />
              <circle cx="18" cy="14" r="2" />
            </svg>
          </div>
          <p className="text-sm text-gray-500 leading-relaxed">
            Clients can view boards, leave comments, and track task progress once they accept your invitation.
          </p>
        </div>
      </div>
    </div>
  );
}
