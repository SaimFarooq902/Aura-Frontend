import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import { ChatSession } from './components/DashboardContent';
import UpgradeModal from './components/UpgradeModal';
import SettingsModal from './components/SettingsModal';
import LoginScreen from './components/LoginScreen';
import ProfilePage from './components/ProfilePage';
import FeaturesPage from './components/FeaturesPage';
import SplashScreen from './components/SplashScreen';
import SponsorModal from './components/SponsorModal';
import { motion, AnimatePresence } from 'motion/react';
import { subscribeToAuthChanges, User, syncUser, loginAsGuest } from './services/authService';

export default function App() {
  const [showSplash, setShowSplash] = useState(false);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState<'chat' | 'profile' | 'features'>('chat');
  const [selectedChatId, setSelectedChatId] = useState<string | null>(() => {
    return localStorage.getItem('voltai-selected-chat-id');
  });

  useEffect(() => {
    if (selectedChatId) {
      localStorage.setItem('voltai-selected-chat-id', selectedChatId);
    } else {
      localStorage.removeItem('voltai-selected-chat-id');
    }
  }, [selectedChatId]);

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState(() => {
    return localStorage.getItem('aura-user-name') || 'User';
  });

  useEffect(() => {
    localStorage.setItem('aura-user-name', userName);
  }, [userName]);

  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [settingsInitialTab, setSettingsInitialTab] = useState<'profile' | 'general' | 'features' | 'data' | 'security' | 'billing'>('general');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isSponsorModalOpen, setIsSponsorModalOpen] = useState(false);
  const [loginInitialView, setLoginInitialView] = useState<'login' | 'signup'>('login');
  const [plan, setPlan] = useState<'free' | 'upg' | 'pro'>(() => {
    const saved = localStorage.getItem('voltai-plan');
    return (saved as 'free' | 'upg' | 'pro') || 'free';
  });
  const [theme, setTheme] = useState<'light' | 'dark' | 'neon' | 'system'>(() => {
    const saved = localStorage.getItem('voltai-theme');
    return (saved as 'light' | 'dark' | 'neon' | 'system') || 'dark';
  });
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    const saved = localStorage.getItem('voltai-sidebar-collapsed');
    return saved === 'true';
  });
  const [isStreaming, setIsStreaming] = useState(false);

  useEffect(() => {
    localStorage.setItem('voltai-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('voltai-sidebar-collapsed', isSidebarCollapsed.toString());
  }, [isSidebarCollapsed]);

  useEffect(() => {
    let titleInterval: any;
    if (isStreaming) {
      const frames = ['✧ Aura GPT', '✦ Aura GPT', '✧ Aura GPT'];
      let i = 0;
      titleInterval = setInterval(() => {
        document.title = frames[i % frames.length];
        i++;
      }, 500);
    } else {
      document.title = 'Aura GPT';
    }
    return () => clearInterval(titleInterval);
  }, [isStreaming]);

  useEffect(() => {
    localStorage.setItem('voltai-plan', plan);
  }, [plan]);

  useEffect(() => {
    const root = window.document.documentElement;
    const applyTheme = (currentTheme: 'light' | 'dark' | 'neon' | 'system') => {
      root.classList.remove('light', 'dark', 'neon');
      
      let themeToApply = currentTheme;
      if (currentTheme === 'system') {
        themeToApply = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      }
      
      root.classList.add(themeToApply);
      root.setAttribute('data-theme', themeToApply);
    };

    applyTheme(theme);

    if (theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = () => applyTheme('system');
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, [theme]);

  // REMOVED: Automatically opening login modal on startup.

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((user) => {
      setIsAuthReady(true);
      if (user) {
        setUser(user);
        setIsLoggedIn(true);
        const name = user.displayName || user.email?.split('@')[0] || 'User';
        setUserName(name);
        setIsLoginModalOpen(false);
        syncUser(user);
      } else {
        setUser(null);
        setIsLoggedIn(false);
      }
    });

    const handleOpenUpgradeModal = () => setIsUpgradeModalOpen(true);
    const handleOpenSettingsModal = (e?: any) => {
      if (e?.detail?.tab) {
        setSettingsInitialTab(e.detail.tab);
      } else {
        setSettingsInitialTab('general');
      }
      setIsSettingsModalOpen(true);
    };
    const handleOpenLoginModal = (e?: any) => {
      if (e?.detail?.view) {
        setLoginInitialView(e.detail.view);
      } else {
        setLoginInitialView('login');
      }
      setIsLoginModalOpen(true);
    };
    const handleOpenSponsorModal = () => setIsSponsorModalOpen(true);
    const handleLogout = () => setIsLoggedIn(false);
    const handleDowngradeToFree = () => setPlan('free');
    const handleToggleSidebar = () => {
      if (window.innerWidth >= 1024) {
        setIsSidebarCollapsed(prev => !prev);
      } else {
        window.dispatchEvent(new CustomEvent('open-mobile-menu-internal'));
      }
    };
    
    const handleNavigate = (e: any) => {
      if (e.detail?.page) {
        setCurrentPage(e.detail.page);
      }
    };

    const handleShowToast = (e: any) => {
      if (e.detail?.message) {
        showToast(e.detail.message, e.detail.type || 'info');
      }
    };
    
    window.addEventListener('open-upgrade-modal', handleOpenUpgradeModal);
    window.addEventListener('open-settings-modal', handleOpenSettingsModal);
    window.addEventListener('open-login-modal', handleOpenLoginModal);
    window.addEventListener('open-sponsor-modal', handleOpenSponsorModal);
    window.addEventListener('logout', handleLogout);
    window.addEventListener('downgrade-to-free', handleDowngradeToFree);
    window.addEventListener('toggle-sidebar', handleToggleSidebar);
    window.addEventListener('navigate', handleNavigate);
    window.addEventListener('show-toast', handleShowToast);
    
    // Check for Gemini API Key
    const apiKey = (process.env as any).GEMINI_API_KEY || (process.env as any).API_KEY;
    if (!apiKey || apiKey === 'undefined' || apiKey === 'null' || apiKey.length < 10) {
      console.error("Aura GPT: Gemini API Key is missing or invalid. AI replies will not work.");
      setTimeout(() => {
        showToast("Gemini API Key is missing. Please set it in Settings.", "error");
      }, 3000);
    }

    return () => {
      unsubscribe();
      window.removeEventListener('open-upgrade-modal', handleOpenUpgradeModal);
      window.removeEventListener('open-settings-modal', handleOpenSettingsModal);
      window.removeEventListener('open-login-modal', handleOpenLoginModal);
      window.removeEventListener('open-sponsor-modal', handleOpenSponsorModal);
      window.removeEventListener('logout', handleLogout);
      window.removeEventListener('downgrade-to-free', handleDowngradeToFree);
      window.removeEventListener('toggle-sidebar', handleToggleSidebar);
      window.removeEventListener('navigate', handleNavigate);
      window.removeEventListener('show-toast', handleShowToast);
    };
  }, []);

  const [selectedModel, setSelectedModel] = useState(() => {
    return localStorage.getItem('aura-selected-model') || 'aura-multi';
  });
  useEffect(() => {
    localStorage.setItem('aura-selected-model', selectedModel);
  }, [selectedModel]);

  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    if (deferredPrompt) {
      const timer = setTimeout(() => {
        window.dispatchEvent(new CustomEvent('show-toast', {
          detail: {
            message: 'Install Aura for a better experience!',
            type: 'info'
          }
        }));
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [deferredPrompt]);
  const [isPwaInstalled, setIsPwaInstalled] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    // Check if app is already installed
    if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone) {
      setIsPwaInstalled(true);
    }

    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      console.log('PWA Install Prompt Ready');
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsPwaInstalled(true);
      showToast('Aura Installed Successfully!', 'success');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    // Custom event to trigger PWA install from settings
    const handleTriggerPwaInstall = async () => {
      if (isPwaInstalled) {
        showToast('Aura is already installed on your device.', 'info');
        return;
      }

      if (deferredPrompt) {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
          console.log('User accepted the PWA install');
          setDeferredPrompt(null);
        }
      } else {
        const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
        if (isIOS) {
          showToast('On iOS: Tap Share icon then "Add to Home Screen"', 'info');
        } else {
          showToast('To install: Look for the install icon in your browser address bar.', 'info');
        }
      }
    };

    window.addEventListener('trigger-pwa-install', handleTriggerPwaInstall);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('trigger-pwa-install', handleTriggerPwaInstall);
    };
  }, [deferredPrompt, isPwaInstalled]);
  
  return (
    <>
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[300] px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border backdrop-blur-md"
            style={{
              backgroundColor: theme === 'dark' ? 'rgba(24, 24, 27, 0.9)' : 
                               theme === 'neon' ? 'rgba(0, 0, 0, 0.9)' : 
                               'rgba(255, 255, 255, 0.9)',
              borderColor: toast.type === 'error' ? 'rgba(239, 68, 68, 0.5)' : 
                           toast.type === 'success' ? 'rgba(34, 197, 94, 0.5)' : 
                           theme === 'neon' ? 'rgba(0, 255, 255, 0.5)' : 
                           'rgba(25, 120, 229, 0.5)',
              color: theme === 'light' ? '#1e293b' : '#ffffff'
            }}
          >
            <div className={`size-2 rounded-full animate-pulse ${
              toast.type === 'error' ? 'bg-amber-500' : 
              toast.type === 'success' ? 'bg-green-500' : 
              'bg-primary'
            }`} />
            <span className="text-sm font-bold tracking-tight">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}
      </AnimatePresence>

      <div className={`flex h-screen overflow-hidden transition-colors duration-300 ${
        theme === 'dark' ? 'bg-dark-bg text-white' : 
        theme === 'neon' ? 'bg-black text-neon-cyan' : 
        'bg-background-light text-slate-900'
      }`}>
        <Sidebar 
          user={user} 
          plan={plan} 
          theme={theme} 
          selectedChatId={selectedChatId} 
          onSelectChat={setSelectedChatId}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        />
        
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <Header 
            user={user} 
            plan={plan} 
            theme={theme} 
            selectedModel={selectedModel}
            setSelectedModel={setSelectedModel}
            selectedChatId={selectedChatId}
          />
          
          <div className="flex-1 flex flex-col min-h-0 relative">
            {currentPage === 'chat' && (
              <ChatSession 
                key={user?.uid || 'guest'}
                user={user} 
                userName={userName} 
                plan={plan} 
                theme={theme} 
                chatId={selectedChatId} 
                onChatCreated={setSelectedChatId}
                selectedModel={selectedModel}
                setSelectedModel={setSelectedModel}
                parentIsStreaming={isStreaming}
              />
            )}
            {currentPage === 'profile' && (
              <ProfilePage 
                user={user} 
                theme={theme} 
                onBack={() => setCurrentPage('chat')} 
              />
            )}
            {currentPage === 'features' && (
              <FeaturesPage 
                theme={theme} 
                plan={plan}
                onBack={() => setCurrentPage('chat')} 
              />
            )}
          </div>
        </main>

      <AnimatePresence>
        {isLoginModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsLoginModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto no-scrollbar"
            >
              <LoginScreen 
                initialView={loginInitialView}
                onLogin={(name) => {
                  setUserName(name);
                  setIsLoggedIn(true);
                  setIsLoginModalOpen(false);
                }} 
                onCancel={() => setIsLoginModalOpen(false)} 
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <UpgradeModal 
        isOpen={isUpgradeModalOpen} 
        onClose={() => setIsUpgradeModalOpen(false)} 
        onUpgrade={(newPlan) => {
          setPlan(newPlan);
        }}
      />

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        theme={theme}
        setTheme={setTheme}
        user={user}
        plan={plan}
        initialTab={settingsInitialTab}
      />

      <SponsorModal 
        isOpen={isSponsorModalOpen}
        onClose={() => setIsSponsorModalOpen(false)}
        theme={theme}
      />
    </div>
    </>
  );
}
