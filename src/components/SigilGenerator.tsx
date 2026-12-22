import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, RefreshCcw } from 'lucide-react';

interface SigilGeneratorProps {
  intent: string;
  type?: 'protection' | 'prosperity' | 'healing' | 'custom';
}

type SigilStyle = 'geometric' | 'organic' | 'abstract';

export const SigilGenerator: React.FC<SigilGeneratorProps> = ({ intent, type = 'custom' }) => {
  const [style, setStyle] = useState<SigilStyle>('geometric');
  const [seedOffset, setSeedOffset] = useState(0);

  const points = useMemo(() => {
    if (!intent) return [];
    
    const hash = intent.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const coords: [number, number][] = [];
    const seed = intent.length + hash + seedOffset;
    
    const numPoints = 6 + (seed % 4);
    for (let i = 0; i < numPoints; i++) {
        let x, y;
        if (style === 'organic') {
            const angle = (seed * (i + 1)) % (Math.PI * 2);
            const radius = (Math.cos(seed * (i + 2)) * 30) + 35;
            x = (Math.cos(angle) * radius) + 50;
            y = (Math.sin(angle) * radius) + 50;
        } else {
            x = (Math.sin(seed * (i + 1)) * 40) + 50;
            y = (Math.cos(seed * (i + 2)) * 40) + 50;
        }
        coords.push([x, y]);
    }
    return coords;
  }, [intent, style, seedOffset]);

  const path = useMemo(() => {
    if (points.length < 2) return '';
    
    if (style === 'abstract') {
        return points.map((p, i) => {
            const next = points[(i + 1) % points.length];
            const cp1x = p[0] + (next[0] - p[0]) / 2 + Math.sin(i) * 10;
            const cp1y = p[1] + (next[1] - p[1]) / 2 + Math.cos(i) * 10;
            return i === 0 ? `M ${p[0]} ${p[1]}` : `Q ${cp1x} ${cp1y} ${next[0]} ${next[1]}`;
        }).join(' ');
    }
    
    if (style === 'organic') {
        const d = points.map((p, i) => {
            const next = points[(i + 1) % points.length];
            const midX = (p[0] + next[0]) / 2;
            const midY = (p[1] + next[1]) / 2;
            return i === 0 ? `M ${p[0]} ${p[1]}` : `S ${midX} ${midY} ${next[0]} ${next[1]}`;
        }).join(' ');
        return d + ' Z';
    }

    const d = points.map((p, i) => (i === 0 ? `M ${p[0]} ${p[1]}` : `L ${p[0]} ${p[1]}`)).join(' ');
    return d + ' Z';
  }, [points, style]);

  if (!intent) return null;

  return (
    <div className="flex flex-col items-center gap-4 p-6 bg-earth-card border border-earth-gold/20 rounded-3xl relative overflow-hidden group">
      <div className="absolute inset-0 bg-earth-gold/5 opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
      
      <h4 className="text-[10px] uppercase tracking-[0.3em] font-sans font-black text-earth-gold flex items-center gap-2">
        <svg viewBox="0 0 24 24" className="w-3 h-3 fill-current"><path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z"/></svg>
        Sacred Sigil of {type}
      </h4>

      <div className="relative w-48 h-48 flex items-center justify-center">
        {/* Background grid/circle */}
        <div className="absolute inset-0 rounded-full border border-earth-gold/10 scale-90"></div>
        <div className="absolute inset-0 border border-earth-gold/5 rotate-45 scale-75"></div>
        
        <svg viewBox="-10 -10 120 120" className="w-full h-full drop-shadow-[0_0_8px_rgba(180,148,99,0.4)]">
          <AnimatePresence mode="wait">
            <motion.path
                key={`${style}-${seedOffset}`}
                d={path}
                fill="none"
                stroke="#b49463"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.5, ease: "easeInOut" }}
            />
          </AnimatePresence>
          {points.map((p, i) => (
            <motion.circle
              key={`${i}-${seedOffset}`}
              cx={p[0]}
              cy={p[1]}
              r="1.5"
              fill="#b49463"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: i * 0.05 }}
            />
          ))}
        </svg>

        <button 
            onClick={() => setSeedOffset(prev => prev + 1)}
            className="absolute -bottom-2 right-4 p-2 bg-earth-deep/80 rounded-full text-earth-gold border border-earth-gold/20 hover:bg-earth-gold/20 transition-all group/regen"
            title="Regenerate Variation"
        >
            <RefreshCcw className="w-3 h-3 group-hover/regen:rotate-180 transition-transform duration-500" />
        </button>
      </div>

      <div className="flex gap-2">
        {(['geometric', 'organic', 'abstract'] as SigilStyle[]).map((s) => (
            <button
                key={s}
                onClick={() => setStyle(s)}
                className={`text-[8px] uppercase tracking-tighter px-3 py-1 rounded-full border transition-all ${style === s ? 'bg-earth-gold/20 border-earth-gold text-earth-gold' : 'border-earth-border/40 text-earth-text/40 hover:border-earth-gold/30'}`}
            >
                {s}
            </button>
        ))}
      </div>

      <p className="text-[9px] uppercase tracking-widest font-sans font-bold opacity-40 text-center max-w-[150px]">
        Focus your gaze upon the intersection of lines to bind your intent.
      </p>
    </div>
  );
};
