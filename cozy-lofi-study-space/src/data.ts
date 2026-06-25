/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LofiTrack, AmbientSound, StudyQuote, Theme } from './types';

export const lofiTracks: LofiTrack[] = [
  {
    id: 'track-1',
    title: 'Morning Breeze',
    artist: 'SoundHelix Ambient',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    coverUrl: 'https://images.unsplash.com/photo-1518173946687-a4c8a383392e?auto=format&fit=crop&w=150&q=80',
  },
  {
    id: 'track-2',
    title: 'Dreaming Big',
    artist: 'SoundHelix Chillout',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    coverUrl: 'https://images.unsplash.com/photo-1494905998402-395d579af36f?auto=format&fit=crop&w=150&q=80',
  },
  {
    id: 'track-3',
    title: 'Cat Walk',
    artist: 'SoundHelix Lofi Hop',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    coverUrl: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=150&q=80',
  },
  {
    id: 'track-4',
    title: 'Forest Chill',
    artist: 'SoundHelix Acoustic',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    coverUrl: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=150&q=80',
  },
  {
    id: 'track-5',
    title: 'Slow Motion',
    artist: 'SoundHelix Deep Lofi',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    coverUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=150&q=80',
  }
];

export const ambientSounds: AmbientSound[] = [
  {
    id: 'rain',
    name: 'Rain',
    nameTr: 'Yağmur',
    icon: 'CloudRain',
    url: 'https://raw.githubusercontent.com/gregorygaines/lofi-cozy-space/main/public/sounds/rain.mp3',
    volume: 0.4,
    isPlaying: false,
  },
  {
    id: 'cafe',
    name: 'Cozy Cafe',
    nameTr: 'Sıcak Kafe',
    icon: 'Coffee',
    url: 'https://raw.githubusercontent.com/gregorygaines/lofi-cozy-space/main/public/sounds/cafe.mp3',
    volume: 0.3,
    isPlaying: false,
  },
  {
    id: 'campfire',
    name: 'Campfire',
    nameTr: 'Kamp Ateşi',
    icon: 'Flame',
    url: 'https://raw.githubusercontent.com/gregorygaines/lofi-cozy-space/main/public/sounds/fireplace.mp3',
    volume: 0.4,
    isPlaying: false,
  },
  {
    id: 'wind',
    name: 'Forest Wind',
    nameTr: 'Orman Rüzgarı',
    icon: 'Waves',
    url: 'https://raw.githubusercontent.com/gregorygaines/lofi-cozy-space/main/public/sounds/forest.mp3',
    volume: 0.3,
    isPlaying: false,
  },
  {
    id: 'keyboard',
    name: 'Keyboard Typing',
    nameTr: 'Klavye Sesi',
    icon: 'Keyboard',
    url: 'https://raw.githubusercontent.com/gregorygaines/lofi-cozy-space/main/public/sounds/keyboard.mp3',
    volume: 0.2,
    isPlaying: false,
  }
];

export const themes: Theme[] = [
  {
    id: 'sophisticated-dark',
    name: 'Sophisticated Dark',
    nameTr: 'Sofistike Karanlık',
    bgUrl: '/src/assets/images/lofi_rain_night_1782384191221.jpg',
    overlayColor: 'bg-[#0A0B10]/85 backdrop-blur-[2px]',
    primaryColor: 'text-[#C5A572]',
    primaryHex: '#C5A572',
    accentBg: 'bg-[#C5A572]/10 border-[#C5A572]/20',
    accentBorder: 'border-[#C5A572]/30 hover:border-[#C5A572]/60',
    bgClass: 'bg-[#0A0B10]',
    cardBg: 'bg-white/[0.02]',
    textColor: 'text-[#E0D8D0]',
  },
  {
    id: 'rainy-night',
    name: 'Rainy Night Desk',
    nameTr: 'Yağmurlu Gece Odası',
    bgUrl: '/src/assets/images/lofi_rain_night_1782384191221.jpg',
    overlayColor: 'bg-[#0a0f1d]/85 backdrop-blur-[2px]',
    primaryColor: 'text-indigo-300',
    primaryHex: '#A5B4FC',
    accentBg: 'bg-indigo-500/10 border-indigo-500/20',
    accentBorder: 'border-indigo-500/30 hover:border-indigo-500/60',
    bgClass: 'bg-[#0a0f1d]',
    cardBg: 'bg-white/[0.03]',
    textColor: 'text-zinc-200',
  },
  {
    id: 'sunny-cafe',
    name: 'Warm Sunlit Cafe',
    nameTr: 'Güneşli Sıcak Kafe',
    bgUrl: '/src/assets/images/lofi_sunny_cafe_1782384205463.jpg',
    overlayColor: 'bg-[#18110a]/80 backdrop-blur-[1.5px]',
    primaryColor: 'text-amber-400',
    primaryHex: '#FBBF24',
    accentBg: 'bg-amber-500/10 border-amber-500/20',
    accentBorder: 'border-amber-500/30 hover:border-amber-500/60',
    bgClass: 'bg-[#18110a]',
    cardBg: 'bg-white/[0.03]',
    textColor: 'text-orange-100/90',
  },
  {
    id: 'starry-cabin',
    name: 'Starry Cabin',
    nameTr: 'Yıldızlı Dağ Evi',
    bgUrl: '/src/assets/images/lofi_starry_cabin_1782384217361.jpg',
    overlayColor: 'bg-[#0e0a1a]/85 backdrop-blur-[2px]',
    primaryColor: 'text-violet-300',
    primaryHex: '#C4B5FD',
    accentBg: 'bg-violet-500/10 border-violet-500/20',
    accentBorder: 'border-violet-500/30 hover:border-violet-500/60',
    bgClass: 'bg-[#0e0a1a]',
    cardBg: 'bg-white/[0.03]',
    textColor: 'text-violet-100',
  }
];

export const studyQuotes: StudyQuote[] = [
  {
    text: "Focus is a muscle, and you are building it right now.",
    textTr: "Odaklanma bir kastır ve şu anda onu güçlendiriyorsun.",
    author: "Unknown"
  },
  {
    text: "Deep work is not about working more, but working deeply.",
    textTr: "Derin çalışma daha çok çalışmak değil, daha derin çalışmaktır.",
    author: "Cal Newport"
  },
  {
    text: "It always seems impossible until it's done.",
    textTr: "Yapılana kadar her şey imkansız görünür.",
    author: "Nelson Mandela"
  },
  {
    text: "The secret of getting ahead is getting started.",
    textTr: "Öne geçmenin sırrı başlamaktır.",
    author: "Mark Twain"
  },
  {
    text: "Your mind is for having ideas, not holding them.",
    textTr: "Zihniniz fikir üretmek içindir, onları saklamak için değil.",
    author: "David Allen"
  },
  {
    text: "Great things are done by a series of small things brought together.",
    textTr: "Büyük işler, bir araya getirilen küçük işlerin serisiyle başlar.",
    author: "Vincent Van Gogh"
  }
];
