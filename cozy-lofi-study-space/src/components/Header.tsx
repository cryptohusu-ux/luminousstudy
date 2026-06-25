/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Sparkles, Palette, HelpCircle, Languages, Maximize2, Minimize2 } from 'lucide-react';
import { Theme } from '../types';
import { themes } from '../data';

interface HeaderProps {
  currentTheme: Theme;
  onSelectTheme: (theme: Theme) => void;
  lang: 'tr' | 'en';
  onChangeLang: (lang: 'tr' | 'en') => void;
}

export default function Header({ currentTheme, onSelectTheme, lang, onChangeLang }: HeaderProps) {
  const [showShortcutModal, setShowShortcutModal] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch((err) => console.log('Fullscreen error:', err));
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  return (
    <header className="backdrop-blur-md bg-white/[0.02] border border-white/5 px-8 py-5 rounded-[32px] md:rounded-[40px] flex flex-wrap items-center justify-between gap-4 shadow-2xl relative">
      {/* App Branding */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full border flex items-center justify-center transition-colors duration-500" style={{ borderColor: currentTheme.primaryHex }}>
          <div className="w-2 h-2 rounded-full transition-colors duration-500" style={{ backgroundColor: currentTheme.primaryHex }} />
        </div>
        <div>
          <h1 className="text-white font-light text-base md:text-lg tracking-[0.18em] uppercase flex items-center gap-2 transition-all">
            Luminous Study
          </h1>
          <p className="text-[9px] font-medium uppercase tracking-[0.2em] mt-0.5 transition-colors duration-500" style={{ color: `${currentTheme.primaryHex}bb` }}>
            {lang === 'tr' ? 'ODAKLANMA VE VERİMLİLİK ALANI' : 'FOCUS & PRODUCTIVITY HAVEN'}
          </p>
        </div>
      </div>

      {/* Control Actions (Themes + Lang + Fullscreen + Help) */}
      <div className="flex items-center gap-4">
        
        {/* Dynamic Theme Swapper circles */}
        <div className="flex items-center gap-2 bg-white/[0.03] border border-white/5 p-1.5 rounded-2xl">
          <Palette className="w-4 h-4 text-zinc-400 ml-1 mr-1" />
          <div className="flex gap-1.5">
            {themes.map((theme) => (
              <button
                key={theme.id}
                id={`theme-btn-${theme.id}`}
                onClick={() => onSelectTheme(theme)}
                className="w-6 h-6 rounded-full border border-white/10 transition-all relative overflow-hidden group"
                title={lang === 'tr' ? theme.nameTr : theme.name}
              >
                <img
                  src={theme.bgUrl}
                  alt={theme.name}
                  className="w-full h-full object-cover rounded-full"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 transition-opacity rounded-full border-2" style={{
                  borderColor: currentTheme.id === theme.id ? currentTheme.primaryHex : 'transparent',
                  opacity: currentTheme.id === theme.id ? 1 : 0
                }} />
              </button>
            ))}
          </div>
        </div>

        {/* Language Picker */}
        <div className="flex items-center gap-1.5 bg-white/[0.03] border border-white/5 p-1.5 rounded-2xl text-xs">
          <Languages className="w-4 h-4 text-zinc-400" />
          <button
            id="lang-tr-btn"
            onClick={() => onChangeLang('tr')}
            className={`px-2 py-0.5 rounded-lg transition-all font-medium ${
              lang === 'tr' ? 'bg-white/10 text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            TR
          </button>
          <button
            id="lang-en-btn"
            onClick={() => onChangeLang('en')}
            className={`px-2 py-0.5 rounded-lg transition-all font-medium ${
              lang === 'en' ? 'bg-white/10 text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            EN
          </button>
        </div>

        {/* Fullscreen Button */}
        <button
          id="fullscreen-toggle-btn"
          onClick={toggleFullscreen}
          className="p-2.5 rounded-2xl bg-white/[0.03] border border-white/5 text-zinc-400 hover:text-white hover:bg-white/5 transition-all"
          title={lang === 'tr' ? 'Tam Ekran' : 'Fullscreen'}
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>

        {/* Help Info Button */}
        <button
          id="shortcuts-btn"
          onClick={() => setShowShortcutModal(true)}
          className="p-2.5 rounded-2xl bg-white/[0.03] border border-white/5 text-zinc-400 hover:text-white hover:bg-white/5 transition-all"
          title={lang === 'tr' ? 'Kısayollar ve Bilgi' : 'Information & Shortcuts'}
        >
          <HelpCircle className="w-4 h-4" />
        </button>

      </div>

      {/* Info Modal */}
      {showShortcutModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-white/10 rounded-2xl p-6 max-w-md w-full shadow-2xl relative animate-fadeIn text-left">
            <h3 className="text-white text-lg font-bold mb-3 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-300" />
              {lang === 'tr' ? 'Hakkında & İpuçları' : 'About & Tips'}
            </h3>
            
            <div className="space-y-3.5 text-xs text-zinc-300 leading-relaxed">
              <p>
                {lang === 'tr' 
                  ? 'Bu site, ders çalışırken ya da kod yazarken dikkatinizin dağılmasını önlemek ve odaklanma sürenizi artırmak için tasarlanmış minimalist bir lofi çalışma alanıdır.' 
                  : 'This site is a minimalist lofi workspace designed to prevent distractions and maximize your study and coding focus.'}
              </p>
              
              <div className="border-t border-white/10 pt-3">
                <p className="font-semibold text-white mb-1.5">💡 {lang === 'tr' ? 'Anahtar Özellikler:' : 'Key Features:'}</p>
                <ul className="list-disc pl-4 space-y-1 text-zinc-400">
                  <li>{lang === 'tr' ? 'Tema Değiştirici ile atmosferi ruh halinize göre ayarlayın.' : 'Change themes instantly to set the mood.'}</li>
                  <li>{lang === 'tr' ? 'Lofi müzikleri ve özel ses mikserini karıştırıp mükemmel ortamı yaratın.' : 'Mix and blend lofi music with cozy ambient sound elements.'}</li>
                  <li>{lang === 'tr' ? 'Pomodoro ve mola sayaçları ile zaman yönetimi yapın.' : 'Manage time using Pomodoro focus/break loops.'}</li>
                  <li>{lang === 'tr' ? 'Görevinize özel pomodoro seansları belirleyin ve tamamlandıkça işaretleyin.' : 'Track planned pomodoro counts on individual tasks.'}</li>
                  <li>{lang === 'tr' ? 'Çalışma istatistiklerinizi ve günlük hedeflerinizi anlık takip edin.' : 'Track daily study metrics, streak counters and goals.'}</li>
                  <li>{lang === 'tr' ? 'Çalışma masanızdaki sadık dostunuz Milo, odaklandığınızda size eşlik etsin.' : 'Milo, your desktop companion, studies alongside you.'}</li>
                </ul>
              </div>
            </div>

            <button
              id="close-shortcuts-btn"
              onClick={() => setShowShortcutModal(false)}
              className="mt-5 w-full py-2.5 bg-white text-zinc-950 rounded-xl font-bold text-xs hover:scale-[1.01] active:scale-[0.99] transition-all"
            >
              {lang === 'tr' ? 'Anladım!' : 'Got it!'}
            </button>
          </div>
        </div>
      )}

    </header>
  );
}
