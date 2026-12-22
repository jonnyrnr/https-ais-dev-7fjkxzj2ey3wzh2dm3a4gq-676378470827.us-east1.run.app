import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Wind, Volume2, Waves } from 'lucide-react';

import { generateMantra, lastNotice } from '../services/geminiService';
import { arcaneAudio } from '../lib/audio';

const MANTRAS = [
    "I am the stillness within the storm.",
    "My roots are deep, my spirit is light.",
    "Every breath I take anchors my power.",
    "The wisdom of the earth flows through me.",
    "I release what no longer serves my evolution.",
    "I am a vessel of pure divine manifest."
];

export const MantraSanctum: React.FC<{ intent: string }> = ({ intent }) => {
  const [mantra, setMantra] = useState(MANTRAS[0]);
  const [note, setNote] = useState('');
  const [isBreathing, setIsBreathing] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [loadingMantra, setLoadingMantra] = useState(false);

  useEffect(() => {
    let timer: any;
    if (isBreathing) {
      arcaneAudio.startBreathingPulse();
      const cycle = () => {
        setBreathPhase('inhale');
        timer = setTimeout(() => {
          setBreathPhase('hold');
          timer = setTimeout(() => {
            setBreathPhase('exhale');
            timer = setTimeout(cycle, 4000);
          }, 3000); // hold for 3s
        }, 4000); // inhale for 4s
      };
      cycle();
    } else {
      arcaneAudio.stopBreathingPulse();
    }
    return () => {
      clearTimeout(timer);
      arcaneAudio.stopBreathingPulse();
    };
  }, [isBreathing]);

  const handleGenerateMantra = async () => {
    setLoadingMantra(true);
    try {
      const newMantra = await generateMantra(intent || "Inner peace");
      setMantra(newMantra); setNote(lastNotice);
    } catch (err) {
      console.error(err);
      // Fallback
      const random = MANTRAS[Math.floor(Math.random() * MANTRAS.length)];
      setMantra(random);
    } finally {
      setLoadingMantra(false);
    }
  };

  const getBreathInstructions = () => {
    if (!isBreathing) return "Prepare to sync your breath with the arcane rhythm.";
    if (breathPhase === 'inhale') return "Inhale the celestial energy...";
    if (breathPhase === 'hold') return "Hold the sacred power within...";
    return "Exhale and release the shadows...";
  };

  return (
    <div className="p-8 bg-earth-card border border-earth-border rounded-3xl relative overflow-hidden flex flex-col items-center gap-8">
      <div className="absolute inset-0 bg-blue-900/5 pulse-subtle"></div>
      
      <div className="flex flex-col items-center text-center gap-2 relative z-10">
        <h3 className="text-[10px] uppercase tracking-[0.4em] text-earth-gold font-sans font-black flex items-center gap-2">
            <Wind className="w-3 h-3" /> Meditation Sanctum
        </h3>
        <p className="text-[9px] opacity-40 uppercase tracking-widest font-sans font-bold">{getBreathInstructions()}</p>
      </div>

      <div className="relative w-48 h-48 flex items-center justify-center">
        {/* Breathing guide */}
        <motion.div 
            animate={{ 
                scale: isBreathing ? (breathPhase === 'inhale' ? 1.5 : (breathPhase === 'hold' ? 1.5 : 1)) : 1.2,
                backgroundColor: isBreathing ? (breathPhase === 'inhale' ? 'rgba(180,148,99,0.2)' : (breathPhase === 'hold' ? 'rgba(180,148,99,0.3)' : 'rgba(180,148,99,0.1)')) : 'rgba(180,148,99,0.1)'
            }}
            transition={{ duration: breathPhase === 'hold' ? 0.2 : 4, ease: "easeInOut" }}
            className="absolute inset-0 rounded-full blur-2xl"
        />
        <motion.div 
            animate={{ 
                scale: isBreathing ? (breathPhase === 'inhale' ? 1.3 : (breathPhase === 'hold' ? 1.3 : 1)) : 1.1,
                opacity: isBreathing ? (breathPhase === 'hold' ? 0.8 : 0.4) : 0.2
            }}
            transition={{ duration: breathPhase === 'hold' ? 0.2 : 4, ease: "easeInOut" }}
            className="absolute inset-0 rounded-full border border-earth-gold/30"
        />
        
        <div className="relative z-10 text-center px-4">
            <AnimatePresence mode="wait">
                <motion.p 
                    key={mantra}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.1 }}
                    className="text-xl font-serif italic text-earth-gold leading-tight drop-shadow-[0_0_10px_rgba(180,148,99,0.3)]"
                >
                    "{mantra}"
                </motion.p>
            </AnimatePresence>
            {note && <p className="mt-2 text-[10px] opacity-60 font-sans" role="status">{note}</p>}
        </div>
      </div>

      <div className="flex gap-4 relative z-10">
        <button 
            onClick={handleGenerateMantra}
            disabled={loadingMantra}
            className={`p-3 bg-earth-deep/50 hover:bg-earth-gold/20 rounded-full text-earth-gold transition-colors border border-earth-gold/10 ${loadingMantra ? 'animate-spin opacity-50' : ''}`}
            title="New Focus Mantra"
        >
            <Waves className="w-5 h-5" />
        </button>
        <button 
            onClick={() => setIsBreathing(!isBreathing)}
            className={`flex items-center gap-2 px-6 py-2 rounded-full border transition-all text-[10px] uppercase font-sans font-black tracking-widest ${isBreathing ? 'bg-earth-gold/20 border-earth-gold text-earth-gold' : 'bg-earth-deep/50 border-earth-border text-earth-text/60'}`}
        >
            {isBreathing ? 'Deep Breathing Active' : 'Start Breath Sync'}
        </button>
      </div>

      <div className="w-full h-1 bg-earth-border/20 rounded-full overflow-hidden relative">
         <motion.div 
            animate={{ x: ['-100%', '100%'] }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 bg-gradient-to-r from-transparent via-earth-gold/30 to-transparent w-1/2"
         />
      </div>
    </div>
  );
};
