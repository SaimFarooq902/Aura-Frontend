import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles } from 'lucide-react';

export default function SplashScreen({ onFinish }: { onFinish: () => void }) {
  const [isVisible, setIsVisible] = useState(true);
  const [progress, setProgress] = useState(0);

  const [loadingMessage, setLoadingMessage] = useState('Initializing Neural Link...');

  useEffect(() => {
    // Check if splash has been shown in this session
    const hasShownSplash = sessionStorage.getItem('aura-splash-shown');
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone;

    if (hasShownSplash && !isStandalone) {
      setIsVisible(false);
      onFinish();
      return;
    }

    const messages = [
      'Initializing Neural Link...',
      'Establishing Secure Connection...',
      'Loading AI Core Engines...',
      'Syncing with Aura GPT Cloud...',
      'Optimizing Neural Pathways...',
      'Ready for Intelligence.'
    ];
    
    let msgIndex = 0;
    const msgInterval = setInterval(() => {
      if (msgIndex < messages.length - 1) {
        msgIndex++;
        setLoadingMessage(messages[msgIndex]);
      }
    }, 800);

    return () => clearInterval(msgInterval);
  }, [onFinish]);

  useEffect(() => {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone;
    const hasShownSplash = sessionStorage.getItem('aura-splash-shown');
    
    if (hasShownSplash && !isStandalone) return;

    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsVisible(false);
            sessionStorage.setItem('aura-splash-shown', 'true');
            setTimeout(onFinish, 500);
          }, 500);
          return 100;
        }
        return prev + Math.random() * 15;
      });
    }, 200);

    return () => clearInterval(interval);
  }, [onFinish]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] bg-black flex flex-col items-center justify-center overflow-hidden"
        >
          {/* Animated Background Glow */}
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3]
            }}
            transition={{ repeat: Infinity, duration: 4 }}
            className="absolute size-[600px] rounded-full bg-primary/10 blur-[150px]"
          />

          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="relative z-10 flex flex-col items-center"
          >
            <div className="size-32 md:size-40 rounded-[2.5rem] bg-gradient-to-br from-primary via-primary/80 to-primary/40 flex items-center justify-center text-white shadow-[0_0_80px_rgba(25,120,229,0.5)] mb-10 relative overflow-hidden group">
              <div className="absolute inset-0 opacity-40 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent animate-pulse"></div>
              <motion.div
                animate={{ 
                  rotate: [0, 10, -10, 0],
                  scale: [1, 1.1, 1]
                }}
                transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
              >
                <Sparkles size={80} className="relative z-10" />
              </motion.div>
              
              {/* Scanning effect */}
              <motion.div 
                animate={{ top: ['-100%', '200%'] }}
                transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                className="absolute inset-x-0 h-1/2 bg-gradient-to-b from-transparent via-white/20 to-transparent z-20"
              />
            </div>
            
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-center"
            >
              <h1 className="text-6xl md:text-8xl font-black text-white tracking-tighter mb-2 bg-clip-text text-transparent bg-gradient-to-b from-white to-white/50">
                Aura GPT
              </h1>
              <div className="h-px w-full bg-gradient-to-r from-transparent via-primary/50 to-transparent mb-4" />
            </motion.div>
            
            <motion.p 
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-primary font-black tracking-[0.6em] uppercase text-[10px] md:text-xs mb-2 flex items-center gap-3"
            >
              <span className="size-1 rounded-full bg-primary animate-ping" />
              AI Intelligence Engine
              <span className="size-1 rounded-full bg-primary animate-ping" />
            </motion.p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              transition={{ delay: 0.7 }}
              className="text-white text-[9px] font-bold uppercase tracking-widest mb-12 max-w-xs text-center leading-relaxed"
            >
              Fully optimized & ready for real-time replies using Google's most advanced engines
            </motion.p>

            <div className="w-64 md:w-80 h-1.5 bg-white/10 rounded-full overflow-hidden relative">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                className="absolute inset-y-0 left-0 bg-primary shadow-[0_0_25px_rgba(25,120,229,1)]"
              />
              {/* Particle effect on progress bar */}
              <motion.div 
                animate={{ left: [`${progress}%`, `${progress + 5}%`, `${progress}%`] }}
                className="absolute top-0 h-full w-4 bg-white/40 blur-sm"
              />
            </div>
            <div className="mt-4 flex flex-col items-center">
              <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] animate-pulse">
                {loadingMessage}
              </p>
              <p className="mt-1 text-[14px] font-mono font-bold text-white">
                {Math.min(100, Math.round(progress))}% LOADED
              </p>
            </div>
          </motion.div>

          <div className="absolute bottom-10 text-[10px] font-medium text-slate-600 uppercase tracking-[0.3em]">
            Developed by Saim Farooq
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
