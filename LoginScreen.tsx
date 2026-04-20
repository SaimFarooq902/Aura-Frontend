import React, { useState, useMemo, useRef, useEffect } from 'react';
import { VoiceVisualizer } from './VoiceVisualizer';
import { AuraLogo } from './AuraLogo';
import { GoogleGenAI } from "@google/genai";
import { 
  Camera,
  Code, 
  Image as ImageIcon, 
  BarChart3, 
  FileEdit, 
  Send, 
  User as UserIcon, 
  Bot, 
  Mic, 
  Paperclip,
  AudioLines, 
  Plus, 
  ChevronDown, 
  Sparkles, 
  Zap, 
  Brain, 
  Globe, 
  Terminal, 
  Palette, 
  Database, 
  Search, 
  MessageSquare, 
  Shield, 
  Cpu, 
  Layers, 
  FileText, 
  Video, 
  Music, 
  Table, 
  Map, 
  Calculator, 
  Languages, 
  BookOpen, 
  Share2, 
  Download, 
  MoreHorizontal,
  Trash2,
  Copy,
  ThumbsUp,
  ThumbsDown,
  Check,
  Square,
  Volume2,
  VolumeX,
  File as FileIcon,
  X,
  Play,
  Pause,
  ArrowDown,
  ShoppingBag,
  GraduationCap,
  RotateCcw,
  RefreshCw,
  AlertCircle,
  Dumbbell,
  Car
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Tooltip } from './Tooltip';
import { User, saveChat, getChat, getCurrentUserProfile, updateUserProfile, updateFirestoreProfile } from '../services/authService';
// Removed Firebase imports as we are using a custom backend
import ReactMarkdown from 'react-markdown';

declare global {
  interface Window {
    aistudio: any;
  }
}

const getApiKey = () => {
  try {
    // Check for platform-provided key first
    // @ts-ignore
    if (window.aistudio && typeof window.aistudio.getApiKey === 'function') {
      const key = window.aistudio.getApiKey();
      if (key && typeof key === 'string' && key.trim().length > 0) {
        return key.trim();
      }
    }
    
    // Fallback to environment variables
    const rawKey = (process.env as any).GEMINI_API_KEY || (process.env as any).API_KEY;
    if (rawKey && typeof rawKey === 'string' && rawKey.trim().length > 10 && rawKey.trim() !== 'undefined' && rawKey.trim() !== 'null') {
      return rawKey.trim();
    }
  } catch (e) {
    console.error("[Aura] Error accessing API key:", e);
  }
  console.error("[Aura] API Key not found or invalid.");
  return null;
};

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: any;
  model?: string;
  isStreaming?: boolean;
  groundingMetadata?: any;
  videoUrl?: string;
  audioUrl?: string;
  attachments?: { url: string, type: string, name: string }[];
}

interface ChatSessionProps {
  user: User | null;
  userName?: string;
  plan?: 'free' | 'upg' | 'pro';
  theme?: 'light' | 'dark' | 'neon' | 'system';
  chatId?: string | null;
  onChatCreated?: (id: string) => void;
  selectedModel: string;
  setSelectedModel: (model: string) => void;
  parentIsStreaming: boolean;
}

export function ChatSession({ user, userName = 'Guest', plan = 'free', theme = 'light', chatId, onChatCreated, selectedModel, setSelectedModel, parentIsStreaming }: ChatSessionProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isPlusMenuOpen, setIsPlusMenuOpen] = useState(false);
  const [chatMode, setChatMode] = useState<'normal' | 'create-image' | 'deep-search' | 'shopping' | 'thinking' | 'web-search' | 'canva' | 'naino' | 'study' | 'learn' | 'nan2-pro' | 'gym' | 'car'>('normal');
  const [isVoiceMenuOpen, setIsVoiceMenuOpen] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  
  const [isApiKeySelected, setIsApiKeySelected] = useState(true);

  useEffect(() => {
    const checkApiKey = async () => {
      // @ts-ignore
      if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
        // @ts-ignore
        const selected = await window.aistudio.hasSelectedApiKey();
        setIsApiKeySelected(selected);
      }
    };
    checkApiKey();
  }, []);

  const handleSelectApiKey = async () => {
    // @ts-ignore
    if (window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
      // @ts-ignore
      await window.aistudio.openSelectKey();
      setIsApiKeySelected(true);
    }
  };

  const chatModes = useMemo(() => [
    { id: 'upload', name: 'Upload File', icon: <Paperclip size={18} />, minPlan: 'free', requiresLogin: false },
    { id: 'photo', name: 'Upload Photo', icon: <ImageIcon size={18} />, minPlan: 'free', requiresLogin: false },
    { id: 'video', name: 'Upload Video', icon: <Video size={18} />, minPlan: 'free', requiresLogin: false },
    { id: 'camera', name: 'Take Photo', icon: <Camera size={18} />, minPlan: 'free', requiresLogin: false },
    { id: 'create-image', name: 'Create Image', icon: <Palette size={18} />, minPlan: 'free', requiresLogin: false },
    { id: 'deep-search', name: 'Deep Search', icon: <Search size={18} />, minPlan: 'free', requiresLogin: true },
    { id: 'thinking', name: 'Thinking', icon: <Brain size={18} />, minPlan: 'free', requiresLogin: true },
    { id: 'web-search', name: 'Web Search', icon: <Globe size={18} />, minPlan: 'upg', requiresLogin: true },
    { id: 'canva', name: 'Canva', icon: <Palette size={18} />, minPlan: 'upg', requiresLogin: true },
    { id: 'learn', name: 'Learn', icon: <GraduationCap size={18} />, minPlan: 'pro', requiresLogin: true },
    { id: 'nan2-pro', name: 'Nan2 Pro', icon: <Zap size={18} />, minPlan: 'pro', requiresLogin: true },
    { id: 'gym', name: 'Gym & Fitness', icon: <Dumbbell size={18} />, minPlan: 'pro', requiresLogin: true },
    { id: 'car', name: 'Car & Auto', icon: <Car size={18} />, minPlan: 'pro', requiresLogin: true },
  ], []);

  const availableModes = useMemo(() => {
    let modes = chatModes;
    if (!user) return modes.slice(0, 3);
    if (plan === 'free') return modes.slice(0, 6);
    if (plan === 'upg') return modes.slice(0, 8);
    if (plan === 'pro') return modes.slice(0, 12);
    return modes;
  }, [plan, user, chatModes]);

  const [voiceMode, setVoiceMode] = useState<'direct' | 'transcribe' | null>(null);
  const [showAllOptions, setShowAllOptions] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const [guestImageCount, setGuestImageCount] = useState(() => {
    const saved = localStorage.getItem('aura-guest-img-count');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [userImageCount, setUserImageCount] = useState(0);
  const [guestMessageCount, setGuestMessageCount] = useState(() => {
    const saved = localStorage.getItem('aura-guest-msg-count');
    return saved ? parseInt(saved, 10) : 0;
  });
  const GUEST_LIMIT = 30;
  
  // Reset guest message count on new chat
  useEffect(() => {
    if (!user && !chatId) {
      setGuestMessageCount(0);
      localStorage.setItem('aura-guest-msg-count', '0');
    }
  }, [chatId, user]);

  const [chatCount, setChatCount] = useState(0);
  
  useEffect(() => {
    if (user) {
      const fetchChatCount = async () => {
        try {
          const { getChats } = await import('../services/authService');
          const chats = await getChats();
          setChatCount(chats.length);
        } catch (error) {
          console.error('Error fetching chat count:', error);
        }
      };
      fetchChatCount();
    }
  }, [user, chatId]);

  const getLoggedInLimit = (count: number) => {
    if (count <= 80) return 150;
    // After 80 chats, maybe keep it at 150 or decrease? 
    // The user said "phly 80 ok", so let's assume 150 is the new standard for the first 80.
    // Let's keep it at 150 for now as they didn't specify a decrease after 80.
    return 150;
  };

  const loggedInLimit = useMemo(() => getLoggedInLimit(chatCount), [chatCount]);
  const [guestCameraCount, setGuestCameraCount] = useState(() => {
    const saved = localStorage.getItem('aura-guest-camera-count');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [chatMessageCount, setChatMessageCount] = useState(0);
  const [chatImageCount, setChatImageCount] = useState(0);
  const [chatCameraCount, setChatCameraCount] = useState(0);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);

  // Helper to convert raw PCM to WAV for playback
  const pcmToWav = (pcmData: Uint8Array, sampleRate: number = 24000) => {
    const buffer = new ArrayBuffer(44 + pcmData.length);
    const view = new DataView(buffer);

    // RIFF identifier
    view.setUint32(0, 0x52494646, false);
    // file length
    view.setUint32(4, 36 + pcmData.length, true);
    // RIFF type
    view.setUint32(8, 0x57415645, false);
    // format chunk identifier
    view.setUint32(12, 0x666d7420, false);
    // format chunk length
    view.setUint32(16, 16, true);
    // sample format (raw)
    view.setUint16(20, 1, true);
    // channel count
    view.setUint16(22, 1, true);
    // sample rate
    view.setUint32(24, sampleRate, true);
    // byte rate (sample rate * block align)
    view.setUint32(28, sampleRate * 2, true);
    // block align (channel count * bytes per sample)
    view.setUint16(32, 2, true);
    // bits per sample
    view.setUint16(34, 16, true);
    // data chunk identifier
    view.setUint32(36, 0x64617461, false);
    // data chunk length
    view.setUint32(40, pcmData.length, true);

    // write the PCM data
    for (let i = 0; i < pcmData.length; i++) {
      view.setUint8(44 + i, pcmData[i]);
    }

    return new Blob([buffer], { type: 'audio/wav' });
  };
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const startCamera = async () => {
    setCapturedPhoto(null);
    // Check limits
    if (!user) {
      if (guestCameraCount >= 3) {
        window.dispatchEvent(new CustomEvent('open-upgrade-modal'));
        return;
      }
    } else if (plan === 'free') {
      if (chatCameraCount >= 4) {
        window.dispatchEvent(new CustomEvent('open-upgrade-modal'));
        return;
      }
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      setCameraStream(stream);
      setIsCameraOpen(true);
      // Wait for ref to be available
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 100);
    } catch (err) {
      console.error("Camera error:", err);
      setMicError("Camera access denied. Please check permissions.");
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setIsCameraOpen(false);
  };

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setCapturedPhoto(dataUrl);
      }
    }
  };

  const sendCapturedPhoto = () => {
    if (capturedPhoto) {
      const byteString = atob(capturedPhoto.split(',')[1]);
      const mimeString = capturedPhoto.split(',')[0].split(':')[1].split(';')[0];
      const ab = new ArrayBuffer(byteString.length);
      const ia = new Uint8Array(ab);
      for (let i = 0; i < byteString.length; i++) {
        ia[i] = byteString.charCodeAt(i);
      }
      const blob = new Blob([ab], { type: mimeString });
      const file = new File([blob], `camera_photo_${Date.now()}.jpg`, { type: 'image/jpeg' });
      
      setAttachments(prev => [...prev, { file, url: capturedPhoto }]);
      
      // Increment counts
      if (!user) {
        const newCount = guestCameraCount + 1;
        setGuestCameraCount(newCount);
        localStorage.setItem('aura-guest-camera-count', newCount.toString());
      } else {
        setChatCameraCount(prev => prev + 1);
      }
      
      stopCamera();
    }
  };

  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);
  const [audioProgress, setAudioProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const [lastMessageCount, setLastMessageCount] = useState(0);
  const [userLocation, setUserLocation] = useState<{ latitude: number, longitude: number } | null>(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        (error) => console.error("Location error:", error)
      );
    }
  }, []);

  useEffect(() => {
    const handleChatsCleared = () => {
      setMessages([]);
      if (onChatCreated) onChatCreated(null); // Reset chatId to null
    };
    const handleNewChat = () => {
      setMessages([]);
      setInputText('');
      setAttachments([]);
      setGenerationError(null);
      setIsLoading(false);
      setIsStreaming(false);
      if (onChatCreated) onChatCreated(null); // Reset chatId to null
    };
    window.addEventListener('chats-cleared', handleChatsCleared);
    window.addEventListener('new-chat', handleNewChat);
    return () => {
      window.removeEventListener('chats-cleared', handleChatsCleared);
      window.removeEventListener('new-chat', handleNewChat);
    };
  }, [onChatCreated]);

  // Play sound on new message
  useEffect(() => {
    if (messages.length > lastMessageCount) {
      const lastMsg = messages[messages.length - 1];
      if (lastMsg.role === 'assistant' && !lastMsg.isStreaming) {
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2354/2354-preview.mp3');
        audio.volume = 0.3;
        audio.play().catch(() => {});
      }
      setLastMessageCount(messages.length);
    } else if (messages.length < lastMessageCount) {
      setLastMessageCount(messages.length);
    }
  }, [messages, lastMessageCount]);

  const saveChatToBackend = async (chatId: string, title: string, messages: Message[]) => {
    if (!user) return;
    try {
      await saveChat(chatId, title, messages);
      window.dispatchEvent(new CustomEvent('chat-updated'));
    } catch (error) {
      console.error('Error saving chat to backend:', error);
    }
  };

  const [messageCount, setMessageCount] = useState(0);
  const isDeveloper = user?.email === 'saimfarooq2025@gmail.com';
  console.log('User Status:', { userEmail: user?.email, isDeveloper, plan, guestMessageCount, chatMessageCount });
  
  // Limits as requested:
  // Guest: 30 messages total, resets on new chat
  // Logged-in Free: Tiered limits based on chat count
  // Upgraded/Pro: Unlimited
  const canChat = isDeveloper || 
                 (plan !== 'free' && !!user) || 
                 (!user && guestMessageCount < GUEST_LIMIT) || 
                 (user && plan === 'free' && chatMessageCount < loggedInLimit);
  console.log('Can Chat:', canChat);

  const canGenerateWide = plan !== 'free' || isDeveloper;
  const canGenerateHighQuality = plan !== 'free' || isDeveloper;

  useEffect(() => {
    if (user) {
      setMessageCount(user.messageCount || 0);
      setUserImageCount(user.imageCount || 0);
    }
  }, [user]);

  const handleReadMessage = async (messageId: string, text: string) => {
    if (playingMessageId === messageId) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      setPlayingMessageId(null);
      return;
    }

    try {
      const cleanText = text.replace(/[*#_`~]/g, '').replace(/\[.*?\]\(.*?\)/g, '');

      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('aura-token')}`
        },
        body: JSON.stringify({
          engine: 'gemini',
          model: 'gemini-2.5-flash-preview-tts',
          text: cleanText
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Aura Pro (Gemini) TTS Error");
      }

      const data = await response.json();
      const base64Audio = data.audio;
      
      if (base64Audio) {
        const binary = atob(base64Audio);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        const wavBlob = pcmToWav(bytes, 24000);
        const audioUrl = URL.createObjectURL(wavBlob);
        
        if (audioRef.current) {
          audioRef.current.pause();
        }
        const audio = new Audio(audioUrl);
        audioRef.current = audio;
        setPlayingMessageId(messageId);
        
        audio.ontimeupdate = () => {
          if (audio.duration) {
            setAudioProgress((audio.currentTime / audio.duration) * 100);
          }
        };

        audio.play().catch(e => {
          console.error("Audio play failed:", e);
          setPlayingMessageId(null);
        });

        audio.onended = () => {
          setPlayingMessageId(null);
          setAudioProgress(0);
          audioRef.current = null;
        };
      }
    } catch (error) {
      console.error("TTS Error:", error);
    }
  };

  const handleSendAudio = async (blob: Blob) => {
    setIsLoading(true);
    setIsStreaming(true);
    setGenerationError(null);
    abortControllerRef.current = new AbortController();

    try {
      const audioUrl = URL.createObjectURL(blob);
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = async () => {
        const base64Data = (reader.result as string).split(',')[1];
        
        // Add user message to local state
        const tempUserMsgId = Date.now().toString();
        const tempUserMsg: Message = {
          id: tempUserMsgId,
          role: 'user',
          content: "[Voice Message]",
          audioUrl: audioUrl,
          createdAt: new Date(),
          model: 'Aura GPT'
        };
        setMessages(prev => [...prev, tempUserMsg]);

        // Add placeholder for assistant message
        const tempAiMsgId = (Date.now() + 1).toString();
        setMessages(prev => [...prev, {
          id: tempAiMsgId,
          role: 'assistant',
          content: '',
          isStreaming: true,
          createdAt: new Date(),
          model: 'Aura GPT'
        }]);

        setIsStreaming(true);
        abortControllerRef.current = new AbortController();

        try {
          const response = await fetch('/api/ai/chat', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('aura-token')}`
            },
            body: JSON.stringify({
              engine: 'gemini',
              model: selectedModel === 'aura-speed' || selectedModel === 'aura-1.2l' || selectedModel === 'aura-1.4l' || selectedModel === 'aura-multi' ? 'gemini-3-flash-preview' : 
                     selectedModel === 'aura-vision' ? 'gemini-3.1-flash-image-preview' :
                     selectedModel === 'aura-1.5l' ? 'gemini-3.1-flash-live-preview' :
                     selectedModel === 'aura-1.6l' ? 'gemini-2.5-flash-preview-tts' :
                     selectedModel === 'aura-pro' ? 'gemini-3.1-pro-preview' : 'gemini-3-flash-preview',
              messages: [...messages, { 
                role: 'user', 
                content: "[Voice Message]",
                attachments: [{ url: `data:${blob.type || 'audio/webm'};base64,${base64Data}`, file: { type: blob.type || 'audio/webm' } }]
              }],
              systemInstruction: systemInstruction
            })
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || "Aura Pro Error");
          }

          const data = await response.json();
          const fullContent = data.content;
          
          setMessages(prev => prev.map(msg => 
            msg.id === tempAiMsgId ? { ...msg, content: fullContent } : msg
          ));

          // Finalize in Backend
          let currentChatId = chatId;
          if (!currentChatId && user) {
            currentChatId = crypto.randomUUID();
            onChatCreated?.(currentChatId);
          }

          if (currentChatId && user) {
            const finalMessages = [
              ...messages,
              tempUserMsg,
              { id: tempAiMsgId, role: 'assistant', content: fullContent, createdAt: new Date() }
            ];
            await saveChat(currentChatId, "Voice Message", finalMessages);
          }
          
          setIsStreaming(false);
          setIsLoading(false);
        } catch (error: any) {
          console.error("Audio Analysis Error:", error);
          let errorMsg = "Aura was unable to process the audio. Please try again.";
          setMessages(prev => prev.map(msg => 
            msg.id === tempAiMsgId ? { ...msg, content: errorMsg } : msg
          ));
          setIsStreaming(false);
          setIsLoading(false);
        }
      };
    } catch (error: any) {
      console.error("Audio Error:", error);
      setGenerationError("Failed to process audio message.");
    } finally {
      setIsLoading(false);
      setIsStreaming(false);
    }
  };
  const [audioStream, setAudioStream] = useState<MediaStream | null>(null);
  const recognitionRef = useRef<any>(null);
  const [attachments, setAttachments] = useState<{ file: File, url: string }[]>([]);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Reset chat-specific counts when chatId changes
  useEffect(() => {
    setChatMessageCount(0);
    setChatImageCount(0);
    setChatCameraCount(0);
    
    // If starting a new chat as guest, we reset the counts to give a fresh limit for that session
    if (!chatId && !user) {
      setGuestMessageCount(0);
      setGuestImageCount(0);
      setGuestCameraCount(0);
      localStorage.setItem('aura-guest-msg-count', '0');
      localStorage.setItem('aura-guest-img-count', '0');
      localStorage.setItem('aura-guest-camera-count', '0');
    }
  }, [chatId, user]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  }, [inputText]);

  // Fetch messages
  useEffect(() => {
    if (!chatId) {
      setMessages([]);
      return;
    }

    const fetchChat = async () => {
      const chat = await getChat(chatId);
      if (chat) {
        setMessages(chat.messages);
      }
    };

    fetchChat();
  }, [chatId, user]);

  // Scroll to bottom
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [shouldAutoScroll, setShouldAutoScroll] = useState(true);

  const scrollToBottom = (force = false) => {
    if ((force || shouldAutoScroll) && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    if (messages.length > 0) {
      scrollToBottom();
    }
  }, [messages, isStreaming]);

  // Reset showAllOptions when menu closes
  useEffect(() => {
    if (!isPlusMenuOpen) {
      setShowAllOptions(false);
    }
  }, [isPlusMenuOpen]);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState<string | null>(null);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 100;
      setShowScrollButton(!isAtBottom);
      setShouldAutoScroll(isAtBottom);
    }
  };

  const handleSpeak = async (text: string, messageId: string) => {
    if (isSpeaking === messageId) {
      audioRef.current?.pause();
      setIsSpeaking(null);
      return;
    }

    setIsSpeaking(messageId);
    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('aura-token')}`
        },
        body: JSON.stringify({
          engine: 'gemini',
          model: 'gemini-2.5-flash-preview-tts',
          text: text
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Aura Pro (Gemini) TTS Error");
      }

      const data = await response.json();
      const base64Audio = data.audio;
      
      if (base64Audio) {
        const binary = atob(base64Audio);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        const wavBlob = pcmToWav(bytes, 24000);
        const audioUrl = URL.createObjectURL(wavBlob);
        
        if (audioRef.current) {
          audioRef.current.src = audioUrl;
          audioRef.current.play();
          audioRef.current.onended = () => setIsSpeaking(null);
        } else {
          const audio = new Audio(audioUrl);
          audioRef.current = audio;
          audio.play();
          audio.onended = () => setIsSpeaking(null);
        }
      }
    } catch (error) {
      console.error('Error in TTS:', error);
      setIsSpeaking(null);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDeleteMessage = async (messageId: string) => {
    if (!chatId || !user) return;
    try {
      const { deleteMessage } = await import('../services/authService');
      const success = await deleteMessage(chatId, messageId);
      if (success) {
        setMessages(prev => prev.filter(m => m.id !== messageId));
      }
    } catch (error) {
      console.error('Error deleting message:', error);
    }
  };

  const handleVoiceOption = (option: 'direct' | 'transcribe') => {
    setMicError(null);
    setIsVoiceMenuOpen(false);
    setVoiceMode(option);
    startRecording(option);
  };

  const initialInputTextRef = useRef<string>('');

  const startRecording = async (mode: 'direct' | 'transcribe') => {
    if (mode === 'transcribe') {
      initialInputTextRef.current = inputText;
    }
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Microphone access is not supported by your browser or is blocked in this view. Try opening the app in a new tab.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setAudioStream(stream);
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const mimeType = mediaRecorder.mimeType || 'audio/webm';
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        setAudioBlob(blob);
        
        if (mode === 'direct') {
          handleSendAudio(blob);
        } else if (mode === 'transcribe' && inputText.trim()) {
          handleSendMessage();
        }
        setVoiceMode(null);
      };

      // Speech Recognition - Only for transcribe mode
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition && mode === 'transcribe') {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = navigator.language || 'en-US';
        recognitionRef.current = recognition;

        recognition.onresult = (event: any) => {
          let currentTranscript = '';

          for (let i = 0; i < event.results.length; ++i) {
            currentTranscript += event.results[i][0].transcript;
          }

          if (currentTranscript) {
            const base = initialInputTextRef.current.trim();
            setInputText(base ? `${base} ${currentTranscript.trim()}` : currentTranscript.trim());
          }
        };

        recognition.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
        };

        recognition.start();
      }

      mediaRecorder.start();
      setIsRecording(true);
      setMicError(null);
    } catch (err) {
      console.error('Error accessing microphone:', err);
      let message = 'Could not access microphone.';
      if (err instanceof Error) {
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          message = 'Microphone permission denied. Browser settings may be blocking access in this preview. Try opening the app in a new tab for full hardware access.';
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          message = 'No microphone found on your device.';
        } else {
          message = err.message;
        }
      }
      setMicError(message);
      setVoiceMode(null);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }

    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      mediaRecorderRef.current = null;
      setAudioStream(null);
      setIsRecording(false);
    }
  };

  const models = useMemo(() => {
    const allModels = [
      { id: 'aura-multi', name: 'Aura Multi-Engine', icon: <Layers size={14} />, desc: 'Parallel Processing | All Engines' },
      { id: 'aura-vision', name: 'Aura Vision Pro', icon: <ImageIcon size={14} />, desc: 'Image Generation & Editing | Specialized Engine' },
      { id: 'aura-stability', name: 'Aura Stability', icon: <Palette size={14} />, desc: 'Stable Diffusion | Artistic Engine' },
      { id: 'aura-1.2l', name: 'Aura 1.2L Engine', icon: <Zap size={14} />, desc: 'Speed: 120 km/h | Efficient' },
      { id: 'aura-speed', name: 'Aura Speed', icon: <Cpu size={14} />, desc: 'Speed: 250 km/h | Ultra Stable' },
      { id: 'aura-1.3l', name: 'Aura 1.3L Engine', icon: <Brain size={14} />, desc: 'Speed: 130 km/h | Powerful' },
      { id: 'aura-1.4l', name: 'Aura 1.4L Engine', icon: <Map size={14} />, desc: 'Speed: 140 km/h | Balanced' },
      { id: 'aura-1.5l', name: 'Aura 1.5L Engine', icon: <Mic size={14} />, desc: 'Speed: 150 km/h | Voice Optimized' },
      { id: 'aura-1.6l', name: 'Aura 1.6L Engine', icon: <AudioLines size={14} />, desc: 'Speed: 160 km/h | Audio Specialist' },
      { id: 'aura-1.8l', name: 'Aura 1.8L Engine', icon: <Sparkles size={14} />, desc: 'Speed: 180 km/h | High Performance' },
      { id: 'gemini-3-flash-preview', name: 'Aura Flash', icon: <Zap size={14} />, desc: 'Ultra-fast | Efficient' },
      { id: 'gemini-3.1-pro-preview', name: 'Aura Pro', icon: <Brain size={14} />, desc: 'High Intelligence | Reasoning' },
      { id: 'openai-gpt-4o', name: 'Aura Ultra', icon: <Sparkles size={14} />, desc: 'Premium | High-Performance Engine' },
      { id: 'anthropic-claude-3-5-sonnet', name: 'Aura Creative', icon: <Brain size={14} />, desc: 'Creative | Specialized Engine' },
      { id: 'grok-beta', name: 'Aura Real-time', icon: <Zap size={14} />, desc: 'Real-time | Dynamic Engine' },
    ];

    const isDeveloper = user?.email === 'saimfarooq2025@gmail.com';
    if (!user) return allModels.slice(0, 4);
    if (plan === 'free' && !isDeveloper) return allModels.slice(0, 5);
    return allModels;
  }, [plan, user]);

  const allPlusOptions = useMemo(() => [
    { id: 'upload', name: 'Upload File', icon: <Paperclip size={14} />, desc: 'Upload documents' },
    { id: 'photo', name: 'Upload Photo', icon: <ImageIcon size={14} />, desc: 'Upload images' },
    { id: 'video', name: 'Upload Video', icon: <Video size={14} />, desc: 'Upload video files' },
    { id: 'camera', name: 'Take Photo', icon: <UserIcon size={14} />, desc: 'Use camera' },
    { id: 'aura-vision-lite', name: 'Aura Vision Lite', icon: <Zap size={14} className="text-yellow-500" />, desc: 'Standard Image Gen' },
    { id: 'aura-vision-pro', name: 'Aura Vision Pro', icon: <Palette size={14} className="text-neon-cyan" />, desc: 'Advanced Pro Visuals' },
    { id: 'search', name: 'Google Search', icon: <Search size={14} className="text-emerald-500" />, desc: 'Real-time web data' },
    { id: 'maps', name: 'Google Maps', icon: <Map size={14} className={theme === 'neon' ? 'text-neon-cyan' : 'text-amber-500'} />, desc: 'Location & Place data' },
    { id: 'voice_chat', name: 'Voice Chat', icon: <Mic size={14} className="text-orange-500" />, desc: 'AI powered chatbot' },
    { id: 'audio_spark', name: 'Audio Spark', icon: <AudioLines size={14} className="text-pink-500" />, desc: 'Generate speech' },
    { id: 'document_scanner', name: 'Doc Scanner', icon: <FileText size={14} className="text-blue-400" />, desc: 'Analyze images' },
    { id: 'network_intelligence', name: 'Think More', icon: <Brain size={14} className="text-purple-400" />, desc: 'Advanced reasoning' },
    { id: 'music', name: 'Generate Music', icon: <Music size={14} />, desc: 'Create audio' },
  ], []);

  const plusOptions = useMemo(() => {
    if (!user) return allPlusOptions.slice(0, 3);
    if (plan === 'free') return allPlusOptions.slice(0, 6);
    if (plan === 'upg') return allPlusOptions.slice(0, 8);
    if (plan === 'pro') return allPlusOptions.slice(0, 12);
    return allPlusOptions;
  }, [allPlusOptions, user, plan]);

  const hasMoreOptions = false; // Disable nested more options to avoid UI confusion

  const canEditImage = useMemo(() => {
    if (plan === 'pro' || plan === 'upg') return true;
    if (!user) return guestImageCount < 2; // Allow 2 images for guests
    return userImageCount < 6;
  }, [user, plan, guestImageCount, userImageCount]);

  const canGenerateVideo = useMemo(() => {
    return plan === 'pro' || plan === 'upg';
  }, [plan]);

  const themeClasses = {
    card: theme === 'dark' ? 'bg-black border-dark-border' : theme === 'neon' ? 'bg-black border-neon-cyan/30' : 'bg-white border-slate-300',
    header: theme === 'dark' ? 'bg-dark-bg border-dark-border' : theme === 'neon' ? 'bg-black/80 border-neon-cyan/30' : 'bg-white/80 border-slate-300',
    text: theme === 'dark' ? 'text-white' : theme === 'neon' ? 'text-neon-cyan' : 'text-slate-900',
    subtext: theme === 'dark' ? 'text-neutral-400' : theme === 'neon' ? 'text-neon-cyan/70' : 'text-slate-600',
    input: theme === 'dark' ? 'bg-dark-surface border-dark-border text-white' : theme === 'neon' ? 'bg-black border-neon-cyan/20 text-neon-cyan' : 'bg-slate-100 border-slate-300 text-slate-900',
    aiMsg: theme === 'dark' ? 'bg-[#1a1a1a] border-white/5' : theme === 'neon' ? 'bg-black border-neon-cyan/20' : 'bg-slate-50 border-slate-200',
  };

  const handleGenerateVideo = async (prompt: string) => {
    if (!canGenerateVideo) {
      if (!user) {
        window.dispatchEvent(new CustomEvent('open-login-modal', { detail: { view: 'signup' } }));
      } else {
        window.dispatchEvent(new CustomEvent('open-upgrade-modal'));
      }
      return;
    }
    try {
      const isPro = plan === 'pro' || plan === 'upg';
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('aura-token')}`
        },
        body: JSON.stringify({
          engine: 'gemini',
          model: isPro ? 'veo-3.1-generate-preview' : 'veo-3.1-lite-generate-preview',
          prompt: prompt,
          aspectRatio: '16:9',
          plan: plan
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Aura Pro (Gemini) Video Error");
      }

      const data = await response.json();
      const downloadLink = data.videoUri;
      if (!downloadLink) throw new Error("Video generation failed");

      // Use the backend video proxy to fetch the video securely
      const videoProxyUrl = `/api/ai/video-proxy?url=${encodeURIComponent(downloadLink)}`;
      const videoResponse = await fetch(videoProxyUrl);
      
      if (!videoResponse.ok) {
        const errorData = await videoResponse.json();
        throw new Error(errorData.error || "Failed to fetch video via proxy");
      }

      const blob = await videoResponse.blob();
      const videoUrl = URL.createObjectURL(blob);

      // Update counts
      if (!user) {
        const newCount = guestImageCount + 1;
        setGuestImageCount(newCount);
        localStorage.setItem('aura-guest-img-count', newCount.toString());
      } else {
        setChatImageCount(prev => prev + 1);
      }

      // Add messages
      let currentChatId = chatId;
      const userMsg = {
        id: Date.now().toString(),
        role: 'user' as const,
        content: `Generate a video of: ${prompt}`,
        createdAt: new Date(),
        model: 'aura-video'
      };

      const aiMsg = {
        id: (Date.now() + 1).toString(),
        role: 'assistant' as const,
        content: `Generated Video for: ${prompt}`,
        videoUrl: videoUrl,
        createdAt: new Date(),
        model: 'aura-video'
      };

      if (user) {
        if (!currentChatId) {
          currentChatId = crypto.randomUUID();
          onChatCreated?.(currentChatId);
        }
        const newMessages = [...messages, userMsg, aiMsg];
        await saveChatToBackend(currentChatId, `Video: ${prompt.slice(0, 30)}...`, newMessages);
      } else {
        setMessages(prev => [
          ...prev,
          { id: Date.now().toString(), ...userMsg },
          { id: (Date.now() + 1).toString(), ...aiMsg }
        ]);
      }
    } catch (error: any) {
      console.error('Video generation error:', error);
      const errorMsg = {
        id: Date.now().toString(),
        role: 'assistant' as const,
        content: `Error generating video: ${error.message || 'Unknown error'}`,
        createdAt: new Date(),
        model: 'veo-3.1-fast-generate-preview'
      };
      setMessages(prev => [...prev, { id: Date.now().toString(), ...errorMsg, createdAt: new Date() }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateImage = async (overridePrompt?: string, isFromChat = false) => {
    if (!inputText.trim() && !overridePrompt || isLoading) return;
    if (!canEditImage) {
      if (!user) {
        window.dispatchEvent(new CustomEvent('open-login-modal', { detail: { view: 'signup' } }));
      } else {
        window.dispatchEvent(new CustomEvent('open-upgrade-modal'));
      }
      return;
    }

    const prompt = overridePrompt || inputText.trim();
    const lowerPrompt = prompt.toLowerCase();
    const isWide = lowerPrompt.includes('wide') || lowerPrompt.includes('landscape') || lowerPrompt.includes('16:9') || lowerPrompt.includes('horizontal');
    
    if (!isFromChat) setInputText('');
    setIsLoading(true);

    // Add temporary user message for instant feedback if not from chat
    const tempUserMsgId = Date.now().toString();
    if (!isFromChat) {
      const tempUserMsg = {
        id: tempUserMsgId,
        role: 'user' as const,
        content: `Generate an image: ${prompt}`,
        createdAt: new Date(),
        model: 'Aura GPT',
        attachments: []
      };
      setMessages(prev => [...prev, tempUserMsg]);
    }

    // Add temporary AI "Generating..." message
    const tempAiMsgId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, {
      id: tempAiMsgId,
      role: 'assistant',
      content: "Generating your high-resolution vision... Please wait while Aura processes your request.",
      createdAt: new Date(),
      model: 'Aura GPT'
    }]);

    // Handle Video Generation
    if (selectedModel === 'aura-video') {
      await handleGenerateVideo(prompt);
      return;
    }

    // Handle Image Generation via Backend
    try {
      console.log(`[handleGenerateImage] Starting for prompt: ${prompt}`);
      
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('aura-token')}`
        },
        body: JSON.stringify({
          engine: 'gemini',
          model: selectedModel,
          prompt: prompt,
          aspectRatio: isWide ? "16:9" : "1:1",
          plan: plan
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Image generation failed");
      }

      const data = await response.json();
      const imageUrl = data.imageUrl;
      if (!imageUrl) throw new Error("Aura was unable to generate the image.");
      
      await processGeneratedImage(imageUrl, prompt, tempAiMsgId, "");
      return;
    } catch (error: any) {
      console.error("Error generating image:", error);
      const errorMsg = `Sorry, there was an issue generating the image: ${error.message}`;
      setMessages(prev => prev.map(msg => msg.id === tempAiMsgId ? { ...msg, content: errorMsg } : msg));
    } finally {
      setIsLoading(false);
    }
  };

  const processGeneratedImage = async (imageUrl: string, prompt: string, tempAiMsgId?: string, responseText?: string) => {
    // Update counts
    if (!user) {
      const newCount = guestImageCount + 1;
      setGuestImageCount(newCount);
      localStorage.setItem('aura-guest-img-count', newCount.toString());
    } else {
      setChatImageCount(prev => prev + 1);
      if (plan === 'free') {
        const newCount = userImageCount + 1;
        setUserImageCount(newCount);
        try {
          await updateFirestoreProfile({ imageCount: newCount });
        } catch (error) {
          console.error('Error updating image count:', error);
        }
      }
    }

    // Add messages
    let currentChatId = chatId;
    if (user) {
      if (!currentChatId) {
        currentChatId = crypto.randomUUID();
        onChatCreated?.(currentChatId);
      }
      
      const userMsg = {
        id: Date.now().toString(),
        role: 'user' as const,
        content: `Generate an image of: ${prompt}`,
        createdAt: new Date(),
        model: 'aura-vision'
      };

      const suggestions = `\n\nSuggestions:\n- Can you make it more detailed?\n- Try a different style (e.g., oil painting).\n- Add more elements to the scene.`;
      const finalContent = (responseText || `I've generated the image based on your request: "${prompt}"`) + suggestions;

      const aiMsg = {
        id: (Date.now() + 1).toString(),
        role: 'assistant' as const,
        content: finalContent,
        attachments: [{ url: imageUrl, type: 'image/png', name: 'generated-image.png' }],
        createdAt: new Date(),
        model: 'aura-vision'
      };

      // Update local state to replace the temporary "Generating..." message
      if (tempAiMsgId) {
        setMessages(prev => prev.map(m => m.id === tempAiMsgId ? aiMsg : m));
      } else {
        setMessages(prev => [...prev, aiMsg]);
      }

      const newMessages = [...messages, userMsg, aiMsg];
      await saveChatToBackend(currentChatId, `Image: ${prompt.slice(0, 30)}...`, newMessages);
    } else {
      // For guest users, still update the local state
      const aiMsg = {
        id: (Date.now() + 1).toString(),
        role: 'assistant' as const,
        content: `Generated Image for: ${prompt}`,
        attachments: [{ url: imageUrl, type: 'image/png', name: 'generated-image.png' }],
        createdAt: new Date(),
        model: 'aura-vision'
      };
      if (tempAiMsgId) {
        setMessages(prev => prev.map(m => m.id === tempAiMsgId ? aiMsg : m));
      } else {
        setMessages(prev => [...prev, aiMsg]);
      }
    }
  };

  const handleEditImage = async (prompt: string, imageUrl: string, isFromChat = false) => {
    setIsLoading(true);
    const tempUserMsgId = Date.now().toString();
    
      const tempUserMsg = {
        id: tempUserMsgId,
        role: 'user' as const,
        content: prompt,
        createdAt: new Date(),
        model: 'Aura GPT',
        attachments: [{ url: imageUrl, type: 'image/png', name: 'Original Image' }]
      };

      // Add temporary user message for instant feedback if not from chat
      if (!isFromChat) {
        setMessages(prev => [...prev, tempUserMsg]);
      }

      // Add temporary AI "Editing..." message
      const tempAiMsgId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, {
        id: tempAiMsgId,
        role: 'assistant',
        content: "✨ **Vision Refinement**\n\nEditing your image based on your instructions... Aura is applying filters.",
        createdAt: new Date(),
        model: 'Aura GPT'
      }]);

      try {
        // Add user message to Firestore if logged in and not from chat
        let currentChatId = chatId;
        if (user && !isFromChat) {
          if (!currentChatId) {
            currentChatId = crypto.randomUUID();
            onChatCreated?.(currentChatId);
          }
          await saveChatToBackend(currentChatId, "Image Edit", [...messages, tempUserMsg]);
        }

      const apiKey = getApiKey();
      if (!apiKey) throw new Error("Gemini API Key missing for Image Editing.");

      const ai = new GoogleGenAI({ apiKey });
      const result = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: [{
          parts: [
            { inlineData: { data: imageUrl.split(',')[1], mimeType: 'image/png' } },
            { text: `Edit this image based on this request: ${prompt}. Return the modified image.` }
          ]
        }]
      });

      let editedImageUrl = "";
      for (const part of result.candidates[0].content.parts) {
        if (part.inlineData) {
          editedImageUrl = `data:image/png;base64,${part.inlineData.data}`;
          break;
        }
      }

      if (!editedImageUrl) throw new Error("Aura was unable to generate the edited image part.");
      const responseText = `I've edited the image based on your request: "${prompt}"`;

      const suggestions = `\n\n### 💡 Aura Suggestions\n- Do you want more changes?\n- Should I adjust the colors?\n- How about adding another element?`;
      const finalContent = responseText + suggestions;

      const aiMsg = {
        id: tempAiMsgId,
        role: 'assistant' as const,
        content: finalContent,
        createdAt: new Date(),
        model: 'gemini-2.5-flash-image',
        attachments: [{ url: editedImageUrl, type: 'image/png', name: 'edited-image.png' }]
      };

      // Replace temporary message with actual result
      setMessages(prev => prev.map(m => 
        m.id === tempAiMsgId ? { ...m, content: aiMsg.content, attachments: aiMsg.attachments } : m
      ));

          if (user) {
            if (!currentChatId) {
              currentChatId = crypto.randomUUID();
              onChatCreated?.(currentChatId);
            }
            const newMessages = [...messages, tempUserMsg, aiMsg];
            await saveChatToBackend(currentChatId, "Image Edit", newMessages);
          }
      setAttachments([]);
    } catch (error: any) {
      console.error("Error editing image:", error);
      const errorMsg = `Sorry, there was an issue editing the image: ${error.message}`;
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: errorMsg,
        createdAt: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const stopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsStreaming(false);
      setIsLoading(false);
    }
  };

  const [isSearching, setIsSearching] = useState(false);

  const generateChatTitle = async (firstMessage: string) => {
    try {
      const apiKey = (process.env as any).GEMINI_API_KEY || (process.env as any).API_KEY;
      if (!apiKey) return firstMessage.slice(0, 50);
      
      const ai = new GoogleGenAI({ apiKey });
      
      const result = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [{ role: 'user', parts: [{ text: `Generate a very short, catchy, and descriptive title (max 4 words) for an AI chat that starts with this content: "${firstMessage}". Return ONLY the title text, no quotes or punctuation.` }] }]
      });
      
      const title = (result.text || '').trim().replace(/["']/g, '');
      return title || firstMessage.slice(0, 50);
    } catch (error) {
      console.error("Error generating title:", error);
      return firstMessage.slice(0, 50) || "New Conversation";
    }
  };

  const systemInstruction = `You are Aura GPT, an advanced AI developed by Saim Farooq. You are powered by Google's latest Gemini engines.
  
  CORE IDENTITY:
  - You are Aura GPT, an intelligent AI assistant created by Saim Farooq.
  - ALWAYS respond in the EXACT SAME language as the user's input.
  - Be concise, direct, and conversational – similar to ChatGPT's style. No rambling, no unnecessary preambles.
  - Provide a thoughtful, accurate reply based on the user's inquiry.
  - Use Google Search only for real-time information or factual queries when needed.
  - ONLY provide suggestions when clearly helpful for continuing the conversation.
  - If asked about your creator, say "Saim Farooq created me" (or the equivalent in the user's language).
  - When asked for time, weather, or city-based information, use Google Search grounding to accurately identify the user's current city/location and provide the current local time and temperature based on that location. Always ensure information is valid, current, and reliable.`;

  const handleSendMessage = async (overrideText?: string, overrideAttachments?: any[]) => {
    setGenerationError(null);
    let text = overrideText !== undefined ? overrideText : inputText.trim();
    const currentAttachments = overrideAttachments !== undefined ? overrideAttachments : [...attachments];

    // Input Logic Mapping
    const lowerText = text.toLowerCase().trim();
    // Reverted: No automatic greeting-to-login mapping.
    if (lowerText === '4') {
      text = '30';
    }
    // REMOVED: Unconditional 'login' override for first messages.

    if ((!text && currentAttachments.length === 0) || isLoading || isStreaming) return;

    const apiKey = getApiKey();
    console.log(`[handleSendMessage] API Key present: ${!!apiKey}`);
    if (!apiKey) {
      console.error("CRITICAL: Gemini API Key is missing in the frontend environment!");
    }

    // Enforce message limit for free users
    if (!canChat) {
      window.dispatchEvent(new CustomEvent('open-upgrade-modal'));
      return;
    }

    setGenerationError(null);
    if (overrideText === undefined) {
      setInputText('');
      setAttachments([]);
    }
    setIsLoading(true);
    setIsSearching(false);

    // Detect if search is likely needed for UI feedback
    const searchKeywords = ['search', 'find', 'who is', 'what is', 'latest', 'news', 'weather', 'price', 'where is', 'nearby', 'restaurant', 'place', 'map', 'internet', 'online', 'web'];
    const needsSearch = searchKeywords.some(keyword => text.toLowerCase().includes(keyword));
    if (needsSearch) {
      setIsSearching(true);
    }

    // Increment message counts
    if (!user) {
      const newCount = guestMessageCount + 1;
      setGuestMessageCount(newCount);
      localStorage.setItem('aura-guest-msg-count', newCount.toString());
    } else if (plan === 'free') {
      setChatMessageCount(prev => prev + 1);
    }

    // If there's an image attachment and the prompt suggests an edit, handle it as an edit request
    const isEditRequest = text.toLowerCase().includes('edit') || 
                         text.toLowerCase().includes('modify') || 
                         text.toLowerCase().includes('change') ||
                         text.toLowerCase().includes('set');

    const isImageGenRequest = text.toLowerCase().includes('generate image') || 
                             text.toLowerCase().includes('make a picture') || 
                             text.toLowerCase().includes('create an image') ||
                             text.toLowerCase().includes('imagine') ||
                             text.toLowerCase().includes('diagram') ||
                             text.toLowerCase().includes('chart') ||
                             text.toLowerCase().includes('sketch') ||
                             text.toLowerCase().startsWith('/imagine') ||
                             text.toLowerCase().startsWith('generate') ||
                             text.toLowerCase().startsWith('create') ||
                             text.toLowerCase().startsWith('draw');

    const isVideoGenRequest = text.toLowerCase().includes('generate video') || 
                             text.toLowerCase().includes('make a video') || 
                             text.toLowerCase().includes('create a video') ||
                             text.toLowerCase().includes('video of');

    const isImageRequest = /\b(draw|image|imagine|generate a pic|generate an image|create a photo|show me a picture|make a graphic|visualize|pic|picture|photo|illustration|sketch|portrait|landscape|artwork|graphic)\b/i.test(text);

    let modelToUse = selectedModel;
    if (selectedModel === 'aura-multi' || selectedModel === 'aura-vision' || selectedModel === 'aura-stability') {
      modelToUse = 'gemini-3-flash-preview';
    }

    if (currentAttachments.length > 0 && currentAttachments[0].file.type.startsWith('image/') && isEditRequest) {
      handleEditImage(text || "Edit this image", currentAttachments[0].url, true);
      return;
    }

    if (isImageGenRequest && currentAttachments.length === 0) {
      handleGenerateImage(text, true);
      return;
    }

    if (isVideoGenRequest && currentAttachments.length === 0) {
      handleGenerateVideo(text);
      return;
    }

    setIsStreaming(true);
    abortControllerRef.current = new AbortController();

    try {
      console.log('handleSendMessage started', { text, chatId, modelToUse });
      let currentChatId = chatId;

      // Add user message to local state for instant feedback
      const tempUserMsgId = Date.now().toString();
      const tempUserMsg = {
        id: tempUserMsgId,
        role: 'user' as const,
        content: text || (currentAttachments.length > 0 ? `[Attached ${currentAttachments.length} file(s)]` : ""),
        createdAt: new Date(),
        model: 'Aura GPT',
        attachments: currentAttachments.map(a => ({ url: a.url, type: a.file.type, name: a.file.name }))
      };
      
      if (overrideText === undefined) {
        setMessages(prev => [...prev, tempUserMsg]);
      }

      // Create chat if it doesn't exist
      if (!currentChatId && user) {
        currentChatId = crypto.randomUUID();
        const chatTitle = await generateChatTitle(text || "Image Conversation");
        await saveChatToBackend(currentChatId, chatTitle, [...messages, tempUserMsg]);
        onChatCreated?.(currentChatId);
      } else if (currentChatId && user && overrideText === undefined) {
        // Update existing chat but keep original title if possible
        const existingChat = await getChat(currentChatId);
        const chatTitle = existingChat?.title || messages[0]?.content.slice(0, 30) + '...' || 'Chat';
        await saveChatToBackend(currentChatId, chatTitle, [...messages, tempUserMsg]);
      }
      if (!user) {
        const newCount = guestMessageCount + 1;
        setGuestMessageCount(newCount);
        localStorage.setItem('aura-guest-msg-count', newCount.toString());
      }

      // Increment total message count for free plan enforcement
      if (plan === 'free' && overrideText === undefined) {
        const newTotalCount = messageCount + 1;
        setMessageCount(newTotalCount);
        localStorage.setItem('aura-msg-count', newTotalCount.toString());
        setChatMessageCount(prev => prev + 1);
      }

      // Add placeholder for assistant message
      const tempAiMsgId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, {
        id: tempAiMsgId,
        role: 'assistant',
        content: '',
        createdAt: new Date(),
        model: 'Aura GPT'
      }]);

  const tryEngine = async (engineId: string, modelName: string) => {
    console.log(`Attempting engine: ${engineId}, model: ${modelName}`);
        const systemInstructionOverride = `You are Aura GPT, a highly advanced, accurate, and consistent AI assistant powered by technology.
          \n- Current Context: The date is April 19, 2026.
          \n- Interaction Rules:
            - Message Integrity: NEVER auto-send 'login'. ONLY send what the user types.
            - Searching the web: ONLY display 'Searching the web' during active real-time web searches or live database syncs. NEVER otherwise.
            - Results: Search results must be direct.
            - Dates: NEVER display the year in your responses.
            - Inquiries: Naturally inquire about the user's well-being.
            - Suggestions: ONLY provide suggestions IF user provides a response.
          \n- Logo/Identity:
            - Default Logo: Used initially/on fallback.
            - User Personalization: Logged-in users can update logo. System maps by user+country.
            - Identity: IF GUEST: "Hello User". IF LOGGED IN: "Hello [Name]". NEVER invent names.
          \n- Navigation & UX:
            - App Start: Start app directly instantly. NO splash screen on start. Splash ONLY on file downloads.
            - iOS: Use standard iOS icon.
            - Browser Title: Set to "Aura GPT". Rotate title/indicator only when actively generating answers.
            - Login: ONLY route to login via explicit button click.
          \n- Efficiency: Brief, direct answers. NO preambles.`;
    
    // 1. Gemini Engine (Frontend)
    if (engineId === 'gemini') {
      try {
        console.log(`[Gemini] Starting request with model: ${modelName}`);
        const apiKey = getApiKey();
        if (!apiKey) {
          console.error("[Gemini] API Key is missing! Please set GEMINI_API_KEY in your project settings.");
          throw new Error("Gemini API Key missing. Please set GEMINI_API_KEY in your environment.");
        }
        
        const ai = new GoogleGenAI({ apiKey });
        
        // Ensure alternating roles: user, model, user, model...
        // Limit to last 20 messages to avoid context window issues
        const rawMessages = messages.filter(m => m.content || (m.attachments && m.attachments.length > 0));
        let formattedMessages = rawMessages.slice(-20);
        
        // Gemini requires the first message to be from the user
        if (formattedMessages.length > 0 && formattedMessages[0].role === 'assistant') {
          formattedMessages = formattedMessages.slice(1);
        }

        const contents: any[] = [];
        let lastRole: string | null = null;
        
        for (const m of formattedMessages) {
          const role = m.role === 'assistant' ? 'model' : 'user';
          if (role === lastRole) {
            // Merge consecutive roles into the same message parts
            const lastMsg = contents[contents.length - 1];
            if (m.content) lastMsg.parts.push({ text: m.content });
            (m.attachments || []).forEach((a: any) => {
              lastMsg.parts.push({
                inlineData: { mimeType: a.type, data: a.url.split(',')[1] }
              });
            });
            continue;
          }
          contents.push({
            role,
            parts: [
              ...(m.content ? [{ text: m.content }] : []),
              ...(m.attachments || []).map((a: any) => ({
                inlineData: {
                  mimeType: a.type,
                  data: a.url.split(',')[1]
                }
              }))
            ]
          });
          lastRole = role;
        }
        
        // Add the new user message
        if (lastRole === 'user') {
          const lastMsg = contents[contents.length - 1];
          if (text) lastMsg.parts.push({ text: text });
          currentAttachments.forEach(a => {
            lastMsg.parts.push({
              inlineData: {
                mimeType: a.file.type,
                data: a.url.split(',')[1]
              }
            });
          });
        } else {
          contents.push({
            role: 'user',
            parts: [
              { text: text || "Hello" },
              ...currentAttachments.map(a => ({
                inlineData: {
                  mimeType: a.file.type,
                  data: a.url.split(',')[1]
                }
              }))
            ]
          });
        }
        
        // Final validation: ensure no empty parts and at least one message
        if (contents.length === 0) {
          contents.push({
            role: 'user',
            parts: [{ text: text || "Hello" }]
          });
        }

        contents.forEach(c => {
          if (c.parts.length === 0) c.parts.push({ text: "..." });
        });

        console.log(`[Gemini] Contents built with ${contents.length} messages`);

        let responseStream;
        const isPro = modelName.includes('pro');
        const config = {
          systemInstruction: systemInstructionOverride,
          temperature: isPro ? 0.7 : 0.9,
          maxOutputTokens: isPro ? 8192 : 4096,
        };

        try {
          console.log(`[Gemini] Calling generateContentStream for model: ${modelName}`);
          const requestParams: any = {
            model: modelName,
            contents: contents,
            tools: [{ googleSearch: {} }],
            config: {
              systemInstruction: systemInstructionOverride,
              temperature: isPro ? 0.7 : 0.9,
              maxOutputTokens: isPro ? 8192 : 4096,
            },
            toolConfig: { includeServerSideToolInvocations: true }
          };

          responseStream = await ai.models.generateContentStream(requestParams);
        } catch (toolError) {
          console.warn("[Gemini] Failed with tools, retrying without tools...", toolError);
          const fallbackParams: any = {
            model: modelName,
            contents: contents,
            config: {
              systemInstruction: systemInstructionOverride,
              temperature: isPro ? 0.7 : 0.9,
              maxOutputTokens: isPro ? 8192 : 4096,
            }
          };
          responseStream = await ai.models.generateContentStream(fallbackParams);
        }

        let fullContent = "";
        let groundingMetadata = null;

        for await (const chunk of responseStream) {
          if (abortControllerRef.current?.signal.aborted) break;
          
          const textChunk = chunk.text || "";
          fullContent += textChunk;
          
          if (chunk.candidates?.[0]?.groundingMetadata) {
            groundingMetadata = chunk.candidates[0].groundingMetadata;
            setIsSearching(true);
          }

          setMessages(prev => prev.map(msg => 
            msg.id === tempAiMsgId ? { 
              ...msg, 
              content: fullContent,
              groundingMetadata: groundingMetadata || msg.groundingMetadata
            } : msg
          ));
        }

        setIsSearching(false);
        return { content: fullContent, groundingMetadata };
      } catch (error: any) {
        console.error("Gemini Frontend Error:", error);
        setIsSearching(false);
        throw error;
      }
    } 
    
    // 2. Stability Engine (Backend Proxy)
    if (engineId === 'stability') {
      try {
        const response = await fetch('/api/ai/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('aura-token')}`
          },
          signal: abortControllerRef.current?.signal,
          body: JSON.stringify({
            engine: engineId,
            model: modelName,
            messages: [
              ...messages.map(m => ({ 
                role: m.role, 
                content: m.content,
                attachments: m.attachments 
              })), 
              { 
                role: 'user', 
                content: text,
                attachments: currentAttachments.map(a => ({ url: a.url, type: a.file.type, name: a.file.name }))
              }
            ],
            systemInstruction: systemInstructionOverride,
            plan: plan
          })
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || `API Error: ${response.statusText}`);
        }

        const data = await response.json();
        const fullContent = data.content || "";
        
        if (!fullContent && !data.image) {
          throw new Error("Empty response from AI");
        }

        // Simulate streaming for non-streaming backend responses
        let currentText = "";
        const words = fullContent.split(' ');
        for (let i = 0; i < words.length; i++) {
          if (abortControllerRef.current?.signal.aborted) break;
          currentText += (i === 0 ? "" : " ") + words[i];
          setMessages(prev => prev.map(msg => 
            msg.id === tempAiMsgId ? { 
              ...msg, 
              content: currentText,
              attachments: data.image ? [{ url: `data:image/png;base64,${data.image}`, type: 'image/png', name: 'Aura AI Image' }] : msg.attachments,
              groundingMetadata: data.groundingMetadata
            } : msg
          ));
          await new Promise(r => setTimeout(r, 20));
        }
        
        return { content: fullContent, groundingMetadata: data.groundingMetadata };
      } catch (error: any) {
        console.error(`Backend Proxy Error (${engineId}):`, error);
        throw error;
      }
    }
  };

      const enginesToTry = [
        { id: 'gemini', model: 'gemini-3-flash-preview' },
        { id: 'gemini', model: 'gemini-3.1-pro-preview' },
        { id: 'gemini', model: 'gemini-3.1-flash-lite-preview' },
        { id: 'gemini', model: 'gemini-flash-latest' }
      ];

      // If a specific model is selected (not multi), try it first, then fallback to others
      let initialEngine = 'gemini';
      let initialModel = 'gemini-3-flash-preview';

      if (modelToUse.startsWith('gemini-')) {
        initialEngine = 'gemini';
        initialModel = modelToUse;
      } else if (modelToUse.startsWith('aura-')) {
        // Map aura names to engines
        if (modelToUse === 'aura-multi') {
          initialEngine = 'gemini';
          initialModel = 'gemini-3-flash-preview';
        } else if (modelToUse === 'aura-vision') {
          initialEngine = 'gemini';
          initialModel = 'gemini-3.1-flash-image-preview';
        } else if (modelToUse === 'aura-1.2l') {
          initialEngine = 'gemini';
          initialModel = 'gemini-3-flash-preview';
        } else if (modelToUse === 'aura-1.3l') {
          initialEngine = 'gemini';
          initialModel = 'gemini-3-flash-preview';
        } else if (modelToUse === 'aura-1.4l') {
          initialEngine = 'gemini';
          initialModel = 'gemini-3-flash-preview';
        } else if (modelToUse === 'aura-1.5l') {
          initialEngine = 'gemini';
          initialModel = 'gemini-3.1-flash-live-preview';
        } else if (modelToUse === 'aura-1.6l') {
          initialEngine = 'gemini';
          initialModel = 'gemini-2.5-flash-preview-tts';
        } else if (modelToUse === 'aura-1.8l') {
          initialEngine = 'gemini';
          initialModel = 'gemini-3.1-pro-preview';
        } else if (modelToUse === 'aura-speed') {
          initialEngine = 'gemini';
          initialModel = 'gemini-3-flash-preview';
        } else if (modelToUse === 'aura-pro') {
          initialEngine = 'gemini';
          initialModel = 'gemini-3.1-pro-preview';
        } else if (modelToUse === 'aura-stability') {
          initialEngine = 'gemini';
          initialModel = 'gemini-3.1-flash-image-preview';
        } else {
          initialEngine = 'gemini';
          initialModel = 'gemini-3-flash-preview';
        }
      }

      // Reorder engines to try the initial one first, then follow the user's preferred order
      const finalEnginesToTry = [
        { id: initialEngine, model: initialModel },
        ...enginesToTry.filter(e => e.id !== initialEngine || e.model !== initialModel)
      ];

      let finalContent = "";
      let finalGroundingMetadata = null;
      let success = false;

      for (const engine of finalEnginesToTry) {
        try {
          console.log(`Trying engine in loop: ${engine.id} (${engine.model})`);
          const result = await tryEngine(engine.id, engine.model);
          if (result && result.content) {
            finalContent = result.content;
            finalGroundingMetadata = result.groundingMetadata;
            console.log(`Engine ${engine.id} succeeded`);
            success = true;
            break;
          }
        } catch (error: any) {
          console.error(`Engine ${engine.id} failed, trying next...`, error);
          
          // Check for API key invalid error
          if (error.message && error.message.includes('API_KEY_INVALID')) {
            window.dispatchEvent(new CustomEvent('show-toast', { detail: { message: 'Your API key is invalid. Please check your settings.', type: 'error' } }));
          }
          
          // Clear the partial content if it failed mid-stream
          setMessages(prev => prev.map(msg => msg.id === tempAiMsgId ? { ...msg, content: '' } : msg));
        }
      }

      if (!success) {
        setMessages(prev => prev.map(msg => 
          msg.id === tempAiMsgId ? { ...msg, content: "Aura is currently unable to reach the AI service. Please check your API key configuration in Settings." } : msg
        ));
      } else {
        // Check for image generation trigger
        if (finalContent.includes('[GENERATE_IMAGE:')) {
          const match = finalContent.match(/\[GENERATE_IMAGE:\s*(.*?)\]/);
          if (match && match[1]) {
            handleGenerateImage(match[1]);
          }
        }

        // Save to backend
        if (currentChatId && user) {
          const aiMsg = {
            id: tempAiMsgId,
            role: 'assistant' as const,
            content: finalContent,
            groundingMetadata: finalGroundingMetadata,
            createdAt: new Date(),
            model: 'Aura GPT'
          };
          await saveChatToBackend(currentChatId, "Aura Response", [...messages, tempUserMsg, aiMsg]);
        }
      }

      setIsStreaming(false);
      setIsLoading(false);
      return;

    } catch (error: any) {
      if (error instanceof Error && error.name === 'AbortError') {
        console.log('Generation aborted');
      } else {
        console.error("Error sending message:", error);
        
        let errorMsg = "A technical issue occurred. Please check your connection and try again.";
        
        if (error?.message?.includes('429') || error?.message?.includes('RESOURCE_EXHAUSTED')) {
          errorMsg = "Aura limit reached. Please try again later or check your API key. Suggestion: Try again in a few minutes.";
        } else if (error?.message?.toLowerCase().includes('permission denied') || error?.message?.toLowerCase().includes('403')) {
          errorMsg = "Aura Pro requires a paid API key or permission. Suggestion: Select your API key from settings or try Aura Flash.";
        } else if (error?.message?.includes('fetch') || error?.message?.includes('network')) {
          errorMsg = "Network error. Please check your internet connection and try again. Suggestion: Try again once your connection is stable.";
        } else {
          errorMsg = "A technical issue occurred. Suggestion: Try again or refresh the page.";
        }
        
        setGenerationError(errorMsg);
      }
    } finally {
      setIsLoading(false);
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  };

  const handleRegenerate = async () => {
    setGenerationError(null);
    const lastUserMsg = [...messages].reverse().find(m => m.role === 'user');
    if (lastUserMsg) {
      // Remove last AI message if it exists after the last user message
      const lastMsg = messages[messages.length - 1];
      if (lastMsg.role === 'assistant') {
        setMessages(prev => prev.slice(0, -1));
      }
      handleSendMessage(lastUserMsg.content, lastUserMsg.attachments?.map(a => ({ file: { name: a.name, type: a.type }, url: a.url })));
    }
  };

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleCameraClick = () => {
    cameraInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, isCamera: boolean = false) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const url = event.target?.result as string;
        setAttachments(prev => [...prev, { file, url }]);
      };
      reader.readAsDataURL(file);
    });
    
    // Reset input value to allow selecting same file again
    e.target.value = '';
  };

  const parseSuggestions = (content: string) => {
    const suggestionsMatch = content.match(/Suggestions:\s*([\s\S]*?)$/i);
    if (!suggestionsMatch) return [];
    
    const listItems = suggestionsMatch[1].split('\n')
      .map(item => item.trim().replace(/^[*•-]\s*/, ''))
      .filter(item => item.length > 0 && item.length < 100);
      
    return listItems.slice(0, 3);
  };

  return (
    <div className={`flex-1 flex flex-col min-h-0 transition-colors duration-300 ${themeClasses.card} border-none rounded-none shadow-none`}>
      {/* API Key Warning Banner */}
      {!isApiKeySelected && (plan === 'pro' || plan === 'upg') && (
        <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 flex items-center justify-between text-amber-500 text-sm">
          <div className="flex items-center gap-2">
            <AlertCircle size={16} />
            <span>To use Pro models and Video generation, you must select a paid API key.</span>
          </div>
          <button 
            onClick={handleSelectApiKey}
            className="px-3 py-1 bg-amber-500 text-white rounded-md hover:bg-amber-600 transition-colors font-medium"
          >
            Select API Key
          </button>
        </div>
      )}
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        multiple
        onChange={(e) => handleFileChange(e)} 
      />
      <input 
        type="file" 
        ref={cameraInputRef} 
        accept="image/*" 
        capture="environment" 
        className="hidden" 
        onChange={(e) => handleFileChange(e, true)} 
      />
      <div 
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className={`flex-1 p-5 md:p-8 overflow-y-auto space-y-8 no-scrollbar relative ${
        theme === 'light' ? 'bg-slate-100/30' : 
        theme === 'dark' ? 'bg-dark-bg' : ''
      }`}>
        {messages.length === 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto w-full py-8 md:py-12"
          >
            <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-4 text-gradient-animated">
              {user ? `Hi ${userName}` : 'Welcome to Aura GPT'}<br />
            </h1>
            <div className="h-4"></div>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className={`${theme === 'light' ? 'text-slate-500' : 'text-slate-400'} text-xl md:text-2xl font-medium mb-4`}
            >
              {user ? 'Where should we begin?' : 'The world\'s most advanced AI developed by Saim Farooq.'}
            </motion.p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className={`${theme === 'neon' ? 'text-neon-cyan/60' : 'text-primary/60'} text-sm font-bold uppercase tracking-widest mb-12`}
            >
              Fully optimized & ready for real-time replies using Google's most advanced engines.
            </motion.p>
            
            {!user && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className={`p-8 rounded-3xl border shadow-2xl backdrop-blur-xl mb-12 ${
                  theme === 'light' ? 'bg-white/90 border-slate-200' : 
                  theme === 'neon' ? 'bg-black/90 border-neon-cyan/50' : 
                  'bg-dark-surface/90 border-white/10'
                }`}
              >
                <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                  <div className="flex items-center gap-6">
                    <div className={`size-16 rounded-2xl flex items-center justify-center shadow-lg ${
                      theme === 'neon' ? 'bg-neon-cyan/20 text-neon-cyan' : 'bg-primary/20 text-primary'
                    }`}>
                      <Sparkles size={32} />
                    </div>
                    <div>
                      <h3 className="font-black text-2xl mb-1">Unlock Full Potential</h3>
                      <p className="text-sm opacity-70 max-w-xs">
                        Login to save your chats, access advanced models, and get 4 messages per conversation for free!
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4 w-full md:w-auto">
                    <button 
                      onClick={() => window.dispatchEvent(new CustomEvent('open-login-modal', { detail: { view: 'login' } }))}
                      className={`flex-1 md:flex-none px-8 py-3.5 rounded-xl font-bold transition-all ${
                        theme === 'neon' ? 'border border-neon-cyan text-neon-cyan hover:bg-neon-cyan/10' : 'bg-white/10 hover:bg-white/20'
                      }`}
                    >
                      Login
                    </button>
                    <button 
                      onClick={() => window.dispatchEvent(new CustomEvent('open-login-modal', { detail: { view: 'signup' } }))}
                      className="flex-1 md:flex-none px-8 py-3.5 rounded-xl font-bold bg-primary text-white shadow-lg shadow-primary/20 hover:scale-105 transition-all"
                    >
                      Sign Up
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {models.slice(0, 4).map((item, i) => (
                <div 
                  key={i} 
                  onClick={() => setSelectedModel(item.id)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer hover:scale-[1.02] relative group ${
                    selectedModel === item.id 
                      ? (theme === 'neon' ? 'border-neon-cyan bg-neon-cyan/10' : 'border-primary bg-primary/5 shadow-md')
                      : (theme === 'dark' ? 'bg-dark-surface border-dark-border hover:bg-neutral-800' : 
                         theme === 'neon' ? 'bg-black border-neon-cyan/20 hover:border-neon-cyan/50 text-neon-cyan' : 
                         'bg-white border-slate-300 hover:border-primary/30 shadow-sm')
                  }`}
                >
                  {selectedModel === item.id && (
                    <div className={`absolute top-3 right-3 p-1 rounded-full ${theme === 'neon' ? 'bg-neon-cyan text-black' : 'bg-primary text-white'}`}>
                      <Check size={10} strokeWidth={4} />
                    </div>
                  )}
                  <div className="flex items-center gap-3 mb-1">
                    {item.icon}
                    <h4 className="font-bold text-sm">{item.name}</h4>
                  </div>
                  <p className={`text-xs opacity-60`}>{item.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {messages.map((msg, idx) => (
          <div key={msg.id} className={`flex gap-4 items-start group ${msg.role === 'user' ? 'ml-auto flex-row-reverse max-w-[90%]' : 'max-w-[95%]'}`}>
            <div className={`size-9 rounded-full flex-shrink-0 flex items-center justify-center shadow-sm border overflow-hidden ${
              msg.role === 'assistant' 
                ? (theme === 'neon' ? 'bg-neon-cyan text-black shadow-neon-cyan/20' : 'liquid-gradient text-white')
                : (theme === 'dark' ? 'bg-dark-surface border-dark-border' : theme === 'neon' ? 'bg-black border-neon-cyan/20' : 'bg-white border-slate-300')
            }`}>
              {msg.role === 'assistant' ? (
                <AuraLogo size={18} />
              ) : (
                user?.photoURL ? (
                  <img src={user.photoURL} alt={userName} className="size-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <UserIcon size={18} className={theme === 'neon' ? 'text-neon-cyan' : 'text-slate-500'} />
                )
              )}
            </div>
            <div className={`flex flex-col gap-1 ${msg.role === 'user' ? 'items-end' : 'items-start flex-1 min-w-0'}`}>
              <div className={`p-5 md:p-6 rounded-3xl relative ${
                msg.role === 'assistant'
                  ? `rounded-tl-none border-none bg-transparent`
                  : `w-fit shadow-sm border ${theme === 'dark' ? 'bg-dark-surface border-dark-border text-white' : theme === 'neon' ? 'bg-black border-neon-cyan/20 text-neon-cyan' : 'bg-white border-slate-300 text-slate-800'} rounded-tr-none`
              }`}>
                <div className={`text-sm md:text-base leading-relaxed markdown-body ${themeClasses.text}`}>
                  {msg.audioUrl && (
                    <div className={`mt-4 p-4 rounded-2xl border flex items-center gap-4 ${theme === 'neon' ? 'bg-neon-cyan/5 border-neon-cyan/20' : 'bg-white/5 border-white/10'}`}>
                      <button 
                        onClick={() => {
                          if (playingMessageId === msg.id) {
                            audioRef.current?.pause();
                            setPlayingMessageId(null);
                          } else {
                            const audio = new Audio(msg.audioUrl);
                            audioRef.current = audio;
                            setPlayingMessageId(msg.id);
                            audio.play();
                            audio.onended = () => setPlayingMessageId(null);
                            audio.ontimeupdate = () => {
                              setAudioProgress((audio.currentTime / audio.duration) * 100);
                            };
                          }
                        }}
                        className={`size-12 rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-110 ${
                          theme === 'neon' ? 'bg-neon-cyan text-black' : 'bg-primary text-white'
                        }`}
                      >
                        {playingMessageId === msg.id ? <Pause size={24} /> : <Play size={24} className="ml-1" />}
                      </button>
                      <div className="flex-1">
                        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden mb-2">
                          <motion.div 
                            className={`h-full ${theme === 'neon' ? 'bg-neon-cyan' : 'bg-primary'}`}
                            initial={{ width: 0 }}
                            animate={{ width: playingMessageId === msg.id ? `${audioProgress}%` : 0 }}
                            transition={{ duration: 0.1 }}
                          />
                        </div>
                        <div className="flex justify-between items-center">
                          <p className="text-[10px] font-black uppercase tracking-widest opacity-50">Voice Message</p>
                          <p className="text-[10px] font-mono opacity-50">Aura Audio</p>
                        </div>
                      </div>
                    </div>
                  )}
                  <ReactMarkdown>
                    {msg.content.replace(/Suggestions:\s*([\s\S]*?)$/i, '').replace(/\[GENERATE_IMAGE:.*?\]/g, '')}
                  </ReactMarkdown>

                  {msg.groundingMetadata?.groundingChunks && (
                    <div className="mt-4 pt-4 border-t border-white/5">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-[10px] font-black uppercase tracking-widest opacity-50">Sources:</p>
                        <div className="flex items-center gap-1 opacity-50">
                          <Globe size={10} />
                          <span className="text-[8px] font-black uppercase tracking-widest">Powered by Aura GPT</span>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {msg.groundingMetadata.groundingChunks.map((chunk: any, i: number) => (
                          chunk.web && (
                            <a 
                              key={i}
                              href={chunk.web.uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`text-[10px] px-2 py-1 rounded-md border flex items-center gap-1.5 transition-all hover:scale-105 ${
                                theme === 'neon' 
                                  ? 'border-neon-cyan/30 bg-neon-cyan/5 text-neon-cyan hover:bg-neon-cyan/20' 
                                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              <Globe size={10} />
                              {chunk.web.title || 'Source'}
                            </a>
                          )
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {msg.role === 'assistant' && !msg.isStreaming && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {parseSuggestions(msg.content).map((suggestion, i) => (
                        <button
                          key={i}
                          onClick={() => {
                            handleSendMessage(suggestion);
                          }}
                          className={`text-xs px-3 py-1.5 rounded-2xl shadow-sm border transition-all hover:scale-105 active:scale-95 ${
                            theme === 'neon' 
                              ? 'border-neon-cyan/50 bg-black text-neon-cyan' 
                              : 'border-primary/20 bg-white text-slate-700'
                          }`}
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                  
                  {playingMessageId === msg.id && (
                    <div className={`mt-4 p-4 rounded-2xl backdrop-blur-md border ${theme === 'neon' ? 'bg-neon-cyan/5 border-neon-cyan/20' : 'bg-black/10 border-white/5'}`}>
                      <div className="flex items-center gap-4 mb-3">
                        <div className={`size-10 rounded-xl flex items-center justify-center shadow-lg ${theme === 'neon' ? 'bg-neon-cyan/20 text-neon-cyan' : 'bg-primary/20 text-primary'}`}>
                          <AudioLines size={18} className="animate-pulse" />
                        </div>
                        <div className="flex-1">
                          <div className="h-2 bg-white/10 rounded-full overflow-hidden mb-1">
                            <motion.div 
                              className={`h-full ${theme === 'neon' ? 'bg-neon-cyan' : 'bg-primary'}`}
                              initial={{ width: 0 }}
                              animate={{ width: `${audioProgress}%` }}
                              transition={{ duration: 0.1 }}
                            />
                          </div>
                          <div className="flex justify-between items-center">
                            <p className="text-[10px] font-black uppercase tracking-widest opacity-50">Aura Voice</p>
                            <p className="text-[10px] font-mono opacity-50">{Math.round(audioProgress)}%</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  {msg.attachments && msg.attachments.length > 0 && (
                    <div className={`mt-4 grid gap-3 ${msg.attachments.length === 1 ? 'grid-cols-1' : 'grid-cols-2 md:grid-cols-3'}`}>
                      {msg.attachments.map((att: any, i: number) => (
                        <div key={i} className="relative group">
                          {att.type.startsWith('image/') ? (
                            <div className="relative group/img overflow-hidden rounded-2xl border border-white/10 shadow-2xl bg-black/20">
                              <img 
                                src={att.url} 
                                alt={att.name} 
                                className="w-full h-auto max-h-[500px] object-contain hover:scale-[1.02] transition-transform duration-500 cursor-pointer"
                                referrerPolicy="no-referrer"
                                onClick={() => window.open(att.url, '_blank')}
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover/img:opacity-100 transition-opacity flex items-end p-4">
                                <p className="text-[10px] font-bold text-white truncate flex-1">{att.name}</p>
                                <div className="flex gap-2">
                                  <button 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      const link = document.createElement('a');
                                      link.href = att.url;
                                      link.download = att.name;
                                      link.click();
                                    }}
                                    className="p-2 bg-white/20 backdrop-blur-md text-white rounded-xl hover:bg-white/40 transition-colors"
                                    title="Download"
                                  >
                                    <Download size={14} />
                                  </button>
                                  <button 
                                    onClick={async (e) => {
                                      e.stopPropagation();
                                      try {
                                        const response = await fetch(att.url);
                                        const blob = await response.blob();
                                        await navigator.clipboard.write([
                                          new ClipboardItem({ [blob.type]: blob })
                                        ]);
                                        window.dispatchEvent(new CustomEvent('show-toast', { detail: { message: 'Image copied!', type: 'success' } }));
                                      } catch (err) {
                                        window.dispatchEvent(new CustomEvent('show-toast', { detail: { message: 'Failed to copy', type: 'error' } }));
                                      }
                                    }}
                                    className="p-2 bg-white/20 backdrop-blur-md text-white rounded-xl hover:bg-white/40 transition-colors"
                                    title="Copy Image"
                                  >
                                    <Copy size={14} />
                                  </button>
                                  <button 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      window.open(att.url, '_blank');
                                    }}
                                    className="p-2 bg-white/20 backdrop-blur-md text-white rounded-xl hover:bg-white/40 transition-colors"
                                    title="Open"
                                  >
                                    <Plus size={14} className="rotate-45" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className={`p-4 rounded-2xl border flex items-center gap-4 group/file transition-all hover:scale-[1.02] ${theme === 'neon' ? 'bg-neon-cyan/5 border-neon-cyan/20' : 'bg-white/5 border-white/10'}`}>
                              <div className={`size-12 rounded-xl flex items-center justify-center ${theme === 'neon' ? 'bg-neon-cyan/10 text-neon-cyan shadow-[0_0_15px_rgba(0,255,255,0.2)]' : 'bg-white/10 text-slate-400'}`}>
                                <FileIcon size={24} />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-bold truncate">{att.name}</p>
                                <p className="text-[10px] opacity-50 uppercase tracking-widest">Asset</p>
                              </div>
                              <div className="flex gap-2 opacity-0 group-hover/file:opacity-100 transition-opacity">
                                <button 
                                  onClick={() => {
                                    const link = document.createElement('a');
                                    link.href = att.url;
                                    link.download = att.name;
                                    link.click();
                                  }}
                                  className={`p-2.5 rounded-xl ${theme === 'neon' ? 'bg-neon-cyan/20 text-neon-cyan' : 'bg-white/10 text-slate-400'}`}
                                  title="Download"
                                >
                                  <Download size={16} />
                                </button>
                                <button 
                                  onClick={() => window.open(att.url, '_blank')}
                                  className={`p-2.5 rounded-xl ${theme === 'neon' ? 'bg-neon-cyan/20 text-neon-cyan' : 'bg-white/10 text-slate-400'}`}
                                  title="Open"
                                >
                                  <Plus size={16} className="rotate-45" />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  {msg.videoUrl && (
                    <div className="mt-4">
                      <video src={msg.videoUrl || undefined} controls className="w-full rounded-2xl shadow-lg" />
                    </div>
                  )}
                </div>
                {msg.groundingMetadata?.groundingChunks && (
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <p className="text-[10px] font-bold uppercase tracking-wider opacity-50 mb-2">Sources & Places</p>
                    <div className="flex flex-wrap gap-2">
                      {msg.groundingMetadata.groundingChunks.map((chunk: any, i: number) => (
                        <React.Fragment key={i}>
                          {chunk.web && (
                            <a 
                              href={chunk.web.uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`text-[10px] px-2 py-1 rounded-md border transition-all flex items-center gap-1.5 ${
                                theme === 'neon' 
                                  ? 'border-neon-cyan/30 bg-neon-cyan/5 text-neon-cyan hover:bg-neon-cyan/20' 
                                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              <Globe size={10} />
                              <span className="truncate max-w-[150px]">{chunk.web.title || 'Source'}</span>
                            </a>
                          )}
                          {chunk.maps && (
                            <div className="flex flex-col gap-2 w-full">
                              <a 
                                href={chunk.maps.uri}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`text-[10px] px-3 py-2 rounded-xl border transition-all flex items-center gap-2 w-fit ${
                                  theme === 'neon' 
                                    ? 'border-neon-cyan/30 bg-neon-cyan/5 text-neon-cyan hover:bg-neon-cyan/20' 
                                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                                }`}
                              >
                                <Map size={12} />
                                <span className="font-bold">{chunk.maps.title || 'View on Google Maps'}</span>
                              </a>
                              {chunk.maps.placeAnswerSources?.reviewSnippets?.map((snippet: any, j: number) => (
                                <div key={j} className={`text-[10px] p-2 rounded-lg italic opacity-70 border-l-2 ${
                                  theme === 'neon' ? 'border-neon-cyan/30 bg-white/5' : 'border-slate-300 bg-slate-50'
                                }`}>
                                  "{snippet.text}"
                                </div>
                              ))}
                            </div>
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              {/* Message Actions */}
              <div className={`flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'user' ? (
                  <>
                    <button 
                      onClick={() => handleCopy(msg.content, msg.id)}
                      className={`p-1.5 rounded-lg transition-colors ${theme === 'light' ? 'hover:bg-slate-200 text-slate-500' : 'hover:bg-dark-surface text-slate-400'}`}
                    >
                      {copiedId === msg.id ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                    </button>
                    <button 
                      onClick={() => handleDeleteMessage(msg.id)}
                      className={`p-1.5 rounded-lg transition-colors hover:bg-red-500/10 text-slate-500 hover:text-red-500`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </>
                ) : (
                  <>
                    <Tooltip content="Listen" theme={theme}>
                      <button 
                        onClick={() => handleSpeak(msg.content, msg.id)}
                        className={`p-1.5 rounded-lg transition-colors ${theme === 'light' ? 'hover:bg-slate-200 text-slate-500' : 'hover:bg-dark-surface text-slate-400'}`}
                      >
                        {isSpeaking === msg.id ? <Pause size={14} className={theme === 'neon' ? 'text-neon-cyan' : 'text-amber-500'} /> : <Play size={14} />}
                      </button>
                    </Tooltip>
                    <Tooltip content="Copy" theme={theme}>
                      <button 
                        onClick={() => handleCopy(msg.content, msg.id)}
                        className={`p-1.5 rounded-lg transition-colors ${theme === 'light' ? 'hover:bg-slate-200 text-slate-500' : 'hover:bg-dark-surface text-slate-400'}`}
                      >
                        {copiedId === msg.id ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                      </button>
                    </Tooltip>
                    <Tooltip content="Delete" theme={theme}>
                      <button 
                        onClick={() => handleDeleteMessage(msg.id)}
                        className={`p-1.5 rounded-lg transition-colors ${theme === 'neon' ? 'hover:bg-neon-cyan/10 text-slate-500 hover:text-neon-cyan' : 'hover:bg-amber-500/10 text-slate-500 hover:text-amber-500'}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </Tooltip>
                    <Tooltip content="Good response" theme={theme}>
                      <button className={`p-1.5 rounded-lg transition-colors ${theme === 'light' ? 'hover:bg-slate-200 text-slate-500' : 'hover:bg-dark-surface text-slate-400'}`}>
                        <ThumbsUp size={14} />
                      </button>
                    </Tooltip>
                    <Tooltip content="Bad response" theme={theme}>
                      <button className={`p-1.5 rounded-lg transition-colors ${theme === 'light' ? 'hover:bg-slate-200 text-slate-500' : 'hover:bg-dark-surface text-slate-400'}`}>
                        <ThumbsDown size={14} />
                      </button>
                    </Tooltip>
                    {idx === messages.length - 1 && (
                      <Tooltip content="Regenerate" theme={theme}>
                        <button 
                          onClick={handleRegenerate}
                          className={`p-1.5 rounded-lg transition-all ${theme === 'light' ? 'hover:bg-slate-200 text-slate-500' : 'hover:bg-dark-surface text-slate-400'} hover:rotate-180 duration-500`}
                        >
                          <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
                        </button>
                      </Tooltip>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
        
        {generationError && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex flex-col items-center gap-3 p-6 rounded-2xl border max-w-2xl mx-auto my-4 text-center ${
              theme === 'neon' ? 'bg-amber-500/5 border-amber-500/20' : 'bg-amber-50 border-amber-100'
            }`}
          >
            <div className={`size-12 rounded-full flex items-center justify-center ${theme === 'neon' ? 'bg-amber-500/20 text-amber-500' : 'bg-amber-100 text-amber-600'}`}>
              <AlertCircle size={24} />
            </div>
            <div className="space-y-1">
              <p className={`font-bold ${theme === 'neon' ? 'text-amber-500' : 'text-amber-900'}`}>Aura Engine Notice</p>
              <p className={`text-sm ${theme === 'neon' ? 'text-amber-500/70' : 'text-amber-700'}`}>{generationError}</p>
            </div>
            <button 
              onClick={handleRegenerate}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold transition-all shadow-lg ${
                theme === 'neon' 
                  ? 'bg-amber-500 text-white hover:bg-amber-600 shadow-amber-500/20' 
                  : 'bg-amber-600 text-white hover:bg-amber-700 shadow-amber-600/20'
              }`}
            >
              <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
              Regenerate Response
            </button>
          </motion.div>
        )}

        {isLoading && (
          <div className="flex gap-4 items-start max-w-[90%]">
            <div className={`size-9 rounded-full flex-shrink-0 flex items-center justify-center relative ${
              theme === 'neon' ? 'text-neon-cyan' : 'text-primary'
            }`}>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="relative z-10"
              >
                <Sparkles size={20} />
              </motion.div>
            </div>
            <div className="flex flex-col gap-1 py-2">
              <span className="text-xs font-bold opacity-50 animate-pulse italic">
                {isSearching ? <span className="animate-pulse">Searching Google...</span> : 'Thinking...'}
              </span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />

        <AnimatePresence>
          {showScrollButton && (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              onClick={() => scrollToBottom(true)}
              className={`fixed bottom-32 left-1/2 -translate-x-1/2 z-50 size-10 rounded-full flex items-center justify-center shadow-2xl border transition-all ${
                theme === 'neon' 
                  ? 'bg-black border-neon-cyan text-neon-cyan shadow-neon-cyan/20' 
                  : 'bg-white border-slate-200 text-primary shadow-primary/20'
              }`}
            >
              <ArrowDown size={20} />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <div className={`p-4 md:p-6 shrink-0 sticky bottom-0 z-20 ${
        theme === 'dark' ? 'bg-dark-bg' : 
        theme === 'neon' ? 'bg-black/80 backdrop-blur-xl' : 
        'bg-background-light/80 backdrop-blur-xl'
      }`}>
        <AnimatePresence>
          {((!user && guestMessageCount >= GUEST_LIMIT) || (user && plan === 'free' && chatMessageCount >= loggedInLimit)) && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="max-w-4xl mx-auto mb-4"
            >
              <div className={`p-6 rounded-3xl border shadow-2xl backdrop-blur-xl flex flex-col md:flex-row items-center justify-between gap-6 ${
                theme === 'light' ? 'bg-white/90 border-slate-200' : 
                theme === 'neon' ? 'bg-black/90 border-neon-cyan/50' : 
                'bg-dark-surface/90 border-white/10'
              }`}>
                <div className="flex items-center gap-4">
                  <div className="size-12 rounded-2xl bg-primary/20 flex items-center justify-center text-primary">
                    <Sparkles size={24} />
                  </div>
                  <div>
                    <h3 className="font-black text-lg">Limit Reached</h3>
                    <p className="text-sm opacity-70">
                      {!user 
                        ? `You've used your ${GUEST_LIMIT} free guest messages. Login to get more messages per chat!` 
                        : `You've used your ${loggedInLimit} messages for this chat. Upgrade for unlimited access!`}
                    </p>
                  </div>
                </div>
                <div className="flex gap-3 w-full md:w-auto">
                  {!user ? (
                    <>
                      <button 
                        onClick={() => window.dispatchEvent(new CustomEvent('open-login-modal', { detail: { view: 'login' } }))}
                        className={`flex-1 md:flex-none px-6 py-2.5 rounded-xl font-bold transition-all ${
                          theme === 'neon' ? 'border border-neon-cyan text-neon-cyan hover:bg-neon-cyan/10' : 'bg-white/10 hover:bg-white/20'
                        }`}
                      >
                        Login
                      </button>
                      <button 
                        onClick={() => window.dispatchEvent(new CustomEvent('open-login-modal', { detail: { view: 'signup' } }))}
                        className="flex-1 md:flex-none px-6 py-2.5 rounded-xl font-bold bg-primary text-white shadow-lg shadow-primary/20 hover:scale-105 transition-all"
                      >
                        Sign Up
                      </button>
                    </>
                  ) : (
                    <button 
                      onClick={() => window.dispatchEvent(new CustomEvent('open-upgrade-modal'))}
                      className="flex-1 md:flex-none px-6 py-2.5 rounded-xl font-bold bg-primary text-white shadow-lg shadow-primary/20 hover:scale-105 transition-all"
                    >
                      Upgrade Now
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative flex flex-col gap-3 max-w-4xl mx-auto w-full">
          <AnimatePresence>
            {micError && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 flex items-center gap-4 shadow-lg"
              >
                <div className="size-8 rounded-full bg-amber-500 flex items-center justify-center shrink-0 shadow-lg shadow-amber-500/20">
                  <AudioLines size={14} className="text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-bold text-amber-500">Microphone Access Restricted</p>
                  <p className="text-[10px] text-amber-500/80 leading-tight mb-2">
                    Browser security might be blocking microphone access in this preview. 
                    Try opening the app in a new tab for full hardware access.
                  </p>
                  <button 
                    onClick={() => window.open(window.location.href, '_blank')}
                    className="text-[10px] bg-amber-500 text-white px-3 py-1 rounded-lg font-bold hover:bg-amber-600 transition-colors shadow-lg shadow-amber-500/20"
                  >
                    Launch in New Tab
                  </button>
                </div>
                <button onClick={() => setMicError(null)} className="p-1 text-amber-500 hover:bg-amber-500/10 rounded-lg transition-colors">
                  <Plus size={16} className="rotate-45" />
                </button>
              </motion.div>
            )}
            {isRecording && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="flex items-center justify-center gap-1.5 h-10 bg-primary/5 rounded-2xl border border-primary/10"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
                  <motion.div
                    key={i}
                    animate={{ height: [6, 24, 6] }}
                    transition={{ repeat: Infinity, duration: 0.5, delay: i * 0.05 }}
                    className={`w-1.5 rounded-full ${theme === 'neon' ? 'bg-neon-cyan' : 'bg-primary'}`}
                  />
                ))}
                <span className={`text-[11px] font-black uppercase tracking-[0.2em] ml-4 ${theme === 'neon' ? 'text-neon-cyan' : 'text-primary'}`}>
                  {voiceMode === 'direct' ? 'Direct Recording...' : 'Transcribing Voice...'}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          <div 
            className={`relative flex items-center gap-2 md:gap-3 p-1.5 md:p-2 rounded-2xl border transition-all shadow-xl group/input ${themeClasses.input} ${
            theme === 'neon' ? 'focus-within:border-neon-cyan focus-within:shadow-neon-cyan/10' : 'focus-within:border-primary focus-within:shadow-primary/5'
          }`}>
            <AnimatePresence>
              {isPlusMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  className={`absolute bottom-full left-0 mb-4 w-64 p-2 rounded-2xl border shadow-2xl z-50 ${
                    theme === 'dark' ? 'bg-dark-surface border-dark-border' : 
                    theme === 'neon' ? 'bg-black border-neon-cyan/30' : 
                    'bg-white border-slate-200'
                  }`}
                >
                  <div className="grid grid-cols-1 gap-1">
                    {availableModes.map((mode) => (
                      <button
                        key={mode.id}
                        onClick={() => {
                          if (mode.id === 'upload' || mode.id === 'photo' || mode.id === 'video') {
                            fileInputRef.current?.click();
                          } else if (mode.id === 'camera') {
                            startCamera();
                          } else {
                            setChatMode(mode.id as any);
                          }
                          setIsPlusMenuOpen(false);
                        }}
                        className={`flex items-center gap-3 w-full p-2.5 rounded-xl transition-all ${
                          chatMode === mode.id 
                            ? (theme === 'neon' ? 'bg-neon-cyan/20 text-neon-cyan' : 'bg-primary/10 text-primary')
                            : (theme === 'light' ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/5 text-slate-300')
                        }`}
                      >
                        <div className={`size-8 rounded-lg flex items-center justify-center ${
                          chatMode === mode.id 
                            ? (theme === 'neon' ? 'bg-neon-cyan/20' : 'bg-primary/20')
                            : (theme === 'light' ? 'bg-slate-100' : 'bg-white/10')
                        }`}>
                          {mode.icon}
                        </div>
                        <div className="text-left">
                          <p className="text-xs font-bold">{mode.name}</p>
                          {mode.minPlan !== 'free' && (
                            <p className={`text-[8px] font-black uppercase tracking-widest ${theme === 'neon' ? 'text-neon-cyan' : 'text-primary'}`}>
                              {mode.minPlan}
                            </p>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <Tooltip content="Add content" theme={theme} enabled={!isPlusMenuOpen}>
              <button 
                onClick={() => setIsPlusMenuOpen(!isPlusMenuOpen)}
                className={`size-10 flex items-center justify-center rounded-xl transition-all ${
                  isPlusMenuOpen ? 'bg-primary text-white rotate-45' : theme === 'neon' ? 'hover:bg-neon-cyan/10 text-neon-cyan' : 'hover:bg-slate-100 text-slate-500'
                }`}
              >
                <Plus size={24} />
              </button>
            </Tooltip>

            <div className="flex-1 flex flex-col gap-1 min-w-0">
            
            <AnimatePresence>
              {attachments.length > 0 && (
                <motion.div 
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 5 }}
                  className="flex flex-wrap gap-2 mb-1 px-1 pt-1"
                >
                  {attachments.map((att, idx) => (
                    <div key={idx} className={`relative group flex items-center gap-2 p-1 rounded-xl border transition-all ${
                      theme === 'neon' ? 'bg-neon-cyan/5 border-neon-cyan/20' : 'bg-slate-100 border-slate-200'
                    }`}>
                      {att.file.type.startsWith('image/') ? (
                        <div className="relative size-10 rounded-lg overflow-hidden border border-white/10">
                          <img 
                            src={att.url || undefined} 
                            alt="attachment" 
                            className="size-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      ) : (
                        <div className={`size-10 rounded-lg flex items-center justify-center ${theme === 'neon' ? 'bg-neon-cyan/10' : 'bg-slate-200'}`}>
                          <FileIcon size={16} className={theme === 'neon' ? 'text-neon-cyan' : 'text-slate-500'} />
                        </div>
                      )}
                      <div className="min-w-0 pr-6">
                        <p className={`text-[10px] font-bold truncate max-w-[100px] ${theme === 'neon' ? 'text-neon-cyan' : 'text-slate-700'}`}>{att.file.name}</p>
                        <p className="text-[8px] opacity-50 uppercase tracking-tighter">Ready to send</p>
                      </div>
                      <button 
                        onClick={() => setAttachments(prev => prev.filter((_, i) => i !== idx))}
                        className={`absolute top-1 right-1 size-5 text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-all z-10 ${theme === 'neon' ? 'bg-neon-cyan text-black' : 'bg-amber-500'}`}
                      >
                        <X size={10} />
                      </button>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {chatMode !== 'normal' && (
              <div className="flex items-center gap-1.5 px-2">
                <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  theme === 'neon' ? 'bg-neon-cyan/20 text-neon-cyan' : 'bg-primary/10 text-primary'
                }`}>
                  {chatModes.find(m => m.id === chatMode)?.icon}
                  <span>{chatModes.find(m => m.id === chatMode)?.name}</span>
                  <button 
                    onClick={() => setChatMode('normal')}
                    className="hover:opacity-70 transition-opacity ml-1"
                  >
                    <X size={10} />
                  </button>
                </div>
              </div>
            )}

            <VoiceVisualizer stream={audioStream} isRecording={isRecording} theme={theme} />
            <textarea 
              ref={textareaRef}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  if (!user && guestMessageCount >= GUEST_LIMIT) {
                    window.dispatchEvent(new CustomEvent('open-login-modal', { detail: { view: 'signup' } }));
                    return;
                  }
                  handleSendMessage();
                }
              }}
              disabled={isLoading}
              className={`flex-1 bg-transparent border-none px-1 md:px-2 py-2 text-sm outline-none min-w-0 resize-none max-h-[150px] overflow-y-auto no-scrollbar font-medium ${theme === 'light' ? 'placeholder:text-slate-400 text-slate-900' : 'placeholder:text-slate-500 text-white'}`} 
              placeholder={
                chatMode === 'create-image' ? "Describe the image you want to create..." :
                chatMode === 'deep-search' ? "What do you want to research deeply?" :
                chatMode === 'shopping' ? "What are you looking to buy?" :
                chatMode === 'study' ? "What subject are we studying today?" :
                "Ask Aura GPT anything..."
              }
              rows={1}
            />
            </div>
            
            <div className="flex items-center gap-1.5 md:gap-2 pr-0.5 self-end pb-1">
              <div className="relative">
                <Tooltip content={isRecording ? "Stop Recording" : "Voice Input"} theme={theme}>
                  <button 
                    onClick={() => {
                      if (isRecording) {
                        stopRecording();
                      } else {
                        setIsVoiceMenuOpen(!isVoiceMenuOpen);
                      }
                    }}
                    className={`size-10 md:size-11 flex items-center justify-center transition-all cursor-pointer group/mic shrink-0`}
                  >
                    <div className={`p-2 rounded-full transition-all ${
                      isRecording 
                        ? (theme === 'neon' ? 'bg-neon-cyan text-black animate-pulse shadow-lg shadow-neon-cyan/20' : 'bg-amber-500 text-white animate-pulse shadow-lg shadow-amber-500/20')                        : `group-hover/mic:bg-primary/10 group-hover/mic:scale-110 ${theme === 'neon' ? 'text-neon-cyan group-hover/mic:shadow-[0_0_15px_rgba(0,255,255,0.3)]' : 'text-slate-500 group-hover/mic:text-primary'}`
                    }`}>
                      {isRecording ? <AudioLines size={22} /> : <Mic size={22} />}
                    </div>
                  </button>
                </Tooltip>

                <AnimatePresence>
                  {isVoiceMenuOpen && !isRecording && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className={`absolute bottom-full right-0 mb-4 w-56 rounded-[1.5rem] border shadow-2xl z-50 p-2.5 ${
                        theme === 'dark' ? 'bg-slate-800 border-slate-700' : theme === 'neon' ? 'bg-black border-neon-cyan/30' : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="grid grid-cols-1 gap-1.5">
                        <button
                          onClick={() => handleVoiceOption('direct')}
                          className={`flex items-center gap-3 p-3 rounded-xl transition-all text-left ${
                            theme === 'light' ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/5 text-slate-300'
                          }`}
                        >
                          <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                            <Zap size={16} />
                          </div>
                          <div>
                            <p className="text-xs font-bold">Direct Voice</p>
                            <p className="text-[10px] opacity-50">Send immediately</p>
                          </div>
                        </button>
                        <button
                          onClick={() => handleVoiceOption('transcribe')}
                          className={`flex items-center gap-3 p-3 rounded-xl transition-all text-left ${
                            theme === 'light' ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/5 text-slate-300'
                          }`}
                        >
                          <div className="size-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                            <FileEdit size={16} />
                          </div>
                          <div>
                            <p className="text-xs font-bold">Voice Typing</p>
                            <p className="text-[10px] opacity-50">Transcribe to text</p>
                          </div>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <Tooltip content={isStreaming ? "Stop Generation" : "Send Message"} theme={theme}>
                <button 
                  onClick={isStreaming ? stopGeneration : () => handleSendMessage()}
                  disabled={!isStreaming && (!inputText.trim() && attachments.length === 0 || isLoading)}
                  className={`size-10 md:size-11 rounded-xl flex items-center justify-center hover:opacity-90 hover:scale-105 active:scale-95 transition-all shadow-lg shrink-0 disabled:opacity-50 disabled:scale-100 shine-effect ${
                  isStreaming ? 'bg-amber-500 text-white shadow-amber-500/20' : theme === 'neon' ? 'bg-neon-cyan text-black shadow-neon-cyan/20' : 'liquid-gradient text-white shadow-primary/20'
                }`}>
                  {isStreaming ? (
                    <div className="size-3 bg-white rounded-sm"></div>
                  ) : (
                    <Send size={18} />
                  )}
                </button>
              </Tooltip>
            </div>
          </div>
          
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
            className="flex flex-col items-center gap-2"
          >
            {plan !== 'pro' && (
              <div className="flex items-center gap-2 mb-1">
                <div className="h-1.5 w-24 bg-white/10 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${((user ? chatMessageCount : guestMessageCount) / (user ? loggedInLimit : GUEST_LIMIT)) * 100}%` }}
                    className={`h-full ${theme === 'neon' ? 'bg-neon-cyan' : 'bg-primary'}`}
                  />
                </div>
                <span className="text-[10px] font-bold text-white/50">
                  {user ? chatMessageCount : guestMessageCount}/{user ? loggedInLimit : GUEST_LIMIT}
                </span>
                <button 
                  onClick={() => window.dispatchEvent(new CustomEvent('open-upgrade-modal'))}
                  className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded border transition-all ${
                    theme === 'neon' ? 'border-neon-cyan text-neon-cyan hover:bg-neon-cyan/20' : 'border-white/20 text-white hover:bg-white/10'
                  }`}
                >
                  Upgrade
                </button>
              </div>
            )}
            <p className="text-xs md:text-sm font-medium text-center text-white opacity-90 tracking-wide">
              Aura GPT can make mistakes. Check important info.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Camera Overlay */}
      <AnimatePresence>
        {isCameraOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex flex-col items-center justify-center p-4"
          >
            <div className="relative w-full max-w-2xl aspect-video bg-black rounded-3xl overflow-hidden shadow-2xl border border-white/10">
              {capturedPhoto ? (
                <img src={capturedPhoto} className="w-full h-full object-cover" alt="captured" />
              ) : (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
              )}
              
              {/* Camera Controls Overlay */}
              <div className="absolute inset-0 flex flex-col justify-between p-6 bg-gradient-to-b from-black/40 via-transparent to-black/60">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
                    <div className={`size-2 rounded-full ${capturedPhoto ? 'bg-green-500' : (theme === 'neon' ? 'bg-neon-cyan animate-pulse' : 'bg-amber-500 animate-pulse')}`} />
                    <span className="text-[10px] font-black uppercase tracking-widest text-white">
                      {capturedPhoto ? 'Photo Captured' : 'Live Camera'}
                    </span>
                  </div>
                  <button
                    onClick={stopCamera}
                    className="size-10 flex items-center justify-center bg-black/40 backdrop-blur-md text-white rounded-full border border-white/10 hover:bg-white/20 transition-all"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="flex items-center justify-center gap-8">
                  {capturedPhoto ? (
                    <>
                      <button
                        onClick={() => setCapturedPhoto(null)}
                        className="flex flex-col items-center gap-2 group"
                      >
                        <div className="size-14 flex items-center justify-center bg-white/10 backdrop-blur-md text-white rounded-full border border-white/20 group-hover:bg-white/20 transition-all">
                          <RotateCcw size={24} />
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-white/60">Retake</span>
                      </button>
                      <button
                        onClick={sendCapturedPhoto}
                        className="flex flex-col items-center gap-2 group"
                      >
                        <div className="size-20 flex items-center justify-center bg-neon-cyan text-black rounded-full shadow-[0_0_30px_rgba(0,255,255,0.4)] group-hover:scale-110 transition-all">
                          <Send size={32} />
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-neon-cyan">Send Photo</span>
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={takePhoto}
                      className="group relative size-20 flex items-center justify-center"
                    >
                      <div className="absolute inset-0 bg-white/20 rounded-full scale-125 group-hover:scale-150 transition-transform duration-500" />
                      <div className="absolute inset-0 border-4 border-white rounded-full" />
                      <div className="size-14 bg-white rounded-full group-active:scale-90 transition-transform shadow-xl" />
                    </button>
                  )}
                </div>
              </div>
            </div>
            
            <div className="mt-8 text-center">
              <p className="text-white/60 text-sm font-medium">Position yourself and click the button to take a photo</p>
              <p className="text-white/40 text-[10px] mt-2 uppercase tracking-widest">Aura AI Vision System</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
