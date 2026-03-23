import React, { useState, useEffect } from 'react';
import { getTasksForDate, saveTasksForDate, getNoteForDate, saveNoteForDate, toDateStr, genId, getDurationHours, formatTime } from '../utils/storage';

function MiniCalendar({ selectedDate, onSelect }) {
  const [viewDate, setViewDate] = useState(new Date(selectedDate));

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const dow = ['Su','Mo','Tu','We','Th','Fr','Sa'];

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = toDateStr(new Date());

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1));

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="card select-none">
      <div className="flex items-center justify-between mb-3">
        <button onClick={prevMonth} className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center text-slate-500 transition-colors">‹</button>
        <span className="font-semibold text-slate-800 dark:text-white text-sm">{months[month]} {year}</span>
        <button onClick={nextMonth} className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center text-slate-500 transition-colors">›</button>
      </div>
      <div className="grid grid-cols-7 gap-1 mb-2">
        {dow.map(d => <div key={d} className="text-center text-xs font-medium text-slate-400">{d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (!d) return <div key={`e${i}`} />;
          const ds = toDateStr(new Date(year, month, d));
          const isSelected = ds === selectedDate;
          const isToday = ds === today;
          return (
            <button
              key={d}
              onClick={() => onSelect(ds)}
              className={`w-full aspect-square rounded-lg text-xs font-medium transition-all duration-150 flex items-center justify-center
                ${isSelected ? 'bg-primary-600 text-white shadow-md' : isToday ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400' : 'hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'}`}
            >
              {d}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function TaskForm({ subjects, onAdd, onSubjectAdd }) {
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState(subjects[0]?.id || '');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [newSubjectName, setNewSubjectName] = useState('');
  const [addingSubject, setAddingSubject] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!subjectId && !title.trim()) return;
    onAdd({ id: genId(), title, subjectId, startTime, endTime, completed: false });
    setTitle('');
    setStartTime('');
    setEndTime('');
  };

  const handleAddSubject = () => {
    if (!newSubjectName.trim()) return;
    const newId = onSubjectAdd(newSubjectName.trim());
    setSubjectId(newId);
    setNewSubjectName('');
    setAddingSubject(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Task Title (optional)</label>
        <input className="input text-sm" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Chapter 5 revision" />
      </div>
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">Subject *</label>
          <button type="button" onClick={() => setAddingSubject(!addingSubject)} className="text-xs text-primary-600 hover:text-primary-700 dark:text-primary-400 font-medium">
            {addingSubject ? '— Cancel' : '+ New'}
          </button>
        </div>
        {addingSubject ? (
          <div className="flex gap-2">
            <input
              className="input text-sm flex-1"
              value={newSubjectName}
              onChange={e => setNewSubjectName(e.target.value)}
              placeholder="Subject name"
              onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddSubject())}
            />
            <button type="button" onClick={handleAddSubject} className="btn-primary text-sm px-3">Add</button>
          </div>
        ) : (
          <select className="input text-sm" value={subjectId} onChange={e => setSubjectId(e.target.value)}>
            {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Start Time</label>
          <input type="time" className="input text-sm" value={startTime} onChange={e => setStartTime(e.target.value)} />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">End Time</label>
          <input type="time" className="input text-sm" value={endTime} onChange={e => setEndTime(e.target.value)} />
        </div>
      </div>
      <button type="submit" className="btn-primary w-full">+ Add Task</button>
    </form>
  );
}

export default function DailyPlanner({ subjects, onSubjectAdd }) {
  const today = toDateStr(new Date());
  const [selectedDate, setSelectedDate] = useState(today);
  const [tasks, setTasks] = useState([]);
  const [note, setNote] = useState('');
  const [noteDraft, setNoteDraft] = useState('');
  const [editNote, setEditNote] = useState(false);

  useEffect(() => {
    setTasks(getTasksForDate(selectedDate));
    const n = getNoteForDate(selectedDate);
    setNote(n);
    setNoteDraft(n);
  }, [selectedDate]);

  const handleAdd = (task) => {
    const updated = [...tasks, task];
    setTasks(updated);
    saveTasksForDate(selectedDate, updated);
  };

  const toggleTask = (id) => {
    const updated = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    setTasks(updated);
    saveTasksForDate(selectedDate, updated);
  };

  const deleteTask = (id) => {
    const updated = tasks.filter(t => t.id !== id);
    setTasks(updated);
    saveTasksForDate(selectedDate, updated);
  };

  const saveNote = () => {
    saveNoteForDate(selectedDate, noteDraft);
    setNote(noteDraft);
    setEditNote(false);
  };

  const subjectMap = subjects.reduce((acc, s) => { acc[s.id] = s; return acc; }, {});
  const totalHours = tasks.reduce((sum, t) => sum + getDurationHours(t.startTime, t.endTime), 0);

  const displayDate = new Date(selectedDate + 'T00:00:00');
  const dateLabel = displayDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const isToday = selectedDate === today;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left: Calendar + Add form */}
      <div className="space-y-4">
        <MiniCalendar selectedDate={selectedDate} onSelect={setSelectedDate} />
        <div className="card">
          <h3 className="font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
            <span>➕</span> Add Task
          </h3>
          <TaskForm subjects={subjects} onAdd={handleAdd} onSubjectAdd={onSubjectAdd} />
        </div>
      </div>

      {/* Right: Task list */}
      <div className="lg:col-span-2 space-y-4">
        <div className="card">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-semibold text-lg text-slate-800 dark:text-white">
              {dateLabel}
              {isToday && <span className="ml-2 badge bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400 text-xs">Today</span>}
            </h3>
            {totalHours > 0 && (
              <span className="text-sm text-slate-500 dark:text-slate-400">{totalHours.toFixed(1)}h planned</span>
            )}
          </div>
          <p className="text-xs text-slate-400 mb-4">{tasks.length} task{tasks.length !== 1 ? 's' : ''} scheduled</p>

          {tasks.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-5xl mb-3">📆</div>
              <p className="text-slate-400 dark:text-slate-500 text-sm">No tasks for this date. Add one using the form!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {tasks.map(task => {
                const subj = subjectMap[task.subjectId];
                const hours = getDurationHours(task.startTime, task.endTime);
                return (
                  <div key={task.id} className={`flex items-start gap-3 p-4 rounded-xl border transition-all ${task.completed ? 'opacity-60 bg-slate-50 dark:bg-slate-700/20 border-slate-100 dark:border-slate-700/30' : 'bg-white dark:bg-slate-700/40 border-slate-100 dark:border-slate-700 hover:shadow-sm'}`}>
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleTask(task.id)}
                      className="w-5 h-5 mt-0.5 rounded accent-primary-600 cursor-pointer flex-shrink-0"
                    />
                    <div
                      className="w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0"
                      style={{ backgroundColor: subj?.color || '#6172f5' }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className={`font-medium text-sm ${task.completed ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-200'}`}>
                        {task.title || subj?.name || 'Task'}
                      </p>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {subj && (
                          <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ backgroundColor: subj.color + '20', color: subj.color }}>
                            {subj.name}
                          </span>
                        )}
                        {task.startTime && (
                          <span className="text-xs text-slate-400">⏰ {formatTime(task.startTime)}{task.endTime ? ` – ${formatTime(task.endTime)}` : ''}</span>
                        )}
                        {hours > 0 && (
                          <span className="text-xs text-slate-400">{hours.toFixed(1)}h</span>
                        )}
                      </div>
                    </div>
                    <button onClick={() => deleteTask(task.id)} className="text-slate-300 hover:text-red-400 transition-colors flex-shrink-0 text-lg leading-none">&times;</button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Notes */}
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-slate-800 dark:text-white flex items-center gap-2">
              <span>📝</span> Notes for {isToday ? 'Today' : dateLabel}
            </h3>
            <button onClick={() => { setEditNote(!editNote); setNoteDraft(note); }} className="text-xs text-primary-600 hover:text-primary-700 dark:text-primary-400 font-medium">
              {editNote ? 'Cancel' : 'Edit'}
            </button>
          </div>
          {editNote ? (
            <div className="space-y-2">
              <textarea className="input resize-none text-sm" rows={4} value={noteDraft} onChange={e => setNoteDraft(e.target.value)} placeholder="Write notes, plans, or reminders…" />
              <button onClick={saveNote} className="btn-primary text-sm w-full">Save Note</button>
            </div>
          ) : (
            <p className="text-sm text-slate-600 dark:text-slate-400 whitespace-pre-wrap min-h-[3rem]">
              {note || <span className="italic text-slate-400">No notes for this day. Click Edit to add some.</span>}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
