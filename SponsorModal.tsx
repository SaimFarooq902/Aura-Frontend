import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User as UserIcon, Volume2, VolumeX, ArrowLeft, Heart, Shield, Star, Zap, X, Globe, Phone, Info, MapPin, Calendar } from 'lucide-react';
import { getCurrentUserProfile } from '../services/authService';

interface ProfilePageProps {
  user: any;
  theme: 'light' | 'dark' | 'neon' | 'system';
  onBack: () => void;
}

export default function ProfilePage({ user, theme, onBack }: ProfilePageProps) {
  const [isReading, setIsReading] = useState(false);
  const [language, setLanguage] = useState('en-US');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [profileData, setProfileData] = useState<{
    nationality?: string;
    bio?: string;
    phoneNumber?: string;
    birthday?: string;
    location?: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Auto-detect language
    const userLang = navigator.language || 'en-US';
    setLanguage(userLang);

    // Fetch extra profile data from backend
    const fetchProfile = async () => {
      if (!user) return;
      setIsLoading(true);
      try {
        const profile = await getCurrentUserProfile();
        if (profile) {
          setProfileData(profile);
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [user]);

  const toggleReadPage = () => {
    if (isReading) {
      window.speechSynthesis.cancel();
      setIsReading(false);
      return;
    }

    const textToRead = document.getElementById('profile-content')?.innerText || '';
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = language;
    utterance.onend = () => setIsReading(false);
    
    setIsReading(true);
    window.speechSynthesis.speak(utterance);
  };

  const themeClasses = {
    bg: theme === 'dark' ? 'bg-dark-bg' : theme === 'neon' ? 'bg-black' : 'bg-slate-50',
    card: theme === 'dark' ? 'bg-dark-surface border-dark-border' : theme === 'neon' ? 'bg-black border-neon-cyan/30' : 'bg-white border-slate-200',
    text: theme === 'dark' ? 'text-white' : theme === 'neon' ? 'text-neon-cyan' : 'text-slate-900',
    subtext: theme === 'dark' ? 'text-slate-400' : theme === 'neon' ? 'text-neon-cyan/70' : 'text-slate-600',
  };

  const userPhoto = user?.photoURL || `https://ui-avatars.com/api/?name=${user?.displayName || 'User'}&background=random`;

  return (
    <div className={`flex-1 overflow-y-auto p-4 md:p-8 ${themeClasses.bg}`}>
      <AnimatePresence>
        {selectedImage && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedImage(null)}
            className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4 cursor-zoom-out"
          >
            <motion.img 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              src={selectedImage || undefined} 
              className="max-w-full max-h-full rounded-2xl shadow-2xl border-4 border-white/10"
              alt="Enlarged view"
            />
            <button className="absolute top-8 right-8 text-white/50 hover:text-white transition-colors">
              <X size={40} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-4xl mx-auto" id="profile-content">
        <div className="flex items-center justify-between mb-8">
          <button 
            onClick={onBack}
            className={`p-2 rounded-xl transition-colors ${theme === 'light' ? 'hover:bg-slate-200 text-slate-700' : 'hover:bg-white/10 text-white'}`}
          >
            <ArrowLeft size={24} />
          </button>
          
          <button 
            onClick={toggleReadPage}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all ${
              isReading 
                ? 'bg-amber-500 text-white animate-pulse' 
                : (theme === 'neon' ? 'bg-neon-cyan text-black' : 'bg-primary text-white')
            }`}
          >
            {isReading ? <VolumeX size={18} /> : <Volume2 size={18} />}
            {isReading ? 'Stop Reading' : 'Read Page'}
          </button>
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`rounded-[3rem] p-8 md:p-16 border shadow-[0_32px_64px_-12px_rgba(0,0,0,0.3)] relative overflow-hidden ${themeClasses.card}`}
        >
          {/* Background Glows */}
          <div className={`absolute -top-24 -right-24 size-96 rounded-full blur-[120px] opacity-30 ${theme === 'neon' ? 'bg-neon-cyan' : 'bg-primary'}`}></div>
          <div className={`absolute -bottom-24 -left-24 size-96 rounded-full blur-[120px] opacity-20 ${theme === 'neon' ? 'bg-purple-500' : 'bg-blue-500'}`}></div>
          
          <div className="relative z-10 flex flex-col items-center text-center gap-8">
            {/* User Profile Section */}
            <div className="relative group">
              <div className={`absolute -inset-2 rounded-full blur-xl opacity-40 group-hover:opacity-70 transition duration-1000 group-hover:duration-200 ${theme === 'neon' ? 'bg-neon-cyan' : 'bg-primary'}`}></div>
              <img 
                src={userPhoto} 
                alt={user?.displayName || 'User'} 
                onClick={() => setSelectedImage(userPhoto)}
                className="size-56 rounded-full border-8 border-white/20 relative object-cover shadow-[0_0_50px_rgba(0,0,0,0.5)] transition-all duration-500 group-hover:scale-105 cursor-zoom-in hover:border-primary/50"
                referrerPolicy="no-referrer"
              />
              <motion.div 
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="absolute bottom-4 right-4 size-12 rounded-full bg-green-500 border-4 border-dark-bg flex items-center justify-center text-white shadow-lg"
              >
                <Star size={20} fill="white" />
              </motion.div>
            </div>
            
            <div className="max-w-2xl">
              <h1 className={`text-5xl font-black tracking-tighter mb-3 ${themeClasses.text}`}>
                {user?.displayName || 'Aura User'}
              </h1>
              <p className={`text-xl font-bold mb-6 ${themeClasses.subtext}`}>
                {user?.email || 'pioneer@aura.ai'}
              </p>
              
              {profileData?.bio && (
                <p className={`text-lg mb-8 italic ${themeClasses.subtext}`}>
                  "{profileData.bio}"
                </p>
              )}

              <div className="flex flex-wrap gap-4 justify-center">
                {profileData?.nationality && (
                  <div className={`flex items-center gap-2 px-4 py-2 rounded-2xl border ${themeClasses.card}`}>
                    <Globe size={18} className="text-primary" />
                    <span className={`font-bold ${themeClasses.text}`}>{profileData.nationality}</span>
                  </div>
                )}
                {profileData?.location && (
                  <div className={`flex items-center gap-2 px-4 py-2 rounded-2xl border ${themeClasses.card}`}>
                    <MapPin size={18} className="text-orange-500" />
                    <span className={`font-bold ${themeClasses.text}`}>{profileData.location}</span>
                  </div>
                )}
                {profileData?.birthday && (
                  <div className={`flex items-center gap-2 px-4 py-2 rounded-2xl border ${themeClasses.card}`}>
                    <Calendar size={18} className="text-purple-500" />
                    <span className={`font-bold ${themeClasses.text}`}>
                      {new Date(profileData.birthday).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                )}
                {profileData?.phoneNumber && (
                  <div className={`flex items-center gap-2 px-4 py-2 rounded-2xl border ${themeClasses.card}`}>
                    <Phone size={18} className="text-green-500" />
                    <span className={`font-bold ${themeClasses.text}`}>{profileData.phoneNumber}</span>
                  </div>
                )}
                <div className={`flex items-center gap-2 px-4 py-2 rounded-2xl border ${themeClasses.card}`}>
                  <Shield size={18} className="text-blue-500" />
                  <span className={`font-bold ${themeClasses.text}`}>Verified Account</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className={`p-6 rounded-3xl border ${themeClasses.card} hover:scale-[1.02] transition-transform`}>
              <Shield className="text-primary mb-4" size={32} />
              <h3 className={`font-bold mb-2 ${themeClasses.text}`}>Privacy & Security</h3>
              <p className={`text-sm ${themeClasses.subtext}`}>Your data is protected with end-to-end encryption and advanced AI security.</p>
            </div>
            <div className={`p-6 rounded-3xl border ${themeClasses.card} hover:scale-[1.02] transition-transform`}>
              <Star className="text-yellow-500 mb-4" size={32} />
              <h3 className={`font-bold mb-2 ${themeClasses.text}`}>AI Experience</h3>
              <p className={`text-sm ${themeClasses.subtext}`}>Enjoy a personalized AI journey tailored to your unique preferences and style.</p>
            </div>
            <div className={`p-6 rounded-3xl border ${themeClasses.card} hover:scale-[1.02] transition-transform`}>
              <Zap className="text-neon-cyan mb-4" size={32} />
              <h3 className={`font-bold mb-2 ${themeClasses.text}`}>Aura Power</h3>
              <p className={`text-sm ${themeClasses.subtext}`}>Harness the full potential of Aura with your custom-tuned AI profile.</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
