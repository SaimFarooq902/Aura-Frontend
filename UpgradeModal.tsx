import React, { useState } from 'react';
import { 
  History, 
  LayoutDashboard, 
  Cpu, 
  Settings, 
  PlusSquare, 
  LogOut,
  Sparkles,
  X,
  MessageSquare,
  Code,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
  ArrowDownCircle,
  Zap,
  Users,
  Chrome,
  Trash
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User, logout, getChats, deleteChat } from '../services/authService';
import { Tooltip } from './Tooltip';

interface SidebarProps {
  user: User | null;
  plan: 'free' | 'upg' | 'pro';
  theme: 'light' | 'dark' | 'neon' | 'system';
  selectedChatId?: string | null;
  onSelectChat?: (id: string | null) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export default function Sidebar({ user, plan, theme, selectedChatId, onSelectChat, isCollapsed = false, onToggleCollapse }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className={`hidden lg:flex flex-col border-r h-screen sticky top-0 transition-all duration-300 ease-in-out ${
        isCollapsed ? 'w-20' : 'w-64'
      } ${
        theme === 'dark' ? 'bg-black border-dark-border' : 
        theme === 'neon' ? 'bg-black border-neon-cyan/30' : 
        'bg-white/50 border-slate-300 backdrop-blur-xl'
      }`}>
        <SidebarContent user={user} plan={plan} theme={theme} isCollapsed={isCollapsed} selectedChatId={selectedChatId} onSelectChat={onSelectChat} />
      </aside>

      {/* Sidebar Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50"
          />
        )}
      </AnimatePresence>

      {/* Sidebar Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.aside 
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className={`fixed inset-y-0 left-0 w-72 z-[60] shadow-2xl ${
              theme === 'dark' ? 'bg-black' : theme === 'neon' ? 'bg-black' : 'bg-white'
            }`}
          >
            <div className="absolute top-4 right-4">
              <button onClick={() => setIsOpen(false)} className={`p-2 rounded-full transition-colors ${
                theme === 'light' ? 'hover:bg-slate-100 text-slate-900' : 'hover:bg-dark-surface text-white'
              }`}>
                <X size={20} />
              </button>
            </div>
            <SidebarContent user={user} plan={plan} theme={theme} isCollapsed={false} selectedChatId={selectedChatId} onSelectChat={onSelectChat} />
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Mobile Menu Trigger */}
      <MobileMenuListener onOpen={() => setIsOpen(true)} />
    </>
  );
}

function MobileMenuListener({ onOpen }: { onOpen: () => void }) {
  React.useEffect(() => {
    const handleOpen = () => onOpen();
    window.addEventListener('open-mobile-menu-internal', handleOpen);
    return () => window.removeEventListener('open-mobile-menu-internal', handleOpen);
  }, [onOpen]);
  return null;
}

// Removed Firebase imports as we are using a custom backend

interface Chat {
  id: string;
  title: string;
  userId: string;
  createdAt: any;
  lastMessage?: string;
}

function SidebarContent({ user, plan, theme, isCollapsed, selectedChatId, onSelectChat }: SidebarProps & { isCollapsed: boolean }) {
  const [chats, setChats] = useState<Chat[]>([]);

  React.useEffect(() => {
    if (!user) {
      setChats([]);
      return;
    }

    const fetchChats = async () => {
      const chatList = await getChats();
      setChats(chatList);
    };

    fetchChats();
    
    // Listen for chat updates
    const handleChatUpdate = () => fetchChats();
    window.addEventListener('chat-updated', handleChatUpdate);
    window.addEventListener('chats-cleared', handleChatUpdate);
    
    return () => {
      window.removeEventListener('chat-updated', handleChatUpdate);
      window.removeEventListener('chats-cleared', handleChatUpdate);
    };
  }, [user]);

  const handleLogout = async () => {
    await logout();
    window.dispatchEvent(new CustomEvent('logout'));
  };

  const handleDeleteChat = async (e: React.MouseEvent, chatId: string) => {
    e.stopPropagation();
    try {
      const success = await deleteChat(chatId);
      if (success) {
        if (selectedChatId === chatId) {
          onSelectChat?.(null);
        }
        window.dispatchEvent(new CustomEvent('chat-updated'));
      }
    } catch (error) {
      console.error('Error deleting chat:', error);
    }
  };

  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const handleClearAllChats = async () => {
    if (!user) return;
    
    try {
      const success = await deleteChat('all'); // Or implement a specific clear all endpoint
      // Actually I have clearChatHistory in authService
      // Let's use it
      const { clearChatHistory } = await import('../services/authService');
      await clearChatHistory();
      
      onSelectChat?.(null);
      setShowClearConfirm(false);
      window.dispatchEvent(new CustomEvent('chats-cleared'));
    } catch (error) {
      console.error('Error clearing chats:', error);
    }
  };

  return (
    <div className={`p-4 md:p-6 flex flex-col h-full overflow-y-auto no-scrollbar transition-all duration-300 ${isCollapsed ? 'items-center' : ''}`}>
      {/* Clear All Confirmation Overlay */}
      <AnimatePresence>
        {showClearConfirm && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={`p-6 rounded-3xl max-w-sm w-full border ${
                theme === 'dark' ? 'bg-dark-surface border-dark-border' : 
                theme === 'neon' ? 'bg-black border-neon-cyan/50' : 
                'bg-white border-slate-200'
              }`}
            >
              <h3 className={`text-xl font-bold mb-2 ${theme === 'neon' ? 'text-neon-cyan' : ''}`}>Clear All Chats?</h3>
              <p className={`text-sm mb-6 opacity-70 ${theme === 'neon' ? 'text-neon-cyan/70' : ''}`}>This action cannot be undone. All your conversation history will be permanently deleted.</p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowClearConfirm(false)}
                  className={`flex-1 py-3 rounded-xl font-bold transition-colors ${
                    theme === 'light' ? 'bg-slate-100 hover:bg-slate-200 text-slate-700' : 'bg-neutral-800 hover:bg-neutral-700 text-white'
                  }`}
                >
                  Cancel
                </button>
                <button 
                  onClick={handleClearAllChats}
                  className={`flex-1 py-3 rounded-xl font-bold transition-colors ${
                    theme === 'neon' ? 'bg-neon-cyan text-black hover:bg-neon-cyan/80' : 'bg-amber-500 hover:bg-amber-600 text-white'
                  }`}
                >
                  Delete All
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Logo */}
      <div className={`flex items-center gap-3 mb-8 transition-all duration-300 ${isCollapsed ? 'justify-center' : ''}`}>
        <Tooltip content="Aura GPT Profile" theme={theme} position="right">
          <div 
            onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'profile' } }))}
            className={`size-10 rounded-xl flex items-center justify-center text-white shadow-lg shrink-0 relative overflow-hidden cursor-pointer hover:scale-110 transition-transform ${
            theme === 'neon' ? 'bg-black border border-neon-cyan/50 text-neon-cyan shadow-neon-cyan/20' : 'liquid-gradient'
          }`}>
            <div className="absolute inset-0 opacity-20 bg-gradient-to-br from-white to-transparent"></div>
            <Sparkles size={24} className="relative z-10" />
          </div>
        </Tooltip>
        {!isCollapsed && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="overflow-hidden cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'profile' } }))}
          >
            <h1 className={`text-lg font-extrabold tracking-tight leading-none ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Aura GPT</h1>
            <p className={`text-xs font-semibold uppercase tracking-wider ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
              {plan === 'free' ? 'Free Suite' : plan === 'upg' ? 'Upgrade Suite' : 'Pro Suite'}
            </p>
          </motion.div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 w-full">
        <Tooltip content="Start New Conversation" theme={theme} position="right">
          <button 
            onClick={() => {
              onSelectChat?.(null);
              window.dispatchEvent(new CustomEvent('new-chat'));
            }}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-white shadow-lg transition-all hover:opacity-90 hover:scale-[1.02] active:scale-[0.98] shine-effect ${
            theme === 'neon' ? 'bg-neon-cyan text-black shadow-neon-cyan/30' : 'liquid-gradient shadow-primary/20'
          } ${isCollapsed ? 'justify-center px-0' : ''}`}>
            <PlusSquare size={22} className="shrink-0" />
            {!isCollapsed && <span className="text-sm font-black truncate">New Conversation</span>}
          </button>
        </Tooltip>
        
        {user ? (
          <>
            <div className={`pt-4 pb-2 ${isCollapsed ? 'flex justify-center' : ''}`}>
              {!isCollapsed ? (
                <p className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Services</p>
              ) : (
                <div className={`h-px w-8 ${theme === 'light' ? 'bg-slate-300' : 'bg-slate-800'}`} />
              )}
            </div>
            <NavItem icon={<MessageSquare size={16} />} label="Chat" active={!selectedChatId} theme={theme} isCollapsed={isCollapsed} onClick={() => {
              onSelectChat?.(null);
              window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'chat' } }));
            }} />
            <NavItem icon={<Zap size={16} />} label="AI Features" theme={theme} isCollapsed={isCollapsed} onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'features' } }))} />
            <NavItem icon={<Sparkles size={16} className="text-yellow-500" />} label="Sponsor Aura" theme={theme} isCollapsed={isCollapsed} onClick={() => window.dispatchEvent(new CustomEvent('open-sponsor-modal'))} />
            <NavItem icon={<Users size={16} />} label="Join Community" theme={theme} isCollapsed={isCollapsed} onClick={() => window.open('https://discord.gg/auragpt', '_blank')} />
            <NavItem icon={<Trash size={16} />} label="Clear All Chats" theme={theme} isCollapsed={isCollapsed} onClick={() => setShowClearConfirm(true)} />
            <NavItem icon={<Code size={16} />} label="Code" theme={theme} isCollapsed={isCollapsed} />
            <NavItem icon={<ImageIcon size={16} />} label="Images" theme={theme} isCollapsed={isCollapsed} />

            <div className={`pt-3 pb-1.5 ${isCollapsed ? 'flex justify-center' : ''}`}>
              {!isCollapsed ? (
                <p className="px-3 text-[9px] font-bold text-slate-500 uppercase tracking-widest opacity-70">Workspace</p>
              ) : (
                <div className={`h-px w-6 ${theme === 'light' ? 'bg-slate-300' : 'bg-slate-800'}`} />
              )}
            </div>

            <NavItem icon={<History size={16} />} label="History" theme={theme} isCollapsed={isCollapsed} />
            
            {!isCollapsed && chats.length > 0 && (
              <div className="px-3 py-1.5 space-y-1.5">
                <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1 opacity-70">Recent</div>
                <div className="max-h-40 overflow-y-auto no-scrollbar space-y-0.5">
                  {chats.map((chat) => (
                    <div key={chat.id} className="group relative">
                      <button 
                        onClick={() => onSelectChat?.(chat.id)}
                        className={`w-full text-left px-3 py-1.5 rounded-lg text-[11px] font-medium truncate transition-colors pr-8 ${
                          selectedChatId === chat.id
                            ? (theme === 'neon' ? 'bg-neon-cyan/20 text-neon-cyan' : 'bg-primary/10 text-primary')
                            : (theme === 'light' ? 'text-slate-700 hover:bg-slate-200' : 'text-slate-400 hover:bg-slate-800')
                        }`}
                      >
                        {chat.title}
                      </button>
                      <button 
                        onClick={(e) => handleDeleteChat(e, chat.id)}
                        className={`absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 p-1 transition-all ${
                          theme === 'neon' ? 'hover:text-neon-cyan' : 'hover:text-amber-500'
                        }`}
                      >
                        <X size={10} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <NavItem icon={<LayoutDashboard size={16} />} label="Templates" theme={theme} isCollapsed={isCollapsed} />
            <NavItem icon={<Cpu size={16} />} label="Models" theme={theme} isCollapsed={isCollapsed} />
          </>
        ) : (
          <div className="mt-8">
            {!isCollapsed ? (
              <div className={`p-4 rounded-2xl border ${
                theme === 'dark' ? 'bg-dark-surface border-dark-border' : 
                theme === 'neon' ? 'bg-black border-neon-cyan/20' : 
                'bg-slate-50 border-slate-300'
              }`}>
                <h3 className={`text-sm font-bold mb-2 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Join Aura GPT</h3>
                <p className="text-xs text-slate-600 mb-4 leading-relaxed">
                  Sign up to unlock chat history, custom models, and pro image generation.
                </p>
                <button 
                  onClick={() => window.dispatchEvent(new CustomEvent('open-login-modal'))}
                  className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm ${
                    theme === 'neon' ? 'bg-neon-cyan text-black' : 'bg-primary text-white hover:opacity-90'
                  }`}
                >
                  Sign Up / Login
                </button>
              </div>
            ) : (
              <div className="flex justify-center">
                <Tooltip content="Sign Up / Login" theme={theme} position="right">
                  <button 
                    onClick={() => window.dispatchEvent(new CustomEvent('open-login-modal'))}
                    className={`p-2 rounded-xl transition-all ${
                      theme === 'neon' ? 'bg-neon-cyan text-black' : 'bg-primary text-white'
                    }`}
                  >
                    <Sparkles size={20} />
                  </button>
                </Tooltip>
              </div>
            )}
          </div>
        )}
      </nav>

      {/* Sidebar Footer */}
      <div className="mt-auto pt-6 space-y-4 w-full">
        {user && plan !== 'pro' && !isCollapsed && (
          <motion.div 
            whileHover={{ scale: 1.02 }}
            onClick={() => window.dispatchEvent(new CustomEvent('open-upgrade-modal'))}
            className={`p-4 rounded-xl relative overflow-hidden group cursor-pointer ${
              theme === 'neon' ? 'bg-black border border-neon-cyan/30 text-neon-cyan' : 'bg-dark-surface border border-dark-border text-white'
            }`}
          >
            <div className="relative z-10">
              <p className={`text-xs font-bold mb-1 ${theme === 'neon' ? 'text-neon-cyan' : 'text-primary'}`}>UNLIMITED ACCESS</p>
              <p className="text-sm font-bold mb-3">{plan === 'upg' ? 'Upgrade to Pro Suite' : 'Upgrade to Pro Plan'}</p>
              <button className={`w-full py-2 rounded-lg text-xs font-bold transition-colors ${
                theme === 'neon' ? 'bg-neon-cyan text-black' : 'bg-white text-slate-900 hover:bg-slate-100'
              }`}>
                {plan === 'upg' ? 'Go Pro Now' : 'Get Started'}
              </button>
            </div>
            <div className={`absolute -right-4 -bottom-4 size-20 rounded-full blur-2xl group-hover:scale-150 transition-transform ${
              theme === 'neon' ? 'bg-neon-cyan/20' : 'bg-primary/20'
            }`}></div>
          </motion.div>
        )}

        {user && plan !== 'free' && !isCollapsed && (
          <motion.div 
            whileHover={{ scale: 1.02 }}
            onClick={() => window.dispatchEvent(new CustomEvent('downgrade-to-free'))}
            className={`p-4 rounded-xl border transition-all cursor-pointer group ${
              theme === 'dark' ? 'bg-dark-surface border-dark-border hover:border-neutral-700' : 
              theme === 'neon' ? 'bg-black border-neon-cyan/20 hover:border-neon-cyan/40' : 
              'bg-slate-50 border-slate-300 hover:border-slate-400'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`size-8 rounded-lg flex items-center justify-center ${
                theme === 'neon' ? 'bg-neon-cyan/10 text-neon-cyan' : 'bg-slate-200 text-slate-600'
              }`}>
                <ArrowDownCircle size={18} />
              </div>
              <div>
                <p className={`text-xs font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Switch to Free</p>
                <p className="text-[10px] text-slate-500">Downgrade your plan</p>
              </div>
            </div>
          </motion.div>
        )}

        <div className="space-y-2">
          <Tooltip content="App Settings" theme={theme} position="right">
            <button 
              onClick={() => window.dispatchEvent(new CustomEvent('open-settings-modal'))}
              className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-lg transition-colors group ${
                theme === 'light' ? 'text-slate-700 hover:bg-slate-200' : 'text-slate-400 hover:bg-slate-800'
              } ${isCollapsed ? 'justify-center px-0' : ''}`}
            >
              <Settings size={16} className={`${theme === 'light' ? 'text-slate-500' : 'text-slate-400'} group-hover:text-primary transition-colors shrink-0`} />
              {!isCollapsed && <span className="text-xs font-medium truncate">Settings</span>}
            </button>
          </Tooltip>

          {user && (
            <div className={`flex flex-col gap-3 px-2 ${isCollapsed ? 'items-center' : ''}`}>
              <div className={`flex items-center gap-2 px-2 py-1 rounded-full border ${
                theme === 'neon' ? 'bg-neon-cyan/5 text-neon-cyan border-neon-cyan/20' : 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20'
              }`}>
                <div className={`size-1.5 rounded-full animate-pulse ${theme === 'neon' ? 'bg-neon-cyan' : 'bg-emerald-500'}`} />
                {!isCollapsed && <span className="text-[9px] font-bold uppercase tracking-wider">Backend: Online</span>}
              </div>
              
              <div className={`flex items-center justify-between w-full ${isCollapsed ? 'flex-col gap-4' : ''}`}>
                <Tooltip content="User Profile" theme={theme} position="right">
                <div 
                  onClick={() => window.dispatchEvent(new CustomEvent('open-settings-modal', { detail: { tab: 'profile' } }))}
                  className="flex items-center gap-2 min-w-0 cursor-pointer hover:opacity-80 transition-opacity"
                >
                  <div className="relative">
                    <img 
                      src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName || 'User'}`} 
                      alt={user.displayName || 'User'} 
                      className={`size-10 rounded-full border-2 shrink-0 shadow-lg object-cover ${theme === 'light' ? 'border-slate-400' : 'border-slate-700'}`}
                      referrerPolicy="no-referrer"
                    />
                    {user.providerData?.some(p => p.providerId === 'google.com') && (
                      <div className="absolute -bottom-1 -right-1 size-4 bg-white rounded-full flex items-center justify-center shadow-md border border-slate-200">
                        <Chrome size={10} className="text-[#4285F4]" />
                      </div>
                    )}
                  </div>
                  {!isCollapsed && (
                    <div className="flex flex-col min-w-0">
                      <span className={`text-[11px] font-bold truncate w-24 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{user.displayName || 'User'}</span>
                      <span className="text-[9px] text-slate-500 truncate w-24">{user.email}</span>
                    </div>
                  )}
                </div>
              </Tooltip>
              <Tooltip content="Logout" theme={theme} position="top">
                <button 
                  onClick={handleLogout}
                  className={`p-1.5 rounded-lg transition-colors ${
                    theme === 'light' ? 'text-slate-500 hover:bg-red-50 hover:text-red-600' : 'text-slate-500 hover:bg-red-900/20 hover:text-red-400'
                  }`}
                >
                  <LogOut size={16} />
                </button>
              </Tooltip>
            </div>
          </div>
        )}
      </div>
      </div>
    </div>
  );
}

function NavItem({ icon, label, active, theme, isCollapsed, onClick }: { icon: React.ReactNode, label: string, active?: boolean, theme?: string, isCollapsed?: boolean, onClick?: () => void }) {
  return (
    <Tooltip content={label} theme={theme as any} position="right">
      <button 
        onClick={onClick}
        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors group ${
          active 
            ? (theme === 'neon' ? 'bg-neon-cyan/20 text-neon-cyan' : 'bg-primary/10 text-primary')
            : (theme === 'light' ? 'text-slate-700 hover:bg-slate-200' : 'text-slate-400 hover:bg-dark-surface')
        } ${isCollapsed ? 'justify-center px-0' : ''}`}
      >
        <span className={`${active ? (theme === 'neon' ? 'text-neon-cyan' : 'text-primary') : (theme === 'light' ? 'text-slate-500' : 'text-slate-400') + ' group-hover:text-primary'} transition-colors shrink-0`}>
          {icon}
        </span>
        {!isCollapsed && <span className="text-xs font-medium truncate">{label}</span>}
      </button>
    </Tooltip>
  );
}
