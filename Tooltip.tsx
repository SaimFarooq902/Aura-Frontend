import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Settings, 
  Zap, 
  Database, 
  Shield, 
  CreditCard, 
  Code,
  Cpu,
  Monitor, 
  Sun, 
  Moon,
  ChevronRight,
  RefreshCcw,
  Check,
  User as UserIcon,
  Camera,
  Calendar,
  MapPin,
  Download,
  Sparkles
} from 'lucide-react';
import { User, updateUserProfile, updateFirestoreProfile, updatePassword as firebaseUpdatePassword, clearChatHistory } from '../services/authService';
// Removed Firebase imports as we are using a custom backend

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: 'light' | 'dark' | 'neon' | 'system';
  setTheme: (theme: 'light' | 'dark' | 'neon' | 'system') => void;
  user: User | null;
  plan: 'free' | 'upg' | 'pro';
  initialTab?: Tab;
}

type Tab = 'profile' | 'general' | 'features' | 'data' | 'security' | 'billing' | 'download';

export default function SettingsModal({ isOpen, onClose, theme, setTheme, user, plan, initialTab = 'general' }: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<Tab>(initialTab);
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [nationality, setNationality] = useState('');
  const [bio, setBio] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [birthday, setBirthday] = useState('');
  const [location, setLocation] = useState('');
  const [imageCount, setImageCount] = useState(0);
  const [isUpdating, setIsUpdating] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Update display name when user changes
  React.useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || '');
      fetchFirestoreProfile();
    }
  }, [user]);

  const fetchFirestoreProfile = async () => {
    if (!user) return;
    setNationality(user.nationality || '');
    setBio(user.bio || '');
    setPhoneNumber(user.phoneNumber || '');
    setBirthday(user.birthday || '');
    setLocation(user.location || '');
    setImageCount(0); // Placeholder or fetch from backend
  };

  const [isPwaInstalled, setIsPwaInstalled] = useState(false);

  React.useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone) {
      setIsPwaInstalled(true);
    }
  }, []);

  // Update active tab when initialTab changes (e.g. when opened from profile click)
  React.useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  const themeClasses = {
    text: theme === 'dark' ? 'text-white' : theme === 'neon' ? 'text-neon-cyan' : 'text-slate-900',
    subtext: theme === 'dark' ? 'text-slate-400' : theme === 'neon' ? 'text-neon-cyan/70' : 'text-slate-500',
    border: theme === 'dark' ? 'border-slate-700' : theme === 'neon' ? 'border-neon-cyan/20' : 'border-slate-200',
    bg: theme === 'dark' ? 'bg-slate-800' : theme === 'neon' ? 'bg-black' : 'bg-slate-100',
  };

  const handleUpdateProfile = async () => {
    if (!user) return;
    setIsUpdating(true);
    try {
      await updateUserProfile(displayName, user.photoURL);
      await updateFirestoreProfile({
        nationality,
        bio,
        phoneNumber,
        birthday,
        location,
        displayName
      });
      window.dispatchEvent(new CustomEvent('show-toast', { detail: { message: 'Profile updated successfully!', type: 'success' } }));
    } catch (error) {
      console.error("Update error:", error);
      window.dispatchEvent(new CustomEvent('show-toast', { detail: { message: 'Failed to update profile', type: 'error' } }));
    } finally {
      setIsUpdating(false);
    }
  };

  const handleUpdatePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setIsUpdating(true);
    try {
      // In a real app, you'd upload to Firebase Storage. 
      // For this demo, we'll use a data URL or a placeholder.
      const reader = new FileReader();
      reader.onloadend = async () => {
        const photoURL = reader.result as string;
        await updateUserProfile(displayName, photoURL);
        window.dispatchEvent(new CustomEvent('show-toast', { detail: { message: 'Profile photo updated!', type: 'success' } }));
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("Photo update error:", error);
      window.dispatchEvent(new CustomEvent('show-toast', { detail: { message: 'Failed to update photo', type: 'error' } }));
    } finally {
      setIsUpdating(false);
    }
  };

  const handleChangePassword = async () => {
    if (!newPassword || newPassword !== confirmPassword) {
      window.dispatchEvent(new CustomEvent('show-toast', { detail: { message: 'Passwords do not match!', type: 'error' } }));
      return;
    }

    setIsUpdatingPassword(true);
    try {
      await firebaseUpdatePassword(newPassword);
      setNewPassword('');
      setConfirmPassword('');
      window.dispatchEvent(new CustomEvent('show-toast', { detail: { message: 'Password updated successfully!', type: 'success' } }));
    } catch (error: any) {
      console.error("Password update error:", error);
      window.dispatchEvent(new CustomEvent('show-toast', { detail: { message: error.message || 'Failed to update password', type: 'error' } }));
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleClearAllChats = async () => {
    if (!user) return;
    
    setIsUpdating(true);
    try {
      const success = await clearChatHistory();
      if (success) {
        window.dispatchEvent(new CustomEvent('show-toast', { detail: { message: 'Chat history cleared successfully.', type: 'success' } }));
        window.dispatchEvent(new CustomEvent('chats-cleared'));
      } else {
        throw new Error('Failed to clear chat history');
      }
    } catch (error) {
      console.error('Error clearing chats:', error);
      window.dispatchEvent(new CustomEvent('show-toast', { detail: { message: 'Failed to clear chat history', type: 'error' } }));
    } finally {
      setIsUpdating(false);
    }
  };

  const handleClearAppData = () => {
    localStorage.clear();
    window.dispatchEvent(new CustomEvent('show-toast', { detail: { message: 'App data cleared. Refreshing...', type: 'success' } }));
    setTimeout(() => {
      window.location.reload();
    }, 1500);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className={`relative w-full max-w-4xl rounded-2xl md:rounded-[2rem] shadow-2xl flex flex-col md:flex-row overflow-hidden h-[95vh] md:h-[600px] ${
            theme === 'dark' ? 'bg-black' : theme === 'neon' ? 'bg-black border border-neon-cyan/30' : 'bg-white'
          }`}
        >
          {/* Sidebar */}
          <div className={`w-full md:w-64 border-b md:border-b-0 md:border-r p-3 md:p-6 flex flex-col shrink-0 ${
            theme === 'dark' ? 'bg-dark-surface border-dark-border' : theme === 'neon' ? 'bg-black border-r-neon-cyan/20' : 'bg-slate-100 border-slate-200'
          }`}>
            <div className="flex items-center gap-3 mb-4 md:mb-10">
              <div className={`size-8 md:size-10 rounded-xl flex items-center justify-center shrink-0 ${
                theme === 'neon' ? 'bg-neon-cyan/10 text-neon-cyan' : 'bg-orange-100 text-orange-600'
              }`}>
                <Zap size={20} fill="currentColor" className="md:size-6" />
              </div>
              <h2 className={`text-base md:text-lg font-bold truncate ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                {user ? 'Pro Settings' : 'App Settings'}
              </h2>
            </div>

            <nav className="flex md:flex-col gap-1 overflow-x-auto no-scrollbar pb-2 md:pb-0 -mx-1 px-1">
              {user && (
                <TabButton 
                  active={activeTab === 'profile'} 
                  onClick={() => setActiveTab('profile')} 
                  icon={<UserIcon size={18} />} 
                  label="My Profile" 
                  theme={theme}
                />
              )}
              <TabButton 
                active={activeTab === 'general'} 
                onClick={() => setActiveTab('general')} 
                icon={<Settings size={18} />} 
                label="General" 
                theme={theme}
              />
              {user && (
                <>
                  <TabButton 
                    active={activeTab === 'features'} 
                    onClick={() => setActiveTab('features')} 
                    icon={<Check size={18} className="border-2 border-current rounded-md p-0.5" />} 
                    label="Pro Features" 
                    theme={theme}
                  />
                  <TabButton 
                    active={activeTab === 'data'} 
                    onClick={() => setActiveTab('data')} 
                    icon={<Database size={18} />} 
                    label="Data Controls" 
                    theme={theme}
                  />
                  <TabButton 
                    active={activeTab === 'security'} 
                    onClick={() => setActiveTab('security')} 
                    icon={<Shield size={18} />} 
                    label="Security" 
                    theme={theme}
                  />
                  <TabButton 
                    active={activeTab === 'billing'} 
                    onClick={() => setActiveTab('billing')} 
                    icon={<CreditCard size={18} />} 
                    label="Billing" 
                    theme={theme}
                  />
                </>
              )}
              {!isPwaInstalled && (
                <TabButton 
                  active={activeTab === 'download'} 
                  onClick={() => setActiveTab('download')} 
                  icon={<Download size={18} />} 
                  label="Download App" 
                  theme={theme}
                />
              )}
            </nav>

            <div className="hidden md:block mt-auto">
              <div className={`rounded-2xl p-4 border ${
                theme === 'dark' ? 'bg-dark-surface border-dark-border' : theme === 'neon' ? 'bg-neon-cyan/5 border-neon-cyan/20' : 'bg-orange-50 border-orange-100'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-[10px] font-black uppercase tracking-widest ${theme === 'neon' ? 'text-neon-cyan' : 'text-orange-600'}`}>Status</span>
                  <div className={`size-2 rounded-full animate-pulse ${theme === 'neon' ? 'bg-neon-cyan shadow-[0_0_8px_rgba(0,255,255,0.5)]' : 'bg-orange-500'}`}></div>
                </div>
                <p className={`text-xs font-bold mb-1 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                  {plan === 'pro' ? 'Pro Plan Active' : plan === 'upg' ? 'Upgrade Suite' : 'Free Plan'}
                </p>
                <p className={`text-[10px] ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                  {plan === 'free' ? 'Limited features' : 'Renewal: Oct 24, 2023'}
                </p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className={`flex-1 flex flex-col min-w-0 ${theme === 'dark' ? 'bg-black' : theme === 'neon' ? 'bg-black' : 'bg-white'}`}>
            <div className={`p-4 md:p-8 border-b flex items-center justify-between shrink-0 ${
              theme === 'dark' ? 'border-dark-border' : theme === 'neon' ? 'border-neon-cyan/20' : 'border-slate-200'
            }`}>
              <div className="min-w-0">
                <h3 className={`text-lg md:text-2xl font-bold truncate ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                  {activeTab === 'features' ? 'Pro Features' : activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
                </h3>
                <p className={`text-[10px] md:text-sm truncate ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                  {activeTab === 'features' ? `Enabled features for your ${plan} plan` : 'Configure high-performance AI engine settings'}
                </p>
              </div>
              <button onClick={onClose} className={`p-1.5 md:p-2 rounded-full transition-colors shrink-0 ${
                theme === 'light' ? 'hover:bg-slate-100 text-slate-500' : 'hover:bg-dark-surface text-slate-400'
              }`}>
                <X size={18} className="md:size-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 md:p-8 no-scrollbar">
              {activeTab === 'profile' && (
                <div className="space-y-8">
                  <section>
                    <h4 className={`text-xs font-black uppercase tracking-widest mb-6 ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>Personal Information</h4>
                    {user ? (
                      <div className="flex flex-col items-center sm:items-start gap-6">
                        <div className="relative group">
                          <img 
                            src={user?.photoURL || `https://ui-avatars.com/api/?name=${user?.displayName || 'User'}`} 
                            alt="Profile" 
                            className={`size-24 rounded-3xl border-4 shadow-xl object-cover ${theme === 'light' ? 'border-slate-100' : 'border-dark-border'}`}
                          />
                          <input 
                            type="file" 
                            ref={fileInputRef}
                            onChange={handleUpdatePhoto}
                            accept="image/*"
                            className="hidden"
                          />
                          <button 
                            onClick={() => fileInputRef.current?.click()}
                            className={`absolute -bottom-2 -right-2 size-8 rounded-xl flex items-center justify-center shadow-lg hover:scale-110 transition-transform ${
                            theme === 'neon' ? 'bg-neon-cyan text-black' : 'bg-orange-600 text-white'
                          }`}>
                            <Camera size={16} />
                          </button>
                        </div>
                        
                        <div className="w-full space-y-4">
                          <div className="space-y-1">
                            <label className={`text-[10px] font-black uppercase tracking-widest ml-1 ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>Display Name</label>
                            <input 
                              type="text" 
                              value={displayName}
                              onChange={(e) => setDisplayName(e.target.value)}
                              className={`w-full border rounded-2xl px-4 py-3 outline-none transition-all text-sm font-bold ${
                                theme === 'dark' ? 'bg-dark-surface border-dark-border text-white focus:border-primary' : 
                                theme === 'neon' ? 'bg-black border-neon-cyan/20 text-neon-cyan focus:border-neon-cyan' : 
                                'bg-slate-100 border-slate-200 text-slate-900 focus:border-orange-500'
                              }`}
                              placeholder="Your Name"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className={`text-[10px] font-black uppercase tracking-widest ml-1 ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>Nationality</label>
                            <input 
                              type="text" 
                              value={nationality}
                              onChange={(e) => setNationality(e.target.value)}
                              className={`w-full border rounded-2xl px-4 py-3 outline-none transition-all text-sm font-bold ${
                                theme === 'dark' ? 'bg-dark-surface border-dark-border text-white focus:border-primary' : 
                                theme === 'neon' ? 'bg-black border-neon-cyan/20 text-neon-cyan focus:border-neon-cyan' : 
                                'bg-slate-100 border-slate-200 text-slate-900 focus:border-orange-500'
                              }`}
                              placeholder="e.g. Pakistani"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className={`text-[10px] font-black uppercase tracking-widest ml-1 ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>Phone Number</label>
                            <input 
                              type="text" 
                              value={phoneNumber}
                              onChange={(e) => setPhoneNumber(e.target.value)}
                              className={`w-full border rounded-2xl px-4 py-3 outline-none transition-all text-sm font-bold ${
                                theme === 'dark' ? 'bg-dark-surface border-dark-border text-white focus:border-primary' : 
                                theme === 'neon' ? 'bg-black border-neon-cyan/20 text-neon-cyan focus:border-neon-cyan' : 
                                'bg-slate-100 border-slate-200 text-slate-900 focus:border-orange-500'
                              }`}
                              placeholder="e.g. +92 300 1234567"
                            />
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1">
                              <label className={`text-[10px] font-black uppercase tracking-widest ml-1 ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>Birthday</label>
                              <input 
                                type="date" 
                                value={birthday}
                                onChange={(e) => setBirthday(e.target.value)}
                                className={`w-full border rounded-2xl px-4 py-3 outline-none transition-all text-sm font-bold [color-scheme:dark] ${
                                  theme === 'dark' ? 'bg-dark-surface border-dark-border text-white focus:border-primary' : 
                                  theme === 'neon' ? 'bg-black border-neon-cyan/20 text-neon-cyan focus:border-neon-cyan' : 
                                  'bg-slate-100 border-slate-200 text-slate-900 focus:border-orange-500'
                                }`}
                              />
                            </div>
                            <div className="space-y-1">
                              <label className={`text-[10px] font-black uppercase tracking-widest ml-1 ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>Location</label>
                              <input 
                                type="text" 
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                className={`w-full border rounded-2xl px-4 py-3 outline-none transition-all text-sm font-bold ${
                                  theme === 'dark' ? 'bg-dark-surface border-dark-border text-white focus:border-primary' : 
                                  theme === 'neon' ? 'bg-black border-neon-cyan/20 text-neon-cyan focus:border-neon-cyan' : 
                                  'bg-slate-100 border-slate-200 text-slate-900 focus:border-orange-500'
                                }`}
                                placeholder="e.g. London, UK"
                              />
                            </div>
                          </div>
                          <div className="space-y-1">
                            <label className={`text-[10px] font-black uppercase tracking-widest ml-1 ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>Bio</label>
                            <textarea 
                              value={bio}
                              onChange={(e) => setBio(e.target.value)}
                              rows={3}
                              className={`w-full border rounded-2xl px-4 py-3 outline-none transition-all text-sm font-bold resize-none ${
                                theme === 'dark' ? 'bg-dark-surface border-dark-border text-white focus:border-primary' : 
                                theme === 'neon' ? 'bg-black border-neon-cyan/20 text-neon-cyan focus:border-neon-cyan' : 
                                'bg-slate-100 border-slate-200 text-slate-900 focus:border-orange-500'
                              }`}
                              placeholder="Tell us about yourself..."
                            />
                          </div>
                          <div className="space-y-1 opacity-60">
                            <label className={`text-[10px] font-black uppercase tracking-widest ml-1 ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>Email Address</label>
                            <input 
                              type="email" 
                              disabled
                              value={user?.email || ''}
                              className={`w-full border rounded-2xl px-4 py-3 outline-none text-sm font-medium cursor-not-allowed ${
                                theme === 'dark' ? 'bg-black border-dark-border text-neutral-500' : 
                                theme === 'neon' ? 'bg-black border-neon-cyan/10 text-neon-cyan/40' : 
                                'bg-slate-200 border-slate-300 text-slate-600'
                              }`}
                            />
                          </div>
                          <button 
                            onClick={handleUpdateProfile}
                            disabled={isUpdating}
                            className={`px-8 py-3 rounded-2xl text-sm font-bold transition-all disabled:opacity-50 ${
                              theme === 'neon' ? 'bg-neon-cyan text-black hover:bg-neon-cyan/90' : 'bg-slate-900 text-white hover:bg-slate-800'
                            }`}
                          >
                            {isUpdating ? 'Updating...' : 'Save Changes'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className={`p-8 rounded-3xl border text-center ${
                        theme === 'dark' ? 'bg-dark-surface border-dark-border' : theme === 'neon' ? 'bg-black border-neon-cyan/20' : 'bg-slate-50 border-slate-200'
                      }`}>
                        <UserIcon size={48} className="mx-auto mb-4 opacity-20" />
                        <h5 className={`text-lg font-bold mb-2 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Login Required</h5>
                        <p className={`text-sm mb-6 ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>Please sign in to view and manage your profile information.</p>
                        <button 
                          onClick={() => {
                            onClose();
                            window.dispatchEvent(new CustomEvent('open-login-modal'));
                          }}
                          className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${
                            theme === 'neon' ? 'bg-neon-cyan text-black' : 'bg-primary text-white'
                          }`}
                        >
                          Sign In
                        </button>
                      </div>
                    )}
                  </section>
                </div>
              )}

              {activeTab === 'general' && (
                <div className="space-y-8">
                  <section>
                    <h4 className={`text-xs font-black uppercase tracking-widest mb-4 ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>Appearance</h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4">
                      <ThemeOption 
                        active={theme === 'light'} 
                        onClick={() => setTheme('light')} 
                        icon={<Sun size={20} />} 
                        label="Light" 
                        theme={theme}
                      />
                      <ThemeOption 
                        active={theme === 'dark'} 
                        onClick={() => setTheme('dark')} 
                        icon={<Moon size={20} />} 
                        label="Dark" 
                        theme={theme}
                      />
                      <ThemeOption 
                        active={theme === 'neon'} 
                        onClick={() => setTheme('neon')} 
                        icon={<Zap size={20} />} 
                        label="Neon" 
                        theme={theme}
                      />
                      <ThemeOption 
                        active={theme === 'system'} 
                        onClick={() => setTheme('system')} 
                        icon={<Monitor size={20} />} 
                        label="System" 
                        theme={theme}
                      />
                    </div>
                  </section>

                  <section className="mt-8">
                    <h4 className={`text-xs font-black uppercase tracking-widest mb-4 ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>Platform</h4>
                    <div className={`p-6 rounded-3xl border ${
                      theme === 'dark' ? 'bg-dark-surface border-dark-border' : theme === 'neon' ? 'bg-black border-neon-cyan/20' : 'bg-slate-50 border-slate-200'
                    }`}>
                      <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
                        <div className={`size-16 rounded-2xl flex items-center justify-center shrink-0 shadow-lg ${
                          theme === 'neon' ? 'bg-neon-cyan/10 text-neon-cyan' : 'bg-orange-100 text-orange-600'
                        }`}>
                          <Download size={32} />
                        </div>
                        <div className="flex-1">
                          <p className={`text-lg font-black tracking-tight mb-1 ${themeClasses.text}`}>Install Aura</p>
                          <p className={`text-sm mb-4 leading-relaxed ${themeClasses.subtext}`}>
                            {isPwaInstalled ? 'Aura is already installed on your device.' : 'Install Aura on your device for a faster, native experience. Works on Windows, Mac, iOS, and Android.'}
                          </p>
                          {!isPwaInstalled && (
                            <button 
                              onClick={() => window.dispatchEvent(new CustomEvent('trigger-pwa-install'))}
                              className={`px-8 py-3 rounded-2xl text-sm font-black transition-all shadow-xl hover:scale-105 active:scale-95 ${
                                theme === 'neon' ? 'bg-neon-cyan text-black' : 'bg-slate-900 text-white'
                              }`}
                            >
                              Install Now
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </section>

                  <section className="mt-8">
                    <h4 className={`text-xs font-black uppercase tracking-widest mb-4 ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>Branding</h4>
                    <div className={`p-4 rounded-2xl border ${
                      theme === 'dark' ? 'bg-dark-surface border-dark-border' : theme === 'neon' ? 'bg-black border-neon-cyan/20' : 'bg-slate-50 border-slate-200'
                    }`}>
                      <div className="flex items-center gap-4">
                        <div className={`size-10 rounded-xl flex items-center justify-center shrink-0 ${
                          theme === 'neon' ? 'bg-neon-cyan/10 text-neon-cyan' : 'bg-orange-100 text-orange-600'
                        }`}>
                          <Sparkles size={20} />
                        </div>
                        <div>
                          <p className={`text-sm font-bold ${themeClasses.text}`}>Aura Engine</p>
                          <p className={`text-xs ${themeClasses.subtext}`}>Powered by Aura-Brain Pro and Aura-1.2 Turbo.</p>
                        </div>
                      </div>
                    </div>
                  </section>
                </div>
              )}

              {activeTab === 'features' && (
                <div className="space-y-4">
                  <FeatureToggle 
                    icon={<Zap size={20} className="text-orange-500" />}
                    title="Hyper-Speed Processing"
                    description="Prioritize your requests on our high-voltage compute cluster."
                    enabled={plan !== 'free'}
                    theme={theme}
                  />
                  
                  <div className={`rounded-2xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    theme === 'dark' ? 'bg-slate-800 border-slate-700' : theme === 'neon' ? 'bg-black border-neon-cyan/20' : 'bg-slate-100 border-slate-200'
                  }`}>
                    <div className="flex items-center gap-4">
                      <div className={`size-10 rounded-xl flex items-center justify-center shrink-0 ${
                        theme === 'neon' ? 'bg-neon-cyan/10 text-neon-cyan' : 'bg-purple-100 text-purple-600'
                      }`}>
                        <Zap size={20} fill="currentColor" />
                      </div>
                      <div>
                        <p className={`text-sm font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Model Priority</p>
                        <p className={`text-xs ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>Select the underlying AI engine for your workspace.</p>
                      </div>
                    </div>
                    <div className="relative w-full sm:w-auto">
                      <select className={`w-full sm:w-auto appearance-none border rounded-xl px-4 py-2 pr-10 text-sm font-bold outline-none focus:ring-2 ${
                        theme === 'dark' ? 'bg-black border-dark-border text-white focus:ring-primary/20' : 
                        theme === 'neon' ? 'bg-black border-neon-cyan/30 text-neon-cyan focus:ring-neon-cyan/20' : 
                        'bg-white border-slate-200 text-slate-700 focus:ring-orange-500/20'
                      }`}>
                        <option>Aura AI Core Ultra (Pro)</option>
                        <option>Aura AI Core Max</option>
                        <option>Aura AI Core Pro</option>
                      </select>
                      <ChevronRight size={16} className="absolute right-3 top-1/2 -translate-y-1/2 rotate-90 text-slate-400 pointer-events-none" />
                    </div>
                  </div>

                  <FeatureToggle 
                    icon={<RefreshCcw size={20} className="text-blue-500" />}
                    title="Advanced AI Analysis"
                    description="Real-time breakdown of model reasoning and weights."
                    enabled={plan === 'pro'}
                    theme={theme}
                  />

                  <FeatureToggle 
                    icon={<Zap size={20} className="text-green-500" />}
                    title="Early Access Features"
                    description="Opt-in to beta features before they go public."
                    enabled={plan === 'pro'}
                    badge="EXPERIMENTAL"
                    theme={theme}
                  />
                </div>
              )}

              {activeTab === 'data' && (
                <div className="space-y-6">
                  <div className={`p-4 border rounded-2xl ${
                    theme === 'dark' ? 'bg-blue-900/20 border-blue-900/30 text-blue-400' : 
                    theme === 'neon' ? 'bg-neon-cyan/5 border-neon-cyan/20 text-neon-cyan/70' : 
                    'bg-blue-100 border-blue-200 text-blue-700'
                  }`}>
                    <p className="text-xs font-medium leading-relaxed">
                      Your data is encrypted and stored securely. You can manage your conversation history and training preferences here.
                    </p>
                  </div>
                  <FeatureToggle 
                    icon={<Database size={20} className="text-blue-500" />}
                    title="Chat History & Training"
                    description="Save new chats to your history and allow them to improve our models."
                    enabled={true}
                    theme={theme}
                  />
                  <button 
                    onClick={handleClearAllChats}
                    disabled={isUpdating}
                    className={`w-full py-3 px-4 border rounded-xl text-sm font-bold transition-colors disabled:opacity-50 ${
                      theme === 'dark' ? 'border-amber-900/30 text-amber-400 hover:bg-amber-900/20' : 
                      theme === 'neon' ? 'border-amber-500/30 text-amber-500 hover:bg-amber-500/10' : 
                      'border-amber-200 text-amber-600 hover:bg-amber-50'
                    }`}
                  >
                    {isUpdating ? 'Clearing...' : 'Clear All Chat History'}
                  </button>

                  <div className="pt-4">
                    <h4 className={`text-xs font-black uppercase tracking-widest mb-4 ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>Advanced Data Controls</h4>
                    <p className={`text-xs mb-4 ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                      Clearing app data will reset your local settings, theme preferences, and message counts. It will not delete your account or cloud-saved chats.
                    </p>
                    <button 
                      onClick={handleClearAppData}
                      className={`w-full py-3 px-4 border rounded-xl text-sm font-bold transition-colors ${
                        theme === 'dark' ? 'border-amber-900/30 text-amber-400 hover:bg-amber-900/20' : 
                        theme === 'neon' ? 'border-amber-500/30 text-amber-500 hover:bg-amber-500/10' : 
                        'border-amber-200 text-amber-600 hover:bg-amber-50'
                      }`}
                    >
                      Clear Local App Data (Cache/Settings)
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'security' && (
                <div className="space-y-8">
                  {user ? (
                    <>
                      <section>
                        <h4 className={`text-xs font-black uppercase tracking-widest mb-4 ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>Change Password</h4>
                        <div className="space-y-4">
                          <div className="space-y-1">
                            <label className={`text-[10px] font-black uppercase tracking-widest ml-1 ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>New Password</label>
                            <input 
                              type="password" 
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                              className={`w-full border rounded-2xl px-4 py-3 outline-none transition-all text-sm font-bold ${
                                theme === 'dark' ? 'bg-dark-surface border-dark-border text-white focus:border-primary' : 
                                theme === 'neon' ? 'bg-black border-neon-cyan/20 text-neon-cyan focus:border-neon-cyan' : 
                                'bg-slate-100 border-slate-200 text-slate-900 focus:border-orange-500'
                              }`}
                              placeholder="••••••••"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className={`text-[10px] font-black uppercase tracking-widest ml-1 ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>Confirm New Password</label>
                            <input 
                              type="password" 
                              value={confirmPassword}
                              onChange={(e) => setConfirmPassword(e.target.value)}
                              className={`w-full border rounded-2xl px-4 py-3 outline-none transition-all text-sm font-bold ${
                                theme === 'dark' ? 'bg-dark-surface border-dark-border text-white focus:border-primary' : 
                                theme === 'neon' ? 'bg-black border-neon-cyan/20 text-neon-cyan focus:border-neon-cyan' : 
                                'bg-slate-100 border-slate-200 text-slate-900 focus:border-orange-500'
                              }`}
                              placeholder="••••••••"
                            />
                          </div>
                          <button 
                            onClick={handleChangePassword}
                            disabled={isUpdatingPassword || !newPassword}
                            className={`px-8 py-3 rounded-2xl text-sm font-bold transition-all disabled:opacity-50 ${
                              theme === 'neon' ? 'bg-neon-cyan text-black hover:bg-neon-cyan/90' : 'bg-slate-900 text-white hover:bg-slate-800'
                            }`}
                          >
                            {isUpdatingPassword ? 'Updating...' : 'Update Password'}
                          </button>
                        </div>
                      </section>

                      <section>
                        <h4 className={`text-xs font-black uppercase tracking-widest mb-4 ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>Account Security</h4>
                        <FeatureToggle 
                          icon={<Shield size={20} className="text-green-500" />}
                          title="Two-Factor Authentication"
                          description="Add an extra layer of security to your account."
                          enabled={false}
                          theme={theme}
                        />
                        <div className={`p-4 border rounded-2xl flex items-center justify-between mt-4 ${
                          theme === 'dark' ? 'bg-slate-800 border-slate-700' : 
                          theme === 'neon' ? 'bg-black border-neon-cyan/20' : 
                          'bg-slate-100 border-slate-200'
                        }`}>
                          <div>
                            <p className={`text-sm font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Active Sessions</p>
                            <p className={`text-xs ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>Manage your logged-in devices.</p>
                          </div>
                          <button className={`text-xs font-bold hover:underline ${theme === 'neon' ? 'text-neon-cyan' : 'text-orange-600'}`}>View All</button>
                        </div>
                      </section>
                    </>
                  ) : (
                    <div className={`p-8 rounded-3xl border text-center ${
                      theme === 'dark' ? 'bg-dark-surface border-dark-border' : theme === 'neon' ? 'bg-black border-neon-cyan/20' : 'bg-slate-50 border-slate-200'
                    }`}>
                      <Shield size={48} className="mx-auto mb-4 opacity-20" />
                      <h5 className={`text-lg font-bold mb-2 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Security Settings</h5>
                      <p className={`text-sm mb-6 ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>Login to access advanced security features like 2FA and session management.</p>
                      <button 
                        onClick={() => {
                          onClose();
                          window.dispatchEvent(new CustomEvent('open-login-modal'));
                        }}
                        className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${
                          theme === 'neon' ? 'bg-neon-cyan text-black' : 'bg-primary text-white'
                        }`}
                      >
                        Sign In
                      </button>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'billing' && (
                <div className="space-y-6">
                  {user ? (
                    <div className={`p-6 rounded-2xl text-white relative overflow-hidden ${
                      theme === 'neon' ? 'bg-black border border-neon-cyan/30' : 'bg-slate-900'
                    }`}>
                      <div className="relative z-10">
                        <p className={`text-xs font-black uppercase tracking-widest mb-1 ${theme === 'neon' ? 'text-neon-cyan' : 'text-orange-400'}`}>Current Plan</p>
                        <h4 className="text-xl font-bold mb-4">
                          {plan === 'pro' ? 'Voltage Pro Suite' : plan === 'upg' ? 'Voltage Upgrade Suite' : 'Voltage Free Plan'}
                        </h4>
                        <div className="flex items-center gap-4 mb-6">
                          <div className="flex flex-col">
                             <span className="text-[10px] text-slate-400 uppercase font-bold">Price</span>
                             <span className="text-lg font-bold">{plan === 'pro' ? '$20/mo' : plan === 'upg' ? '$10/mo' : '$0/mo'}</span>
                          </div>
                          <div className="w-px h-8 bg-white/10" />
                          <div className="flex flex-col">
                            <span className="text-[10px] text-slate-400 uppercase font-bold">Images</span>
                            <span className="text-lg font-bold">
                              {plan === 'free' ? `${imageCount}/5` : 'Unlimited'}
                            </span>
                          </div>
                          <div className="w-px h-8 bg-white/10" />
                          <div className="flex flex-col">
                            <span className="text-[10px] text-slate-400 uppercase font-bold">Next Bill</span>
                            <span className="text-lg font-bold">{plan === 'free' ? 'N/A' : 'Oct 24'}</span>
                          </div>
                        </div>
                        <button className={`px-6 py-2 rounded-xl text-xs font-bold transition-colors ${
                          theme === 'neon' ? 'bg-neon-cyan text-black hover:bg-neon-cyan/90' : 'bg-white text-slate-900 hover:bg-slate-100'
                        }`}>
                          {plan === 'free' ? 'Upgrade Now' : 'Manage Subscription'}
                        </button>
                      </div>
                      <Zap size={120} className={`absolute -right-8 -bottom-8 rotate-12 ${theme === 'neon' ? 'text-neon-cyan/10' : 'text-white/5'}`} fill="currentColor" />
                    </div>
                  ) : (
                    <div className={`p-8 rounded-3xl border text-center ${
                      theme === 'dark' ? 'bg-dark-surface border-dark-border' : theme === 'neon' ? 'bg-black border-neon-cyan/20' : 'bg-slate-50 border-slate-200'
                    }`}>
                      <CreditCard size={48} className="mx-auto mb-4 opacity-20" />
                      <h5 className={`text-lg font-bold mb-2 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Billing & Plans</h5>
                      <p className={`text-sm mb-2 ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>Sign in to view your subscription details and upgrade to pro features.</p>
                      <p className={`text-[10px] mb-6 font-bold ${theme === 'neon' ? 'text-neon-cyan/60' : 'text-slate-500'}`}>Guest Limit: 2 Images | Login Limit: 5 Images</p>
                      <button 
                        onClick={() => {
                          onClose();
                          window.dispatchEvent(new CustomEvent('open-login-modal'));
                        }}
                        className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${
                          theme === 'neon' ? 'bg-neon-cyan text-black' : 'bg-primary text-white'
                        }`}
                      >
                        Sign In
                      </button>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'download' && (
                <div className="space-y-8">
                  <section className="text-center py-4">
                    <div className={`size-24 rounded-[2rem] mx-auto mb-6 flex items-center justify-center shadow-2xl ${
                      theme === 'neon' ? 'bg-neon-cyan/10 text-neon-cyan shadow-neon-cyan/20' : 'bg-primary/10 text-primary shadow-primary/20'
                    }`}>
                      <Download size={48} />
                    </div>
                    <h4 className={`text-3xl font-black mb-2 tracking-tighter ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Get Aura</h4>
                    <p className={`text-sm mb-8 max-w-md mx-auto font-medium ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                      Experience Aura as a native application on your device. Faster, smoother, and always ready.
                    </p>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                      <div className={`p-6 rounded-3xl border text-left transition-all hover:scale-[1.02] ${
                        theme === 'dark' ? 'bg-dark-surface border-dark-border' : 
                        theme === 'neon' ? 'bg-black border-neon-cyan/20' : 
                        'bg-slate-50 border-slate-200'
                      }`}>
                        <Monitor className="mb-3 text-primary" size={24} />
                        <h5 className={`font-bold mb-1 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Desktop App</h5>
                        <p className="text-[10px] text-slate-500 mb-4">Windows, macOS, Linux</p>
                        <button 
                          onClick={() => window.dispatchEvent(new CustomEvent('trigger-pwa-install'))}
                          className={`w-full py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                            theme === 'neon' ? 'bg-neon-cyan text-black' : 'bg-primary text-white'
                          }`}
                        >
                          Install Now
                        </button>
                      </div>
                      
                      <div className={`p-6 rounded-3xl border text-left transition-all hover:scale-[1.02] ${
                        theme === 'dark' ? 'bg-dark-surface border-dark-border' : 
                        theme === 'neon' ? 'bg-black border-neon-cyan/20' : 
                        'bg-slate-50 border-slate-200'
                      }`}>
                        <Code className="mb-3 text-emerald-500" size={24} />
                        <h5 className={`font-bold mb-1 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Source Code</h5>
                        <p className="text-[10px] text-slate-500 mb-4">Full Project (ZIP)</p>
                        <button 
                          onClick={() => {
                            window.dispatchEvent(new CustomEvent('show-toast', { 
                              detail: { message: 'Preparing project files for download...', type: 'info' } 
                            }));
                            // Simulate a download by opening the AI Studio export link or similar
                            // Since we can't generate a ZIP here, we'll show a helpful message
                            setTimeout(() => {
                              window.dispatchEvent(new CustomEvent('show-toast', { 
                                detail: { message: 'Use the "Settings > Export to ZIP" menu in AI Studio to download all files.', type: 'success' } 
                              }));
                            }, 2000);
                          }}
                          className={`w-full py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                            theme === 'neon' ? 'bg-neon-cyan text-black' : 'bg-slate-900 text-white'
                          }`}
                        >
                          Download ZIP
                        </button>
                      </div>
                    </div>
                  </section>

                  <div className={`p-6 rounded-2xl border ${
                    theme === 'dark' ? 'bg-dark-surface border-dark-border' : 
                    theme === 'neon' ? 'bg-black border-neon-cyan/20' : 
                    'bg-slate-50 border-slate-200'
                  }`}>
                    <h5 className={`text-sm font-bold mb-4 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Why install?</h5>
                    <ul className="space-y-3">
                      {[
                        "Launch directly from your home screen or dock",
                        "Faster loading times and smoother performance",
                        "Integrated experience with system notifications",
                        "Works offline for viewing your chat history"
                      ].map((text, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <div className={`mt-1 size-4 rounded-full flex items-center justify-center shrink-0 ${
                            theme === 'neon' ? 'bg-neon-cyan/20 text-neon-cyan' : 'bg-green-100 text-green-600'
                          }`}>
                            <Check size={10} />
                          </div>
                          <span className={`text-xs ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>{text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>

            <div className={`p-4 md:p-8 border-t flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0 ${
              theme === 'dark' ? 'bg-dark-surface border-dark-border' : 
              theme === 'neon' ? 'bg-black border-neon-cyan/20' : 
              'bg-slate-100 border-slate-200'
            }`}>
              <div className="hidden sm:flex items-center gap-2 text-slate-500">
                <Settings size={14} />
                <span className="text-xs font-medium">Changes save automatically</span>
              </div>
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button 
                  onClick={() => {
                    setTheme('system');
                    window.dispatchEvent(new CustomEvent('show-toast', { detail: { message: 'Settings restored to defaults', type: 'info' } }));
                  }}
                  className={`flex-1 sm:flex-none text-xs md:text-sm font-bold transition-colors ${
                    theme === 'light' ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Restore Defaults
                </button>
                <button onClick={onClose} className={`flex-1 sm:flex-none px-6 md:px-8 py-2 md:py-2.5 text-white rounded-xl font-bold transition-all shadow-lg text-sm ${
                  theme === 'neon' ? 'bg-neon-cyan text-black shadow-neon-cyan/20' : 'bg-orange-600 shadow-orange-600/20 hover:bg-orange-700'
                }`}>
                  Done
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

function TabButton({ active, onClick, icon, label, theme }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string, theme: string }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all ${
        active 
          ? (theme === 'neon' ? 'bg-neon-cyan/20 text-neon-cyan font-bold' : 'bg-orange-100 text-orange-600 font-bold') 
          : (theme === 'light' ? 'text-slate-600 hover:bg-slate-200 font-medium' : 'text-neutral-400 hover:bg-dark-surface font-medium')
      }`}
    >
      {icon}
      <span className="text-sm">{label}</span>
    </button>
  );
}

function ThemeOption({ active, onClick, icon, label, theme }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string, theme: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-3 p-4 rounded-2xl border-2 transition-all ${
        active 
          ? (theme === 'neon' ? 'border-neon-cyan bg-neon-cyan/10 text-neon-cyan' : 'border-orange-500 bg-orange-50 text-orange-600') 
          : (theme === 'light' ? 'border-slate-200 hover:border-slate-300 text-slate-600' : 'border-dark-border hover:border-neutral-700 text-neutral-400')
      }`}
    >
      {icon}
      <span className="text-xs font-bold">{label}</span>
    </button>
  );
}

function FeatureToggle({ icon, title, description, enabled, badge, theme }: { icon: React.ReactNode, title: string, description: string, enabled: boolean, badge?: string, theme: string }) {
  const [isOn, setIsOn] = useState(enabled);
  
  return (
    <div className={`rounded-2xl p-4 border flex items-center justify-between transition-all ${
      theme === 'dark' ? 'bg-dark-surface border-dark-border hover:border-neutral-700' : 
      theme === 'neon' ? 'bg-black border-neon-cyan/20 hover:border-neon-cyan/40' : 
      'bg-white border-slate-200 hover:border-slate-300'
    }`}>
      <div className="flex items-center gap-4">
        <div className={`size-10 rounded-xl flex items-center justify-center ${
          theme === 'dark' ? 'bg-black' : theme === 'neon' ? 'bg-neon-cyan/10' : 'bg-slate-100'
        }`}>
          {icon}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <p className={`text-sm font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{title}</p>
            {badge && (
              <span className={`px-1.5 py-0.5 text-[8px] font-black rounded uppercase tracking-widest ${
                theme === 'neon' ? 'bg-neon-cyan/20 text-neon-cyan' : 'bg-green-100 text-green-600'
              }`}>
                {badge}
              </span>
            )}
          </div>
          <p className={`text-xs ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>{description}</p>
        </div>
      </div>
      <button 
        onClick={() => setIsOn(!isOn)}
        className={`w-12 h-6 rounded-full transition-all relative ${isOn ? (theme === 'neon' ? 'bg-neon-cyan' : 'bg-orange-500') : (theme === 'light' ? 'bg-slate-300' : 'bg-slate-700')}`}
      >
        <div className={`absolute top-1 size-4 rounded-full transition-all ${isOn ? 'left-7' : 'left-1'} ${theme === 'neon' && isOn ? 'bg-black' : 'bg-white'}`} />
      </button>
    </div>
  );
}
