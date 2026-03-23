import React, { useState, useEffect } from 'react';
import { getWeeklySchedule, saveWeeklySchedule, genId, formatTime } from '../utils/storage';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const DAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function WeeklySchedule({ subjects }) {
  const [schedule, setSchedule] = useState({});
  const [editingDay, setEditingDay] = useState(null);
  const [form, setForm] = useState({ subjectId: '', startTime: '', endTime: '', title: '' });

  useEffect(() => {
    setSchedule(getWeeklySchedule());
  }, []);

  const save = (updated) => {
    setSchedule(updated);
    saveWeeklySchedule(updated);
  };

  const addEntry = (day) => {
    if (!form.subjectId) return;
    const dayEntries = schedule[day] || [];
    const updated = {
      ...schedule,
      [day]: [...dayEntries, { id: genId(), ...form }],
    };
    save(updated);
    setForm({ subjectId: subjects[0]?.id || '', startTime: '', endTime: '', title: '' });
    setEditingDay(null);
  };

  const removeEntry = (day, id) => {
    const updated = { ...schedule, [day]: (schedule[day] || []).filter(e => e.id !== id) };
    save(updated);
  };

  const subjectMap = subjects.reduce((acc, s) => { acc[s.id] = s; return acc; }, {});

  // Get current day of week (0=Mon ... 6=Sun)
  const todayIdx = (new Date().getDay() + 6) % 7;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">Weekly Schedule</h2>
          <p className="text-sm text-slate-400 mt-0.5">Your recurring weekly study plan</p>
        </div>
      </div>

      {/* Desktop grid */}
      <div className="hidden md:grid grid-cols-7 gap-3">
        {DAYS.map((day, idx) => {
          const entries = schedule[day] || [];
          const isToday = idx === todayIdx;
          return (
            <div key={day} className={`min-h-48 rounded-2xl border flex flex-col transition-all ${isToday ? 'border-primary-300 dark:border-primary-700 bg-primary-50 dark:bg-primary-900/10' : 'border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800'}`}>
              <div className={`p-2 text-center border-b ${isToday ? 'border-primary-200 dark:border-primary-800' : 'border-slate-100 dark:border-slate-700'}`}>
                <p className={`text-xs font-bold uppercase ${isToday ? 'text-primary-600 dark:text-primary-400' : 'text-slate-500 dark:text-slate-400'}`}>{DAY_SHORT[idx]}</p>
                {isToday && <span className="text-xs bg-primary-600 text-white rounded-full px-1.5 py-0.5">Today</span>}
              </div>
              <div className="p-2 flex-1 space-y-1.5">
                {entries.map(entry => {
                  const subj = subjectMap[entry.subjectId];
                  return (
                    <div key={entry.id} className="relative group rounded-lg p-1.5 text-xs" style={{ backgroundColor: (subj?.color || '#6172f5') + '20' }}>
                      <p className="font-medium truncate" style={{ color: subj?.color || '#6172f5' }}>{subj?.name || '?'}</p>
                      {(entry.startTime || entry.title) && (
                        <p className="text-slate-500 dark:text-slate-400 truncate">{entry.title || ''}{entry.startTime ? ` ${formatTime(entry.startTime)}` : ''}</p>
                      )}
                      <button
                        onClick={() => removeEntry(day, entry.id)}
                        className="absolute top-0.5 right-0.5 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 transition-all text-sm leading-none"
                      >×</button>
                    </div>
                  );
                })}
              </div>
              {editingDay === day ? (
                <div className="p-2 border-t border-slate-100 dark:border-slate-700 space-y-1">
                  <select
                    className="w-full text-xs bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg px-2 py-1 text-slate-800 dark:text-slate-100"
                    value={form.subjectId}
                    onChange={e => setForm(f => ({ ...f, subjectId: e.target.value }))}
                  >
                    {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                  <input
                    type="time"
                    className="w-full text-xs bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg px-2 py-1 text-slate-800 dark:text-slate-100"
                    value={form.startTime}
                    onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))}
                  />
                  <div className="flex gap-1">
                    <button onClick={() => addEntry(day)} className="flex-1 bg-primary-600 text-white text-xs rounded-lg py-1">Add</button>
                    <button onClick={() => setEditingDay(null)} className="flex-1 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs rounded-lg py-1">×</button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => { setEditingDay(day); setForm({ subjectId: subjects[0]?.id || '', startTime: '', endTime: '', title: '' }); }}
                  className="m-2 text-xs text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 border border-dashed border-slate-200 dark:border-slate-700 hover:border-primary-400 rounded-lg py-1 transition-colors"
                >
                  + Add
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Mobile list */}
      <div className="md:hidden space-y-3">
        {DAYS.map((day, idx) => {
          const entries = schedule[day] || [];
          const isToday = idx === todayIdx;
          return (
            <div key={day} className={`card ${isToday ? 'border-primary-300 dark:border-primary-700 bg-primary-50 dark:bg-primary-900/10' : ''}`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className={`font-bold ${isToday ? 'text-primary-600' : 'text-slate-700 dark:text-slate-200'}`}>{day}</span>
                  {isToday && <span className="badge bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400">Today</span>}
                </div>
                <button
                  onClick={() => { setEditingDay(editingDay === day ? null : day); setForm({ subjectId: subjects[0]?.id || '', startTime: '', endTime: '', title: '' }); }}
                  className="text-xs text-primary-600 dark:text-primary-400 font-medium"
                >
                  {editingDay === day ? 'Cancel' : '+ Add'}
                </button>
              </div>
              {editingDay === day && (
                <div className="space-y-2 mb-3 p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                  <select
                    className="input text-sm"
                    value={form.subjectId}
                    onChange={e => setForm(f => ({ ...f, subjectId: e.target.value }))}
                  >
                    {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="time" className="input text-sm" value={form.startTime} onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))} />
                    <input type="time" className="input text-sm" value={form.endTime} onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))} />
                  </div>
                  <button onClick={() => addEntry(day)} className="btn-primary w-full text-sm">Add to {DAY_SHORT[idx]}</button>
                </div>
              )}
              {entries.length === 0 ? (
                <p className="text-sm text-slate-400 italic">No sessions planned</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {entries.map(entry => {
                    const subj = subjectMap[entry.subjectId];
                    return (
                      <div key={entry.id} className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm" style={{ backgroundColor: (subj?.color || '#6172f5') + '20' }}>
                        <span style={{ color: subj?.color || '#6172f5' }} className="font-medium">{subj?.name}</span>
                        {entry.startTime && <span className="text-xs text-slate-400">{formatTime(entry.startTime)}</span>}
                        <button onClick={() => removeEntry(day, entry.id)} className="text-slate-400 hover:text-red-500 text-xs">×</button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
