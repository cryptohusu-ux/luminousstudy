/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  Award, 
  Flame, 
  ListTodo, 
  RefreshCw, 
  Clock, 
  Quote 
} from 'lucide-react';
import { Theme, StudyStats, StudyQuote } from '../types';
import { studyQuotes } from '../data';

interface StatsDashboardProps {
  stats: StudyStats;
  currentTheme: Theme;
  lang: 'tr' | 'en';
}

export default function StatsDashboard({ stats, currentTheme, lang }: StatsDashboardProps) {
  const [activeQuoteIdx, setActiveQuoteIdx] = useState(0);

  useEffect(() => {
    // Pick a random quote index on load
    const rand = Math.floor(Math.random() * studyQuotes.length);
    setActiveQuoteIdx(rand);
  }, []);

  const handleNextQuote = () => {
    setActiveQuoteIdx((prev) => (prev + 1) % studyQuotes.length);
  };

  const currentQuote = studyQuotes[activeQuoteIdx];

  // Calculate percentage of daily study goal (e.g., 120 minutes target)
  const dailyGoalMinutes = 120;
  const goalProgress = Math.min(100, Math.round((stats.dailyMinutes / dailyGoalMinutes) * 100));

  return (
    <div id="stats-widget" className={`backdrop-blur-md border border-white/5 rounded-[32px] md:rounded-[40px] p-6 shadow-2xl flex flex-col justify-between h-full transition-all duration-500 ${currentTheme.cardBg}`}>
      
      {/* Grid statistics metrics */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        
        {/* Today studied minutes */}
        <div className="p-3 bg-white/[0.01] border border-white/5 rounded-2xl flex items-center gap-3">
          <div className="p-2 rounded-xl" style={{ backgroundColor: `${currentTheme.primaryHex}15`, color: currentTheme.primaryHex }}>
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xl font-light text-white font-mono leading-none">
              {stats.dailyMinutes}
            </h4>
            <p className="text-[9px] text-zinc-400 mt-1 uppercase font-medium tracking-wider">
              {lang === 'tr' ? 'Dakika' : 'Minutes'}
            </p>
          </div>
        </div>

        {/* Sessions done */}
        <div className="p-3 bg-white/[0.01] border border-white/5 rounded-2xl flex items-center gap-3">
          <div className="p-2 rounded-xl" style={{ backgroundColor: `${currentTheme.primaryHex}15`, color: currentTheme.primaryHex }}>
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xl font-light text-white font-mono leading-none">
              {stats.completedSessions}
            </h4>
            <p className="text-[9px] text-zinc-400 mt-1 uppercase font-medium tracking-wider">
              {lang === 'tr' ? 'Seans' : 'Sessions'}
            </p>
          </div>
        </div>

        {/* Tasks done */}
        <div className="p-3 bg-white/[0.01] border border-white/5 rounded-2xl flex items-center gap-3">
          <div className="p-2 rounded-xl" style={{ backgroundColor: `${currentTheme.primaryHex}15`, color: currentTheme.primaryHex }}>
            <ListTodo className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xl font-light text-white font-mono leading-none">
              {stats.completedTasks}
            </h4>
            <p className="text-[9px] text-zinc-400 mt-1 uppercase font-medium tracking-wider">
              {lang === 'tr' ? 'Görev' : 'Tasks'}
            </p>
          </div>
        </div>

        {/* Study Streak days */}
        <div className="p-3 bg-white/[0.01] border border-white/5 rounded-2xl flex items-center gap-3">
          <div className="p-2 rounded-xl" style={{ backgroundColor: `${currentTheme.primaryHex}15`, color: currentTheme.primaryHex }}>
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xl font-light text-white font-mono leading-none">
              {stats.streak}
            </h4>
            <p className="text-[9px] text-zinc-400 mt-1 uppercase font-medium tracking-wider">
              {lang === 'tr' ? 'Günlük Seri' : 'Streak'}
            </p>
          </div>
        </div>

      </div>

      {/* Daily Progress Goal Target */}
      <div className="bg-white/[0.01] border border-white/5 rounded-2xl p-3 mb-4">
        <div className="flex items-center justify-between text-xs mb-1.5 font-medium text-zinc-400">
          <span>{lang === 'tr' ? 'Günlük Hedef Progress' : 'Daily Goal Progress'}</span>
          <span className="font-mono text-white">{stats.dailyMinutes}/{dailyGoalMinutes} dk ({goalProgress}%)</span>
        </div>
        <div className="w-full h-2 bg-white/[0.04] rounded-full overflow-hidden">
          <div 
            id="daily-goal-progressbar"
            className="h-full rounded-full transition-all duration-500 shadow-md"
            style={{ width: `${goalProgress}%`, backgroundColor: currentTheme.primaryHex }}
          />
        </div>
      </div>

      {/* Encouraging Quote container */}
      <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 relative overflow-hidden flex-1 flex flex-col justify-between">
        <div className="absolute top-2 right-2 text-zinc-900 pointer-events-none">
          <Quote className="w-12 h-12 stroke-[4]" />
        </div>
        
        <div className="z-10 relative pr-6">
          <p className="text-xs text-white leading-relaxed font-light italic">
            "{lang === 'tr' ? currentQuote.textTr : currentQuote.text}"
          </p>
          <p className="text-[10px] text-zinc-400 mt-2 font-medium">
            — {currentQuote.author}
          </p>
        </div>

        <div className="flex justify-end mt-2 z-10">
          <button
            id="refresh-quote-btn"
            onClick={handleNextQuote}
            className="p-1 rounded-lg bg-white/[0.03] hover:bg-white/10 text-zinc-400 hover:text-white transition-all flex items-center justify-center border border-white/5"
            title={lang === 'tr' ? 'Başka Söz Göster' : 'Get Another Quote'}
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

    </div>
  );
}
