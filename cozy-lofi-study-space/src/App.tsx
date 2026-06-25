/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Task, StudyStats, Theme } from './types';
import { themes } from './data';
import Header from './components/Header';
import Timer from './components/Timer';
import AudioPlayer from './components/AudioPlayer';
import TodoList from './components/TodoList';
import DeskBuddy from './components/DeskBuddy';
import StatsDashboard from './components/StatsDashboard';

const DEFAULT_STATS: StudyStats = {
  dailyMinutes: 0,
  completedSessions: 0,
  completedTasks: 0,
  streak: 1,
  lastStudyDate: '',
};

const SAMPLE_TASKS: Task[] = [
  {
    id: 'sample-1',
    title: 'Matematik limit ve türev sorularını tamamla',
    completed: false,
    focusSessions: 2,
    completedSessions: 0,
    category: 'ders',
    priority: 'high',
    createdAt: Date.now() - 7200000,
  },
  {
    id: 'sample-2',
    title: 'Lofi Study alanı tasarımını özelleştir',
    completed: false,
    focusSessions: 1,
    completedSessions: 1,
    category: 'kodlama',
    priority: 'medium',
    createdAt: Date.now() - 3600000,
  },
  {
    id: 'sample-3',
    title: 'Kitap okuma ve kelime analizi yap',
    completed: true,
    focusSessions: 1,
    completedSessions: 1,
    category: 'okuma',
    priority: 'low',
    createdAt: Date.now() - 1800000,
  }
];

export default function App() {
  const [lang, setLang] = useState<'tr' | 'en'>('tr');
  const [currentTheme, setCurrentTheme] = useState<Theme>(themes[0]);
  
  // Timer active tracking for Milo desk companion
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerMode, setTimerMode] = useState<'pomodoro' | 'short-break' | 'long-break' | 'countdown' | 'stopwatch'>('pomodoro');

  // Load state from localStorage
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('lofi_study_tasks');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return SAMPLE_TASKS;
  });

  const [stats, setStats] = useState<StudyStats>(() => {
    const saved = localStorage.getItem('lofi_study_stats');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Verify daily reset
        const todayStr = new Date().toISOString().split('T')[0];
        if (parsed.lastStudyDate !== todayStr) {
          // If a new day started, keep the streak and overall totals, but reset daily study mins and daily task count
          return {
            ...parsed,
            dailyMinutes: 0,
            completedTasks: 0,
          };
        }
        return parsed;
      } catch (e) { console.error(e); }
    }
    return DEFAULT_STATS;
  });

  // Save Tasks to localStorage on change
  useEffect(() => {
    localStorage.setItem('lofi_study_tasks', JSON.stringify(tasks));
    
    // Automatically keep completedTasks stat in sync
    const completedCount = tasks.filter(t => t.completed).length;
    setStats(prev => {
      const updated = { ...prev, completedTasks: completedCount };
      localStorage.setItem('lofi_study_stats', JSON.stringify(updated));
      return updated;
    });
  }, [tasks]);

  // Handle addition of a task
  const handleAddTask = (newTask: Omit<Task, 'id' | 'createdAt'>) => {
    const task: Task = {
      ...newTask,
      id: `task-${Date.now()}`,
      createdAt: Date.now(),
    };
    setTasks(prev => [task, ...prev]);
  };

  // Toggle completion
  const handleToggleTask = (id: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        return { ...t, completed: !t.completed };
      }
      return t;
    }));
  };

  // Delete task
  const handleDeleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  // Update Pomodoro session counters on a task
  const handleUpdatePomoCount = (id: string, increment: boolean) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        const newCount = increment 
          ? t.completedSessions + 1 
          : Math.max(0, t.completedSessions - 1);
        return { ...t, completedSessions: newCount };
      }
      return t;
    }));
  };

  // Increments when a timer is completed successfully
  const handleSessionComplete = (minutes: number) => {
    const todayStr = new Date().toISOString().split('T')[0];
    
    setStats(prev => {
      let currentStreak = prev.streak || 1;

      // Handle daily streaks
      if (prev.lastStudyDate) {
        const lastDate = new Date(prev.lastStudyDate);
        const today = new Date(todayStr);
        const diffTime = Math.abs(today.getTime() - lastDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
          // Studied consecutive days!
          currentStreak += 1;
        } else if (diffDays > 1) {
          // Streak broken
          currentStreak = 1;
        }
      } else {
        currentStreak = 1;
      }

      const updated = {
        ...prev,
        dailyMinutes: prev.dailyMinutes + minutes,
        completedSessions: prev.completedSessions + 1,
        streak: currentStreak,
        lastStudyDate: todayStr,
      };

      localStorage.setItem('lofi_study_stats', JSON.stringify(updated));
      return updated;
    });
  };

  // Sync Timer Mode to App for Companion reactions
  const handleTimerModeChange = (mode: typeof timerMode) => {
    setTimerMode(mode);
  };

  const handleTimerStatusChange = (running: boolean) => {
    setIsTimerRunning(running);
  };

  return (
    <div 
      className={`min-h-screen relative flex flex-col p-4 md:p-6 transition-all duration-700 bg-cover bg-center select-none ${currentTheme.bgClass}`}
      style={{ backgroundImage: `url(${currentTheme.bgUrl})` }}
    >
      {/* Decorative Blur and tint Overlay */}
      <div className={`absolute inset-0 transition-all duration-700 ${currentTheme.overlayColor}`} />

      {/* Background Atmosphere (Sophisticated Dark glowing blur points) */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#2D1B4E] rounded-full blur-[120px] opacity-25 pointer-events-none transition-all duration-1000" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#1A2B3C] rounded-full blur-[150px] opacity-20 pointer-events-none transition-all duration-1000" />

      {/* Grid Content wrapper */}
      <div className="relative z-10 w-full max-w-7xl mx-auto flex-1 flex flex-col gap-6">
        
        {/* Header Branding & Settings */}
        <Header 
          currentTheme={currentTheme} 
          onSelectTheme={setCurrentTheme} 
          lang={lang} 
          onChangeLang={setLang} 
        />

        {/* Dashboard Grid Workspace */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Column 1: Time, Music & Ambiance Controls (5/12 grid span) */}
          <div className="lg:col-span-5 flex flex-col gap-6 h-full">
            <div className="flex-1 min-h-[360px]">
              {/* Injecting proxy logic to listen to timer ticking changes */}
              <div className="h-full" onClick={(e) => {
                // Intercept clicks on start/stop/mode to update active status
                const target = e.target as HTMLElement;
                const playBtn = target.closest('#timer-play-pause');
                const modeBtn = target.closest('[id^="timer-mode-"]');
                const resetBtn = target.closest('#timer-reset');

                if (playBtn) {
                  // Small delay to capture timer state
                  setTimeout(() => {
                    const playText = playBtn.getAttribute('aria-label');
                    setIsTimerRunning(playText === 'Pause');
                  }, 50);
                }
                if (modeBtn) {
                  const mId = modeBtn.id.replace('timer-mode-', '') as typeof timerMode;
                  setTimerMode(mId);
                  setIsTimerRunning(false);
                }
                if (resetBtn) {
                  setIsTimerRunning(false);
                }
              }}>
                <Timer 
                  currentTheme={currentTheme} 
                  lang={lang} 
                  onSessionComplete={handleSessionComplete} 
                />
              </div>
            </div>
            
            <div className="min-h-[14rem]">
              <AudioPlayer 
                currentTheme={currentTheme} 
                lang={lang} 
              />
            </div>
          </div>

          {/* Column 2: Todo Interactive Task Manager (4/12 grid span) */}
          <div className="lg:col-span-4 h-full min-h-[400px]">
            <TodoList 
              tasks={tasks} 
              onAddTask={handleAddTask} 
              onToggleTask={handleToggleTask} 
              onDeleteTask={handleDeleteTask} 
              onUpdatePomo={handleUpdatePomoCount} 
              currentTheme={currentTheme} 
              lang={lang} 
            />
          </div>

          {/* Column 3: Desk Companion & Study Statistics (3/12 grid span) */}
          <div className="lg:col-span-3 flex flex-col gap-6 h-full min-h-[400px]">
            <div className="flex-1 min-h-[180px]">
              <DeskBuddy 
                isTimerRunning={isTimerRunning} 
                timerMode={timerMode} 
                lang={lang} 
                currentTheme={currentTheme}
              />
            </div>
            <div className="flex-1 min-h-[180px]">
              <StatsDashboard 
                stats={stats} 
                currentTheme={currentTheme} 
                lang={lang} 
              />
            </div>
          </div>

        </div>

        {/* AADS AD UNIT 2445647 */}
        <div id="aads-ad-container" className="w-full flex flex-col items-center justify-center gap-1.5 mt-2 mb-4 animate-fadeIn">
          <div className="text-[9px] text-zinc-600 tracking-wider uppercase font-mono">
            {lang === 'tr' ? 'Sponsorlu' : 'Sponsored'}
          </div>
          <div id="frame" style={{ width: '100%', margin: 'auto', position: 'relative', zIndex: 9999 }}>
            <iframe 
              data-aa="2445647" 
              src="https://acceptable.a-ads.com/2445647/?size=Adaptive"
              style={{ border: 0, padding: 0, width: '70%', height: '90px', overflow: 'hidden', display: 'block', margin: 'auto' }}
            />
          </div>
        </div>

      </div>
    </div>
  );
}
