import React from 'react';

export const AuraLogo = ({ size = 24, className = "" }: { size?: number, className?: string }) => {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="aura-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4F46E5" />
          <stop offset="50%" stopColor="#9333EA" />
          <stop offset="100%" stopColor="#EC4899" />
        </linearGradient>
        <filter id="aura-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>
      <circle cx="50" cy="50" r="45" stroke="url(#aura-gradient)" strokeWidth="1.5" strokeDasharray="8 4" opacity="0.5" />
      <path 
        d="M50 15 L85 75 L15 75 Z" 
        stroke="url(#aura-gradient)" 
        strokeWidth="2" 
        fill="none"
        opacity="0.3"
      />
      <path 
        d="M50 25 L75 70 L25 70 Z" 
        fill="url(#aura-gradient)" 
        filter="url(#aura-glow)"
      />
      <path 
        d="M50 35 L65 65 H35 Z" 
        fill="white" 
        opacity="0.2"
      />
      <path 
        d="M45 55 H55" 
        stroke="white" 
        strokeWidth="3" 
        strokeLinecap="round"
      />
      <path 
        d="M40 45 L50 35 L60 45 L50 55 Z" 
        fill="white"
        className="animate-pulse"
      />
      <circle cx="50" cy="50" r="6" fill="white">
        <animate attributeName="r" values="4;8;4" dur="3s" repeatCount="indefinite" />
      </circle>
      <path d="M30 70 Q50 60 70 70" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
    </svg>
  );
};
