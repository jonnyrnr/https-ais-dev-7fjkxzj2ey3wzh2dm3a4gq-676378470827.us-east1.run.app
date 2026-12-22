/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Flame, 
  Leaf, 
  Gem, 
  ChevronRight, 
  Wind,
  Shield,
  Coins,
  Heart,
  Zap,
  RotateCcw,
  BookOpen,
  Plus,
  Trash2,
  Save,
  Trash,
  Check,
  Eye,
  Camera,
  Waves
} from 'lucide-react';
import { getMoonPhase, getNearestSabbat } from './lib/astronomy';
import { generateRitual, type RitualResponse } from './services/geminiService';
import { RITUAL_TEMPLATES } from './constants';
import { SigilGenerator } from './components/SigilGenerator';
import { PsychicMirror } from './components/PsychicMirror';
import { MantraSanctum } from './components/MantraSanctum';
import { arcaneAudio } from './lib/audio';

type ViewMode = 'lab' | 'grimoire' | 'sanctum';

export default function App() {
  const [intent, setIntent] = useState('');
  const [moon, setMoon] = useState({ name: '', icon: '' });
  const [sabbat, setSabbat] = useState({ name: '' });
  const [ritual, setRitual] = useState<RitualResponse | null>(null);
  const [grimoire, setGrimoire] = useState<RitualResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('lab');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [scientificMode, setScientificMode] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const now = new Date();
    setMoon(getMoonPhase(now));
    setSabbat(getNearestSabbat(now));
    
    // Load Grimoire
    const saved = localStorage.getItem('coven_grimoire');
    if (saved) {
      try {
        setGrimoire(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load grimoire', e);
      }
    }
  }, []);

  useEffect(() => {
    arcaneAudio.muted = isMuted;
    if (isMuted) {
      arcaneAudio.stopSanctumAmbient();
    } else if (viewMode === 'sanctum') {
      arcaneAudio.startSanctumAmbient();
    }
  }, [isMuted, viewMode]);

  const saveGrimoire = (newGrimoire: RitualResponse[]) => {
    setGrimoire(newGrimoire);
    localStorage.setItem('coven_grimoire', JSON.stringify(newGrimoire));
  };

  const handleWeave = async () => {
    if (!intent.trim()) return;
    setLoading(true);
    setError(null);
    setSavedSuccess(false);
    try {
      const result = await generateRitual(intent, moon.name, sabbat.name);
      setRitual(result);
    } catch (err) {
      setError(`Could not weave the rite: ${err instanceof Error ? err.message : String(err)}`);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const applyTemplate = (baseIntent: string) => {
    setIntent(baseIntent);
  };

  const handleUpdateCorrespondence = (type: 'candles' | 'herbs' | 'crystals', index: number, value: string) => {
    if (!ritual) return;
    const newRitual = { ...ritual };
    newRitual.correspondences[type][index] = value;
    setRitual(newRitual);
  };

  const handleAddCorrespondence = (type: 'candles' | 'herbs' | 'crystals') => {
    if (!ritual) return;
    const newRitual = { ...ritual };
    newRitual.correspondences[type].push('New Correspondence');
    setRitual(newRitual);
  };

  const handleRemoveCorrespondence = (type: 'candles' | 'herbs' | 'crystals', index: number) => {
    if (!ritual) return;
    const newRitual = { ...ritual };
    newRitual.correspondences[type].splice(index, 1);
    setRitual(newRitual);
  };

  const handleClearCorrespondence = (type: 'candles' | 'herbs' | 'crystals') => {
    if (!ritual) return;
    const newRitual = { ...ritual };
    newRitual.correspondences[type] = [];
    setRitual(newRitual);
  };

  const handleUpdateStep = (index: number, value: string) => {
    if (!ritual) return;
    const newRitual = { ...ritual };
    newRitual.steps[index] = value;
    setRitual(newRitual);
  };

  const handleAddStep = () => {
    if (!ritual) return;
    const newRitual = { ...ritual };
    newRitual.steps.push('Next step of the rite...');
    setRitual(newRitual);
  };

  const handleRemoveStep = (index: number) => {
    if (!ritual) return;
    const newRitual = { ...ritual };
    newRitual.steps.splice(index, 1);
    setRitual(newRitual);
  };

  const saveToGrimoire = () => {
    if (!ritual) return;
    const existingIndex = grimoire.findIndex(r => r.id === ritual.id);
    let newGrimoire;
    if (existingIndex >= 0) {
      newGrimoire = [...grimoire];
      newGrimoire[existingIndex] = ritual;
    } else {
      newGrimoire = [ritual, ...grimoire];
    }
    saveGrimoire(newGrimoire);
    arcaneAudio.playChime();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const removeFromGrimoire = (id: string) => {
    const newGrimoire = grimoire.filter(r => r.id !== id);
    saveGrimoire(newGrimoire);
  };

  return (
    <div className="h-screen bg-earth-deep text-earth-text font-serif flex flex-col overflow-hidden">
      {/* Header Navigation */}
      <nav className="h-16 border-b border-earth-border px-8 flex items-center justify-between bg-earth-card shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full border border-earth-gold flex items-center justify-center">
            <div className="w-4 h-4 rounded-full bg-earth-gold shadow-[0_0_8px_#b49463]"></div>
          </div>
          <span className="text-xl tracking-widest uppercase text-earth-gold font-sans font-bold">Coven</span>
        </div>
        <div className="flex gap-8 text-[10px] uppercase tracking-[0.2em] font-sans font-bold">
          <button 
            onClick={() => setViewMode('lab')}
            className={`hover:text-earth-gold transition-colors pb-1 border-b-2 ${viewMode === 'lab' ? 'border-earth-gold text-earth-gold' : 'border-transparent opacity-60'}`}
          >
            Ritual Lab
          </button>
          <button 
            onClick={() => setViewMode('grimoire')}
            className={`hover:text-earth-gold transition-colors pb-1 border-b-2 ${viewMode === 'grimoire' ? 'border-earth-gold text-earth-gold' : 'border-transparent opacity-60'}`}
          >
            Grimoire <span className="ml-1 opacity-50">({grimoire.length})</span>
          </button>
          <button 
            onClick={() => setViewMode('sanctum')}
            className={`hover:text-earth-gold transition-colors pb-1 border-b-2 ${viewMode === 'sanctum' ? 'border-earth-gold text-earth-gold' : 'border-transparent opacity-60'}`}
          >
            Arcane Sanctum
          </button>
        </div>
      </nav>

      <main className="flex-1 flex overflow-hidden">
        {/* Sidebar: Celestial Status */}
        <aside className="w-72 border-r border-earth-border bg-earth-side p-6 flex flex-col gap-6 overflow-y-auto shrink-0">
          <section>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-[10px] uppercase tracking-[0.2em] text-earth-gold font-sans font-bold">Resonance</h3>
              <button 
                onClick={() => setIsMuted(!isMuted)}
                className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border transition-all text-[8px] uppercase tracking-tighter font-sans font-black ${!isMuted ? 'bg-earth-gold/20 border-earth-gold text-earth-gold' : 'border-earth-border/40 text-earth-text/40'}`}
              >
                {!isMuted ? 'Essence Active' : 'Essence Silenced'}
              </button>
            </div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-[10px] uppercase tracking-[0.2em] text-earth-gold font-sans font-bold">Lenses</h3>
              <button 
                onClick={() => setScientificMode(!scientificMode)}
                className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border transition-all text-[8px] uppercase tracking-tighter font-sans font-black ${scientificMode ? 'bg-earth-gold/20 border-earth-gold text-earth-gold' : 'border-earth-border/40 text-earth-text/40'}`}
              >
                {scientificMode ? 'Analytical View' : 'Arcane View'}
              </button>
            </div>
            <h3 className="text-[10px] uppercase tracking-[0.2em] text-earth-gold mb-4 font-sans font-bold">Current Transit</h3>
            <div className="natural-card bg-earth-card p-4 flex flex-col items-center">
              <div className="relative w-20 h-20 mb-3 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full bg-earth-border opacity-20"></div>
                <div className="text-5xl drop-shadow-[0_0_10px_rgba(180,148,99,0.3)]">{moon.icon}</div>
              </div>
              <p className="text-sm font-bold tracking-wide">{moon.name}</p>
              <p className="text-[10px] opacity-60 italic mt-1 font-sans text-center">Connected to the Lunar Tide</p>
            </div>
          </section>

          <section>
            <h3 className="text-[10px] uppercase tracking-[0.2em] text-earth-gold mb-4 font-sans font-bold">Wheel of the Year</h3>
            <div className="p-4 rounded-xl border border-earth-border bg-earth-card">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-bold tracking-tight">{sabbat.name}</span>
                <span className="text-[10px] text-earth-gold font-sans font-bold tracking-widest uppercase">Active</span>
              </div>
              <div className="h-1 w-full bg-earth-border rounded-full overflow-hidden">
                <div className="h-full w-2/3 bg-earth-gold"></div>
              </div>
              <p className="text-[10px] mt-2 italic opacity-60 leading-relaxed font-sans">The energy of the Earth is in a state of {sabbat.name.toLowerCase()} alignment.</p>
            </div>
          </section>

          {viewMode === 'lab' && (
            <section className="mt-4">
              <h3 className="text-[10px] uppercase tracking-[0.2em] text-earth-gold mb-3 font-sans font-bold flex items-center gap-2">
                <BookOpen className="w-3 h-3" /> Ritual Templates
              </h3>
              <div className="grid grid-cols-1 gap-2 pb-6">
                {RITUAL_TEMPLATES.map((tmpl) => (
                  <button 
                    key={tmpl.id}
                    onClick={() => applyTemplate(tmpl.baseIntent)}
                    className="flex flex-col p-3 text-left border border-earth-border rounded-lg bg-earth-card hover:bg-earth-border hover:border-earth-gold transition-all group"
                  >
                    <span className="text-[10px] text-earth-gold font-sans font-bold uppercase tracking-widest mb-1">{tmpl.name}</span>
                    <span className="text-[9px] opacity-50 italic leading-tight">{tmpl.description}</span>
                  </button>
                ))}
              </div>
            </section>
          )}
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 p-8 flex flex-col overflow-y-auto">
          <div className="max-w-3xl mx-auto w-full">
            <AnimatePresence mode="wait">
              {viewMode === 'lab' ? (
                <motion.div 
                  key="ritual-lab"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-8"
                >
                  <header className="text-center mb-8">
                    <h1 className="text-4xl italic text-earth-gold mb-2 font-bold tracking-tight">
                      {ritual ? "Refine Your Rite" : "Forge Your Rite"}
                    </h1>
                    <p className="text-xs tracking-[0.2em] opacity-60 uppercase font-sans font-bold">
                      {ritual ? "Personalize the generated energy for your working" : "Connect with the energies of the hearth and shadow"}
                    </p>
                        {ritual?.notice && <p className="text-xs opacity-70 font-sans mt-2" role="status">{ritual.notice}</p>}
                        {ritual?.source === 'gemini' && <p className="text-xs opacity-50 font-sans mt-2">Written by Gemini</p>}
                  </header>

                  {!ritual || loading ? (
                    <div className="space-y-6">
                      <div className="bg-earth-card/50 border-l-2 border-earth-gold p-6 rounded-r-2xl relative overflow-hidden group">
                        <h4 className="text-[10px] uppercase tracking-[0.25em] text-earth-gold mb-3 font-sans font-bold">The Summons</h4>
                        <p className="text-sm leading-relaxed opacity-90 italic relative z-10">
                          Whisper your unique intention. You may use a template or craft a bespoke summons to the machine. Clear your mind, and let the intention grow.
                        </p>
                        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
                          <Wind className="w-24 h-24 text-earth-gold" />
                        </div>
                      </div>
                      
                      <div className="relative group">
                        <textarea 
                          value={intent}
                          onChange={(e) => setIntent(e.target.value)}
                          placeholder="E.g., I seek to manifest a shield of light against external burdens..."
                          className="w-full bg-earth-card/50 border border-earth-border rounded-2xl p-6 text-earth-text placeholder-earth-text/20 focus:outline-none focus:border-earth-gold/50 transition-all resize-none h-48 font-serif italic text-lg leading-relaxed shadow-inner"
                        />
                        <div className="absolute top-4 right-4 flex gap-2">
                           {intent && (
                             <button 
                               onClick={() => setIntent('')} 
                               className="p-2 bg-earth-border/50 hover:bg-earth-border rounded-full text-earth-gold transition-colors"
                               title="Clear Intent"
                             >
                               <RotateCcw className="w-4 h-4" />
                             </button>
                           )}
                        </div>
                      </div>

                      <div className="flex justify-center">
                        <button
                          onClick={handleWeave}
                          disabled={loading || !intent.trim()}
                          className="btn-natural-filled w-full md:w-auto min-w-[240px] flex items-center justify-center gap-2"
                        >
                          {loading ? (
                            <>
                              <div className="w-4 h-4 border-2 border-earth-deep/30 border-t-earth-deep rounded-full animate-spin" />
                              Weaving Ritual...
                            </>
                          ) : "Weave Sacred Ritual"}
                        </button>
                      </div>
                      {error && <p className="text-center text-red-500/80 italic text-sm font-sans tracking-wide">{error}</p>}
                      {ritual?.notice && <p className="text-center text-xs opacity-60 font-sans" role="status">{ritual.notice}</p>}
                    </div>
                  ) : (
                    <div className="space-y-8 pb-12">
                      <div className="bg-earth-card border border-earth-border p-8 rounded-3xl shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 left-0 w-1 h-full bg-earth-gold opacity-50"></div>
                        <div className="absolute -top-10 -right-10 w-40 h-40 bg-earth-gold/5 rounded-full blur-3xl"></div>
                        
                        <div className="flex justify-between items-start mb-6">
                           <div className="w-full">
                              <h4 className="text-[10px] uppercase tracking-[0.4em] text-earth-gold mb-2 italic font-sans font-bold">The Draft</h4>
                              <input 
                                value={ritual.title}
                                onChange={(e) => setRitual({...ritual, title: e.target.value})}
                                className="text-3xl font-serif font-bold text-white bg-transparent border-b border-white/5 focus:border-earth-gold/50 outline-none w-full italic"
                              />
                           </div>
                        </div>

                        <div className="mb-8">
                           <h5 className="text-[10px] uppercase tracking-[0.2em] font-sans font-bold text-earth-gold mb-3 flex items-center gap-2">
                              <Zap className="w-3 h-3" /> The Incantation
                           </h5>
                           <textarea 
                             value={ritual.incantation}
                             onChange={(e) => setRitual({...ritual, incantation: e.target.value})}
                             className="w-full bg-earth-deep/30 border border-earth-border/20 p-4 rounded-xl text-lg text-center leading-relaxed italic text-white/90 font-serif outline-none focus:border-earth-gold/30 resize-none h-32"
                           />
                        </div>

                        {scientificMode && ritual.scientificInterpretation && (
                          <motion.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="mb-8 p-4 bg-blue-900/10 border border-blue-900/20 rounded-xl relative overflow-hidden"
                          >
                            <div className="absolute top-0 right-0 p-2 opacity-5 scale-150 rotate-12 font-sans font-black pointer-events-none">LOGIC</div>
                            <h5 className="text-[10px] uppercase tracking-[0.2em] font-sans font-bold text-blue-400/80 mb-2 flex items-center gap-2">
                              <ChevronRight className="w-3 h-3" /> Neuro-Behavioral Logic
                            </h5>
                            <p className="text-[11px] leading-relaxed opacity-70 italic font-sans">{ritual.scientificInterpretation.summary}</p>
                          </motion.div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-8">
                           <EditableCorrespondence 
                             label="Candles" 
                             items={ritual.correspondences.candles} 
                             icon={<Flame className="w-3 h-3" />} 
                             onUpdate={(idx, val) => handleUpdateCorrespondence('candles', idx, val)}
                             onAdd={() => handleAddCorrespondence('candles')}
                             onRemove={(idx) => handleRemoveCorrespondence('candles', idx)}
                             onClear={() => handleClearCorrespondence('candles')}
                             scientificTheory={scientificMode ? ritual.scientificInterpretation.correspondencesTheory : undefined}
                           />
                           <EditableCorrespondence 
                             label="Herbs" 
                             items={ritual.correspondences.herbs} 
                             icon={<Leaf className="w-3 h-3" />} 
                             onUpdate={(idx, val) => handleUpdateCorrespondence('herbs', idx, val)}
                             onAdd={() => handleAddCorrespondence('herbs')}
                             onRemove={(idx) => handleRemoveCorrespondence('herbs', idx)}
                             onClear={() => handleClearCorrespondence('herbs')}
                             scientificTheory={scientificMode ? ritual.scientificInterpretation.correspondencesTheory : undefined}
                           />
                           <EditableCorrespondence 
                             label="Crystals" 
                             items={ritual.correspondences.crystals} 
                             icon={<Gem className="w-3 h-3" />} 
                             onUpdate={(idx, val) => handleUpdateCorrespondence('crystals', idx, val)}
                             onAdd={() => handleAddCorrespondence('crystals')}
                             onRemove={(idx) => handleRemoveCorrespondence('crystals', idx)}
                             onClear={() => handleClearCorrespondence('crystals')}
                             scientificTheory={scientificMode ? ritual.scientificInterpretation.correspondencesTheory : undefined}
                           />
                        </div>

                        <div className="space-y-6">
                          <div className="flex items-center gap-3">
                             <div className="h-px flex-1 bg-earth-border/50"></div>
                             <div className="flex flex-col items-center">
                                <h5 className="text-[10px] uppercase tracking-[0.3em] font-sans font-bold text-earth-gold">The Rite</h5>
                                {scientificMode && <span className="text-[7px] text-blue-400/60 uppercase font-black tracking-widest mt-1">Neuro-Action Sequence</span>}
                             </div>
                             <div className="h-px flex-1 bg-earth-border/50"></div>
                          </div>
                          <div className="space-y-4">
                            {ritual.steps.map((step, idx) => (
                               <div key={idx} className="flex gap-4 group/step border-b border-earth-border/5 pb-2">
                                  <div className="shrink-0 flex flex-col items-center">
                                     <span className="text-[10px] font-mono text-earth-gold font-bold bg-earth-border/30 w-6 h-6 rounded flex items-center justify-center">
                                       {idx + 1}
                                     </span>
                                     <button 
                                       onClick={() => handleRemoveStep(idx)}
                                       className="mt-2 text-red-500/0 group-hover/step:text-red-500/40 transition-colors hover:!text-red-500"
                                     >
                                        <Trash2 className="w-3 h-3" />
                                     </button>
                                  </div>
                                  <div className="flex-1 space-y-2">
                                    <textarea 
                                      value={step}
                                      onChange={(e) => handleUpdateStep(idx, e.target.value)}
                                      className="w-full bg-transparent focus:border-earth-gold/30 outline-none text-sm leading-relaxed italic opacity-90 py-1 resize-none overflow-hidden min-h-[1.5rem]"
                                      rows={Math.max(1, Math.ceil(step.length / 50))}
                                    />
                                    {scientificMode && idx === 0 && (
                                      <p className="text-[8px] leading-tight text-blue-400/40 font-sans italic max-w-sm">
                                        {ritual.scientificInterpretation.stepsTheory}
                                      </p>
                                    )}
                                  </div>
                               </div>
                            ))}
                            <button 
                              onClick={handleAddStep}
                              className="w-full py-2 border border-dashed border-earth-border rounded-xl text-[10px] uppercase text-earth-gold font-sans font-bold hover:bg-earth-gold/5 transition-colors flex items-center justify-center gap-2"
                            >
                               <Plus className="w-3 h-3" /> Append Sacred Step
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col md:flex-row justify-center gap-4">
                        <button onClick={() => setRitual(null)} className="btn-natural">Dissolve Draft</button>
                        <button 
                          onClick={saveToGrimoire} 
                          className={`btn-natural-filled flex items-center justify-center gap-2 transition-all min-w-[220px] ${savedSuccess ? 'bg-green-600/80 !border-green-600 !text-white !shadow-green-600/20' : ''}`}
                        >
                          {savedSuccess ? <><Check className="w-4 h-4" /> Saved to Grimoire</> : <><Save className="w-4 h-4" /> Commit to Grimoire</>}
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>
              ) : viewMode === 'grimoire' ? (
                <motion.div 
                  key="grimoire-view"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-8"
                >
                  <header className="text-center mb-8">
                    <h1 className="text-4xl italic text-earth-gold mb-2 font-bold tracking-tight">The Personal Grimoire</h1>
                    <p className="text-xs tracking-[0.2em] opacity-60 uppercase font-sans font-bold">Your collection of sacred workings and woven rites</p>
                  </header>

                  {grimoire.length === 0 ? (
                    <div className="natural-card bg-earth-card p-12 text-center">
                       <BookOpen className="w-12 h-12 text-earth-gold/20 mx-auto mb-4" />
                       <p className="italic opacity-50">Your grimoire is currently blank. Weave a ritual in the Lab to begin your collection.</p>
                       <button onClick={() => setViewMode('lab')} className="btn-natural mt-6">Enter Ritual Lab</button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4">
                       {grimoire.map((rite) => (
                         <div key={rite.id} className="natural-card bg-earth-card hover:border-earth-gold/30 transition-all p-6 group">
                            <div className="flex justify-between items-start mb-4">
                               <div>
                                  <h3 className="text-xl font-bold tracking-tight text-white mb-2 italic">{rite.title}</h3>
                                  <p className="text-[10px] uppercase font-sans opacity-40 font-bold tracking-widest leading-none">
                                     {new Date(rite.timestamp).toLocaleDateString()} • {rite.incantation.slice(0, 40)}...
                                  </p>
                               </div>
                               <div className="flex items-center gap-2">
                                  <button 
                                    onClick={() => { setRitual(rite); setViewMode('lab'); }}
                                    className="p-2 bg-earth-border/30 hover:bg-earth-gold/20 rounded-lg text-earth-gold transition-colors"
                                    title="Edit Rite"
                                  >
                                     <BookOpen className="w-4 h-4" />
                                  </button>
                                  <button 
                                    onClick={() => removeFromGrimoire(rite.id)}
                                    className="p-2 bg-earth-border/30 hover:bg-red-500/20 rounded-lg text-red-500/60 hover:text-red-500 transition-colors"
                                    title="Tear Page"
                                  >
                                     <Trash2 className="w-4 h-4" />
                                  </button>
                               </div>
                            </div>
                            <div className="grid grid-cols-3 gap-2 opacity-60 group-hover:opacity-100 transition-opacity">
                               <div className="text-[9px] font-sans uppercase font-bold text-earth-gold/60 truncate flex items-center gap-1"><Flame size={8}/> {rite.correspondences.candles[0] || 'None'}</div>
                               <div className="text-[9px] font-sans uppercase font-bold text-earth-gold/60 truncate flex items-center gap-1"><Leaf size={8}/> {rite.correspondences.herbs[0] || 'None'}</div>
                               <div className="text-[9px] font-sans uppercase font-bold text-earth-gold/60 truncate flex items-center gap-1"><Gem size={8}/> {rite.correspondences.crystals[0] || 'None'}</div>
                            </div>
                         </div>
                       ))}
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div 
                   key="sanctum-view"
                   initial={{ opacity: 0, y: 10 }}
                   animate={{ opacity: 1, y: 0 }}
                   exit={{ opacity: 0, y: -10 }}
                   className="space-y-12"
                >
                  <header className="text-center mb-8">
                    <h1 className="text-4xl italic text-earth-gold mb-2 font-bold tracking-tight">The Arcane Sanctum</h1>
                    <p className="text-xs tracking-[0.2em] opacity-60 uppercase font-sans font-bold">A chamber for reflection, manifestation, and focus</p>
                  </header>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="space-y-8">
                        <PsychicMirror intent={intent} />
                        <MantraSanctum intent={intent} />
                    </div>
                    <div className="space-y-8">
                        <SigilGenerator intent={intent || "Protection"} type={intent.toLowerCase().includes('protect') ? 'protection' : 'custom'} />
                        <div className="natural-card bg-earth-card p-8 border border-earth-border">
                            <h4 className="text-[10px] uppercase tracking-[0.3em] font-sans font-black text-earth-gold mb-4">Sanctum Guidance</h4>
                            <p className="text-sm italic leading-relaxed opacity-80 mb-4">
                                Use the **Mirror of Reflection** to witness the temporal shifts in your energy. The Oracle of Time will interpret the morphing of your past, present, and future avatars.
                            </p>
                            <p className="text-sm italic leading-relaxed opacity-80">
                                The **Sacred Sigil** generator binds your current intent into a geometric anchor. Focus on the Sigil while chanting the **Meditation Mantra** to ground your manifestation.
                            </p>
                        </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right Panel: Altar Library */}
        <aside className="w-64 border-l border-earth-border bg-earth-side p-6 hidden lg:flex flex-col shrink-0">
          <h3 className="text-[10px] uppercase tracking-[0.2em] text-earth-gold mb-4 font-sans font-bold">Psychic Oracle</h3>
          
          <div className="mb-8 p-5 natural-card bg-earth-gold/5 border-earth-gold/20 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-2 opacity-5 scale-150 rotate-12 group-hover:rotate-0 transition-transform duration-700 font-sans font-black pointer-events-none">PSY</div>
            <p className="text-[10px] uppercase text-earth-gold mb-3 font-sans font-bold flex items-center gap-2">
              <Wind className="w-3 h-3" />
              Intuition
            </p>
            <p className="text-xs leading-relaxed italic opacity-80 font-serif">
              {ritual ? ritual.psychicInsight : "The tides of destiny are shifting. Weave or edit a rite to focus the energy into psychic clarity."}
            </p>
          </div>

          <h3 className="text-[10px] uppercase tracking-[0.2em] text-earth-gold mb-4 font-sans font-bold">Sacred Tools</h3>
          <div className="space-y-3">
             <LibraryItem icon="Res" title="Frankincense" sub="Resin • Elevation" />
             <LibraryItem icon="Hlb" title="Black Salt" sub="Mineral • Ward" />
             <LibraryItem icon="Wnd" title="Athame" sub="Focus • Directive" />
          </div>

          <div className="mt-auto pt-6 border-t border-earth-border/30 opacity-40">
             <div className="flex items-center justify-between text-[8px] uppercase tracking-widest font-sans font-bold">
                <span>Shadow Depth</span>
                <span>Subtle</span>
             </div>
             <div className="h-0.5 w-full bg-earth-border mt-1">
                <div className="h-full w-1/3 bg-earth-gold"></div>
             </div>
          </div>
        </aside>
      </main>

      {/* Footer Status */}
      <footer className="h-8 bg-earth-side border-t border-earth-border px-6 flex items-center justify-between text-[9px] uppercase tracking-[0.2em] opacity-50 font-sans font-bold shrink-0">
        <div className="flex gap-4">
          <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-green-500/50"></div> Resonance: High</span>
          <span>Ritual Node: Active</span>
        </div>
        <span>Drafting Shadow Book v2.0</span>
      </footer>
    </div>
  );
}

function EditableCorrespondence({ 
  label, items, icon, onUpdate, onAdd, onRemove, onClear, scientificTheory 
}: { 
  label: string, items: string[], icon: ReactNode, onUpdate: (idx: number, val: string) => void, onAdd: () => void, onRemove: (idx: number) => void, onClear?: () => void, scientificTheory?: string
}) {
  return (
    <div className="p-4 rounded-2xl border border-earth-border bg-earth-deep/50 group flex flex-col h-full">
      <div className="flex justify-between items-center mb-3">
         <span className="flex items-center gap-2 text-[8px] text-earth-gold uppercase tracking-[0.2em] font-sans font-black whitespace-nowrap">
           {icon} {label}
         </span>
         <div className="flex items-center gap-1">
            {onClear && items.length > 0 && (
                <button onClick={onClear} className="p-1 text-red-500/20 hover:text-red-500 transition-colors" title="Clear All">
                    <Trash2 className="w-3 h-3" />
                </button>
            )}
            <button onClick={onAdd} className="p-1 text-earth-gold/40 hover:text-earth-gold transition-colors" title="Add Custom">
                <Plus className="w-3 h-3" />
            </button>
         </div>
      </div>
      <div className="space-y-2 flex-1">
        {items.map((it, i) => (
          <div key={i} className="flex items-center gap-1 group/item">
             <input 
               value={it}
               onChange={(e) => onUpdate(i, e.target.value)}
               className="text-[11px] font-medium italic opacity-80 bg-transparent outline-none focus:text-white transition-colors w-full border-b border-transparent focus:border-earth-gold/20"
             />
             <button onClick={() => onRemove(i)} className="text-red-500/0 group-hover/item:text-red-500/40 transition-colors hover:!text-red-500 shrink-0">
                <Trash className="w-2 h-2" />
             </button>
          </div>
        ))}
      </div>
      {scientificTheory && (
        <div className="mt-4 pt-3 border-t border-earth-border/10">
          <p className="text-[8px] leading-tight opacity-40 font-sans italic">{scientificTheory}</p>
        </div>
      )}
    </div>
  );
}

function LibraryItem({ icon, title, sub }: { icon: string, title: string, sub: string }) {
  return (
    <div className="p-3 rounded-xl border border-earth-border bg-earth-card flex items-center gap-3 hover:border-earth-gold/30 transition-colors group cursor-default">
      <div className="w-9 h-9 rounded-lg bg-earth-border/50 flex items-center justify-center italic text-earth-gold text-xs font-sans font-black group-hover:bg-earth-gold/10 transition-colors">{icon}</div>
      <div>
        <p className="text-[11px] font-bold tracking-tight">{title}</p>
        <p className="text-[9px] opacity-50 uppercase tracking-tight font-sans font-bold">{sub}</p>
      </div>
    </div>
  );
}
