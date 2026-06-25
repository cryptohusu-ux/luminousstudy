/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  focusSessions: number; // Planned pomodoros
  completedSessions: number; // Completed pomodoros
  category: 'ders' | 'kodlama' | 'tasarım' | 'okuma' | 'genel';
  priority: 'low' | 'medium' | 'high';
  createdAt: number;
}

export interface LofiTrack {
  id: string;
  title: string;
  artist: string;
  url: string;
  coverUrl: string;
}

export interface AmbientSound {
  id: string;
  name: string;
  nameTr: string;
  icon: string; // Lucide icon name
  url: string;
  volume: number;
  isPlaying: boolean;
}

export interface StudyStats {
  dailyMinutes: number;
  completedSessions: number;
  completedTasks: number;
  streak: number;
  lastStudyDate: string; // YYYY-MM-DD
}

export interface StudyQuote {
  text: string;
  textTr: string;
  author: string;
}

export interface Theme {
  id: string;
  name: string;
  nameTr: string;
  bgUrl: string;
  overlayColor: string; // Tailwind class like bg-black/40
  primaryColor: string; // Tailwind class like text-amber-400
  primaryHex: string; // Hex color like #C5A572
  accentBg: string; // Tailwind class like bg-amber-500/20
  accentBorder: string; // Tailwind border class
  bgClass: string; // like bg-[#0A0B10]
  cardBg: string; // like bg-white/[0.02]
  textColor: string; // like text-[#E0D8D0]
}
