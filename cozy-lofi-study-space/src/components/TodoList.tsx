/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  Check, 
  Tag, 
  Layers, 
  Sparkles, 
  ChevronDown, 
  Play, 
  PlusCircle, 
  CheckSquare, 
  BookOpen, 
  Code, 
  Briefcase, 
  PenTool, 
  MoreVertical 
} from 'lucide-react';
import { Task, Theme } from '../types';

interface TodoListProps {
  tasks: Task[];
  onAddTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onUpdatePomo: (id: string, increment: boolean) => void;
  currentTheme: Theme;
  lang: 'tr' | 'en';
}

type FilterStatus = 'all' | 'active' | 'completed';
type FilterCategory = 'all' | 'ders' | 'kodlama' | 'tasarım' | 'okuma' | 'genel';

export default function TodoList({ 
  tasks, 
  onAddTask, 
  onToggleTask, 
  onDeleteTask, 
  onUpdatePomo, 
  currentTheme,
  lang 
}: TodoListProps) {
  // Add task state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Task['category']>('ders');
  const [priority, setPriority] = useState<Task['priority']>('medium');
  const [focusSessions, setFocusSessions] = useState(1);
  const [showOptions, setShowOptions] = useState(false);

  // Filter/Sort States
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState<FilterCategory>('all');
  const [sortBy, setSortBy] = useState<'date' | 'priority'>('date');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAddTask({
      title: title.trim(),
      completed: false,
      focusSessions,
      completedSessions: 0,
      category,
      priority,
    });

    setTitle('');
    setFocusSessions(1);
    setShowOptions(false);
  };

  // Category labels and styles
  const getCategoryDetails = (cat: Task['category']) => {
    switch (cat) {
      case 'ders':
        return { label: lang === 'tr' ? 'Ders Çalışma' : 'Study', color: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20' };
      case 'kodlama':
        return { label: lang === 'tr' ? 'Kodlama' : 'Coding', color: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' };
      case 'tasarım':
        return { label: lang === 'tr' ? 'Tasarım' : 'Design', color: 'bg-pink-500/10 text-pink-300 border-pink-500/20' };
      case 'okuma':
        return { label: lang === 'tr' ? 'Okuma' : 'Reading', color: 'bg-sky-500/10 text-sky-300 border-sky-500/20' };
      case 'genel':
        return { label: lang === 'tr' ? 'Genel' : 'General', color: 'bg-amber-500/10 text-amber-300 border-amber-500/20' };
    }
  };

  const getPriorityBadge = (pri: Task['priority']) => {
    switch (pri) {
      case 'high':
        return { label: lang === 'tr' ? 'Yüksek' : 'High', color: 'bg-red-500/15 text-red-400 border-red-500/20' };
      case 'medium':
        return { label: lang === 'tr' ? 'Orta' : 'Medium', color: 'bg-amber-500/15 text-amber-400 border-amber-500/20' };
      case 'low':
        return { label: lang === 'tr' ? 'Düşük' : 'Low', color: 'bg-zinc-700/30 text-zinc-400 border-zinc-700/40' };
    }
  };

  // Filter & Sort Logic
  const filteredTasks = tasks
    .filter(task => {
      if (statusFilter === 'active') return !task.completed;
      if (statusFilter === 'completed') return task.completed;
      return true;
    })
    .filter(task => {
      if (categoryFilter === 'all') return true;
      return task.category === categoryFilter;
    })
    .sort((a, b) => {
      if (sortBy === 'priority') {
        const priorityWeight = { high: 3, medium: 2, low: 1 };
        return priorityWeight[b.priority] - priorityWeight[a.priority];
      }
      return b.createdAt - a.createdAt; // Newer tasks first
    });

  return (
    <div id="todo-widget" className={`backdrop-blur-md border border-white/5 rounded-[32px] md:rounded-[40px] p-6 shadow-2xl flex flex-col h-full transition-all duration-500 ${currentTheme.cardBg}`}>
      
      {/* Widget Header */}
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <h3 className="text-white font-semibold text-base flex items-center gap-2">
          <CheckSquare className="w-5 h-5" style={{ color: currentTheme.primaryHex }} />
          {lang === 'tr' ? 'Görevlerim' : 'My Tasks'}
        </h3>
        <span className="text-[10px] text-zinc-400 font-mono bg-white/[0.03] border border-white/5 px-2.5 py-0.5 rounded-full">
          {tasks.filter(t => t.completed).length} / {tasks.length} {lang === 'tr' ? 'Bitti' : 'Done'}
        </span>
      </div>

      {/* Task input form */}
      <form onSubmit={handleSubmit} className="space-y-2 mb-4 flex-shrink-0">
        <div className="flex gap-2">
          <input
            id="task-title-input"
            type="text"
            placeholder={lang === 'tr' ? 'Yeni bir görev ekle...' : 'Add a new task...'}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="flex-1 bg-zinc-900/60 border border-white/10 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-white/30 placeholder-zinc-500 font-medium"
          />
          <button
            id="toggle-options"
            type="button"
            onClick={() => setShowOptions(!showOptions)}
            className={`px-3 py-2.5 rounded-xl border border-white/10 text-zinc-400 hover:text-white hover:bg-white/5 transition-all flex items-center justify-center ${showOptions ? 'bg-white/10 text-white' : ''}`}
            title={lang === 'tr' ? 'Detayları Göster' : 'Show Details'}
          >
            <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${showOptions ? 'rotate-180' : ''}`} />
          </button>
          <button
            id="add-task-submit"
            type="submit"
            className="px-4 py-2.5 rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all font-semibold text-sm flex items-center gap-1"
            style={{ backgroundColor: currentTheme.primaryHex, color: '#0A0B10' }}
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Expandable Options for categories, priority, pomodoros */}
        {showOptions && (
          <div className="p-3.5 bg-white/[0.02] border border-white/5 rounded-xl space-y-3.5 text-xs animate-fadeIn">
            {/* Category selection */}
            <div className="flex flex-col gap-1.5">
              <span className="text-zinc-400 font-semibold">{lang === 'tr' ? 'Kategori:' : 'Category:'}</span>
              <div className="flex flex-wrap gap-1.5">
                {(['ders', 'kodlama', 'tasarım', 'okuma', 'genel'] as Task['category'][]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className="px-2.5 py-1 rounded-lg border text-[10px] font-semibold transition-all"
                    style={category === cat ? { backgroundColor: `${currentTheme.primaryHex}20`, borderColor: currentTheme.primaryHex, color: 'white' } : { backgroundColor: 'rgba(255,255,255,0.01)', borderColor: 'rgba(255,255,255,0.05)', color: '#888888' }}
                  >
                    {getCategoryDetails(cat).label}
                  </button>
                ))}
              </div>
            </div>

            {/* Priority & Planned Pomodoros */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <span className="text-zinc-400 font-semibold">{lang === 'tr' ? 'Öncelik:' : 'Priority:'}</span>
                <div className="flex gap-1.5">
                  {(['low', 'medium', 'high'] as Task['priority'][]).map((pri) => (
                    <button
                      key={pri}
                      type="button"
                      onClick={() => setPriority(pri)}
                      className="flex-1 py-1 rounded-lg border text-[10px] font-semibold transition-all"
                      style={priority === pri ? { backgroundColor: `${currentTheme.primaryHex}20`, borderColor: currentTheme.primaryHex, color: 'white' } : { backgroundColor: 'rgba(255,255,255,0.01)', borderColor: 'rgba(255,255,255,0.05)', color: '#888888' }}
                    >
                      {pri === 'high' ? (lang === 'tr' ? 'Yüksek' : 'High') : pri === 'medium' ? (lang === 'tr' ? 'Orta' : 'Med') : (lang === 'tr' ? 'Düşük' : 'Low')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-zinc-400 font-semibold">{lang === 'tr' ? 'Planlanan Pomodoro:' : 'Planned Pomodoro:'}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFocusSessions(Math.max(1, focusSessions - 1))}
                    className="p-1 rounded bg-white/[0.03] text-zinc-400 hover:text-white"
                  >
                    -
                  </button>
                  <span className="font-mono font-bold text-white w-6 text-center text-sm">{focusSessions}</span>
                  <button
                    type="button"
                    onClick={() => setFocusSessions(focusSessions + 1)}
                    className="p-1 rounded bg-white/[0.03] text-zinc-400 hover:text-white"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </form>

      {/* Filter and sorting pills */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-white/5 text-[11px] flex-shrink-0">
        {/* Status filters */}
        <div className="flex gap-1">
          {(['all', 'active', 'completed'] as FilterStatus[]).map((filter) => (
            <button
              key={filter}
              id={`filter-${filter}`}
              onClick={() => setStatusFilter(filter)}
              className="px-2.5 py-1 rounded-full font-semibold transition-all"
              style={statusFilter === filter ? { backgroundColor: `${currentTheme.primaryHex}20`, color: 'white' } : { color: '#888888' }}
            >
              {filter === 'all' ? (lang === 'tr' ? 'Tümü' : 'All') : filter === 'active' ? (lang === 'tr' ? 'Aktif' : 'Active') : (lang === 'tr' ? 'Tamamlanan' : 'Done')}
            </button>
          ))}
        </div>

        {/* Category filters */}
        <div className="flex items-center gap-1 border-l border-white/10 pl-2">
          <select
            id="category-filter-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as FilterCategory)}
            className="bg-transparent text-zinc-400 font-semibold focus:outline-none focus:text-white cursor-pointer"
          >
            <option value="all" className="bg-zinc-900">{lang === 'tr' ? 'Tüm Kategoriler' : 'All Categories'}</option>
            <option value="ders" className="bg-zinc-900">{lang === 'tr' ? 'Ders Çalışma' : 'Study'}</option>
            <option value="kodlama" className="bg-zinc-900">{lang === 'tr' ? 'Kodlama' : 'Coding'}</option>
            <option value="tasarım" className="bg-zinc-900">{lang === 'tr' ? 'Tasarım' : 'Design'}</option>
            <option value="okuma" className="bg-zinc-900">{lang === 'tr' ? 'Okuma' : 'Reading'}</option>
            <option value="genel" className="bg-zinc-900">{lang === 'tr' ? 'Genel' : 'General'}</option>
          </select>
        </div>
      </div>

      {/* Task list list (scrollable) */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-2 max-h-[300px] scrollbar-thin">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-10 text-zinc-500 text-xs font-semibold">
            {lang === 'tr' ? 'Görev bulunamadı.' : 'No tasks found.'}
          </div>
        ) : (
          filteredTasks.map((task) => {
            const catInfo = getCategoryDetails(task.category);
            const priInfo = getPriorityBadge(task.priority);

            return (
              <div
                key={task.id}
                id={`task-item-${task.id}`}
                className={`flex flex-col gap-2 p-3.5 rounded-xl border transition-all duration-300 ${
                  task.completed 
                    ? 'bg-zinc-900/30 border-white/5 opacity-50' 
                    : 'bg-zinc-900/50 border-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  {/* Left: Custom Checkbox & Task Title */}
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <button
                      id={`toggle-task-${task.id}`}
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      className="mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center transition-all flex-shrink-0"
                      style={task.completed 
                        ? { backgroundColor: currentTheme.primaryHex, borderColor: currentTheme.primaryHex, color: '#0A0B10' } 
                        : { borderColor: 'rgba(255,255,255,0.2)' }
                      }
                    >
                      {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </button>

                    <div className="min-w-0">
                      <p className={`text-sm font-semibold text-white leading-tight break-words ${task.completed ? 'line-through text-zinc-500' : ''}`}>
                        {task.title}
                      </p>
                      
                      {/* Meta badges */}
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        <span className={`text-[9px] px-1.5 py-0.5 rounded border ${catInfo.color} font-semibold`}>
                          {catInfo.label}
                        </span>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded border ${priInfo.color} font-semibold`}>
                          {priInfo.label}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <button
                    id={`delete-task-${task.id}`}
                    onClick={() => onDeleteTask(task.id)}
                    className="text-zinc-500 hover:text-red-400 p-1 rounded-lg hover:bg-white/5 transition-all flex-shrink-0"
                    title={lang === 'tr' ? 'Görevi Sil' : 'Delete Task'}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Bottom row: Pomo tracking counters */}
                <div className="flex items-center justify-between border-t border-white/5 pt-2.5 mt-1 text-[11px] text-zinc-500">
                  <div className="flex items-center gap-1.5 font-medium">
                    <span>Pomodorolar:</span>
                    <span className="font-mono font-semibold text-white bg-zinc-900 border border-white/5 px-1.5 py-0.5 rounded">
                      {task.completedSessions} / {task.focusSessions}
                    </span>
                  </div>

                  {!task.completed && (
                    <div className="flex items-center gap-1">
                      <button
                        id={`pomo-dec-${task.id}`}
                        onClick={() => onUpdatePomo(task.id, false)}
                        className="px-1.5 py-0.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded font-bold"
                        title={lang === 'tr' ? 'Pomodoro Azalt' : 'Decrease Pomodoro'}
                      >
                        -
                      </button>
                      <button
                        id={`pomo-inc-${task.id}`}
                        onClick={() => onUpdatePomo(task.id, true)}
                        className="px-1.5 py-0.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded font-bold"
                        title={lang === 'tr' ? 'Pomodoro Arttır' : 'Increase Pomodoro'}
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
