
import React from 'react';
import { ViewState } from '../types';
import { Home, Users, Plus } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  currentView: ViewState;
  onChangeView: (view: ViewState) => void;
  currentUser: { name: string; avatar: string };
  onProfileClick: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentView, onChangeView, currentUser, onProfileClick }) => {
  return (
    <div className="min-h-[100dvh] bg-brand-light relative overflow-hidden font-sans text-brand-dark selection:bg-brand-green selection:text-white">
      
      {/* Background Decorative Blobs */}
      <div className="fixed -top-20 -right-20 w-96 h-96 bg-brand-green/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="fixed top-40 -left-20 w-72 h-72 bg-brand-yellow/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="fixed bottom-0 right-1/4 w-80 h-80 bg-brand-green/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Main Container: Fluid width */}
      <div className="w-full max-w-7xl mx-auto min-h-[100dvh] flex flex-col md:flex-row relative z-10">
        
        {/* Desktop Sidebar Area */}
        <aside className="hidden md:flex flex-col w-64 p-6 lg:p-8 shrink-0 h-[100dvh] sticky top-0">
          <div className="mb-10">
             <h1 className="text-3xl font-bold font-display tracking-tight text-brand-dark">Kizuna.</h1>
          </div>
          
          <nav className="space-y-4 flex-1">
            <NavItemDesktop icon={<Home size={22} />} label="Home" active={currentView === 'DIARY_LIST' || currentView === 'DIARY_DETAIL'} onClick={() => onChangeView('DIARY_LIST')} />
            <NavItemDesktop icon={<Plus size={22} />} label="New Story" active={currentView === 'CREATE_DIARY'} onClick={() => onChangeView('CREATE_DIARY')} />
            <NavItemDesktop icon={<Users size={22} />} label="Friends" active={currentView === 'FRIENDS'} onClick={() => onChangeView('FRIENDS')} />
          </nav>

          <button onClick={onProfileClick} className="flex items-center gap-3 mt-auto p-4 bg-white rounded-3xl shadow-soft hover:bg-gray-50 transition-colors text-left">
             <img src={currentUser.avatar} alt="Me" className="w-10 h-10 rounded-full object-cover" />
             <div className="min-w-0">
                <p className="text-sm font-bold truncate">{currentUser.name}</p>
                <p className="text-xs text-gray-400">View Profile</p>
             </div>
          </button>
        </aside>

        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-6 pb-2 shrink-0">
            <div>
                <h1 className="text-3xl font-bold font-display tracking-tight text-brand-dark">Kizuna.</h1>
            </div>
            <button onClick={onProfileClick} className="relative">
                <img src={currentUser.avatar} alt="Me" className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm" />
                <div className="absolute top-0 right-0 w-3 h-3 bg-brand-green rounded-full border-2 border-brand-light"></div>
            </button>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-6 pb-32 md:p-8 md:pb-8 overflow-y-auto scroll-smooth">
             {children}
        </main>

        {/* Mobile Bottom Nav - Wide Card Style */}
        <nav className="md:hidden fixed bottom-5 left-4 right-4 bg-brand-dark text-white rounded-[2.5rem] h-20 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)] flex justify-around items-center z-50 px-2 backdrop-blur-xl bg-opacity-95">
           <NavItemMobile icon={<Home size={26} />} active={currentView === 'DIARY_LIST' || currentView === 'DIARY_DETAIL'} onClick={() => onChangeView('DIARY_LIST')} />
           
           {/* Center Floating Button */}
           <div className="relative -top-8">
               <button 
                 onClick={() => onChangeView('CREATE_DIARY')}
                 className="bg-brand-green text-white w-16 h-16 rounded-full shadow-lg border-[6px] border-[#F3F4F6] transform transition active:scale-95 flex items-center justify-center hover:bg-green-500"
               >
                  <Plus size={30} />
               </button>
           </div>
           
           <NavItemMobile icon={<Users size={26} />} active={currentView === 'FRIENDS'} onClick={() => onChangeView('FRIENDS')} />
        </nav>

      </div>
    </div>
  );
};

const NavItemDesktop = ({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-4 px-4 py-3 rounded-2xl w-full transition-all duration-300 ${
      active 
        ? 'bg-brand-dark text-white shadow-lg transform translate-x-2' 
        : 'text-gray-400 hover:bg-white hover:text-brand-dark hover:translate-x-1'
    }`}
  >
    {icon}
    <span className="font-medium text-sm">{label}</span>
  </button>
);

const NavItemMobile = ({ icon, active, onClick }: { icon: React.ReactNode, active: boolean, onClick: () => void }) => (
    <button 
        onClick={onClick}
        className={`p-4 rounded-2xl transition-all w-16 flex items-center justify-center ${active ? 'text-white bg-white/10' : 'text-gray-400 hover:text-white'}`}
    >
        {icon}
    </button>
);
