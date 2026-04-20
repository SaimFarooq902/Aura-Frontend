import React, { useState } from 'react';
import { Search, Sun, Moon, LayoutGrid, Award, Menu, Settings, Download, User as UserIcon, LogOut, ChevronDown, Zap, Brain, Image as ImageIcon, Terminal, Database, Shield, Cpu, Layers, MessageSquare, Sparkles, Palette, Globe, Video, Map as MapIcon, Mic, AudioLines, PlusSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useMemo } from 'react';
import { User } from '../services/authService';
import { Tooltip } from './Tooltip';

interface HeaderProps {
  user: User | null;
  plan: 'free' | 'upg' | 'pro';
  theme: 'light' | 'dark' | 'neon' | 'system';
  selectedModel: string;
  setSelectedModel: (model: string) => void;
  selectedChatId: string | null;
}

const AuraLogo = ({ theme }: { theme: string }) => (
  <div className="relative flex items-center justify-center">
    <div className={`absolute inset-0 blur-md opacity-50 rounded-full ${theme === 'neon' ? 'bg-neon-cyan' : 'bg-primary'}`}></div>
    <div className={`relative size-8 rounded-lg flex items-center justify-center overflow-hidden border ${
      theme === 'neon' ? 'bg-black border-neon-cyan/50' : 'bg-white border-slate-200'
    }`}>
      <div className={`absolute inset-0 opacity-20 bg-gradient-to-br ${theme === 'neon' ? 'from-neon-cyan to-neon-purple' : 'from-primary to-accent'}`}></div>
      <Sparkles size={18} className={theme === 'neon' ? 'text-neon-cyan' : 'text-primary'} />
    </div>
  </div>
);

export default function Header({ user, plan, theme, selectedModel, setSelectedModel, selectedChatId }: HeaderProps) {
  const [isModelSelectorOpen, setIsModelSelectorOpen] = useState(false);

  const models = useMemo(() => {
    const allModels = [
      { id: 'aura-multi', name: 'Aura Multi-Engine', icon: <Layers size={14} />, desc: 'Parallel Processing | All Engines' },
      { id: 'aura-vision', name: 'Aura Vision Pro', icon: <ImageIcon size={14} />, desc: 'Image Generation & Editing | Specialized Engine' },
      { id: 'aura-stability', name: 'Aura Stability', icon: <Palette size={14} />, desc: 'Stability AI | Professional Editing' },
      { id: 'aura-1.2l', name: 'Aura 1.2L Engine', icon: <Zap size={14} />, desc: 'Speed: 120 km/h | Efficient' },
      { id: 'aura-speed', name: 'Aura Speed', icon: <Cpu size={14} />, desc: 'Speed: 250 km/h | Ultra Stable' },
      { id: 'aura-1.3l', name: 'Aura 1.3L Engine', icon: <Brain size={14} />, desc: 'Speed: 130 km/h | Powerful' },
      { id: 'aura-1.4l', name: 'Aura 1.4L Engine', icon: <MapIcon size={14} />, desc: 'Speed: 140 km/h | Balanced' },
      { id: 'aura-1.5l', name: 'Aura 1.5L Engine', icon: <Mic size={14} />, desc: 'Speed: 150 km/h | Voice Optimized' },
      { id: 'aura-1.6l', name: 'Aura 1.6L Engine', icon: <AudioLines size={14} />, desc: 'Speed: 160 km/h | Audio Specialist' },
      { id: 'aura-1.8l', name: 'Aura 1.8L Engine', icon: <Sparkles size={14} />, desc: 'Speed: 180 km/h | High Performance' },
      { id: 'gemini-3-flash-preview', name: 'Aura Flash', icon: <Zap size={14} />, desc: 'Ultra-fast | Efficient' },
      { id: 'gemini-3.1-pro-preview', name: 'Aura Pro', icon: <Brain size={14} />, desc: 'High Intelligence | Reasoning' },
    ];

    const isDeveloper = user?.email === 'saimfarooq2025@gmail.com';
    if (!user) return allModels.slice(0, 3);
    if (plan === 'free' && !isDeveloper) return allModels.slice(0, 5);
    return allModels;
  }, [plan, user]);
  const [isPwaInstalled, setIsPwaInstalled] = useState(false);

  React.useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone) {
      setIsPwaInstalled(true);
    }
  }, []);

  const toggleSidebar = () => {
    window.dispatchEvent(new CustomEvent('toggle-sidebar'));
  };

  const openSettingsModal = () => {
    window.dispatchEvent(new CustomEvent('open-settings-modal'));
  };

  const openLoginModal = (view: 'login' | 'signup' = 'login') => {
    window.dispatchEvent(new CustomEvent('open-login-modal', { detail: { view } }));
  };

  return (
    <header className={`h-16 px-4 md:px-8 flex items-center justify-between sticky top-0 z-20 transition-colors duration-300 ${
      theme === 'dark' ? 'bg-dark-bg' : 
      theme === 'neon' ? 'bg-black/80 backdrop-blur-md' : 
      'bg-white/80 backdrop-blur-md'
    }`}>
      <div className="flex items-center gap-4 md:gap-6">
        {isPwaInstalled && (
          <Tooltip content="Close App" theme={theme} position="bottom">
            <button 
              onClick={() => window.close()}
              className={`p-2 rounded-lg transition-colors ${
                theme === 'light' ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-neutral-800 text-slate-400'
              }`}
            >
              <LogOut size={20} />
            </button>
          </Tooltip>
        )}
        <div className="flex items-center gap-3">
          <Tooltip content="Toggle Sidebar" theme={theme} position="bottom">
            <button 
              onClick={toggleSidebar}
              className={`p-2 rounded-lg transition-colors ${
                theme === 'light' ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-neutral-800 text-slate-400'
              }`}
            >
              <Menu size={20} />
            </button>
          </Tooltip>
          
          <div className="relative flex items-center gap-2">
            <Tooltip content="Select AI Model" theme={theme} position="bottom">
              <button 
                onClick={() => setIsModelSelectorOpen(!isModelSelectorOpen)}
                className="flex items-center gap-2 group cursor-pointer outline-none"
              >
                <AuraLogo theme={theme} />
                <div className="flex items-center gap-1">
                  <h1 className={`text-lg font-black tracking-tighter hidden md:block ${theme === 'neon' ? 'text-neon-cyan' : theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                    Aura GPT
                  </h1>
                  <Sparkles size={14} className={`ml-1 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`} />
                  <ChevronDown size={14} className={`transition-transform duration-300 opacity-50 ${isModelSelectorOpen ? 'rotate-180' : ''} ${theme === 'light' ? 'text-slate-900' : 'text-white'}`} />
                </div>
              </button>
            </Tooltip>

            <AnimatePresence>
              {isModelSelectorOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsModelSelectorOpen(false)}></div>
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className={`absolute top-full left-0 mt-2 w-56 rounded-2xl border shadow-2xl z-50 p-2 overflow-hidden ${
                      theme === 'dark' ? 'bg-dark-surface border-dark-border' : theme === 'neon' ? 'bg-black border-neon-cyan/30' : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="max-h-80 overflow-y-auto no-scrollbar py-1">
                      <div className="px-3 py-1.5 flex items-center justify-between">
                        <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Available Models</p>
                      </div>
                      {models.map((m) => (
                        <button
                          key={m.id}
                          onClick={() => {
                            setSelectedModel(m.id);
                            setIsModelSelectorOpen(false);
                          }}
                          className={`w-full text-left p-2.5 rounded-xl flex items-center gap-3 transition-all mb-0.5 ${
                            selectedModel === m.id 
                              ? (theme === 'neon' ? 'bg-neon-cyan/20 text-neon-cyan' : 'bg-primary/10 text-primary')
                              : (theme === 'dark' ? 'hover:bg-neutral-800 text-neutral-300' : theme === 'neon' ? 'hover:bg-neon-cyan/10 text-neon-cyan/70' : 'hover:bg-slate-100 text-slate-700')
                          }`}
                        >
                          <div className={`size-8 rounded-lg flex items-center justify-center ${
                            selectedModel === m.id ? 'bg-white/10' : 'bg-black/5'
                          }`}>
                            {m.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold truncate">{m.name}</p>
                            <p className="text-[10px] opacity-60 truncate">{m.desc}</p>
                          </div>
                          {selectedModel === m.id && (
                            <div className={`size-1.5 rounded-full ${theme === 'neon' ? 'bg-neon-cyan' : 'bg-primary'} animate-pulse`}></div>
                          )}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="h-6 w-px bg-slate-300 dark:bg-dark-border hidden xs:block"></div>
      </div>

      <div className="flex items-center gap-3 md:gap-4">
        {selectedChatId && (
          <div className="relative hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input 
              className={`pl-10 pr-4 py-2 border-none rounded-xl text-sm w-40 md:w-64 focus:ring-2 focus:ring-primary/20 outline-none transition-colors ${
                theme === 'dark' ? 'bg-dark-surface text-white' : theme === 'neon' ? 'bg-black border border-neon-cyan/20 text-neon-cyan' : 'bg-slate-100 text-slate-900'
              }`} 
              placeholder="Search messages..." 
              type="text"
            />
          </div>
        )}
        
        {!user ? (
          <div className="flex items-center gap-2">
            <button 
              onClick={() => openLoginModal('login')}
              className={`px-4 py-2 text-sm font-bold transition-colors ${
                theme === 'light' ? 'text-slate-700 hover:text-primary' : 'text-slate-400 hover:text-white'
              }`}
            >
              Log In
            </button>
            <button 
              onClick={() => openLoginModal('signup')}
              className={`px-4 py-2 rounded-xl text-sm font-bold hover:opacity-90 transition-all shadow-sm ${
                theme === 'neon' ? 'bg-neon-cyan text-black' : 'bg-primary text-white'
              }`}
            >
              Sign Up
            </button>
          </div>
        ) : (
          <Tooltip content="Settings" theme={theme} position="bottom">
            <button 
              onClick={openSettingsModal}
              className={`p-2.5 rounded-xl transition-all flex items-center gap-2 ${
                theme === 'dark' ? 'bg-dark-surface text-slate-400 hover:bg-neutral-800' : theme === 'neon' ? 'bg-black border border-neon-cyan/20 text-neon-cyan hover:bg-neon-cyan/10' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Settings size={20} />
              <span className="text-xs font-bold hidden sm:block">Settings</span>
            </button>
          </Tooltip>
        )}

        {user && (
          <Tooltip content={plan === 'pro' ? "Pro Member" : "Upgrade Plan"} theme={theme} position="bottom">
            <div 
              onClick={() => plan === 'pro' ? null : window.dispatchEvent(new CustomEvent('open-upgrade-modal'))}
              className={`${plan === 'pro' ? 'pro-badge-gradient' : plan === 'upg' ? 'bg-primary' : 'bg-slate-300'} px-2 md:px-3 py-1 rounded-full flex items-center gap-1.5 cursor-pointer shadow-sm hover:opacity-90 transition-opacity`}
            >
              <Award size={12} className="text-white fill-white" />
              <span className="text-[9px] md:text-[10px] font-black text-white uppercase tracking-tighter">
                {plan === 'pro' ? 'Pro' : plan === 'upg' ? 'Upgrade' : 'Free'}
              </span>
            </div>
          </Tooltip>
        )}

        {user && (
          <div className={`flex items-center gap-2 pl-2 border-l ${theme === 'light' ? 'border-slate-300' : 'border-dark-border'}`}>
            <Tooltip content={user.displayName || 'User'} theme={theme} position="bottom">
              <img 
                src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName || 'User'}`} 
                alt="User" 
                className={`size-8 rounded-full border ${theme === 'light' ? 'border-slate-400' : 'border-dark-border'}`}
                referrerPolicy="no-referrer"
              />
            </Tooltip>
          </div>
        )}
      </div>
    </header>
  );
}
