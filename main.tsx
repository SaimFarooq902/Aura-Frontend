import React, { useEffect, useRef } from 'react';

interface VoiceVisualizerProps {
  stream: MediaStream | null;
  isRecording: boolean;
  theme: 'light' | 'dark' | 'neon' | 'system';
}

export const VoiceVisualizer: React.FC<VoiceVisualizerProps> = ({ stream, isRecording, theme }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(null);
  const analyserRef = useRef<AnalyserNode>(null);

  useEffect(() => {
    if (!isRecording || !stream || !canvasRef.current) return;

    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const source = audioContext.createMediaStreamSource(stream);
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);
    analyserRef.current = analyser;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      const width = canvas.width;
      const height = canvas.height;
      
      animationRef.current = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, width, height);

      const barWidth = (width / bufferLength) * 2.5;
      let barHeight;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = (dataArray[i] / 255) * height;

        const r = theme === 'neon' ? 0 : 99;
        const g = theme === 'neon' ? 255 : 102;
        const b = theme === 'neon' ? 255 : 241;
        
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${dataArray[i] / 255})`;
        
        // Draw bars from center
        const y = (height - barHeight) / 2;
        ctx.fillRect(x, y, barWidth, barHeight);

        x += barWidth + 1;
      }
    };

    draw();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      audioContext.close();
    };
  }, [isRecording, stream, theme]);

  if (!isRecording) return null;

  return (
    <div className="w-full h-12 flex items-center justify-center overflow-hidden rounded-xl bg-black/5 dark:bg-white/5 mb-2">
      <canvas 
        ref={canvasRef} 
        width={300} 
        height={48} 
        className="w-full h-full"
      />
    </div>
  );
};
