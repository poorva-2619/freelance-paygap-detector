import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Home, Users, Briefcase, CreditCard, ShieldAlert, BarChart2, LogOut, Menu, X, Rocket } from 'lucide-react';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    navigate('/login');
  };

  const navLinks = [
    { to: '/dashboard', icon: Home, label: 'Dashboard' },
    { to: '/clients', icon: Users, label: 'Clients' },
    { to: '/projects', icon: Briefcase, label: 'Projects' },
    { to: '/payments', icon: CreditCard, label: 'Payments' },
    { to: '/risk', icon: ShieldAlert, label: 'Risk Analysis' },
    { to: '/analytics', icon: BarChart2, label: 'Pay Gap Analytics' },
  ];

  return (
    <>
      {/* Mobile Hamburger toggle */}
      <div className="md:hidden fixed top-0 left-0 w-full bg-white border-b border-gray-200 flex items-center justify-between p-4 z-[60] shadow-sm">
         <div className="flex items-center text-primary-dark font-black tracking-tighter text-xl">
             <Rocket className="w-6 h-6 mr-2 text-primary" />
             Detector
         </div>
         <button onClick={() => setIsOpen(!isOpen)} className="text-gray-600 hover:text-gray-900 focus:outline-none bg-gray-50 p-2 rounded-xl transition-colors">
             {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
         </button>
      </div>

      {/* Mobile Overlay */}
      {isOpen && <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-[2px] z-[50] md:hidden" onClick={() => setIsOpen(false)}></div>}

      <div className={`fixed inset-y-0 left-0 z-[55] w-[240px] bg-white border-r border-gray-100 flex flex-col justify-between shadow-2xl md:shadow-none transition-transform duration-300 ease-in-out transform ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'} md:relative shrink-0`}>
        <div>
          {/* Logo Headers */}
          <div className="p-6 hidden md:flex items-center justify-center border-b border-gray-50 mt-2">
             <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/30 mr-3 shrink-0">
                 <Rocket className="w-6 h-6 text-white" />
             </div>
             <div className="flex flex-col">
                 <span className="font-black text-xl tracking-tight text-gray-900 leading-none">Freelance</span>
                 <span className="font-extrabold text-[10px] tracking-[0.2em] uppercase text-primary mt-1">Detector</span>
             </div>
          </div>
          
          <div className="p-6 border-b border-gray-50 mt-16 md:mt-0 bg-[#F8FAF9]">
             <div className="flex items-center space-x-4">
                 <div className="w-12 h-12 rounded-full bg-gray-900 text-white flex items-center justify-center font-black text-xl shadow-md border-2 border-white shrink-0">
                     {user?.name?.charAt(0)?.toUpperCase()}
                 </div>
                 <div className="flex flex-col overflow-hidden">
                     <span className="font-black text-sm text-gray-900 truncate tracking-tight">{user?.name}</span>
                     <span className="font-bold text-[10px] uppercase tracking-[0.1em] text-primary truncate mt-0.5">{user?.specialization || 'Freelancer'}</span>
                 </div>
             </div>
          </div>

          <nav className="p-5 space-y-1.5 overflow-y-auto">
             {navLinks.map((link) => (
               <NavLink 
                  key={link.to} 
                  to={link.to} 
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) => 
                    `flex items-center px-4 py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest transition-all duration-200 ${isActive ? 'bg-primary text-white shadow-[0_4px_16px_rgba(29,158,117,0.35)] translate-x-1' : 'text-gray-500 hover:text-gray-900 hover:bg-primary-light/50'}`
                  }
               >
                 <link.icon className={`w-5 h-5 mr-3 flex-shrink-0`} strokeWidth={2.5} />
                 {link.label}
               </NavLink>
             ))}
          </nav>
        </div>

        <div className="p-5 border-t border-gray-50 bg-[#F8FAF9] mt-auto">
           <button 
             onClick={handleLogout} 
             className="w-full flex items-center justify-center px-4 py-4 rounded-2xl font-black text-[12px] uppercase tracking-widest text-danger bg-danger-light/30 hover:bg-danger hover:text-white transition-all shadow-sm group border border-danger/10"
           >
             <LogOut className="w-5 h-5 mr-3 flex-shrink-0 group-hover:-translate-x-1 transition-transform" strokeWidth={2.5} />
             Secure Logout
           </button>
        </div>
      </div>
    </>
  );
}
