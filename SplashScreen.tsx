import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Sparkles, ArrowRight, Mail, Lock, User, X, Loader2, Calendar, MapPin, Mic, MicOff, Chrome, Facebook, Apple } from 'lucide-react';
import { loginWithEmail, signUpWithEmail, resetPassword, loginWithGoogle, loginWithFacebook, loginWithApple } from '../services/authService';

interface LoginScreenProps {
  onLogin: (name: string) => void;
  onCancel?: () => void;
  initialView?: 'login' | 'signup' | 'forgot';
}

export default function LoginScreen({ onLogin, onCancel, initialView = 'login' }: LoginScreenProps) {
  const [view, setView] = useState<'login' | 'signup' | 'forgot'>(initialView);
  const isSignUp = view === 'signup';
  const isForgot = view === 'forgot';
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [birthday, setBirthday] = useState('');
  const [location, setLocation] = useState('');
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const startVoiceInput = (field: 'name' | 'email' | 'location') => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError('Voice input is not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (field === 'name') setName(transcript);
      if (field === 'email') {
        const rawEmail = transcript.replace(/\s/g, '').toLowerCase();
        const formattedEmail = rawEmail.length >= 2 
          ? rawEmail.substring(0, 2).toUpperCase() + rawEmail.substring(2)
          : rawEmail.toUpperCase();
        setEmail(formattedEmail);
      }
      if (field === 'location') setLocation(transcript);
    };
    recognition.start();
  };

  const detectLocation = () => {
    if (!navigator.geolocation) {
      console.log('Geolocation is not supported by your browser');
      return;
    }

    setIsDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const data = await response.json();
          const city = data.address.city || data.address.town || data.address.village || '';
          const country = data.address.country || '';
          setLocation(city && country ? `${city}, ${country}` : country || `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`);
        } catch (err) {
          console.error('Error fetching location name:', err);
        } finally {
          setIsDetectingLocation(false);
        }
      },
      (err) => {
        console.error('Geolocation error:', err);
        setIsDetectingLocation(false);
      }
    );
  };

  useEffect(() => {
    setView(initialView);
  }, [initialView]);

  useEffect(() => {
    if (view === 'signup' && !location) {
      detectLocation();
    }
  }, [view]);

  const handleAuthError = (err: any) => {
    console.error('Auth error details:', err);
    const code = err.code || (err.message?.includes('auth/email-already-in-use') ? 'auth/email-already-in-use' : null);
    
    if (code === 'auth/operation-not-allowed') {
      setError('Google Login is not enabled. Please enable it in the Firebase Console.');
    } else if (code === 'auth/user-not-found' || err.message?.includes('user-not-found')) {
      setError('No account found with this email. Please sign up first.');
    } else if (code === 'auth/wrong-password' || err.message?.includes('wrong-password')) {
      setError('Incorrect password! Please try again.');
    } else if (code === 'auth/email-already-in-use' || err.message?.includes('email-already-in-use')) {
      setError('This email is already in use. Please log in instead.');
    } else if (code === 'auth/weak-password' || err.message?.includes('weak-password')) {
      setError('Password should be at least 6 characters long.');
    } else if (code === 'auth/network-request-failed' || err.message?.includes('network')) {
      setError('Network error. Please check your internet connection.');
    } else if (code === 'auth/invalid-email' || err.message?.includes('invalid-email')) {
      setError('Invalid email address. Please check and try again.');
    } else {
      setError(err.message || 'Something went wrong. Please try again.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(null);
    try {
      if (view === 'forgot') {
        await resetPassword(email);
        setSuccess('Password reset link has been sent to your email.');
        return;
      }

      let user;
      if (isSignUp) {
        user = await signUpWithEmail(email, password, name, phoneNumber, location);
      } else {
        user = await loginWithEmail(email, password, rememberMe);
      }
      if (user) {
        onLogin(user.displayName || 'User');
      }
    } catch (err: any) {
      handleAuthError(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = async (provider: 'google' | 'facebook' | 'apple') => {
    setIsLoading(true);
    setError(null);
    try {
      let user;
      if (provider === 'google') user = await loginWithGoogle();
      else if (provider === 'facebook') user = await loginWithFacebook();
      else if (provider === 'apple') user = await loginWithApple();
      
      if (user) {
        onLogin(user.displayName || 'User');
      }
    } catch (err: any) {
      handleAuthError(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-dark-bg rounded-[2.5rem] p-8 md:p-10 backdrop-blur-xl shadow-2xl border border-white/10 relative w-full max-w-md mx-auto">
      {onCancel && (
        <button 
          onClick={onCancel}
          className="absolute top-6 right-6 p-2 hover:bg-white/10 rounded-full text-slate-400 transition-colors"
        >
          <X size={20} />
        </button>
      )}

      {/* Logo */}
      <div className="flex flex-col items-center mb-8">
        <div className="size-12 rounded-xl liquid-gradient flex items-center justify-center text-white shadow-2xl mb-4 neon-glow-cyan">
          <Sparkles size={24} />
        </div>
        <h1 className="text-2xl font-black text-white tracking-tight">Aura GPT</h1>
      </div>

      <div className="mb-8 text-center">
        <h2 className="text-xl font-bold text-white mb-2">
          {isForgot ? 'Reset Password' : isSignUp ? 'Create Account' : 'Welcome Back'}
        </h2>
        <p className="text-slate-400 text-sm">
          {isForgot 
            ? 'Enter your email to receive a reset link.' 
            : isSignUp 
              ? 'Create an account to start using Aura GPT.' 
              : 'Log in to your account.'}
        </p>
      </div>

      {error && (
        <div className="mb-6 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold text-center">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-6 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold text-center">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {isSignUp && (
          <>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Full Name</label>
              <div className="relative">
                <input 
                  type="text" 
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white outline-none focus:border-neon-cyan transition-all pl-11 text-sm pr-10"
                  placeholder="Saim Farooq"
                />
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <button 
                  type="button"
                  onClick={() => startVoiceInput('name')}
                  className={`absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg hover:bg-white/10 transition-colors ${isListening ? 'animate-pulse text-neon-cyan' : 'text-slate-500'}`}
                >
                  <Mic size={14} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Birthday</label>
                <div className="relative">
                  <input 
                    type="date" 
                    required
                    value={birthday}
                    onChange={(e) => setBirthday(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white outline-none focus:border-neon-cyan transition-all pl-11 text-sm [color-scheme:dark]"
                  />
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Phone Number</label>
                <div className="relative">
                  <input 
                    type="tel" 
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white outline-none focus:border-neon-cyan transition-all pl-11 text-sm"
                    placeholder="+92 300 1234567"
                  />
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Location</label>
              <div className="relative">
                <input 
                  type="text" 
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white outline-none focus:border-neon-cyan transition-all pl-11 text-sm pr-10"
                  placeholder="Detecting..."
                />
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <button 
                  type="button"
                  onClick={detectLocation}
                  className={`absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg hover:bg-white/10 transition-colors ${isDetectingLocation ? 'animate-pulse text-neon-cyan' : 'text-slate-500'}`}
                >
                  <Sparkles size={14} />
                </button>
              </div>
            </div>
          </>
        )}

            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Email Address</label>
              <div className="relative">
                <input 
                  type="email" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoCapitalize="none"
                  autoCorrect="off"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white outline-none focus:border-neon-cyan transition-all pl-11 text-sm"
                  placeholder="name@example.com"
                />
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              </div>
            </div>

        {!isForgot && (
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Password</label>
              {!isSignUp && (
                <button 
                  type="button"
                  onClick={() => setView('forgot')}
                  className="text-[10px] font-bold text-neon-cyan hover:underline"
                >
                  Forgot Password?
                </button>
              )}
            </div>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white outline-none focus:border-neon-cyan transition-all pl-11 text-sm pr-10"
                placeholder="••••••••"
              />
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-white transition-colors"
              >
                {showPassword ? <MicOff size={14} /> : <Mic size={14} />}
              </button>
            </div>
          </div>
        )}

        {!isForgot && !isSignUp && (
          <div className="flex items-center justify-between px-1">
            <label className="flex items-center gap-2 cursor-pointer group">
              <input 
                type="checkbox" 
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="size-4 rounded border-white/10 bg-white/5 text-neon-cyan focus:ring-neon-cyan/20 transition-all cursor-pointer"
              />
              <span className="text-[10px] font-bold text-slate-500 group-hover:text-slate-300 transition-colors uppercase tracking-widest">Remember Me</span>
            </label>
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3.5 rounded-2xl bg-neon-cyan text-dark-bg font-black text-base shadow-lg shadow-neon-cyan/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 mt-2 disabled:opacity-50"
        >
          {isLoading ? (
            <Loader2 className="animate-spin" size={20} />
          ) : (
            <>
              {isForgot ? 'Send Reset Link' : isSignUp ? 'Sign Up' : 'Log In'}
              <ArrowRight size={18} />
            </>
          )}
        </button>
      </form>

      {!isForgot && !isSignUp && (
        <>
          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10"></div>
            </div>
            <div className="relative flex justify-center text-[10px] uppercase tracking-widest font-black">
              <span className="bg-dark-bg px-4 text-slate-500">Or continue with</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <button 
              onClick={() => handleSocialLogin('google')}
              className="flex items-center justify-center p-3.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all group"
            >
              <Chrome size={20} className="text-slate-400 group-hover:text-white transition-colors" />
            </button>
            <button 
              onClick={() => handleSocialLogin('facebook')}
              className="flex items-center justify-center p-3.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all group"
            >
              <Facebook size={20} className="text-slate-400 group-hover:text-white transition-colors" />
            </button>
            <button 
              onClick={() => handleSocialLogin('apple')}
              className="flex items-center justify-center p-3.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all group"
            >
              <Apple size={20} className="text-slate-400 group-hover:text-white transition-colors" />
            </button>
          </div>
        </>
      )}

      <div className="mt-8 text-center space-y-3">
        <p className="text-slate-500 text-xs font-medium">
          {isForgot 
            ? 'Back to ' 
            : isSignUp 
              ? 'Already have an account? ' 
              : "Don't have an account? "}
          <button 
            onClick={() => {
              setView(isForgot ? 'login' : isSignUp ? 'login' : 'signup');
              setError(null);
              setSuccess(null);
            }}
            className="text-white font-bold hover:text-neon-cyan transition-colors"
          >
            {isForgot ? 'Log In' : isSignUp ? 'Log In' : 'Sign Up'}
          </button>
        </p>

        {onCancel && (
          <div className="pt-4 border-t border-white/5">
            <button 
              onClick={onCancel}
              className="flex items-center gap-2 mx-auto text-slate-400 hover:text-white text-xs font-bold transition-colors group"
            >
              <X size={14} className="group-hover:rotate-90 transition-transform" />
              Return to Home
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
