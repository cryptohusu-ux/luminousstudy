/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Clock, Zap, Coffee, Award, Bell } from 'lucide-react';
import { Theme } from '../types';

interface TimerProps {
  currentTheme: Theme;
  lang: 'tr' | 'en';
  onSessionComplete: (minutes: number) => void;
}

type TimerMode = 'pomodoro' | 'short-break' | 'long-break' | 'countdown' | 'stopwatch';

export default function Timer({ currentTheme, lang, onSessionComplete }: TimerProps) {
  const [mode, setMode] = useState<TimerMode>('pomodoro');
  
  // Pomodoro custom settings
  const [pomoTime, setPomoTime] = useState(25);
  const [shortBreakTime, setShortBreakTime] = useState(5);
  const [longBreakTime, setLongBreakTime] = useState(15);
  
  // Custom Countdown Settings
  const [customMinutes, setCustomMinutes] = useState(10);

  // Core Timer State
  const [timeLeft, setTimeLeft] = useState(25 * 60); // in seconds
  const [isRunning, setIsRunning] = useState(false);
  
  // Stopwatch State
  const [stopwatchTime, setStopwatchTime] = useState(0); // in deciseconds (1/10s)
  const [stopwatchLaps, setStopwatchLaps] = useState<string[]>([]);

  // Clock state
  const [currentTime, setCurrentTime] = useState(new Date());

  // Refs
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const alarmRef = useRef<HTMLAudioElement | null>(null);

  // Live Digital Clock Effect
  useEffect(() => {
    const clockInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(clockInterval);
  }, []);

  // Initialize Alarm audio
  useEffect(() => {
    alarmRef.current = new Audio('https://www.soundjay.com/misc/sounds/bell-ringing-05.mp3');
    alarmRef.current.volume = 0.5;
    return () => {
      if (alarmRef.current) alarmRef.current.pause();
    };
  }, []);

  // Reset/Set Time based on active mode
  useEffect(() => {
    setIsRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);

    if (mode === 'pomodoro') {
      setTimeLeft(pomoTime * 60);
    } else if (mode === 'short-break') {
      setTimeLeft(shortBreakTime * 60);
    } else if (mode === 'long-break') {
      setTimeLeft(longBreakTime * 60);
    } else if (mode === 'countdown') {
      setTimeLeft(customMinutes * 60);
    } else if (mode === 'stopwatch') {
      setStopwatchTime(0);
      setStopwatchLaps([]);
    }
  }, [mode, pomoTime, shortBreakTime, longBreakTime, customMinutes]);

  // Document Title timer sync
  useEffect(() => {
    if (mode === 'stopwatch') {
      document.title = isRunning ? `⏱️ ${formatStopwatch(stopwatchTime)} | Lofi Space` : 'Cozy Lofi Study Space';
      return;
    }

    const minutesStr = Math.floor(timeLeft / 60);
    const secondsStr = timeLeft % 60;
    const formatted = `${minutesStr}:${secondsStr < 10 ? '0' : ''}${secondsStr}`;
    
    let label = 'Çalışma';
    if (mode === 'short-break' || mode === 'long-break') label = 'Mola';
    else if (mode === 'countdown') label = 'Geri Sayım';

    if (isRunning) {
      document.title = `[${formatted}] ${label} | Lofi Space`;
    } else {
      document.title = 'Cozy Lofi Study Space';
    }
  }, [timeLeft, isRunning, mode, stopwatchTime]);

  // Core countdown ticker effect
  useEffect(() => {
    if (isRunning) {
      if (mode === 'stopwatch') {
        // Stopwatch Tick (every 100ms)
        intervalRef.current = setInterval(() => {
          setStopwatchTime(prev => prev + 1);
        }, 100);
      } else {
        // Countdown Tick (every 1000ms)
        intervalRef.current = setInterval(() => {
          setTimeLeft(prev => {
            if (prev <= 1) {
              handleTimerComplete();
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      }
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, mode]);

  const handleTimerComplete = () => {
    setIsRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    
    // Play sound
    if (alarmRef.current) {
      alarmRef.current.currentTime = 0;
      alarmRef.current.play().catch(e => console.log('Alarm sound block:', e));
    }

    // Call stats update
    if (mode === 'pomodoro') {
      onSessionComplete(pomoTime);
    } else if (mode === 'countdown') {
      onSessionComplete(customMinutes);
    }

    // Alert user
    alert(lang === 'tr' ? 'Süre doldu! Harika çalıştın. 🎉' : 'Time is up! Great job working. 🎉');
  };

  const handleStartPause = () => {
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    if (mode === 'pomodoro') {
      setTimeLeft(pomoTime * 60);
    } else if (mode === 'short-break') {
      setTimeLeft(shortBreakTime * 60);
    } else if (mode === 'long-break') {
      setTimeLeft(longBreakTime * 60);
    } else if (mode === 'countdown') {
      setTimeLeft(customMinutes * 60);
    } else if (mode === 'stopwatch') {
      setStopwatchTime(0);
      setStopwatchLaps([]);
    }
  };

  const handleAddLap = () => {
    if (mode === 'stopwatch' && stopwatchTime > 0) {
      setStopwatchLaps(prev => [formatStopwatch(stopwatchTime), ...prev].slice(0, 5));
    }
  };

  const handleAdjustTime = (amountSeconds: number) => {
    if (mode === 'stopwatch') return;
    setTimeLeft(prev => {
      const target = prev + amountSeconds;
      return target < 0 ? 0 : target;
    });
  };

  // Calculations for Ring progress
  const getProgressPercent = () => {
    if (mode === 'stopwatch') return 100;
    
    let total = 25 * 60;
    if (mode === 'pomodoro') total = pomoTime * 60;
    else if (mode === 'short-break') total = shortBreakTime * 60;
    else if (mode === 'long-break') total = longBreakTime * 60;
    else if (mode === 'countdown') total = customMinutes * 60;

    return (timeLeft / total) * 100;
  };

  const formatCountdown = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const formatStopwatch = (deciseconds: number) => {
    const totalSecs = Math.floor(deciseconds / 10);
    const m = Math.floor(totalSecs / 60);
    const s = totalSecs % 60;
    const ds = deciseconds % 10;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${ds}`;
  };

  const formattedClock = currentTime.toLocaleTimeString(lang === 'tr' ? 'tr-TR' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });

  const formattedDate = currentTime.toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div id="timer-widget" className={`backdrop-blur-md border border-white/5 rounded-[32px] md:rounded-[40px] p-8 shadow-2xl flex flex-col justify-between h-full transition-all duration-500 ${currentTheme.cardBg}`}>
      
      {/* Dynamic Digital Clock & Date */}
      <div className="text-center mb-4">
        <h2 className="text-4xl font-light tracking-[0.15em] text-white font-mono">
          {formattedClock}
        </h2>
        <p className="text-[10px] text-zinc-400 mt-1.5 font-light uppercase tracking-widest">
          {formattedDate}
        </p>
      </div>

      {/* Modes Grid Selector */}
      <div className="grid grid-cols-5 gap-1 p-1 bg-white/[0.03] rounded-2xl border border-white/5 text-xs mb-5">
        {[
          { key: 'pomodoro', name: 'Pomodoro', nameTr: 'Pomo' },
          { key: 'short-break', name: 'Short Break', nameTr: 'Kısa Ara' },
          { key: 'long-break', name: 'Long Break', nameTr: 'Uzun Ara' },
          { key: 'countdown', name: 'Countdown', nameTr: 'Süre' },
          { key: 'stopwatch', name: 'Stopwatch', nameTr: 'Kronometre' },
        ].map((item) => (
          <button
            key={item.key}
            id={`timer-mode-${item.key}`}
            onClick={() => setMode(item.key as TimerMode)}
            className={`py-1.5 rounded-xl transition-all text-[10px] font-medium tracking-wide ${
              mode === item.key 
                ? 'text-white shadow-sm' 
                : 'text-zinc-400 hover:text-white'
            }`}
            style={mode === item.key ? { backgroundColor: `${currentTheme.primaryHex}20`, border: `1px solid ${currentTheme.primaryHex}35` } : {}}
          >
            {lang === 'tr' ? item.nameTr : item.name}
          </button>
        ))}
      </div>

      {/* Circle Clock Visualizer */}
      <div className="flex-1 flex flex-col items-center justify-center py-2 relative">
        <div className="relative w-44 h-44 flex items-center justify-center">
          
          {/* Circular progress SVG */}
          <svg className="w-full h-full -rotate-90">
            <circle
              cx="88"
              cy="88"
              r="80"
              className="stroke-white/[0.03] fill-none"
              strokeWidth="4"
            />
            {mode !== 'stopwatch' && (
              <circle
                cx="88"
                cy="88"
                r="80"
                className="fill-none transition-all duration-300"
                stroke={currentTheme.primaryHex}
                strokeWidth="4"
                strokeDasharray={2 * Math.PI * 80}
                strokeDashoffset={2 * Math.PI * 80 * (1 - getProgressPercent() / 100)}
                strokeLinecap="round"
              />
            )}
          </svg>

          {/* Time digits */}
          <div className="absolute text-center">
            {mode === 'stopwatch' ? (
              <div className="text-3xl font-light text-white tracking-tight font-mono">
                {formatStopwatch(stopwatchTime)}
              </div>
            ) : (
              <div className="text-4.5xl font-light text-white tracking-tight font-mono">
                {formatCountdown(timeLeft)}
              </div>
            )}
            
            <div className="text-[9px] uppercase font-semibold tracking-wider text-zinc-400 mt-1.5 flex items-center justify-center gap-1 transition-colors duration-500" style={{ color: `${currentTheme.primaryHex}dd` }}>
              {mode === 'pomodoro' && <Zap className="w-3 h-3" />}
              {mode === 'short-break' && <Coffee className="w-3 h-3" />}
              {mode === 'long-break' && <Coffee className="w-3 h-3" />}
              {mode === 'countdown' && <Clock className="w-3 h-3" />}
              {mode === 'stopwatch' && <Award className="w-3 h-3" />}
              
              <span>
                {mode === 'pomodoro' && (lang === 'tr' ? 'Çalışma' : 'Study')}
                {mode === 'short-break' && (lang === 'tr' ? 'Kısa Ara' : 'Break')}
                {mode === 'long-break' && (lang === 'tr' ? 'Uzun Ara' : 'Break')}
                {mode === 'countdown' && (lang === 'tr' ? 'Geri Sayım' : 'Timer')}
                {mode === 'stopwatch' && (lang === 'tr' ? 'Kronometre' : 'Stopwatch')}
              </span>
            </div>
          </div>
        </div>

        {/* Plus / Minus Adjusters (Only active during non-stopwatch mode) */}
        {mode !== 'stopwatch' && (
          <div className="flex gap-2 mt-4">
            <button
              id="time-decrease-1m"
              onClick={() => handleAdjustTime(-60)}
              className="text-[10px] px-2.5 py-1 rounded-xl bg-white/[0.02] hover:bg-white/5 border border-white/5 text-zinc-400 hover:text-white transition-all font-medium"
            >
              -1m
            </button>
            <button
              id="time-decrease-5m"
              onClick={() => handleAdjustTime(-300)}
              className="text-[10px] px-2.5 py-1 rounded-xl bg-white/[0.02] hover:bg-white/5 border border-white/5 text-zinc-400 hover:text-white transition-all font-medium"
            >
              -5m
            </button>
            <button
              id="time-increase-5m"
              onClick={() => handleAdjustTime(300)}
              className="text-[10px] px-2.5 py-1 rounded-xl bg-white/[0.02] hover:bg-white/5 border border-white/5 text-zinc-400 hover:text-white transition-all font-medium"
            >
              +5m
            </button>
            <button
              id="time-increase-1m"
              onClick={() => handleAdjustTime(60)}
              className="text-[10px] px-2.5 py-1 rounded-xl bg-white/[0.02] hover:bg-white/5 border border-white/5 text-zinc-400 hover:text-white transition-all font-medium"
            >
              +1m
            </button>
          </div>
        )}
      </div>

      {/* Lap lists during stopwatch */}
      {mode === 'stopwatch' && stopwatchLaps.length > 0 && (
        <div className="h-16 overflow-y-auto mb-2 text-center text-xs text-zinc-400 font-mono flex flex-col items-center">
          {stopwatchLaps.map((lap, index) => (
            <div key={index} className="flex gap-2">
              <span>Lap {stopwatchLaps.length - index}:</span>
              <span className="text-white font-semibold">{lap}</span>
            </div>
          ))}
        </div>
      )}

      {/* Main Trigger Buttons */}
      <div className="flex gap-4 mt-2">
        <button
          id="timer-reset"
          onClick={handleReset}
          className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl border border-white/5 hover:bg-white/5 text-zinc-400 hover:text-white transition-all font-medium text-xs uppercase tracking-wider"
          aria-label="Reset Timer"
        >
          <RotateCcw className="w-4 h-4" />
          {lang === 'tr' ? 'Sıfırla' : 'Reset'}
        </button>

        <button
          id="timer-play-pause"
          onClick={handleStartPause}
          className="flex-1 py-3.5 rounded-2xl font-semibold text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
          style={{ backgroundColor: currentTheme.primaryHex, color: '#0A0B10' }}
          aria-label={isRunning ? "Pause" : "Start"}
        >
          {isRunning ? (
            <>
              <Pause className="w-4 h-4" style={{ fill: '#0A0B10' }} />
              {lang === 'tr' ? 'Durdur' : 'Pause'}
            </>
          ) : (
            <>
              <Play className="w-4 h-4" style={{ fill: '#0A0B10' }} />
              {lang === 'tr' ? 'Başlat' : 'Start'}
            </>
          )}
        </button>

        {mode === 'stopwatch' && isRunning && (
          <button
            id="stopwatch-lap"
            onClick={handleAddLap}
            className="px-4 py-3.5 rounded-2xl border border-white/5 hover:bg-white/5 text-zinc-400 hover:text-white transition-all text-xs font-semibold"
          >
            {lang === 'tr' ? 'Tur' : 'Lap'}
          </button>
        )}
      </div>

      {/* Custom Adjust Mode Modal/Inputs */}
      {(mode === 'pomodoro' || mode === 'countdown') && (
        <div className="flex gap-4 items-center justify-center mt-4 border-t border-white/5 pt-3 text-[10px] text-zinc-500">
          {mode === 'pomodoro' ? (
            <div className="flex gap-4">
              <label className="flex flex-col items-center gap-1">
                <span>Pomo (dk)</span>
                <input
                  id="input-pomo"
                  type="number"
                  min="1"
                  max="120"
                  value={pomoTime}
                  onChange={(e) => setPomoTime(Math.max(1, parseInt(e.target.value) || 25))}
                  className="w-10 bg-white/[0.02] border border-white/5 text-white font-mono text-center rounded py-0.5"
                />
              </label>
              <label className="flex flex-col items-center gap-1">
                <span>Ara (dk)</span>
                <input
                  id="input-short-break"
                  type="number"
                  min="1"
                  max="60"
                  value={shortBreakTime}
                  onChange={(e) => setShortBreakTime(Math.max(1, parseInt(e.target.value) || 5))}
                  className="w-10 bg-white/[0.02] border border-white/5 text-white font-mono text-center rounded py-0.5"
                />
              </label>
            </div>
          ) : (
            <label className="flex items-center gap-2">
              <span>Süre (dakika):</span>
              <input
                id="input-custom-minutes"
                type="number"
                min="1"
                max="300"
                value={customMinutes}
                onChange={(e) => setCustomMinutes(Math.max(1, parseInt(e.target.value) || 10))}
                className="w-12 bg-white/[0.02] border border-white/5 text-white font-mono text-center rounded py-0.5"
              />
            </label>
          )}
        </div>
      )}
    </div>
  );
}
