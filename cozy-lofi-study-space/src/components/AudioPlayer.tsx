/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  SkipForward, 
  SkipBack, 
  Volume2, 
  VolumeX, 
  Coffee, 
  CloudRain, 
  Flame, 
  Waves, 
  Clock, 
  Music, 
  Sliders,
  Keyboard,
  Plus,
  Trash2,
  ListMusic,
  Tv,
  ArrowLeft
} from 'lucide-react';
import { Theme, LofiTrack, AmbientSound } from '../types';
import { lofiTracks, ambientSounds as defaultAmbientSounds } from '../data';

interface AudioPlayerProps {
  currentTheme: Theme;
  lang: 'tr' | 'en';
}

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: (() => void) | undefined;
  }
}

// Global state to track YouTube Iframe Player API loading state
let ytApiPromise: Promise<void> | null = null;

function loadYtApi(): Promise<void> {
  if (ytApiPromise) return ytApiPromise;
  
  ytApiPromise = new Promise<void>((resolve) => {
    if (window.YT && window.YT.Player) {
      resolve();
      return;
    }
    
    // Create script tag
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    const firstScriptTag = document.getElementsByTagName('script')[0];
    if (firstScriptTag && firstScriptTag.parentNode) {
      firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
    } else {
      document.head.appendChild(tag);
    }
    
    window.onYouTubeIframeAPIReady = () => {
      resolve();
    };
  });
  
  return ytApiPromise;
}

// Parses standard, mobile, embedded, and shortened YouTube links for video ID
function getYouTubeId(url: string): string | null {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
}

export default function AudioPlayer({ currentTheme, lang }: AudioPlayerProps) {
  // Playlist / custom tracks management
  const [tracks, setTracks] = useState<LofiTrack[]>(() => {
    const defaultTracks = [...lofiTracks];
    const saved = localStorage.getItem('lofi_custom_tracks');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return [...defaultTracks, ...parsed];
        }
      } catch (e) {
        console.error("Error reading lofi_custom_tracks", e);
      }
    }
    return defaultTracks;
  });

  // Lofi state
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [trackProgress, setTrackProgress] = useState(0);
  const [trackDuration, setTrackDuration] = useState(0);
  const [activeTab, setActiveTab] = useState<'radio' | 'mixer'>('radio');

  // Custom view states
  const [showPlaylist, setShowPlaylist] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showVideoLoop, setShowVideoLoop] = useState(true);

  // Form inputs
  const [newTrackTitle, setNewTrackTitle] = useState('');
  const [newTrackArtist, setNewTrackArtist] = useState('');
  const [newTrackUrl, setNewTrackUrl] = useState('');

  // Ambient sound states
  const [ambients, setAmbients] = useState<AmbientSound[]>(defaultAmbientSounds);

  // Refs
  const mainAudioRef = useRef<HTMLAudioElement | null>(null);
  const ambientRefs = useRef<{ [key: string]: HTMLAudioElement }>({});
  
  const ytPlayerRef = useRef<any>(null);
  const [isYtReady, setIsYtReady] = useState(false);
  const ytIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const ytPlayerContainerId = 'youtube-player-element';

  const currentTrack = tracks[currentTrackIndex] || tracks[0] || lofiTracks[0];
  const ytId = getYouTubeId(currentTrack.url);

  // Initialize main track audio (HTML5 Audio for normal links)
  useEffect(() => {
    // If it is a YouTube video, pause and skip HTML5 player setup
    if (ytId) {
      if (mainAudioRef.current) {
        mainAudioRef.current.pause();
      }
      return;
    }

    // Stop and clean up any existing audio to prevent overlapping tracks
    if (mainAudioRef.current) {
      mainAudioRef.current.pause();
    }

    const audio = new Audio(currentTrack.url);
    audio.loop = false;
    audio.volume = isMuted ? 0 : volume;
    mainAudioRef.current = audio;
    
    const handleEnded = () => {
      handleNextTrack();
    };

    const handleTimeUpdate = () => {
      if (mainAudioRef.current === audio) {
        setTrackProgress(audio.currentTime);
      }
    };

    const handleLoadedMetadata = () => {
      if (mainAudioRef.current === audio) {
        setTrackDuration(audio.duration);
      }
    };

    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);

    // If it was playing, play the new track automatically
    if (isPlaying) {
      audio.play().catch(() => setIsPlaying(false));
    }

    return () => {
      audio.pause();
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
    };
  }, [currentTrackIndex, tracks]);

  // Handle play/pause of main track (HTML5)
  useEffect(() => {
    if (!mainAudioRef.current || ytId) return;
    
    if (isPlaying) {
      mainAudioRef.current.play().catch(() => setIsPlaying(false));
    } else {
      mainAudioRef.current.pause();
    }
  }, [isPlaying, ytId]);

  // Update HTML5 volume
  useEffect(() => {
    if (!mainAudioRef.current || ytId) return;
    mainAudioRef.current.volume = isMuted ? 0 : volume;
  }, [volume, isMuted, ytId]);

  // Handle YouTube API initialization & track changes
  useEffect(() => {
    if (!ytId) {
      if (ytPlayerRef.current && isYtReady) {
        try {
          ytPlayerRef.current.pauseVideo();
        } catch (e) {
          console.error(e);
        }
      }
      return;
    }

    // Stop standard audio
    if (mainAudioRef.current) {
      mainAudioRef.current.pause();
    }

    loadYtApi().then(() => {
      // Create element if not created yet
      if (!ytPlayerRef.current) {
        ytPlayerRef.current = new window.YT.Player(ytPlayerContainerId, {
          videoId: ytId,
          playerVars: {
            autoplay: isPlaying ? 1 : 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            modestbranding: 1,
            rel: 0,
            showinfo: 0,
            iv_load_policy: 3,
            playsinline: 1,
          },
          events: {
            onReady: (event: any) => {
              setIsYtReady(true);
              event.target.setVolume(isMuted ? 0 : volume * 100);
              if (isPlaying) {
                event.target.playVideo();
              }
            },
            onStateChange: (event: any) => {
              // 0 means ended
              if (event.data === window.YT.PlayerState.ENDED) {
                handleNextTrack();
              } else if (event.data === window.YT.PlayerState.PLAYING) {
                setIsPlaying(true);
              }
            },
          },
        });
      } else {
        // Player exists, switch track
        try {
          if (isPlaying) {
            ytPlayerRef.current.loadVideoById({ videoId: ytId });
          } else {
            ytPlayerRef.current.cueVideoById({ videoId: ytId });
          }
          ytPlayerRef.current.setVolume(isMuted ? 0 : volume * 100);
        } catch (e) {
          console.error("Error swapping YT video:", e);
        }
      }
    });
  }, [ytId]);

  // Control YouTube play/pause state
  useEffect(() => {
    if (!ytPlayerRef.current || !isYtReady || !ytId) return;
    try {
      if (isPlaying) {
        ytPlayerRef.current.playVideo();
      } else {
        ytPlayerRef.current.pauseVideo();
      }
    } catch (e) {
      console.error(e);
    }
  }, [isPlaying, isYtReady, ytId]);

  // Control YouTube volume state
  useEffect(() => {
    if (!ytPlayerRef.current || !isYtReady || !ytId) return;
    try {
      ytPlayerRef.current.setVolume(isMuted ? 0 : volume * 100);
    } catch (e) {
      console.error(e);
    }
  }, [volume, isMuted, isYtReady, ytId]);

  // Polling YouTube progress state
  useEffect(() => {
    if (ytIntervalRef.current) {
      clearInterval(ytIntervalRef.current);
      ytIntervalRef.current = null;
    }

    if (ytId && isPlaying && isYtReady && ytPlayerRef.current) {
      ytIntervalRef.current = setInterval(() => {
        try {
          const currentTime = ytPlayerRef.current.getCurrentTime();
          const duration = ytPlayerRef.current.getDuration();
          if (typeof currentTime === 'number' && !isNaN(currentTime)) {
            setTrackProgress(currentTime);
          }
          if (typeof duration === 'number' && !isNaN(duration) && duration > 0) {
            setTrackDuration(duration);
          }
        } catch (e) {
          console.error(e);
        }
      }, 500);
    }

    return () => {
      if (ytIntervalRef.current) {
        clearInterval(ytIntervalRef.current);
        ytIntervalRef.current = null;
      }
    };
  }, [ytId, isPlaying, isYtReady]);

  // Handle Ambient Sounds initialization
  useEffect(() => {
    ambients.forEach(sound => {
      if (!ambientRefs.current[sound.id]) {
        const audio = new Audio(sound.url);
        audio.loop = true;
        ambientRefs.current[sound.id] = audio;
      }
    });

    return () => {
      // Clean up ambient audios
      Object.keys(ambientRefs.current).forEach(key => {
        const audio = ambientRefs.current[key];
        if (audio) {
          audio.pause();
        }
      });
    };
  }, []);

  // Update ambient audio playback and volume
  const updateAmbientAudio = (sound: AmbientSound) => {
    const audio = ambientRefs.current[sound.id];
    if (!audio) return;

    if (sound.isPlaying) {
      audio.volume = sound.volume;
      audio.play().catch((err) => {
        console.log("Audio play blocked by browser:", err);
      });
    } else {
      audio.pause();
    }
  };

  const handleToggleAmbient = (id: string) => {
    setAmbients(prev => prev.map(sound => {
      if (sound.id === id) {
        const updated = { ...sound, isPlaying: !sound.isPlaying };
        // Executed after state calculation
        setTimeout(() => updateAmbientAudio(updated), 0);
        return updated;
      }
      return sound;
    }));
  };

  const handleChangeAmbientVolume = (id: string, vol: number) => {
    setAmbients(prev => prev.map(sound => {
      if (sound.id === id) {
        const updated = { ...sound, volume: vol };
        const audio = ambientRefs.current[id];
        if (audio) {
          audio.volume = vol;
        }
        return updated;
      }
      return sound;
    }));
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleNextTrack = () => {
    if (tracks.length === 0) return;
    setCurrentTrackIndex((prev) => (prev + 1) % tracks.length);
  };

  const handlePrevTrack = () => {
    if (tracks.length === 0) return;
    setCurrentTrackIndex((prev) => (prev - 1 + tracks.length) % tracks.length);
  };

  const handleProgressBarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    setTrackProgress(newTime);
    if (ytId) {
      if (ytPlayerRef.current && isYtReady) {
        try {
          ytPlayerRef.current.seekTo(newTime, true);
        } catch (e) {
          console.error(e);
        }
      }
    } else {
      if (mainAudioRef.current) {
        mainAudioRef.current.currentTime = newTime;
      }
    }
  };

  const formatTime = (secs: number) => {
    if (isNaN(secs)) return '0:00';
    const minutes = Math.floor(secs / 60);
    const seconds = Math.floor(secs % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const getAmbientIcon = (id: string) => {
    switch (id) {
      case 'rain': return <CloudRain className="w-5 h-5" />;
      case 'cafe': return <Coffee className="w-5 h-5" />;
      case 'campfire': return <Flame className="w-5 h-5" />;
      case 'wind': return <Waves className="w-5 h-5" />;
      case 'keyboard': return <Keyboard className="w-5 h-5" />;
      default: return <Volume2 className="w-5 h-5" />;
    }
  };

  // Add custom track action
  const handleAddCustomTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTrackTitle.trim() || !newTrackUrl.trim()) return;

    let coverUrl = 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=150&q=80';
    const ytVidId = getYouTubeId(newTrackUrl);
    if (ytVidId) {
      coverUrl = `https://img.youtube.com/vi/${ytVidId}/mqdefault.jpg`;
    }

    const newTrack: LofiTrack = {
      id: `custom-track-${Date.now()}`,
      title: newTrackTitle.trim(),
      artist: newTrackArtist.trim() || (ytVidId ? 'YouTube' : (lang === 'tr' ? 'Özel Akış' : 'Custom Stream')),
      url: newTrackUrl.trim(),
      coverUrl,
    };

    const currentCustoms = tracks.filter(t => t.id.startsWith('custom-track-'));
    const updatedCustoms = [...currentCustoms, newTrack];
    localStorage.setItem('lofi_custom_tracks', JSON.stringify(updatedCustoms));

    const allNewTracks = [...lofiTracks, ...updatedCustoms];
    setTracks(allNewTracks);

    // Play new track immediately
    setCurrentTrackIndex(allNewTracks.length - 1);
    setIsPlaying(true);

    // Reset Form
    setNewTrackTitle('');
    setNewTrackArtist('');
    setNewTrackUrl('');
    setShowAddForm(false);
  };

  // Delete custom track action
  const handleDeleteCustomTrack = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!id.startsWith('custom-track-')) return;

    const currentCustoms = tracks.filter(t => t.id.startsWith('custom-track-'));
    const updatedCustoms = currentCustoms.filter(t => t.id !== id);
    localStorage.setItem('lofi_custom_tracks', JSON.stringify(updatedCustoms));

    const allNewTracks = [...lofiTracks, ...updatedCustoms];
    const deletedTrackIndex = tracks.findIndex(t => t.id === id);
    setTracks(allNewTracks);

    if (currentTrackIndex === deletedTrackIndex) {
      setCurrentTrackIndex(0);
      setIsPlaying(false);
    } else if (currentTrackIndex > deletedTrackIndex) {
      setCurrentTrackIndex(prev => prev - 1);
    }
  };

  // Direct song selection
  const handleSelectTrack = (index: number) => {
    setCurrentTrackIndex(index);
    setIsPlaying(true);
    setShowPlaylist(false);
  };

  return (
    <div id="lofi-audio-player" className={`backdrop-blur-md border border-white/5 rounded-[32px] md:rounded-[40px] p-6 shadow-2xl flex flex-col h-full transition-all duration-500 ${currentTheme.cardBg}`}>
      {/* Tab Selector */}
      <div className="flex border-b border-white/5 mb-4 pb-1">
        <button
          id="tab-radio"
          onClick={() => {
            setActiveTab('radio');
            setShowPlaylist(false);
            setShowAddForm(false);
          }}
          className={`flex-1 pb-2 flex items-center justify-center gap-2 font-medium text-sm transition-all relative ${
            activeTab === 'radio' ? 'text-white font-semibold' : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Music className="w-4 h-4" />
          {lang === 'tr' ? 'Lofi Radyo' : 'Lofi Radio'}
          {activeTab === 'radio' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full" style={{ backgroundColor: currentTheme.primaryHex }} />
          )}
        </button>
        <button
          id="tab-mixer"
          onClick={() => setActiveTab('mixer')}
          className={`flex-1 pb-2 flex items-center justify-center gap-2 font-medium text-sm transition-all relative ${
            activeTab === 'mixer' ? 'text-white font-semibold' : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Sliders className="w-4 h-4" />
          {lang === 'tr' ? 'Ortam Mikseri' : 'Ambiance Mixer'}
          {activeTab === 'mixer' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full" style={{ backgroundColor: currentTheme.primaryHex }} />
          )}
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col justify-between">
        {activeTab === 'radio' ? (
          /* Radio view router */
          showAddForm ? (
            /* Add Custom Track Form Screen */
            <form onSubmit={handleAddCustomTrackSubmit} className="flex flex-col flex-1 gap-3 animate-fadeIn">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  {lang === 'tr' ? 'Geri' : 'Back'}
                </button>
                <span className="text-xs font-semibold text-zinc-300">
                  {lang === 'tr' ? 'Özel Şarkı Ekle' : 'Add Custom Song'}
                </span>
              </div>

              <div className="space-y-2 mt-1">
                <input
                  type="text"
                  required
                  placeholder={lang === 'tr' ? 'Şarkı Başlığı *' : 'Track Title *'}
                  value={newTrackTitle}
                  onChange={(e) => setNewTrackTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-white/[0.03] border border-white/5 text-white placeholder-zinc-500 focus:outline-none focus:border-white/20 transition-all"
                />
                <input
                  type="text"
                  placeholder={lang === 'tr' ? 'Sanatçı (İsteğe bağlı)' : 'Artist (Optional)'}
                  value={newTrackArtist}
                  onChange={(e) => setNewTrackArtist(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-white/[0.03] border border-white/5 text-white placeholder-zinc-500 focus:outline-none focus:border-white/20 transition-all"
                />
                <input
                  type="url"
                  required
                  placeholder={lang === 'tr' ? 'YouTube Linki veya MP3 Adresi *' : 'YouTube Link or MP3 URL *'}
                  value={newTrackUrl}
                  onChange={(e) => setNewTrackUrl(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-white/[0.03] border border-white/5 text-white placeholder-zinc-500 focus:outline-none focus:border-white/20 transition-all"
                />
              </div>

              <p className="text-[10px] text-zinc-500 leading-normal">
                {lang === 'tr' 
                  ? 'YouTube video linkleri (örn. youtube.com/watch?v=...) veya doğrudan .mp3 adreslerini yapıştırabilirsiniz.'
                  : 'You can paste standard YouTube video URLs or direct .mp3 file links.'
                }
              </p>

              <button
                type="submit"
                className="w-full py-2 rounded-xl text-xs font-semibold text-[#0A0B10] transition-transform active:scale-95 hover:brightness-110"
                style={{ backgroundColor: currentTheme.primaryHex }}
              >
                {lang === 'tr' ? 'Çalma Listesine Ekle' : 'Add to Playlist'}
              </button>
            </form>
          ) : showPlaylist ? (
            /* Playlist Screen */
            <div className="flex flex-col flex-1 gap-3 animate-fadeIn max-h-[220px]">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setShowPlaylist(false)}
                  className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  {lang === 'tr' ? 'Geri' : 'Back'}
                </button>
                <span className="text-xs font-semibold text-zinc-300">
                  {lang === 'tr' ? 'Çalma Listesi' : 'Track List'}
                </span>
                <button
                  onClick={() => {
                    setShowPlaylist(false);
                    setShowAddForm(true);
                  }}
                  className="p-1 rounded-lg bg-white/[0.03] border border-white/5 text-zinc-400 hover:text-white transition-all"
                  title={lang === 'tr' ? 'Yeni Şarkı Ekle' : 'Add New Track'}
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto pr-1 scrollbar-thin space-y-1.5">
                {tracks.map((track, idx) => {
                  const isActive = currentTrackIndex === idx;
                  const isCustom = track.id.startsWith('custom-track-');
                  return (
                    <div
                      key={track.id}
                      onClick={() => handleSelectTrack(idx)}
                      className={`flex items-center justify-between p-2 rounded-xl border cursor-pointer transition-all ${
                        isActive 
                          ? 'bg-white/[0.05] border-white/15' 
                          : 'bg-white/[0.01] border-white/5 hover:border-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img 
                          src={track.coverUrl} 
                          alt="" 
                          className="w-8 h-8 rounded-lg object-cover flex-shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div className="min-w-0">
                          <p className={`text-xs font-medium truncate ${isActive ? 'text-white font-semibold' : 'text-zinc-300'}`}>
                            {track.title}
                          </p>
                          <p className="text-[10px] text-zinc-500 truncate mt-0.5">
                            {track.artist}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        {isCustom && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/5 text-zinc-400">
                            {getYouTubeId(track.url) ? 'YT' : 'MP3'}
                          </span>
                        )}
                        {isActive && isPlaying && (
                          <div className="flex gap-0.5 items-end h-3 px-1">
                            <div className="w-0.5 bg-zinc-300 animate-pulse h-2" style={{ animationDuration: '0.6s' }} />
                            <div className="w-0.5 bg-zinc-300 animate-pulse h-3" style={{ animationDuration: '0.8s' }} />
                            <div className="w-0.5 bg-zinc-300 animate-pulse h-1.5" style={{ animationDuration: '0.5s' }} />
                          </div>
                        )}
                        {isCustom && (
                          <button
                            onClick={(e) => handleDeleteCustomTrack(track.id, e)}
                            className="p-1 rounded text-zinc-500 hover:text-red-400 transition-colors"
                            title={lang === 'tr' ? 'Sil' : 'Delete'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Radio Screen - Standard Player Dashboard */
            <div className="flex flex-col flex-1 justify-between gap-3 animate-fadeIn">
              
              {/* Dynamic Video Loop Area */}
              {ytId && showVideoLoop ? (
                <div className="w-full h-32 rounded-2xl overflow-hidden shadow-lg border border-white/5 bg-black relative mb-1 flex items-center justify-center">
                  <div className="absolute inset-0 pointer-events-none z-0">
                    {/* The YouTube Frame container */}
                    <div id={ytPlayerContainerId} className="w-full h-full transform scale-110 pointer-events-none"></div>
                  </div>
                  <div className="absolute top-2 right-2 z-10 flex gap-2">
                    <button
                      onClick={() => setShowVideoLoop(false)}
                      className="px-2 py-1 rounded-lg text-[10px] bg-black/60 backdrop-blur border border-white/10 text-zinc-300 hover:text-white transition-all flex items-center gap-1"
                    >
                      <Tv className="w-3 h-3 text-[#FF0000]" />
                      {lang === 'tr' ? 'Görüntüyü Gizle' : 'Hide Video'}
                    </button>
                  </div>
                </div>
              ) : null}

              {/* Track Metadata (Compact visual details if video loop not expanded) */}
              {!(ytId && showVideoLoop) && (
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <div className="relative w-16 h-16 rounded-2xl overflow-hidden shadow-lg border border-white/5 group flex-shrink-0">
                      <img
                        src={currentTrack.coverUrl}
                        alt={currentTrack.title}
                        className={`w-full h-full object-cover transition-transform duration-700 ${isPlaying ? 'scale-105 rotate-3' : ''}`}
                        referrerPolicy="no-referrer"
                      />
                      {isPlaying && (
                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                          <div className="flex gap-0.5 items-end h-5">
                            <div className="w-1 bg-white animate-pulse h-3 rounded-full" style={{ animationDelay: '0s', animationDuration: '0.8s' }} />
                            <div className="w-1 bg-white animate-pulse h-5 rounded-full" style={{ animationDelay: '0.2s', animationDuration: '0.5s' }} />
                            <div className="w-1 bg-white animate-pulse h-4 rounded-full" style={{ animationDelay: '0.4s', animationDuration: '0.7s' }} />
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <h4 className="text-white font-semibold truncate text-sm leading-tight">
                          {currentTrack.title}
                        </h4>
                        {ytId && (
                          <span className="text-[8px] bg-red-500/10 border border-red-500/20 text-red-400 px-1 rounded uppercase font-bold tracking-wider flex-shrink-0">
                            YT
                          </span>
                        )}
                      </div>
                      <p className="text-zinc-400 text-xs truncate mt-0.5">
                        {currentTrack.artist}
                      </p>
                    </div>
                  </div>

                  {/* Settings and View Swappers */}
                  <div className="flex items-center gap-1.5">
                    {ytId && !showVideoLoop && (
                      <button
                        onClick={() => setShowVideoLoop(true)}
                        className="p-2 rounded-xl bg-white/[0.03] border border-white/5 text-zinc-400 hover:text-white hover:bg-white/5 transition-all"
                        title={lang === 'tr' ? 'Video Döngüsünü Göster' : 'Show Video Loop'}
                      >
                        <Tv className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => setShowPlaylist(true)}
                      className="p-2 rounded-xl bg-white/[0.03] border border-white/5 text-zinc-400 hover:text-white hover:bg-white/5 transition-all"
                      title={lang === 'tr' ? 'Çalma Listesi' : 'Playlist'}
                    >
                      <ListMusic className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setShowAddForm(true)}
                      className="p-2 rounded-xl bg-white/[0.03] border border-white/5 text-zinc-400 hover:text-white hover:bg-white/5 transition-all"
                      title={lang === 'tr' ? 'Kendi Şarkını Ekle' : 'Add Your Music'}
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Compact Playlist Toolbar when visualizer is open */}
              {ytId && showVideoLoop && (
                <div className="flex items-center justify-between bg-white/[0.02] border border-white/5 px-3 py-1.5 rounded-xl">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-white font-medium truncate leading-tight">
                      {currentTrack.title}
                    </p>
                    <p className="text-[10px] text-zinc-400 truncate mt-0.5">
                      {currentTrack.artist}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0 pl-2">
                    <button
                      onClick={() => setShowPlaylist(true)}
                      className="p-1.5 rounded-lg bg-white/[0.03] border border-white/5 text-zinc-400 hover:text-white transition-all"
                    >
                      <ListMusic className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setShowAddForm(true)}
                      className="p-1.5 rounded-lg bg-white/[0.03] border border-white/5 text-zinc-400 hover:text-white transition-all"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Slider / Progress */}
              <div className="space-y-0.5 mt-1">
                <input
                  id="audio-progress"
                  type="range"
                  min="0"
                  max={trackDuration || 100}
                  value={trackProgress}
                  onChange={handleProgressBarChange}
                  className="w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-white hover:accent-zinc-300"
                />
                <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                  <span>{formatTime(trackProgress)}</span>
                  <span>{formatTime(trackDuration)}</span>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center justify-center gap-6">
                <button
                  id="prev-track"
                  onClick={handlePrevTrack}
                  className="text-zinc-400 hover:text-white transition-colors"
                  aria-label="Previous Track"
                >
                  <SkipBack className="w-5 h-5" />
                </button>
                
                <button
                  id="play-pause-track"
                  onClick={handlePlayPause}
                  className="p-3.5 rounded-full hover:scale-105 active:scale-95 transition-all shadow-md"
                  style={{ backgroundColor: currentTheme.primaryHex }}
                  aria-label={isPlaying ? "Pause" : "Play"}
                >
                  {isPlaying ? <Pause className="w-5 h-5 text-[#0A0B10]" style={{ fill: '#0A0B10' }} /> : <Play className="w-5 h-5 text-[#0A0B10] ml-0.5" style={{ fill: '#0A0B10' }} />}
                </button>

                <button
                  id="next-track"
                  onClick={handleNextTrack}
                  className="text-zinc-400 hover:text-white transition-colors"
                  aria-label="Next Track"
                >
                  <SkipForward className="w-5 h-5" />
                </button>
              </div>

              {/* Main Volume Slider */}
              <div className="flex items-center gap-3 bg-zinc-900/40 border border-white/5 p-2 rounded-xl">
                <button
                  id="toggle-mute"
                  onClick={() => setIsMuted(!isMuted)}
                  className="text-zinc-400 hover:text-white transition-colors flex-shrink-0"
                >
                  {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <input
                  id="main-volume"
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={volume}
                  onChange={(e) => {
                    setVolume(parseFloat(e.target.value));
                    if (isMuted) setIsMuted(false);
                  }}
                  className="w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-white"
                />
              </div>

              {/* Hidden placeholder for YouTube Player to mount */}
              <div className="hidden" style={{ width: '0px', height: '0px', position: 'absolute' }}>
                <div id={ytPlayerContainerId}></div>
              </div>

            </div>
          )
        ) : (
          /* Mixer Screen */
          <div className="flex flex-col flex-1 gap-3 max-h-[220px] overflow-y-auto pr-1 scrollbar-thin">
            {ambients.map((sound) => (
              <div 
                key={sound.id} 
                id={`ambient-${sound.id}`}
                className={`flex items-center justify-between p-2.5 rounded-2xl border transition-all duration-200 ${
                  sound.isPlaying 
                    ? 'bg-white/[0.05] border-white/10 shadow-sm' 
                    : 'bg-white/[0.01] border-white/5 hover:border-white/10'
                }`}
              >
                {/* Left side: Icon & Title */}
                <button
                  onClick={() => handleToggleAmbient(sound.id)}
                  className="flex items-center gap-3 text-left flex-shrink-0"
                >
                  <div className="p-2 rounded-xl transition-all duration-300" style={sound.isPlaying ? { backgroundColor: `${currentTheme.primaryHex}15`, color: currentTheme.primaryHex } : { backgroundColor: 'rgba(255,255,255,0.02)', color: '#888888' }}>
                    {getAmbientIcon(sound.id)}
                  </div>
                  <div>
                    <p className={`text-xs font-semibold ${sound.isPlaying ? 'text-white' : 'text-zinc-400'}`}>
                      {lang === 'tr' ? sound.nameTr : sound.name}
                    </p>
                    <p className="text-[10px] text-zinc-500">
                      {sound.isPlaying ? (lang === 'tr' ? 'Açık' : 'Playing') : (lang === 'tr' ? 'Kapalı' : 'Muted')}
                    </p>
                  </div>
                </button>

                {/* Right side: Volume Slider */}
                {sound.isPlaying && (
                  <div className="flex items-center gap-2 w-24">
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={sound.volume}
                      onChange={(e) => handleChangeAmbientVolume(sound.id, parseFloat(e.target.value))}
                      className="w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-white"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
