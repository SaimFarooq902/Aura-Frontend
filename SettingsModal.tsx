import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { AuraLogo } from './AuraLogo';
import { 
  Check, 
  Zap, 
  Star, 
  Shield, 
  Crown, 
  Volume2, 
  VolumeX, 
  ArrowLeft,
  Palette,
  Sparkles,
  Video,
  Search,
  Map,
  Mic,
  AudioLines,
  FileText,
  Brain,
  Code,
  Music,
  Table,
  Calculator,
  Languages,
  BookOpen,
  Share2,
  Download
} from 'lucide-react';

interface FeaturesPageProps {
  theme: 'light' | 'dark' | 'neon' | 'system';
  plan: 'free' | 'upg' | 'pro';
  onBack: () => void;
}

export default function FeaturesPage({ theme, plan: currentPlan, onBack }: FeaturesPageProps) {
  const [isReading, setIsReading] = useState(false);
  const [language, setLanguage] = useState('en-US');

  useEffect(() => {
    const userLang = navigator.language || 'en-US';
    setLanguage(userLang);
  }, []);

  const toggleReadPage = () => {
    if (isReading) {
      window.speechSynthesis.cancel();
      setIsReading(false);
      return;
    }

    const textToRead = document.getElementById('features-content')?.innerText || '';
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

  const aiTools = [
    { id: 'aura-live', name: 'Aura Live', icon: <Video size={24} className="text-red-500" />, desc: 'Real-time AI Stream', plan: 'pro' },
    { id: 'aura-vision-lite', name: 'Aura Vision Lite', icon: <Zap size={24} className="text-yellow-500" />, desc: 'Standard Image Gen', plan: 'free' },
    { id: 'aura-vision-pro', name: 'Aura Vision Pro', icon: <Palette size={24} className="text-neon-cyan" />, desc: 'Advanced Pro Visuals', plan: 'pro' },
    { id: 'aura-vision-ultra', name: 'Aura Vision Ultra', icon: <Sparkles size={24} className="text-purple-500" />, desc: 'Ultra High-Quality', plan: 'pro' },
    { id: 'video', name: 'Generate Video', icon: <Video size={24} className="text-blue-500" />, desc: 'Create motion', plan: 'pro' },
    { id: 'search', name: 'Google Search', icon: <Search size={24} className="text-emerald-500" />, desc: 'Real-time web data', plan: 'upg' },
    { id: 'maps', name: 'Google Maps', icon: <Map size={24} className="text-red-500" />, desc: 'Location & Place data', plan: 'upg' },
    { id: 'voice_chat', name: 'Voice Chat', icon: <Mic size={24} className="text-orange-500" />, desc: 'AI powered chatbot', plan: 'free' },
    { id: 'audio_spark', name: 'Audio Spark', icon: <AudioLines size={24} className="text-pink-500" />, desc: 'Generate speech', plan: 'upg' },
    { id: 'document_scanner', name: 'Doc Scanner', icon: <FileText size={24} className="text-blue-400" />, desc: 'Analyze images', plan: 'free' },
    { id: 'network_intelligence', name: 'Think More', icon: <Brain size={24} className="text-purple-400" />, desc: 'Advanced reasoning', plan: 'upg' },
    { id: 'code', name: 'Code Snippet', icon: <Code size={24} />, desc: 'Share code', plan: 'free' },
    { id: 'music', name: 'Generate Music', icon: <Music size={24} />, desc: 'Create audio', plan: 'pro' },
    { id: 'table', name: 'Create Table', icon: <Table size={24} />, desc: 'Organize data', plan: 'free' },
    { id: 'calc', name: 'Calculator', icon: <Calculator size={24} />, desc: 'Math tools', plan: 'free' },
    { id: 'lang', name: 'Translate', icon: <Languages size={24} />, desc: 'Multi-lingual', plan: 'free' },
    { id: 'book', name: 'Research', icon: <BookOpen size={24} />, desc: 'Deep search', plan: 'upg' },
  ];
  const plans = [
    {
      id: 'free',
      name: 'Free',
      icon: <Zap size={24} className="text-slate-400" />,
      desc: 'Basic AI access for everyone.',
      features: ['6 AI Model Options', 'Aura Vision Lite', '3 Image Gen / chat', '500 Tokens / day'],
      color: 'bg-slate-500/10 text-slate-500'
    },
    {
      id: 'login',
      name: 'Login',
      icon: <Star size={24} className="text-blue-500" />,
      desc: 'Unlock more by joining us.',
      features: ['Extended Chat History', 'Faster Response Times', 'Custom AI Personas', 'Cloud Sync'],
      color: 'bg-blue-500/10 text-blue-500'
    },
    {
      id: 'upg',
      name: 'Upgrade',
      icon: <Shield size={24} className="text-primary" />,
      desc: 'For power users & creators.',
      features: ['10 AI Model Options', 'Unlimited Aura Vision Lite', 'Unlimited Tokens', 'Priority Support'],
      color: 'bg-primary/10 text-primary'
    },
    {
      id: 'pro',
      name: 'Pro',
      icon: <Crown size={24} className="text-neon-cyan" />,
      desc: 'The ultimate AI experience.',
      features: ['16 AI Model Options', 'Aura Vision Pro & Ultra', 'Veo Video Generation', 'Unlimited Everything'],
      color: 'bg-neon-cyan/10 text-neon-cyan'
    }
  ];

  return (
    <div className={`flex-1 overflow-y-auto p-4 md:p-8 ${themeClasses.bg}`}>
      <div className="max-w-6xl mx-auto" id="features-content">
        <div className="flex items-center justify-between mb-12">
          <button 
            onClick={onBack}
            className={`p-2 rounded-xl transition-colors ${theme === 'light' ? 'hover:bg-slate-200 text-slate-700' : 'hover:bg-white/10 text-white'}`}
          >
            <ArrowLeft size={24} />
          </button>
          
          <div className="text-center flex-1">
            <h1 className={`text-4xl font-black tracking-tight mb-2 ${themeClasses.text}`}>AI Features & Plans</h1>
            <p className={`${themeClasses.subtext}`}>Explore the full potential of Aura</p>
          </div>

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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`p-8 rounded-[2rem] border flex flex-col h-full relative overflow-hidden group hover:scale-[1.02] transition-transform ${
                currentPlan === plan.id 
                  ? (theme === 'neon' ? 'border-neon-cyan bg-neon-cyan/5' : 'border-primary bg-primary/5 shadow-xl')
                  : themeClasses.card
              }`}
            >
              {currentPlan === plan.id && (
                <div className={`absolute top-4 right-4 p-1.5 rounded-full ${theme === 'neon' ? 'bg-neon-cyan text-black' : 'bg-primary text-white'}`}>
                  <Check size={14} strokeWidth={4} />
                </div>
              )}
              <div className={`absolute -right-8 -top-8 size-24 rounded-full blur-2xl opacity-10 transition-all group-hover:scale-150 ${plan.color.split(' ')[1]}`}></div>
              
              <div className={`size-14 rounded-2xl flex items-center justify-center mb-6 ${plan.color}`}>
                {plan.icon}
              </div>
              
              <h3 className={`text-2xl font-black mb-2 ${themeClasses.text}`}>{plan.name}</h3>
              <p className={`text-sm mb-8 font-medium ${themeClasses.subtext}`}>{plan.desc}</p>
              
              <div className="space-y-4 mb-8 flex-1">
                {plan.features.map((feature) => (
                  <div key={feature} className="flex items-center gap-3">
                    <div className={`size-5 rounded-full flex items-center justify-center shrink-0 ${plan.color}`}>
                      <Check size={12} />
                    </div>
                    <span className={`text-xs font-bold ${themeClasses.text}`}>{feature}</span>
                  </div>
                ))}
              </div>
              
              <button className={`w-full py-4 rounded-2xl font-black text-sm transition-all ${
                plan.id === 'pro' 
                  ? (theme === 'neon' ? 'bg-neon-cyan text-black shadow-lg shadow-neon-cyan/20' : 'bg-primary text-white shadow-lg shadow-primary/20')
                  : (theme === 'light' ? 'bg-slate-100 text-slate-900 hover:bg-slate-200' : 'bg-white/5 text-white hover:bg-white/10')
              }`}>
                {currentPlan === plan.id ? 'Current Plan' : 'Get Started'}
              </button>
            </motion.div>
          ))}
        </div>

        <div className="mt-20">
          <h2 className={`text-3xl font-black mb-8 text-center ${themeClasses.text}`}>AI Suite Tools</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {aiTools.map((tool) => (
              <div 
                key={tool.id}
                className={`p-6 rounded-[2rem] border transition-all hover:scale-[1.05] ${themeClasses.card}`}
              >
                <div className="flex flex-col items-center text-center">
                  <div className="size-12 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
                    {tool.icon}
                  </div>
                  <h4 className={`text-sm font-bold mb-1 ${themeClasses.text}`}>{tool.name}</h4>
                  <p className={`text-[10px] mb-3 ${themeClasses.subtext}`}>{tool.desc}</p>
                  <div className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest ${
                    tool.plan === 'pro' ? 'bg-neon-cyan/10 text-neon-cyan' : 
                    tool.plan === 'upg' ? 'bg-primary/10 text-primary' : 
                    'bg-slate-500/10 text-slate-500'
                  }`}>
                    {tool.plan}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={`mt-16 p-8 md:p-12 rounded-[3rem] border text-center relative overflow-hidden ${themeClasses.card}`}>
          <div className={`absolute inset-0 opacity-5 ${theme === 'neon' ? 'bg-neon-cyan' : 'bg-primary'}`}></div>
          <h2 className={`text-3xl font-black mb-4 relative z-10 ${themeClasses.text}`}>Why Choose Aura?</h2>
          <p className={`max-w-2xl mx-auto relative z-10 mb-12 ${themeClasses.subtext}`}>
            Aura is not just another AI. It's an AI workspace designed to adapt to your workflow, 
            providing high-voltage creative tools that push the boundaries of what's possible.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
            <div>
              <div className="text-4xl font-black text-primary mb-2">99.9%</div>
              <p className="text-xs font-bold uppercase tracking-widest opacity-60">Uptime Reliability</p>
            </div>
            <div>
              <div className="text-4xl font-black text-neon-cyan mb-2">10M+</div>
              <p className="text-xs font-bold uppercase tracking-widest opacity-60">Images Generated</p>
            </div>
            <div>
              <div className="text-4xl font-black text-orange-500 mb-2">24/7</div>
              <p className="text-xs font-bold uppercase tracking-widest opacity-60">AI Support</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
