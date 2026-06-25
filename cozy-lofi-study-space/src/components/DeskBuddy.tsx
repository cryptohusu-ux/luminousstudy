/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Sparkles, Heart } from 'lucide-react';
import { Theme } from '../types';

interface DeskBuddyProps {
  isTimerRunning: boolean;
  timerMode: 'pomodoro' | 'short-break' | 'long-break' | 'countdown' | 'stopwatch';
  lang: 'tr' | 'en';
  currentTheme: Theme;
}

export default function DeskBuddy({ isTimerRunning, timerMode, lang, currentTheme }: DeskBuddyProps) {
  const [mood, setMood] = useState<'idle' | 'studying' | 'resting' | 'celebrating'>('idle');
  const [bubbleText, setBubbleText] = useState('');

  // Determine current mood
  useEffect(() => {
    if (isTimerRunning) {
      if (timerMode === 'pomodoro' || timerMode === 'countdown' || timerMode === 'stopwatch') {
        setMood('studying');
      } else {
        setMood('resting');
      }
    } else {
      setMood('idle');
    }
  }, [isTimerRunning, timerMode]);

  // Bubble Speech text rotation
  useEffect(() => {
    const speechOptionsTr = {
      idle: [
        'Harika bir gün! Çalışmaya başlayalım mı?',
        'Lofi müzik çok huzurlu...',
        'Hangi dersi çalışıyoruz?',
        'Buralardayım, her şey yolunda!',
        'Küçük bir kahve/çay molası iyi giderdi.'
      ],
      studying: [
        'Sşşşt, odaklanıyorum!',
        'Harika gidiyorsun, devam et!',
        'Zorluklar seni yıldırmasın.',
        'Beynim şu an ışıldıyor! 🧠',
        'Başaracağız, eminim!'
      ],
      resting: [
        'Ahhh, dinlenmek çok güzel... ☕',
        'Zzz... rüyamda fizik çözüyorum...',
        'Gözlerini dinlendir, su iç!',
        'Hak edilmiş bir mola!',
        'Müzik kulağa harika geliyor.'
      ]
    };

    const speechOptionsEn = {
      idle: [
        'What a great day! Ready to start studying?',
        'This lofi playlist is so peaceful...',
        'What are we working on today?',
        'I am right here with you!',
        'A cup of warm tea would be perfect.'
      ],
      studying: [
        'Shh, deep focus mode is on!',
        'You are doing amazing, keep it up!',
        'Stay consistent, you got this!',
        'My brain cells are glowing! 🧠',
        'Step by step, we will finish this.'
      ],
      resting: [
        'Ahhh, this break feels so good... ☕',
        'Zzz... dreaming of perfect scores...',
        'Stretch your body, drink some water!',
        'A well-deserved rest!',
        'This beat is so catchy.'
      ]
    };

    const updateSpeech = () => {
      const options = lang === 'tr' ? speechOptionsTr : speechOptionsEn;
      let currentPool: string[] = [];
      if (mood === 'studying') currentPool = options.studying;
      else if (mood === 'resting') currentPool = options.resting;
      else currentPool = options.idle;

      const randomIdx = Math.floor(Math.random() * currentPool.length);
      setBubbleText(currentPool[randomIdx]);
    };

    updateSpeech();
    const interval = setInterval(updateSpeech, 15000); // update bubble text every 15s

    return () => clearInterval(interval);
  }, [mood, lang]);

  return (
    <div id="desk-buddy-widget" className={`backdrop-blur-md border border-white/5 rounded-[32px] md:rounded-[40px] p-6 shadow-2xl flex flex-col items-center justify-between h-full relative transition-all duration-500 overflow-hidden ${currentTheme.cardBg}`}>
      
      {/* Speech Bubble */}
      <div className="w-full relative mb-4">
        <div className="bg-white text-zinc-950 font-medium text-xs py-2 px-3.5 rounded-2xl relative shadow-lg text-center animate-bounce duration-1000">
          {bubbleText}
          {/* Small Arrow */}
          <div className="absolute -bottom-1.5 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-white rotate-45" />
        </div>
      </div>

      {/* Interactive Cat Graphics */}
      <div className="flex-1 flex items-center justify-center relative min-h-[140px] w-full">
        
        {/* Decorative Desk Surface */}
        <div className="absolute bottom-1 w-36 h-2 bg-zinc-800 rounded-full opacity-60" />

        {/* Studying visual particles */}
        {mood === 'studying' && (
          <div className="absolute inset-0 pointer-events-none flex justify-center">
            <span className="text-xs animate-pulse absolute top-4 left-10" style={{ color: currentTheme.primaryHex }}><Sparkles className="w-3.5 h-3.5 animate-spin duration-3000" /></span>
            <span className="text-indigo-300 text-xs animate-pulse absolute top-12 right-8 font-mono">1+1=2</span>
            <span className="text-zinc-500 text-[10px] animate-bounce absolute bottom-12 left-12 font-mono">click-clack</span>
          </div>
        )}

        {/* Resting / Sleeping particles */}
        {mood === 'resting' && (
          <div className="absolute inset-0 pointer-events-none flex justify-center">
            <span className="text-teal-300 text-sm font-bold absolute top-2 right-12 animate-bounce">Zzz...</span>
            <span className="text-teal-400 text-[10px] font-bold absolute top-10 left-10 animate-bounce" style={{ animationDelay: '0.4s' }}>Zzz</span>
            <span className="text-pink-400 text-xs absolute bottom-14 right-10 animate-ping"><Heart className="w-3 h-3 fill-pink-500" /></span>
          </div>
        )}

        {/* Core Cat Drawing */}
        <div className="relative flex flex-col items-center">
          
          {/* Headphones (Resting State) */}
          {mood === 'resting' && (
            <div className="absolute -top-3 w-20 h-10 border-t-4 border-l-4 border-r-4 border-zinc-800 rounded-full z-20 flex justify-between px-1">
              <div className="w-4 h-6 bg-zinc-800 rounded-full mt-4 animate-pulse" />
              <div className="w-4 h-6 bg-zinc-800 rounded-full mt-4 animate-pulse" />
            </div>
          )}

          {/* Glasses (Studying State) */}
          {mood === 'studying' && (
            <div className="absolute top-5 w-16 h-4 z-20 flex gap-1 justify-center">
              <div className="w-6 h-4 border-2 rounded-full bg-white/10" style={{ borderColor: currentTheme.primaryHex }} />
              <div className="w-6 h-4 border-2 rounded-full bg-white/10" style={{ borderColor: currentTheme.primaryHex }} />
            </div>
          )}

          {/* Cat Head */}
          <div className="w-20 h-16 bg-zinc-300 rounded-full relative shadow-md z-10 flex flex-col items-center justify-center border border-zinc-400">
            {/* Ears */}
            <div className="absolute -top-3 left-0 w-6 h-6 bg-zinc-300 border-t border-l border-zinc-400 rotate-12 rounded-tl-xl flex items-center justify-center">
              <div className="w-3 h-3 bg-pink-200 rotate-12 rounded-tl-md" />
            </div>
            <div className="absolute -top-3 right-0 w-6 h-6 bg-zinc-300 border-t border-r border-zinc-400 -rotate-12 rounded-tr-xl flex items-center justify-center">
              <div className="w-3 h-3 bg-pink-200 -rotate-12 rounded-tr-md" />
            </div>

            {/* Eyes */}
            <div className="flex gap-7 mt-3">
              {mood === 'resting' ? (
                // Sleeping/closed eyes
                <>
                  <div className="w-3 h-0.5 bg-zinc-800 rounded-full" />
                  <div className="w-3 h-0.5 bg-zinc-800 rounded-full" />
                </>
              ) : mood === 'studying' ? (
                // Focused blinking/squinting eyes
                <>
                  <div className="w-3 h-2 bg-zinc-950 rounded-full animate-pulse" />
                  <div className="w-3 h-2 bg-zinc-950 rounded-full animate-pulse" />
                </>
              ) : (
                // Happy normal eyes
                <>
                  <div className="w-3 h-3 bg-zinc-950 rounded-full flex items-start justify-end p-0.5">
                    <div className="w-1 h-1 bg-white rounded-full" />
                  </div>
                  <div className="w-3 h-3 bg-zinc-950 rounded-full flex items-start justify-end p-0.5">
                    <div className="w-1 h-1 bg-white rounded-full" />
                  </div>
                </>
              )}
            </div>

            {/* Nose & Whiskers */}
            <div className="w-1.5 h-1 bg-pink-300 rounded-full mt-1.5" />
            <div className="flex justify-between w-14 absolute bottom-2 px-1">
              <div className="w-4 h-0.5 bg-zinc-400/40 rotate-6" />
              <div className="w-4 h-0.5 bg-zinc-400/40 -rotate-6" />
            </div>
          </div>

          {/* Cat Body */}
          <div className="w-16 h-16 bg-zinc-300 rounded-t-3xl border-t border-l border-r border-zinc-400 relative z-0 flex items-end justify-center">
            {/* Tiny Laptop (Studying) */}
            {mood === 'studying' ? (
              <div className="absolute -bottom-1 -right-3 bg-zinc-800 border-t border-zinc-700 w-12 h-8 rounded flex flex-col justify-between p-1 z-20 shadow-lg rotate-12">
                <div className="w-full h-1 bg-emerald-500 rounded-full animate-pulse" />
                <div className="flex justify-end gap-0.5">
                  <div className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-ping" />
                  <div className="w-6 h-1 bg-zinc-600 rounded" />
                </div>
              </div>
            ) : mood === 'resting' ? (
              // Coffee mug
              <div className="absolute -bottom-1 -left-2 bg-amber-800 border border-amber-900 w-6 h-6 rounded-md z-20 flex items-center justify-center text-[8px] text-white">
                ☕
              </div>
            ) : null}

            {/* Paws */}
            <div className="flex justify-between w-12 absolute -bottom-1 px-1">
              <div className="w-3 h-3 bg-zinc-300 rounded-full border border-zinc-400" />
              <div className="w-3 h-3 bg-zinc-300 rounded-full border border-zinc-400" />
            </div>
          </div>

          {/* Tail */}
          <div className={`absolute -right-6 bottom-1 w-4 h-12 bg-zinc-300 border border-zinc-400 rounded-full origin-bottom transform ${
            mood === 'studying' ? 'rotate-12 animate-pulse' : 'rotate-45 animate-bounce'
          }`} />

        </div>
      </div>

      {/* Widget Footer Status Label */}
      <div className="text-center mt-3 flex-shrink-0">
        <p className="text-xs font-semibold text-white">
          {mood === 'studying' && (lang === 'tr' ? 'Milo ders çalışıyor' : 'Milo is studying')}
          {mood === 'resting' && (lang === 'tr' ? 'Milo keyif yapıyor' : 'Milo is relaxing')}
          {mood === 'idle' && (lang === 'tr' ? 'Milo seni bekliyor' : 'Milo is waiting')}
        </p>
        <p className="text-[10px] text-zinc-500 mt-0.5">
          {lang === 'tr' ? 'Çalışma arkadaşın her zaman yanında!' : 'Your cozy study companion!'}
        </p>
      </div>

    </div>
  );
}
