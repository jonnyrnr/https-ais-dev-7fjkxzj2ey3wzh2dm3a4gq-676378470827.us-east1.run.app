// Coven text generation. With a visitor-saved Gemini key (🔑 button) it asks Gemini via REST;
// without one, or if Google refuses, it builds the text from a built-in library and says so.
import { geminiJSON, geminiText, hasGeminiKey, errorText } from '../lib/gemini';

export interface RitualResponse {
  id: string;
  title: string;
  incantation: string;
  steps: string[];
  correspondences: { candles: string[]; herbs: string[]; crystals: string[] };
  psychicInsight: string;
  scientificInterpretation: { summary: string; correspondencesTheory: string; stepsTheory: string };
  timestamp: number;
  source?: 'gemini' | 'built-in';
  notice?: string;
}

/** Label for the last generation, shown under results ("" when Gemini wrote it). */
export let lastNotice = '';
const builtInNote = (err?: unknown) => err
  ? `Gemini error: ${errorText(err)} Showing built-in text instead.`
  : 'Built-in text (no AI key). Add a Gemini key with the 🔑 button for AI-written results.';

const THEMES: Record<string, { words: RegExp; candles: string[]; herbs: string[]; crystals: string[]; verb: string; image: string }> = {
  protection: { words: /protect|shield|safe|ward|boundar/i, candles: ['Black', 'White'], herbs: ['Rosemary', 'Salt', 'Bay leaf'], crystals: ['Black tourmaline', 'Obsidian'], verb: 'guard', image: 'a ring of quiet stone' },
  prosperity: { words: /money|wealth|prosper|abundan|job|work|career/i, candles: ['Green', 'Gold'], herbs: ['Basil', 'Cinnamon', 'Mint'], crystals: ['Citrine', 'Pyrite'], verb: 'gather', image: 'a river that keeps arriving' },
  healing: { words: /heal|health|grief|rest|recover|calm|anx/i, candles: ['Blue', 'White'], herbs: ['Lavender', 'Chamomile', 'Eucalyptus'], crystals: ['Amethyst', 'Clear quartz'], verb: 'mend', image: 'warm water over old wounds' },
  love: { words: /love|self|harmony|heart|relationship|friend/i, candles: ['Pink', 'Red'], herbs: ['Rose petals', 'Jasmine', 'Vanilla'], crystals: ['Rose quartz', 'Rhodonite'], verb: 'open', image: 'a door left kindly ajar' },
  clarity: { words: /clarity|focus|intuition|psychic|decide|insight|study/i, candles: ['Purple', 'Silver'], herbs: ['Mugwort', 'Peppermint', 'Sage'], crystals: ['Lapis lazuli', 'Fluorite'], verb: 'see', image: 'a lantern lifting fog' },
  creativity: { words: /creat|art|music|inspir|write|fire/i, candles: ['Orange', 'Yellow'], herbs: ['Ginger', 'Orange peel', 'Clove'], crystals: ['Carnelian', 'Sunstone'], verb: 'kindle', image: 'a spark finding dry tinder' },
};
const themeFor = (intent: string) => Object.values(THEMES).find(t => t.words.test(intent)) || THEMES.clarity;

function localRitual(intent: string, moonPhase: string, sabbat: string, notice: string): RitualResponse {
  const t = themeFor(intent);
  const waxing = /wax|new|first/i.test(moonPhase);
  return {
    id: crypto.randomUUID(), timestamp: Date.now(), source: 'built-in', notice,
    title: `${moonPhase} Rite to ${t.verb[0].toUpperCase() + t.verb.slice(1)}: ${intent.slice(0, 40)}`,
    incantation: `By the ${moonPhase.toLowerCase()} and the turning toward ${sabbat}, I ${t.verb} what I name: ${intent}. Like ${t.image}, so it is.`,
    steps: [
      `Clear a small space and light the ${t.candles[0].toLowerCase()} candle.`,
      `Hold the ${t.crystals[0].toLowerCase()} and take five slow breaths, four counts in and six out.`,
      `Say your intent aloud once: "${intent}".`,
      `Scatter or burn a pinch of ${t.herbs[0].toLowerCase()} while reading the incantation three times.`,
      waxing ? 'Write one small action you will take this week and keep the paper by your bed.' : 'Write what you are releasing on paper, fold it away from you, and set it aside.',
      'Close by thanking the space and snuffing (not blowing out) the candle.',
    ],
    correspondences: { candles: t.candles, herbs: t.herbs, crystals: t.crystals },
    psychicInsight: `The ${moonPhase.toLowerCase()} favours ${waxing ? 'beginnings and building' : 'release and review'}; work with that tide rather than against it.`,
    scientificInterpretation: {
      summary: 'Ritual works as structured attention: a set time, place and script turn a vague wish into a rehearsed intention.',
      correspondencesTheory: 'Colours, scents and objects act as sensory anchors (classical conditioning), so returning to them later re-cues the same calm, focused state.',
      stepsTheory: 'Slow exhale-weighted breathing raises vagal tone; saying and writing the intent uses the generation and implementation-intention effects that make follow-through more likely.',
    },
  };
}

const MANTRAS = ['I breathe in stillness, I breathe out fear.', 'Rooted like stone, open like sky.', 'Each breath returns me home.', 'I am the calm beneath the wave.', 'Soft body, clear mind, steady heart.'];
const READINGS = [
  'The {m} shows a path half-lit: what you began quietly is ready to be said aloud.',
  'Under the {m}, an old pattern loosens. Let one thing go and notice what fills the space.',
  'The {m} asks for patience; the answer you want is already on its way, slower than you would like.',
];

export async function generateMantra(intent: string): Promise<string> {
  if (!hasGeminiKey()) { lastNotice = builtInNote(); return MANTRAS[Math.floor(Math.random() * MANTRAS.length)]; }
  try {
    const t = await geminiText(`Write one calming meditation mantra (max 10 words) for this intent: ${intent}. Poetic and rhythmic, for slow breathing. Reply with the mantra only.`, { temperature: 0.9, maxOutputTokens: 60 });
    lastNotice = ''; return t.replace(/["*]/g, '').trim();
  } catch (e) { lastNotice = builtInNote(e); return MANTRAS[Math.floor(Math.random() * MANTRAS.length)]; }
}

export async function generatePsychicReading(intent: string, moonPhase: string): Promise<string> {
  const local = () => READINGS[Math.floor(Math.random() * READINGS.length)].replace('{m}', moonPhase.toLowerCase()) + (intent ? ` On "${intent}": trust the next small step.` : '');
  if (!hasGeminiKey()) { lastNotice = builtInNote(); return local(); }
  try {
    const t = await geminiText(`As a gentle oracle, give a short reflective reading (max 3 sentences) for the intent "${intent}" under the ${moonPhase}. Ethereal but kind; no predictions about health or money.`, { temperature: 0.9, maxOutputTokens: 200 });
    lastNotice = ''; return t.trim();
  } catch (e) { lastNotice = builtInNote(e); return local(); }
}

export async function generateRitual(intent: string, moonPhase: string, sabbat: string): Promise<RitualResponse> {
  if (!hasGeminiKey()) { lastNotice = builtInNote(); return localRitual(intent, moonPhase, sabbat, lastNotice); }
  try {
    const S = { type: 'STRING' }, A = { type: 'ARRAY', items: S };
    const parsed = await geminiJSON<Omit<RitualResponse, 'id' | 'timestamp'>>(
      `Create a grounded ritual. Intent: ${intent}. Moon phase: ${moonPhase}. Nearest sabbat: ${sabbat}. Include a poetic incantation, 5-7 clear steps, correspondences (candles, herbs, crystals), a brief psychic insight, and a scientific interpretation (psychology/neuroscience: priming, entrainment, anchors).`,
      { system: 'You are an experienced Wiccan practitioner who also explains rituals in psychological terms.', temperature: 0.85,
        schema: { type: 'OBJECT', properties: { title: S, incantation: S, steps: A, correspondences: { type: 'OBJECT', properties: { candles: A, herbs: A, crystals: A }, required: ['candles', 'herbs', 'crystals'] }, psychicInsight: S, scientificInterpretation: { type: 'OBJECT', properties: { summary: S, correspondencesTheory: S, stepsTheory: S }, required: ['summary', 'correspondencesTheory', 'stepsTheory'] } }, required: ['title', 'incantation', 'steps', 'correspondences', 'psychicInsight', 'scientificInterpretation'] } });
    if (!parsed?.title || !Array.isArray(parsed.steps)) throw new Error('Gemini returned an incomplete ritual.');
    lastNotice = '';
    return { ...parsed, id: crypto.randomUUID(), timestamp: Date.now(), source: 'gemini' };
  } catch (e) { lastNotice = builtInNote(e); return localRitual(intent, moonPhase, sabbat, lastNotice); }
}
