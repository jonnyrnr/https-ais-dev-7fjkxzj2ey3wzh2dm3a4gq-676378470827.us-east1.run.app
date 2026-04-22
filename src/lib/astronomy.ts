/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Simple Moon Phase Calculation (Aproximate)
export function getMoonPhase(date: Date) {
  const lp = 2551443; 
  const now = new Date(date.getTime());
  const new_moon = new Date(1970, 0, 7, 20, 35, 0);
  const phase = ((now.getTime() - new_moon.getTime()) / 1000) % lp;
  const days = Math.floor(phase / (24 * 3600));
  
  if (days < 1.84566) return { name: 'New Moon', icon: '🌑' };
  if (days < 5.53699) return { name: 'Waxing Crescent', icon: '🌒' };
  if (days < 9.22831) return { name: 'First Quarter', icon: '🌓' };
  if (days < 12.91963) return { name: 'Waxing Gibbous', icon: '🌔' };
  if (days < 16.61096) return { name: 'Full Moon', icon: '🌕' };
  if (days < 20.30228) return { name: 'Waning Gibbous', icon: '🌖' };
  if (days < 23.99361) return { name: 'Third Quarter', icon: '🌗' };
  if (days < 27.68493) return { name: 'Waning Crescent', icon: '🌘' };
  return { name: 'New Moon', icon: '🌑' };
}

export const SABBATS = [
  { name: 'Samhain', date: { month: 9, day: 31 } }, // Oct 31
  { name: 'Yule', date: { month: 11, day: 21 } }, // Dec 21 approx
  { name: 'Imbolc', date: { month: 1, day: 1 } }, // Feb 1
  { name: 'Ostara', date: { month: 2, day: 20 } }, // Mar 20 approx
  { name: 'Beltane', date: { month: 4, day: 1 } }, // May 1
  { name: 'Litha', date: { month: 5, day: 21 } }, // Jun 21 approx
  { name: 'Lughnasadh', date: { month: 7, day: 1 } }, // Aug 1
  { name: 'Mabon', date: { month: 8, day: 21 } }, // Sep 21 approx
];

export function getNearestSabbat(date: Date) {
  const month = date.getMonth();
  const day = date.getDate();
  
  // Simple check for nearest
  for (let i = 0; i < SABBATS.length; i++) {
    const s = SABBATS[i];
    if (month < s.date.month || (month === s.date.month && day <= s.date.day)) {
      return s;
    }
  }
  return SABBATS[0]; // Wrap around to Samhain
}
