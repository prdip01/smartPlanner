import React, { useState, useEffect } from 'react';
import { getTasksForDate, saveTasksForDate, getNoteForDate, saveNoteForDate, toDateStr, formatDate, formatTime } from '../utils/storage';

export default function Dashboard({ subjects, streak }) {
  const today = toDateStr(new Date());
  const [tasks, setTasks] = useState([]);
  const [note, setNote] = useState('');
  const [editNote, setEditNote] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');

  useEffect(() => {
    setTasks(getTasksForDate(today));
    const n = getNoteForDate(today);
    setNote(n);
    setNoteDraft(n);
  }, [today]);

  const toggleTask = (id) => {
    const updated = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    setTasks(updated);
    saveTasksForDate(today, updated);
  };

  const deleteTask = (id) => {
    const updated = tasks.filter(t => t.id !== id);
    setTasks(updated);
    saveTasksForDate(today, updated);
  };

  const saveNote = () => {
    saveNoteForDate(today, noteDraft);
    setNote(noteDraft);
    setEditNote(false);
  };

  const completed = tasks.filter(t => t.completed).length;
  const total = tasks.length;
  const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

  const subjectMap = subjects.reduce((acc, s) => { acc[s.id] = s; return acc; }, {});

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-6">
      {/* Hero greeting */}
      <div className="card bg-gradient-to-br from-primary-600 to-primary-800 text-white border-0">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-primary-200 text-sm font-medium">{greeting} 👋</p>
            <h2 className="text-2xl font-bold mt-1">{formatDate(new Date())}</h2>
            <p className="text-primary-200 text-sm mt-2">
              {total === 0
                ? 'No tasks planned for today. Add some in the Daily Planner!'
                : `${completed} of ${total} tasks completed`}
            </p>
          </div>
          <div className="text-right flex-shrink-0">
            <div className="bg-white/20 rounded-xl px-4 py-3 text-center">
              <div className="text-3xl font-black">{progress}%</div>
              <div className="text-xs text-primary-200 mt-1">Done</div>
            </div>
          </div>
        </div>
        {/* Progress bar */}
        {total > 0 && (
          <div className="mt-4">
            <div className="bg-white/20 rounded-full h-2">
              <div
                className="bg-white rounded-full h-2 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Tasks', value: total, icon: '📋', color: 'blue' },
          { label: 'Completed', value: completed, icon: '✅', color: 'green' },
          { label: 'Pending', value: total - completed, icon: '⏳', color: 'amber' },
        ].map(stat => (
          <div key={stat.label} className="card text-center p-4">
            <div className="text-2xl mb-1">{stat.icon}</div>
            <div className="text-2xl font-bold text-slate-800 dark:text-white">{stat.value}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Today's tasks */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-lg text-slate-800 dark:text-white flex items-center gap-2">
            <span>📋</span> Today's Tasks
          </h3>
          {total > 0 && (
            <span className={`badge ${progress === 100 ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400'}`}>
              {progress === 100 ? '🎉 All done!' : `${completed}/${total}`}
            </span>
          )}
        </div>
        {tasks.length === 0 ? (
          <div className="text-center py-10">
            <div className="text-5xl mb-3">📭</div>
            <p className="text-slate-400 dark:text-slate-500 text-sm">No tasks for today yet.</p>
            <p className="text-slate-400 dark:text-slate-500 text-xs mt-1">Head to <strong>Daily Planner</strong> to add some!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {tasks.map(task => {
              const subj = subjectMap[task.subjectId];
              return (
                <div
                  key={task.id}
                  className={`flex items-center gap-3 p-3 rounded-xl border transition-all duration-200 ${
                    task.completed
                      ? 'bg-slate-50 dark:bg-slate-700/30 border-slate-100 dark:border-slate-700/50 opacity-60'
                      : 'bg-white dark:bg-slate-700/50 border-slate-100 dark:border-slate-700 hover:shadow-sm'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task.id)}
                    className="w-5 h-5 rounded-md accent-primary-600 cursor-pointer flex-shrink-0"
                  />
                  <div
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: subj?.color || '#6172f5' }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${task.completed ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-200'}`}>
                      {task.title || subj?.name || 'Task'}
                    </p>
                    <p className="text-xs text-slate-400 dark:text-slate-500">
                      {subj?.name}{task.startTime && ` • ${formatTime(task.startTime)}${task.endTime ? ` – ${formatTime(task.endTime)}` : ''}`}
                    </p>
                  </div>
                  <button onClick={() => deleteTask(task.id)} className="text-slate-300 hover:text-red-400 transition-colors flex-shrink-0">
                    ×
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Streak + Notes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Streak card */}
        <div className="card">
          <h3 className="font-semibold text-slate-800 dark:text-white flex items-center gap-2 mb-3">
            <span>🔥</span> Study Streak
          </h3>
          <div className="flex items-center gap-4">
            <div className="text-5xl font-black text-orange-500">{streak.count}</div>
            <div>
              <p className="text-slate-700 dark:text-slate-300 font-medium">
                {streak.count === 0 ? "Start your streak!" : streak.count === 1 ? "1 day streak!" : `${streak.count} days in a row!`}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">Keep going, don't break it! 💪</p>
            </div>
          </div>
        </div>

        {/* Notes */}
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-slate-800 dark:text-white flex items-center gap-2">
              <span>📝</span> Today's Note
            </h3>
            <button
              onClick={() => { setEditNote(!editNote); setNoteDraft(note); }}
              className="text-xs text-primary-600 hover:text-primary-700 dark:text-primary-400 font-medium"
            >
              {editNote ? 'Cancel' : 'Edit'}
            </button>
          </div>
          {editNote ? (
            <div className="space-y-2">
              <textarea
                className="input resize-none text-sm"
                rows={3}
                value={noteDraft}
                onChange={e => setNoteDraft(e.target.value)}
                placeholder="Write a note for today…"
              />
              <button onClick={saveNote} className="btn-primary text-sm w-full">Save Note</button>
            </div>
          ) : (
            <p className="text-sm text-slate-600 dark:text-slate-400 min-h-[3rem]">
              {note || <span className="italic text-slate-400">No note for today. Click Edit to add one.</span>}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
