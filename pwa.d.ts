import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check, Zap, Shield, CreditCard, ArrowRight, Loader2, Rocket, Star, Bot, Image as ImageIcon } from 'lucide-react';
import confetti from 'canvas-confetti';

type Plan = {
  id: string;
  name: string;
  price: string;
  features: string[];
  color: string;
  glow: string;
  icon: React.ReactNode;
  popular?: boolean;
};

const plans: Plan[] = [
  {
    id: 'free',
    name: 'Basic Spark',
    price: '$0',
    features: [
      '6 AI Model Options',
      'Nano Banana (Standard)',
      '3 Image Gen / chat',
      '500 Tokens / day',
      'Community Support'
    ],
    color: 'text-slate-400',
    glow: '',
    icon: <Zap size={24} className="text-slate-400" />
  },
  {
    id: 'upg',
    name: 'Voltage Upgrade',
    price: '$15',
    features: [
      '10 AI Model Options',
      'Unlimited Nano Banana',
      'Unlimited Tokens',
      'Priority Processing',
      'Standard Support'
    ],
    color: 'text-primary',
    glow: 'neon-glow-cyan',
    icon: <Rocket size={24} className="text-primary fill-primary/20" />,
    popular: true
  },
  {
    id: 'pro',
    name: 'High Voltage Pro',
    price: '$29',
    features: [
      '16 AI Model Options',
      'Nano Banana 2 & Pro',
      'Veo Video Generation',
      'Unlimited Everything',
      'Early Access Features',
      '24/7 Dedicated Support'
    ],
    color: 'text-neon-cyan',
    glow: 'neon-glow-cyan',
    icon: <Zap size={24} className="text-neon-cyan fill-neon-cyan/20" />
  }
];

type Step = 'pricing' | 'checkout' | 'loading' | 'success';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgrade?: (plan: 'free' | 'upg' | 'pro') => void;
}

export default function UpgradeModal({ isOpen, onClose, onUpgrade }: UpgradeModalProps) {
  const [step, setStep] = useState<Step>('pricing');
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (step === 'success') {
      // Trigger confetti from both sides
      const duration = 5 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 200 };

      const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

      const interval: any = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
      }, 250);

      // Play success sound
      if (!audioRef.current) {
        audioRef.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2013/2013-preview.mp3'); // Tada sound
      }
      audioRef.current.play().catch(e => console.log('Audio play failed:', e));

      return () => clearInterval(interval);
    }
  }, [step]);

  useEffect(() => {
    if (!isOpen) {
      // Reset modal state when closed
      setTimeout(() => {
        setStep('pricing');
        setSelectedPlan(null);
      }, 300);
    }
  }, [isOpen]);

  const handleSelectPlan = (plan: Plan) => {
    setSelectedPlan(plan);
    setStep('checkout');
  };

  const handlePay = () => {
    setStep('loading');
    setTimeout(() => {
      setStep('success');
      if (onUpgrade && selectedPlan) {
        onUpgrade(selectedPlan.id as any);
      }
    }, 4500);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl"
        />

        {/* Modal Content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className={`relative w-full max-w-7xl bg-black border border-dark-border rounded-[3rem] overflow-hidden shadow-2xl flex flex-col max-h-[90vh] ${step === 'loading' ? 'heavy-animated-bg' : ''}`}
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-8 right-8 z-50 p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-all"
          >
            <X size={24} />
          </button>

          <div className="flex-1 overflow-y-auto no-scrollbar">
            {step === 'pricing' && (
              <div className="p-8 md:p-16">
                <div className="text-center mb-16">
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-neon-cyan text-xs font-bold tracking-widest uppercase mb-6"
                  >
                    <span className="size-2 rounded-full bg-neon-cyan animate-pulse"></span>
                    System Online: High Voltage
                  </motion.div>
                  <h2 className="text-4xl md:text-6xl font-black text-white mb-6 tracking-tight">
                    Choose Your <span className="bg-gradient-to-r from-neon-cyan to-neon-purple bg-clip-text text-transparent">Frequency</span>
                  </h2>
                  <p className="text-slate-400 text-lg max-w-2xl mx-auto">
                    Scale your creative power with Aura GPT's advanced AI processing tiers.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                  {plans.map((plan, idx) => (
                    <motion.div
                      key={plan.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      whileHover={{ y: -10 }}
                      className={`relative group p-8 rounded-[2.5rem] border transition-all flex flex-col min-h-[580px] ${
                        plan.popular 
                          ? 'bg-white/5 border-neon-cyan/50 neon-glow-cyan' 
                          : 'bg-white/[0.02] border-white/10 hover:border-white/20'
                      }`}
                    >
                      {plan.popular && (
                        <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-neon-cyan text-dark-bg text-[10px] font-black tracking-widest uppercase">
                          Recommended
                        </div>
                      )}

                      <div className="mb-8">
                        <div className={`size-14 rounded-2xl bg-white/5 flex items-center justify-center mb-6 ${plan.glow}`}>
                          {plan.icon}
                        </div>
                        <h3 className={`text-2xl font-bold mb-2 ${plan.color}`}>{plan.name}</h3>
                        <div className="flex items-baseline gap-1">
                          <span className="text-4xl font-black text-white">{plan.price}</span>
                          <span className="text-slate-500 font-bold">/mo</span>
                        </div>
                      </div>

                      <div className="flex-1 space-y-4 mb-10">
                        {plan.features.map((feature, i) => (
                          <div key={i} className="flex items-center gap-3">
                            <div className={`size-5 rounded-full flex items-center justify-center bg-white/5 ${plan.color}`}>
                              {feature.includes('Image Editing') ? <ImageIcon size={12} /> : <Check size={12} />}
                            </div>
                            <span className="text-sm text-slate-300 font-medium">{feature}</span>
                          </div>
                        ))}
                      </div>

                      <button
                        onClick={() => plan.id !== 'free' && handleSelectPlan(plan)}
                        disabled={plan.id === 'free'}
                        className={`w-full py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 group/btn ${
                          plan.id === 'free'
                            ? 'bg-slate-800 text-slate-500 cursor-default'
                            : plan.popular
                              ? 'bg-neon-cyan text-dark-bg hover:scale-[1.02] active:scale-95'
                              : 'bg-white/5 text-white hover:bg-white/10'
                        }`}
                      >
                        {plan.id === 'free' ? 'Current Plan' : 'Upgrade Now'}
                        {plan.id !== 'free' && <ArrowRight size={18} className="group-hover/btn:translate-x-1 transition-transform" />}
                      </button>
                    </motion.div>
                  ))}
                </div>

                <div className="text-center pt-8 border-t border-white/5">
                  <p className="text-slate-500 text-sm font-bold tracking-widest uppercase mb-8">Trusted by Global Powerhouses</p>
                  <div className="flex flex-wrap justify-center gap-8 md:gap-16 opacity-30 grayscale invert">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg" className="h-6" alt="Google" referrerPolicy="no-referrer" />
                    <img src="https://upload.wikimedia.org/wikipedia/commons/5/51/IBM_logo.svg" className="h-6" alt="IBM" referrerPolicy="no-referrer" />
                    <img src="https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg" className="h-6" alt="Netflix" referrerPolicy="no-referrer" />
                    <img src="https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg" className="h-6" alt="Microsoft" referrerPolicy="no-referrer" />
                  </div>
                </div>
              </div>
            )}

            {step === 'checkout' && selectedPlan && (
              <div className="p-8 md:p-16">
                <button 
                  onClick={() => setStep('pricing')}
                  className="text-slate-400 hover:text-white flex items-center gap-2 mb-12 font-bold transition-colors"
                >
                  <ArrowRight size={18} className="rotate-180" />
                  Back to Plans
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
                  {/* Checkout Form */}
                  <div className="space-y-10">
                    <div>
                      <h2 className="text-3xl font-bold text-white mb-2">Secure Checkout</h2>
                      <p className="text-slate-400">Complete your subscription to unlock {selectedPlan.name} features.</p>
                    </div>

                    <div className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Email Address</label>
                        <input 
                          type="email" 
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-white outline-none focus:border-neon-cyan transition-all"
                          placeholder="alex@example.com"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Card Information</label>
                        <div className="relative">
                          <input 
                            type="text" 
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-white outline-none focus:border-neon-cyan transition-all pl-12"
                            placeholder="4242 4242 4242 4242"
                          />
                          <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <input 
                            type="text" 
                            className="bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-white outline-none focus:border-neon-cyan transition-all"
                            placeholder="MM / YY"
                          />
                          <input 
                            type="text" 
                            className="bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-white outline-none focus:border-neon-cyan transition-all"
                            placeholder="CVC"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Cardholder Name</label>
                        <input 
                          type="text" 
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-white outline-none focus:border-neon-cyan transition-all"
                          placeholder="Alex Johnson"
                        />
                      </div>
                    </div>

                    <button
                      onClick={handlePay}
                      className="w-full py-5 rounded-2xl bg-neon-cyan text-dark-bg font-black text-lg shadow-lg shadow-neon-cyan/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3"
                    >
                      Pay & Subscribe {selectedPlan.price}
                    </button>

                    <div className="flex items-center justify-center gap-6 opacity-40 grayscale invert">
                      <img src="https://upload.wikimedia.org/wikipedia/commons/b/ba/Stripe_Logo%2C_revised_2016.svg" className="h-5" alt="Stripe" referrerPolicy="no-referrer" />
                      <div className="w-px h-4 bg-white/20"></div>
                      <div className="flex items-center gap-1 text-white text-[10px] font-bold uppercase tracking-widest">
                        <Shield size={12} />
                        Secure Payment
                      </div>
                    </div>
                  </div>

                  {/* Order Summary */}
                  <div className="bg-white/[0.02] border border-white/10 rounded-[2.5rem] p-10 sticky top-8">
                    <h3 className="text-xl font-bold text-white mb-8">Order Summary</h3>
                    
                    <div className="space-y-6 mb-8">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-3">
                          <div className={`size-10 rounded-lg bg-white/5 flex items-center justify-center ${selectedPlan.glow}`}>
                            {selectedPlan.icon}
                          </div>
                          <div>
                            <p className="font-bold text-white">{selectedPlan.name} Plan</p>
                            <p className="text-xs text-slate-500">Monthly Subscription</p>
                          </div>
                        </div>
                        <span className="font-bold text-white">{selectedPlan.price}</span>
                      </div>
                      <div className="h-px bg-white/5"></div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">Subtotal</span>
                        <span className="text-white">{selectedPlan.price}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">Tax</span>
                        <span className="text-white">$0.00</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center mb-8">
                      <span className="text-lg font-bold text-white">Total Due</span>
                      <span className="text-3xl font-black text-neon-cyan">{selectedPlan.price}</span>
                    </div>

                    <div className="bg-neon-cyan/5 border border-neon-cyan/20 rounded-2xl p-4 flex gap-4 items-start">
                      <div className="size-8 rounded-lg bg-neon-cyan/10 text-neon-cyan flex items-center justify-center flex-shrink-0">
                        <Zap size={16} />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-neon-cyan uppercase tracking-widest mb-1">Instant Activation</p>
                        <p className="text-[11px] text-slate-400 leading-relaxed">Your account will be upgraded immediately after successful payment processing.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {step === 'loading' && (
              <div className="h-full min-h-[600px] flex flex-col items-center justify-center p-8 text-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="size-24 rounded-full border-4 border-white/10 border-t-neon-cyan mb-8"
                />
                <motion.h2 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-4xl font-black text-white mb-4"
                >
                  Getting your plan ready
                </motion.h2>
                <p className="text-slate-400 text-lg max-w-md">
                  We're initializing your high-voltage environment and scaling your AI limits.
                </p>
              </div>
            )}

            {step === 'success' && selectedPlan && (
              <div className="p-8 md:p-16 flex flex-col items-center text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="size-24 rounded-full bg-neon-green/20 text-neon-green flex items-center justify-center mb-8 shadow-lg shadow-neon-green/20"
                >
                  <Check size={48} strokeWidth={3} />
                </motion.div>

                <h2 className="text-4xl md:text-5xl font-black text-white mb-4">Payment Successful!</h2>
                <p className="text-slate-400 text-lg mb-12 max-w-md">
                  Your <span className={selectedPlan.color}>{selectedPlan.name}</span> features are now unlocked and ready for action.
                </p>

                <div className="w-full max-w-2xl bg-white/[0.02] border border-white/10 rounded-[2.5rem] p-10 mb-12 text-left">
                  <h3 className="text-xl font-bold text-white mb-8">Order Details</h3>
                  <div className="grid grid-cols-2 gap-8">
                    <div>
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Plan</p>
                      <p className="text-lg font-bold text-white">{selectedPlan.name}</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Amount Paid</p>
                      <p className="text-lg font-bold text-white">{selectedPlan.price}</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Next Billing Date</p>
                      <p className="text-lg font-bold text-white">
                        {new Date(new Date().setMonth(new Date().getMonth() + 1)).toLocaleDateString('en-US', {
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Status</p>
                      <p className="text-lg font-bold text-neon-green">Active</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
                  <button
                    onClick={onClose}
                    className="flex-1 py-4 rounded-2xl bg-neon-cyan text-dark-bg font-bold hover:scale-[1.02] active:scale-95 transition-all"
                  >
                    Back to Dashboard
                  </button>
                  <button className="flex-1 py-4 rounded-2xl bg-white/5 text-white border border-white/10 hover:bg-white/10 transition-all font-bold">
                    Download Invoice
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
