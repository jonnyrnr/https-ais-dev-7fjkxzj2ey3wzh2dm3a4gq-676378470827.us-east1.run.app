import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, RefreshCw, Eye, Sparkles } from 'lucide-react';

import { generatePsychicReading, lastNotice } from '../services/geminiService';
import { getMoonPhase } from '../lib/astronomy';

type TemporalState = 'past' | 'present' | 'future';

export const PsychicMirror: React.FC<{ intent: string }> = ({ intent }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [temporalState, setTemporalState] = useState<TemporalState>('present');
  const [isReading, setIsReading] = useState(false);
  const [readingText, setReadingText] = useState('');
  const [loadingReading, setLoadingReading] = useState(false);

  const startCamera = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: true });
      setStream(s);
      if (videoRef.current) videoRef.current.srcObject = s;
    } catch (err) {
      console.error("Camera access denied", err);
    }
  };

  useEffect(() => {
    return () => {
      stream?.getTracks().forEach(t => t.stop());
    };
  }, [stream]);

  // Morphing logic: cycle states while reading
  useEffect(() => {
    if (isReading) {
      const interval = setInterval(() => {
        setTemporalState(prev => {
          if (prev === 'past') return 'present';
          if (prev === 'present') return 'future';
          return 'past';
        });
      }, 3000);
      return () => clearInterval(interval);
    } else {
      setTemporalState('present');
    }
  }, [isReading]);

  const handleConsult = async () => {
    setIsReading(true);
    setLoadingReading(true);
    setReadingText("The tides of time ripple across your reflection... I see shadows of what was, the light of what is, and the glimmer of what may yet be.");
    
    try {
      const moon = getMoonPhase(new Date());
      const reading = await generatePsychicReading(intent || "General guidance", moon.name);
      setReadingText(reading);
    } catch (err) {
      console.error(err);
      setReadingText("The energies are clouded. Your path remains your own to reveal.");
    } finally {
      setLoadingReading(false);
      // Keep showing the reading for a while
      setTimeout(() => {
          setIsReading(false);
      }, 10000);
    }
  };

  const filters = {
    past: 'sepia(0.8) contrast(1.2) blur(1px) grayscale(0.2)',
    present: 'none',
    future: 'hue-rotate(180deg) brightness(1.2) saturate(1.5) contrast(1.1) drop-shadow(0 0 10px rgba(180,148,99,0.5))'
  };

  return (
    <div className="flex flex-col gap-6 p-8 bg-earth-deep/50 border border-earth-border rounded-3xl relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-earth-gold to-transparent opacity-30"></div>
      
      <div className="flex justify-between items-center px-2">
        <h3 className="text-xs uppercase tracking-[0.3em] font-sans font-black text-earth-gold flex items-center gap-2">
          <Eye className="w-4 h-4" /> Mirror of Reflection
        </h3>
        <div className="flex items-center gap-2 bg-earth-card px-3 py-1 rounded-full border border-earth-border">
          <span className="w-2 h-2 rounded-full bg-earth-gold animate-pulse"></span>
          <span className="text-[10px] font-sans font-bold uppercase tracking-widest text-earth-gold">
            {temporalState} Reflection
          </span>
        </div>
      </div>

      <div className="relative aspect-video bg-black rounded-2xl border-2 border-earth-border overflow-hidden shadow-2xl">
        {!stream ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-earth-text/40">
             <Camera className="w-12 h-12 opacity-20" />
             <p className="text-xs font-serif italic">The mirror is dark. Grant access to reveal your essence.</p>
             <button onClick={startCamera} className="btn-natural py-2 px-6">Awaken Mirror</button>
          </div>
        ) : (
          <>
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              muted 
              style={{ filter: filters[temporalState] }}
              className="w-full h-full object-cover transition-all duration-[2000ms] ease-in-out"
            />
            
            <AnimatePresence>
                {isReading && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 pointer-events-none"
                    >
                        {/* Arcane overlays */}
                        <div className="absolute inset-0 bg-earth-gold/10 mix-blend-overlay"></div>
                        <div className="absolute inset-0 border-[10px] border-earth-gold/20 blur-xl"></div>
                        
                        <div className="absolute bottom-8 left-0 w-full px-8 flex justify-center">
                            <motion.div 
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                className="bg-earth-deep/80 backdrop-blur-md p-4 rounded-xl border border-earth-gold/30 text-center max-w-md shadow-2xl"
                            >
                                <p className="text-sm italic font-serif leading-relaxed text-earth-gold">
                                    {readingText}
                                </p>
                                {!loadingReading && lastNotice && <p className="mt-2 text-[10px] opacity-60 font-sans" role="status">{lastNotice}</p>}
                            </motion.div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <button 
                onClick={() => setTemporalState('past')}
                className="absolute top-4 left-4 p-2 bg-earth-deep/60 rounded-full text-earth-gold hover:bg-earth-gold/20 transition-colors border border-earth-gold/10"
                title="View Past"
            >
                <RefreshCw className="w-4 h-4 rotate-180" />
            </button>
          </>
        )}
      </div>

      <div className="flex justify-center gap-4">
        <button 
            disabled={!stream || isReading}
            onClick={handleConsult}
            className="btn-natural-filled flex items-center justify-center gap-2 min-w-[200px]"
        >
            <Sparkles className="w-4 h-4" />
            {isReading ? 'Traversing Time...' : 'Consult Reflection'}
        </button>
      </div>

      <p className="text-center text-[10px] opacity-40 italic font-sans px-8">
        "Look not upon the skin, but the spirit beneath. The mirror reveals only what you are ready to witness."
      </p>
    </div>
  );
};
